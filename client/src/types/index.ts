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
  variants?: Variant[];
}

export interface Variant {
  id: string;
  product_id: string;
  barcode: string | null;
  sku: string | null;
  name: string;
  cost_price: number;
  selling_price: number;
  attributes: Record<string, any>;
  sort_order: number;
  is_active: boolean;
}

export interface CartItem {
  cartItemId: string; // Unique UI ID (often equivalent to variantId or productId)
  productId: string;
  variantId?: string;
  name: string;
  unitPrice: number;
  quantity: number;
  discountAmount: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  discount_amount: number;
  subtotal: number;
}

export interface Payment {
  id: string;
  order_id: string;
  payment_method: string;
  amount_tendered: number;
  amount_due: number;
  change_given: number;
  created_at: Date | string;
}

export interface Order {
  id: string;
  order_number: string;
  cashier_id: string | null;
  location_id: string | null;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  status: 'completed' | 'refunded' | 'partially_refunded' | 'voided';
  notes: string | null;
  created_at: Date | string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  payments: Payment[];
  cashier_name?: string;
}
