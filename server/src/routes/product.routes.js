import { Router } from 'express';
import {
  listMyProducts, getMyProduct, createProduct, updateProduct, deleteProduct, adjustStock, inventoryHistory, renameCategory,
} from '../controllers/product.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { loadMyStore } from '../middleware/store.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { createProductValidator, updateProductValidator } from '../validators/product.validator.js';

const router = Router();

// The logged-in owner's own catalogue only
router.use(protect, loadMyStore);
router.get('/', listMyProducts);
router.post('/', validate(createProductValidator), createProduct);
router.patch('/categories', renameCategory); // before /:id so it isn't read as an id
router.get('/:id', getMyProduct);
router.patch('/:id', validate(updateProductValidator), updateProduct);
router.delete('/:id', deleteProduct);
router.patch('/:id/stock', adjustStock);
router.get('/:id/inventory', inventoryHistory);

export default router;
