import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Product, Variant } from '@/types';
import { api, getErrorMessage } from '@/lib/api';

interface ProductEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaveSuccess: () => void;
}

export function ProductEditorModal({ isOpen, onClose, productToEdit, onSaveSuccess }: ProductEditorModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    sku: '',
    description: '',
    cost_price: 0,
    selling_price: 0,
    unit: 'piece',
    has_variants: false,
    initial_stock: 0,
    low_stock_threshold: 10,
  });

  const [variants, setVariants] = useState<Partial<Variant>[]>([]);

  useEffect(() => {
    if (isOpen) {
      if (productToEdit) {
        setFormData({
          name: productToEdit.name,
          barcode: productToEdit.barcode || '',
          sku: productToEdit.sku || '',
          description: productToEdit.description || '',
          cost_price: productToEdit.cost_price,
          selling_price: productToEdit.selling_price,
          unit: productToEdit.unit,
          has_variants: productToEdit.has_variants,
          initial_stock: 0, // Stock updates are usually handled implicitly/separately after creation
          low_stock_threshold: 10,
        });
        setVariants(productToEdit.variants || []);
      } else {
        setFormData({
          name: '',
          barcode: '',
          sku: '',
          description: '',
          cost_price: 0,
          selling_price: 0,
          unit: 'piece',
          has_variants: false,
          initial_stock: 0,
          low_stock_threshold: 10,
        });
        setVariants([]);
      }
    }
  }, [isOpen, productToEdit]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    // @ts-ignore
    const checked = type === 'checkbox' ? e.target.checked : undefined;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
    }));
  };

  const handleAddVariant = () => {
    setVariants(prev => [
      ...prev, 
      { name: '', sku: '', barcode: '', cost_price: formData.cost_price, selling_price: formData.selling_price, attributes: { size: '', weight: '' } }
    ]);
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleVariantAttributeChange = (index: number, attr: string, value: string) => {
    const updated = [...variants];
    const currentAttrs = updated[index].attributes || {};
    updated[index] = { ...updated[index], attributes: { ...currentAttrs, [attr]: value } };
    setVariants(updated);
  };

  const removeVariant = (index: number) => {
    const updated = [...variants];
    updated.splice(index, 1);
    setVariants(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const payload = {
        ...formData,
        barcode: formData.barcode || null,
        sku: formData.sku || null,
        // Only submit variants if flag is true
        variants: formData.has_variants ? variants.map(v => ({
           ...v,
           barcode: v.barcode || null,
           sku: v.sku || null,
        })) : []
      };

      if (productToEdit) {
         // PUT mapping
         const res = await api.put(`/products/${productToEdit.id}`, payload);
         if (res.data.success) {
           onSaveSuccess();
           onClose();
         }
      } else {
         // POST creation
         const res = await api.post('/products', payload);
         if (res.data.success) {
           onSaveSuccess();
           onClose();
         }
      }
    } catch (err) {
      alert('Error saving product: ' + getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center p-4 sm:justify-end justify-center">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="bg-white dark:bg-slate-950 w-full sm:max-w-2xl h-full max-h-[95vh] rounded-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 border border-slate-200 dark:border-slate-800">
        
        <header className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 border-white dark:bg-slate-900/50">
           <h2 className="text-xl font-bold text-slate-900 dark:text-white">
             {productToEdit ? 'Edit Product' : 'Add New Product'}
           </h2>
           <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800">✕</button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 content-visibility-auto">
          
          <div className="space-y-4">
             <h3 className="font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2">Basic Details</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Product Name *</label>
                  <input required name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Unit Type</label>
                  <select name="unit" value={formData.unit} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500">
                    <option value="piece">Piece (pc)</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="liter">Liter (L)</option>
                  </select>
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex justify-between items-center">
                    <span>Global Barcode</span>
                    <button 
                      type="button" 
                      onClick={async () => {
                        try {
                           const res = await api.get('/products/barcode/generate');
                           setFormData(p => ({...p, barcode: res.data.data.barcode}));
                        } catch(e) { alert('Generator failed'); }
                      }}
                      className="text-[10px] bg-brand-100 text-brand-700 hover:bg-brand-200 dark:bg-brand-900/30 dark:text-brand-400 px-2 py-0.5 rounded uppercase tracking-wider font-bold"
                    >Generate</button>
                  </label>
                  <input name="barcode" value={formData.barcode} onChange={handleChange} placeholder="Scan now..." className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SKU</label>
                  <input name="sku" value={formData.sku} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500" />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cost Price (₹) *</label>
                  <input required type="number" step="0.01" min="0" name="cost_price" value={formData.cost_price} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Selling Price (₹) *</label>
                  <input required type="number" step="0.01" min="0" name="selling_price" value={formData.selling_price} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500" />
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 focus:ring-2 focus:ring-brand-500 h-20" />
             </div>
          </div>

          <div className="pt-4 flex items-center gap-3">
             <input type="checkbox" id="has_variants" name="has_variants" checked={formData.has_variants} onChange={handleChange} className="w-5 h-5 rounded text-brand-500 focus:ring-brand-500 border-slate-300" />
             <label htmlFor="has_variants" className="font-semibold text-slate-900 dark:text-white cursor-pointer select-none">
               Product has variants (e.g. Size, Weight)
             </label>
          </div>

          {/* Variants section toggles rendering */}
          {formData.has_variants ? (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
               <div className="flex justify-between items-center">
                 <h3 className="font-bold text-slate-700 dark:text-slate-300">Variations</h3>
                 <button type="button" onClick={handleAddVariant} className="text-sm bg-brand-500/10 text-brand-600 px-3 py-1.5 rounded-lg font-medium hover:bg-brand-500/20">Add Variant</button>
               </div>

               {variants.length === 0 && (
                 <div className="text-sm text-slate-500 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl text-center border border-dashed border-slate-300 dark:border-slate-700">
                   Click "Add Variant" to configure sizes or weights.
                 </div>
               )}

               {variants.map((v, i) => (
                 <div key={i} className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 relative">
                    <button type="button" onClick={() => removeVariant(i)} className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg">✕</button>
                    
                    <div className="grid grid-cols-2 gap-3 pr-8 mb-3">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Variant Name</label>
                        <input value={v.name || ''} onChange={e => handleVariantChange(i, 'name', e.target.value)} placeholder="e.g. 5KG Bag" className="w-full px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-1 focus:ring-brand-500" />
                      </div>
                      <div>
                        <label className="flex justify-between items-center text-xs uppercase tracking-wider text-slate-500 mb-1">
                          <span>Specific Barcode</span>
                          <button 
                            type="button" 
                            onClick={async () => {
                              try {
                                 const res = await api.get('/products/barcode/generate');
                                 handleVariantChange(i, 'barcode', res.data.data.barcode);
                              } catch(e) { alert('Generator failed'); }
                            }}
                            className="text-[9px] bg-brand-100 text-brand-700 hover:bg-brand-200 dark:bg-brand-900/30 dark:text-brand-400 px-1.5 py-0.5 rounded font-bold"
                          >GENERATE</button>
                        </label>
                        <input value={v.barcode || ''} onChange={e => handleVariantChange(i, 'barcode', e.target.value)} placeholder="Scan..." className="w-full px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-1 focus:ring-brand-500" />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-green-600 dark:text-green-400 mb-1">Selling Price</label>
                        <input type="number" step="0.01" value={v.selling_price || 0} onChange={e => handleVariantChange(i, 'selling_price', Number(e.target.value))} className="w-full px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-1 focus:ring-brand-500" />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Weight Value</label>
                        <input value={(v.attributes as any)?.weight || ''} onChange={e => handleVariantAttributeChange(i, 'weight', e.target.value)} placeholder="e.g. 5kg" className="w-full px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-1 focus:ring-brand-500" />
                      </div>
                    </div>
                 </div>
               ))}
            </div>
          ) : (
            // Base Inventory Section (only visible if new product creation and no variants)
            !productToEdit && (
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800 pb-2">
                 <h3 className="font-bold text-slate-700 dark:text-slate-300">Initial Stock Setup</h3>
                 <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Starting Quantity</label>
                      <input type="number" name="initial_stock" min="0" value={formData.initial_stock} onChange={handleChange} className="w-full px-4 py-2 text-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Low Stock Warning</label>
                      <input type="number" name="low_stock_threshold" min="0" value={formData.low_stock_threshold} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:ring-1 focus:ring-brand-500" />
                    </div>
                 </div>
              </div>
            )
          )}

        </form>

        <footer className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0 flex gap-4">
           <Button variant="outline" size="lg" className="flex-1" onClick={onClose} type="button">Cancel</Button>
           <Button variant="primary" size="lg" className="flex-[2] text-lg" onClick={handleSubmit} isLoading={isProcessing}>
             {productToEdit ? 'Save Changes' : 'Create Product'}
           </Button>
        </footer>

      </div>
    </div>
  );
}
