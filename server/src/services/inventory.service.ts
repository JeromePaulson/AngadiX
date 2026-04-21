import { InventoryModel, Inventory } from '../models/inventory.model';
import { AppError } from '../middleware/error-handler';
import { AdjustStockInput, SetStockInput } from '../validators/inventory.schema';

export class InventoryService {
  static async getLowStock(locationId?: string): Promise<any[]> {
    return InventoryModel.getLowStock(locationId);
  }

  static async adjustStock(id: string, payload: AdjustStockInput): Promise<Inventory> {
    const inventory = await InventoryModel.adjustStock(id, payload.adjustment);
    if (!inventory) {
      throw new AppError('Invalid adjustment: would result in negative stock or record not found', 400);
    }
    return inventory;
  }

  static async setStock(id: string, payload: SetStockInput): Promise<Inventory> {
    const inventory = await InventoryModel.setStock(id, payload.quantity, payload.low_stock_threshold);
    if (!inventory) {
      throw new AppError('Inventory record not found', 404);
    }
    return inventory;
  }

  static async getProductInventory(productId: string, locationId?: string): Promise<Inventory[]> {
    // In the future this might return multiple locations, for now it filters if locationId is provided
    // Let's implement a simple fetch or use getStock which gets a specific record
    // We can add a method if we need all variant stock.
    // Let's rely on product model loading full product data.
    return [];
  }
}
