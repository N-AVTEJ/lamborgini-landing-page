import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { AppRoutes } from '../App';

function seedSession() {
  window.localStorage.setItem(
    MOCK_SESSION_STORAGE_KEY,
    JSON.stringify({
      token: 'mock_session_qa',
      email: 'demo@defender.com',
      name: 'DEMO',
      method: 'password',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 3600_000
    })
  );
}

function renderRoute(initialEntry = '/') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Full-Site QA Regression Suite', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('redirects /dashboard/vehicle to My Vehicle and unknown /dashboard/* to Overview without looping', () => {
    seedSession();
    const r1 = renderRoute('/dashboard/vehicle');
    expect(screen.getByRole('heading', { level: 1, name: /^MY VEHICLE$/i })).toBeInTheDocument();
    r1.unmount();

    const r2 = renderRoute('/dashboard/non-existent-route');
    expect(screen.getByRole('heading', { level: 1, name: /^OVERVIEW$/i })).toBeInTheDocument();
    r2.unmount();
  });

  it('renders Overview cleanly when vehicleService is null (?novehicle=1) and links all 3 HUD chips to portal routes', () => {
    seedSession();
    renderRoute('/dashboard/overview?novehicle=1');

    const serviceChip = screen.getByTestId('hud-next-service');
    expect(serviceChip).toHaveTextContent(/NO VEHICLE REGISTERED/i);
    expect(serviceChip).toHaveAttribute('href', '/dashboard/my-vehicle');

    const testDriveChip = screen.getByTestId('hud-test-drive');
    expect(testDriveChip).toHaveAttribute('href', '/dashboard/test-drives');

    const buildChip = screen.getByTestId('hud-build-saved');
    expect(buildChip).toHaveAttribute('href', '/dashboard/garage');
  });

  it('opens accessible editorial story reader dialog from StoryGrid READ STORY and closes on Escape', () => {
    renderRoute('/');
    const readBtns = screen.getAllByRole('button', { name: /read story:/i });
    expect(readBtns.length).toBe(3);

    fireEvent.click(readBtns[2]);
    const dialog = screen.getByTestId('story-reader-dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/SOLIHULL CLASSIC WORKS/i);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('story-reader-dialog')).not.toBeInTheDocument();
  });

  it('routes Event Banner CTA to Test Drives (redirecting to /login when logged out) and toggles Footer legal disclosures', () => {
    renderRoute('/');
    const privacyBtn = screen.getByRole('button', { name: /^PRIVACY STATEMENT$/i });
    fireEvent.click(privacyBtn);
    expect(screen.getByTestId('footer-legal-disclosure')).toHaveTextContent(/PRIVACY STATEMENT/i);

    fireEvent.click(screen.getByRole('button', { name: /close legal notice/i }));
    expect(screen.queryByTestId('footer-legal-disclosure')).not.toBeInTheDocument();

    const eventCta = screen.getByRole('link', { name: /REQUEST EXPEDITION INVITATION/i });
    expect(eventCta).toHaveAttribute('href', '/dashboard/test-drives');
    fireEvent.click(eventCta);
    // Unauthenticated visitor is redirected to Login page
    expect(screen.getByRole('heading', { level: 1, name: /ENTER YOUR GARAGE/i })).toBeInTheDocument();
  });

  it('clears stale magic link controls on LoginPage when Fill Demo Credentials or SSO stub is clicked', () => {
    renderRoute('/login');
    fireEvent.change(screen.getByLabelText(/client email/i), { target: { value: 'demo@defender.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send magic link/i }));
    expect(screen.getByRole('button', { name: /open sign-in link/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    expect(screen.queryByRole('button', { name: /open sign-in link/i })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/GOOGLE SIGN-IN IS STANDBY-ONLY/i);
  });

  it('mounts static poster instead of video on LoginPage when prefers-reduced-motion: reduce is active', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    const { container } = renderRoute('/login');
    expect(container.querySelector('video.auth-bg-video')).not.toBeInTheDocument();
    expect(container.querySelector('img.auth-bg-video')).toHaveAttribute(
      'src',
      '/videos/hero-coastal-road-poster.jpg'
    );
  });
});
