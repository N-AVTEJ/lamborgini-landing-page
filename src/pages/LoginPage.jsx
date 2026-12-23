import React, { useState, useRef } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth, DEMO_CREDENTIALS } from '../auth/authStore';
import { useReducedMotion } from '../utils/useReducedMotion';

export default function LoginPage() {
  const { isAuthenticated, loginWithPassword, requestMagicLink, verifyMagicLink } = useAuth();
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const initialExpired =
    searchParams.get('token') === 'expired' || searchParams.get('expired') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState(
    initialExpired ? "THAT LINK'S EXPIRED. SEND A NEW ONE." : ''
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [magicLinkState, setMagicLinkState] = useState(null);

  const emailInputRef = useRef(null);
  const redirectTarget = location.state?.from || '/dashboard/overview';

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setStatusMessage('');
    setMagicLinkState(null);
    const result = loginWithPassword(email, password);
    if (!result.ok) {
      setErrorMessage(result.error);
      emailInputRef.current?.focus();
      return;
    }
    setErrorMessage('');
    navigate(redirectTarget, { replace: true });
  };

  const handleMagicLinkRequest = () => {
    setErrorMessage('');
    const result = requestMagicLink(email);
    if (!result.ok) {
      setMagicLinkState(null);
      setStatusMessage('');
      setErrorMessage(result.error);
      emailInputRef.current?.focus();
      return;
    }
    setMagicLinkState({ email: result.email, token: result.mockToken });
    setStatusMessage(`SIGN-IN LINK DISPATCHED TO ${result.email.toUpperCase()}.`);
  };

  const handleOpenMagicLink = (tokenOverride) => {
    if (!magicLinkState) return;
    const token = tokenOverride || magicLinkState.token;
    const result = verifyMagicLink(magicLinkState.email, token);
    if (!result.ok) {
      setMagicLinkState(null);
      setStatusMessage('');
      setErrorMessage(result.error);
      return;
    }
    setErrorMessage('');
    navigate(redirectTarget, { replace: true });
  };

  const handleSsoStub = (provider) => {
    setErrorMessage('');
    setMagicLinkState(null);
    setStatusMessage(
      `${provider} SIGN-IN IS STANDBY-ONLY IN THIS PREVIEW. ENTER YOUR EMAIL FOR A MAGIC LINK.`
    );
  };

  return (
    <div className="auth-page-shell">
      <a href="#login-main" className="skip-to-content">
        SKIP TO SIGN IN
      </a>

      {/* Top Portal Navigation */}
      <header className="auth-top-bar">
        <nav
          aria-label="Portal Access Navigation"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px'
          }}
        >
          <Link
            to="/"
            className="nav-control-btn"
            style={{
              gap: '10px',
              color: 'var(--color-pearl-white)',
              fontSize: '12px',
              letterSpacing: '0.0230em',
              padding: '0 8px'
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>RETURN TO SHOWROOM</span>
          </Link>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              color: 'var(--color-pearl-white)',
              fontSize: '14px',
              letterSpacing: '0.08em'
            }}
          >
            <svg width="28" height="28" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <polygon points="50,4 96,22 96,78 50,96 4,78 4,22" stroke="var(--color-pearl-white)" strokeWidth="4" fill="var(--color-carbony-black)" />
              <rect x="22" y="32" width="56" height="36" stroke="var(--color-pearl-white)" strokeWidth="3.5" fill="none" />
              <line x1="22" y1="50" x2="78" y2="50" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="42" y1="32" x2="42" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="58" y1="32" x2="58" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <circle cx="50" cy="50" r="3" fill="var(--color-giallo-vivo)" />
            </svg>
            <span>DEFENDER</span>
          </div>
        </nav>
      </header>

      {/* Full-bleed Hero Footage Background */}
      <div className="auth-bg-stage" aria-hidden="true">
        {prefersReducedMotion ? (
          <img
            src="/videos/hero-coastal-road-poster.jpg"
            alt=""
            className="auth-bg-video"
          />
        ) : (
          <video
            className="auth-bg-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/videos/hero-coastal-road-poster.jpg"
          >
            <source src="/videos/hero-coastal-road.webm" type="video/webm" />
            <source src="/videos/hero-coastal-road.mp4" type="video/mp4" />
          </video>
        )}
        <div className="auth-bg-vignette" />
      </div>

      {/* Hero-Language Floating Bottom-Left Form Stage */}
      <main id="login-main" tabIndex={-1} className="auth-stage-main">
        <div className="defender-container auth-stage-container">
          <div className="auth-form-column">
            <div
              style={{
                fontSize: '12px',
                letterSpacing: '0.0230em',
                color: 'var(--color-steel-mid)',
                marginBottom: '12px'
              }}
            >
              SOLIHULL CLIENT PORTAL · PRIVATE ACCESS
            </div>

            <h1
              style={{
                fontSize: 'clamp(44px, 5vw, 64px)',
                lineHeight: 0.95,
                letterSpacing: '0.0230em',
                color: 'var(--color-pearl-white)',
                fontWeight: 400,
                marginBottom: '14px'
              }}
            >
              ENTER YOUR GARAGE
            </h1>

            <p
              style={{
                fontSize: '14px',
                lineHeight: 1.5,
                letterSpacing: '0.0230em',
                color: 'var(--color-steel-mid)',
                marginBottom: '24px'
              }}
            >
              MANAGE COMMISSIONS, PRIVATE TEST DRIVES, AND FACTORY ALLOCATIONS.
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="auth-feedback-box is-error"
              >
                {errorMessage}
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="auth-feedback-box"
              >
                <div>{statusMessage}</div>
                {magicLinkState && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenMagicLink()}
                      className="btn-outlined"
                      style={{ padding: '10px 14px', fontSize: '11px', color: 'var(--color-pearl-white)' }}
                    >
                      OPEN SIGN-IN LINK
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenMagicLink('expired')}
                      className="btn-outlined"
                      style={{ padding: '10px 14px', fontSize: '11px', color: 'var(--color-steel-mid)' }}
                    >
                      SIMULATE EXPIRED LINK
                    </button>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label
                  htmlFor="login-email"
                  style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}
                >
                  CLIENT EMAIL
                </label>
                <input
                  ref={emailInputRef}
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="CLIENT@DEFENDER-PORTAL.COM"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label
                  htmlFor="login-password"
                  style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}
                >
                  PASSWORD
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="MINIMUM 8 CHARACTERS"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input"
                />
              </div>

              {/* Primary CTA: Magic Link (sole vivid Giallo action button on screen) */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={handleMagicLinkRequest}
                  className="btn-giallo"
                  style={{ flex: '1 1 210px', justifyContent: 'space-between' }}
                >
                  <span>SEND MAGIC LINK</span>
                  <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                </button>

                <button
                  type="submit"
                  className="btn-outlined"
                  style={{
                    flex: '1 1 180px',
                    justifyContent: 'center',
                    padding: '14px 20px',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  SIGN IN WITH PASSWORD
                </button>
              </div>
            </form>

            {/* Hairline Divider & Monochrome SSO Stubs */}
            <div
              style={{
                borderTop: '1px solid var(--color-graphite-border)',
                marginTop: '24px',
                paddingTop: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                OR CONTINUE WITH FEDERATED ACCESS (PREVIEW STUBS)
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <button
                  type="button"
                  data-sso-stub="apple"
                  onClick={() => handleSsoStub('APPLE')}
                  className="btn-outlined"
                  style={{
                    flex: '1 1 180px',
                    justifyContent: 'center',
                    padding: '12px 16px',
                    fontSize: '11px',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                  <span>CONTINUE WITH APPLE</span>
                </button>

                <button
                  type="button"
                  data-sso-stub="google"
                  onClick={() => handleSsoStub('GOOGLE')}
                  className="btn-outlined"
                  style={{
                    flex: '1 1 180px',
                    justifyContent: 'center',
                    padding: '12px 16px',
                    fontSize: '11px',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
                  </svg>
                  <span>CONTINUE WITH GOOGLE</span>
                </button>
              </div>
            </div>

            {/* Portfolio Demo Access Panel */}
            <div className="demo-access-panel" data-testid="demo-access-panel">
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--color-giallo-vivo)',
                  letterSpacing: '0.0230em',
                  marginBottom: '8px'
                }}
              >
                DEMO ACCESS · PORTFOLIO PREVIEW
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--color-pearl-white)', letterSpacing: '0.0230em', lineHeight: 1.5 }}>
                  <div>EMAIL: {DEMO_CREDENTIALS.email.toUpperCase()}</div>
                  <div style={{ color: 'var(--color-steel-mid)' }}>PASSWORD: {DEMO_CREDENTIALS.pass.toUpperCase()}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(DEMO_CREDENTIALS.email);
                    setPassword(DEMO_CREDENTIALS.pass);
                    setErrorMessage('');
                    setMagicLinkState(null);
                    setStatusMessage('DEMO CREDENTIALS LOADED. SELECT SIGN IN WITH PASSWORD OR SEND MAGIC LINK.');
                  }}
                  className="btn-outlined"
                  style={{
                    padding: '10px 14px',
                    fontSize: '11px',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  FILL DEMO CREDENTIALS
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
