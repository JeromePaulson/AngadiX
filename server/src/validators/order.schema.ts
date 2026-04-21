import { z } from 'zod';

const orderItemSchema = z.object({
  product_id: z
    .string()
    .uuid('Invalid product ID'),
  variant_id: z
    .string()
    .uuid('Invalid variant ID')
    .optional()
    .nullable(),
  quantity: z
    .number()
    .int()
    .min(1, 'Quantity must be at least 1'),
  discount_amount: z
    .number()
    .min(0, 'Discount amount must be non-negative')
    .default(0),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, 'At least one item is required'),
  amount_tendered: z
    .number()
    .min(0, 'Amount tendered must be non-negative'),
  payment_method: z
    .string()
    .default('cash'),
  discount_amount: z
    .number()
    .min(0, 'Discount amount must be non-negative')
    .default(0),
  location_id: z
    .string()
    .uuid('Invalid location ID')
    .optional()
    .nullable(),
  notes: z
    .string()
    .max(500)
    .optional()
    .nullable(),
});

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cashier_id: z.string().uuid().optional(),
  location_id: z.string().uuid().optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  status: z.enum(['completed', 'refunded', 'partially_refunded', 'voided']).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type OrderQueryInput = z.infer<typeof orderQuerySchema>;
