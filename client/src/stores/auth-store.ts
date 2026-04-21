import { create } from 'zustand';
import { api, getErrorMessage } from '@/lib/api';
import type { User, AuthResponse } from '@/types/user';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (username: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post<{ data: AuthResponse }>('/auth/login', {
        username,
        password,
      });

      const { accessToken, refreshToken, user } = response.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error),
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');

    // Fire-and-forget server logout
    api.post('/auth/logout').catch(() => {});

    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  refreshProfile: async () => {
    try {
      const response = await api.get('/auth/me');
      set({ user: response.data.data, isAuthenticated: true });
    } catch (error) {
      // Token invalid — clear state
      get().logout();
    }
  },

  clearError: () => set({ error: null }),

  setUser: (user: User) => set({ user, isAuthenticated: true }),
}));
