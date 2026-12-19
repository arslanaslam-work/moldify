// Slows down password guessing on the login/register endpoints.
import { rateLimit } from 'express-rate-limit';
import config from '../config/env.js';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: config.isDev ? 100 : 20, // attempts per IP per window
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please wait a few minutes and try again.' },
});
