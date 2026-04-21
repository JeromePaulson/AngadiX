import { query } from '../config/db';

export interface Shift {
  id: string;
  user_id: string;
  start_time: Date;
  end_time: Date | null;
  starting_cash: number;
  ending_cash: number | null;
  status: 'open' | 'closed';
  created_at: Date;
  updated_at: Date;
}

export const ShiftModel = {
  async create(data: { user_id: string; starting_cash: number }): Promise<Shift> {
    const result = await query<Shift>(
      `INSERT INTO shifts (user_id, starting_cash)
       VALUES ($1, $2)
       RETURNING *`,
      [data.user_id, data.starting_cash]
    );
    return result.rows[0];
  },

  async closeShift(id: string, ending_cash: number): Promise<Shift | null> {
    const result = await query<Shift>(
      `UPDATE shifts
       SET ending_cash = $1, end_time = NOW(), status = 'closed', updated_at = NOW()
       WHERE id = $2 AND status = 'open'
       RETURNING *`,
      [ending_cash, id]
    );
    return result.rows[0] || null;
  },

  async getActiveShift(user_id: string): Promise<Shift | null> {
    const result = await query<Shift>(
      `SELECT * FROM shifts WHERE user_id = $1 AND status = 'open' LIMIT 1`,
      [user_id]
    );
    return result.rows[0] || null;
  },

  async findActiveGlobalShift(): Promise<Shift | null> {
    const result = await query<Shift>(
      `SELECT * FROM shifts WHERE status = 'open' LIMIT 1`
    );
    return result.rows[0] || null;
  }
};
