import Link from 'next/link';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="glass-panel p-8 md:p-12 rounded-3xl max-w-3xl w-full text-center animate-in">
        <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center">
          <Image src="/AngadiX.png" alt="AngadiX Logo" width={96} height={96} className="object-contain drop-shadow-xl" priority />
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
          Angadi<span className="text-brand-500">X</span> POS
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto">
          The lightning-fast, highly responsive point of sale system built for modern retail.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-2xl shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-1 active:translate-y-0"
          >
            Go to POS
          </Link>
          <Link 
            href="/register"
            className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-medium rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all hover:-translate-y-1 active:translate-y-0"
          >
            Create Store
          </Link>
        </div>
      </div>
      
      <div className="mt-12 text-slate-500 dark:text-slate-400 text-sm font-medium">
        Private Beta Architecture Preview
      </div>
    </div>
  );
}
