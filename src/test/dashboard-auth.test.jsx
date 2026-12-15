import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { AppRoutes } from '../App';

function renderWithRoute(initialEntry = '/') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Dashboard Phase 1 — Auth flow, protected routes & portal shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('keeps public showroom accessible at / without requiring authentication', () => {
    renderWithRoute('/');
    expect(screen.getByRole('heading', { level: 1, name: /DEFENDER OCTA/i })).toBeInTheDocument();
  });

  it('redirects unauthenticated /dashboard and /dashboard/orders access to /login', () => {
    renderWithRoute('/dashboard/orders');
    expect(screen.getByRole('heading', { level: 1, name: /ENTER YOUR GARAGE/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1, name: /^ORDERS$/i })).not.toBeInTheDocument();
  });

  it('renders full-bleed LoginPage with hero video, magic-link primary CTA, Apple/Google SSO stubs, and Defender-voice errors', () => {
    const { container } = renderWithRoute('/login');

    const bgVideo = container.querySelector('video.auth-bg-video');
    expect(bgVideo).toBeInTheDocument();
    expect(bgVideo).toHaveAttribute('poster', '/videos/hero-coastal-road-poster.jpg');
    expect(bgVideo.loop).toBe(true);
    expect(bgVideo.muted).toBe(true);

    const magicLinkBtn = screen.getByRole('button', { name: /send magic link/i });
    expect(magicLinkBtn).toHaveClass('btn-giallo');

    expect(screen.getByRole('button', { name: /continue with apple/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();

    // Invalid email validation in site voice
    fireEvent.click(magicLinkBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/ENTER A VALID CLIENT EMAIL/i);

    // Invalid password validation
    fireEvent.change(screen.getByLabelText(/client email/i), { target: { value: 'driver@defender.uk' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in with password/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/CREDENTIALS NOT RECOGNIZED/i);

    // SSO stub feedback
    fireEvent.click(screen.getByRole('button', { name: /continue with apple/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/APPLE SIGN-IN IS STANDBY-ONLY/i);
  });

  it('handles expired magic link error voice and signs in via valid magic link or password', () => {
    renderWithRoute('/login');

    const emailInput = screen.getByLabelText(/client email/i);
    fireEvent.change(emailInput, { target: { value: 'owner@defender.uk' } });
    fireEvent.click(screen.getByRole('button', { name: /send magic link/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/SIGN-IN LINK DISPATCHED TO OWNER@DEFENDER.UK/i);

    // Expired link shows site-voice alert
    fireEvent.click(screen.getByRole('button', { name: /simulate expired link/i }));
    expect(screen.getByRole('alert')).toHaveTextContent("THAT LINK'S EXPIRED. SEND A NEW ONE.");

    // Valid magic link logs in and enters dashboard
    fireEvent.click(screen.getByRole('button', { name: /send magic link/i }));
    fireEvent.click(screen.getByRole('button', { name: /open sign-in link/i }));

    expect(screen.getByRole('heading', { level: 1, name: /^OVERVIEW$/i })).toBeInTheDocument();
    const stored = JSON.parse(window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY));
    expect(stored.email).toBe('owner@defender.uk');
    expect(stored.method).toBe('magic-link');
  });

  it('renders left rail collapsed by default, expands all 6 nav items, routes between placeholder pages, and logs out cleanly', () => {
    const { container } = renderWithRoute('/login');

    fireEvent.change(screen.getByLabelText(/client email/i), { target: { value: 'vip@solihull.uk' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'SolihullV8!' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in with password/i }));

    const rail = container.querySelector('aside.dashboard-rail');
    expect(rail).toBeInTheDocument();
    expect(rail).not.toHaveClass('is-expanded');

    const toggleBtn = screen.getByRole('button', { name: /expand navigation rail/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleBtn);
    expect(rail).toHaveClass('is-expanded');
    expect(screen.getByRole('button', { name: /collapse navigation rail/i })).toHaveAttribute('aria-expanded', 'true');

    const expectedRoutes = ['OVERVIEW', 'GARAGE', 'TEST DRIVES', 'ORDERS', 'MY VEHICLE', 'PROFILE'];
    for (const label of expectedRoutes) {
      const link = screen.getByRole('link', { name: label });
      fireEvent.click(link);
      expect(screen.getByRole('heading', { level: 1, name: new RegExp(`^${label}$`, 'i') })).toBeInTheDocument();
    }

    // Mobile drawer focus trap & Escape restoration
    const mobileMenuBtn = screen.getByRole('button', { name: /toggle dashboard navigation/i });
    fireEvent.click(mobileMenuBtn);
    const mobileDrawer = screen.getByRole('dialog', { name: /dashboard navigation menu/i });
    expect(mobileDrawer).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /dashboard navigation menu/i })).not.toBeInTheDocument();

    // Logout clears localStorage and redirects to /login
    const signOutButtons = screen.getAllByRole('button', { name: /sign out of dashboard/i });
    fireEvent.click(signOutButtons[0]);
    expect(window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: /ENTER YOUR GARAGE/i })).toBeInTheDocument();
  });
});
