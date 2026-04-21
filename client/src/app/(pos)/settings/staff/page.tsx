'use client';
import React, { useState, useEffect } from 'react';
import { api, getErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/Button';

export default function StaffSettingsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    role: 'cashier',
    password: '',
    pin: ''
  });

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/users');
      if (res.data.success) setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const openNewUser = () => {
    setEditingUserId(null);
    setFormData({ username: '', full_name: '', role: 'cashier', password: '', pin: '' });
    setIsModalOpen(true);
  };

  const openEditUser = (user: any) => {
    setEditingUserId(user.id);
    setFormData({ 
      username: user.username, 
      full_name: user.full_name, 
      role: user.role, 
      password: '', 
      pin: '' 
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const payload: any = {
        full_name: formData.full_name,
        role: formData.role,
      };
      
      // Optionally attach passwords/pins
      if (formData.password) payload.password = formData.password;
      if (formData.pin) payload.pin = formData.pin;

      if (editingUserId) {
         const res = await api.put(`/users/${editingUserId}`, payload);
         if (res.data.success) {
           setIsModalOpen(false);
           loadUsers();
         }
      } else {
         payload.username = formData.username; // only required on create
         const res = await api.post(`/users`, payload);
         if (res.data.success) {
           setIsModalOpen(false);
           loadUsers();
         }
      }
    } catch (err) {
      alert("Failed to save: " + getErrorMessage(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleStatus = async (id: string, is_active: boolean) => {
    if (!window.confirm(`Are you sure you want to ${is_active ? 'deactivate' : 'activate'} this user?`)) return;
    try {
      await api.patch(`/users/${id}/status`, { is_active: !is_active });
      loadUsers();
    } catch (err) { alert("Failed to toggle status"); }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 p-4 md:p-8 overflow-y-auto">
      <div className="flex justify-between items-end mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Staff Management</h1>
           <p className="text-slate-500 mt-1">Configure physical PINs, Passwords, and Access Roles.</p>
        </div>
        <Button variant="primary" onClick={openNewUser}>+ Add Staff Member</Button>
      </div>

      <div className="glass-panel border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm bg-white dark:bg-slate-900">
        <table className="w-full text-left">
          <thead className="bg-slate-100 dark:bg-slate-900/50">
            <tr className="text-slate-500 font-medium text-sm">
              <th className="p-4 pl-6">Full Name</th>
              <th className="p-4">UserID</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right pr-6">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {users.map(user => (
               <tr key={user.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/30">
                 <td className="p-4 pl-6 font-bold text-slate-900 dark:text-white">{user.full_name}</td>
                 <td className="p-4 text-slate-500 font-mono text-xs">{user.username}</td>
                 <td className="p-4">
                    <span className="uppercase tracking-wider text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {user.role}
                    </span>
                 </td>
                 <td className="p-4">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                 </td>
                 <td className="p-4 pr-6 text-right space-x-4">
                    <button onClick={() => openEditUser(user)} className="text-brand-600 font-medium text-sm hover:underline">Edit</button>
                    <button onClick={() => handleToggleStatus(user.id, user.is_active)} className={`${user.is_active ? 'text-red-500' : 'text-emerald-500'} font-medium text-sm`}>
                      {user.is_active ? 'Suspend' : 'Activate'}
                    </button>
                 </td>
               </tr>
            ))}
            {users.length === 0 && !isLoading && (
              <tr><td colSpan={5} className="p-10 text-center text-slate-500">No staff found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Slide Modal */}
      {isModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-end p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            
            <div className="bg-white dark:bg-slate-950 w-full max-w-sm h-full max-h-[100vh] rounded-2xl md:rounded-l-3xl shadow-2xl relative z-10 flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-300">
               <header className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                 <h2 className="text-xl font-bold">{editingUserId ? 'Edit Staff' : 'Add Staff'}</h2>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-500">✕</button>
               </header>
               
               <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                  {!editingUserId && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">User ID</label>
                      <input required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500" placeholder="e.g. john" />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                    <input required value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500" />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">System Role</label>
                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500">
                      <option value="cashier">Cashier (POS Only)</option>
                      <option value="manager">Manager (Refunds & Voids)</option>
                      <option value="admin">System Admin (Full Access)</option>
                    </select>
                  </div>

                  <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                     <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">POS PIN (Physical Touchpad)</label>
                     <p className="text-xs text-slate-500 mb-2">Required for rapid terminal switching.</p>
                     <input type="password" maxLength={4} pattern="\d{4}" value={formData.pin} onChange={e => setFormData({...formData, pin: e.target.value})} className="w-full px-4 py-3 text-center tracking-[1em] text-xl font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500" placeholder="••••" />
                  </div>

                  <div>
                     <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Fallback Password</label>
                     <p className="text-xs text-slate-500 mb-2">Leave blank if unchanged.</p>
                     <input type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500" placeholder="••••••••" />
                  </div>

               </form>
               
               <footer className="p-6 border-t border-slate-200 dark:border-slate-800">
                  <Button variant="primary" size="lg" className="w-full" onClick={handleSubmit} isLoading={isProcessing}>
                    {editingUserId ? 'Save Changes' : 'Create Staff Member'}
                  </Button>
               </footer>
            </div>
         </div>
      )}

    </div>
  );
}
