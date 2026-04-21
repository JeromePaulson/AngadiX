import { query } from '../config/db';

export interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  amount_tendered: number;
  amount_due: number;
  change_given: number;
  created_at: Date;
}

export const PaymentModel = {
  async findByOrderId(orderId: string): Promise<Payment[]> {
    const result = await query<Payment>(
      `SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC`,
      [orderId]
    );
    return result.rows;
  },

  async create(data: {
    order_id: string;
    payment_method: string;
    amount_tendered: number;
    amount_due: number;
    change_given: number;
  }): Promise<Payment> {
    const result = await query<Payment>(
      `INSERT INTO payments (order_id, payment_method, amount_tendered, amount_due, change_given)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.order_id, data.payment_method, data.amount_tendered, data.amount_due, data.change_given]
    );
    return result.rows[0];
  }
};
