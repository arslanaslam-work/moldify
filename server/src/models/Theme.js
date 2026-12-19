// Saved designs for a store: AI-generated variations, manual saves,
// and copies of presets. The store's live design lives on Store.design;
// a Theme is something the owner can compare, preview and apply.
import mongoose from 'mongoose';
import designSchema from './schemas/designSchema.js';

const themeSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    // ai = Gemini, fallback = Moldify's design library, manual = saved by the owner
    source: { type: String, enum: ['preset', 'ai', 'fallback', 'manual'], required: true },
    summary: { type: String, trim: true, maxlength: 300, default: '' },
    rationale: [{ type: String, trim: true, maxlength: 300 }],
    model: { type: String, default: '' }, // which Gemini model produced it
    direction: { type: String, default: '' }, // e.g. 'premium', 'creative'
    changes: [{ type: String, trim: true, maxlength: 300 }], // what it changes vs the store at the time
    // Optional copy suggested by the AI (applied only if the owner agrees)
    content: {
      heroTitle: { type: String, default: '' },
      heroSubtitle: { type: String, default: '' },
      announcement: { type: String, default: '' },
    },
    presetKey: { type: String, default: '' },
    design: { type: designSchema, required: true },

    // For AI themes: the brief that produced it (useful for regenerating)
    prompt: {
      category: String,
      description: String,
      personality: [String],
      audience: String,
      style: String,
      colors: String,
      usedLogo: Boolean,
    },
    batch: { type: String, default: '' }, // groups the variations from one generation
  },
  { timestamps: true }
);

const Theme = mongoose.model('Theme', themeSchema);
export default Theme;
