import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import orderRoutes from './order.routes';
import refundRoutes from './refund.routes';
import storeRoutes from './store.routes';
import userRoutes from './user.routes';
import inventoryRoutes from './inventory.routes';
import shiftRoutes from './shift.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/orders', orderRoutes);
router.use('/refunds', refundRoutes);
router.use('/store', storeRoutes);
router.use('/users', userRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/shifts', shiftRoutes);

export default router;
