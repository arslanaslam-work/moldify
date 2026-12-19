// Turns stored contact details into safe, clickable links.

const digits = (v = '') => v.replace(/[^\d+]/g, '');

export const telLink = (phone) => (digits(phone) ? `tel:${digits(phone)}` : null);

// WhatsApp needs the international number without "+": 0300 1234567 -> 923001234567
export function whatsappLink(phone, text = '') {
  let n = digits(phone).replace(/^\+/, '');
  if (!n) return null;
  if (n.startsWith('0')) n = `92${n.slice(1)}`; // Pakistan local format
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export const mailLink = (email) => (email ? `mailto:${email}` : null);

export function instagramLink(handle = '') {
  const h = handle.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[^\w.]/g, '');
  return h ? { href: `https://instagram.com/${h}`, label: `@${h}` } : null;
}

export function facebookLink(page = '') {
  const p = page.trim().replace(/^https?:\/\/(www\.)?facebook\.com\//i, '').replace(/[^\w.-]/g, '');
  return p ? { href: `https://facebook.com/${p}`, label: p } : null;
}

export const mapsLink = (address, city) => {
  const q = [address, city].filter(Boolean).join(', ');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
};
