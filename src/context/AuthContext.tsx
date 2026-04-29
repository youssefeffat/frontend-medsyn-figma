import React, { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../lib/api';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  userEmail: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    try { return localStorage.getItem('access_token'); } catch { return null; }
  });
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    try { return localStorage.getItem('user_email'); } catch { return null; }
  });

  useEffect(() => {
    try {
      if (accessToken) localStorage.setItem('access_token', accessToken);
      else localStorage.removeItem('access_token');
    } catch {}
  }, [accessToken]);

  useEffect(() => {
    try {
      if (userEmail) localStorage.setItem('user_email', userEmail);
      else localStorage.removeItem('user_email');
    } catch {}
  }, [userEmail]);

  const login = async (email: string, password: string) => {
    const data = await api.login(email, password);
    setAccessToken(data.access_token || null);
    setUserEmail(data.email || email);
  };

  const logout = () => {
    api.logout();
    setAccessToken(null);
    setUserEmail(null);
  };

  const value: AuthContextType = {
    isAuthenticated: !!accessToken,
    accessToken,
    userEmail,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
