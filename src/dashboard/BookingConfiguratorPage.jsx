import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CreditCard, ShieldCheck, Sliders } from 'lucide-react';
import { useAuth } from '../auth/authStore';
import { DEFENDER_PALETTE } from '../utils/defenderPalette';
import {
  MOCK_BOOKABLE_MODELS,
  MOCK_TRIM_PACKAGES,
  MOCK_RETAILERS,
  MOCK_RESERVATION_DEPOSIT_GBP,
  MOCK_DELIVERY_FEE_GBP,
  MOCK_CUSTOM_PAINT_FEE_GBP,
  formatGbp,
  createBookedCommission
} from '../mocks/dashboardData';
import BuildStudioRender from './BuildStudioRender';
import InteriorGalleryViewer from './InteriorGalleryViewer';
import BookingInvoice from './BookingInvoice';

const BOOKING_STEPS = [
  { id: 1, code: '01', label: 'MODEL' },
  { id: 2, code: '02', label: 'SPECIFICATION' },
  { id: 3, code: '03', label: 'REVIEW' },
  { id: 4, code: '04', label: 'RESERVATION' },
  { id: 5, code: '05', label: 'INVOICE' }
];

const PAYMENT_STUB_METHODS = [
  {
    id: 'CONCIERGE WIRE STUB',
    label: 'CONCIERGE WIRE TRANSFER (PREVIEW STUB)',
    detail: 'SIMULATED SOLIHULL ESCROW RESERVATION — NO FUNDS DEBITED.'
  },
  {
    id: 'DEMO CARD AUTHORIZATION STUB',
    label: 'DEMO CARD AUTHORIZATION (PREVIEW STUB)',
    detail: 'SIMULATED PRE-AUTHORIZATION HOLD — NO CARD DETAILS COLLECTED OR STORED.'
  }
];

export default function BookingConfiguratorPage() {
  const { session } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedModelId, setSelectedModelId] = useState(MOCK_BOOKABLE_MODELS[0].id);
  const [selectedPresetId, setSelectedPresetId] = useState(MOCK_BOOKABLE_MODELS[0].defaultPresetId);
  const [selectedColorHex, setSelectedColorHex] = useState(MOCK_BOOKABLE_MODELS[0].defaultHex);
  const [selectedColorName, setSelectedColorName] = useState(
    () =>
      DEFENDER_PALETTE.find((s) => s.id === MOCK_BOOKABLE_MODELS[0].defaultPresetId)?.name ||
      DEFENDER_PALETTE[0].name
  );
  const [selectedTrimId, setSelectedTrimId] = useState(MOCK_TRIM_PACKAGES[0].id);
  const [selectedRetailerId, setSelectedRetailerId] = useState(MOCK_RETAILERS[0].id);
  const [viewerMode, setViewerMode] = useState('exterior'); // 'exterior' | 'interior'
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_STUB_METHODS[0].id);
  const [confirmedCommission, setConfirmedCommission] = useState(null);

  const selectedModel =
    MOCK_BOOKABLE_MODELS.find((m) => m.id === selectedModelId) || MOCK_BOOKABLE_MODELS[0];
  const selectedTrim =
    MOCK_TRIM_PACKAGES.find((t) => t.id === selectedTrimId) || MOCK_TRIM_PACKAGES[0];
  const selectedRetailer =
    MOCK_RETAILERS.find((r) => r.id === selectedRetailerId) || MOCK_RETAILERS[0];
  const activeSwatchSpec = DEFENDER_PALETTE.find((s) => s.id === selectedPresetId) || null;
  const activeFinishBadge = activeSwatchSpec
    ? activeSwatchSpec.badge
    : 'SPECIAL VEHICLE OPERATIONS BESPOKE SPEC';
  const activeFinishDisplayName =
    selectedPresetId === 'custom' ? 'SV BESPOKE CUSTOM' : selectedColorName;
  const [debouncedCustomHex, setDebouncedCustomHex] = useState(selectedColorHex);

  // Debounce custom color-picker drags (~250ms) so screen readers aren't flooded on pointer move; presets derive directly
  useEffect(() => {
    if (selectedPresetId !== 'custom') return;
    const timer = setTimeout(() => {
      setDebouncedCustomHex(selectedColorHex);
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedColorHex, selectedPresetId]);

  const announcedHex = (selectedPresetId === 'custom' ? debouncedCustomHex : selectedColorHex).toUpperCase();
  const liveColorAnnouncement = `${selectedModel.name} EXTERIOR FINISH SET TO ${activeFinishDisplayName} (${announcedHex})`;

  const paintPriceGbp = selectedPresetId === 'custom' ? MOCK_CUSTOM_PAINT_FEE_GBP : 0;
  const estimatedTotalGbp =
    selectedModel.basePriceGbp + selectedTrim.priceGbp + paintPriceGbp + MOCK_DELIVERY_FEE_GBP;

  const handleSelectModel = (model) => {
    setSelectedModelId(model.id);
    const defaultSwatch =
      DEFENDER_PALETTE.find((s) => s.id === model.defaultPresetId) || DEFENDER_PALETTE[0];
    setSelectedPresetId(defaultSwatch.id);
    setSelectedColorHex(defaultSwatch.hex);
    setSelectedColorName(defaultSwatch.name);
  };

  const handleSelectSwatch = (swatch) => {
    setSelectedPresetId(swatch.id);
    setSelectedColorHex(swatch.hex);
    setSelectedColorName(swatch.name);
  };

  const handleCustomHexChange = (hexValue) => {
    setSelectedPresetId('custom');
    setSelectedColorHex(hexValue);
    setSelectedColorName(`SV BESPOKE ${hexValue.toUpperCase()}`);
  };

  const handleCompleteMockPayment = () => {
    const result = createBookedCommission({
      modelId: selectedModel.id,
      colorHex: selectedColorHex,
      colorName: selectedColorName,
      presetId: selectedPresetId,
      trimId: selectedTrim.id,
      retailerId: selectedRetailer.id,
      paymentMethod,
      buyerName: session?.name || 'DEFENDER CLIENT',
      buyerEmail: session?.email || 'CLIENT@DEFENDER-PORTAL.COM'
    });
    setConfirmedCommission(result);
    setStep(5);
  };

  return (
    <section
      aria-labelledby="booking-page-heading"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}
    >
      {/* Header Row */}
      <div
        className="no-print"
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
          <div
            style={{
              fontSize: '12px',
              color: 'var(--color-steel-mid)',
              letterSpacing: '0.0230em',
              marginBottom: '8px'
            }}
          >
            SOLIHULL BESPOKE COMMISSION · CONFIGURATOR &amp; RESERVATION
          </div>
          <h1
            id="booking-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            COMMISSION A DEFENDER
          </h1>
        </div>

        <div
          style={{
            backgroundColor: 'var(--surface-carbon-deep)',
            border: '1px solid var(--color-graphite-border)',
            padding: '10px 14px',
            fontSize: '11px',
            letterSpacing: '0.0230em',
            color: 'var(--color-pearl-white)'
          }}
        >
          ESTIMATED TOTAL: <span style={{ color: 'var(--color-giallo-vivo)' }}>{formatGbp(estimatedTotalGbp)}</span>
        </div>
      </div>

      {/* 5-Step HUD Stepper */}
      <ol className="booking-step-bar no-print" aria-label="Commission Booking Progress">
        {BOOKING_STEPS.map((item) => {
          const isCompleted = item.id < step;
          const isActive = item.id === step;
          const stateClass = isCompleted ? 'is-completed' : isActive ? 'is-active' : 'is-pending';
          return (
            <li
              key={item.id}
              className={`order-hud-step ${stateClass}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <span className="order-hud-node">{item.code}</span>
                <span
                  style={{
                    fontSize: '10px',
                    color: isActive
                      ? 'var(--color-giallo-vivo)'
                      : isCompleted
                        ? 'var(--color-pearl-white)'
                        : 'var(--color-steel-mid)'
                  }}
                >
                  {isCompleted ? 'DONE' : isActive ? 'ACTIVE' : 'PENDING'}
                </span>
              </div>
              <div className="order-hud-track" aria-hidden="true" />
              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.0230em',
                  color: isActive || isCompleted ? 'var(--color-pearl-white)' : 'var(--color-steel-mid)'
                }}
              >
                {item.label}
              </div>
            </li>
          );
        })}
      </ol>

      {/* STEP 1 — SELECT MODEL */}
      {step === 1 && (
        <div data-testid="booking-step-model" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
          <div className="booking-model-grid">
            {MOCK_BOOKABLE_MODELS.map((model) => {
              const isSelected = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  aria-pressed={isSelected}
                  data-testid={`book-model-${model.id}`}
                  onClick={() => handleSelectModel(model)}
                  className={`booking-model-card${isSelected ? ' is-selected' : ''}`}
                >
                  <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderBottom: '1px solid var(--color-graphite-border)' }}>
                    <img
                      src={model.image}
                      alt={model.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left', width: '100%' }}>
                    <div style={{ fontSize: '10px', color: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-steel-mid)' }}>
                      {model.tag}
                    </div>
                    <div style={{ fontSize: '20px', color: 'var(--color-pearl-white)', lineHeight: 1.15 }}>
                      {model.name}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
                      {model.specs.power} · {model.specs.accel} · {model.specs.topSpeed}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: '10px',
                        marginTop: '4px',
                        borderTop: '1px solid var(--color-graphite-border)',
                        fontSize: '13px',
                        color: 'var(--color-pearl-white)'
                      }}
                    >
                      <span>FROM {model.guidePrice}</span>
                      {isSelected && (
                        <span style={{ color: 'var(--color-giallo-vivo)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                          <Check size={13} aria-hidden="true" />
                          SELECTED
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setStep(2)} className="btn-giallo">
              <span>CONFIGURE EXTERIOR &amp; INTERIOR</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 — EXTERIOR (2D STUDIO RENDER) & INTERIOR GALLERY + PAINT/TRIM */}
      {step === 2 && (
        <div data-testid="booking-step-spec" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
          {/* Polite screen-reader live announcement for color/model changes (/frontend-a11y) */}
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
            data-testid="booking-color-live-status"
          >
            {liveColorAnnouncement}
          </div>
          {/* Viewer Perspective Toggle */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }} role="group" aria-label="Configurator View Mode">
              <button
                type="button"
                aria-pressed={viewerMode === 'exterior'}
                onClick={() => setViewerMode('exterior')}
                className="btn-outlined"
                style={{
                  borderColor: viewerMode === 'exterior' ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                  color: viewerMode === 'exterior' ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                  padding: '10px 16px',
                  fontSize: '12px'
                }}
              >
                EXTERIOR STUDIO
              </button>
              <button
                type="button"
                aria-pressed={viewerMode === 'interior'}
                onClick={() => setViewerMode('interior')}
                className="btn-outlined"
                style={{
                  borderColor: viewerMode === 'interior' ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                  color: viewerMode === 'interior' ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                  padding: '10px 16px',
                  fontSize: '12px'
                }}
              >
                INTERIOR GALLERY (3 ANGLES)
              </button>
            </div>

            <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
              {selectedModel.name} · {selectedColorName}
            </div>
          </div>

          <div className="booking-spec-layout">
            {/* Primary Visual Stage */}
            <div>
              {viewerMode === 'exterior' ? (
                <div
                  data-testid="booking-exterior-stage"
                  data-selected-color={selectedColorHex}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '16 / 9',
                    border: '1px solid var(--color-graphite-border)',
                    overflow: 'hidden'
                  }}
                >
                  <BuildStudioRender
                    modelId={selectedModel.id}
                    colorHex={selectedColorHex}
                    presetId={selectedPresetId}
                    alt={`${selectedModel.name} finished in ${selectedColorName}`}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      zIndex: 5,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}
                  >
                    <span className="overview-hud-chip" style={{ minHeight: 'auto', padding: '6px 10px' }}>
                      <span
                        aria-hidden="true"
                        style={{
                          width: '10px',
                          height: '10px',
                          backgroundColor: selectedColorHex,
                          border: '1px solid rgba(255, 255, 255, 0.5)',
                          display: 'inline-block'
                        }}
                      />
                      <span>{selectedColorName}</span>
                    </span>
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '12px',
                      right: '12px',
                      zIndex: 5
                    }}
                  >
                    <span className="overview-hud-chip" style={{ minHeight: 'auto', padding: '6px 10px', color: 'var(--color-steel-mid)' }}>
                      SOLIHULL MODEL STUDIO · {selectedModel.name}
                    </span>
                  </div>
                </div>
              ) : (
                <InteriorGalleryViewer />
              )}
            </div>

            {/* Paintwork & Trim Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
              <div className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  id="booking-paintwork-label"
                  style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}
                >
                  SVO EXTERIOR PAINTWORK
                </div>
                <div
                  className="booking-swatch-grid"
                  role="group"
                  aria-labelledby="booking-paintwork-label"
                  aria-describedby="booking-active-paint-spec"
                >
                  {DEFENDER_PALETTE.map((swatch) => {
                    const isSelected = selectedPresetId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-pressed={isSelected}
                        data-testid={`book-swatch-${swatch.id}`}
                        onClick={() => handleSelectSwatch(swatch)}
                        className="btn-outlined"
                        style={{
                          justifyContent: 'flex-start',
                          padding: '10px 12px',
                          fontSize: '11px',
                          borderColor: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                          color: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)'
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '14px',
                            height: '14px',
                            backgroundColor: swatch.hex,
                            border: '1px solid rgba(255, 255, 255, 0.45)',
                            flexShrink: 0
                          }}
                        />
                        <span>{swatch.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Official Finish Spec & Hex Readout (/frontend-desginv2 + /frontend-a11y) */}
                <div
                  id="booking-active-paint-spec"
                  data-testid="booking-active-paint-spec"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--color-graphite-border)',
                    fontSize: '11px',
                    letterSpacing: '0.0230em',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: '10px',
                      height: '10px',
                      backgroundColor: selectedColorHex,
                      border: '1px solid rgba(255, 255, 255, 0.5)',
                      flexShrink: 0
                    }}
                  />
                  <span>
                    {activeFinishDisplayName} · <span style={{ color: 'var(--color-steel-mid)' }}>{activeFinishBadge}</span> ·{' '}
                    {selectedColorHex.toUpperCase()}
                  </span>
                </div>

                {/* Custom Hex Picker */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--color-graphite-border)'
                  }}
                >
                  <label
                    htmlFor="booking-custom-hex"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '11px',
                      color: 'var(--color-steel-mid)'
                    }}
                  >
                    <Sliders size={14} aria-hidden="true" />
                    <span>SV BESPOKE CUSTOM HEX (+{formatGbp(MOCK_CUSTOM_PAINT_FEE_GBP)})</span>
                  </label>
                  <input
                    id="booking-custom-hex"
                    type="color"
                    aria-label="Custom bespoke paint color"
                    className="studio-color-input"
                    value={selectedColorHex}
                    onChange={(event) => handleCustomHexChange(event.target.value)}
                    style={{
                      border: '1px solid var(--color-ash-border)',
                      backgroundColor: 'transparent',
                      cursor: 'pointer'
                    }}
                  />
                </div>
              </div>

              <div className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div
                  id="booking-trim-label"
                  style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}
                >
                  TRIM &amp; EQUIPMENT PACKAGE
                </div>
                <div
                  role="group"
                  aria-labelledby="booking-trim-label"
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                {MOCK_TRIM_PACKAGES.map((trim) => {
                  const isSelected = trim.id === selectedTrimId;
                  return (
                    <button
                      key={trim.id}
                      type="button"
                      aria-pressed={isSelected}
                      data-testid={`book-trim-${trim.id}`}
                      onClick={() => setSelectedTrimId(trim.id)}
                      className="btn-outlined"
                      style={{
                        width: '100%',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        textAlign: 'left',
                        padding: '14px 16px',
                        gap: '6px',
                        borderColor: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                        backgroundColor: isSelected ? 'rgba(255, 192, 0, 0.06)' : 'transparent',
                        color: 'var(--color-pearl-white)'
                      }}
                    >
                      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '13px' }}>
                        <span>{trim.name}</span>
                        <span style={{ color: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-steel-mid)' }}>
                          {trim.priceGbp > 0 ? `+${formatGbp(trim.priceGbp)}` : 'INCLUDED'}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', lineHeight: 1.4 }}>
                        {trim.summary}
                      </div>
                    </button>
                  );
                })}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)' }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>BACK TO MODELS</span>
            </button>
            <button type="button" onClick={() => setStep(3)} className="btn-giallo">
              <span>REVIEW COMMISSION SUMMARY</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — REVIEW SUMMARY */}
      {step === 3 && (
        <div data-testid="booking-step-review" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
          <div className="booking-spec-layout">
            <div className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ width: '100%', aspectRatio: '16 / 9', border: '1px solid var(--color-graphite-border)', overflow: 'hidden' }}>
                <BuildStudioRender
                  modelId={selectedModel.id}
                  colorHex={selectedColorHex}
                  presetId={selectedPresetId}
                  alt={`${selectedModel.name} in ${selectedColorName}`}
                />
              </div>

              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-giallo-vivo)', marginBottom: '6px' }}>
                  SELECTED SPECIFICATION
                </div>
                <h2 style={{ fontSize: '28px', color: 'var(--color-pearl-white)', fontWeight: 400, marginBottom: '8px' }}>
                  {selectedModel.name}
                </h2>
                <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
                  {selectedColorName.toUpperCase().includes(selectedColorHex.toUpperCase())
                    ? selectedColorName
                    : `${selectedColorName} (${selectedColorHex.toUpperCase()})`}{' '}
                  · {selectedTrim.name} · {selectedTrim.wheels}
                </div>
              </div>

              <div className="dashboard-field">
                <label htmlFor="booking-retailer">PREFERRED HANDOVER RETAILER</label>
                <select
                  id="booking-retailer"
                  className="dashboard-select"
                  value={selectedRetailerId}
                  onChange={(event) => setSelectedRetailerId(event.target.value)}
                >
                  {MOCK_RETAILERS.map((retailer) => (
                    <option key={retailer.id} value={retailer.id}>
                      {retailer.name} — {retailer.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                COMMISSION PRICE BREAKDOWN
              </div>
              <div className="invoice-ledger">
                <div className="invoice-ledger-row">
                  <span>BASE MODEL ({selectedModel.name})</span>
                  <span>{formatGbp(selectedModel.basePriceGbp)}</span>
                </div>
                <div className="invoice-ledger-row">
                  <span>TRIM ({selectedTrim.name})</span>
                  <span>{selectedTrim.priceGbp > 0 ? formatGbp(selectedTrim.priceGbp) : 'INCLUDED'}</span>
                </div>
                <div className="invoice-ledger-row">
                  <span>PAINTWORK ({selectedColorName})</span>
                  <span>{paintPriceGbp > 0 ? formatGbp(paintPriceGbp) : 'INCLUDED'}</span>
                </div>
                <div className="invoice-ledger-row">
                  <span>SOLIHULL PREPARATION &amp; DELIVERY</span>
                  <span>{formatGbp(MOCK_DELIVERY_FEE_GBP)}</span>
                </div>
                <div className="invoice-ledger-row is-total">
                  <span>ESTIMATED COMMISSION TOTAL</span>
                  <span>{formatGbp(estimatedTotalGbp)}</span>
                </div>
                <div className="invoice-ledger-row">
                  <span>REFUNDABLE RESERVATION DEPOSIT</span>
                  <span style={{ color: 'var(--color-giallo-vivo)' }}>{formatGbp(MOCK_RESERVATION_DEPOSIT_GBP)}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)' }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>EDIT SPECIFICATION</span>
            </button>
            <button type="button" onClick={() => setStep(4)} className="btn-giallo">
              <span>CONFIRM BOOKING</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 — MOCK PAYMENT STUB */}
      {step === 4 && (
        <div data-testid="booking-step-payment" className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ borderBottom: '1px solid var(--color-graphite-border)', paddingBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--color-giallo-vivo)', marginBottom: '6px' }}>
              MOCK RESERVATION DEPOSIT · PREVIEW STUB ONLY
            </div>
            <h2 style={{ fontSize: '28px', color: 'var(--color-pearl-white)', fontWeight: 400, marginBottom: '8px' }}>
              RESERVATION DEPOSIT: {formatGbp(MOCK_RESERVATION_DEPOSIT_GBP)}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--color-steel-mid)', maxWidth: '620px' }}>
              NO LIVE PAYMENT IS PROCESSED AND NO CARD NUMBERS ARE COLLECTED OR STORED. CONFIRMING BELOW GENERATES A MOCK TRANSACTION ID, SAVES YOUR BUILD TO GARAGE, AND REGISTERS AN ENQUIRY IN ORDERS.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} role="group" aria-label="Mock Payment Method">
            {PAYMENT_STUB_METHODS.map((method) => {
              const isSelected = paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setPaymentMethod(method.id)}
                  className="btn-outlined"
                  style={{
                    width: '100%',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    textAlign: 'left',
                    padding: '16px',
                    gap: '6px',
                    borderColor: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                    backgroundColor: isSelected ? 'rgba(255, 192, 0, 0.06)' : 'transparent',
                    color: 'var(--color-pearl-white)'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                    <CreditCard size={15} aria-hidden="true" />
                    <span>{method.label}</span>
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)' }}>{method.detail}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)' }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>BACK TO SUMMARY</span>
            </button>
            <button type="button" onClick={handleCompleteMockPayment} className="btn-giallo">
              <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
              <span>COMPLETE MOCK RESERVATION</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 5 — CONFIRMATION & PRINTABLE INVOICE */}
      {step === 5 && confirmedCommission && (
        <div data-testid="booking-step-confirmation" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
          <div
            role="status"
            className="auth-feedback-box no-print"
            style={{ marginBottom: 0, borderLeftColor: 'var(--color-giallo-vivo)' }}
          >
            <div style={{ fontSize: '14px', color: 'var(--color-pearl-white)', marginBottom: '6px' }}>
              COMMISSION CONFIRMED · TRANSACTION {confirmedCommission.invoice.transactionId}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', marginBottom: '16px' }}>
              SAVED TO YOUR GARAGE AND LOGGED IN ORDERS AS ENQUIRY SENT (REF #{confirmedCommission.order.reference}).
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <Link
                to="/dashboard/garage"
                className="btn-outlined"
                style={{ color: 'var(--color-pearl-white)', padding: '10px 16px', fontSize: '12px' }}
              >
                <span>VIEW IN GARAGE</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <Link
                to="/dashboard/orders"
                className="btn-outlined"
                style={{ color: 'var(--color-pearl-white)', padding: '10px 16px', fontSize: '12px' }}
              >
                <span>TRACK IN ORDERS</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <BookingInvoice invoice={confirmedCommission.invoice} />
        </div>
      )}
    </section>
  );
}
