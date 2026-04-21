import { ProductModel, ProductFull } from '../models/product.model';
import { InventoryModel } from '../models/inventory.model';
import { VariantModel } from '../models/variant.model';
import { AppError } from '../middleware/error-handler';
import { CreateProductInput, UpdateProductInput, ProductQueryInput } from '../validators/product.schema';

export class ProductService {
  static async getAll(params: ProductQueryInput) {
    return ProductModel.findAll(params);
  }

  static async getById(id: string): Promise<ProductFull> {
    const product = await ProductModel.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  static async getByBarcode(barcode: string): Promise<ProductFull> {
    const product = await ProductModel.findByBarcode(barcode);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  static async create(data: CreateProductInput): Promise<ProductFull> {
    const product = await ProductModel.create(data);

    // If it has variants and we passed them, create them
    if (data.has_variants && data.variants && data.variants.length > 0) {
      for (const variantData of data.variants) {
         const variant = await VariantModel.create({
            ...variantData,
            product_id: product.id,
         });

         await InventoryModel.initializeStock({
             product_id: product.id,
             variant_id: variant.id,
             quantity: 0,
             low_stock_threshold: data.low_stock_threshold
         });
      }
    } else if (!data.has_variants) {
       // Create initial stock for simple product
       await InventoryModel.initializeStock({
           product_id: product.id,
           quantity: data.initial_stock || 0,
           low_stock_threshold: data.low_stock_threshold || 10
       });
    }

    // Return full loaded product
    return this.getById(product.id);
  }

  static async update(id: string, data: UpdateProductInput): Promise<ProductFull> {
    const product = await ProductModel.update(id, data);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return this.getById(id);
  }

  static async delete(id: string): Promise<void> {
    const product = await ProductModel.update(id, { is_active: false });
    if (!product) {
      throw new AppError('Product not found', 404);
    }
  }

  static async getLowStock() {
    return InventoryModel.getLowStock();
  }

  static async generateBarcode(): Promise<string> {
    let attempts = 0;
    while (attempts < 10) {
      // Generate 12 random digits
      let base = '';
      for (let i = 0; i < 12; i++) {
        base += Math.floor(Math.random() * 10).toString();
      }

      // Calculate EAN-13 Check Digit
      let sum = 0;
      for (let i = 0; i < 12; i++) {
        sum += parseInt(base[i]) * (i % 2 === 0 ? 1 : 3);
      }
      const checkDigit = (10 - (sum % 10)) % 10;
      const barcode = base + checkDigit;

      // Ensure global uniqueness
      const existing = await ProductModel.findByBarcode(barcode);
      if (!existing) {
        return barcode;
      }
      attempts++;
    }
    throw new AppError('Failed to generate unique barcode', 500);
  }
}
