import { Request, Response, NextFunction } from 'express';
import { VariantService } from '../services/variant.service';
import { sendSuccess, sendCreated } from '../utils/response';

export const VariantController = {
  async getByProductId(req: Request, res: Response, next: NextFunction) {
    try {
      const variants = await VariantService.getByProductId(req.params.productId as string);
      sendSuccess(res, variants, 'Variants retrieved');
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const variant = await VariantService.create(req.params.productId as string, req.body);
      sendCreated(res, variant, 'Variant created successfully');
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const variant = await VariantService.update(req.params.productId as string, req.params.id as string, req.body);
      sendSuccess(res, variant, 'Variant updated successfully');
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await VariantService.delete(req.params.productId as string, req.params.id as string);
      sendSuccess(res, null, 'Variant deactivated successfully');
    } catch (error) {
      next(error);
    }
  },
};
