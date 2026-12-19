// Holds the logged-in owner AND their store for the whole app.
// const { user, store, login, logout } = useAuth();
// store === null means the owner still needs to finish onboarding.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth.api';
import { SESSION_EXPIRED_EVENT } from '../api/client';
import { getToken, setToken, clearToken } from '../utils/storage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check a saved token
  const [notice, setNotice] = useState(''); // e.g. "Your session has expired"

  // On first load, if a token is saved, fetch the current user + store
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((data) => {
        setUser(data.user);
        setStore(data.store);
      })
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  // The API client fires this when the server rejects our token
  useEffect(() => {
    const onExpired = (e) => {
      setUser(null);
      setStore(null);
      setNotice(e.detail || 'Your session has expired. Please log in again.');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const handleAuth = (data) => {
    setToken(data.token);
    setUser(data.user);
    setStore(data.store || null);
    setNotice('');
    return data;
  };

  const login = useCallback(async (credentials) => handleAuth(await authApi.login(credentials)), []);
  const register = useCallback(async (details) => handleAuth(await authApi.register(details)), []);

  const logout = useCallback(() => {
    authApi.logout().catch(() => {}); // tell the server; the token is removed either way
    clearToken();
    setUser(null);
    setStore(null);
  }, []);

  // After a password change the server issues a new token for this device
  const replaceToken = useCallback((token) => setToken(token), []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      store,
      setStore,
      loading,
      notice,
      clearNotice: () => setNotice(''),
      isAuthenticated: Boolean(user),
      hasStore: Boolean(store),
      login,
      register,
      logout,
      replaceToken,
    }),
    [user, store, loading, notice, login, register, logout, replaceToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
