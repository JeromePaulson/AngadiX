import { Request, Response, NextFunction } from 'express';
import { StoreService } from '../services/store.service';
import { sendSuccess } from '../utils/response';

export const StoreController = {
  async get(req: Request, res: Response, next: NextFunction) {
    try {
      const store = await StoreService.get();
      sendSuccess(res, store);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const store = await StoreService.update(req.body);
      sendSuccess(res, store, 'Store settings updated');
    } catch (error) {
      next(error);
    }
  },

  async checkSetup(req: Request, res: Response, next: NextFunction) {
    try {
      const isSetup = await StoreService.isSetupComplete();
      sendSuccess(res, { is_setup: isSetup });
    } catch (error) {
      next(error);
    }
  },
};
