'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { api, getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/stores/useAuthStore';

export default function LoginPage() {
  const [pin, setPin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [usePasswordMode, setUsePasswordMode] = useState(false);
  
  // Base Auth variables for Fallback mode
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const router = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);

  useEffect(() => {
    if (pin.length === 4) {
      handlePinSubmit(pin);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  const handlePinSubmit = async (activePin: string) => {
    setIsProcessing(true);
    try {
      const res = await api.post('/auth/login/pin', { pin: activePin });
      if (res.data.success) {
        setAuth(res.data.data.user, res.data.data.accessToken);
        router.push('/dashboard');
      }
    } catch (err) {
      alert("Invalid PIN: " + getErrorMessage(err));
      setPin(''); // clear pin visually
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      if (res.data.success) {
        setAuth(res.data.data.user, res.data.data.accessToken);
        router.push('/dashboard');
      }
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePadClick = (num: string) => {
     if (pin.length < 4) setPin(prev => prev + num);
  };

  const handlePadClear = () => setPin('');
  const handlePadDelete = () => setPin(prev => prev.slice(0, -1));

  return (
    <div className="flex-1 flex flex-col justify-center items-center py-10 px-4 w-full">
      <div className="w-full max-w-sm glass-panel p-8 sm:p-10 rounded-[2.5rem] bg-white/70 dark:bg-slate-900/70 border border-white/50 dark:border-slate-800 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2">Welcome Back</h1>
          <p className="text-slate-500 font-medium">Enter your credentials to continue</p>
        </div>

        {!usePasswordMode ? (
          <div className="flex flex-col items-center">
            {/* PIN Display UI */}
            <div className="flex gap-4 mb-10">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-6 h-6 rounded-full transition-all duration-300 ${pin.length > i ? 'bg-brand-500 scale-100' : 'bg-slate-200 dark:bg-slate-800 scale-75'}`} />
              ))}
            </div>

            {/* Huge Number Pad */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-[280px] mb-8">
               {[1,2,3,4,5,6,7,8,9].map(num => (
                 <button 
                   key={num} 
                   onClick={() => handlePadClick(num.toString())}
                   disabled={isProcessing}
                   className="h-16 rounded-2xl bg-slate-50 border border-slate-200 text-2xl font-bold text-slate-800 hover:bg-slate-100 hover:scale-[1.03] active:scale-95 transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:hover:bg-slate-750"
                 >
                   {num}
                 </button>
               ))}
               <button onClick={handlePadClear} className="h-16 rounded-2xl text-slate-400 font-bold hover:text-red-500 hover:bg-red-50 transition-colors">CLR</button>
               <button onClick={() => handlePadClick('0')} className="h-16 rounded-2xl bg-slate-50 border border-slate-200 text-2xl font-bold text-slate-800 hover:bg-slate-100 hover:scale-[1.03] active:scale-95 transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:hover:bg-slate-750">0</button>
               <button onClick={handlePadDelete} className="h-16 rounded-2xl text-slate-400 font-bold hover:text-slate-600 transition-colors">⌫</button>
            </div>

            <button onClick={() => setUsePasswordMode(true)} className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline">
              System Admin? Use Password
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 ml-1 flex items-center gap-2">
                User ID
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
                placeholder="Manager access..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 ml-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
                placeholder="••••••••"
              />
            </div>

            <Button 
               variant="primary" 
               className="w-full py-4 text-lg font-bold mt-4 shadow-lg shadow-brand-500/25" 
               isLoading={isProcessing}
            >
              Sign In
            </Button>
            
            <div className="pt-4 text-center">
              <button type="button" onClick={() => setUsePasswordMode(false)} className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                &larr; Back to PIN Pad
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
