import { query } from '../config/db';
import { ProductQueryInput } from '../validators/product.schema';
import { VariantModel, Variant } from './variant.model';
import { InventoryModel, Inventory } from './inventory.model';

export interface Product {
  id: string;
  barcode: string | null;
  sku: string | null;
  name: string;
  description: string | null;
  cost_price: number;
  selling_price: number;
  category_id: string | null;
  unit: string;
  has_variants: boolean;
  is_active: boolean;
  image_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ProductWithCategory extends Product {
  category_name: string | null;
  category_color: string | null;
  total_stock?: number;
}

export interface ProductFull extends ProductWithCategory {
  variants?: Variant[];
  inventory?: Inventory[];
}

export const ProductModel = {
  async findAll(params: ProductQueryInput): Promise<{ products: ProductWithCategory[]; total: number }> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (params.search) {
      conditions.push(`(p.name ILIKE $${paramIndex} OR p.barcode ILIKE $${paramIndex} OR p.sku ILIKE $${paramIndex})`);
      values.push(`%${params.search}%`);
      paramIndex++;
    }

    if (params.category_id) {
      conditions.push(`p.category_id = $${paramIndex++}`);
      values.push(params.category_id);
    }

    if (params.is_active !== undefined) {
      conditions.push(`p.is_active = $${paramIndex++}`);
      values.push(params.is_active);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (params.page - 1) * params.limit;

    // Count total
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM products p ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count, 10);

    // Fetch products with category info and calculate total stock
    values.push(params.limit, offset);
    
    // Calculate sum of inventory for each product
    let sql = `
       SELECT p.*, c.name AS category_name, c.color AS category_color,
       COALESCE(SUM(i.quantity), 0) AS total_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       ${whereClause}
       GROUP BY p.id, c.name, c.color
       ORDER BY p.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}
    `;

    const result = await query<ProductWithCategory & { total_stock: string }>(sql, values);

    const products = result.rows.map(row => ({
        ...row,
        total_stock: parseInt(row.total_stock as any, 10)
    }));

    return { products, total };
  },

  async findById(id: string): Promise<ProductFull | null> {
    const result = await query<ProductWithCategory & { total_stock: string }>(
      `SELECT p.*, c.name AS category_name, c.color AS category_color,
       COALESCE(SUM(i.quantity), 0) AS total_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.id = $1
       GROUP BY p.id, c.name, c.color`,
      [id]
    );

    if (result.rows.length === 0) return null;

    const product = {
        ...result.rows[0],
        total_stock: parseInt(result.rows[0].total_stock as any, 10)
    };

    const fullProduct: ProductFull = product;

    // Load inventory
    const inventoryResult = await query<Inventory>(
        `SELECT * FROM inventory WHERE product_id = $1`, [id]
    );
    fullProduct.inventory = inventoryResult.rows;

    // Load variants if applicable
    if (product.has_variants) {
        fullProduct.variants = await VariantModel.findByProductId(id);
    }

    return fullProduct;
  },

  async findByBarcode(barcode: string): Promise<ProductFull | null> {
    // 1. Try finding a variant first
    const variantResult = await query<Variant>(
        `SELECT * FROM variants WHERE barcode = $1 AND is_active = true`, [barcode]
    );

    if (variantResult.rows.length > 0) {
        const variant = variantResult.rows[0];
        // Now get the product
        const product = await this.findById(variant.product_id);
        if (product && product.is_active) {
             return product; // The caller can filter to the specific scanned variant
        }
    }

    // 2. Try finding a primary product barcode
    const productResult = await query<ProductWithCategory>(
      `SELECT p.* FROM products p WHERE p.barcode = $1 AND p.is_active = true`,
      [barcode]
    );

    if (productResult.rows.length > 0) {
        return await this.findById(productResult.rows[0].id);
    }

    return null;
  },

  async create(data: {
    barcode?: string | null;
    sku?: string | null;
    name: string;
    description?: string | null;
    cost_price: number;
    selling_price: number;
    category_id?: string | null;
    unit: string;
    has_variants: boolean;
    image_url?: string | null;
  }): Promise<Product> {
    const result = await query<Product>(
      `INSERT INTO products (barcode, sku, name, description, cost_price, selling_price, category_id, unit, has_variants, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        data.barcode || null,
        data.sku || null,
        data.name,
        data.description || null,
        data.cost_price,
        data.selling_price,
        data.category_id || null,
        data.unit,
        data.has_variants,
        data.image_url || null,
      ]
    );
    return result.rows[0];
  },

  async update(id: string, data: Partial<{
    barcode: string | null;
    sku: string | null;
    name: string;
    description: string | null;
    cost_price: number;
    selling_price: number;
    category_id: string | null;
    unit: string;
    has_variants: boolean;
    is_active: boolean;
    image_url: string | null;
  }>): Promise<Product | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const allowedFields = [
      'barcode', 'sku', 'name', 'description', 'cost_price', 'selling_price',
      'category_id', 'unit', 'has_variants', 'is_active', 'image_url'
    ];

    for (const field of allowedFields) {
      if ((data as any)[field] !== undefined) {
        fields.push(`${field} = $${paramIndex++}`);
        values.push((data as any)[field]);
      }
    }

    if (fields.length === 0) return null;

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await query<Product>(
      `UPDATE products SET ${fields.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }
};
