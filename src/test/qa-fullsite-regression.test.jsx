import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { clearPersistedCommissions } from '../mocks/dashboardData';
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
    clearPersistedCommissions();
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

  it('traps Tab/Shift+Tab inside Editorial Story Reader and preserves focus when stepping Next/Previous story', async () => {
    renderRoute('/');
    const readBtns = screen.getAllByRole('button', { name: /read story:/i });
    readBtns[0].focus();
    fireEvent.click(readBtns[0]);

    const dialog = screen.getByTestId('story-reader-dialog');
    const closeBtn = within(dialog).getByRole('button', { name: /close editorial story/i });
    const nextBtn = within(dialog).getByRole('button', { name: /next story/i });

    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab on first focusable wraps to last (NEXT STORY)
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(nextBtn);

    // Tab on last focusable wraps to first (CLOSE)
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: false });
    expect(document.activeElement).toBe(closeBtn);

    // Clicking NEXT STORY updates the story without yanking focus back to CLOSE
    nextBtn.focus();
    fireEvent.click(nextBtn);
    expect(dialog).toHaveTextContent(/TACTICAL LUXURY/i);
    expect(document.activeElement).toBe(nextBtn);

    // Escape closes dialog and restores focus to the originating trigger
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('story-reader-dialog')).not.toBeInTheDocument();
    await Promise.resolve();
    expect(document.activeElement).toBe(readBtns[0]);
  });

  it('syncs Navbar Menu and Search model selection to both Models filter and Showroom Spotlight, and resets search query', () => {
    renderRoute('/');

    // Menu drawer selection of DEFENDER 90 filters #models to DEFENDER 90 and updates Showroom
    fireEvent.click(screen.getByRole('button', { name: /toggle navigation menu/i }));
    const menuDialog = screen.getByRole('dialog', { name: /main navigation menu/i });
    fireEvent.click(within(menuDialog).getByRole('link', { name: /DEFENDER 90/i }));

    const modelsSection = document.getElementById('models');
    expect(within(modelsSection).getByRole('button', { name: /^DEFENDER 90$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(modelsSection.querySelectorAll('.vehicle-tile-interactive')).toHaveLength(1);
    expect(screen.getByTestId('showroom-active-model')).toHaveTextContent(/DEFENDER 90/i);

    // Search selection of DEFENDER 110 updates filter, updates Showroom, and resets query when reopened
    fireEvent.click(screen.getByRole('button', { name: /open search dialog/i }));
    const searchInput = screen.getByRole('textbox', { name: /search defender catalog/i });
    fireEvent.change(searchInput, { target: { value: '110' } });
    const searchDialog = screen.getByRole('dialog', { name: /search catalog/i });
    fireEvent.click(within(searchDialog).getByRole('button', { name: /DEFENDER 110/i }));

    expect(within(modelsSection).getByRole('button', { name: /^DEFENDER 110$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('showroom-active-model')).toHaveTextContent(/DEFENDER 110/i);

    fireEvent.click(screen.getByRole('button', { name: /open search dialog/i }));
    expect(screen.getByRole('textbox', { name: /search defender catalog/i })).toHaveValue('');
  });

  it('scrolls and focuses #showroom-spotlight when arriving via /#showroom-spotlight from Overview empty state', async () => {
    seedSession();
    const scrollSpy = vi.fn();
    const origScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollSpy;

    try {
      renderRoute('/dashboard/overview?empty=1');
      fireEvent.click(screen.getByRole('link', { name: /open studio configurator/i }));
      await Promise.resolve();

      const spotlight = document.getElementById('showroom-spotlight');
      expect(spotlight).toBeInTheDocument();
      expect(scrollSpy).toHaveBeenCalled();
      expect(document.activeElement).toBe(spotlight);
    } finally {
      Element.prototype.scrollIntoView = origScrollIntoView;
    }
  });

  it('does not duplicate custom hex codes on Booking Step 3 Review or Step 5 Printable Invoice', () => {
    seedSession();
    renderRoute('/dashboard/book');

    fireEvent.click(screen.getByRole('button', { name: /configure exterior & interior/i }));
    fireEvent.change(screen.getByLabelText(/custom bespoke paint color/i), { target: { value: '#2a6b4e' } });
    fireEvent.click(screen.getByRole('button', { name: /review commission summary/i }));

    const reviewStep = screen.getByTestId('booking-step-review');
    expect(reviewStep).toHaveTextContent(/SV BESPOKE #2A6B4E/i);
    expect(reviewStep.textContent).not.toContain('#2A6B4E (#2A6B4E)');

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    fireEvent.click(screen.getByRole('button', { name: /complete mock reservation/i }));

    const invoice = screen.getByTestId('booking-invoice');
    expect(invoice).toHaveTextContent(/SV BESPOKE #2A6B4E/i);
    expect(invoice.textContent).not.toContain('#2A6B4E (#2A6B4E)');
  });

  it('renders DISCOVER EDITORIALS as a semantic button that opens the story reader and restores focus on Escape', async () => {
    renderRoute('/');
    const discoverBtn = screen.getByRole('button', { name: /DISCOVER EDITORIALS/i });
    expect(discoverBtn.tagName).toBe('BUTTON');
    expect(discoverBtn).toHaveAttribute('type', 'button');

    discoverBtn.focus();
    fireEvent.click(discoverBtn);

    const dialog = screen.getByTestId('story-reader-dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/DEFENDER OCTA/i);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('story-reader-dialog')).not.toBeInTheDocument();
    await Promise.resolve();
    expect(document.activeElement).toBe(discoverBtn);
  });

  it('updates Garage Convert-to-Enquiry accessible name on submit without misusing aria-pressed, and keeps Compare toggle WCAG 2.5.3 compliant', () => {
    seedSession();
    renderRoute('/dashboard/garage');

    const compareBtn = screen.getByRole('button', { name: /compare defender octa/i });
    expect(compareBtn).toHaveAttribute('aria-pressed', 'false');
    expect(compareBtn).toHaveTextContent(/^COMPARE$/i);

    fireEvent.click(compareBtn);
    expect(compareBtn).toHaveAttribute('aria-pressed', 'true');
    expect(compareBtn).toHaveTextContent(/^COMPARING$/i);
    expect(compareBtn.getAttribute('aria-label').toLowerCase()).toContain('comparing');

    const enquiryBtn = screen.getByRole('button', { name: /convert defender octa to enquiry/i });
    expect(enquiryBtn).not.toHaveAttribute('aria-pressed');

    fireEvent.click(enquiryBtn);

    const submittedBtn = screen.getByRole('button', { name: /enquiry sent for defender octa/i });
    expect(submittedBtn).toBe(enquiryBtn);
    expect(submittedBtn).not.toHaveAttribute('aria-pressed');
    expect(submittedBtn).toHaveTextContent(/ENQUIRY SENT/i);

    // Repeated click remains idempotent
    fireEvent.click(submittedBtn);
    expect(submittedBtn).toHaveTextContent(/ENQUIRY SENT/i);
    expect(screen.getByTestId('enquiry-confirmation-octa-01')).toBeInTheDocument();
  });

  it('defines 64px scroll-margin-top for all showroom hash targets and mobile dashboard main landmark', () => {
    const css = fs.readFileSync(path.resolve(__dirname, '../index.css'), 'utf8');
    expect(css).toMatch(
      /#models,\s*#showroom-spotlight,\s*#story-grid,\s*#event-banner,\s*#footer-wltp\s*\{\s*scroll-margin-top:\s*64px;\s*\}/
    );
    expect(css).toMatch(/\.dashboard-main\s*\{[^}]*scroll-margin-top:\s*64px;/s);
  });

  it('uses instant/auto scroll instead of smooth scroll in Navbar focusSectionTarget when prefers-reduced-motion: reduce is active', async () => {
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

    const scrollSpy = vi.fn();
    const origScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollSpy;

    try {
      renderRoute('/');
      fireEvent.click(screen.getByRole('button', { name: /showroom camera view/i }));
      await Promise.resolve();
      expect(scrollSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
    } finally {
      Element.prototype.scrollIntoView = origScrollIntoView;
    }
  });
});
