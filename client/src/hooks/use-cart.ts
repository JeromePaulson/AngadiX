'use client';

import { useCallback } from 'react';
import { useCartStore } from '@/stores/cart-store';
import { api, getErrorMessage } from '@/lib/api';
import type { Product } from '@/types/product';
import type { Transaction, CheckoutData } from '@/types/transaction';

/**
 * Hook providing cart operations and checkout functionality
 */
export function useCart() {
  const store = useCartStore();

  /**
   * Look up a product by barcode and add it to the cart
   */
  const addByBarcode = useCallback(async (barcode: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.get(`/products/barcode/${barcode}`);
      const product: Product = response.data.data;

      if (!product.is_active) {
        return { success: false, message: 'Product is not available' };
      }

      // Check stock
      const currentInCart = store.items.find((i) => i.product.id === product.id);
      const currentQty = currentInCart ? currentInCart.quantity : 0;

      if (currentQty + 1 > product.stock_quantity) {
        return {
          success: false,
          message: `Insufficient stock. Available: ${product.stock_quantity - currentQty}`,
        };
      }

      store.addItem(product);
      return { success: true, message: `Added: ${product.name}` };
    } catch (error) {
      return { success: false, message: getErrorMessage(error) };
    }
  }, [store]);

  /**
   * Process checkout — create transaction
   */
  const checkout = useCallback(async (amountPaid: number, notes?: string): Promise<{
    success: boolean;
    transaction?: Transaction;
    message: string;
  }> => {
    if (store.items.length === 0) {
      return { success: false, message: 'Cart is empty' };
    }

    if (amountPaid < store.total) {
      return { success: false, message: 'Insufficient payment amount' };
    }

    try {
      const checkoutData: CheckoutData = {
        items: store.items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        amount_paid: amountPaid,
        notes,
      };

      const response = await api.post('/transactions', checkoutData);
      const transaction = response.data.data;

      // Clear the cart after successful checkout
      store.clearCart();

      return {
        success: true,
        transaction,
        message: `Transaction ${transaction.receipt_number} completed!`,
      };
    } catch (error) {
      return { success: false, message: getErrorMessage(error) };
    }
  }, [store]);

  return {
    // State
    items: store.items,
    subtotal: store.subtotal,
    taxRate: store.taxRate,
    taxAmount: store.taxAmount,
    total: store.total,
    itemCount: store.getItemCount(),

    // Cart actions
    addItem: store.addItem,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    incrementQuantity: store.incrementQuantity,
    decrementQuantity: store.decrementQuantity,
    clearCart: store.clearCart,
    setTaxRate: store.setTaxRate,

    // Barcode + checkout
    addByBarcode,
    checkout,
  };
}
