import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/lib/api';
import { storage } from '@/lib/storage';
import { connectSocket, disconnectSocket } from '@/lib/socket';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'buyer' | 'seller' | 'admin';
  status: string;
  avatar: string | null;
  country: string | null;
  city: string | null;
  bio: string | null;
  isPhoneVerified: boolean;
  isOnline?: boolean;
  lastSeen?: string | null;
  createdAt: string;
  kyc?: {
    status: string;
    rejectionReason: string | null;
    reviewedAt: string | null;
  } | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setAuth: (token: string, user: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const savedToken = await storage.getToken();
        const savedUser = await storage.getUser();
        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(savedUser);
          // Refresh profile from server
          try {
            const res = await authApi.getProfile();
            setUser(res.data);
            await storage.setUser(res.data);
            connectSocket();
          } catch {
            await storage.clear();
            setToken(null);
            setUser(null);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    const { token: newToken, user: newUser } = res.data;
    setToken(newToken);
    setUser(newUser);
    await storage.setToken(newToken);
    await storage.setUser(newUser);
    connectSocket();
  };

  const logout = async () => {
    disconnectSocket();
    setToken(null);
    setUser(null);
    await storage.clear();
  };

  const refreshProfile = async () => {
    try {
      const res = await authApi.getProfile();
      setUser(res.data);
      await storage.setUser(res.data);
    } catch {
      // ignore
    }
  };

  const setAuth = async (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    await storage.setToken(newToken);
    await storage.setUser(newUser);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, refreshProfile, setAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
