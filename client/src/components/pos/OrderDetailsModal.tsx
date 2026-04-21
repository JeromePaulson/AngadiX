import React from 'react';
import { Button } from '../ui/Button';
import { OrderWithItems } from '@/types';

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: OrderWithItems | null;
  onInitiateRefund: () => void;
}

export function OrderDetailsModal({ isOpen, onClose, order, onInitiateRefund }: OrderDetailsModalProps) {
  if (!isOpen || !order) return null;

  const isRefundable = order.status === 'completed' || order.status === 'partially_refunded';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:justify-end">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="bg-white dark:bg-slate-950 w-full sm:max-w-md h-full max-h-[100vh] sm:rounded-l-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 border-l border-slate-200 dark:border-slate-800">
        
        <header className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
           <div>
             <h2 className="text-xl font-bold text-slate-900 dark:text-white">Order Details</h2>
             <p className="text-sm font-mono text-slate-500 mt-0.5">{order.order_number}</p>
           </div>
           <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 content-visibility-auto">
          
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
             <div className="flex justify-between items-center text-sm">
               <span className="text-slate-500">Date</span>
               <span className="font-medium text-slate-900 dark:text-white">{new Date(order.created_at).toLocaleString()}</span>
             </div>
             <div className="flex justify-between items-center text-sm">
               <span className="text-slate-500">Cashier</span>
               <span className="font-medium text-slate-900 dark:text-white">{order.cashier_name || 'System'}</span>
             </div>
             <div className="flex justify-between items-center text-sm">
               <span className="text-slate-500">Status</span>
               <span className="font-bold uppercase tracking-wider text-xs px-2 py-1 bg-slate-200 dark:bg-slate-800 rounded text-slate-700 dark:text-slate-300">{order.status.replace('_', ' ')}</span>
             </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">Purchased Items</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {order.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{item.product_name}</p>
                    {item.variant_name && <p className="text-xs text-slate-500">{item.variant_name}</p>}
                    <p className="text-xs text-slate-500 mt-0.5">{item.quantity} x ₹{item.unit_price}</p>
                  </div>
                  <div className="font-bold text-right text-slate-900 dark:text-white">
                    ₹{item.subtotal}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shrink-0">
             <div className="flex justify-between items-center text-sm mb-2 text-slate-500">
               <span>Subtotal</span>
               <span>₹{order.subtotal}</span>
             </div>
             <div className="flex justify-between items-center text-sm mb-3 border-b border-slate-200 dark:border-slate-800 pb-3 text-slate-500">
               <span>Tax</span>
               <span>₹{order.tax_amount}</span>
             </div>
             <div className="flex justify-between items-end">
               <span className="font-medium text-slate-900 dark:text-white">Total</span>
               <span className="font-extrabold text-2xl text-brand-600 dark:text-brand-400">₹{order.total_amount}</span>
             </div>
          </div>

        </div>

        <footer className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0 flex flex-col gap-3 pb-safe">
           <Button variant="outline" size="lg" className="w-full flex justify-between px-6" onClick={() => window.print()}>
             <span>Print Receipt</span>
             <span>🖨️</span>
           </Button>
           {isRefundable && (
             <Button variant="danger" size="lg" className="w-full shadow-red-500/20 shadow-lg mt-2" onClick={onInitiateRefund}>
             Issue Refund
             </Button>
           )}
        </footer>

      </div>
    </div>
  );
}
