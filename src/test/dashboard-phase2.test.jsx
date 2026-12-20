import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { AppRoutes } from '../App';

function seedAuthSession() {
  window.localStorage.setItem(
    MOCK_SESSION_STORAGE_KEY,
    JSON.stringify({
      token: 'mock_session_test',
      email: 'vip@defender.uk',
      name: 'VIP',
      method: 'password',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60_000
    })
  );
}

function renderDashboardRoute(initialEntry) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Dashboard Phase 2 — Overview + Garage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    seedAuthSession();
  });

  it('Overview renders full-bleed latest saved build with 3 HUD telemetry chips and no secondary stat grid', () => {
    const { container } = renderDashboardRoute('/dashboard/overview');

    expect(screen.getByRole('heading', { level: 1, name: /^OVERVIEW$/i })).toBeInTheDocument();
    expect(screen.getByTestId('overview-hero-stage')).toBeInTheDocument();
    expect(container.querySelector('.build-studio-photo')).toHaveAttribute('src', '/images/studio-defender-octa-petra.jpg');
    expect(screen.getByRole('heading', { level: 2, name: /DEFENDER OCTA/i })).toBeInTheDocument();

    expect(screen.getByTestId('hud-next-service')).toHaveTextContent('NEXT SERVICE: 18 DAYS');
    expect(screen.getByTestId('hud-test-drive')).toHaveTextContent('TEST DRIVE: 24 DEC · 10:30 GMT');
    expect(screen.getByTestId('hud-build-saved')).toHaveTextContent('BUILD SAVED: 2 DAYS AGO');
  });

  it('Overview shows schedule CTA chip when no upcoming test drive is booked', () => {
    renderDashboardRoute('/dashboard/overview?nobooking=1');

    const cta = screen.getByTestId('hud-test-drive-cta');
    expect(cta).toHaveTextContent(/NONE BOOKED — SCHEDULE ONE/i);
    expect(cta).toHaveAttribute('href', '/dashboard/test-drives');
  });

  it('Overview renders empty state directing to Studio/Garage when zero builds exist', () => {
    renderDashboardRoute('/dashboard/overview?empty=1');

    expect(screen.getByTestId('overview-empty-state')).toBeInTheDocument();
    expect(screen.queryByTestId('overview-hero-stage')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open studio configurator/i })).toHaveAttribute('href', '/#showroom-spotlight');
    expect(screen.getByRole('link', { name: /view garage/i })).toHaveAttribute('href', '/dashboard/garage');
  });

  it('Garage renders saved builds, compares up to 3 side-by-side, enforces cap, and confirms convert-to-enquiry stub', () => {
    const { container } = renderDashboardRoute('/dashboard/garage');

    expect(screen.getByRole('heading', { level: 1, name: /^GARAGE$/i })).toBeInTheDocument();
    expect(screen.getByTestId('garage-card-octa-01')).toBeInTheDocument();
    expect(screen.getByTestId('garage-card-110-02')).toBeInTheDocument();
    expect(screen.getByTestId('garage-card-90-03')).toBeInTheDocument();
    expect(screen.getByTestId('garage-card-130-04')).toBeInTheDocument();

    // Every saved build in Garage renders its own distinct model photograph + model-specific body mask (zero duplicates)
    const garagePhotoSrcs = Array.from(container.querySelectorAll('.build-studio-photo')).map((img) =>
      img.getAttribute('src')
    );
    expect(garagePhotoSrcs).toEqual([
      '/images/studio-defender-octa-petra.jpg',
      '/images/studio-defender-110-base.jpg',
      '/images/defender-90-studio.jpg',
      '/images/studio-defender-130-base.jpg'
    ]);
    expect(new Set(garagePhotoSrcs).size).toBe(4);

    // Masked Garage cards (110, 90, 130) each apply their own distinct model body mask
    const garageMasks = Array.from(container.querySelectorAll('.build-studio-body-tint')).map(
      (el) => el.style.maskImage.replace(/["']/g, '')
    );
    expect(garageMasks).toEqual([
      'url(/images/studio-defender-110-mask.png)',
      'url(/images/defender-body-mask.png)',
      'url(/images/studio-defender-130-mask.png)'
    ]);
    expect(new Set(garageMasks).size).toBe(3);

    // Select 3 builds to compare side-by-side
    fireEvent.click(screen.getByRole('button', { name: /compare defender octa/i }));
    fireEvent.click(screen.getByRole('button', { name: /compare defender 110 v8/i }));
    fireEvent.click(screen.getByRole('button', { name: /compare defender 90 v8/i }));

    expect(screen.getByTestId('garage-compare-counter')).toHaveTextContent('COMPARE SELECTION: 3 / 3');
    const comparePanel = screen.getByTestId('garage-compare-panel');
    expect(comparePanel).toHaveTextContent('PAINTWORK');
    expect(comparePanel).toHaveTextContent('PETRA COPPER');
    expect(comparePanel).toHaveTextContent('PANGEA GREEN');
    expect(comparePanel).toHaveTextContent('TASMAN BLUE');

    // 4th compare button is disabled at cap of 3
    expect(screen.getByRole('button', { name: /compare defender 130 outbound/i })).toBeDisabled();

    // Convert to enquiry stub confirmation
    fireEvent.click(screen.getByRole('button', { name: /convert defender octa to enquiry/i }));
    expect(screen.getByTestId('enquiry-confirmation-octa-01')).toHaveTextContent(/ENQUIRY REGISTERED/i);

    // Clear comparison
    fireEvent.click(screen.getByRole('button', { name: /clear comparison/i }));
    expect(screen.queryByTestId('garage-compare-panel')).not.toBeInTheDocument();
  });

  it('Garage renders empty state with Studio CTA when zero builds exist', () => {
    renderDashboardRoute('/dashboard/garage?empty=1');

    expect(screen.getByTestId('garage-empty-state')).toBeInTheDocument();
    expect(screen.queryByTestId('garage-build-grid')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /launch studio configurator/i })).toHaveAttribute('href', '/#showroom-spotlight');
  });
});
