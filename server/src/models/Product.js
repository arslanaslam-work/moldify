// A product in a store's catalogue. Stock lives here (stock field);
// every stock change is also recorded in InventoryLog.
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 100 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null }, // optional "was" price
    category: { type: String, trim: true, default: 'General' },
    images: [{ type: String }],

    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: null }, // null = use store default
    sku: { type: String, trim: true, default: '' },

    isVisible: { type: Boolean, default: true }, // hidden products never show on the storefront
    featured: { type: Boolean, default: false }, // shown in "featured" sections
    // Optional details, e.g. [{ label: 'Battery', value: '30 hours' }] — used by comparison tables
    specs: {
      type: [{ label: { type: String, trim: true, maxlength: 40 }, value: { type: String, trim: true, maxlength: 80 }, _id: false }],
      default: [],
    },
    // Variations customers choose from, e.g. [{ name: 'Size', values: ['S', 'M', 'L'] }]
    options: {
      type: [
        {
          name: { type: String, trim: true, maxlength: 30, required: true },
          values: { type: [{ type: String, trim: true, maxlength: 30 }], default: [] },
          _id: false,
        },
      ],
      default: [],
    },
    // Made to order: no stock count; the owner makes it after the order (cakes, crochet, furniture…)
    madeToOrder: { type: Boolean, default: false },
    leadTime: { type: String, trim: true, maxlength: 60, default: '' }, // e.g. "Ready in 3–5 days"
    soldCount: { type: Number, default: 0 }, // for "bestselling" analytics
  },
  { timestamps: true }
);

// A slug only has to be unique inside one store
productSchema.index({ store: 1, slug: 1 }, { unique: true });
productSchema.index({ store: 1, category: 1 });
productSchema.index({ name: 'text', description: 'text' });

productSchema.virtual('inStock').get(function inStock() {
  return this.madeToOrder || this.stock > 0;
});

productSchema.set('toJSON', { virtuals: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
