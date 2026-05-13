import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import * as api from '../lib/api';

interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  userEmail: string | null;
  userFullName: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  demoLogin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session timeout in milliseconds (120 minutes = 7200000ms)
const SESSION_TIMEOUT = 120 * 60 * 1000;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    try { return localStorage.getItem('access_token'); } catch { return null; }
  });
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    try { return localStorage.getItem('user_email'); } catch { return null; }
  });
  const [userFullName, setUserFullName] = useState<string | null>(() => {
    try { return localStorage.getItem('user_fullname'); } catch { return null; }
  });

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Function to reset the inactivity timeout
  const resetTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Only set timeout if user is authenticated
    if (accessToken) {
      timeoutRef.current = setTimeout(() => {
        // Auto-logout on inactivity
        api.logout();
        setAccessToken(null);
        setUserEmail(null);
        setUserFullName(null);
      }, SESSION_TIMEOUT);
    }
  };

  // Set up activity listeners
  useEffect(() => {
    const handleActivity = () => {
      resetTimeout();
    };

    if (accessToken) {
      // Reset timeout on initial mount
      resetTimeout();

      // Add event listeners for user activity
      window.addEventListener('keydown', handleActivity);
      window.addEventListener('mousemove', handleActivity);
      window.addEventListener('mousedown', handleActivity);
      window.addEventListener('scroll', handleActivity);

      return () => {
        window.removeEventListener('keydown', handleActivity);
        window.removeEventListener('mousemove', handleActivity);
        window.removeEventListener('mousedown', handleActivity);
        window.removeEventListener('scroll', handleActivity);

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [accessToken]);

  // If we have a stored access token on mount / refresh, try to fetch the profile
  useEffect(() => {
    let cancelled = false;
    if (accessToken && !userFullName) {
      (async () => {
        try {
          const profile = await api.getProfile();
          if (cancelled) return;
          const full = profile && (
            profile.full_name ||
            profile.fullName ||
            (profile.first_name && profile.last_name ? `${profile.first_name} ${profile.last_name}` : null) ||
            (profile.prenom && profile.nom ? `${profile.prenom} ${profile.nom}` : null) ||
            profile.name ||
            null
          );
          if (full) setUserFullName(full);
          if (profile && profile.email) setUserEmail(profile.email);
        } catch (err) {
          console.error('Failed to fetch profile on mount', err);
        }
      })();
    }

    return () => { cancelled = true; };
  }, [accessToken, userFullName]);

  // persist user full name
  useEffect(() => {
    try {
      if (userFullName) localStorage.setItem('user_fullname', userFullName);
      else localStorage.removeItem('user_fullname');
    } catch {}
  }, [userFullName]);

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
    // try to fetch user profile to obtain full name
    try {
      const profile = await api.getProfile();
      const full = profile && (
        profile.full_name ||
        profile.fullName ||
        (profile.first_name && profile.last_name ? `${profile.first_name} ${profile.last_name}` : null) ||
        (profile.prenom && profile.nom ? `${profile.prenom} ${profile.nom}` : null) ||
        profile.name ||
        null
      );
      if (full) setUserFullName(full);
      if (profile && profile.email) setUserEmail(profile.email);
    } catch (err) {
      // non-fatal: profile may not be available immediately
      console.error('Failed to load user profile after login', err);
    }
  };

  const demoLogin = async () => {
    try { localStorage.setItem('demo_mode', '1'); } catch {}
    const data = {
      access_token: 'demo-token',
      refresh_token: 'demo-refresh',
      user_id: 'demo-1',
      email: 'demo@medsyn.local',
      full_name: 'Dr Demo (DEMO)',
    };
    setAccessToken(data.access_token);
    setUserEmail(data.email);
    setUserFullName(data.full_name);
    try {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      localStorage.setItem('user_email', data.email);
      localStorage.setItem('user_fullname', data.full_name);
    } catch {}
  };

  const logout = () => {
    api.logout();
    setAccessToken(null);
    setUserEmail(null);
    setUserFullName(null);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    try { localStorage.removeItem('demo_mode'); } catch {}
  };

  const value: AuthContextType = {
    isAuthenticated: !!accessToken,
    accessToken,
    userEmail,
    userFullName,
    login,
    demoLogin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
