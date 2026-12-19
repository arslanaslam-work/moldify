import { Router } from 'express';
import { listOrders, getOrder, updateOrderStatus, listRequests, updateRequestStatus } from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadMyStore } from '../middleware/store.middleware.js';

const router = Router();

// The logged-in owner's own orders only
router.use(protect, loadMyStore);
router.get('/', listOrders);
router.get('/requests', listRequests);
router.patch('/requests/:id', updateRequestStatus);
router.get('/:id', getOrder);
router.patch('/:id/status', updateOrderStatus);

export default router;
