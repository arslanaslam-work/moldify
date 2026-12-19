import { Router } from 'express';
import { THEME_PRESETS } from '../data/themePresets.js';

const router = Router();

// GET /api/themes/presets — the predefined themes (public)
router.get('/presets', (_req, res) => {
  res.json({ success: true, presets: THEME_PRESETS });
});

export default router;
