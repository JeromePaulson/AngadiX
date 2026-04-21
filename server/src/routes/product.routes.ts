import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema, productQuerySchema } from '../validators/product.schema';
import variantRoutes from './variant.routes';

const router = Router();

// All product routes require authentication
router.use(authenticate);

router.get('/', validate(productQuerySchema, 'query'), ProductController.getAll);
router.get('/low-stock', ProductController.getLowStock);
router.get('/barcode/generate', ProductController.generateBarcode);
router.get('/barcode/:barcode', ProductController.getByBarcode);
router.get('/:id', ProductController.getById);

// Write operations restricted to owner/manager
router.post('/', authorize('admin', 'manager'), validate(createProductSchema), ProductController.create);
router.delete('/:id', authorize('admin', 'manager'), ProductController.delete);

// Mount variants router
router.use('/:productId/variants', variantRoutes);

export default router;
