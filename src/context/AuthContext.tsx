import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authApi } from '../api/auth';
import { setAccessToken } from '../api/client';
import axios from 'axios';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isAuditor: boolean;
  isTechnician: boolean;
  canOperateStock: boolean;
  canViewAudits: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const initAuth = async () => {
    const refreshToken = sessionStorage.getItem('refresh_token');
    if (!refreshToken) {
      setIsLoading(false);
      return;
    }

    try {
      const baseURL = (import.meta as any).env.VITE_RESOLVED_API_BASE_URL || 'http://127.0.0.1:8000';
      const refreshRes = await axios.post(`${baseURL}/api/auth/refresh/`, {
        refresh: refreshToken,
      });

      const newAccess = refreshRes.data.access;
      setAccessToken(newAccess);
      if (refreshRes.data.refresh) {
        sessionStorage.setItem('refresh_token', refreshRes.data.refresh);
      }

      const userData = await authApi.getMe();
      setUser(userData);
    } catch {
      sessionStorage.removeItem('refresh_token');
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initAuth();

    const handleExpired = () => {
      setUser(null);
    };

    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const login = async (credentials: { username: string; password: string }) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  };

  const role = user?.role;
  const isAdmin = role === 'ADMIN';
  const isAuditor = role === 'AUDITOR';
  const isTechnician = role === 'TECHNICIAN';

  const canOperateStock = isAdmin || isTechnician;
  const canViewAudits = isAdmin || isAuditor;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAdmin,
        isAuditor,
        isTechnician,
        canOperateStock,
        canViewAudits,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
