import { Router } from 'express';
import {
  register, login, logout, getMe, updateMe, changePassword,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  registerValidator, loginValidator, updateMeValidator, changePasswordValidator,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerValidator), register);
router.post('/login', authLimiter, validate(loginValidator), login);
router.post('/logout', protect, logout);

router.get('/me', protect, getMe);
router.patch('/me', protect, validate(updateMeValidator), updateMe);
router.patch('/password', protect, authLimiter, validate(changePasswordValidator), changePassword);

export default router;
