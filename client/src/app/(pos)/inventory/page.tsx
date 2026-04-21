'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { api, getErrorMessage } from '@/lib/api';
import { Product } from '@/types';
import { ProductEditorModal } from '@/components/inventory/ProductEditorModal';
import { PrintLabelModal } from '@/components/inventory/PrintLabelModal';

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([]); // Using any cast internally to accept total_stock from API
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Editor Modal States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  // Print Label States
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [itemToPrint, setItemToPrint] = useState<{name: string; barcode: string; price: number; sku?: string} | null>(null);

  // Fetch logic with generic Debounce built into useEffect
  const loadProducts = useCallback(async (searchQuery = '') => {
    setIsLoading(true);
    try {
      const qs = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const res = await api.get(`/products${qs}`);
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load inventory', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // initial load
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Handle Search Input (simple manual debouncing via timeout)
  useEffect(() => {
    const handler = setTimeout(() => {
      loadProducts(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm, loadProducts]);

  const handleEditClick = async (id: string) => {
    try {
      // Fetch full product details including variants
      const res = await api.get(`/products/${id}`);
      if (res.data.success) {
        setProductToEdit(res.data.data);
        setIsEditorOpen(true);
      }
    } catch (err) {
      alert('Failed to load product details');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to deactivate ${name}?`)) return;
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.data.success) {
        loadProducts(searchTerm); // reload table
      }
    } catch (err) {
      alert('Failed to delete product: ' + getErrorMessage(err));
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <header className="h-20 shrink-0 px-4 md:px-8 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-10">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Inventory</h1>
          <p className="text-sm text-slate-500 hidden sm:block">Manage stock levels and products</p>
        </div>
        <button 
          onClick={() => { setProductToEdit(null); setIsEditorOpen(true); }}
          className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-xl shadow-sm transition-colors active:scale-95 tap-highlight-transparent"
        >
          + Add Product
        </button>
      </header>

      <div className="p-4 md:p-8 flex-1 overflow-y-auto content-visibility-auto">
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
             <div className="relative w-full max-w-sm">
               <input 
                 type="text" 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 placeholder="Search name, barcode, sku..." 
                 className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
               />
               <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
             </div>
             
             <div className="hidden sm:flex gap-2 shrink-0">
                <button className="px-3 py-1.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800">Filter</button>
             </div>
          </div>

          <div className="overflow-x-auto min-h-[400px]">
            {isLoading ? (
              <div className="flex w-full mt-20 justify-center">
                <span className="text-4xl animate-spin text-brand-500">⟳</span>
              </div>
            ) : products.length === 0 ? (
               <div className="text-center py-20 text-slate-500">
                 No products found.
               </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-sm font-medium border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 pl-6 font-medium">Product</th>
                    <th className="p-4 font-medium hidden md:table-cell">Category</th>
                    <th className="p-4 font-medium">Price</th>
                    <th className="p-4 font-medium">Stock</th>
                    <th className="p-4 pr-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-sm">
                  {products.map((item) => {
                    // Logic: evaluate stock status against threshold.
                    // Depending on what properties you sent back inside backend...
                    const stock = item.total_stock || 0;
                    const threshold = item.low_stock_threshold || 10;
                    const isLowStock = stock <= threshold;

                    return (
                      <tr key={item.id} className={`transition-colors ${!item.is_active ? 'opacity-50 bg-slate-50 dark:bg-slate-900' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                        <td className="p-4 pl-6 font-medium text-slate-900 dark:text-white">
                           {item.name} 
                           {item.has_variants && <span className="ml-2 text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400 px-1.5 py-0.5 rounded">Variants</span>}
                           {!item.is_active && <span className="ml-2 text-xs text-red-500 font-bold">(Inactive)</span>}
                        </td>
                        <td className="p-4 text-slate-500 dark:text-slate-400 hidden md:table-cell">
                          {item.category_name || '-'}
                        </td>
                        <td className="p-4 font-medium">
                          {item.has_variants ? <span className="text-slate-400">Variable</span> : `₹${item.selling_price}`}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isLowStock ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                            {isLowStock ? `Low: ${stock}` : `In Stock: ${stock}`}
                          </span>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          {item.barcode && item.is_active && (
                            <button 
                              onClick={() => {
                                setItemToPrint({ name: item.name, barcode: item.barcode, price: item.selling_price, sku: item.sku });
                                setIsPrintModalOpen(true);
                              }} 
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-medium mr-4"
                              title="Print Barcode Label"
                            >
                              🖨️
                            </button>
                          )}
                          <button onClick={() => handleEditClick(item.id)} className="text-brand-600 dark:text-brand-400 hover:underline font-medium mr-4">Edit</button>
                          {item.is_active && (
                            <button onClick={() => handleDelete(item.id, item.name)} className="text-red-500 hover:text-red-600 font-medium">Del</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <ProductEditorModal 
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        productToEdit={productToEdit}
        onSaveSuccess={() => loadProducts(searchTerm)}
      />

      <PrintLabelModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        itemToPrint={itemToPrint}
      />
    </div>
  );
}
