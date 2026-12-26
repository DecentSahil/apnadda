import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { email: string; password: string; fullName: string; phone?: string; role?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('apnadda_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const savedToken = localStorage.getItem('apnadda_token');
    if (!savedToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const u = await api.auth.me();
      setUser(u);
    } catch {
      localStorage.removeItem('apnadda_token');
      localStorage.removeItem('apnadda_refresh_token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('apnadda:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('apnadda:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.auth.login({ email, password });
    localStorage.setItem('apnadda_token', res.token);
    if (res.refreshToken) {
      localStorage.setItem('apnadda_refresh_token', res.refreshToken);
    }
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (data: { email: string; password: string; fullName: string; phone?: string; role?: string }) => {
    const res = await api.auth.register(data);
    localStorage.setItem('apnadda_token', res.token);
    if (res.refreshToken) {
      localStorage.setItem('apnadda_refresh_token', res.refreshToken);
    }
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    const refreshToken = localStorage.getItem('apnadda_refresh_token');
    if (refreshToken) {
      api.auth.logout(refreshToken).catch(() => {});
    }
    localStorage.removeItem('apnadda_token');
    localStorage.removeItem('apnadda_refresh_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
