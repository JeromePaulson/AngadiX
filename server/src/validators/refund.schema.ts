import { z } from 'zod';

const refundItemSchema = z.object({
  order_item_id: z
    .string()
    .uuid('Invalid order item ID'),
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
  amount: z
    .number()
    .min(0, 'Amount must be non-negative'),
});

export const createRefundSchema = z.object({
  order_id: z
    .string()
    .uuid('Invalid order ID'),
  reason: z
    .string()
    .min(1, 'Reason is required')
    .max(500),
  items: z
    .array(refundItemSchema)
    .min(1, 'At least one item to refund is required'),
});

export const refundQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateRefundInput = z.infer<typeof createRefundSchema>;
export type RefundQueryInput = z.infer<typeof refundQuerySchema>;
