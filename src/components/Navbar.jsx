import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { Menu, X, Search, Camera, ArrowRight, User } from 'lucide-react';
import { useOptionalAuth } from '../auth/authStore';

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

export default function Navbar({ onSelectModel } = {}) {
  const { isAuthenticated } = useOptionalAuth();
  const inRouter = useInRouterContext();
  const portalPath = isAuthenticated ? '/dashboard/overview' : '/login';
  const portalLabel = isAuthenticated ? 'PORTAL' : 'SIGN IN';
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const menuTriggerRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const menuDialogRef = useRef(null);
  const searchDialogRef = useRef(null);
  const searchInputRef = useRef(null);

  const focusSectionTarget = useCallback((sectionId, shouldScroll = false) => {
    queueMicrotask(() => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      if (shouldScroll && typeof el.scrollIntoView === 'function') {
        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
      if (typeof el.focus === 'function') {
        el.focus({ preventScroll: true });
      }
    });
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) {
      queueMicrotask(() => {
        menuTriggerRef.current?.focus();
      });
    }
  }, []);

  const closeSearch = useCallback((restoreFocus = true) => {
    setSearchOpen(false);
    if (restoreFocus) {
      queueMicrotask(() => {
        searchTriggerRef.current?.focus();
      });
    }
  }, []);

  // Move initial focus into Menu dialog on open
  useEffect(() => {
    if (!menuOpen || !menuDialogRef.current) return;
    const focusables = getFocusableElements(menuDialogRef.current);
    if (focusables.length > 0) {
      focusables[0].focus();
    }
  }, [menuOpen]);

  // Move initial focus into Search dialog input on open
  useEffect(() => {
    if (!searchOpen) return;
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Escape dismissal + real Tab/Shift+Tab focus trapping for active modal dialog
  useEffect(() => {
    if (!menuOpen && !searchOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (searchOpen) {
          closeSearch(true);
        } else if (menuOpen) {
          closeMenu(true);
        }
        return;
      }

      if (e.key === 'Tab') {
        const activeDialog = searchOpen ? searchDialogRef.current : menuDialogRef.current;
        if (!activeDialog) return;
        const focusables = getFocusableElements(activeDialog);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;

        if (e.shiftKey) {
          if (current === first || !activeDialog.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (current === last || !activeDialog.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, menuOpen, closeMenu, closeSearch]);

  const menuItems = [
    {
      category: 'MODELS',
      links: [
        { name: 'DEFENDER OCTA', desc: '4.4L TWIN-TURBO V8 MHEV — 635 PS / 250 KM/H', targetId: 'models', modelId: 'defender-octa' },
        { name: 'DEFENDER 110', desc: '5-DOOR EXPEDITION BENCHMARK — 525 PS V8', targetId: 'models', modelId: 'defender-110' },
        { name: 'DEFENDER 90', desc: 'AGILE 3-DOOR SHORT WHEELBASE ROCK CRAWLER', targetId: 'models', modelId: 'defender-90' },
        { name: 'DEFENDER 130', desc: '8-PASSENGER GRAND EXPEDITION EXPLORER', targetId: 'models', modelId: 'defender-130' },
        { name: 'DEFENDER TROPHY', desc: 'LIMITED WORKS V8 EXPEDITION RECREATION', targetId: 'models', modelId: 'defender-trophy' }
      ]
    },
    {
      category: 'EXPEDITIONS & CAPABILITY',
      links: [
        { name: 'DEFENDER EXPEDITION TROPHY', desc: 'THE WORLD\'S TOUGHEST OVERLAND TRIALS', targetId: 'event-banner' },
        { name: '6D DYNAMICS', desc: 'HYDRAULIC INTERLINKED SUSPENSION TECH', targetId: 'showroom-spotlight' },
        { name: 'TERRAIN RESPONSE 2', desc: 'ALL-SURFACE ALL-WHEEL DRIVE INTELLIGENCE', targetId: 'showroom-spotlight' }
      ]
    },
    {
      category: 'HERITAGE & BESPOKE',
      links: [
        { name: 'SOLIHULL CLASSIC WORKS', desc: '75 YEARS OF DEFENDER 4X4 HERITAGE', targetId: 'story-grid' },
        { name: 'SV BESPOKE', desc: 'COMMISSIONED PERSONALIZATION STUDIO', targetId: 'showroom-spotlight' },
        { name: 'DEFENDER ARCHIVE', desc: 'SERIES I TO MODERN EXPEDITION ICONS', targetId: 'story-grid' }
      ]
    }
  ];

  const filteredLinks = searchQuery.trim() === ''
    ? []
    : menuItems.flatMap(cat => cat.links).filter(link => 
        link.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.desc.toLowerCase().includes(searchQuery.toLowerCase())
      );

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '64px',
          backgroundColor: 'rgba(24, 24, 24, 0.92)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          zIndex: 1000,
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
        }}
      >
        <nav
          aria-label="Primary Navigation"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px'
          }}
        >
          {/* Left: Hamburger + MENU */}
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => {
              if (menuOpen) {
                closeMenu(true);
              } else {
                setSearchOpen(false);
                setMenuOpen(true);
              }
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="main-nav-drawer"
            className="nav-control-btn"
            style={{
              gap: '12px',
              color: 'var(--color-pearl-white)',
              background: 'none',
              border: 'none',
              padding: '8px 12px 8px 0',
              cursor: 'pointer'
            }}
          >
            {menuOpen ? <X size={20} color="var(--color-pearl-white)" strokeWidth={1.5} /> : <Menu size={20} color="var(--color-pearl-white)" strokeWidth={1.5} />}
            <span style={{ fontSize: '12px', letterSpacing: '0.0230em', color: 'var(--color-pearl-white)' }}>
              {menuOpen ? 'CLOSE' : 'MENU'}
            </span>
          </button>

          {/* Center: Land Rover Defender Emblem & Wordmark (White Monochrome) */}
          <a
            href="#"
            onClick={() => {
              if (menuOpen) closeMenu(false);
            }}
            className="nav-control-btn"
            style={{
              gap: '10px',
              color: 'var(--color-pearl-white)',
              padding: '0 8px'
            }}
            aria-label="Defender Homepage"
          >
            {/* Authentic Defender Geometric Shield Vector */}
            <svg width="30" height="30" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              {/* Outer Defender Octagonal/Geometric Shield */}
              <polygon points="50,4 96,22 96,78 50,96 4,78 4,22" stroke="var(--color-pearl-white)" strokeWidth="4" fill="var(--color-carbony-black)" />
              {/* Inner Bold Geometric 4x4 Grid Icon */}
              <rect x="22" y="32" width="56" height="36" rx="0" stroke="var(--color-pearl-white)" strokeWidth="3.5" fill="none" />
              <line x1="22" y1="50" x2="78" y2="50" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="42" y1="32" x2="42" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="58" y1="32" x2="58" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <circle cx="50" cy="50" r="3" fill="var(--color-giallo-vivo)" />
            </svg>
            <span style={{ fontSize: '16px', letterSpacing: '0.08em', fontWeight: 400 }} className="brand-text">
              DEFENDER
            </span>
          </a>

          {/* Right: Portal entry + Camera icon + Search icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {inRouter ? (
              <Link
                to={portalPath}
                onClick={() => {
                  if (menuOpen) closeMenu(false);
                }}
                aria-label={isAuthenticated ? 'Open Client Portal' : 'Sign in to Client Portal'}
                className="nav-control-btn nav-portal-link"
                style={{
                  gap: '8px',
                  color: 'var(--color-pearl-white)',
                  fontSize: '12px',
                  letterSpacing: '0.0230em',
                  padding: '0 10px'
                }}
              >
                <User size={16} color="var(--color-pearl-white)" strokeWidth={1.5} aria-hidden="true" />
                <span className="nav-portal-label">{portalLabel}</span>
              </Link>
            ) : (
              <a
                href={portalPath}
                aria-label={isAuthenticated ? 'Open Client Portal' : 'Sign in to Client Portal'}
                className="nav-control-btn nav-portal-link"
                style={{
                  gap: '8px',
                  color: 'var(--color-pearl-white)',
                  fontSize: '12px',
                  letterSpacing: '0.0230em',
                  padding: '0 10px'
                }}
              >
                <User size={16} color="var(--color-pearl-white)" strokeWidth={1.5} aria-hidden="true" />
                <span className="nav-portal-label">{portalLabel}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => {
                if (menuOpen) closeMenu(false);
                focusSectionTarget('showroom-spotlight', true);
              }}
              title="Jump to Showroom Spotlight"
              aria-label="Showroom Camera View"
              className="nav-control-btn"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-pearl-white)',
                cursor: 'pointer'
              }}
            >
              <Camera size={19} color="var(--color-pearl-white)" strokeWidth={1.5} />
            </button>

            <button
              ref={searchTriggerRef}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              title="Search Defender Catalog"
              aria-label="Open search dialog"
              className="nav-control-btn"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-pearl-white)',
                cursor: 'pointer'
              }}
            >
              <Search size={19} color="var(--color-pearl-white)" strokeWidth={1.5} />
            </button>
          </div>
        </nav>
      </header>

      {/* Slide-out Full Drawer Menu */}
      {menuOpen && (
        <div
          id="main-nav-drawer"
          ref={menuDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Main Navigation Menu"
          style={{
            position: 'fixed',
            top: '64px',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'var(--color-carbony-black)',
            zIndex: 999,
            overflowY: 'auto',
            padding: '48px 32px',
            borderTop: '1px solid var(--color-graphite-border)'
          }}
        >
          <div className="defender-container" style={{ padding: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
              <button
                type="button"
                onClick={() => closeMenu(true)}
                aria-label="Close navigation menu"
                className="btn-outlined"
                style={{ fontSize: '11px', padding: '10px 16px', color: 'var(--color-pearl-white)' }}
              >
                <X size={16} aria-hidden="true" />
                <span>CLOSE MENU</span>
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '48px' }}>
              {menuItems.map((sec, idx) => (
                <div key={idx}>
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--color-steel-mid)',
                      letterSpacing: '0.0230em',
                      paddingBottom: '16px',
                      marginBottom: '20px',
                      borderBottom: '1px solid var(--color-graphite-border)'
                    }}
                  >
                    {sec.category}
                  </div>
                  <ul style={{ listStyle: 'none' }}>
                    {sec.links.map((link, lIdx) => (
                      <li key={lIdx} style={{ marginBottom: '24px' }}>
                        <a
                          href={`#${link.targetId || 'models'}`}
                          onClick={() => {
                            if (link.modelId && onSelectModel) {
                              onSelectModel(link.modelId);
                            }
                            closeMenu(false);
                            focusSectionTarget(link.targetId || 'models', false);
                          }}
                          style={{ display: 'block', minHeight: '44px', color: 'var(--color-pearl-white)' }}
                        >
                          <div
                            style={{
                              fontSize: '22px',
                              letterSpacing: '0.0230em',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: '6px'
                            }}
                          >
                            <span>{link.name}</span>
                            <ArrowRight size={16} color="var(--color-steel-mid)" aria-hidden="true" />
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--color-steel-mid)',
                              letterSpacing: '0.0230em'
                            }}
                          >
                            {link.desc}
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Quick Contact & Showroom Link */}
            <div
              style={{
                marginTop: '48px',
                paddingTop: '32px',
                borderTop: '1px solid var(--color-graphite-border)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '24px'
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
                SOLIHULL, WEST MIDLANDS, UNITED KINGDOM · EST. 1948
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                {inRouter ? (
                  <Link
                    to={portalPath}
                    onClick={() => closeMenu(false)}
                    className="btn-outlined"
                    style={{ fontSize: '11px', padding: '10px 18px', color: 'var(--color-pearl-white)' }}
                  >
                    <User size={14} aria-hidden="true" />
                    <span>{isAuthenticated ? 'CLIENT PORTAL' : 'CLIENT PORTAL · SIGN IN'}</span>
                  </Link>
                ) : (
                  <a
                    href={portalPath}
                    className="btn-outlined"
                    style={{ fontSize: '11px', padding: '10px 18px', color: 'var(--color-pearl-white)' }}
                  >
                    <User size={14} aria-hidden="true" />
                    <span>{isAuthenticated ? 'CLIENT PORTAL' : 'CLIENT PORTAL · SIGN IN'}</span>
                  </a>
                )}

                <a
                  href="#showroom-spotlight"
                  onClick={() => {
                    closeMenu(false);
                    focusSectionTarget('showroom-spotlight', false);
                  }}
                  className="btn-outlined"
                  style={{ fontSize: '11px', padding: '10px 18px' }}
                >
                  ENTER SPOTLIGHT SHOWROOM →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div
          ref={searchDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Search Catalog"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.92)',
            zIndex: 1100,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '120px 24px 48px'
          }}
        >
          <div style={{ width: '100%', maxWidth: '720px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                SEARCH SOLIHULL ARCHIVE &amp; LINEUP
              </span>
              <button
                type="button"
                onClick={() => closeSearch(true)}
                aria-label="Close search"
                className="nav-control-btn"
                style={{ color: 'var(--color-pearl-white)', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', marginBottom: '32px' }}>
              <input
                ref={searchInputRef}
                type="text"
                autoFocus
                aria-label="Search Defender catalog"
                placeholder="TYPE MODEL NAME, HORSEPOWER, OR EXPEDITION..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '44px',
                  backgroundColor: 'var(--color-carbon-deep)',
                  border: '1px solid var(--color-graphite-border)',
                  color: 'var(--color-pearl-white)',
                  fontSize: '18px',
                  fontFamily: 'var(--font-defendertype)',
                  letterSpacing: '0.0230em',
                  textTransform: 'uppercase',
                  padding: '16px 20px'
                }}
              />
            </div>

            {searchQuery && (
              <div style={{ backgroundColor: 'var(--color-carbony-black)', border: '1px solid var(--color-graphite-border)', maxHeight: '360px', overflowY: 'auto', padding: '4px' }}>
                {filteredLinks.length > 0 ? (
                  filteredLinks.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (item.modelId && onSelectModel) {
                          onSelectModel(item.modelId);
                        }
                        setSearchQuery('');
                        closeSearch(false);
                        focusSectionTarget(item.targetId || 'models', true);
                      }}
                      style={{
                        display: 'block',
                        width: '100%',
                        minHeight: '44px',
                        textAlign: 'left',
                        padding: '16px 20px',
                        borderBottom: '1px solid var(--color-graphite-border)',
                        background: 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      <span style={{ display: 'block', fontSize: '18px', color: 'var(--color-pearl-white)', marginBottom: '4px' }}>{item.name}</span>
                      <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-steel-mid)' }}>{item.desc}</span>
                    </button>
                  ))
                ) : (
                  <div style={{ padding: '24px', fontSize: '14px', color: 'var(--color-steel-mid)', textAlign: 'center' }}>
                    NO MATCHING SPECIFICATIONS OR MODELS FOUND
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
