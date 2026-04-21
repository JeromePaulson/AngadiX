import { Request, Response, NextFunction } from 'express';
import { InventoryService } from '../services/inventory.service';
import { sendSuccess } from '../utils/response';

export const InventoryController = {
  async getLowStock(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await InventoryService.getLowStock(req.query.location_id as string);
      sendSuccess(res, items, 'Low stock items retrieved');
    } catch (error) {
      next(error);
    }
  },

  async adjustStock(req: Request, res: Response, next: NextFunction) {
    try {
      const inventory = await InventoryService.adjustStock(req.params.id as string, req.body);
      sendSuccess(res, inventory, 'Stock adjusted successfully');
    } catch (error) {
      next(error);
    }
  },

  async setStock(req: Request, res: Response, next: NextFunction) {
    try {
      const inventory = await InventoryService.setStock(req.params.id as string, req.body);
      sendSuccess(res, inventory, 'Stock set successfully');
    } catch (error) {
      next(error);
    }
  },

  async getProductInventory(req: Request, res: Response, next: NextFunction) {
    try {
      const inventory = await InventoryService.getProductInventory(req.params.productId as string, req.query.location_id as string);
      sendSuccess(res, inventory, 'Inventory retrieved');
    } catch (error) {
      next(error);
    }
  }
};
