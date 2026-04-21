'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { api, getErrorMessage } from '@/lib/api';
import { Order, OrderWithItems } from '@/types';
import { OrderDetailsModal } from '@/components/pos/OrderDetailsModal';
import { RefundModal } from '@/components/pos/RefundModal';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [activeOrderDetails, setActiveOrderDetails] = useState<OrderWithItems | null>(null);

  const loadOrders = useCallback(async (searchQuery = '') => {
    setIsLoading(true);
    try {
      // In a real app we'd pass a search parameter if the backend supported it for orders, 
      // otherwise fetch page 1 and filter locally for MVP demo.
      const res = await api.get('/orders?limit=50');
      if (res.data.success) {
        let fetchedData = res.data.data;
        if (searchQuery) {
          fetchedData = fetchedData.filter((o: Order) => 
            o.order_number.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        setOrders(fetchedData);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      loadOrders(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm, loadOrders]);

  const handleOrderClick = async (orderId: string) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data.success) {
        setActiveOrderDetails(res.data.data);
        setIsDetailsOpen(true);
      }
    } catch (err) {
      alert("Failed to fetch exact order details: " + getErrorMessage(err));
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'refunded': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'partially_refunded': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <header className="h-20 shrink-0 px-4 md:px-8 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-10">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Transaction History</h1>
          <p className="text-sm text-slate-500 hidden sm:block">View past orders and process refunds</p>
        </div>
      </header>

      <div className="p-4 md:p-8 flex-1 overflow-y-auto content-visibility-auto">
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
             <div className="relative w-full max-w-sm">
               <input 
                 type="text" 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 placeholder="Search Order Number (e.g. ORD-2026...)" 
                 className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
               />
               <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
             </div>
          </div>

          <div className="overflow-x-auto min-h-[400px]">
            {isLoading ? (
              <div className="flex w-full mt-20 justify-center">
                <span className="text-4xl animate-spin text-brand-500">⟳</span>
              </div>
            ) : orders.length === 0 ? (
               <div className="text-center py-20 text-slate-500">
                 No transactions found matching your criteria.
               </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-sm font-medium border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 pl-6 font-medium">Order Number</th>
                    <th className="p-4 font-medium hidden md:table-cell">Date</th>
                    <th className="p-4 font-medium">Items Total</th>
                    <th className="p-4 font-medium">Total Amount</th>
                    <th className="p-4 font-medium text-center">Status</th>
                    <th className="p-4 pr-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
                  {orders.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer" onClick={() => handleOrderClick(order.id)}>
                      <td className="p-4 pl-6 font-bold text-slate-900 dark:text-white font-mono">
                         {order.order_number}
                      </td>
                      <td className="p-4 text-slate-500 dark:text-slate-400 hidden md:table-cell">
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">
                        ₹{order.subtotal}
                      </td>
                      <td className="p-4 font-bold text-brand-600 dark:text-brand-400">
                        ₹{order.total_amount}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeColor(order.status)}`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium tap-highlight-transparent">View &gt;</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <OrderDetailsModal 
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        order={activeOrderDetails} 
        onInitiateRefund={() => {
          setIsDetailsOpen(false);
          setIsRefundOpen(true);
        }}
      />

      <RefundModal
        isOpen={isRefundOpen}
        onClose={() => setIsRefundOpen(false)}
        order={activeOrderDetails}
        onRefundComplete={() => loadOrders(searchTerm)}
      />

    </div>
  );
}
