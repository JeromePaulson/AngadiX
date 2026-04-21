import { Router } from 'express';
import { VariantController } from '../controllers/variant.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createVariantSchema, updateVariantSchema } from '../validators/variant.schema';

// This router will be mounted at /products/:productId/variants
const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', VariantController.getByProductId);
router.post('/', authorize('admin', 'manager'), validate(createVariantSchema), VariantController.create);
router.put('/:id', authorize('admin', 'manager'), validate(updateVariantSchema), VariantController.update);
router.delete('/:id', authorize('admin', 'manager'), VariantController.delete);

export default router;
