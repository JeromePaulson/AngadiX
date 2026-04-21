import { create } from 'zustand';
import { CartItem } from '../types';

interface CartStore {
  items: CartItem[];
  discount: number;
  taxRate: number; // Configurable per store, default 18% for demo
  
  // Actions
  addItem: (item: Omit<CartItem, 'cartItemId' | 'quantity' | 'discountAmount'> & { quantity?: number, variantId?: string }) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  setDiscount: (amount: number) => void;
  setTaxRate: (rate: number) => void;
  
  // Computed values accessible via functions or selectors
  getTotals: () => {
    subtotal: number;
    taxTotal: number;
    grandTotal: number;
  };
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  discount: 0,
  taxRate: 18, // 18% GST by default mapped to AngadiX demo
  
  addItem: (newItem) => set((state) => {
    // Unique identifier for the cart line: combine product and variant ID
    const cartItemId = `${newItem.productId}-${newItem.variantId || 'base'}`;
    const quantityToAdd = newItem.quantity || 1;

    const existingIndex = state.items.findIndex(i => i.cartItemId === cartItemId);
    
    if (existingIndex !== -1) {
      // Create a new array to ensure immutability and React updates
      const updatedItems = [...state.items];
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + quantityToAdd
      };
      return { items: updatedItems };
    }
    
    return { 
      items: [
        ...state.items, 
        { 
          ...newItem, 
          cartItemId, 
          quantity: quantityToAdd, 
          discountAmount: 0 
        } as CartItem
      ] 
    };
  }),
  
  removeItem: (cartItemId) => set((state) => ({
    items: state.items.filter(i => i.cartItemId !== cartItemId)
  })),
  
  updateQuantity: (cartItemId, quantity) => set((state) => {
    if (quantity <= 0) {
      // Remove item if quantity goes to 0
      return { items: state.items.filter(i => i.cartItemId !== cartItemId) };
    }
    
    return {
      items: state.items.map(i => 
        i.cartItemId === cartItemId ? { ...i, quantity } : i
      )
    };
  }),
  
  clearCart: () => set({ items: [], discount: 0 }),
  
  setDiscount: (amount) => set({ discount: Math.max(0, amount) }),
  
  setTaxRate: (rate) => set({ taxRate: Math.max(0, rate) }),
  
  getTotals: () => {
    const state = get();
    // In AngadiX matching backend order.service:
    // Subtotal involves (unitPrice * quantity) - discountAmount per item.
    // Order discount is applied after item discounts.
    // Tax is applied after all discounts.
    const rawSubtotal = state.items.reduce((sum, item) => sum + ((item.unitPrice * item.quantity) - item.discountAmount), 0);
    
    // Prevent negative subtotal
    const discountedTotal = Math.max(0, rawSubtotal - state.discount);
    
    const taxTotal = discountedTotal * (state.taxRate / 100);
    const grandTotal = discountedTotal + taxTotal;
    
    return {
      subtotal: rawSubtotal,
      taxTotal,
      grandTotal
    };
  }
}));
