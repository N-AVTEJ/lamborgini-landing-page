import { createContext, useContext } from 'react';

/* ============================================================================
 * TEMPORARY MOCK AUTHENTICATION HELPERS (DASHBOARD PHASE 1 ONLY)
 * ----------------------------------------------------------------------------
 * Stores an unverified mock session payload in localStorage under
 * `defender_mock_session_v1` solely to gate client-side routes during UI build.
 * DO NOT SHIP TO PRODUCTION AS-IS: replace with real backend session auth
 * (HTTP-only cookies / OAuth / signed magic links) in the next backend phase.
 * ============================================================================ */

export const MOCK_SESSION_STORAGE_KEY = 'defender_mock_session_v1';
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* MOCK PORTFOLIO DEMO CREDENTIALS — displayed on /login for reviewer access only */
export const DEMO_CREDENTIALS = {
  email: 'demo@defender.com',
  pass: 'demo1234'
};

export const AuthContext = createContext(null);

export function readStoredSession() {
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

export function persistSession(session) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(MOCK_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota / private-mode write blocks
  }
}

export function removeStoredSession() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function buildMockSession(email, method) {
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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export function useOptionalAuth() {
  const ctx = useContext(AuthContext);
  return ctx || { isAuthenticated: false, session: null };
}
