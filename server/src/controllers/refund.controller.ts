import { Request, Response, NextFunction } from 'express';
import { RefundService } from '../services/refund.service';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated, getPaginationMeta } from '../utils/response';

export const RefundController = {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.create(req.body, req.user!.id);
      sendCreated(res, refund, 'Refund processed successfully');
    } catch (error) {
      next(error);
    }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { refunds, total } = await RefundService.getAll(req.query as any);
      const meta = getPaginationMeta(
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20,
        total
      );
      sendSuccess(res, refunds, 'Refunds retrieved', 200, meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const refund = await RefundService.getById(req.params.id as string);
      sendSuccess(res, refund);
    } catch (error) {
      next(error);
    }
  },
};
