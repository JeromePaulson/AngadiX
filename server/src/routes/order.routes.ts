import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, orderQuerySchema } from '../validators/order.schema';

const router = Router();

router.use(authenticate);

router.post('/', validate(createOrderSchema), OrderController.checkout);
router.get('/', validate(orderQuerySchema, 'query'), OrderController.getAll);
router.get('/daily-summary', authorize('admin', 'manager'), OrderController.getDailySummary);
router.get('/:id', OrderController.getById);

export default router;
