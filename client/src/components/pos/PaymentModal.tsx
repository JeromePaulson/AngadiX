import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/Button';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (amountReceived: number, paymentMethod: string) => Promise<void>;
  totalAmount: number;
  isProcessing: boolean;
}

export function PaymentModal({ isOpen, onClose, onConfirm, totalAmount, isProcessing }: PaymentModalProps) {
  const [amountReceived, setAmountReceived] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAmountReceived('');
      // Slight delay to ensure modal is rendered
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const quickAmounts = [
    totalAmount,
    Math.ceil(totalAmount / 10) * 10,
    Math.ceil(totalAmount / 50) * 50,
    Math.ceil(totalAmount / 100) * 100,
    Math.ceil(totalAmount / 500) * 500,
  ].filter((v, i, a) => a.indexOf(v) === i && v >= totalAmount); // Deduplicate and keep >= total

  const receivedNum = parseFloat(amountReceived) || 0;
  const changeDue = Math.max(0, receivedNum - totalAmount);
  const isSufficient = receivedNum >= totalAmount;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isSufficient || isProcessing) return;
    await onConfirm(receivedNum, 'cash');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Dialog */}
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl z-10 overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Checkout Payment</h2>
          <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6 flex justify-between items-end border-b border-slate-200 dark:border-slate-700 pb-4">
            <span className="text-slate-500 dark:text-slate-400 font-medium text-lg">Total Due</span>
            <span className="text-4xl font-extrabold text-brand-600 dark:text-brand-400">₹{totalAmount.toFixed(2)}</span>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Amount Received (Cash)</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400 text-xl">₹</span>
              <input
                ref={inputRef}
                type="number"
                step="0.01"
                min={0}
                required
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                className="w-full pl-10 pr-4 py-4 text-2xl font-bold bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all placeholder:font-normal placeholder:text-slate-300 dark:placeholder:text-slate-700"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {quickAmounts.map((amt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAmountReceived(amt.toString())}
                className="flex-1 min-w-[70px] py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-medium rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
              >
                ₹{amt}
              </button>
            ))}
          </div>

          <div className="mb-8 flex justify-between items-end p-4 bg-brand-50 dark:bg-brand-900/10 rounded-xl border border-brand-100 dark:border-brand-800/50">
            <span className="text-brand-700 dark:text-brand-300 font-medium text-lg">Change Due</span>
            <span className={`text-3xl font-bold ${changeDue > 0 ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'}`}>
              ₹{changeDue.toFixed(2)}
            </span>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" size="lg" className="flex-1" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button 
              variant="primary" 
              size="lg" 
              className="flex-[2] text-lg" 
              type="submit"
              disabled={!isSufficient || isProcessing}
              isLoading={isProcessing}
            >
              Confirm Checkout
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
