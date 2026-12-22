// A contact request submitted from the landing page footer (no account needed).
// Stores normalized email, submission timestamp and request status.
import mongoose from 'mongoose';

export const CONTACT_STATUSES = ['new', 'contacted', 'closed'];

const contactRequestSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
      match: [/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, 'Please enter a valid email address'],
    },
    status: {
      type: String,
      enum: CONTACT_STATUSES,
      default: 'new',
      index: true,
    },
    source: {
      type: String,
      trim: true,
      default: 'footer',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

contactRequestSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const ContactRequest = mongoose.model('ContactRequest', contactRequestSchema);
export default ContactRequest;
