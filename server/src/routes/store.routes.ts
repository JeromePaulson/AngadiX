import { Router } from 'express';
import { StoreController } from '../controllers/store.controller';
import { AuthController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public: first-time setup check and setup action
router.get('/check', StoreController.checkSetup);
router.post('/setup', AuthController.setupStore);

// Protected routes
router.get('/', authenticate, StoreController.get);
router.put('/', authenticate, authorize('admin'), StoreController.update);

export default router;
