// Public storefront data and customer actions — no account needed.
// Only fields meant for customers are ever returned (never the owner id,
// AI usage, design history, other stores' data or internal settings).
import mongoose from 'mongoose';
import { Store, Product, Order, CustomRequest } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { CUSTOM_ORDER_CATEGORIES } from '../data/categories.js';
import { placeOrder, newReference } from '../services/orders/placeOrder.js';

const PRODUCT_FIELDS = 'name slug description price compareAtPrice images category stock specs featured options madeToOrder leadTime';

// Exactly what customers see of a product (no sku, sales numbers or internal flags)
const publicProduct = (p) => ({
  _id: p._id,
  slug: p.slug,
  name: p.name,
  description: p.description,
  price: p.price,
  compareAtPrice: p.compareAtPrice,
  images: p.images,
  category: p.category,
  stock: p.madeToOrder ? null : p.stock,
  specs: p.specs,
  featured: p.featured,
  options: p.options,
  madeToOrder: p.madeToOrder,
  leadTime: p.leadTime,
});

const acceptsCustomOrders = (store, products = []) => {
  const setting = store.shop?.acceptCustomOrders;
  if (setting === true || setting === false) return setting;
  return CUSTOM_ORDER_CATEGORIES.includes(store.category) || products.some((p) => p.madeToOrder);
};

// Fields any visitor may see
const publicFields = (store) => ({
  _id: store._id,
  name: store.name,
  slug: store.slug,
  category: store.category,
  businessType: store.businessType || '',
  tagline: store.tagline,
  logo: store.logo,
  contact: store.contact,
  social: store.social,
  design: store.design,
  currency: store.currency,
  isPublished: store.isPublished,
});

const fullFields = (store, products) => ({
  ...publicFields(store),
  description: store.description,
  banner: store.banner,
  content: store.content,
  shop: {
    deliveryFee: store.shop?.deliveryFee || 0,
    freeDeliveryOver: store.shop?.freeDeliveryOver || null,
    deliveryNote: store.shop?.deliveryNote || '',
    acceptCustomOrders: acceptsCustomOrders(store, products),
  },
});

// Finds the store; customers only reach published stores, the owner can preview
async function loadStore(req) {
  const store = await Store.findOne({ slug: String(req.params.slug).toLowerCase() });
  if (!store) throw new ApiError(404, 'Store not found');
  const isOwner = Boolean(req.user && String(store.owner) === String(req.user._id));
  return { store, isOwner, open: store.isPublished || isOwner };
}

// GET /api/public/stores/:slug
export const getPublicStore = async (req, res) => {
  const { store, isOwner, open } = await loadStore(req);

  // Unpublished stores show a "coming soon" page to customers
  if (!open) {
    return res.json({ success: true, comingSoon: true, isOwner, store: publicFields(store), products: [] });
  }

  const products = await Product.find({ store: store._id, isVisible: true }).sort({ featured: -1, createdAt: -1 }).limit(200).select(PRODUCT_FIELDS);
  res.json({ success: true, comingSoon: false, isOwner, store: fullFields(store, products), products: products.map(publicProduct) });
};

// GET /api/public/stores/:slug/products/:product  (product link or id)
export const getPublicProduct = async (req, res) => {
  const { store, open } = await loadStore(req);
  if (!open) throw new ApiError(404, 'Product not found');
  const key = String(req.params.product).toLowerCase();
  const query = mongoose.isValidObjectId(key) ? { $or: [{ _id: key }, { slug: key }] } : { slug: key };
  const product = await Product.findOne({ ...query, store: store._id, isVisible: true }).select(PRODUCT_FIELDS);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product: publicProduct(product) });
};

// POST /api/public/stores/:slug/orders — Cash on Delivery checkout
export const createOrder = async (req, res) => {
  const { store, open } = await loadStore(req);
  if (!open) throw new ApiError(403, 'This store is not taking orders yet');
  // The cart remembers which store it belongs to; never mix stores
  if (req.body.storeId && String(req.body.storeId) !== String(store._id)) {
    throw new ApiError(409, 'This cart belongs to a different store. Please refresh the page.');
  }
  const order = await placeOrder(store, req.body);
  res.status(201).json({ success: true, order: customerView(order), store: { name: store.name, slug: store.slug, contact: store.contact } });
};

// What a customer may see about their own order
const customerView = (order) => ({
  orderNumber: order.orderNumber,
  status: order.status,
  items: order.items.map((i) => ({
    name: i.name, image: i.image, price: i.price, quantity: i.quantity,
    options: i.options ? Object.fromEntries(i.options) : null, madeToOrder: i.madeToOrder,
  })),
  subtotal: order.subtotal,
  deliveryFee: order.deliveryFee,
  total: order.total,
  paymentMethod: order.paymentMethod,
  customer: { name: order.customer.name, city: order.customer.city },
  createdAt: order.createdAt,
});

const digits = (v) => String(v || '').replace(/\D/g, '');

// GET /api/public/stores/:slug/orders/:orderNumber?phone=… — order status for the customer
export const trackOrder = async (req, res) => {
  const { store } = await loadStore(req);
  const order = await Order.findOne({ store: store._id, orderNumber: String(req.params.orderNumber).toUpperCase() });
  // The phone number used at checkout is required, so order numbers can't be guessed
  const phone = digits(req.query.phone);
  if (!order || phone.length < 7 || digits(order.customer.phone).slice(-7) !== phone.slice(-7)) {
    throw new ApiError(404, 'We couldn’t find an order with that number and phone');
  }
  res.json({ success: true, order: customerView(order) });
};

// POST /api/public/stores/:slug/requests — custom order / quote request
export const createCustomRequest = async (req, res) => {
  const { store, open } = await loadStore(req);
  if (!open) throw new ApiError(403, 'This store is not taking requests yet');
  const products = await Product.find({ store: store._id, isVisible: true }).select('madeToOrder').limit(200);
  if (!acceptsCustomOrders(store, products)) throw new ApiError(403, 'This store does not take custom orders');

  let product = null;
  if (req.body.product) {
    if (!mongoose.isValidObjectId(req.body.product)) throw new ApiError(400, 'Product not found');
    product = await Product.findOne({ _id: req.body.product, store: store._id, isVisible: true }).select('name');
    if (!product) throw new ApiError(400, 'That product is not part of this store');
  }

  const b = req.body;
  const request = await CustomRequest.create({
    store: store._id,
    reference: await newReference(CustomRequest, 'reference', 'REQ'),
    customer: { name: b.name.trim(), phone: b.phone.trim(), email: (b.email || '').trim(), city: (b.city || '').trim() },
    product: product?._id || null,
    productName: product?.name || '',
    details: b.details.trim(),
    budget: (b.budget || '').trim(),
    neededBy: b.neededBy ? new Date(b.neededBy) : null,
  });
  res.status(201).json({ success: true, request: { reference: request.reference, productName: request.productName, createdAt: request.createdAt } });
};
