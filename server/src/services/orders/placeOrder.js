// Places a Cash on Delivery order for ONE store.
//  - Every product must belong to that store and be visible (a cart from
//    another store, or a tampered request, is rejected).
//  - Prices come from the database, never from the browser.
//  - Chosen variations must be real choices of that product.
//  - Stock is reserved with conditional atomic updates; if anything fails,
//    the reserved stock is given back.
import { Product, Order, InventoryLog } from '../../models/index.js';
import ApiError from '../../utils/ApiError.js';

const code = (n = 6) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export async function newReference(Model, field, prefix) {
  for (let i = 0; i < 6; i += 1) {
    const ref = `${prefix}-${code()}`;
    if (!(await Model.exists({ [field]: ref }))) return ref;
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
}

const optionKey = (options = {}) =>
  Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join('|');

export const deliveryFeeFor = (store, subtotal) => {
  const fee = store.shop?.deliveryFee || 0;
  const freeOver = store.shop?.freeDeliveryOver;
  return freeOver && subtotal >= freeOver ? 0 : fee;
};

export async function placeOrder(store, body) {
  // 1. Merge duplicate lines (same product + same choices)
  const lines = new Map();
  for (const item of body.items) {
    const options = Object.fromEntries(Object.entries(item.options || {}).map(([k, v]) => [String(k).trim(), String(v).trim()]));
    const key = `${item.product}#${optionKey(options)}`;
    const line = lines.get(key) || { product: item.product, options, quantity: 0 };
    line.quantity = Math.min(99, line.quantity + item.quantity);
    lines.set(key, line);
  }

  // 2. Products must exist in THIS store and be visible
  const ids = [...new Set([...lines.values()].map((l) => l.product))];
  const valid = ids.filter((id) => /^[a-f0-9]{24}$/i.test(id));
  const products = await Product.find({ _id: { $in: valid }, store: store._id, isVisible: true });
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length) {
    throw new ApiError(409, 'Some items in your cart are no longer available from this store. Please review your cart.', { unavailable: missing });
  }

  // 3. Variations must match the product's real choices
  const items = [];
  for (const line of lines.values()) {
    const p = byId.get(line.product);
    const chosen = {};
    for (const opt of p.options || []) {
      const value = line.options[opt.name];
      if (!value || !opt.values.includes(value)) {
        throw new ApiError(400, `Please choose a ${opt.name.toLowerCase()} for “${p.name}”`, { product: line.product, option: opt.name });
      }
      chosen[opt.name] = value;
    }
    const extra = Object.keys(line.options).filter((k) => !(p.options || []).some((o) => o.name === k));
    if (extra.length) throw new ApiError(400, `“${p.name}” has changed — please add it to your cart again`, { product: line.product });
    items.push({ p, quantity: line.quantity, options: chosen });
  }

  // 4. Reserve stock (per product, all variations together)
  const need = new Map();
  items.filter((i) => !i.p.madeToOrder).forEach((i) => need.set(String(i.p._id), (need.get(String(i.p._id)) || 0) + i.quantity));
  const reserved = [];
  const release = () =>
    Promise.all(reserved.map(([id, qty]) => Product.updateOne({ _id: id }, { $inc: { stock: qty, soldCount: -qty } })));

  for (const [id, qty] of need) {
    const updated = await Product.findOneAndUpdate(
      { _id: id, store: store._id, stock: { $gte: qty } },
      { $inc: { stock: -qty, soldCount: qty } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      await release();
      const p = byId.get(id);
      const fresh = await Product.findById(id).select('stock');
      const left = fresh?.stock ?? 0;
      throw new ApiError(
        409,
        left > 0 ? `Only ${left} of “${p.name}” left — please lower the quantity` : `“${p.name}” just sold out — please remove it from your cart`,
        { product: id, available: left }
      );
    }
    reserved.push([id, qty, updated.stock]);
  }

  // 5. Totals from database prices
  const orderItems = items.map(({ p, quantity, options }) => ({
    product: p._id,
    name: p.name,
    image: p.images?.[0] || '',
    price: p.price,
    quantity,
    options: Object.keys(options).length ? options : undefined,
    madeToOrder: p.madeToOrder,
  }));
  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = deliveryFeeFor(store, subtotal);

  let order;
  try {
    const c = body.customer;
    order = await Order.create({
      store: store._id,
      orderNumber: await newReference(Order, 'orderNumber', 'ORD'),
      customer: {
        name: c.name.trim(), phone: c.phone.trim(), email: (c.email || '').trim(),
        address: c.address.trim(), city: c.city.trim(), notes: (c.notes || '').trim(),
      },
      items: orderItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      paymentMethod: 'cod',
      status: 'pending',
      statusHistory: [{ status: 'pending', at: new Date() }],
    });
  } catch (err) {
    await release();
    throw err;
  }

  // made-to-order items count as sold too
  await Promise.all(
    items.filter((i) => i.p.madeToOrder).map((i) => Product.updateOne({ _id: i.p._id }, { $inc: { soldCount: i.quantity } }))
  );
  if (reserved.length) {
    await InventoryLog.insertMany(
      reserved.map(([id, qty, after]) => ({ store: store._id, product: id, change: -qty, stockAfter: after, reason: 'order_placed', order: order._id }))
    );
  }
  return order;
}
