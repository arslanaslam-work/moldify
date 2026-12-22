// Validation for public footer contact requests.
const isStr = (v) => typeof v === 'string';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const normalizeEmail = (value) => (isStr(value) ? value.trim().toLowerCase() : '');

export const contactRequestValidator = ({ email } = {}) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return ['Please enter your email address'];
  if (normalized.length > 120) return ['Email address must be 120 characters or fewer'];
  if (!EMAIL_RE.test(normalized)) return ['Please enter a valid email address'];
  return [];
};
