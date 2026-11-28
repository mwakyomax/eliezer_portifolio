import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { AdminUser } from '../types';
import { verifyAdminToken } from '../services/api';

interface AuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string, adminUser: AdminUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem('admin_token');
    } catch {
      return null;
    }
  });
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(token));

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('admin_token');
    } catch {
      // ignore
    }
    setToken(null);
    setAdmin(null);
  }, []);

  const login = useCallback((newToken: string, adminUser: AdminUser) => {
    try {
      localStorage.setItem('admin_token', newToken);
    } catch {
      // ignore
    }
    setToken(newToken);
    setAdmin(adminUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const storedToken = (() => {
      try {
        return localStorage.getItem('admin_token');
      } catch {
        return null;
      }
    })();

    if (!storedToken) {
      setLoading(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const res = await verifyAdminToken();
        if (!active) return;
        if (res.data.success && res.data.admin) {
          setAdmin(res.data.admin);
          setToken(storedToken);
        } else {
          logout();
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkAuth();
    return () => {
      active = false;
    };
  }, [logout]);

  const value = useMemo<AuthContextType>(
    () => ({
      admin,
      token,
      isAuthenticated: Boolean(token && admin),
      loading,
      login,
      logout,
    }),
    [admin, token, loading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
