// A business's store — its profile, contact info, branding and live design.
// One owner (User) has one Store.
import mongoose from 'mongoose';
import designSchema from './schemas/designSchema.js';
import { BUSINESS_CATEGORIES } from '../data/categories.js';

const storeSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // one store per owner (for now)
    },
    name: { type: String, required: [true, 'Business name is required'], trim: true, maxlength: 60 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 40,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Store URL can only use letters, numbers and dashes'],
    },
    category: { type: String, enum: BUSINESS_CATEGORIES, required: true },
    // The owner's own words for what they do, e.g. "Furniture workshop" (mainly for "other")
    businessType: { type: String, trim: true, maxlength: 40, default: '' },
    // Shop settings shown at checkout
    shop: {
      deliveryFee: { type: Number, min: 0, max: 100000, default: 0 },
      freeDeliveryOver: { type: Number, min: 0, default: null }, // order subtotal for free delivery
      deliveryNote: { type: String, trim: true, maxlength: 160, default: '' }, // e.g. "Delivery in Lahore within 2 days"
      acceptCustomOrders: { type: Boolean, default: null }, // null = decide from the category
    },
    tagline: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 600, default: '' },

    contact: {
      email: { type: String, trim: true, lowercase: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      whatsapp: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      address: { type: String, trim: true, default: '' },
    },
    social: {
      instagram: { type: String, trim: true, default: '' },
      facebook: { type: String, trim: true, default: '' },
    },

    logo: { type: String, default: '' },
    banner: { type: String, default: '' }, // hero image

    // Words and pictures on the homepage (all optional — sensible defaults are used)
    content: {
      heroTitle: { type: String, trim: true, maxlength: 90, default: '' },
      heroSubtitle: { type: String, trim: true, maxlength: 200, default: '' },
      announcement: { type: String, trim: true, maxlength: 100, default: '' },
      gallery: { type: [String], default: [] }, // up to 8 image URLs
    },

    // The design currently applied to the public storefront
    design: { type: designSchema, default: () => ({}) },
    activeTheme: { type: mongoose.Schema.Types.ObjectId, ref: 'Theme', default: null },

    // Previous live designs (newest first, max 10) so owners can undo/restore
    designHistory: {
      type: [
        {
          design: { type: designSchema },
          content: { heroTitle: String, heroSubtitle: String, announcement: String },
          label: { type: String, default: '' },
          at: { type: Date, default: Date.now },
          _id: false,
        },
      ],
      default: [],
      select: false,
    },
    presetKey: { type: String, default: '' },

    // Brand brief used by the AI Design Assistant (Stage 4)
    brand: {
      description: { type: String, trim: true, default: '' }, // what kind of website they want
      personality: [{ type: String, trim: true }], // e.g. ["warm", "playful"]
      audience: { type: String, trim: true, default: '' },
      style: { type: String, trim: true, default: '' },
      colors: { type: String, trim: true, default: '' }, // colour wishes in their words
      useLogo: { type: Boolean, default: true },
    },

    // True once the owner edits the design by hand (after applying a theme)
    designCustomized: { type: Boolean, default: false },

    // AI generations used today (day = date in Pacific time, when Gemini quotas reset)
    aiUsage: {
      day: { type: String, default: '' },
      count: { type: Number, default: 0 },
    },

    currency: { type: String, default: 'PKR' },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

storeSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.aiUsage;
    delete ret.designHistory;
    return ret;
  },
});

const Store = mongoose.model('Store', storeSchema);
export default Store;
