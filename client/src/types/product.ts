export interface Product {
  id: string;
  barcode: string | null;
  name: string;
  description: string | null;
  cost_price: number;
  selling_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  category_id: string | null;
  unit: string;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string | null;
  category_color?: string | null;
}

export interface CreateProductData {
  barcode?: string | null;
  name: string;
  description?: string | null;
  cost_price: number;
  selling_price: number;
  stock_quantity: number;
  low_stock_threshold?: number;
  category_id?: string | null;
  unit?: string;
  image_url?: string | null;
}

export interface UpdateProductData extends Partial<CreateProductData> {}

export interface StockAdjustment {
  adjustment: number;
  reason?: string;
}
