import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '../lib/api';

export interface UserProfile {
  _id: string;
  id: string;
  name: string;
  email: string;
  role: 'student' | 'warden' | 'staff' | 'admin';
  erpId?: string;
  roomNumber?: string;
  hostelBlock?: string;
  specialization?: string | null;
  phone?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: Record<string, string>) => Promise<UserProfile>;
  demoLogin: (role: 'student' | 'warden' | 'staff') => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('hostelos_token'));
  const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem('hostelos_token')));

  useEffect(() => {
    const savedToken = localStorage.getItem('hostelos_token');
    if (!savedToken) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        localStorage.removeItem('hostelos_token');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const persistSession = (newToken: string, newUser: UserProfile) => {
    localStorage.setItem('hostelos_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data.user as UserProfile;
  };

  const register = async (payload: Record<string, string>) => {
    const res = await api.post('/auth/register', payload);
    persistSession(res.data.token, res.data.user);
    return res.data.user as UserProfile;
  };

  const demoLogin = async (role: 'student' | 'warden' | 'staff') => {
    const res = await api.post('/auth/demo-login', { role });
    persistSession(res.data.token, res.data.user);
    return res.data.user as UserProfile;
  };

  const logout = () => {
    localStorage.removeItem('hostelos_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
