// Product checks for the owner's catalogue (create = all required fields, update = only sent ones)
import { isImageUrl } from '../utils/images.js';

const MAX = { name: 100, description: 2000, category: 40, images: 6, options: 3, values: 20, specs: 10, price: 10_000_000, stock: 100_000 };
const isNum = (v, min, max) => v !== '' && v !== null && Number.isFinite(Number(v)) && Number(v) >= min && Number(v) <= max;

function check(body, partial) {
  const errors = [];
  const has = (k) => !partial || body[k] !== undefined;

  if (has('name') && (!body.name || !String(body.name).trim())) errors.push('Product name is required');
  if (body.name && String(body.name).trim().length > MAX.name) errors.push(`Product name must be ${MAX.name} characters or fewer`);
  if (has('price') && !isNum(body.price, 0, MAX.price)) errors.push('Enter a price (0 or more)');
  if (body.compareAtPrice !== undefined && body.compareAtPrice !== null && body.compareAtPrice !== '' && !isNum(body.compareAtPrice, 0, MAX.price)) {
    errors.push('The “was” price must be a number');
  }
  if (body.description && String(body.description).length > MAX.description) errors.push(`Description must be ${MAX.description} characters or fewer`);
  if (body.category && String(body.category).trim().length > MAX.category) errors.push(`Category must be ${MAX.category} characters or fewer`);
  if (body.stock !== undefined && !(Number.isInteger(Number(body.stock)) && isNum(body.stock, 0, MAX.stock))) errors.push('Stock must be a whole number (0 or more)');
  if (body.leadTime && String(body.leadTime).length > 60) errors.push('Preparation time must be 60 characters or fewer');

  if (body.images !== undefined) {
    if (!Array.isArray(body.images) || body.images.length > MAX.images || !body.images.every((u) => typeof u === 'string' && u && isImageUrl(u))) {
      errors.push(`Add up to ${MAX.images} uploaded images`);
    }
  }
  if (body.options !== undefined) {
    const ok =
      Array.isArray(body.options) &&
      body.options.length <= MAX.options &&
      body.options.every(
        (o) =>
          o && typeof o.name === 'string' && o.name.trim() && o.name.trim().length <= 30 &&
          Array.isArray(o.values) && o.values.length >= 1 && o.values.length <= MAX.values &&
          o.values.every((v) => typeof v === 'string' && v.trim() && v.trim().length <= 30)
      );
    if (!ok) errors.push(`Variations: up to ${MAX.options} (e.g. Size, Colour), each with 1–${MAX.values} choices`);
    else {
      const names = body.options.map((o) => o.name.trim().toLowerCase());
      if (new Set(names).size !== names.length) errors.push('Each variation needs a different name');
    }
  }
  if (body.specs !== undefined) {
    const ok =
      Array.isArray(body.specs) &&
      body.specs.length <= MAX.specs &&
      body.specs.every((s) => s && typeof s.label === 'string' && s.label.trim() && s.label.length <= 40 && typeof s.value === 'string' && s.value.trim() && s.value.length <= 80);
    if (!ok) errors.push(`Details: up to ${MAX.specs}, each with a label and a value`);
  }
  ['featured', 'isVisible', 'madeToOrder'].forEach((k) => {
    if (body[k] !== undefined && typeof body[k] !== 'boolean') errors.push(`${k} must be true or false`);
  });
  return errors;
}

export const createProductValidator = (body) => check(body, false);
export const updateProductValidator = (body) => check(body, true);
