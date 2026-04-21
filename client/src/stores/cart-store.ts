import { create } from 'zustand';
import type { Product } from '@/types/product';

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

interface CartState {
  items: CartItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;

  // Actions
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  incrementQuantity: (productId: string) => void;
  decrementQuantity: (productId: string) => void;
  clearCart: () => void;
  setTaxRate: (rate: number) => void;
  getItemCount: () => number;
}

function calculateTotals(items: CartItem[], taxRate: number) {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const taxAmount = parseFloat((subtotal * (taxRate / 100)).toFixed(2));
  const total = parseFloat((subtotal + taxAmount).toFixed(2));
  return { subtotal, taxAmount, total };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  subtotal: 0,
  taxRate: 0,
  taxAmount: 0,
  total: 0,

  addItem: (product: Product, quantity: number = 1) => {
    const { items, taxRate } = get();
    const existingIndex = items.findIndex((item) => item.product.id === product.id);

    let newItems: CartItem[];

    if (existingIndex >= 0) {
      // Increment existing item
      newItems = items.map((item, index) => {
        if (index === existingIndex) {
          const newQty = item.quantity + quantity;
          return {
            ...item,
            quantity: newQty,
            subtotal: product.selling_price * newQty,
          };
        }
        return item;
      });
    } else {
      // Add new item
      newItems = [
        ...items,
        {
          product,
          quantity,
          subtotal: product.selling_price * quantity,
        },
      ];
    }

    const totals = calculateTotals(newItems, taxRate);
    set({ items: newItems, ...totals });
  },

  removeItem: (productId: string) => {
    const { items, taxRate } = get();
    const newItems = items.filter((item) => item.product.id !== productId);
    const totals = calculateTotals(newItems, taxRate);
    set({ items: newItems, ...totals });
  },

  updateQuantity: (productId: string, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }

    const { items, taxRate } = get();
    const newItems = items.map((item) => {
      if (item.product.id === productId) {
        return {
          ...item,
          quantity,
          subtotal: item.product.selling_price * quantity,
        };
      }
      return item;
    });

    const totals = calculateTotals(newItems, taxRate);
    set({ items: newItems, ...totals });
  },

  incrementQuantity: (productId: string) => {
    const item = get().items.find((i) => i.product.id === productId);
    if (item) {
      get().updateQuantity(productId, item.quantity + 1);
    }
  },

  decrementQuantity: (productId: string) => {
    const item = get().items.find((i) => i.product.id === productId);
    if (item) {
      get().updateQuantity(productId, item.quantity - 1);
    }
  },

  clearCart: () => {
    set({
      items: [],
      subtotal: 0,
      taxAmount: 0,
      total: 0,
    });
  },

  setTaxRate: (rate: number) => {
    const { items } = get();
    const totals = calculateTotals(items, rate);
    set({ taxRate: rate, ...totals });
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
