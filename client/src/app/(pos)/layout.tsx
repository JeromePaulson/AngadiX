'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ShiftModal } from '@/components/pos/ShiftModal';
import { useAuthStore } from '@/stores/useAuthStore';
import { api } from '@/lib/api';

export default function POSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Checkout', href: '/checkout', icon: '🛒' },
    { name: 'Orders', href: '/orders', icon: '🧾' },
    { name: 'Inventory', href: '/inventory', icon: '📦' },
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Staff Auth', href: '/settings/staff', icon: '👥' },
  ];

  const user = useAuthStore(s => s.user);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  
  // Shift tracking
  const [needsShift, setNeedsShift] = useState(false);
  const [shiftLoaded, setShiftLoaded] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      checkActiveShift();
    }
  }, [isAuthenticated]);

  const checkActiveShift = async () => {
    try {
      const res = await api.get('/shifts/active');
      if (res.data.success && res.data.data) {
        setNeedsShift(false);
      } else {
        setNeedsShift(true);
      }
    } catch {
      setNeedsShift(true);
    } finally {
      setShiftLoaded(true);
    }
  };

  const handleShiftStarted = () => {
     setNeedsShift(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-20 lg:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 z-20 transition-all">
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 flex items-center justify-center shrink-0">
            <Image src="/AngadiX.png" alt="AngadiX Logo" width={40} height={40} className="object-contain" priority />
          </div>
          <span className="ml-3 font-bold text-xl hidden lg:block text-slate-900 dark:text-white">AngadiX</span>
        </div>
        
        <nav className="flex-1 py-6 px-3 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all tap-highlight-transparent ${
                  isActive 
                    ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
                title={item.name}
              >
                <span className="text-xl">{item.icon}</span>
                <span className={`font-medium hidden lg:block ${isActive ? 'font-semibold' : ''}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button className="w-full flex items-center justify-center lg:justify-start gap-3 px-3 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
             <span className="text-xl">🚪</span>
             <span className="font-medium hidden lg:block">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full w-full overflow-hidden relative z-10 pb-16 md:pb-0">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 z-50 flex justify-around items-center px-2 safe-area-bottom pb-env">
         {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 tap-highlight-transparent ${
                  isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className={`text-xl transition-transform ${isActive ? 'scale-110 mb-0.5' : ''}`}>{item.icon}</span>
                <span className="text-[10px] font-medium">{item.name}</span>
              </Link>
            );
          })}
      </nav>
      
      {shiftLoaded && user && (
        <ShiftModal 
          isOpen={needsShift} 
          userId={user.id} 
          onShiftStarted={handleShiftStarted} 
        />
      )}
    </div>
  );
}
