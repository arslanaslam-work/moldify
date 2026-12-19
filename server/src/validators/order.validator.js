// Checks for what customers send from a storefront (no account needed)
const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);
const isPhone = (v) => /^[+\d][\d\s-]{6,19}$/.test(String(v).trim());
const len = (v) => String(v ?? '').trim().length;

function checkCustomer(c, { needsAddress }) {
  if (c === null || typeof c !== 'object' || Array.isArray(c)) return ['Enter your details'];
  const errors = [];
  const fields = ['name', 'phone', 'email', 'address', 'city', 'notes'];
  if (fields.some((k) => c[k] !== undefined && c[k] !== null && typeof c[k] !== 'string')) return ['Your details must be text'];
  if (len(c.name) < 2 || len(c.name) > 80) errors.push('Enter your name');
  if (!c.phone || !isPhone(c.phone)) errors.push('Enter a valid phone number, e.g. 0300 1234567');
  if (c.email && (!isEmail(c.email) || len(c.email) > 120)) errors.push('Email address is not valid');
  if (needsAddress) {
    if (len(c.address) < 5 || len(c.address) > 200) errors.push('Enter your delivery address');
    if (len(c.city) < 2 || len(c.city) > 60) errors.push('Enter your city');
  } else if (c.city && len(c.city) > 60) errors.push('City is too long');
  if (c.notes && len(c.notes) > 300) errors.push('Notes must be 300 characters or fewer');
  return errors;
}

export const placeOrderValidator = (body) => {
  const errors = checkCustomer(body.customer, { needsAddress: true });
  const items = body.items;
  if (!Array.isArray(items) || items.length === 0) errors.push('Your cart is empty');
  else if (items.length > 30) errors.push('An order can have up to 30 different items');
  else if (
    !items.every(
      (i) =>
        i && typeof i.product === 'string' && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= 99 &&
        (i.options === undefined || (typeof i.options === 'object' && !Array.isArray(i.options)))
    )
  ) {
    errors.push('Some cart items are not valid — please refresh the page');
  }
  return errors;
};

export const customRequestValidator = (body) => {
  const errors = checkCustomer(body, { needsAddress: false });
  if (['details', 'budget', 'neededBy', 'product'].some((k) => body[k] !== undefined && body[k] !== null && typeof body[k] !== 'string')) {
    return [...errors, 'Request details must be text'];
  }
  if (len(body.details) < 10) errors.push('Tell the store what you would like (at least 10 characters)');
  if (len(body.details) > 1500) errors.push('Details must be 1500 characters or fewer');
  if (body.budget && len(body.budget) > 40) errors.push('Budget is too long');
  if (body.neededBy && Number.isNaN(new Date(body.neededBy).getTime())) errors.push('Choose a valid date');
  return errors;
};
