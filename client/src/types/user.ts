export interface User {
  id: string;
  username: string;
  full_name: string;
  role: 'owner' | 'manager' | 'cashier';
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Store {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  currency: string;
  tax_rate: number;
  receipt_header: string | null;
  receipt_footer: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoreSetupData {
  store_name: string;
  address?: string;
  phone?: string;
  currency?: string;
  tax_rate?: number;
  owner_username: string;
  owner_password: string;
  owner_full_name: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sort_order: number;
  created_at: string;
}
