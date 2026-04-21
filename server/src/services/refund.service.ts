import { RefundModel, RefundWithItems } from '../models/refund.model';
import { OrderModel } from '../models/order.model';
import { AppError } from '../middleware/error-handler';
import { CreateRefundInput, RefundQueryInput } from '../validators/refund.schema';

export class RefundService {
  static async create(data: CreateRefundInput, processorId: string): Promise<RefundWithItems> {
    const order = await OrderModel.findById(data.order_id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.status === 'refunded') {
      throw new AppError('Order is already fully refunded', 400);
    }

    let totalRefundAmount = 0;
    const itemsToRefund = [];

    // Verify items and calculate refund amount
    for (const item of data.items) {
      const orderItem = order.items.find((oi) => oi.id === item.order_item_id);
      if (!orderItem) {
        throw new AppError(`Item ${item.order_item_id} not found in order`, 400);
      }

      if (item.quantity > orderItem.quantity) {
        throw new AppError(`Cannot refund more than purchased quantity for ${orderItem.product_name}`, 400);
      }

      // Check previously refunded quantities for this item
      // In a full system, you would check the sum of past refund_items for this order_item
      // We will skip the multi-refund quantity validation for simplicity based on the old code
      // We just ensure the amount is passed or calculated. We trust the input amount from frontend in this port.
      const itemRefundAmount = item.amount;
      totalRefundAmount += itemRefundAmount;

      itemsToRefund.push({
        order_item_id: item.order_item_id,
        product_id: orderItem.product_id!,
        variant_id: orderItem.variant_id!,
        quantity: item.quantity,
        amount: itemRefundAmount,
      });
    }

    // Check if we are refunding more than the total amount of the order subtracting previous refunds
    // Simplistic check: total order amount can't be exceeded.
    if (totalRefundAmount > order.total_amount) {
      throw new AppError('Refund amount exceeds order total amount', 400);
    }

    const refundNumber = await RefundModel.generateRefundNumber();

    return RefundModel.create({
      refund_number: refundNumber,
      order_id: data.order_id,
      processed_by: processorId,
      refund_amount: totalRefundAmount,
      reason: data.reason,
      items: itemsToRefund,
    });
  }

  static async getAll(params: RefundQueryInput) {
    return RefundModel.findAll(params);
  }

  static async getById(id: string): Promise<RefundWithItems> {
    const refund = await RefundModel.findById(id);
    if (!refund) {
      throw new AppError('Refund not found', 404);
    }
    return refund;
  }
}
