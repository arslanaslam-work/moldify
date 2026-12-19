// History of every stock change: restocks, manual edits and order deductions.
// Product.stock always holds the current number; this collection explains how it got there.
import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    change: { type: Number, required: true }, // +10 restock, -2 sold
    stockAfter: { type: Number, required: true, min: 0 },
    reason: {
      type: String,
      enum: ['initial', 'restock', 'manual_adjustment', 'order_placed', 'order_cancelled'],
      required: true,
    },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    note: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const InventoryLog = mongoose.model('InventoryLog', inventoryLogSchema);
export default InventoryLog;
