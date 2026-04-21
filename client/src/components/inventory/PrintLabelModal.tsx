import React, { useEffect } from 'react';
import Barcode from 'react-barcode';

interface PrintLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemToPrint: {
    name: string;
    barcode: string;
    price: number;
    sku?: string;
  } | null;
}

export function PrintLabelModal({ isOpen, onClose, itemToPrint }: PrintLabelModalProps) {
  useEffect(() => {
    // Add print styles dynamically when modal is open
    if (isOpen) {
      const style = document.createElement('style');
      style.id = 'print-label-style';
      style.innerHTML = `
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-label, #printable-label * {
            visibility: visible;
          }
          #printable-label {
            position: absolute;
            left: 0;
            top: 0;
            width: 50mm; /* Standard Thermal Roll width */
            margin: 0;
            padding: 2mm;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          /* Hide the modal backdrop in print */
          .print-hidden {
             display: none !important;
          }
          @page {
            size: 50mm 30mm;
            margin: 0;
          }
        }
      `;
      document.head.appendChild(style);

      return () => {
        const appended = document.getElementById('print-label-style');
        if (appended) appended.remove();
      };
    }
  }, [isOpen]);

  if (!isOpen || !itemToPrint) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm print-hidden" onClick={onClose} />
      
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl shadow-2xl relative z-10 overflow-hidden print-hidden flex flex-col border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-200">
        
        <header className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
           <h2 className="text-xl font-bold text-slate-900 dark:text-white">Print Label Config</h2>
           <button onClick={onClose} className="rounded-full w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800">✕</button>
        </header>

        <div className="p-6 flex flex-col items-center bg-slate-50 dark:bg-slate-950">
           <p className="text-sm text-slate-500 mb-6 text-center">
             Ensure your physical printer is loaded with 50x30mm thermal rolls.
           </p>

           {/* The actual label that gets extracted via @media print */}
           <div 
             id="printable-label" 
             className="bg-white border border-slate-300 shadow-sm p-4 rounded-xl flex flex-col items-center justify-center w-[50mm] min-h-[30mm]"
           >
              <h3 className="font-bold text-[10px] text-black leading-tight text-center max-w-full truncate overflow-hidden mb-1 uppercase uppercase tracking-wider">{itemToPrint.name}</h3>
              {itemToPrint.barcode && (
                 <div className="scale-75 origin-top mb-1">
                   <Barcode 
                     value={itemToPrint.barcode}
                     format="EAN13"
                     width={1.5}
                     height={40}
                     fontSize={12}
                     margin={0}
                     background="#FFFFFF"
                     lineColor="#000000"
                   />
                 </div>
              )}
              {(!itemToPrint.barcode) && (
                <div className="border border-dashed border-slate-300 w-full py-4 text-center text-xs text-slate-400 mb-1">
                  NO BARCODE
                </div>
              )}
              <div className="flex justify-between w-full mt-auto px-1 items-end">
                <span className="text-[8px] font-medium text-slate-600">SKU: {itemToPrint.sku || 'N/A'}</span>
                <span className="font-extrabold text-[12px] text-black">₹{itemToPrint.price}</span>
              </div>
           </div>
        </div>

        <footer className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0 flex gap-3 bg-white dark:bg-slate-900">
           <button onClick={onClose} className="flex-1 py-3 font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
           <button onClick={handlePrint} className="flex-[2] py-3 font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-lg shadow-brand-500/20 transition-colors">Print Now</button>
        </footer>

      </div>
    </div>
  );
}
