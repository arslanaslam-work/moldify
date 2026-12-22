// Central API router. Every feature module plugs in here.
// All routes below are mounted under /api (see app.js).
import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import storeRoutes from './store.routes.js';
import themeRoutes from './theme.routes.js';
import uploadRoutes from './upload.routes.js';
import publicRoutes from './public.routes.js';
import aiRoutes from './ai.routes.js';
import designRoutes from './design.routes.js';
import productRoutes from './product.routes.js';
import orderRoutes from './order.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import contactRoutes from './contact.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/stores', storeRoutes); // onboarding + store profile
router.use('/themes', themeRoutes); // design presets (AI themes in Stage 4)
router.use('/uploads', uploadRoutes); // images (local now, Cloudinary later)
router.use('/public', publicRoutes); // customer-facing data, no login needed
router.use('/ai', aiRoutes); // AI Design Assistant (Gemini + fallback)
router.use('/design', designRoutes); // design library, apply, customize
router.use('/products', productRoutes); // the owner's catalogue + stock
router.use('/orders', orderRoutes); // the owner's COD orders + custom requests
router.use('/dashboard', dashboardRoutes); // business summary: sales, bestsellers, low stock
router.use('/contact', contactRoutes); // landing footer contact requests

export default router;
