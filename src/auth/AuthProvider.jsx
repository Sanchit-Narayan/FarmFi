import React, { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import { AuthContext } from './authContext';

/*
 * Keeps track of who is logged in. On load it asks the backend
 * (/api/auth/me) whether the session cookie belongs to a user.
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = (data) => {
    setUser(data?.user ?? null);
    setProfile(data?.profile ?? null);
    return data?.user ?? null;
  };

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      return applySession(data);
    } catch {
      return applySession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    return applySession(data);
  }, []);

  const register = useCallback(async (fields) => {
    const { data } = await api.post('/auth/register', fields);
    return applySession(data);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      applySession(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, login, register, logout, refresh }),
    [user, profile, loading, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
