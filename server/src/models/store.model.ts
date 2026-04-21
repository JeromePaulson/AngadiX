import { query } from '../config/db';

export interface Store {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  currency: string;
  tax_rate: number;
  receipt_header: string | null;
  receipt_footer: string | null;
  location_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export const StoreModel = {
  async get(): Promise<Store | null> {
    const result = await query<Store>('SELECT * FROM store LIMIT 1');
    return result.rows[0] || null;
  },

  async create(data: {
    name: string;
    address?: string;
    phone?: string;
    currency?: string;
    tax_rate?: number;
    receipt_header?: string;
    receipt_footer?: string;
    location_id?: string;
  }): Promise<Store> {
    const result = await query<Store>(
      `INSERT INTO store (name, address, phone, currency, tax_rate, receipt_header, receipt_footer, location_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.name,
        data.address || null,
        data.phone || null,
        data.currency || 'INR',
        data.tax_rate || 0,
        data.receipt_header || null,
        data.receipt_footer || null,
        data.location_id || null,
      ]
    );
    return result.rows[0];
  },

  async update(data: Partial<{
    name: string;
    address: string;
    phone: string;
    currency: string;
    tax_rate: number;
    receipt_header: string;
    receipt_footer: string;
    location_id: string;
  }>): Promise<Store | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const allowedFields = ['name', 'address', 'phone', 'currency', 'tax_rate', 'receipt_header', 'receipt_footer', 'location_id'];

    for (const field of allowedFields) {
      if ((data as any)[field] !== undefined) {
        fields.push(`${field} = $${paramIndex++}`);
        values.push((data as any)[field]);
      }
    }

    if (fields.length === 0) return null;

    fields.push('updated_at = NOW()');

    const result = await query<Store>(
      `UPDATE store SET ${fields.join(', ')} RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  async exists(): Promise<boolean> {
    const result = await query<{ count: string }>('SELECT COUNT(*) FROM store');
    return parseInt(result.rows[0].count, 10) > 0;
  },
};
