import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { sendSuccess, sendCreated, getPaginationMeta } from '../utils/response';

export const ProductController = {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { products, total } = await ProductService.getAll(req.query as any);
      const meta = getPaginationMeta(
        Number(req.query.page) || 1,
        Number(req.query.limit) || 20,
        total
      );
      sendSuccess(res, products, 'Products retrieved', 200, meta);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getById(req.params.id as string);
      sendSuccess(res, product);
    } catch (error) {
      next(error);
    }
  },

  async getByBarcode(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getByBarcode(req.params.barcode as string);
      sendSuccess(res, product);
    } catch (error) {
      next(error);
    }
  },

  async generateBarcode(req: Request, res: Response, next: NextFunction) {
    try {
      const barcode = await ProductService.generateBarcode();
      sendSuccess(res, { barcode });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.create(req.body);
      sendCreated(res, product, 'Product created successfully');
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.update(req.params.id as string, req.body);
      sendSuccess(res, product, 'Product updated successfully');
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ProductService.delete(req.params.id as string);
      sendSuccess(res, null, 'Product deactivated successfully');
    } catch (error) {
      next(error);
    }
  },

  async getLowStock(req: Request, res: Response, next: NextFunction) {
    try {
      const products = await ProductService.getLowStock();
      sendSuccess(res, products);
    } catch (error) {
      next(error);
    }
  },
};
