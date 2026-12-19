import { Store, Theme } from '../models/index.js';
import { isImageUrl } from '../utils/images.js';
import ApiError from '../utils/ApiError.js';
import { slugProblem } from '../validators/store.validator.js';
import { getPresetForCategory } from '../data/themePresets.js';
import { defaultDesignFor } from '../services/design/defaultDesign.js';

const PROFILE_FIELDS = ['name', 'category', 'businessType', 'tagline', 'description', 'logo', 'banner'];
const CONTACT_FIELDS = ['email', 'phone', 'whatsapp', 'city', 'address'];
const SOCIAL_FIELDS = ['instagram', 'facebook'];

const pick = (obj = {}, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, typeof obj[k] === 'string' ? obj[k].trim() : obj[k]]));

// Only local uploads (or https URLs later, e.g. Cloudinary) are accepted as images

const findMyStore = async (userId) => {
  const store = await Store.findOne({ owner: userId });
  if (!store) throw new ApiError(404, 'You have not created a store yet');
  return store;
};

// GET /api/stores/check-slug/:slug  (public)
export const checkSlug = async (req, res) => {
  const slug = (req.params.slug || '').toLowerCase();
  const problem = slugProblem(slug);
  if (problem) return res.json({ success: true, slug, available: false, reason: problem });

  const taken = await Store.exists({ slug });
  res.json({
    success: true,
    slug,
    available: !taken,
    reason: taken ? 'This URL is already taken' : null,
  });
};

// POST /api/stores  (protected) — onboarding: create the owner's store
export const createStore = async (req, res) => {
  if (await Store.exists({ owner: req.user._id })) {
    throw new ApiError(409, 'You already have a store');
  }

  const slug = req.body.slug.toLowerCase();
  if (await Store.exists({ slug })) throw new ApiError(409, 'This store URL is already taken');
  if (req.body.logo && !isImageUrl(req.body.logo)) throw new ApiError(400, 'Invalid logo image');

  // Starter theme for "start over"; the actual first design is chosen per store
  const preset = getPresetForCategory(req.body.category);
  const profile = pick(req.body, PROFILE_FIELDS);
  const first = defaultDesignFor({ slug, ...profile });

  const store = await Store.create({
    owner: req.user._id,
    slug,
    ...profile,
    contact: pick(req.body.contact, CONTACT_FIELDS),
    social: pick(req.body.social, SOCIAL_FIELDS),
    design: first.design,
    presetKey: preset.key,
  });

  // Keep the starting design in the store's theme library
  const theme = await Theme.create({
    store: store._id,
    name: first.name,
    description: first.summary,
    summary: first.summary,
    rationale: first.rationale,
    direction: first.direction,
    source: 'fallback',
    design: first.design,
  });
  store.activeTheme = theme._id;
  await store.save();

  res.status(201).json({ success: true, store });
};

// GET /api/stores/me  (protected)
export const getMyStore = async (req, res) => {
  res.json({ success: true, store: await findMyStore(req.user._id) });
};

// PATCH /api/stores/me  (protected) — edit business profile, contact & location
export const updateMyStore = async (req, res) => {
  const store = await findMyStore(req.user._id);

  ['logo', 'banner'].forEach((k) => {
    if (req.body[k] !== undefined && !isImageUrl(req.body[k])) throw new ApiError(400, `Invalid ${k} image`);
  });

  Object.entries(pick(req.body, PROFILE_FIELDS)).forEach(([k, v]) => store.set(k, v));
  if (req.body.content && typeof req.body.content === 'object') {
    Object.entries(pick(req.body.content, ['heroTitle', 'heroSubtitle', 'announcement'])).forEach(([k, v]) => store.set(`content.${k}`, v));
    if (req.body.content.gallery !== undefined) {
      const gallery = req.body.content.gallery;
      if (!Array.isArray(gallery) || gallery.length > 8 || !gallery.every((u) => typeof u === 'string' && u && isImageUrl(u))) {
        throw new ApiError(400, 'Gallery must be up to 8 uploaded images');
      }
      store.set('content.gallery', gallery);
    }
  }
  Object.entries(pick(req.body.contact, CONTACT_FIELDS)).forEach(([k, v]) => store.set(`contact.${k}`, v));
  Object.entries(pick(req.body.social, SOCIAL_FIELDS)).forEach(([k, v]) => store.set(`social.${k}`, v));
  if (req.body.shop && typeof req.body.shop === 'object') {
    const shop = req.body.shop;
    const money = (v) => (v === null || v === '' ? null : Math.round(Number(v)));
    if (shop.deliveryFee !== undefined) store.set('shop.deliveryFee', money(shop.deliveryFee) ?? 0);
    if (shop.freeDeliveryOver !== undefined) store.set('shop.freeDeliveryOver', money(shop.freeDeliveryOver));
    if (shop.deliveryNote !== undefined) store.set('shop.deliveryNote', String(shop.deliveryNote).trim());
    if (shop.acceptCustomOrders !== undefined) store.set('shop.acceptCustomOrders', shop.acceptCustomOrders);
  }
  if (req.body.lowStockThreshold !== undefined) {
    const t = Number(req.body.lowStockThreshold);
    if (!Number.isInteger(t) || t < 0 || t > 1000) throw new ApiError(400, 'Low-stock alert must be a whole number between 0 and 1,000');
    store.lowStockThreshold = t;
  }

  if (!store.contact.phone && !store.contact.email) {
    throw new ApiError(400, 'Keep at least a phone number or an email so customers can reach you');
  }

  await store.save();
  res.json({ success: true, store });
};

// PATCH /api/stores/me/slug  (protected) — change the public store link
export const updateMySlug = async (req, res) => {
  const store = await findMyStore(req.user._id);
  const slug = req.body.slug.toLowerCase();

  if (slug !== store.slug) {
    if (await Store.exists({ slug })) throw new ApiError(409, 'This store URL is already taken');
    store.slug = slug;
    await store.save();
  }
  res.json({ success: true, store });
};

// PATCH /api/stores/me/publish  (protected) — show or hide the store to customers
export const setPublished = async (req, res) => {
  const store = await findMyStore(req.user._id);
  store.isPublished = req.body.isPublished;
  await store.save();
  res.json({ success: true, store });
};
