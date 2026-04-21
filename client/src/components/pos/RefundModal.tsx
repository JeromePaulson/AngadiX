import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { OrderWithItems, OrderItem } from '@/types';
import { api, getErrorMessage } from '@/lib/api';

interface RefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: OrderWithItems | null;
  onRefundComplete: () => void;
}

export function RefundModal({ isOpen, onClose, order, onRefundComplete }: RefundModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [reason, setReason] = useState('');
  
  // Track quantities to refund by item ID
  const [refundQuantities, setRefundQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (isOpen && order) {
      setReason('');
      // Initialize all refund quantities to 0
      const initial: Record<string, number> = {};
      order.items.forEach(item => {
        initial[item.id] = 0;
      });
      setRefundQuantities(initial);
    }
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const handleQuantityChange = (itemId: string, maxQty: number, value: string) => {
    let qty = parseInt(value, 10) || 0;
    if (qty < 0) qty = 0;
    if (qty > maxQty) qty = maxQty; // Guard max constraints
    setRefundQuantities(prev => ({ ...prev, [itemId]: qty }));
  };

  const handleFullRefundToggle = () => {
    const full: Record<string, number> = {};
    order.items.forEach(item => {
      full[item.id] = item.quantity; // In a full production system, this logic parses 'already refunded' offsets
    });
    setRefundQuantities(full);
  };

  // Calculate dynamic totals for the refund payload
  let totalRefundAmount = 0;
  const refundItemsPayload: any[] = [];
  
  order.items.forEach(item => {
    const refundQty = refundQuantities[item.id] || 0;
    if (refundQty > 0) {
      // Calculate amount explicitly based on unit price.
      // Note: Full system could prorate discounts. We will stick to basic unit arithmetic.
      const amount = refundQty * item.unit_price; 
      totalRefundAmount += amount;
      
      refundItemsPayload.push({
        order_item_id: item.id,
        quantity: refundQty,
        amount: amount
      });
    }
  });

  const handleSubmit = async () => {
    if (refundItemsPayload.length === 0) {
      return alert("Please select at least one item to refund");
    }
    if (!reason.trim()) {
      return alert("A reason for the refund is required");
    }

    setIsProcessing(true);
    try {
      const payload = {
        order_id: order.id,
        reason: reason,
        items: refundItemsPayload
      };

      const res = await api.post('/refunds', payload);
      if (res.data.success) {
        alert('Refund Processed Successfully');
        onRefundComplete();
        onClose();
      }
    } catch (err) {
      alert("Refund failed: " + getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const isFullRefund = order.items.every(item => refundQuantities[item.id] === item.quantity);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="bg-white dark:bg-slate-950 w-full max-w-2xl h-full max-h-[90vh] rounded-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200 border border-slate-200 dark:border-slate-800">
        
        <header className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
           <div>
             <h2 className="text-xl font-bold text-slate-900 dark:text-white">Issue Refund</h2>
             <p className="text-sm text-slate-500 font-mono mt-0.5">{order.order_number}</p>
           </div>
           <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-700 dark:text-slate-300">Items to Refund</h3>
            <button onClick={handleFullRefundToggle} className="text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 px-3 py-1.5 rounded-lg transition-colors">
              {isFullRefund ? 'Clear All' : 'Select Full Refund'}
            </button>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
            {order.items.map(item => {
               // Protect against refunding more than stock, assuming no prior refunds in this simplified UI check
               const maxRefundable = item.quantity; 
               const currentVal = refundQuantities[item.id] || 0;
               return (
                 <div key={item.id} className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${currentVal > 0 ? 'bg-red-50/50 dark:bg-red-900/10' : 'bg-slate-50 dark:bg-slate-900/50'}`}>
                    <div className="flex-1">
                      <p className="font-bold text-slate-900 dark:text-white">{item.product_name}</p>
                      {item.variant_name && <p className="text-xs text-slate-500 mt-0.5">{item.variant_name}</p>}
                      <p className="text-sm text-slate-500 mt-1">Purchased: <span className="font-bold text-slate-700 dark:text-slate-300">{item.quantity}</span> @ ₹{item.unit_price}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm text-slate-500 font-medium">Refund Qty:</span>
                      <input 
                        type="number"
                        min="0"
                        max={maxRefundable}
                        value={currentVal}
                        onChange={(e) => handleQuantityChange(item.id, maxRefundable, e.target.value)}
                        className="w-20 px-3 py-2 text-center font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                 </div>
               )
            })}
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Reason for Refund *</label>
             <input 
               value={reason} 
               onChange={e => setReason(e.target.value)} 
               placeholder="e.g. Customer returned damaged item" 
               className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-red-500"
             />
          </div>
        </div>

        <footer className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 shrink-0">
           <div className="flex justify-between items-end mb-6">
             <span className="text-slate-500 dark:text-slate-400 font-medium text-lg">Total Refund Amount</span>
             <span className="text-3xl font-extrabold text-red-600 dark:text-red-400">₹{totalRefundAmount.toFixed(2)}</span>
           </div>
           
           <div className="flex gap-4">
             <Button variant="outline" size="lg" className="flex-1" onClick={onClose}>Cancel</Button>
             <Button 
               variant="danger" 
               size="lg" 
               className="flex-[2] text-lg" 
               onClick={handleSubmit} 
               disabled={totalRefundAmount === 0 || isProcessing}
               isLoading={isProcessing}
             >
               Confirm Refund
             </Button>
           </div>
        </footer>

      </div>
    </div>
  );
}
