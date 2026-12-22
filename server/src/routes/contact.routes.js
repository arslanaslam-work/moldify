import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createContactRequest } from '../controllers/contact.controller.js';
import validate from '../middleware/validate.middleware.js';
import { contactRequestValidator } from '../validators/contact.validator.js';
import config from '../config/env.js';

const router = Router();

// Guard against repeated spam submissions from one IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isDev ? 60 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please wait a few minutes and try again.' },
});

router.post('/', contactLimiter, validate(contactRequestValidator), createContactRequest);

export default router;
