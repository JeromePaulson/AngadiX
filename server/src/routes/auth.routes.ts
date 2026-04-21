import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rate-limit';
import { loginSchema, loginPinSchema, refreshTokenSchema, createUserSchema, updateUserSchema } from '../validators/auth.schema';

const router = Router();

// Public routes
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/login/pin', authLimiter, validate(loginPinSchema), AuthController.loginWithPin);
router.post('/refresh', validate(refreshTokenSchema), AuthController.refresh);

// Protected routes
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.getProfile);

export default router;
