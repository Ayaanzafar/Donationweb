import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api';
import type { User, UserRole } from '../types';

interface AuthResponse {
  token: string;
  user: User;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (input: {
    email: string;
    password: string;
    role: UserRole;
    name: string;
    organization?: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);

  const persist = (nextUser: User | null, nextToken: string | null) => {
    if (nextUser) {
      localStorage.setItem('user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('user');
    }
    if (nextToken) {
      localStorage.setItem('token', nextToken);
    } else {
      localStorage.removeItem('token');
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
      setUser(data.user);
      setToken(data.token);
      persist(data.user, data.token);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (input: {
    email: string;
    password: string;
    role: UserRole;
    name: string;
    organization?: string;
  }) => {
    setLoading(true);
    try {
      const { data } = await api.post<AuthResponse>('/auth/signup', input);
      setUser(data.user);
      setToken(data.token);
      persist(data.user, data.token);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    persist(null, null);
  };

  useEffect(() => {
    const hydrate = async () => {
      if (!token) return;
      try {
        const { data } = await api.get<User>('/auth/me');
        setUser(data);
        persist(data, token);
      } catch (error) {
        logout();
      }
    };
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value: AuthContextValue = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};

