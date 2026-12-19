import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

const readToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.split(' ')[1] : null;
};

// Finds the user for a token, or explains why the token is not acceptable
const userFromToken = async (token) => {
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new ApiError(401, err.name === 'TokenExpiredError' ? 'Your session has expired. Please log in again.' : 'Not authorized, invalid token');
  }

  const user = await User.findById(decoded.id).select('+passwordChangedAt +tokenVersion');
  if (!user) throw new ApiError(401, 'This account no longer exists');

  // A password change logs out every token issued before it
  if ((decoded.v || 0) !== (user.tokenVersion || 0)) {
    throw new ApiError(401, 'Your password was changed. Please log in again.');
  }
  return user;
};

/**
 * protect — only lets the request through if it has a valid JWT.
 * Expects header:  Authorization: Bearer <token>
 * Adds the logged-in user to req.user
 */
export const protect = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new ApiError(401, 'Not authorized, please log in');
  req.user = await userFromToken(token);
  next();
};

/**
 * optionalAuth — for public pages. Sets req.user if a valid token is sent,
 * but never blocks the request (customers browse without accounts).
 */
export const optionalAuth = async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch {
      req.user = null;
    }
  }
  next();
};

/**
 * authorize — restricts a route to certain roles.
 * Usage: router.get('/admin', protect, authorize('admin'), handler)
 */
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user?.role)) {
      throw new ApiError(403, 'You do not have permission to do this');
    }
    next();
  };
