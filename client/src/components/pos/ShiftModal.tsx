import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { api, getErrorMessage } from '@/lib/api';

interface ShiftModalProps {
  isOpen: boolean;
  onShiftStarted: () => void;
  userId: string;
}

export function ShiftModal({ isOpen, onShiftStarted, userId }: ShiftModalProps) {
  const [startingCash, setStartingCash] = useState<string>('0.00');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleStartShift = async () => {
    setIsProcessing(true);
    try {
      const res = await api.post('/shifts/start', {
        user_id: userId,
        starting_cash: parseFloat(startingCash || '0')
      });
      if (res.data.success) {
        onShiftStarted();
      }
    } catch (err) {
      alert("Failed to start shift: " + getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Un-dismissible backdrop ensuring they cannot bypass the modal */}
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" />
      
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)] relative z-10 overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col border border-slate-200 dark:border-slate-800">
        
        <div className="p-8 pb-6 text-center">
           <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 scale-110">
             💵
           </div>
           <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Open Register</h2>
           <p className="text-sm text-slate-500 font-medium">Please count your drawer and enter the starting cash amount to begin your shift.</p>
        </div>

        <div className="px-8 pb-8 space-y-6">
           <div>
             <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Starting Cash Float</label>
             <div className="relative">
               <span className="absolute left-5 top-4 text-xl font-bold text-slate-400">₹</span>
               <input 
                 type="number"
                 step="0.01"
                 min="0"
                 value={startingCash}
                 onChange={(e) => setStartingCash(e.target.value)}
                 className="w-full pl-10 pr-6 py-4 text-2xl font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-shadow text-right"
               />
             </div>
           </div>

           <Button 
             variant="primary" 
             size="lg" 
             className="w-full py-4 text-lg shadow-lg shadow-brand-500/20 active:scale-[0.98]"
             onClick={handleStartShift}
             isLoading={isProcessing}
           >
             Start Shift
           </Button>
        </div>

      </div>
    </div>
  );
}
