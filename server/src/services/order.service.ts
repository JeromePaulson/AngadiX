import { OrderModel, OrderWithItems, Order } from '../models/order.model';
import { ProductModel } from '../models/product.model';
import { VariantModel } from '../models/variant.model';
import { StoreModel } from '../models/store.model';
import { AppError } from '../middleware/error-handler';
import { CreateOrderInput, OrderQueryInput } from '../validators/order.schema';

export class OrderService {
  static async checkout(data: CreateOrderInput, cashierId: string): Promise<OrderWithItems> {
    const store = await StoreModel.get();
    if (!store) {
      throw new AppError('Store is not configured', 500);
    }

    let subtotal = 0;
    const enrichedItems = [];

    // Verify each item's price and stock
    for (const item of data.items) {
      const product = await ProductModel.findById(item.product_id);
      
      if (!product || !product.is_active) {
        throw new AppError(`Product ${item.product_id} not found or inactive`, 400);
      }

      let unitPrice = product.selling_price;
      let productName = product.name;
      let variantName = null;

      if (item.variant_id) {
        if (!product.has_variants) {
           throw new AppError(`Product ${product.name} does not have variants but a variant ID was provided`, 400);
        }
        
        const variant = product.variants?.find((v: any) => v.id === item.variant_id);
        if (!variant || !variant.is_active) {
            throw new AppError(`Variant ${item.variant_id} not found or inactive for product ${product.name}`, 400);
        }
        unitPrice = variant.selling_price;
        variantName = variant.name;
      } else if (product.has_variants) {
         throw new AppError(`Product ${product.name} requires a variant ID`, 400);
      }

      const itemSubtotal = (unitPrice * item.quantity) - item.discount_amount;
      if (itemSubtotal < 0) {
          throw new AppError(`Item discount exceeds item total for ${productName}`, 400);
      }

      subtotal += itemSubtotal;
      
      enrichedItems.push({
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: productName,
        variant_name: variantName,
        unit_price: unitPrice,
        quantity: item.quantity,
        discount_amount: item.discount_amount,
        subtotal: itemSubtotal
      });
    }

    // Calculate order totals
    // Tax is applied after discount.
    const taxAmount = Number(((subtotal - data.discount_amount) * (store.tax_rate / 100)).toFixed(2));
    const totalAmount = subtotal - data.discount_amount + taxAmount;

    if (totalAmount < 0) {
      throw new AppError('Order discount exceeds subtotal', 400);
    }

    if (data.amount_tendered < totalAmount) {
      throw new AppError('Amount tendered is less than total amount', 400);
    }

    const changeGiven = Number((data.amount_tendered - totalAmount).toFixed(2));
    const orderNumber = await OrderModel.generateOrderNumber();

    // Create order transaction
    return OrderModel.create({
      order_number: orderNumber,
      cashier_id: cashierId,
      location_id: data.location_id,
      subtotal,
      tax_amount: taxAmount,
      discount_amount: data.discount_amount,
      total_amount: totalAmount,
      amount_tendered: data.amount_tendered,
      change_given: changeGiven,
      payment_method: data.payment_method,
      notes: data.notes,
      items: enrichedItems,
    });
  }

  static async getAll(params: OrderQueryInput) {
    return OrderModel.findAll(params);
  }

  static async getById(id: string) {
    const order = await OrderModel.findById(id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    return order;
  }

  static async getDailySummary() {
    return OrderModel.getDailySummary();
  }
}
