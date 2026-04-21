'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';

interface UseAuthOptions {
  redirectTo?: string;
  requiredRoles?: string[];
}

/**
 * Hook for auth state management and route protection
 */
export function useAuth(options: UseAuthOptions = {}) {
  const { redirectTo = '/login', requiredRoles } = options;
  const router = useRouter();
  const { user, isAuthenticated, isLoading, error, login, logout, refreshProfile, clearError } = useAuthStore();

  // On mount, check if we have stored tokens and refresh profile
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && !isAuthenticated) {
      refreshProfile();
    }
  }, [isAuthenticated, refreshProfile]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated && redirectTo) {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        router.push(redirectTo);
      }
    }
  }, [isAuthenticated, isLoading, redirectTo, router]);

  // Redirect if role is insufficient
  useEffect(() => {
    if (user && requiredRoles && !requiredRoles.includes(user.role)) {
      router.push('/pos'); // Redirect to POS if role insufficient
    }
  }, [user, requiredRoles, router]);

  const hasRole = (...roles: string[]) => {
    return user ? roles.includes(user.role) : false;
  };

  const isOwner = user?.role === 'owner';
  const isManager = user?.role === 'manager';
  const isCashier = user?.role === 'cashier';
  const canManageInventory = isOwner || isManager;
  const canProcessRefunds = isOwner || isManager;
  const canManageStaff = isOwner;
  const canAccessSettings = isOwner;

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    clearError,
    hasRole,
    isOwner,
    isManager,
    isCashier,
    canManageInventory,
    canProcessRefunds,
    canManageStaff,
    canAccessSettings,
  };
}
