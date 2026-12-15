import React, { createContext, useContext, useState, useCallback } from 'react';

/* ============================================================================
 * TEMPORARY MOCK AUTHENTICATION (DASHBOARD PHASE 1 ONLY)
 * ----------------------------------------------------------------------------
 * Stores an unverified mock session payload in localStorage under
 * `defender_mock_session_v1` solely to gate client-side routes during UI build.
 * DO NOT SHIP TO PRODUCTION AS-IS: replace with backend session cookies,
 * cryptographic token verification, and real OAuth/magic-link endpoints in the
 * backend integration phase.
 * ============================================================================ */

export const MOCK_SESSION_STORAGE_KEY = 'defender_mock_session_v1';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readStoredSession() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || typeof parsed.email !== 'string') {
      return null;
    }
    if (typeof parsed.expiresAt === 'number' && parsed.expiresAt <= Date.now()) {
      window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function persistSession(session) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(MOCK_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / private-mode write blocks
  }
}

function removeStoredSession() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

function buildMockSession(email, method) {
  const normalized = email.trim().toLowerCase();
  const handle = normalized.split('@')[0] || 'CLIENT';
  const now = Date.now();
  return {
    token: `mock_session_${method}_${now}`,
    email: normalized,
    name: handle.toUpperCase(),
    method,
    issuedAt: now,
    expiresAt: now + 24 * 60 * 60 * 1000
  };
}

const AuthContext = createContext(null);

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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
