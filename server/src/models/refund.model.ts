import { query, withTransaction } from '../config/db';
import { PoolClient } from 'pg';

export interface Refund {
  id: string;
  refund_number: string;
  order_id: string;
  processed_by: string | null;
  refund_amount: number;
  reason: string;
  status: 'completed' | 'cancelled';
  created_at: Date;
  [key: string]: any;
}

export interface RefundItem {
  id: string;
  refund_id: string;
  order_item_id: string;
  quantity: number;
  amount: number;
  [key: string]: any;
}

export interface RefundWithItems extends Refund {
  items: RefundItem[];
  order_number?: string;
  processor_name?: string;
}

export const RefundModel = {
  async generateRefundNumber(): Promise<string> {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const result = await query<{ count: string }>(
      `SELECT COUNT(*) FROM refunds WHERE refund_number LIKE $1`,
      [`RFD-${today}-%`]
    );
    const count = parseInt(result.rows[0].count, 10) + 1;
    return `RFD-${today}-${count.toString().padStart(4, '0')}`;
  },

  async create(data: {
    refund_number: string;
    order_id: string;
    processed_by: string;
    refund_amount: number;
    reason: string;
    items: Array<{
      order_item_id: string;
      product_id: string;
      variant_id?: string | null;
      quantity: number;
      amount: number;
    }>;
  }): Promise<RefundWithItems> {
    return withTransaction(async (client: PoolClient) => {
      // Insert refund
      const refundResult = await client.query<Refund>(
        `INSERT INTO refunds (refund_number, order_id, processed_by, refund_amount, reason)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [data.refund_number, data.order_id, data.processed_by, data.refund_amount, data.reason]
      );
      const refund = refundResult.rows[0];

      // Insert refund items and restore stock in inventory
      const items: RefundItem[] = [];
      for (const item of data.items) {
        // Restore stock
        if (item.variant_id) {
           await client.query(
             `UPDATE inventory
              SET quantity = quantity + $1, updated_at = NOW()
              WHERE product_id = $2 AND variant_id = $3`,
             [item.quantity, item.product_id, item.variant_id]
           );
        } else {
           await client.query(
             `UPDATE inventory
              SET quantity = quantity + $1, updated_at = NOW()
              WHERE product_id = $2 AND variant_id IS NULL`,
             [item.quantity, item.product_id]
           );
        }

        // Insert refund item
        const itemResult = await client.query<RefundItem>(
          `INSERT INTO refund_items (refund_id, order_item_id, quantity, amount)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [refund.id, item.order_item_id, item.quantity, item.amount]
        );
        items.push(itemResult.rows[0]);
      }

      // Check if all items in the order have been fully refunded
      const txnItemsResult = await client.query<{ total_qty: string }>(
        `SELECT SUM(quantity) AS total_qty FROM order_items WHERE order_id = $1`,
        [data.order_id]
      );
      const refundedItemsResult = await client.query<{ total_qty: string }>(
        `SELECT COALESCE(SUM(ri.quantity), 0) AS total_qty
         FROM refund_items ri
         JOIN refunds r ON ri.refund_id = r.id
         WHERE r.order_id = $1 AND r.status = 'completed'`,
        [data.order_id]
      );

      const totalQty = parseInt(txnItemsResult.rows[0].total_qty, 10);
      const refundedQty = parseInt(refundedItemsResult.rows[0].total_qty, 10);
      const newStatus = refundedQty >= totalQty ? 'refunded' : 'partially_refunded';

      await client.query(
        'UPDATE orders SET status = $1 WHERE id = $2',
        [newStatus, data.order_id]
      );

      return { ...refund, items };
    });
  },

  async findAll(params: { page: number; limit: number }): Promise<{ refunds: Refund[]; total: number }> {
    const offset = (params.page - 1) * params.limit;

    const countResult = await query<{ count: string }>('SELECT COUNT(*) FROM refunds');
    const total = parseInt(countResult.rows[0].count, 10);

    const result = await query<Refund & { order_number: string; processor_name: string }>(
      `SELECT r.*, t.order_number, u.full_name AS processor_name
       FROM refunds r
       JOIN orders t ON r.order_id = t.id
       LEFT JOIN users u ON r.processed_by = u.id
       ORDER BY r.created_at DESC
       LIMIT $1 OFFSET $2`,
      [params.limit, offset]
    );

    return { refunds: result.rows, total };
  },

  async findById(id: string): Promise<RefundWithItems | null> {
    const refundResult = await query<Refund & { order_number: string; processor_name: string }>(
      `SELECT r.*, t.order_number, u.full_name AS processor_name
       FROM refunds r
       JOIN orders t ON r.order_id = t.id
       LEFT JOIN users u ON r.processed_by = u.id
       WHERE r.id = $1`,
      [id]
    );

    if (refundResult.rows.length === 0) return null;

    const itemsResult = await query<RefundItem>(
      'SELECT * FROM refund_items WHERE refund_id = $1',
      [id]
    );

    return {
      ...refundResult.rows[0],
      items: itemsResult.rows,
    };
  },
};
