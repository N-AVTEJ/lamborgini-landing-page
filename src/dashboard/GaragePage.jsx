import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, Scale, Send, X } from 'lucide-react';
import { getDashboardSnapshot } from '../mocks/dashboardData';
import BuildStudioRender from './BuildStudioRender';

const COMPARISON_ATTRIBUTES = [
  { key: 'colorName', label: 'PAINTWORK', getValue: (b) => b.colorName },
  { key: 'trim', label: 'TRIM SPECIFICATION', getValue: (b) => b.trim },
  { key: 'powertrain', label: 'POWERTRAIN', getValue: (b) => b.specs.powertrain },
  { key: 'power', label: 'SYSTEM POWER', getValue: (b) => b.specs.power },
  { key: 'accel', label: '0–100 KM/H', getValue: (b) => b.specs.accel },
  { key: 'topSpeed', label: 'MAX VELOCITY', getValue: (b) => b.specs.topSpeed },
  { key: 'wading', label: 'WADING DEPTH', getValue: (b) => b.specs.wading },
  { key: 'wheels', label: 'WHEELS', getValue: (b) => b.specs.wheels },
  { key: 'guidePrice', label: 'GUIDE PRICE', getValue: (b) => b.specs.guidePrice }
];

export default function GaragePage({ dataOverride }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const snapshot =
    dataOverride ||
    getDashboardSnapshot({
      empty: params.get('empty') === '1'
    });

  const { savedBuilds } = snapshot;
  const [selectedIds, setSelectedIds] = useState([]);
  const [enquiredIds, setEnquiredIds] = useState({});

  const toggleCompare = (buildId) => {
    setSelectedIds((prev) => {
      if (prev.includes(buildId)) {
        return prev.filter((id) => id !== buildId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, buildId];
    });
  };

  const handleConvertToEnquiry = (buildId) => {
    setEnquiredIds((prev) => (prev[buildId] ? prev : { ...prev, [buildId]: true }));
  };

  const selectedBuilds = savedBuilds.filter((b) => selectedIds.includes(b.id));

  return (
    <section aria-labelledby="garage-page-heading" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}>
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '16px',
          borderBottom: '1px solid var(--color-graphite-border)',
          paddingBottom: 'var(--spacing-24)'
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginBottom: '8px' }}>
            BESPOKE CONFIGURATIONS · SAVED BUILDS
          </div>
          <h1
            id="garage-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            GARAGE
          </h1>
        </div>

        {savedBuilds.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <div
              data-testid="garage-compare-counter"
              style={{
                backgroundColor: 'var(--surface-carbon-deep)',
                border: '1px solid var(--color-graphite-border)',
                padding: '10px 14px',
                fontSize: '11px',
                letterSpacing: '0.0230em',
                color: selectedIds.length > 0 ? 'var(--color-giallo-vivo)' : 'var(--color-steel-mid)'
              }}
            >
              COMPARE SELECTION: {selectedIds.length} / 3
            </div>
            <Link to="/dashboard/book" className="btn-giallo">
              <span>NEW COMMISSION</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Empty State */}
      {savedBuilds.length === 0 ? (
        <div className="dashboard-empty-stage" data-testid="garage-empty-state">
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              lineHeight: 1.05,
              color: 'var(--color-pearl-white)',
              fontWeight: 400,
              marginBottom: '14px'
            }}
          >
            YOUR GARAGE IS EMPTY
          </h2>
          <p
            style={{
              maxWidth: '520px',
              fontSize: '15px',
              lineHeight: 1.5,
              color: 'var(--color-steel-mid)',
              marginBottom: '28px'
            }}
          >
            SAVE CONFIGURATIONS FROM THE SOLIHULL STUDIO TO COMPARE SPECIFICATIONS SIDE-BY-SIDE OR SUBMIT AN ENQUIRY.
          </p>
          <div>
            <Link to="/#showroom-spotlight" className="btn-giallo">
              <span>LAUNCH STUDIO CONFIGURATOR</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Saved Builds Cards Grid */}
          <div className="garage-build-grid" data-testid="garage-build-grid">
            {savedBuilds.map((build) => {
              const isSelected = selectedIds.includes(build.id);
              const isCompareDisabled = !isSelected && selectedIds.length >= 3;
              const isEnquired = Boolean(enquiredIds[build.id]);

              return (
                <article
                  key={build.id}
                  data-testid={`garage-card-${build.id}`}
                  className={`garage-build-card${isSelected ? ' is-selected' : ''}`}
                >
                  <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderBottom: '1px solid var(--color-graphite-border)' }}>
                    <BuildStudioRender
                      modelId={build.modelId}
                      colorHex={build.colorHex}
                      presetId={build.presetId}
                      alt={`${build.modelName} in ${build.colorName}`}
                    />
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
                    <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                      SAVED {build.savedDaysAgo} {build.savedDaysAgo === 1 ? 'DAY' : 'DAYS'} AGO · {build.savedDateLabel}
                    </div>

                    <div>
                      <h2
                        style={{
                          fontSize: '24px',
                          lineHeight: 1.15,
                          color: 'var(--color-pearl-white)',
                          fontWeight: 400,
                          marginBottom: '8px'
                        }}
                      >
                        {build.modelName}
                      </h2>

                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '12px',
                          color: 'var(--color-steel-mid)',
                          letterSpacing: '0.0230em'
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '10px',
                            height: '10px',
                            backgroundColor: build.colorHex,
                            border: '1px solid rgba(255, 255, 255, 0.45)',
                            flexShrink: 0
                          }}
                        />
                        <span>{build.colorName} · {build.trim}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid var(--color-graphite-border)',
                        fontSize: '12px',
                        color: 'var(--color-pearl-white)'
                      }}
                    >
                      <span>{build.specs.power} · {build.specs.accel}</span>
                      <span style={{ color: 'var(--color-steel-mid)' }}>{build.specs.guidePrice}</span>
                    </div>

                    {isEnquired && (
                      <div
                        role="status"
                        data-testid={`enquiry-confirmation-${build.id}`}
                        className="auth-feedback-box"
                        style={{ marginBottom: 0, borderLeftColor: 'var(--color-giallo-vivo)', padding: '10px 12px', fontSize: '11px' }}
                      >
                        ENQUIRY REGISTERED · REF #SVO-{build.id.toUpperCase()} — CONCIERGE DESK NOTIFIED.
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: 'auto', paddingTop: '6px' }}>
                      <button
                        type="button"
                        onClick={() => toggleCompare(build.id)}
                        disabled={isCompareDisabled}
                        aria-pressed={isSelected}
                        aria-label={isSelected ? `Comparing ${build.modelName} — remove from comparison` : `Compare ${build.modelName}`}
                        className="btn-outlined"
                        style={{
                          flex: '1 1 150px',
                          justifyContent: 'center',
                          padding: '10px 12px',
                          fontSize: '11px',
                          borderColor: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                          color: isSelected
                            ? 'var(--color-giallo-vivo)'
                            : isCompareDisabled
                              ? 'var(--color-steel-mid)'
                              : 'var(--color-pearl-white)',
                          opacity: isCompareDisabled ? 0.5 : 1,
                          cursor: isCompareDisabled ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {isSelected ? <Check size={13} aria-hidden="true" /> : <Scale size={13} aria-hidden="true" />}
                        <span>{isSelected ? 'COMPARING' : 'COMPARE'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConvertToEnquiry(build.id)}
                        aria-label={isEnquired ? `Enquiry sent for ${build.modelName}` : `Convert ${build.modelName} to enquiry`}
                        className="btn-outlined"
                        style={{
                          flex: '1 1 170px',
                          justifyContent: 'center',
                          padding: '10px 12px',
                          fontSize: '11px',
                          borderColor: isEnquired ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                          color: isEnquired ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)'
                        }}
                      >
                        {isEnquired ? <Check size={13} aria-hidden="true" /> : <Send size={13} aria-hidden="true" />}
                        <span>{isEnquired ? 'ENQUIRY SENT' : 'CONVERT TO ENQUIRY'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Side-by-Side Attribute-Row Comparison Panel */}
          {selectedBuilds.length > 0 && (
            <div className="garage-compare-panel" data-testid="garage-compare-panel" aria-label="Side-by-side Build Comparison">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '20px 24px',
                  borderBottom: '1px solid var(--color-graphite-border)'
                }}
              >
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-giallo-vivo)', letterSpacing: '0.0230em', marginBottom: '4px' }}>
                    SIDE-BY-SIDE COMPARISON ({selectedBuilds.length} / 3)
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                    {selectedBuilds.length < 2
                      ? 'SELECT AT LEAST ONE MORE SAVED BUILD ABOVE TO COMPARE SPECIFICATIONS.'
                      : 'COMPARING SELECTED DEFENDER SPECIFICATIONS ACROSS KEY ATTRIBUTES.'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="btn-outlined"
                  style={{ padding: '10px 14px', fontSize: '11px', color: 'var(--color-pearl-white)' }}
                >
                  <X size={13} aria-hidden="true" />
                  <span>CLEAR COMPARISON</span>
                </button>
              </div>

              {selectedBuilds.length >= 2 && (
                <div className="garage-compare-scroll">
                  <div
                    className="garage-compare-matrix"
                    style={{
                      '--compare-cols': selectedBuilds.length
                    }}
                  >
                    {/* Header Attribute Row */}
                    <div className="garage-compare-row is-header">
                      <div className="garage-compare-label">SPECIFICATION</div>
                      {selectedBuilds.map((build) => (
                        <div key={build.id} className="garage-compare-value" style={{ color: 'var(--color-pearl-white)' }}>
                          <span
                            aria-hidden="true"
                            style={{
                              width: '10px',
                              height: '10px',
                              backgroundColor: build.colorHex,
                              border: '1px solid rgba(255, 255, 255, 0.45)',
                              display: 'inline-block',
                              marginRight: '8px'
                            }}
                          />
                          {build.modelName}
                        </div>
                      ))}
                    </div>

                    {/* Attribute Comparison Rows */}
                    {COMPARISON_ATTRIBUTES.map((attr) => (
                      <div key={attr.key} className="garage-compare-row">
                        <div className="garage-compare-label">{attr.label}</div>
                        {selectedBuilds.map((build) => (
                          <div key={build.id} className="garage-compare-value">
                            {attr.getValue(build)}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
