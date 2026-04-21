import { Router } from 'express';
import { RefundController } from '../controllers/refund.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createRefundSchema, refundQuerySchema } from '../validators/refund.schema';

const router = Router();

router.use(authenticate);

router.post('/', authorize('admin', 'manager'), validate(createRefundSchema), RefundController.create);
router.get('/', validate(refundQuerySchema, 'query'), RefundController.getAll);
router.get('/:id', RefundController.getById);

export default router;
