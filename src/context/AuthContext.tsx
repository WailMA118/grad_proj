import type { ReactNode } from 'react';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, Role, AuthState } from '../types';
import { api } from '../services/api/client';

interface AuthContextType extends AuthState {
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User | null>;
  logout: () => void;
  hasRole: (roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const checkAuth = useCallback(async () => {
    try {
      const stored = localStorage.getItem('mogvisit_user') ?? sessionStorage.getItem('mogvisit_user');
      if (stored) {
        const user = JSON.parse(stored) as User;
        setState({ user, isAuthenticated: true, isLoading: false });
      } else {
        const response = await api.auth.me();
        if (response.success && response.data) {
          setState({ user: response.data, isAuthenticated: true, isLoading: false });
        } else {
          setState({ user: null, isAuthenticated: false, isLoading: false });
        }
      }
    } catch {
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string, rememberMe = false): Promise<User | null> => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const response = await api.auth.login({ email, password, rememberMe });
      if (response.success && response.data) {
        const user = response.data;
        if (rememberMe) {
          localStorage.setItem('mogvisit_user', JSON.stringify(user));
        } else {
          sessionStorage.setItem('mogvisit_user', JSON.stringify(user));
        }
        setState({ user, isAuthenticated: true, isLoading: false });
        return user;
      }
      setState(prev => ({ ...prev, isLoading: false }));
      return null;
    } catch {
      setState(prev => ({ ...prev, isLoading: false }));
      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem('mogvisit_user');
    sessionStorage.removeItem('mogvisit_user');
    setState({ user: null, isAuthenticated: false, isLoading: false });
  };

  const hasRole = (roles: Role[]) => {
    if (!state.user) return false;
    return roles.includes(state.user.role);
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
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