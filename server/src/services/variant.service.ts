import { VariantModel, Variant } from '../models/variant.model';
import { InventoryModel } from '../models/inventory.model';
import { ProductModel } from '../models/product.model';
import { AppError } from '../middleware/error-handler';
import { CreateVariantInput, UpdateVariantInput } from '../validators/variant.schema';

export class VariantService {
  static async getByProductId(productId: string): Promise<Variant[]> {
    return VariantModel.findByProductId(productId);
  }

  static async create(productId: string, data: CreateVariantInput): Promise<Variant> {
    const product = await ProductModel.findById(productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (data.barcode) {
      const existingSku = await VariantModel.findByBarcode(data.barcode);
      if (existingSku) {
          throw new AppError('Barcode already exists on another variant', 400);
      }
    }

    const variant = await VariantModel.create({
      product_id: productId,
      barcode: data.barcode,
      sku: data.sku,
      name: data.name,
      cost_price: data.cost_price,
      selling_price: data.selling_price,
      attributes: data.attributes,
      sort_order: data.sort_order,
    });

    // Create a default inventory record for the new variant
    await InventoryModel.initializeStock({
        product_id: productId,
        variant_id: variant.id,
        quantity: 0,
        low_stock_threshold: 10
    });

    return variant;
  }

  static async update(productId: string, id: string, data: UpdateVariantInput): Promise<Variant> {
    if (data.barcode) {
      const existing = await VariantModel.findByBarcode(data.barcode);
      if (existing && existing.id !== id) {
          throw new AppError('Barcode already exists on another variant', 400);
      }
    }

    const variant = await VariantModel.update(id, data);
    if (!variant) {
      throw new AppError('Variant not found', 404);
    }
    return variant;
  }

  static async delete(productId: string, id: string): Promise<void> {
    const variant = await VariantModel.update(id, { is_active: false });
    if (!variant) {
      throw new AppError('Variant not found', 404);
    }
  }
}
