import React from 'react';

export default function DashboardPage() {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Store Overview</h1>
        <p className="text-slate-500 dark:text-slate-400">Today's snapshot of your AngadiX POS</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Sales" value="₹ 45,230" change="+12%" positive />
        <StatCard title="Orders" value="142" change="+5%" positive />
        <StatCard title="Refunds" value="₹ 1,200" change="-2%" positive={false} />
      </div>

      <div className="glass-panel p-6 rounded-2xl h-96 flex items-center justify-center border border-slate-200 dark:border-slate-800">
        <div className="text-center text-slate-400 dark:text-slate-600">
          <span className="text-4xl block mb-2">📈</span>
          <p className="font-medium">Sales Chart Visualization Area</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, change, positive }: { title: string, value: string, change: string, positive: boolean }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-transform hover:-translate-y-1">
      <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</h3>
      <div className="flex items-end justify-between">
        <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{value}</span>
        <span className={`text-sm font-bold ${positive ? 'text-emerald-500' : 'text-red-500'}`}>
          {change}
        </span>
      </div>
    </div>
  );
}
