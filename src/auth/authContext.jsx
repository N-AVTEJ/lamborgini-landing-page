import React, { useState, useCallback } from 'react';
import {
  AuthContext,
  EMAIL_PATTERN,
  readStoredSession,
  persistSession,
  removeStoredSession,
  buildMockSession
} from './authStore';

/* TEMPORARY MOCK AUTH PROVIDER — Dashboard Phase 1 only (see src/auth/authStore.js) */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());

  const loginWithPassword = useCallback((email, password) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return { ok: false, error: 'ENTER A VALID CLIENT EMAIL TO CONTINUE.' };
    }
    if (!password) {
      return { ok: false, error: 'ENTER YOUR PASSWORD, OR REQUEST A MAGIC LINK BELOW.' };
    }
    if (
      password.length < 8 ||
      password.toLowerCase() === 'wrongpass' ||
      password.toLowerCase() === 'invalid'
    ) {
      return {
        ok: false,
        error: 'CREDENTIALS NOT RECOGNIZED. VERIFY YOUR PASSWORD OR SEND A MAGIC LINK.'
      };
    }

    const nextSession = buildMockSession(normalizedEmail, 'password');
    persistSession(nextSession);
    setSession(nextSession);
    return { ok: true, session: nextSession };
  }, []);

  const requestMagicLink = useCallback((email) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return { ok: false, error: 'ENTER A VALID CLIENT EMAIL TO RECEIVE A SIGN-IN LINK.' };
    }
    return {
      ok: true,
      email: normalizedEmail,
      mockToken: `mock-valid-${Date.now()}`
    };
  }, []);

  const verifyMagicLink = useCallback((email, token) => {
    if (!token || token === 'expired' || String(token).startsWith('expired')) {
      return { ok: false, error: "THAT LINK'S EXPIRED. SEND A NEW ONE." };
    }
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return { ok: false, error: 'ENTER A VALID CLIENT EMAIL TO COMPLETE SIGN-IN.' };
    }
    const nextSession = buildMockSession(normalizedEmail, 'magic-link');
    persistSession(nextSession);
    setSession(nextSession);
    return { ok: true, session: nextSession };
  }, []);

  const logout = useCallback(() => {
    removeStoredSession();
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session?.token),
        loginWithPassword,
        requestMagicLink,
        verifyMagicLink,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
