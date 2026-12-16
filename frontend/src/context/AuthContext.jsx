import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('dermalens_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dermalens_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('dermalens_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('dermalens_token', nextToken);
    localStorage.setItem('dermalens_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('dermalens_token');
    localStorage.removeItem('dermalens_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('dermalens_token')) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await axiosClient.get('/auth/profile');
      localStorage.setItem('dermalens_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!localStorage.getItem('dermalens_token')) return;
    let active = true;
    axiosClient
      .get('/auth/profile')
      .then(({ data }) => {
        if (!active) return;
        localStorage.setItem('dermalens_user', JSON.stringify(data.user));
        setUser(data.user);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('dermalens_token');
        localStorage.removeItem('dermalens_user');
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const { data } = await axiosClient.post('/auth/login', credentials);
    saveSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    saveSession(data.token, data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
