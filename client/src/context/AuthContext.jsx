import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { clearStoredToken, getStoredToken, setUnauthorizedHandler, storeToken } from '../services/api.js';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

const SIGNED_OUT = { status: 'anonymous', user: null };

export function AuthProvider({ children }) {
  // A saved token starts as "loading" until the server confirms it. Without a token the visitor is signed out at once.
  const [session, setSession] = useState(() =>
    getStoredToken() ? { status: 'loading', user: null } : SIGNED_OUT
  );

  const signOut = useCallback(() => {
    clearStoredToken();
    setSession(SIGNED_OUT);
  }, []);

  // When any request comes back "401 session ended", the app signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(signOut);
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  // Check a saved token once when the app opens.
  useEffect(() => {
    if (!getStoredToken()) return undefined;
    let active = true;
    authService
      .fetchCurrentUser()
      .then((user) => {
        if (active) setSession({ status: 'authenticated', user });
      })
      .catch(() => {
        if (active) signOut();
      });
    return () => {
      active = false;
    };
  }, [signOut]);

  const login = useCallback(async (credentials) => {
    const { token, user } = await authService.login(credentials);
    storeToken(token);
    setSession({ status: 'authenticated', user });
    return user;
  }, []);

  const register = useCallback(async (details) => {
    const { token, user } = await authService.register(details);
    storeToken(token);
    setSession({ status: 'authenticated', user });
    return user;
  }, []);

  const logout = useCallback(() => {
    // Read the token before it is cleared, so the server can revoke it. The browser forgets it either way.
    const token = getStoredToken();
    authService.logout(token).catch(() => {});
    signOut();
  }, [signOut]);

  const updateUser = useCallback((user) => {
    setSession((current) => ({ ...current, status: 'authenticated', user }));
  }, []);

  // After a password change or "sign out other devices", the server issues a new token for this device.
  const replaceSession = useCallback(({ token, user }) => {
    storeToken(token);
    setSession({ status: 'authenticated', user });
  }, []);

  const value = useMemo(
    () => ({ status: session.status, user: session.user, login, register, logout, updateUser, replaceSession, signOut }),
    [session, login, register, logout, updateUser, replaceSession, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
