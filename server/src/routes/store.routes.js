import { Router } from 'express';
import {
  checkSlug, createStore, getMyStore, updateMyStore, updateMySlug, setPublished,
} from '../controllers/store.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import {
  createStoreValidator, updateStoreValidator, slugValidator, publishValidator,
} from '../validators/store.validator.js';

const router = Router();

router.get('/check-slug/:slug', checkSlug);

// Everything below belongs to the logged-in owner's own store only
router.post('/', protect, validate(createStoreValidator), createStore);
router.get('/me', protect, getMyStore);
router.patch('/me', protect, validate(updateStoreValidator), updateMyStore);
router.patch('/me/slug', protect, validate(slugValidator), updateMySlug);
router.patch('/me/publish', protect, validate(publishValidator), setPublished);

export default router;
