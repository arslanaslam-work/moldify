import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getStatus, generate, reviewCurrent } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadMyStore } from '../middleware/store.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { generateValidator } from '../validators/ai.validator.js';

const router = Router();

// Short-term guard against double clicks / scripts (the daily cap lives in the service)
const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'You’re generating designs very quickly. Please wait a minute and try again.' },
});

router.use(protect, loadMyStore);
router.get('/status', getStatus);
router.get('/review', reviewCurrent);
router.post('/generate', generateLimiter, validate(generateValidator), generate);

export default router;
