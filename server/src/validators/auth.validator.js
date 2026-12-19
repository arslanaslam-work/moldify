// Plain-JS validators (no extra library). Each returns a list of error messages.
// Every field is type-checked first, so wrong types get a clear 400 (never a crash).
const isStr = (v) => typeof v === 'string';
const isEmail = (value) => isStr(value) && value.length <= 120 && /^\S+@\S+\.\S+$/.test(value);
const pw = (v) => isStr(v) && v.length >= 6 && v.length <= 128;

export const registerValidator = ({ name, email, password }) => {
  const errors = [];
  if (!isStr(name) || !name.trim()) errors.push('Name is required');
  else if (name.trim().length > 60) errors.push('Name must be 60 characters or fewer');
  if (!isEmail(email)) errors.push('A valid email is required');
  if (!pw(password)) errors.push('Password must be 6–128 characters');
  return errors;
};

export const loginValidator = ({ email, password }) => {
  const errors = [];
  if (!isEmail(email)) errors.push('A valid email is required');
  if (!isStr(password) || !password) errors.push('Password is required');
  return errors;
};

export const updateMeValidator = ({ name, email, currentPassword }) => {
  const errors = [];
  if (currentPassword !== undefined && !isStr(currentPassword)) errors.push('Enter your current password');
  if (name !== undefined && (!isStr(name) || !name.trim())) errors.push('Name cannot be empty');
  else if (name && name.trim().length > 60) errors.push('Name must be 60 characters or fewer');
  if (email !== undefined && !isEmail(email)) errors.push('A valid email is required');
  return errors;
};

export const changePasswordValidator = ({ currentPassword, newPassword }) => {
  const errors = [];
  if (!isStr(currentPassword) || !currentPassword) errors.push('Enter your current password');
  if (!pw(newPassword)) errors.push('New password must be 6–128 characters');
  return errors;
};
