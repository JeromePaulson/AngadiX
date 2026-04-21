import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated, getPaginationMeta } from '../utils/response';

export const OrderController = {
  async checkout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const order = await OrderService.checkout(req.body, req.user!.id);
      sendCreated(res, order, 'Order completed successfully');
    } catch (error) {
      next(error);
    }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { orders, total } = await OrderService.getAll(req.query as any);
      const meta = getPaginationMeta(
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20,
        total
      );
      sendSuccess(res, orders, 'Orders retrieved', 200, meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await OrderService.getById(req.params.id as string);
      sendSuccess(res, order);
    } catch (error) {
      next(error);
    }
  },

  async getDailySummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await OrderService.getDailySummary();
      sendSuccess(res, summary);
    } catch (error) {
      next(error);
    }
  },
};
