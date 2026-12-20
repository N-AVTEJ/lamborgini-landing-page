import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Car,
  Compass,
  FileText,
  Shield,
  User,
  Menu,
  X,
  LogOut,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../auth/authStore';
import { DASHBOARD_NAV_ITEMS } from './dashboardNavConfig';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const NAV_ICONS = {
  overview: LayoutGrid,
  garage: Car,
  'test-drives': Compass,
  orders: FileText,
  'my-vehicle': Shield,
  profile: User
};

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

export default function DashboardLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Collapsed-to-icons by default on desktop, aligned with Showroom MENU pattern
  const [isRailExpanded, setIsRailExpanded] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const mobileMenuTriggerRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  const activeItem =
    DASHBOARD_NAV_ITEMS.find((item) => location.pathname.startsWith(item.path)) ||
    (location.pathname.startsWith('/dashboard/book') ? { label: 'COMMISSION' } : DASHBOARD_NAV_ITEMS[0]);

  const closeMobileDrawer = useCallback((restoreFocus = true) => {
    setMobileDrawerOpen(false);
    if (restoreFocus) {
      queueMicrotask(() => {
        mobileMenuTriggerRef.current?.focus();
      });
    }
  }, []);

  const focusMainLandmark = useCallback(() => {
    queueMicrotask(() => {
      const mainEl = document.getElementById('dashboard-main');
      if (mainEl && typeof mainEl.focus === 'function') {
        mainEl.focus({ preventScroll: true });
      }
    });
  }, []);

  // Move focus into mobile drawer when opened
  useEffect(() => {
    if (!mobileDrawerOpen || !mobileDrawerRef.current) return;
    const focusables = getFocusableElements(mobileDrawerRef.current);
    if (focusables.length > 0) {
      focusables[0].focus();
    }
  }, [mobileDrawerOpen]);

  // Trap Tab / Shift+Tab inside mobile drawer and restore focus on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMobileDrawer(true);
        return;
      }

      if (e.key === 'Tab') {
        const dialog = mobileDrawerRef.current;
        if (!dialog) return;
        const focusables = getFocusableElements(dialog);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;

        if (e.shiftKey) {
          if (current === first || !dialog.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (current === last || !dialog.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, closeMobileDrawer]);

  const handleLogout = () => {
    setMobileDrawerOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-shell">
      <a href="#dashboard-main" className="skip-to-content">
        SKIP TO DASHBOARD CONTENT
      </a>

      {/* Desktop Left Rail Nav (Collapsed-to-icons by default, same MENU paradigm) */}
      <aside
        className={`dashboard-rail${isRailExpanded ? ' is-expanded' : ''}`}
        aria-label="Portal Navigation Rail"
      >
        <div className="dashboard-rail-header">
          <button
            type="button"
            onClick={() => setIsRailExpanded((prev) => !prev)}
            aria-label={isRailExpanded ? 'Collapse navigation rail' : 'Expand navigation rail'}
            aria-expanded={isRailExpanded}
            aria-controls="dashboard-rail-nav"
            className="nav-control-btn dashboard-rail-toggle"
            style={{
              width: '100%',
              justifyContent: isRailExpanded ? 'space-between' : 'center',
              padding: isRailExpanded ? '0 16px' : '0',
              color: 'var(--color-pearl-white)',
              gap: '10px'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              {isRailExpanded ? <X size={18} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
              {isRailExpanded && <span style={{ fontSize: '12px', letterSpacing: '0.0230em' }}>CLOSE</span>}
            </span>
            {!isRailExpanded && <span className="sr-only">MENU</span>}
          </button>
        </div>

        <nav id="dashboard-rail-nav" aria-label="Dashboard Navigation" className="dashboard-rail-nav">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const IconComponent = NAV_ICONS[item.id] || LayoutGrid;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                title={item.label}
                aria-label={item.label}
                className={({ isActive }) =>
                  `dashboard-nav-link${isActive ? ' is-active' : ''}${isRailExpanded ? ' is-expanded' : ''}`
                }
              >
                <IconComponent size={18} strokeWidth={1.5} aria-hidden="true" style={{ flexShrink: 0 }} />
                {isRailExpanded && <span style={{ fontSize: '12px', letterSpacing: '0.0230em' }}>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="dashboard-rail-footer">
          <Link
            to="/"
            title="SHOWROOM"
            aria-label="Return to Showroom"
            className={`dashboard-nav-link${isRailExpanded ? ' is-expanded' : ''}`}
          >
            <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" style={{ flexShrink: 0 }} />
            {isRailExpanded && <span style={{ fontSize: '12px', letterSpacing: '0.0230em' }}>SHOWROOM</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="SIGN OUT"
            aria-label="Sign out of dashboard"
            className={`dashboard-nav-link dashboard-logout-btn${isRailExpanded ? ' is-expanded' : ''}`}
          >
            <LogOut size={18} strokeWidth={1.5} aria-hidden="true" style={{ flexShrink: 0 }} />
            {isRailExpanded && <span style={{ fontSize: '12px', letterSpacing: '0.0230em' }}>SIGN OUT</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar (<= 768px) — reuses showroom MENU drawer paradigm */}
      <header className="dashboard-mobile-header">
        <nav
          aria-label="Mobile Dashboard Navigation Bar"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px'
          }}
        >
          <button
            ref={mobileMenuTriggerRef}
            type="button"
            onClick={() => {
              if (mobileDrawerOpen) {
                closeMobileDrawer(true);
              } else {
                setMobileDrawerOpen(true);
              }
            }}
            aria-label="Toggle dashboard navigation"
            aria-expanded={mobileDrawerOpen}
            aria-controls="dashboard-mobile-drawer"
            className="nav-control-btn"
            style={{
              gap: '10px',
              color: 'var(--color-pearl-white)',
              padding: '0 8px'
            }}
          >
            {mobileDrawerOpen ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
            <span style={{ fontSize: '12px', letterSpacing: '0.0230em' }}>
              {mobileDrawerOpen ? 'CLOSE' : 'MENU'}
            </span>
          </button>

          <Link
            to="/dashboard/overview"
            className="nav-control-btn"
            style={{
              gap: '8px',
              color: 'var(--color-pearl-white)',
              fontSize: '14px',
              letterSpacing: '0.08em',
              padding: '0 8px'
            }}
          >
            <span>DEFENDER · PORTAL</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out of dashboard"
            title="Sign out"
            className="nav-control-btn"
            style={{
              color: 'var(--color-pearl-white)',
              padding: '0 8px'
            }}
          >
            <LogOut size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* Mobile Slide-Out Navigation Drawer (focus-trapped aria-modal dialog) */}
      {mobileDrawerOpen && (
        <div
          id="dashboard-mobile-drawer"
          ref={mobileDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard Navigation Menu"
          className="dashboard-mobile-drawer"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
              PORTAL DIRECTORY
            </span>
            <button
              type="button"
              onClick={() => closeMobileDrawer(true)}
              aria-label="Close dashboard navigation"
              className="btn-outlined"
              style={{ padding: '10px 14px', fontSize: '11px', color: 'var(--color-pearl-white)' }}
            >
              <X size={15} aria-hidden="true" />
              <span>CLOSE MENU</span>
            </button>
          </div>

          <nav aria-label="Mobile Dashboard Routes" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const IconComponent = NAV_ICONS[item.id] || LayoutGrid;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => {
                    closeMobileDrawer(false);
                    focusMainLandmark();
                  }}
                  className={({ isActive }) =>
                    `dashboard-mobile-link${isActive ? ' is-active' : ''}`
                  }
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                    <IconComponent size={18} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight size={16} aria-hidden="true" />
                </NavLink>
              );
            })}
          </nav>

          <div
            style={{
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '1px solid var(--color-graphite-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <Link
              to="/"
              onClick={() => closeMobileDrawer(false)}
              className="btn-outlined"
              style={{ width: '100%', justifyContent: 'space-between', padding: '12px 16px', color: 'var(--color-pearl-white)' }}
            >
              <span>RETURN TO SHOWROOM</span>
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-outlined"
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderColor: 'var(--color-giallo-vivo)',
                color: 'var(--color-giallo-vivo)'
              }}
            >
              <span>SIGN OUT</span>
              <LogOut size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Workspace Main Column */}
      <div className="dashboard-workspace">
        <div className="dashboard-topbar">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '12px', letterSpacing: '0.0230em' }}>
            <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--color-giallo-vivo)', display: 'inline-block' }} />
            <span style={{ color: 'var(--color-steel-mid)' }}>DEFENDER CLIENT PORTAL</span>
            <span style={{ color: 'var(--color-steel-mid)' }}>/</span>
            <span style={{ color: 'var(--color-pearl-white)' }}>{activeItem.label}</span>
          </div>

          <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
            {session?.email?.toUpperCase() || 'AUTHENTICATED SESSION'}
          </div>
        </div>

        <main id="dashboard-main" tabIndex={-1} className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
