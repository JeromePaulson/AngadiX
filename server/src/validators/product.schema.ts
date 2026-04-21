import { z } from 'zod';
import { createVariantSchema } from './variant.schema';

export const createProductSchema = z.object({
  barcode: z.string().max(50).optional().nullable(),
  sku: z.string().max(50).optional().nullable(),
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional().nullable(),
  cost_price: z.number().min(0, 'Cost price must be non-negative'),
  selling_price: z.number().min(0, 'Selling price must be non-negative'),
  category_id: z.string().uuid('Invalid category ID').optional().nullable(),
  unit: z.string().min(1).default('piece'),
  has_variants: z.boolean().default(false),
  image_url: z.string().url('Invalid URL').optional().nullable(),
  // Support creating initial inventory for simple products
  initial_stock: z.number().int().min(0).default(0),
  low_stock_threshold: z.number().int().min(0).default(10),
  // Initial variants if product has variants
  variants: z.array(createVariantSchema).optional(),
});

export const updateProductSchema = z.object({
  barcode: z.string().max(50).optional().nullable(),
  sku: z.string().max(50).optional().nullable(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  cost_price: z.number().min(0).optional(),
  selling_price: z.number().min(0).optional(),
  category_id: z.string().uuid().optional().nullable(),
  unit: z.string().min(1).optional(),
  has_variants: z.boolean().optional(),
  is_active: z.boolean().optional(),
  image_url: z.string().url().optional().nullable(),
});

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  category_id: z.string().uuid().optional(),
  is_active: z.coerce.boolean().optional(),
  low_stock: z.coerce.boolean().optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
