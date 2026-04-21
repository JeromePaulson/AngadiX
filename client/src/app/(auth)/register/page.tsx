import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="glass-panel p-8 rounded-3xl animate-in">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 text-center">Setup Store</h2>
      <p className="text-slate-500 dark:text-slate-400 text-center mb-8">Initialize your new AngadiX POS</p>
      
      <form className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Store Name</label>
          <input 
            type="text" 
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors"
            placeholder="My Shop"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Owner Username</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-colors"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button 
          type="button"
          className="w-full mt-2 py-3.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold rounded-xl shadow-md transition-all active:scale-[0.98]"
        >
          Initialize Store
        </button>
      </form>
      
      <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have a store? <Link href="/login" className="text-brand-600 dark:text-brand-400 hover:underline font-medium">Log in</Link>
      </div>
    </div>
  );
}
