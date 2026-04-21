import { query } from '../config/db';

export interface Variant {
  id: string;
  product_id: string;
  barcode: string | null;
  sku: string | null;
  name: string;
  cost_price: number;
  selling_price: number;
  attributes: any;
  sort_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export const VariantModel = {
  async findByProductId(productId: string): Promise<Variant[]> {
    const result = await query<Variant>(
      `SELECT * FROM variants WHERE product_id = $1 ORDER BY sort_order ASC, created_at ASC`,
      [productId]
    );
    return result.rows;
  },

  async findById(id: string): Promise<Variant | null> {
    const result = await query<Variant>(`SELECT * FROM variants WHERE id = $1`, [id]);
    return result.rows[0] || null;
  },

  async findByBarcode(barcode: string): Promise<Variant | null> {
      const result = await query<Variant>(`SELECT * FROM variants WHERE barcode = $1 AND is_active = true`, [barcode]);
      return result.rows[0] || null;
  },

  async create(data: {
    product_id: string;
    barcode?: string | null;
    sku?: string | null;
    name: string;
    cost_price: number;
    selling_price: number;
    attributes?: any;
    sort_order?: number;
  }): Promise<Variant> {
    const result = await query<Variant>(
      `INSERT INTO variants (product_id, barcode, sku, name, cost_price, selling_price, attributes, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.product_id,
        data.barcode || null,
        data.sku || null,
        data.name,
        data.cost_price,
        data.selling_price,
        data.attributes || {},
        data.sort_order || 0
      ]
    );
    return result.rows[0];
  },

  async update(id: string, data: Partial<{
    barcode: string | null;
    sku: string | null;
    name: string;
    cost_price: number;
    selling_price: number;
    attributes: any;
    sort_order: number;
    is_active: boolean;
  }>): Promise<Variant | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const allowedFields = ['barcode', 'sku', 'name', 'cost_price', 'selling_price', 'attributes', 'sort_order', 'is_active'];

    for (const field of allowedFields) {
      if ((data as any)[field] !== undefined) {
        fields.push(`${field} = $${paramIndex++}`);
        values.push((data as any)[field]);
      }
    }

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query<Variant>(
      `UPDATE variants SET ${fields.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },
};
