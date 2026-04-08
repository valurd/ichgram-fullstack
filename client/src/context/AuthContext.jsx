import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const STORAGE_KEY = 'ichgram-auth';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setToken(parsed.token || '');
        setUser(parsed.user || null);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (token && user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [token, user]);

  useEffect(() => {
    if (!token) return;
    refreshMe().catch(() => {
      logout();
    });
  }, [token]);

  const setSession = (payload) => {
    setToken(payload.token);
    setUser(payload.user);
  };

  const login = async (credentials) => {
    const data = await api.post('/api/auth/login', credentials);
    setSession(data);
    return data;
  };

  const register = async (payload) => {
    const data = await api.post('/api/auth/register', payload);
    setSession(data);
    return data;
  };

  const logout = () => {
    setToken('');
    setUser(null);
  };

  const refreshMe = async () => {
    if (!token) return null;
    const data = await api.get('/api/auth/me', { token });
    setUser(data.user);
    return data.user;
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshMe,
      updateUser,
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
