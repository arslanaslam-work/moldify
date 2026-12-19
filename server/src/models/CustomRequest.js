// A custom-order request or quote request sent from a public storefront
// (e.g. a birthday cake design, a crochet commission, a furniture size).
// It is not an order: the owner replies, agrees the details and price, and
// can then take the order. Customers don't need an account.
import mongoose from 'mongoose';

export const REQUEST_STATUSES = ['new', 'contacted', 'accepted', 'declined', 'done'];

const customRequestSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    reference: { type: String, required: true, unique: true }, // e.g. REQ-7KD2PQ
    customer: {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      phone: { type: String, required: true, trim: true, maxlength: 20 },
      email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
      city: { type: String, trim: true, maxlength: 60, default: '' },
    },
    // Optional: the product it is based on
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, trim: true, default: '' },
    details: { type: String, required: true, trim: true, maxlength: 1500 },
    budget: { type: String, trim: true, maxlength: 40, default: '' },
    neededBy: { type: Date, default: null },
    status: { type: String, enum: REQUEST_STATUSES, default: 'new', index: true },
  },
  { timestamps: true }
);

const CustomRequest = mongoose.model('CustomRequest', customRequestSchema);
export default CustomRequest;
