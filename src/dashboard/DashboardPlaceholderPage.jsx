import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DashboardPlaceholderPage({ item }) {
  return (
    <section
      aria-labelledby={`dash-heading-${item.id}`}
      className="dashboard-placeholder"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-32)'
      }}
    >
      <div
        style={{
          borderBottom: '1px solid var(--color-graphite-border)',
          paddingBottom: 'var(--spacing-24)'
        }}
      >
        <div
          style={{
            fontSize: '12px',
            color: 'var(--color-steel-mid)',
            letterSpacing: '0.0230em',
            marginBottom: 'var(--spacing-8)'
          }}
        >
          {item.eyebrow}
        </div>
        <h1
          id={`dash-heading-${item.id}`}
          style={{
            fontSize: 'clamp(36px, 5vw, 54px)',
            lineHeight: 1.05,
            letterSpacing: '0.0230em',
            color: 'var(--color-pearl-white)',
            fontWeight: 400,
            marginBottom: 'var(--spacing-16)'
          }}
        >
          {item.label}
        </h1>
        <p
          style={{
            maxWidth: '640px',
            fontSize: '16px',
            lineHeight: 1.5,
            letterSpacing: '0.0230em',
            color: 'var(--color-pearl-white)'
          }}
        >
          {item.summary}
        </p>
      </div>

      <div className="dashboard-status-grid">
        <div className="dashboard-status-cell">
          <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginBottom: '8px' }}>
            MODULE ROUTE
          </div>
          <div style={{ fontSize: '18px', color: 'var(--color-pearl-white)', letterSpacing: '0.0230em' }}>
            {item.path.toUpperCase()}
          </div>
        </div>

        <div className="dashboard-status-cell">
          <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginBottom: '8px' }}>
            PORTAL SHELL STATUS
          </div>
          <div style={{ fontSize: '18px', color: 'var(--color-giallo-vivo)', letterSpacing: '0.0230em' }}>
            ACTIVE · PHASE 1
          </div>
        </div>

        <div className="dashboard-status-cell">
          <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginBottom: '8px' }}>
            LIVE DATA FEED
          </div>
          <div style={{ fontSize: '18px', color: 'var(--color-pearl-white)', letterSpacing: '0.0230em' }}>
            QUEUED FOR NEXT PHASE
          </div>
        </div>
      </div>

      <div>
        <Link to="/" className="btn-outlined" style={{ color: 'var(--color-pearl-white)' }}>
          <span>RETURN TO SHOWROOM STAGE</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
