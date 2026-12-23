import React, { useState } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { X } from 'lucide-react';

const LEGAL_DISCLOSURES = {
  privacy: {
    title: 'PRIVACY STATEMENT',
    body: 'THIS SHOWROOM AND CLIENT PORTAL OPERATE AS A PORTFOLIO PREVIEW. NO PERSONAL DATA, PAYMENT CREDENTIALS, OR TELEMETRY ARE TRANSMITTED TO EXTERNAL SERVERS. DEMO SESSION STATE IS SCOPED LOCALLY TO YOUR BROWSER.'
  },
  cookies: {
    title: 'COOKIE POLICY',
    body: 'ESSENTIAL BROWSER STORAGE IS USED SOLELY TO PRESERVE DEMO CLIENT PORTAL AUTHENTICATION STATE. ZERO THIRD-PARTY ADVERTISING OR ANALYTICS TRACKERS ARE LOADED.'
  },
  legal: {
    title: 'LEGAL NOTICE',
    body: 'JAGUAR LAND ROVER LIMITED · ABBEY ROAD, WHITLEY, COVENTRY CV3 4LF · SOLIHULL MANUFACTURING FACILITY, LODE LANE, WEST MIDLANDS B92 8NW. SPECIFICATIONS AND WLTP FIGURES SHOWN ARE FOR DEMONSTRATION PURPOSES.'
  },
  whistleblowing: {
    title: 'WHISTLEBLOWING & COMPLIANCE CHANNEL',
    body: 'CONFIDENTIAL GOVERNANCE AND COMPLIANCE REPORTING FOR SOLIHULL OPERATIONS IS ROUTED THROUGH INDEPENDENT ETHICS OFFICERS. IN PRODUCTION ENVIRONMENTS THIS OPENS THE DEDICATED ENCRYPTED INTAKE PORTAL.'
  }
};

export default function Footer({ onSelectModel } = {}) {
  const inRouter = useInRouterContext();
  const [activeLegalKey, setActiveLegalKey] = useState(null);

  const footerColumns = [
    {
      title: 'MODEL FAMILIES',
      links: [
        { label: 'DEFENDER OCTA V8', href: '#showroom-spotlight', modelId: 'defender-octa' },
        { label: 'DEFENDER 110 EXPEDITION', href: '#showroom-spotlight', modelId: 'defender-110' },
        { label: 'DEFENDER 90 SHORT WHEELBASE', href: '#showroom-spotlight', modelId: 'defender-90' },
        { label: 'DEFENDER 130 OUTBOUND', href: '#showroom-spotlight', modelId: 'defender-130' },
        { label: 'DEFENDER WORKS V8 TROPHY', href: '#showroom-spotlight', modelId: 'defender-trophy' },
        { label: 'SV BESPOKE COMMISSIONS', to: '/dashboard/book' }
      ]
    },
    {
      title: 'EXPEDITIONS & MOTORSPORT',
      links: [
        { label: 'DEFENDER EXPEDITION TROPHY', href: '#event-banner' },
        { label: 'DAKAR RALLY RAID PROGRAM', href: '#story-grid' },
        { label: 'TERRAIN RESPONSE 2', href: '#showroom-spotlight' },
        { label: 'ARCTIC POLAR TRIALS', href: '#event-banner' },
        { label: 'LAND ROVER EXPERIENCE ACADEMY', to: '/dashboard/test-drives' }
      ]
    },
    {
      title: 'HERITAGE & INNOVATION',
      links: [
        { label: 'SOLIHULL CLASSIC WORKS', href: '#story-grid' },
        { label: 'D7X ALUMINUM MONOCOQUE', href: '#showroom-spotlight' },
        { label: '6D DYNAMICS LAB', href: '#showroom-spotlight' },
        { label: '75 YEARS HERITAGE ARCHIVE', href: '#story-grid' },
        { label: 'SUSTAINABLE EXPLORATION ROADMAP', href: '#footer-wltp' }
      ]
    },
    {
      title: 'COMPANY & CONTACT',
      links: [
        { label: 'CORPORATE GOVERNANCE', legalKey: 'legal' },
        { label: 'SPECIAL VEHICLE OPERATIONS', href: '#showroom-spotlight' },
        { label: 'RETAILER LOCATOR', to: '/dashboard/test-drives' },
        { label: 'PRESS & MEDIA ASSETS', href: '#story-grid' },
        { label: 'SUSTAINABILITY REPORT 2026', href: '#footer-wltp' }
      ]
    }
  ];

  const activeLegal = activeLegalKey ? LEGAL_DISCLOSURES[activeLegalKey] : null;

  return (
    <footer
      id="footer"
      style={{
        backgroundColor: 'var(--surface-carbon-deep)',
        color: 'var(--color-pearl-white)',
        borderTop: '1px solid var(--color-graphite-border)',
        paddingTop: 'var(--spacing-80)',
        paddingBottom: 'var(--spacing-48)'
      }}
    >
      <div className="defender-container">
        {/* Brand Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '24px',
            paddingBottom: 'var(--spacing-40)',
            borderBottom: '1px solid var(--color-graphite-border)',
            marginBottom: 'var(--spacing-48)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Defender Geometric Shield Vector */}
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <polygon points="50,4 96,22 96,78 50,96 4,78 4,22" stroke="var(--color-pearl-white)" strokeWidth="4" fill="var(--color-carbony-black)" />
              <rect x="22" y="32" width="56" height="36" stroke="var(--color-pearl-white)" strokeWidth="3.5" fill="none" />
              <line x1="22" y1="50" x2="78" y2="50" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="42" y1="32" x2="42" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <line x1="58" y1="32" x2="58" y2="68" stroke="var(--color-pearl-white)" strokeWidth="3" />
              <circle cx="50" cy="50" r="3" fill="var(--color-giallo-vivo)" />
            </svg>
            <div>
              <div style={{ fontSize: '18px', letterSpacing: '0.08em', fontWeight: 400 }}>
                LAND ROVER DEFENDER
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                LODE LANE, SOLIHULL, WEST MIDLANDS B92 8NW, UNITED KINGDOM
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <a
              href="#showroom-spotlight"
              className="btn-outlined"
              style={{ fontSize: '11px', padding: '10px 18px' }}
            >
              BACK TO SPOTLIGHT STAGE ↑
            </a>
          </div>
        </div>

        {/* 4 Multi-Column Directory */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '32px',
            marginBottom: 'var(--spacing-64)'
          }}
        >
          {footerColumns.map((col, idx) => (
            <div key={idx}>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--color-steel-mid)',
                  letterSpacing: '0.0230em',
                  marginBottom: '16px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid var(--color-graphite-border)'
                }}
              >
                {col.title}
              </div>
              <ul style={{ listStyle: 'none' }}>
                {col.links.map((link, lIdx) => (
                  <li key={lIdx} style={{ marginBottom: '0' }}>
                    {link.to ? (
                      inRouter ? (
                        <Link
                          to={link.to}
                          className="footer-link"
                          style={{
                            fontSize: '13px',
                            color: 'var(--color-pearl-white)',
                            letterSpacing: '0.0230em'
                          }}
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.to}
                          className="footer-link"
                          style={{
                            fontSize: '13px',
                            color: 'var(--color-pearl-white)',
                            letterSpacing: '0.0230em'
                          }}
                        >
                          {link.label}
                        </a>
                      )
                    ) : link.legalKey ? (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveLegalKey((prev) => (prev === link.legalKey ? null : link.legalKey))
                        }
                        aria-expanded={activeLegalKey === link.legalKey}
                        className="footer-link"
                        style={{
                          fontSize: '13px',
                          color: 'var(--color-pearl-white)',
                          letterSpacing: '0.0230em',
                          textAlign: 'left'
                        }}
                      >
                        {link.label}
                      </button>
                    ) : (
                      <a
                        href={link.href}
                        onClick={() => {
                          if (link.modelId && onSelectModel) {
                            onSelectModel(link.modelId);
                          }
                        }}
                        className="footer-link"
                        style={{
                          fontSize: '13px',
                          color: 'var(--color-pearl-white)',
                          letterSpacing: '0.0230em'
                        }}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Official EU Fuel Consumption & CO2 Emissions Compliance Box */}
        <div
          id="footer-wltp"
          style={{
            backgroundColor: 'var(--surface-carbony)',
            border: '1px solid var(--color-graphite-border)',
            padding: '24px',
            marginBottom: 'var(--spacing-40)'
          }}
        >
          <div
            style={{
              fontSize: '11px',
              color: 'var(--color-steel-mid)',
              letterSpacing: '0.0230em',
              marginBottom: '8px'
            }}
          >
            CONSUMPTION AND EMISSIONS VALUES UNDER WLTP PROTOCOL
          </div>
          <p
            style={{
              fontSize: '11px',
              lineHeight: '1.6',
              color: 'var(--color-ash-border)',
              letterSpacing: '0.0230em'
            }}
          >
            Fuel consumption and emission figures for Defender OCTA: Combined Fuel Consumption: 11.5 l/100km; Combined CO2 Emissions: 262 g/km (WLTP). Fuel consumption figures for Defender 110 V8: Combined Fuel Consumption: 12.8 l/100km; Combined CO2 Emissions: 290 g/km (WLTP). Fuel consumption figures for Defender 90 V8: Combined Fuel Consumption: 12.6 l/100km; Combined CO2 Emissions: 285 g/km (WLTP). Fuel consumption figures for Defender 130 V8: Combined Fuel Consumption: 13.1 l/100km; Combined CO2 Emissions: 298 g/km (WLTP). Values are determined in accordance with the mandatory European measurement procedure.
          </p>
        </div>

        {/* Inline Legal & Governance Disclosure Panel */}
        {activeLegal && (
          <div
            role="status"
            data-testid="footer-legal-disclosure"
            style={{
              backgroundColor: 'var(--surface-carbony)',
              border: '1px solid var(--color-graphite-border)',
              borderLeft: '2px solid var(--color-giallo-vivo)',
              padding: '20px 24px',
              marginBottom: 'var(--spacing-32)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '16px'
            }}
          >
            <div>
              <div style={{ fontSize: '11px', color: 'var(--color-giallo-vivo)', letterSpacing: '0.0230em', marginBottom: '6px' }}>
                {activeLegal.title}
              </div>
              <p style={{ fontSize: '12px', lineHeight: 1.6, color: 'var(--color-pearl-white)', letterSpacing: '0.0230em' }}>
                {activeLegal.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveLegalKey(null)}
              aria-label="Close legal notice"
              className="nav-control-btn"
              style={{ color: 'var(--color-pearl-white)', flexShrink: 0 }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Legal & Copyright */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '11px',
            color: 'var(--color-steel-mid)',
            letterSpacing: '0.0230em'
          }}
        >
          <div>
            © 2026 DEFENDER. JAGUAR LAND ROVER LIMITED. REGISTERED IN ENGLAND. ALL RIGHTS RESERVED.
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
            {[
              { key: 'privacy', label: 'PRIVACY STATEMENT' },
              { key: 'cookies', label: 'COOKIE POLICY' },
              { key: 'legal', label: 'LEGAL NOTICE' },
              { key: 'whistleblowing', label: 'WHISTLEBLOWING' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveLegalKey((prev) => (prev === item.key ? null : item.key))}
                aria-expanded={activeLegalKey === item.key}
                className="footer-link"
                style={{
                  fontSize: '11px',
                  color: activeLegalKey === item.key ? 'var(--color-giallo-vivo)' : 'var(--color-steel-mid)'
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
