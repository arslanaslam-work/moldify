// Client-side checks (the server checks everything again)
export const isEmail = (v = '') => /^\S+@\S+\.\S+$/.test(v.trim());
export const isPhone = (v = '') => /^[+\d][\d\s-]{6,19}$/.test(v.trim());
export const DESCRIPTION_MIN = 20;

export function validateContact(contact) {
  const e = {};
  const { phone = '', whatsapp = '', email = '', city = '' } = contact;
  if (!phone.trim() && !email.trim()) e.contact = 'Add at least a phone number or an email.';
  if (phone && !isPhone(phone)) e.phone = 'Enter a valid phone number';
  if (whatsapp && !isPhone(whatsapp)) e.whatsapp = 'Enter a valid WhatsApp number';
  if (email && !isEmail(email)) e.email = 'Enter a valid email';
  if (!city.trim()) e.city = 'Enter your city';
  return e;
}

export function validateProfile({ name = '', category = '', description = '' }) {
  const e = {};
  if (!name.trim()) e.name = 'Enter your business name';
  if (!category) e.category = 'Choose the option that fits best';
  if (description.trim().length < DESCRIPTION_MIN) {
    e.description = `Write at least ${DESCRIPTION_MIN} characters so customers know what you do`;
  }
  return e;
}
