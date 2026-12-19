// The owner's orders and custom requests — always scoped to req.store.
import mongoose from 'mongoose';
import { Order, Product, InventoryLog, CustomRequest } from '../models/index.js';
import { ORDER_STATUSES } from '../models/Order.js';
import { REQUEST_STATUSES } from '../models/CustomRequest.js';
import ApiError from '../utils/ApiError.js';

// Which status can follow which (delivered and cancelled are final)
const NEXT = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const findMine = async (Model, req, label) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, `${label} not found`);
  const doc = await Model.findOne({ _id: req.params.id, store: req.store._id });
  if (!doc) throw new ApiError(404, `${label} not found`);
  return doc;
};

// GET /api/orders?status=pending
export const listOrders = async (req, res) => {
  const filter = { store: req.store._id };
  if (ORDER_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  const [orders, grouped, newRequests] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).limit(200),
    Order.aggregate([{ $match: { store: req.store._id } }, { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$total' } } }]),
    CustomRequest.countDocuments({ store: req.store._id, status: 'new' }),
  ]);
  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  let revenue = 0;
  grouped.forEach((g) => {
    counts[g._id] = g.count;
    if (g._id === 'delivered') revenue = g.total;
  });
  res.json({ success: true, orders, counts, revenue, newRequests, next: NEXT });
};

// GET /api/orders/:id
export const getOrder = async (req, res) => {
  res.json({ success: true, order: await findMine(Order, req, 'Order'), next: NEXT });
};

// PATCH /api/orders/:id/status { status }
export const updateOrderStatus = async (req, res) => {
  const order = await findMine(Order, req, 'Order');
  const { status } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) throw new ApiError(400, 'Unknown order status');
  if (!NEXT[order.status].includes(status)) {
    throw new ApiError(400, `A ${order.status} order can’t be marked as ${status}`);
  }

  order.status = status;
  order.statusHistory.push({ status, at: new Date() });
  await order.save();

  // Cancelling puts reserved stock back
  if (status === 'cancelled') {
    for (const item of order.items) {
      if (item.madeToOrder) continue;
      const product = await Product.findOneAndUpdate(
        { _id: item.product, store: req.store._id },
        { $inc: { stock: item.quantity, soldCount: -item.quantity } },
        { returnDocument: 'after' }
      );
      if (product) {
        await InventoryLog.create({
          store: req.store._id, product: product._id, change: item.quantity, stockAfter: product.stock, reason: 'order_cancelled', order: order._id,
        });
      }
    }
  }
  res.json({ success: true, order, next: NEXT });
};

// GET /api/orders/requests
export const listRequests = async (req, res) => {
  const requests = await CustomRequest.find({ store: req.store._id }).sort({ createdAt: -1 }).limit(200);
  res.json({ success: true, requests, statuses: REQUEST_STATUSES });
};

// PATCH /api/orders/requests/:id { status }
export const updateRequestStatus = async (req, res) => {
  const request = await findMine(CustomRequest, req, 'Request');
  if (!REQUEST_STATUSES.includes(req.body?.status)) throw new ApiError(400, 'Unknown request status');
  request.status = req.body.status;
  await request.save();
  res.json({ success: true, request });
};
