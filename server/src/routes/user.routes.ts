import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createUserSchema, updateUserSchema } from '../validators/auth.schema';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'manager'), AuthController.getAllUsers);
router.post('/', authorize('admin'), validate(createUserSchema), AuthController.createUser);
router.put('/:id', authorize('admin'), validate(updateUserSchema), AuthController.updateUser);
router.patch('/:id/status', authorize('admin'), AuthController.setUserStatus);

export default router;
