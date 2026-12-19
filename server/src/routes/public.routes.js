// Routes customers use without an account
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getPublicStore, getPublicProduct, createOrder, trackOrder, createCustomRequest } from '../controllers/public.controller.js';
import { optionalAuth } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { placeOrderValidator, customRequestValidator } from '../validators/order.validator.js';
import config from '../config/env.js';

const router = Router();

// Protects stores from spam orders / requests
const customerLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: Number(process.env.ORDER_RATE_LIMIT) || (config.isDev ? 60 : 12),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many orders from this connection. Please wait a few minutes and try again.' },
});

// optionalAuth: lets the owner preview their unpublished store
router.get('/stores/:slug', optionalAuth, getPublicStore);
router.get('/stores/:slug/products/:product', optionalAuth, getPublicProduct);
router.post('/stores/:slug/orders', optionalAuth, customerLimiter, validate(placeOrderValidator), createOrder);
router.get('/stores/:slug/orders/:orderNumber', trackOrder);
router.post('/stores/:slug/requests', optionalAuth, customerLimiter, validate(customRequestValidator), createCustomRequest);

export default router;
