import { Router } from 'express';
import {
  listThemes, applyTheme, applyPreset, updateDesign, saveCurrentAsTheme, deleteTheme, listHistory, restoreDesign,
} from '../controllers/design.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadMyStore } from '../middleware/store.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { themeNameValidator, designBodyValidator } from '../validators/ai.validator.js';

const router = Router();

// Every route works on the logged-in owner's own store only
router.use(protect, loadMyStore);
router.get('/themes', listThemes);
router.post('/themes', validate(themeNameValidator), saveCurrentAsTheme);
router.post('/themes/:id/apply', applyTheme);
router.delete('/themes/:id', deleteTheme);
router.post('/presets/:key/apply', applyPreset);
router.put('/', validate(designBodyValidator), updateDesign);
router.get('/history', listHistory);
router.post('/restore', restoreDesign);

export default router;
