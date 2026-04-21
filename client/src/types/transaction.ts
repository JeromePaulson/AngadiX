export interface Transaction {
  id: string;
  receipt_number: string;
  cashier_id: string | null;
  cashier_name?: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  change_given: number;
  payment_method: string;
  status: 'completed' | 'refunded' | 'partially_refunded';
  notes: string | null;
  created_at: string;
  items: TransactionItem[];
}

export interface TransactionItem {
  id: string;
  transaction_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface CheckoutData {
  items: Array<{
    product_id: string;
    quantity: number;
  }>;
  amount_paid: number;
  notes?: string;
}

export interface DailySummary {
  total_sales: number;
  transaction_count: number;
  average_sale: number;
  total_refunds: number;
  refund_count: number;
}

export interface Refund {
  id: string;
  refund_number: string;
  transaction_id: string;
  processed_by: string | null;
  refund_amount: number;
  reason: string;
  status: 'completed' | 'cancelled';
  created_at: string;
  receipt_number?: string;
  processor_name?: string;
  items: RefundItem[];
}

export interface RefundItem {
  id: string;
  refund_id: string;
  transaction_item_id: string;
  quantity: number;
  amount: number;
}

export interface CreateRefundData {
  transaction_id: string;
  items: Array<{
    transaction_item_id: string;
    quantity: number;
  }>;
  reason: string;
}
