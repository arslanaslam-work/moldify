// The owner's catalogue. Every query is scoped to req.store (set by loadMyStore),
// so an owner can never read or change another store's products.
import mongoose from 'mongoose';
import { Product, InventoryLog } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

const MAX_PRODUCTS = 300;

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'item';

// A product link that is unique inside this store: "chocolate-cake", "chocolate-cake-2"…
async function uniqueSlug(storeId, name) {
  const base = slugify(name);
  for (let n = 1; n < 200; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const clash = await Product.exists({ store: storeId, slug });
    if (!clash) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

// Turn the request body into clean product fields (only the ones that were sent)
function cleanFields(body) {
  const out = {};
  const str = (v) => String(v ?? '').trim();
  if (body.name !== undefined) out.name = str(body.name);
  if (body.description !== undefined) out.description = str(body.description);
  if (body.category !== undefined) out.category = str(body.category) || 'General';
  if (body.price !== undefined) out.price = Math.round(Number(body.price));
  if (body.compareAtPrice !== undefined) {
    const v = body.compareAtPrice === '' || body.compareAtPrice === null ? null : Math.round(Number(body.compareAtPrice));
    out.compareAtPrice = v;
  }
  if (body.images !== undefined) out.images = body.images;
  if (body.stock !== undefined) out.stock = Number(body.stock);
  if (body.sku !== undefined) out.sku = str(body.sku).slice(0, 40);
  if (body.leadTime !== undefined) out.leadTime = str(body.leadTime);
  ['featured', 'isVisible', 'madeToOrder'].forEach((k) => {
    if (body[k] !== undefined) out[k] = body[k];
  });
  if (body.options !== undefined) {
    out.options = body.options.map((o) => ({ name: str(o.name), values: [...new Set(o.values.map(str).filter(Boolean))] }));
  }
  if (body.specs !== undefined) out.specs = body.specs.map((s) => ({ label: str(s.label), value: str(s.value) }));
  // A "was" price only makes sense above the price
  if (out.compareAtPrice !== undefined && out.compareAtPrice !== null && out.price !== undefined && out.compareAtPrice <= out.price) {
    out.compareAtPrice = null;
  }
  return out;
}

const findMine = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Product not found');
  const product = await Product.findOne({ _id: req.params.id, store: req.store._id });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
};

// GET /api/products
export const listMyProducts = async (req, res) => {
  const products = await Product.find({ store: req.store._id }).sort({ createdAt: -1 }).limit(MAX_PRODUCTS);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const threshold = req.store.lowStockThreshold ?? 5;
  const lowStock = products.filter((p) => !p.madeToOrder && p.stock <= (p.lowStockThreshold ?? threshold)).length;
  res.json({ success: true, products, categories, lowStockThreshold: threshold, counts: { total: products.length, lowStock } });
};

// GET /api/products/:id
export const getMyProduct = async (req, res) => {
  res.json({ success: true, product: await findMine(req) });
};

// POST /api/products
export const createProduct = async (req, res) => {
  const count = await Product.countDocuments({ store: req.store._id });
  if (count >= MAX_PRODUCTS) throw new ApiError(400, `A store can have up to ${MAX_PRODUCTS} products`);

  const fields = cleanFields(req.body);
  if (fields.madeToOrder) fields.stock = 0;
  const product = await Product.create({
    ...fields,
    store: req.store._id,
    slug: await uniqueSlug(req.store._id, fields.name),
  });
  if (product.stock > 0) {
    await InventoryLog.create({ store: req.store._id, product: product._id, change: product.stock, stockAfter: product.stock, reason: 'initial' });
  }
  res.status(201).json({ success: true, product });
};

// PATCH /api/products/:id
export const updateProduct = async (req, res) => {
  const product = await findMine(req);
  const before = product.stock;
  const fields = cleanFields(req.body);
  if (fields.compareAtPrice !== undefined && fields.compareAtPrice !== null && fields.compareAtPrice <= (fields.price ?? product.price)) {
    fields.compareAtPrice = null;
  }
  Object.entries(fields).forEach(([k, v]) => product.set(k, v));
  // The product link (slug) stays the same after a rename, so shared links keep working
  if (product.madeToOrder) product.stock = 0;
  await product.save();

  if (product.stock !== before) {
    await InventoryLog.create({
      store: req.store._id, product: product._id, change: product.stock - before, stockAfter: product.stock,
      reason: product.stock > before ? 'restock' : 'manual_adjustment',
    });
  }
  res.json({ success: true, product });
};

// DELETE /api/products/:id — past orders keep their own copy of name and price
export const deleteProduct = async (req, res) => {
  const product = await findMine(req);
  await product.deleteOne();
  res.json({ success: true });
};

// PATCH /api/products/:id/stock { mode: 'add' | 'set', amount, note } — quick restock / correction
export const adjustStock = async (req, res) => {
  const product = await findMine(req);
  if (product.madeToOrder) throw new ApiError(400, 'Made-to-order products don’t have a stock count');
  const { mode = 'add', note = '' } = req.body || {};
  const amount = Number(req.body?.amount);
  if (!['add', 'set'].includes(mode) || !Number.isInteger(amount)) throw new ApiError(400, 'Enter a whole number');
  const next = mode === 'set' ? amount : product.stock + amount;
  if (next < 0 || next > 100000) throw new ApiError(400, 'Stock must stay between 0 and 100,000');

  const before = product.stock;
  product.stock = next;
  await product.save();
  if (next !== before) {
    await InventoryLog.create({
      store: req.store._id, product: product._id, change: next - before, stockAfter: next,
      reason: next > before ? 'restock' : 'manual_adjustment', note: String(note).trim().slice(0, 200),
    });
  }
  res.json({ success: true, product });
};

// GET /api/products/:id/inventory — stock history (newest first)
export const inventoryHistory = async (req, res) => {
  const product = await findMine(req);
  const logs = await InventoryLog.find({ store: req.store._id, product: product._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, product: { _id: product._id, name: product.name, stock: product.stock }, logs });
};

// PATCH /api/products/categories { from, to } — rename a category or merge it into another.
// Removing a category = moving its products to "General".
export const renameCategory = async (req, res) => {
  const from = String(req.body?.from ?? '').trim();
  const to = String(req.body?.to ?? '').trim() || 'General';
  if (!from) throw new ApiError(400, 'Choose a category');
  if (to.length > 40) throw new ApiError(400, 'Category must be 40 characters or fewer');
  const result = await Product.updateMany({ store: req.store._id, category: from }, { $set: { category: to } });
  res.json({ success: true, moved: result.modifiedCount ?? result.matchedCount ?? 0, from, to });
};
