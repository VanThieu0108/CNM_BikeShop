import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { initializeCsrfCookie } from '../lib/axios.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data);
      return response.data.data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refreshUser(); }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    await initializeCsrfCookie();
    const response = await api.post('/auth/login', credentials);
    setUser(response.data.data);
    return response.data.data;
  }, []);

  const register = useCallback(async (details) => {
    await initializeCsrfCookie();
    const response = await api.post('/auth/register', details);
    setUser(response.data.data);
    return response.data.data;
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (details) => {
    await initializeCsrfCookie();
    const response = await api.patch('/auth/me', details);
    setUser(response.data.data);
    return response.data;
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser, updateProfile }),
    [user, loading, login, register, logout, refreshUser, updateProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
