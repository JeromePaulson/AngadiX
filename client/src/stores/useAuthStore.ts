import { create } from 'zustand';

interface User {
  id: string;
  username: string;
  full_name: string;
  role: 'admin' | 'manager' | 'cashier';
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  
  setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
  
  logout: () => set({ user: null, token: null, isAuthenticated: false })
}));

