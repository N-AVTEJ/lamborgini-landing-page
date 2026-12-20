import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/authContext';
import { MOCK_SESSION_STORAGE_KEY } from '../auth/authStore';
import { AppRoutes } from '../App';
import OrdersPage from '../dashboard/OrdersPage';

function seedAuthSession({
  email = 'vip@defender.uk',
  name = 'VIP',
  method = 'password'
} = {}) {
  window.localStorage.setItem(
    MOCK_SESSION_STORAGE_KEY,
    JSON.stringify({
      token: 'mock_session_phase3_test',
      email,
      name,
      method,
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

describe('Dashboard Phase 3 — Conformance & Client-Storage Safety', () => {
  it('enforces single font-weight 400 and excludes #e2e2e2 across src/dashboard/*.jsx and src/index.css', () => {
    const dashboardDir = path.resolve(__dirname, '../dashboard');
    const jsxFiles = fs.readdirSync(dashboardDir).filter((file) => file.endsWith('.jsx'));
    expect(jsxFiles.length).toBeGreaterThan(0);

    for (const file of jsxFiles) {
      const content = fs.readFileSync(path.join(dashboardDir, file), 'utf8');
      expect(content).not.toMatch(/fontWeight:\s*(?:500|600|700|['"]bold['"])/i);
      expect(content.toLowerCase()).not.toContain('#e2e2e2');
    }

    const css = fs.readFileSync(path.resolve(__dirname, '../index.css'), 'utf8');
    expect(css).not.toMatch(/font-weight:\s*(?:500|600|700|bold)/i);
    expect(css.toLowerCase()).not.toContain('#e2e2e2');
  });

  it('keeps Phase 3 pages and dashboardData free of localStorage/sessionStorage usage', () => {
    const phase3Files = [
      path.resolve(__dirname, '../dashboard/TestDrivesPage.jsx'),
      path.resolve(__dirname, '../dashboard/OrdersPage.jsx'),
      path.resolve(__dirname, '../dashboard/MyVehiclePage.jsx'),
      path.resolve(__dirname, '../dashboard/ProfilePage.jsx'),
      path.resolve(__dirname, '../mocks/dashboardData.js')
    ];

    for (const filePath of phase3Files) {
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content).not.toMatch(/\b(?:localStorage|sessionStorage)\b/);
    }
  });
});

describe('Dashboard Phase 3 — Test Drives, Orders, My Vehicle, Profile', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    seedAuthSession();
  });

  describe('Test Drives (/dashboard/test-drives)', () => {
    it('renders populated upcoming & past lists with at most one primary Giallo CTA', () => {
      const { container } = renderDashboardRoute('/dashboard/test-drives');

      expect(screen.getByRole('heading', { level: 1, name: /^TEST DRIVES$/i })).toBeInTheDocument();

      const upcomingList = screen.getByTestId('test-drives-upcoming-list');
      const pastList = screen.getByTestId('test-drives-past-list');
      expect(upcomingList).toHaveTextContent('DEFENDER OCTA');
      expect(upcomingList).toHaveTextContent('24 DEC · 10:30 GMT');
      expect(pastList).toHaveTextContent('DEFENDER 90 V8');
      expect(pastList).toHaveTextContent('DEFENDER 130 OUTBOUND');

      expect(container.querySelectorAll('#dashboard-main .btn-giallo').length).toBeLessThanOrEqual(1);
    });

    it('validates missing fields and adds timezone-safe booking to upcoming list on confirm', () => {
      const { container } = renderDashboardRoute('/dashboard/test-drives');

      fireEvent.click(screen.getByRole('button', { name: /book a test drive/i }));
      const form = screen.getByTestId('test-drive-booking-form');
      expect(form).toBeInTheDocument();
      expect(container.querySelectorAll('#dashboard-main .btn-giallo').length).toBeLessThanOrEqual(1);

      const retailerSelect = screen.getByLabelText(/experience centre \/ retailer/i);
      const dateInput = screen.getByLabelText(/preferred date/i);
      const timeSelect = screen.getByLabelText(/time slot/i);

      expect(retailerSelect).toHaveValue('');
      expect(dateInput).toHaveValue('');

      // Missing retailer/date emits role="alert" without adding a booking
      fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
      expect(screen.getByRole('alert')).toHaveTextContent(/SELECT A RETAILER AND PREFERRED DATE/i);

      // Valid submission formats YYYY-MM-DD deterministically and updates upcoming list
      fireEvent.change(retailerSelect, { target: { value: 'mayfair-lounge' } });
      fireEvent.change(dateInput, { target: { value: '2027-02-15' } });
      fireEvent.change(timeSelect, { target: { value: '14:00 GMT' } });
      fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

      expect(screen.getByRole('status')).toHaveTextContent(/TEST DRIVE CONFIRMED/i);
      const upcomingList = screen.getByTestId('test-drives-upcoming-list');
      expect(upcomingList).toHaveTextContent('15 FEB · 14:00 GMT');
      expect(upcomingList).toHaveTextContent('MAYFAIR PRIVATE CLIENT LOUNGE');
    });

    it.each(['/dashboard/test-drives?nobooking=1', '/dashboard/test-drives?empty=1'])(
      'renders empty state at %s with sole Book CTA and transitions to populated list on confirm',
      (route) => {
        const { container } = renderDashboardRoute(route);

        expect(screen.getByRole('heading', { level: 1, name: /^TEST DRIVES$/i })).toBeInTheDocument();
        const emptyState = screen.getByTestId('test-drives-empty-state');
        expect(emptyState).toHaveTextContent(/NO TEST DRIVES BOOKED/i);

        const bookButtons = screen.getAllByRole('button', { name: /book a test drive/i });
        expect(bookButtons).toHaveLength(1);
        expect(container.querySelectorAll('#dashboard-main .btn-giallo')).toHaveLength(1);

        fireEvent.click(bookButtons[0]);
        expect(screen.getByTestId('test-drive-booking-form')).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/experience centre \/ retailer/i), {
          target: { value: 'eastnor-centre' }
        });
        fireEvent.change(screen.getByLabelText(/preferred date/i), {
          target: { value: '2027-02-15' }
        });
        fireEvent.change(screen.getByLabelText(/time slot/i), {
          target: { value: '14:00 GMT' }
        });
        fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

        expect(screen.queryByTestId('test-drives-empty-state')).not.toBeInTheDocument();
        expect(screen.getByTestId('test-drives-upcoming-list')).toHaveTextContent('15 FEB · 14:00 GMT');
      }
    );
  });

  describe('Orders (/dashboard/orders)', () => {
    it.each([
      ['enquiry sent', 0],
      ['confirmed', 1],
      ['in production', 2],
      ['delivered', 3]
    ])(
      'renders order card and HUD stepper accurately for status "%s"',
      (status, expectedActiveIndex) => {
        const { container } = renderDashboardRoute('/dashboard/orders');

        expect(screen.getByRole('heading', { level: 1, name: /^ORDERS$/i })).toBeInTheDocument();

        const card = container.querySelector(`[data-order-status="${status}"]`);
        expect(card).toBeInTheDocument();

        const steps = Array.from(card.querySelectorAll('.order-hud-stepper .order-hud-step'));
        expect(steps).toHaveLength(4);

        steps.forEach((stepEl, idx) => {
          if (idx < expectedActiveIndex) {
            expect(stepEl).toHaveClass('is-completed');
            expect(stepEl).toHaveAttribute('data-stage-state', 'completed');
            expect(stepEl).not.toHaveAttribute('aria-current');
          } else if (idx === expectedActiveIndex) {
            expect(stepEl).toHaveClass('is-active');
            expect(stepEl).toHaveAttribute('data-stage-state', 'active');
            expect(stepEl).toHaveAttribute('aria-current', 'step');
          } else {
            expect(stepEl).toHaveClass('is-pending');
            expect(stepEl).toHaveAttribute('data-stage-state', 'pending');
            expect(stepEl).not.toHaveAttribute('aria-current');
          }
        });
      }
    );

    it.each(['/dashboard/orders?noorders=1', '/dashboard/orders?empty=1'])(
      'renders empty state at %s linking to /dashboard/garage',
      (route) => {
        renderDashboardRoute(route);

        expect(screen.getByRole('heading', { level: 1, name: /^ORDERS$/i })).toBeInTheDocument();
        const emptyState = screen.getByTestId('orders-empty-state');
        expect(emptyState).toHaveTextContent(/NO ACTIVE ORDERS/i);
        expect(within(emptyState).getByRole('link', { name: /open garage/i })).toHaveAttribute(
          'href',
          '/dashboard/garage'
        );
      }
    );

    it('normalizes uppercase/padded order.status ("  IN PRODUCTION  ") via dataOverride', () => {
      const { container } = render(
        <MemoryRouter>
          <OrdersPage
            dataOverride={{
              orders: [
                {
                  id: 'ord-norm-1',
                  reference: 'SVO-2026-9001',
                  modelName: 'DEFENDER OCTA',
                  colorName: 'GIALLO VIVO',
                  colorHex: '#ffc000',
                  trim: 'EDITION ONE',
                  retailerName: 'SOLIHULL EXPERIENCE TRACK',
                  status: '  IN PRODUCTION  ',
                  submittedDateLabel: '01 DEC 2026',
                  estimatedHandoverLabel: 'EST. Q2 2027',
                  guidePrice: '£160,800'
                }
              ]
            }}
          />
        </MemoryRouter>
      );

      const card = container.querySelector('[data-testid="order-card-ord-norm-1"]');
      expect(card).toHaveAttribute('data-order-status', 'in production');

      const steps = Array.from(card.querySelectorAll('.order-hud-stepper .order-hud-step'));
      expect(steps).toHaveLength(4);
      expect(steps[0]).toHaveAttribute('data-stage-state', 'completed');
      expect(steps[1]).toHaveAttribute('data-stage-state', 'completed');
      expect(steps[2]).toHaveAttribute('data-stage-state', 'active');
      expect(steps[2]).toHaveAttribute('aria-current', 'step');
      expect(steps[3]).toHaveAttribute('data-stage-state', 'pending');
    });

    it.each([undefined, null])(
      'renders safely with STATUS PENDING and unknown status when order.status is %s',
      (missingStatus) => {
        const { container } = render(
          <MemoryRouter>
            <OrdersPage
              dataOverride={{
                orders: [
                  {
                    id: 'ord-missing-1',
                    reference: 'SVO-2026-9002',
                    modelName: 'DEFENDER 110 V8',
                    colorName: 'PANGEA GREEN',
                    colorHex: '#4b5b48',
                    trim: 'CARPATHIAN SPEC',
                    retailerName: 'MAYFAIR PRIVATE CLIENT LOUNGE',
                    status: missingStatus,
                    submittedDateLabel: '05 DEC 2026',
                    estimatedHandoverLabel: 'PENDING',
                    guidePrice: '£118,450'
                  }
                ]
              }}
            />
          </MemoryRouter>
        );

        const card = container.querySelector('[data-testid="order-card-ord-missing-1"]');
        expect(card).toHaveAttribute('data-order-status', 'unknown');
        expect(card).toHaveTextContent('STATUS PENDING');

        const steps = Array.from(card.querySelectorAll('.order-hud-stepper .order-hud-step'));
        expect(steps).toHaveLength(4);
        for (const stepEl of steps) {
          expect(stepEl).toHaveAttribute('data-stage-state', 'pending');
          expect(stepEl).not.toHaveAttribute('aria-current');
        }
      }
    );
  });

  describe('My Vehicle (/dashboard/my-vehicle)', () => {
    it('renders 4 HUD chips and emits role="status" confirmation on Schedule service', () => {
      renderDashboardRoute('/dashboard/my-vehicle');

      expect(screen.getByRole('heading', { level: 1, name: /^MY VEHICLE$/i })).toBeInTheDocument();
      expect(screen.getByTestId('vehicle-chip-model')).toHaveTextContent('DEFENDER 110 V8');
      expect(screen.getByTestId('vehicle-chip-service')).toHaveTextContent('07 JAN 2027 (18 DAYS)');
      expect(screen.getByTestId('vehicle-chip-mileage')).toHaveTextContent('14,820 KM');
      expect(screen.getByTestId('vehicle-chip-warranty')).toHaveTextContent('ACTIVE · THROUGH 14 SEP 2029');

      fireEvent.click(screen.getByRole('button', { name: /schedule service/i }));
      expect(screen.getByRole('status')).toHaveTextContent(/SERVICE REQUEST LOGGED/i);
    });

    it.each(['/dashboard/my-vehicle?novehicle=1', '/dashboard/my-vehicle?empty=1'])(
      'renders not-applicable state at %s with Orders and Garage CTAs',
      (route) => {
        renderDashboardRoute(route);

        expect(screen.getByRole('heading', { level: 1, name: /^MY VEHICLE$/i })).toBeInTheDocument();
        const emptyState = screen.getByTestId('my-vehicle-empty-state');
        expect(emptyState).toHaveTextContent("YOU DON'T HAVE A REGISTERED VEHICLE YET");
        expect(within(emptyState).getByRole('link', { name: /view orders/i })).toHaveAttribute(
          'href',
          '/dashboard/orders'
        );
        expect(within(emptyState).getByRole('link', { name: /open garage/i })).toHaveAttribute(
          'href',
          '/dashboard/garage'
        );
      }
    );
  });

  describe('Profile (/dashboard/profile)', () => {
    it('displays session credentials from AuthProvider (non-hardcoded), handles preferences/privacy stubs, and persists nothing extra to storage', () => {
      window.localStorage.clear();
      seedAuthSession({
        email: 'elena@example.com',
        name: 'Elena Vance',
        method: 'magic-link'
      });

      renderDashboardRoute('/dashboard/profile');

      expect(screen.getByRole('heading', { level: 1, name: /^PROFILE$/i })).toBeInTheDocument();

      const main = screen.getByRole('main');
      expect(main).toHaveTextContent('Elena Vance');
      expect(main).toHaveTextContent('elena@example.com');
      expect(main).toHaveTextContent('MAGIC-LINK');

      // No duplicate logout button inside Profile main content
      const mainButtons = within(main).getAllByRole('button');
      for (const btn of mainButtons) {
        expect(btn).not.toHaveAccessibleName(/\b(sign\s*out|log\s*out)\b/i);
      }

      // Preferred retailer dropdown updates state + emits role="status"
      const retailerSelect = within(main).getByLabelText(/preferred retailer/i);
      fireEvent.change(retailerSelect, { target: { value: 'mayfair-lounge' } });
      expect(retailerSelect).toHaveValue('mayfair-lounge');
      expect(
        screen.getByText(/PREFERRED RETAILER UPDATED: MAYFAIR PRIVATE CLIENT LOUNGE/i)
      ).toHaveAttribute('role', 'status');

      // All 3 role="switch" toggles flip aria-checked
      const switches = within(main).getAllByRole('switch');
      expect(switches).toHaveLength(3);
      for (const sw of switches) {
        const before = sw.getAttribute('aria-checked');
        fireEvent.click(sw);
        expect(sw).toHaveAttribute('aria-checked', before === 'true' ? 'false' : 'true');
      }

      // Data & privacy stub CTA emits role="status"
      fireEvent.click(
        within(main).getByRole('button', { name: /request account deletion or data export/i })
      );
      expect(screen.getByText(/PRIVACY REQUEST LOGGED/i)).toHaveAttribute('role', 'status');

      // localStorage contains ONLY defender_mock_session_v1
      expect(Object.keys(window.localStorage)).toEqual([MOCK_SESSION_STORAGE_KEY]);
      expect(Object.keys(window.sessionStorage)).toEqual([]);
    });
  });
});
