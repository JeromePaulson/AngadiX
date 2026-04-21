import { query } from '../config/db';

export interface Category {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sort_order: number;
  created_at: Date;
}

export const CategoryModel = {
  async findAll(): Promise<Category[]> {
    const result = await query<Category>(
      'SELECT * FROM categories ORDER BY sort_order ASC, name ASC'
    );
    return result.rows;
  },

  async findById(id: string): Promise<Category | null> {
    const result = await query<Category>(
      'SELECT * FROM categories WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  },

  async create(data: {
    name: string;
    description?: string | null;
    color?: string;
    sort_order?: number;
  }): Promise<Category> {
    const result = await query<Category>(
      `INSERT INTO categories (name, description, color, sort_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [data.name, data.description || null, data.color || '#6366F1', data.sort_order || 0]
    );
    return result.rows[0];
  },

  async update(id: string, data: Partial<{
    name: string;
    description: string | null;
    color: string;
    sort_order: number;
  }>): Promise<Category | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    if (data.color !== undefined) {
      fields.push(`color = $${paramIndex++}`);
      values.push(data.color);
    }
    if (data.sort_order !== undefined) {
      fields.push(`sort_order = $${paramIndex++}`);
      values.push(data.sort_order);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query<Category>(
      `UPDATE categories SET ${fields.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  async delete(id: string): Promise<boolean> {
    const result = await query(
      'DELETE FROM categories WHERE id = $1',
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  },
};
