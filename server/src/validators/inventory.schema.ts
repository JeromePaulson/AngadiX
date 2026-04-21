import { z } from 'zod';

export const adjustStockSchema = z.object({
  adjustment: z.number().int(),
});

export const setStockSchema = z.object({
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  low_stock_threshold: z.number().int().min(0).optional(),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
export type SetStockInput = z.infer<typeof setStockSchema>;
