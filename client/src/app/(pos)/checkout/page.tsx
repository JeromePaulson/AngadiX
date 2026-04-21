'use client';
import { useState, useEffect, useCallback } from 'react';
import { api, getErrorMessage } from '@/lib/api';
import { Product } from '@/types';
import { useCartStore } from '@/stores/useCartStore';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { PaymentModal } from '@/components/pos/PaymentModal';

export default function CheckoutPage() {
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Products state for grid
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  
  const { items, getTotals } = useCartStore();
  const totals = getTotals();

  // Load initial popular products for the grid
  useEffect(() => {
    const loadProducts = async () => {
      try {
        // Just fetch the first page for the default grid
        const res = await api.get('/products?limit=25');
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (error) {
        console.error('Failed to load products', error);
      } finally {
        setIsLoadingProducts(false);
      }
    };
    loadProducts();
  }, []);

  // Handle barcode scanning manually
  const loadProductByBarcode = useCallback(async (barcode: string) => {
    try {
      const res = await api.get(`/products/barcode/${barcode}`);
      if (res.data.success) {
        const product: Product = res.data.data;
        // Logic constraint: If it has variants, we require standard scanning to scan the exact variant barcode
        // The backend `/barcode` endpoint handles variant extraction by barcode locally, but let's assume it returns the Product
        // For this AngadiX implementation, base products have selling_price, variants have their own.
        // If the backend returns a matching product for the generic barcode:
        useCartStore.getState().addItem({
          productId: product.id,
          name: product.name,
          unitPrice: product.selling_price || 0,
        });
      }
    } catch (err: any) {
      alert(`Barcode not found: ${barcode}`);
    }
  }, []);

  // Enable the high-speed barcode scanner interceptor
  useBarcodeScanner(loadProductByBarcode, !isPaymentModalOpen);

  const handleProductGridClick = (product: Product) => {
    if (product.has_variants) {
      alert('This product has variants. Please select a specific variant.');
      // In a full implementation, this opens a Variant Selection Modal here.
      return;
    }
    useCartStore.getState().addItem({
      productId: product.id,
      name: product.name,
      unitPrice: product.selling_price
    });
  };

  const processOrder = async (amountReceived: number, paymentMethod: string) => {
    setIsProcessing(true);
    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.productId,
          variant_id: i.variantId || null,
          quantity: i.quantity,
          discount_amount: i.discountAmount
        })),
        amount_tendered: amountReceived,
        payment_method: paymentMethod,
        discount_amount: useCartStore.getState().discount,
        notes: "POS Checkout",
      };

      const res = await api.post('/orders', payload);
      
      if (res.data.success) {
        useCartStore.getState().clearCart();
        setIsPaymentModalOpen(false);
        setIsMobileCartOpen(false);
        alert('Order completed successfully! Transaction #: ' + res.data.data.order_number);
      }
    } catch (err) {
      alert('Order failed: ' + getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex w-full h-full relative overflow-hidden">
      
      {/* LEFT AREA: Product Grid */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header & Search */}
        <header className="h-16 shrink-0 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
           <h1 className="text-xl font-bold text-slate-900 dark:text-white">Checkout</h1>
           <div className="relative w-64 hidden sm:block">
             <input 
               type="text" 
               placeholder="Scan barcode or search..." 
               className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
               onKeyDown={(e) => {
                 if (e.key === 'Enter' && e.currentTarget.value) {
                   loadProductByBarcode(e.currentTarget.value);
                   e.currentTarget.value = '';
                 }
               }}
             />
             <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
           </div>
        </header>

        {/* Categories */}
        <div className="shrink-0 p-4 overflow-x-auto no-scrollbar flex gap-2 border-b border-slate-100 dark:border-slate-800/50">
           {['All', 'Beverages', 'Snacks', 'Grocery', 'Dairy', 'Personal Care'].map(cat => (
             <button key={cat} className="whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors focus:ring-2 focus:ring-brand-500 focus:outline-none">
               {cat}
             </button>
           ))}
        </div>

        {/* Grid Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 content-visibility-auto">
          {isLoadingProducts ? (
            <div className="flex w-full h-full items-center justify-center">
               <span className="animate-spin text-3xl">⟳</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 pb-24 md:pb-4">
               {products.map(p => (
                 <button 
                   key={p.id} 
                   onClick={() => handleProductGridClick(p)}
                   className="group relative flex flex-col h-32 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md hover:border-brand-300 dark:hover:border-brand-700 transition-all active:scale-95 text-left tap-highlight-transparent"
                 >
                   <div className="h-12 w-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-400">IMAGE</div>
                   <div className="p-3 flex-1 flex flex-col justify-between">
                     <span className="font-semibold text-slate-900 dark:text-white line-clamp-2 leading-tight text-sm">{p.name} {p.has_variants ? "(Variants)" : ""}</span>
                     <span className="font-bold text-brand-600 dark:text-brand-400">
                       {p.selling_price > 0 ? `₹${p.selling_price}` : 'Select Variant'}
                     </span>
                   </div>
                 </button>
               ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT AREA: Cart Sidebar (Desktop) */}
      <div className="hidden md:flex flex-col w-[350px] lg:w-[400px] border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-10 transition-transform">
        <CartContent onPay={() => setIsPaymentModalOpen(true)} />
      </div>

      {/* Mobile Cart Trigger Button */}
      <div className="md:hidden fixed bottom-20 left-4 right-4 z-40">
        <button 
          onClick={() => setIsMobileCartOpen(true)}
          className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-4 rounded-2xl shadow-xl font-bold flex justify-between items-center active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-2">
            <span className="bg-white/20 dark:bg-black/10 px-2.5 py-1 rounded-lg text-sm">{items.reduce((s, i) => s + i.quantity, 0)}</span>
            <span>View Cart</span>
          </div>
          <span className="text-lg">₹ {totals.grandTotal.toFixed(2)}</span>
        </button>
      </div>

      {/* Mobile Cart Bottom Sheet Modal */}
      {isMobileCartOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsMobileCartOpen(false)} />
          <div className="relative bg-white dark:bg-slate-950 w-full h-[85vh] rounded-t-3xl shadow-2xl flex flex-col animate-in slide-in-from-bottom" style={{ animationDuration: '300ms' }}>
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full" />
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
               <CartContent 
                 isMobile 
                 onClose={() => setIsMobileCartOpen(false)} 
                 onPay={() => { setIsMobileCartOpen(false); setIsPaymentModalOpen(true); }} 
               />
            </div>
          </div>
        </div>
      )}

      {/* Payment Overlay securely intercepting the UI layer */}
      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)}
        totalAmount={totals.grandTotal}
        onConfirm={processOrder}
        isProcessing={isProcessing}
      />

    </div>
  );
}

// Extracted Cart Component bound strongly to Zustand
function CartContent({ onClose, onPay, isMobile }: { onClose?: () => void, onPay: () => void, isMobile?: boolean }) {
  const { items, updateQuantity, removeItem, clearCart, getTotals } = useCartStore();
  const t = getTotals();

  return (
    <>
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <h2 className="font-bold text-lg text-slate-900 dark:text-white">Current Order</h2>
        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button onClick={clearCart} className="text-red-500 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors">Clear</button>
          )}
          {isMobile && <button onClick={onClose} className="p-2 -mr-2 text-slate-500">✕</button>}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 content-visibility-auto">
        {items.length === 0 ? (
          <div className="m-auto text-center flex flex-col items-center">
            <span className="text-4xl shadow-sm mb-4 block">🛒</span>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Cart is empty</p>
            <p className="text-sm text-slate-400 mt-1">Scan items or tap products to add</p>
          </div>
        ) : (
          items.map(i => (
            <div key={i.cartItemId} className="flex gap-3 items-center bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 group">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900 dark:text-white truncate" title={i.name}>{i.name}</p>
                <div className="flex justify-between items-center pr-2 mt-0.5">
                   <p className="text-xs text-brand-600 dark:text-brand-400 font-bold">₹{i.unitPrice}</p>
                   <button onClick={() => removeItem(i.cartItemId)} className="text-[10px] text-slate-400 hover:text-red-500 uppercase tracking-widest hidden group-hover:block">Remove</button>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 py-1 px-1 shadow-sm shrink-0">
                <button 
                  onClick={() => updateQuantity(i.cartItemId, i.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors text-lg font-medium"
                >×</button>
                <span className="text-sm font-bold w-4 text-center">{i.quantity}</span>
                <button 
                  onClick={() => updateQuantity(i.cartItemId, i.quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-md transition-colors text-lg"
                >+</button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 pb-safe">
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400 mb-2">
          <span>Subtotal</span>
          <span>₹ {t.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400 mb-4">
          <span>Tax (18%)</span>
          <span>₹ {t.taxTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg font-extrabold text-slate-900 dark:text-white mb-6">
          <span>Total</span>
          <span className="text-brand-600 dark:text-brand-400">₹ {t.grandTotal.toFixed(2)}</span>
        </div>
        
        <button 
          onClick={onPay}
          disabled={items.length === 0}
          className="w-full disabled:opacity-50 disabled:pointer-events-none bg-brand-500 hover:bg-brand-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-500/20 active:scale-[0.98] transition-all flex justify-between px-6 items-center tap-highlight-transparent"
        >
           <span>Make Payment</span>
           <span>→</span>
        </button>
      </div>
    </>
  );
}
