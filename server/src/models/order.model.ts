import { query, withTransaction } from '../config/db';
import { PoolClient } from 'pg';

export interface Order {
  id: string;
  order_number: string;
  cashier_id: string | null;
  location_id: string | null;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  status: 'completed' | 'refunded' | 'partially_refunded' | 'voided';
  notes: string | null;
  created_at: Date;
  [key: string]: any;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  discount_amount: number;
  subtotal: number;
  [key: string]: any;
}

export interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  amount_tendered: number;
  amount_due: number;
  change_given: number;
  created_at: Date;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  payments: Payment[];
  cashier_name?: string;
}

export interface DailySummary {
  total_sales: number;
  order_count: number;
  average_sale: number;
  total_refunds: number;
  refund_count: number;
}

export const OrderModel = {
  /**
   * Generate a sequential order number for today
   */
  async generateOrderNumber(): Promise<string> {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const result = await query<{ count: string }>(
      `SELECT COUNT(*) FROM orders WHERE order_number LIKE $1`,
      [`ORD-${today}-%`]
    );
    const count = parseInt(result.rows[0].count, 10) + 1;
    return `ORD-${today}-${count.toString().padStart(4, '0')}`;
  },

  async create(data: {
    order_number: string;
    cashier_id: string;
    location_id?: string | null;
    subtotal: number;
    tax_amount: number;
    discount_amount: number;
    total_amount: number;
    amount_tendered: number;
    change_given: number;
    payment_method: string;
    notes?: string | null;
    items: Array<{
      product_id: string;
      variant_id?: string | null;
      product_name: string;
      variant_name?: string | null;
      unit_price: number;
      quantity: number;
      discount_amount: number;
      subtotal: number;
    }>;
  }): Promise<OrderWithItems> {
    return withTransaction(async (client: PoolClient) => {
      // Insert order
      const orderResult = await client.query<Order>(
        `INSERT INTO orders (order_number, cashier_id, location_id, subtotal, tax_amount, discount_amount, total_amount, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          data.order_number, data.cashier_id, data.location_id || null, data.subtotal, data.tax_amount,
          data.discount_amount, data.total_amount, data.notes || null,
        ]
      );
      const order = orderResult.rows[0];

      // Insert items and decrement stock from inventory
      const items: OrderItem[] = [];
      for (const item of data.items) {
        // Decrement stock in inventory
        let stockResult;
        if (item.variant_id) {
            stockResult = await client.query(
                `UPDATE inventory
                 SET quantity = quantity - $1, updated_at = NOW()
                 WHERE product_id = $2 AND variant_id = $3 AND quantity >= $1
                 RETURNING id`,
                [item.quantity, item.product_id, item.variant_id]
            );
        } else {
             stockResult = await client.query(
                `UPDATE inventory
                 SET quantity = quantity - $1, updated_at = NOW()
                 WHERE product_id = $2 AND variant_id IS NULL AND quantity >= $1
                 RETURNING id`,
                [item.quantity, item.product_id]
            );
        }

        if (stockResult.rowCount === 0) {
          throw new Error(`Insufficient stock for product: ${item.product_name} ${item.variant_name ? '(' + item.variant_name + ')' : ''}`);
        }

        // Insert line item
        const itemResult = await client.query<OrderItem>(
          `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_name, unit_price, quantity, discount_amount, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [order.id, item.product_id, item.variant_id || null, item.product_name, item.variant_name || null, item.unit_price, item.quantity, item.discount_amount, item.subtotal]
        );
        items.push(itemResult.rows[0]);
      }

      // Insert payment record
      const paymentResult = await client.query<Payment>(
        `INSERT INTO payments (order_id, payment_method, amount_tendered, amount_due, change_given)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [order.id, data.payment_method, data.amount_tendered, data.total_amount, data.change_given]
      );

      return { ...order, items, payments: [paymentResult.rows[0]] };
    });
  },

  async findAll(params: {
    page: number;
    limit: number;
    cashier_id?: string;
    location_id?: string;
    date_from?: string;
    date_to?: string;
    status?: string;
  }): Promise<{ orders: Order[]; total: number }> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (params.cashier_id) {
      conditions.push(`t.cashier_id = $${paramIndex++}`);
      values.push(params.cashier_id);
    }
    if (params.location_id) {
       conditions.push(`t.location_id = $${paramIndex++}`);
       values.push(params.location_id);
    }
    if (params.date_from) {
      conditions.push(`t.created_at >= $${paramIndex++}`);
      values.push(params.date_from);
    }
    if (params.date_to) {
      conditions.push(`t.created_at <= $${paramIndex++}`);
      values.push(params.date_to);
    }
    if (params.status) {
      conditions.push(`t.status = $${paramIndex++}`);
      values.push(params.status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM orders t ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count, 10);

    values.push(params.limit, offset);
    const result = await query<Order & { cashier_name: string }>(
      `SELECT t.*, u.full_name AS cashier_name
       FROM orders t
       LEFT JOIN users u ON t.cashier_id = u.id
       ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      values
    );

    return { orders: result.rows, total };
  },

  async findById(id: string): Promise<OrderWithItems | null> {
    const txnResult = await query<Order & { cashier_name: string }>(
      `SELECT t.*, u.full_name AS cashier_name
       FROM orders t
       LEFT JOIN users u ON t.cashier_id = u.id
       WHERE t.id = $1`,
      [id]
    );

    if (txnResult.rows.length === 0) return null;

    const itemsResult = await query<OrderItem>(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY product_name',
      [id]
    );

    const paymentsResult = await query<Payment>(
        'SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC',
        [id]
    );

    return {
      ...txnResult.rows[0],
      items: itemsResult.rows,
      payments: paymentsResult.rows
    };
  },

  async getDailySummary(): Promise<DailySummary> {
    const today = new Date().toISOString().slice(0, 10);

    const salesResult = await query<{ total_sales: string; order_count: string; average_sale: string }>(
      `SELECT
         COALESCE(SUM(total_amount), 0) AS total_sales,
         COUNT(*) AS order_count,
         COALESCE(AVG(total_amount), 0) AS average_sale
       FROM orders
       WHERE DATE(created_at) = $1 AND status != 'refunded'`,
      [today]
    );

    const refundResult = await query<{ total_refunds: string; refund_count: string }>(
      `SELECT
         COALESCE(SUM(refund_amount), 0) AS total_refunds,
         COUNT(*) AS refund_count
       FROM refunds
       WHERE DATE(created_at) = $1 AND status = 'completed'`,
      [today]
    );

    const sales = salesResult.rows[0];
    const refunds = refundResult.rows[0];

    return {
      total_sales: parseFloat(sales.total_sales),
      order_count: parseInt(sales.order_count, 10),
      average_sale: parseFloat(parseFloat(sales.average_sale).toFixed(2)),
      total_refunds: parseFloat(refunds.total_refunds),
      refund_count: parseInt(refunds.refund_count, 10),
    };
  },

  async updateStatus(id: string, status: string): Promise<void> {
    await query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);
  },
};
