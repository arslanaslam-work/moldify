import { BUSINESS_CATEGORIES, RESERVED_SLUGS } from '../data/categories.js';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
const isPhone = (v) => /^[+\d][\d\s-]{6,19}$/.test(v.trim());

export const DESCRIPTION_MIN = 20;

// Returns a problem message for a store URL, or null if it's fine
export const slugProblem = (slug = '') => {
  if (typeof slug !== 'string') return 'Store URL must be text';
  if (slug.length < 3 || slug.length > 40) return 'Store URL must be 3–40 characters';
  if (!SLUG_RE.test(slug)) return 'Use lowercase letters, numbers and single dashes only';
  if (RESERVED_SLUGS.includes(slug)) return 'This URL is reserved — please choose another';
  return null;
};

// Shared rules for profile fields. `partial` = only check fields that were sent.
function checkProfile(body, partial) {
  const errors = [];
  const has = (k) => !partial || body[k] !== undefined;
  // Types first: text fields must be text, groups must be objects
  const typeErrors = [];
  ['name', 'description', 'tagline', 'businessType', 'logo', 'banner', 'slug'].forEach((k) => {
    if (body[k] !== undefined && typeof body[k] !== 'string') typeErrors.push(`${k} must be text`);
  });
  ['contact', 'social', 'content', 'shop'].forEach((k) => {
    const v = body[k];
    if (v !== undefined && (v === null || typeof v !== 'object' || Array.isArray(v))) typeErrors.push(`${k} must be an object`);
  });
  ['contact', 'social'].forEach((group) => {
    const v = body[group];
    if (v && typeof v === 'object') {
      Object.entries(v).forEach(([k, x]) => {
        if (typeof x !== 'string') typeErrors.push(`${group}.${k} must be text`);
      });
    }
  });
  if (body.content && typeof body.content === 'object') {
    ['heroTitle', 'heroSubtitle', 'announcement'].forEach((k) => {
      if (body.content[k] !== undefined && typeof body.content[k] !== 'string') typeErrors.push(`content.${k} must be text`);
    });
  }
  if (typeErrors.length) return typeErrors;
  const { name, category, description, tagline, contact = {} } = body;

  if (has('name')) {
    if (!name || !name.trim()) errors.push('Business name is required');
    else if (name.trim().length > 60) errors.push('Business name must be 60 characters or fewer');
  }
  if (has('category') && !BUSINESS_CATEGORIES.includes(category)) errors.push('Please choose a business category');
  if (has('description')) {
    const d = (description || '').trim();
    if (d.length < DESCRIPTION_MIN) errors.push(`Describe your business in at least ${DESCRIPTION_MIN} characters`);
    if (d.length > 600) errors.push('Description must be 600 characters or fewer');
  }
  if (tagline && tagline.length > 100) errors.push('Tagline must be 100 characters or fewer');
  if (body.businessType && String(body.businessType).trim().length > 40) errors.push('Type of business must be 40 characters or fewer');
  if (body.shop !== undefined) {
    const shop = body.shop || {};
    const money = (v) => v === null || v === '' || (Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100000);
    if (shop.deliveryFee !== undefined && !money(shop.deliveryFee)) errors.push('Delivery fee must be a number between 0 and 100,000');
    if (shop.freeDeliveryOver !== undefined && !money(shop.freeDeliveryOver)) errors.push('Free delivery amount must be a positive number');
    if (shop.deliveryNote && String(shop.deliveryNote).length > 160) errors.push('Delivery note must be 160 characters or fewer');
    if (shop.acceptCustomOrders !== undefined && ![true, false, null].includes(shop.acceptCustomOrders)) errors.push('Custom orders must be on or off');
  }
  const content = body.content || {};
  if (content.heroTitle && content.heroTitle.length > 90) errors.push('Headline must be 90 characters or fewer');
  if (content.heroSubtitle && content.heroSubtitle.length > 200) errors.push('Subtitle must be 200 characters or fewer');
  if (content.announcement && content.announcement.length > 100) errors.push('Announcement must be 100 characters or fewer');

  if (contact.email && !isEmail(contact.email)) errors.push('Contact email is not valid');
  if (contact.phone && !isPhone(contact.phone)) errors.push('Phone number is not valid');
  if (contact.whatsapp && !isPhone(contact.whatsapp)) errors.push('WhatsApp number is not valid');
  if (!partial || body.contact) {
    if (contact.city !== undefined || !partial) {
      if (!contact.city || !contact.city.trim()) errors.push('City is required');
    }
  }
  return errors;
}

export const createStoreValidator = (body) => {
  const errors = checkProfile(body, false);
  const contact = body.contact || {};
  if (!contact.phone && !contact.email) errors.push('Add at least a phone number or an email so customers can reach you');
  if (typeof body.slug !== 'string') return [...errors, 'Choose a store URL'];
  const problem = slugProblem(body.slug.toLowerCase());
  if (problem) errors.push(problem);
  return errors;
};

export const updateStoreValidator = (body) => checkProfile(body, true);

export const slugValidator = ({ slug }) => {
  if (typeof slug !== 'string') return ['Choose a store URL'];
  const problem = slugProblem(slug.toLowerCase());
  return problem ? [problem] : [];
};

export const publishValidator = ({ isPublished }) =>
  typeof isPublished === 'boolean' ? [] : ['isPublished must be true or false'];
