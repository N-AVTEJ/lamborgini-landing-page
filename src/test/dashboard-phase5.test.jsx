import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { DEMO_CREDENTIALS, MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { clearPersistedCommissions } from '../mocks/dashboardData';
import { computePaintBlendLayers, getDefenderModelMedia } from '../utils/defenderModelMedia';
import { AppRoutes } from '../App';

function renderRoute(initialEntry = '/') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

function seedAuthenticatedSession() {
  const now = Date.now();
  window.localStorage.setItem(
    MOCK_SESSION_STORAGE_KEY,
    JSON.stringify({
      token: `mock_session_password_${now}`,
      email: DEMO_CREDENTIALS.email,
      name: 'DEMO',
      method: 'password',
      issuedAt: now,
      expiresAt: now + 86400000
    })
  );
}

describe('Dashboard Phase 5 — Portal Entry, Interior Gallery, Booking Flow & Invoice', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearPersistedCommissions();
    vi.restoreAllMocks();
  });

  it('Task A: showroom Navbar links unauthenticated users to /login and authenticated users directly to /dashboard/overview', () => {
    const unauth = renderRoute('/');
    const signInLink = screen.getByRole('link', { name: /sign in to client portal/i });
    expect(signInLink).toHaveAttribute('href', '/login');
    fireEvent.click(signInLink);
    expect(screen.getByRole('heading', { level: 1, name: /ENTER YOUR GARAGE/i })).toBeInTheDocument();
    unauth.unmount();

    seedAuthenticatedSession();
    renderRoute('/');
    const portalLink = screen.getByRole('link', { name: /open client portal/i });
    expect(portalLink).toHaveAttribute('href', '/dashboard/overview');
    fireEvent.click(portalLink);
    expect(screen.getByRole('heading', { level: 1, name: /^OVERVIEW$/i })).toBeInTheDocument();
  });

  it('Task A: LoginPage displays DEMO ACCESS credentials, fills inputs on click, and signs in', () => {
    renderRoute('/login');
    const demoPanel = screen.getByTestId('demo-access-panel');
    expect(demoPanel).toHaveTextContent(/DEMO@DEFENDER\.COM/i);
    expect(demoPanel).toHaveTextContent(/DEMO1234/i);

    fireEvent.click(screen.getByRole('button', { name: /fill demo credentials/i }));
    expect(screen.getByLabelText(/client email/i)).toHaveValue(DEMO_CREDENTIALS.email);
    expect(screen.getByLabelText(/password/i)).toHaveValue(DEMO_CREDENTIALS.pass);

    fireEvent.click(screen.getByRole('button', { name: /sign in with password/i }));
    expect(screen.getByRole('heading', { level: 1, name: /^OVERVIEW$/i })).toBeInTheDocument();
  });

  it('Tasks B/C/D/E: completes full booking flow, cycles 3-angle interior gallery, renders printable invoice, and persists to Garage & Orders', () => {
    seedAuthenticatedSession();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    renderRoute('/dashboard/book');
    expect(screen.getByRole('heading', { level: 1, name: /COMMISSION A DEFENDER/i })).toBeInTheDocument();

    // Step 1: Select Defender 110 V8
    fireEvent.click(screen.getByTestId('book-model-defender-110'));
    fireEvent.click(screen.getByRole('button', { name: /configure exterior & interior/i }));

    // Step 2: Exterior Studio 2D render swatch swap + Interior 3-angle gallery
    expect(screen.getByTestId('booking-exterior-stage')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('book-swatch-tasman-blue'));
    expect(screen.getByTestId('booking-exterior-stage')).toHaveAttribute('data-selected-color', '#3f5866');

    fireEvent.click(screen.getByTestId('book-trim-svo-carbon'));

    // Switch to 3-angle Interior Gallery and step through angles
    fireEvent.click(screen.getByRole('button', { name: /interior gallery/i }));
    const gallery = screen.getByTestId('interior-gallery-viewer');
    expect(gallery).toHaveTextContent(/01 \/ 03/);
    fireEvent.click(screen.getByRole('button', { name: /next interior angle/i }));
    expect(gallery).toHaveTextContent(/02 \/ 03/);
    fireEvent.click(screen.getByRole('button', { name: /cabin entry/i }));
    expect(gallery).toHaveTextContent(/03 \/ 03/);

    fireEvent.click(screen.getByRole('button', { name: /review commission summary/i }));

    // Step 3: Review -> Confirm Booking
    expect(screen.getByTestId('booking-step-review')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    // Step 4: Mock Payment Stub -> Complete Reservation
    expect(screen.getByTestId('booking-step-payment')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /complete mock reservation/i }));

    // Step 5: Confirmation + Printable Invoice
    expect(screen.getByTestId('booking-step-confirmation')).toBeInTheDocument();
    const invoice = screen.getByTestId('booking-invoice');
    expect(invoice).toBeInTheDocument();
    expect(screen.getByTestId('invoice-transaction-id').textContent).toMatch(/^TXN-DEF-\d{4}-\d{4}$/);
    expect(screen.getByTestId('invoice-buyer-email')).toHaveTextContent(/DEMO@DEFENDER\.COM/i);
    expect(invoice).toHaveTextContent(/DEFENDER 110 V8/i);
    expect(invoice).toHaveTextContent(/TASMAN BLUE/i);
    expect(invoice).toHaveTextContent(/SVO CARBON CERAMIC PACK/i);

    fireEvent.click(screen.getByRole('button', { name: /download \/ print invoice/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // Persisted to Garage (5 builds total now: 1 new + 4 mock)
    fireEvent.click(screen.getByRole('link', { name: /view in garage/i }));
    expect(screen.getByRole('heading', { level: 1, name: /^GARAGE$/i })).toBeInTheDocument();
    expect(screen.getByText(/SAVED 0 DAYS AGO/i)).toBeInTheDocument();

    // Persisted to Orders with initial "enquiry sent" status
    fireEvent.click(screen.getByRole('link', { name: 'ORDERS' }));
    expect(screen.getByRole('heading', { level: 1, name: /^ORDERS$/i })).toBeInTheDocument();
    expect(screen.getByText(/ALLOCATION RECORDS: 5/i)).toBeInTheDocument();
    const firstOrderCard = document.querySelector('[data-order-status="enquiry sent"]');
    expect(firstOrderCard).toBeInTheDocument();
  });

  it('Per-Model Imagery: Works Trophy commission renders its own rally image in Step 2, Step 3, and post-commission Garage', () => {
    seedAuthenticatedSession();
    const { container } = renderRoute('/dashboard/book');

    // Select Defender Works Trophy (rally car)
    fireEvent.click(screen.getByTestId('book-model-defender-trophy'));
    fireEvent.click(screen.getByRole('button', { name: /configure exterior & interior/i }));

    // Step 2 must render Works Trophy rally image (NOT Defender 90!)
    const step2Photo = container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-photo');
    expect(step2Photo).toHaveAttribute('src', '/images/defender-rally-expedition.jpg');

    // Switching Works Trophy to Faroe Green must use ambient-wash (NEVER Defender 90 body mask!)
    fireEvent.click(screen.getByTestId('book-swatch-faroe-green'));
    const renderRoot = container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-render');
    expect(renderRoot).toHaveAttribute('data-model-id', 'defender-trophy');
    expect(renderRoot).toHaveAttribute('data-render-mode', 'ambient-wash');
    expect(container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-body-tint')).not.toBeInTheDocument();
    expect(container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-ambient-wash')).toBeInTheDocument();

    // Switch back to Eastnor Yellow signature spec and verify helper blend modes
    fireEvent.click(screen.getByTestId('book-swatch-eastnor-yellow'));
    expect(getDefenderModelMedia('unknown-id').id).toBe('defender-octa');
    expect(computePaintBlendLayers('#141619', 'santorini-black').depthMode).toBe('multiply');
    expect(computePaintBlendLayers('#eef0f2', 'fuji-white').depthMode).toBe('screen');
    expect(computePaintBlendLayers('#9e5633', 'petra-copper').depthMode).toBe('soft-light');

    // Complete commission
    fireEvent.click(screen.getByRole('button', { name: /review commission summary/i }));
    const step3Photo = container.querySelector('[data-testid="booking-step-review"] .build-studio-photo');
    expect(step3Photo).toHaveAttribute('src', '/images/defender-rally-expedition.jpg');

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    fireEvent.click(screen.getByRole('button', { name: /complete mock reservation/i }));
    fireEvent.click(screen.getByRole('link', { name: /view in garage/i }));

    // Garage now has 5 builds with 5 completely distinct model images
    const garagePhotoSrcs = Array.from(container.querySelectorAll('.build-studio-photo')).map((img) =>
      img.getAttribute('src')
    );
    expect(garagePhotoSrcs[0]).toBe('/images/defender-rally-expedition.jpg');
    expect(new Set(garagePhotoSrcs).size).toBe(5);
  });
});
