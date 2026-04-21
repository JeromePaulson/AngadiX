import Link from 'next/link';
import Image from 'next/image';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-12 h-12 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image src="/AngadiX.png" alt="AngadiX Logo" width={48} height={48} className="object-contain" priority />
            </div>
            <span className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">AngadiX</span>
          </Link>
        </div>
        
        {children}
        
      </div>
    </div>
  );
}
