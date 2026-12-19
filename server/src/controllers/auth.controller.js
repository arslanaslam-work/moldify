import { User, Store } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { generateToken } from '../utils/token.js';

// Every auth response also says whether the owner has finished onboarding,
// so the frontend knows to send them to /onboarding or /dashboard.
const sendAuthResponse = async (res, statusCode, user) => {
  const store = await Store.findOne({ owner: user._id });
  res.status(statusCode).json({
    success: true,
    token: generateToken(user),
    user,
    store: store || null,
  });
};

// POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name: name.trim(), email, password });
  await sendAuthResponse(res, 201, user);
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +tokenVersion');
  // Same message for "no such user" and "wrong password" (don't reveal which emails exist)
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  user.lastLoginAt = new Date();
  await user.save();
  await sendAuthResponse(res, 200, user);
};

// POST /api/auth/logout  (protected)
// JWTs are stateless: the client deletes its token. This endpoint exists so the
// client has one place to call (and for future server-side session tracking).
export const logout = async (_req, res) => {
  res.json({ success: true, message: 'Logged out' });
};

// GET /api/auth/me  (protected)
export const getMe = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  res.json({ success: true, user: req.user, store: store || null });
};

// PATCH /api/auth/me  (protected) — update name and/or email
export const updateMe = async (req, res) => {
  const { name, email, currentPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (name !== undefined) user.name = name.trim();

  if (email !== undefined && email.toLowerCase() !== user.email) {
    // Changing the login email needs the current password
    if (!currentPassword || !(await user.comparePassword(currentPassword))) {
      throw new ApiError(400, 'Enter your current password to change your email');
    }
    if (await User.findOne({ email: email.toLowerCase() })) {
      throw new ApiError(409, 'That email is already used by another account');
    }
    user.email = email;
  }

  await user.save();
  res.json({ success: true, user });
};

// PATCH /api/auth/password  (protected)
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password +tokenVersion');

  // 400 (not 401) so the frontend doesn't treat a typo as an expired session
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Your current password is incorrect');
  }
  if (currentPassword === newPassword) throw new ApiError(400, 'Choose a password you haven’t used just now');

  user.password = newPassword; // hashed by the pre-save hook, old tokens stop working
  await user.save();

  // Fresh token so THIS device stays logged in
  res.json({ success: true, message: 'Password updated', token: generateToken(user) });
};
