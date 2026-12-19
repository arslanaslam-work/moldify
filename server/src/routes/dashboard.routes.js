import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadMyStore } from '../middleware/store.middleware.js';

const router = Router();
router.get('/', protect, loadMyStore, getDashboard); // the owner's own store only
export default router;
