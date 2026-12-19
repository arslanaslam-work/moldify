// GET /api/dashboard — the owner's business at a glance. Everything is
// computed from MongoDB for req.store only (set by loadMyStore).
import { Order, Product } from '../models/index.js';
import { ORDER_STATUSES } from '../models/Order.js';

const DAYS = 14;
const OPEN = ['pending', 'confirmed', 'shipped'];
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

export const getDashboard = async (req, res) => {
  const store = req.store;
  const threshold = store.lowStockThreshold ?? 5;

  const [grouped, products, recentOrders, sinceOrders] = await Promise.all([
    Order.aggregate([{ $match: { store: store._id } }, { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$total' } } }]),
    Product.find({ store: store._id }).select('name slug images stock lowStockThreshold madeToOrder isVisible price category soldCount'),
    Order.find({ store: store._id }).sort({ createdAt: -1 }).limit(6).select('orderNumber customer.name customer.city total status createdAt items.quantity'),
    // Orders that count as sales (not cancelled) — for bestsellers and the daily chart
    Order.find({ store: store._id, status: { $in: [...OPEN, 'delivered'] } })
      .sort({ createdAt: -1 })
      .limit(5000)
      .select('items.product items.name items.image items.price items.quantity total status createdAt'),
  ]);

  // Totals by status
  const byStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s, { count: 0, total: 0 }]));
  grouped.forEach((g) => {
    if (byStatus[g._id]) byStatus[g._id] = { count: g.count, total: g.total };
  });
  const totalOrders = Object.values(byStatus).reduce((n, s) => n + s.count, 0);
  const sales = byStatus.delivered.total; // cash actually collected
  const openValue = OPEN.reduce((n, s) => n + byStatus[s].total, 0); // still to collect
  const counted = totalOrders - byStatus.cancelled.count;

  // Bestsellers from real (non-cancelled) order lines
  const best = new Map();
  sinceOrders.forEach((o) =>
    o.items.forEach((i) => {
      const key = String(i.product);
      const b = best.get(key) || { product: key, name: i.name, image: i.image, quantity: 0, revenue: 0 };
      b.quantity += i.quantity;
      b.revenue += i.price * i.quantity;
      best.set(key, b);
    })
  );
  const current = new Map(products.map((p) => [String(p._id), p]));
  const bestsellers = [...best.values()]
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 5)
    .map((b) => {
      const p = current.get(b.product);
      return { ...b, name: p?.name || b.name, image: p?.images?.[0] || b.image, deleted: !p };
    });

  // Sales per day for the last 14 days (by order date, not cancelled)
  const today = new Date();
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (DAYS - 1 - i));
    return { date: dayKey(d), orders: 0, total: 0 };
  });
  const byDay = new Map(days.map((d) => [d.date, d]));
  sinceOrders.forEach((o) => {
    const d = byDay.get(dayKey(o.createdAt));
    if (d) {
      d.orders += 1;
      d.total += o.total;
    }
  });

  // Low stock (made-to-order products have no stock count)
  const tracked = products.filter((p) => !p.madeToOrder);
  const lowStock = tracked
    .filter((p) => p.stock <= (p.lowStockThreshold ?? threshold))
    .sort((a, b) => a.stock - b.stock)
    .map((p) => ({ _id: p._id, name: p.name, image: p.images?.[0] || '', stock: p.stock, threshold: p.lowStockThreshold ?? threshold, isVisible: p.isVisible }));

  res.json({
    success: true,
    totals: {
      orders: totalOrders,
      ordersCounted: counted,
      sales,
      openValue,
      averageOrder: counted ? Math.round((sales + openValue) / counted) : 0,
      products: products.length,
      visibleProducts: products.filter((p) => p.isVisible).length,
      lowStock: lowStock.filter((p) => p.stock > 0).length,
      outOfStock: lowStock.filter((p) => p.stock === 0).length,
    },
    byStatus,
    salesByDay: days,
    // Only what the summary needs (full details stay on the Orders page)
    recentOrders: recentOrders.map((o) => ({
      _id: o._id, orderNumber: o.orderNumber, status: o.status, total: o.total, createdAt: o.createdAt,
      customer: { name: o.customer.name, city: o.customer.city },
      items: o.items.reduce((n, i) => n + i.quantity, 0),
    })),
    bestsellers,
    lowStock: lowStock.slice(0, 8),
    lowStockThreshold: threshold,
  });
};
