import { z } from 'zod';

export const createVariantSchema = z.object({
  barcode: z.string().max(50).optional().nullable(),
  sku: z.string().max(50).optional().nullable(),
  name: z.string().min(1, 'Name is required').max(255),
  cost_price: z.number().min(0, 'Cost price must be non-negative'),
  selling_price: z.number().min(0, 'Selling price must be non-negative'),
  attributes: z.record(z.any()).optional().default({}),
  sort_order: z.number().int().default(0),
});

export const updateVariantSchema = createVariantSchema.partial().extend({
  is_active: z.boolean().optional(),
});

export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
