import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { adjustStockSchema, setStockSchema } from '../validators/inventory.schema';

const router = Router();

router.use(authenticate);

router.get('/low-stock', InventoryController.getLowStock);
router.get('/product/:productId', InventoryController.getProductInventory);

// Write operations restricted to owner/manager
router.patch('/:id/adjust', authorize('admin', 'manager'), validate(adjustStockSchema), InventoryController.adjustStock);
router.put('/:id', authorize('admin', 'manager'), validate(setStockSchema), InventoryController.setStock);

export default router;
