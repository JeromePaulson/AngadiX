import { query } from '../config/db';

export interface Inventory {
  id: string;
  product_id: string;
  variant_id: string | null;
  location_id: string | null;
  quantity: number;
  low_stock_threshold: number;
  updated_at: Date;
}

export const InventoryModel = {
  async getStock(productId: string, variantId?: string | null, locationId?: string | null): Promise<Inventory | null> {
    let sql = `SELECT * FROM inventory WHERE product_id = $1`;
    const params: any[] = [productId];
    
    if (variantId) {
        sql += ` AND variant_id = $2`;
        params.push(variantId);
    } else {
        sql += ` AND variant_id IS NULL`;
    }

    if (locationId) {
        sql += ` AND location_id = $${params.length + 1}`;
        params.push(locationId);
    } else {
        sql += ` AND location_id IS NULL`;
    }

    const result = await query<Inventory>(sql, params);
    return result.rows[0] || null;
  },

  async initializeStock(data: {
    product_id: string;
    variant_id?: string | null;
    location_id?: string | null;
    quantity: number;
    low_stock_threshold: number;
  }): Promise<Inventory> {
    const result = await query<Inventory>(
        `INSERT INTO inventory (product_id, variant_id, location_id, quantity, low_stock_threshold)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (product_id, variant_id, location_id) DO UPDATE 
         SET quantity = $4, low_stock_threshold = $5, updated_at = NOW()
         RETURNING *`,
        [data.product_id, data.variant_id || null, data.location_id || null, data.quantity, data.low_stock_threshold]
    );
    return result.rows[0];
  },

  async adjustStock(id: string, adjustment: number): Promise<Inventory | null> {
    const result = await query<Inventory>(
      `UPDATE inventory
       SET quantity = quantity + $1, updated_at = NOW()
       WHERE id = $2 AND (quantity + $1) >= 0
       RETURNING *`,
      [adjustment, id]
    );
    return result.rows[0] || null;
  },

  async setStock(id: string, quantity: number, threshold?: number): Promise<Inventory | null> {
      let updateSql = `UPDATE inventory SET quantity = $1, updated_at = NOW()`;
      const params: any[] = [quantity];

      if (threshold !== undefined) {
         updateSql += `, low_stock_threshold = $2`;
         params.push(threshold);
      }
      params.push(id);
      updateSql += ` WHERE id = $${params.length} RETURNING *`;

      const result = await query<Inventory>(updateSql, params);
      return result.rows[0] || null;
  },

  async getLowStock(locationId?: string | null): Promise<any[]> {
      // Return details of products and variants that are low stock
      let sql = `
        SELECT i.*, 
               p.name AS product_name, p.sku AS product_sku, p.cost_price as default_cost, p.selling_price as default_sell,
               v.name AS variant_name, v.sku AS variant_sku, v.cost_price as variant_cost, v.selling_price as variant_sell
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        LEFT JOIN variants v ON i.variant_id = v.id
        WHERE i.quantity <= i.low_stock_threshold AND p.is_active = true
      `;
      const params: any[] = [];
      if (locationId) {
          sql += ` AND i.location_id = $1`;
          params.push(locationId);
      } else {
          sql += ` AND i.location_id IS NULL`;
      }
      sql += ` ORDER BY i.quantity ASC`;

      const result = await query(sql, params);
      return result.rows;
  }
};
