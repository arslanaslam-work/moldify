import { Router } from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.middleware.js';
import { imageUpload, saveImage, MAX_IMAGE_SIZE_MB } from '../config/upload.js';
import { rateLimit } from 'express-rate-limit';
import ApiError from '../utils/ApiError.js';

const router = Router();

// Wraps multer so its errors become friendly ApiErrors
const singleImage = (field) => (req, res, next) =>
  imageUpload.single(field)(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return next(new ApiError(400, `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB`));
    }
    next(err);
  });

// Limits uploads per connection (protects disk / the free Cloudinary quota)
const uploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: Number(process.env.UPLOAD_RATE_LIMIT) || 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many uploads. Please wait a few minutes.' },
});

// POST /api/uploads/image  (protected) — form field name: "image"
router.post('/image', protect, uploadLimiter, singleImage('image'), async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image was uploaded');
  const url = await saveImage(req.file);
  res.status(201).json({ success: true, url, size: req.file.size });
});

export default router;
