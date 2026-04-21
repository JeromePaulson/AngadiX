import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', CategoryController.getAll);
router.post('/', authorize('admin', 'manager'), CategoryController.create);
router.put('/:id', authorize('admin', 'manager'), CategoryController.update);
router.delete('/:id', authorize('admin'), CategoryController.delete);

export default router;
