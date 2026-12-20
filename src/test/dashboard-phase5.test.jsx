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

  it('Per-Model Color Configurator: all 5 models use distinct body masks, announce a11y changes, and preserve Works Trophy in Garage', () => {
    seedAuthenticatedSession();
    const { container } = renderRoute('/dashboard/book');

    // Verify every single one of the 5 models enters masked body-panel repainting with its own unique mask
    const expectedModels = [
      { id: 'defender-octa', base: '/images/studio-defender-octa-base.jpg', mask: 'url(/images/studio-defender-octa-mask.png)' },
      { id: 'defender-110', base: '/images/studio-defender-110-base.jpg', mask: 'url(/images/studio-defender-110-mask.png)' },
      { id: 'defender-90', base: '/images/defender-90-studio.jpg', mask: 'url(/images/defender-body-mask.png)' },
      { id: 'defender-130', base: '/images/studio-defender-130-base.jpg', mask: 'url(/images/studio-defender-130-mask.png)' },
      { id: 'defender-trophy', base: '/images/studio-defender-trophy-base.jpg', mask: 'url(/images/studio-defender-trophy-mask.png)' }
    ];

    const seenMasks = new Set();
    for (const model of expectedModels) {
      fireEvent.click(screen.getByTestId(`book-model-${model.id}`));
      fireEvent.click(screen.getByRole('button', { name: /configure exterior & interior/i }));

      // Switch to Fuji White and confirm per-model masked body repainting
      fireEvent.click(screen.getByTestId('book-swatch-fuji-white'));
      const renderRoot = container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-render');
      expect(renderRoot).toHaveAttribute('data-model-id', model.id);
      expect(renderRoot).toHaveAttribute('data-render-mode', 'masked');

      const photo = container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-photo');
      expect(photo).toHaveAttribute('src', model.base);

      const tint = container.querySelector('[data-testid="booking-exterior-stage"] .build-studio-body-tint');
      expect(tint).toBeInTheDocument();
      expect(tint).toHaveStyle({ maskImage: model.mask });
      seenMasks.add(tint.style.maskImage.replace(/["']/g, ''));

      if (model.id !== 'defender-trophy') {
        fireEvent.click(screen.getByRole('button', { name: /back to models/i }));
      }
    }
    expect(seenMasks.size).toBe(5);

    // Verify /frontend-a11y group semantics, aria-describedby linkage, active paint spec readout, and polite live announcements
    const paintworkGroup = screen.getByRole('group', { name: /SVO EXTERIOR PAINTWORK/i });
    expect(paintworkGroup).toHaveAttribute('aria-describedby', 'booking-active-paint-spec');
    expect(screen.getByRole('group', { name: /TRIM & EQUIPMENT PACKAGE/i })).toBeInTheDocument();

    // Custom hex readout dedupes hex cleanly and shows SVO bespoke spec
    fireEvent.change(screen.getByLabelText(/custom bespoke paint color/i), { target: { value: '#1a2b3c' } });
    expect(screen.getByTestId('booking-active-paint-spec')).toHaveTextContent(
      /SV BESPOKE CUSTOM · SPECIAL VEHICLE OPERATIONS BESPOKE SPEC · #1A2B3C/i
    );

    fireEvent.click(screen.getByTestId('book-swatch-eastnor-yellow'));
    expect(screen.getByTestId('booking-active-paint-spec')).toHaveTextContent(
      /EASTNOR YELLOW · WORKS TROPHY HERITAGE SPEC · #E0A419/i
    );
    const liveStatus = screen.getByTestId('booking-color-live-status');
    expect(liveStatus).toHaveAttribute('aria-live', 'polite');
    expect(liveStatus).toHaveTextContent(/DEFENDER WORKS TROPHY EXTERIOR FINISH SET TO EASTNOR YELLOW \(#E0A419\)/i);

    // Verify luminance-consistent blend helper (including custom dark/light hexes)
    expect(getDefenderModelMedia('unknown-id').id).toBe('defender-octa');
    expect(computePaintBlendLayers('#141619', 'custom')).toMatchObject({ bodyOpacity: 0.25, depthMode: 'multiply', depthOpacity: 0.85 });
    expect(computePaintBlendLayers('#eef0f2', 'custom')).toMatchObject({ bodyOpacity: 0.28, depthMode: 'screen', depthOpacity: 0.44 });
    expect(computePaintBlendLayers('#9e5633', 'petra-copper').depthMode).toBe('soft-light');

    // Complete Works Trophy commission -> verify in Garage (5 distinct model images + Works Trophy mask)
    fireEvent.click(screen.getByRole('button', { name: /review commission summary/i }));
    const step3Photo = container.querySelector('[data-testid="booking-step-review"] .build-studio-photo');
    expect(step3Photo).toHaveAttribute('src', '/images/studio-defender-trophy-base.jpg');

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    fireEvent.click(screen.getByRole('button', { name: /complete mock reservation/i }));
    fireEvent.click(screen.getByRole('link', { name: /view in garage/i }));

    const garagePhotoSrcs = Array.from(container.querySelectorAll('.build-studio-photo')).map((img) =>
      img.getAttribute('src')
    );
    expect(garagePhotoSrcs[0]).toBe('/images/studio-defender-trophy-base.jpg');
    expect(new Set(garagePhotoSrcs).size).toBe(5);
    const firstGarageMask = container.querySelector('.build-studio-body-tint');
    expect(firstGarageMask).toHaveStyle({ maskImage: 'url(/images/studio-defender-trophy-mask.png)' });
  });
});
