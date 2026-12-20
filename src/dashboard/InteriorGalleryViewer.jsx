import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from '../utils/useReducedMotion';

const INTERIOR_ANGLES = [
  {
    id: 'dash',
    label: 'DASH & CONSOLE',
    caption: 'OCTA COCKPIT · MAGNESIUM CROSS-BEAM & PIVI PRO',
    src: '/images/defender-interior-cockpit.jpg',
    alt: 'Land Rover Defender OCTA dashboard, steering wheel, and Pivi Pro center console'
  },
  {
    id: 'cluster',
    label: 'DRIVER CLUSTER',
    caption: 'DRIVER POV · INTERACTIVE DIGITAL INSTRUMENTATION',
    src: '/images/defender-cockpit-pivi-active.jpg',
    alt: 'Land Rover Defender driver point-of-view digital instrument cluster and active Pivi Pro display'
  },
  {
    id: 'threshold',
    label: 'CABIN ENTRY',
    caption: 'DOOR-OPEN THRESHOLD · EXPEDITION CABIN ACCESS',
    src: '/images/defender-cabin-threshold.jpg',
    alt: 'Land Rover Defender open driver door threshold revealing cabin interior'
  }
];

/**
 * Tap-through 3-angle Interior Gallery using existing repository cabin stills only.
 * Replaces a forced 360° interior spinner where rear/cargo panoramic angles do not yet exist.
 */
export default function InteriorGalleryViewer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartXRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const current = INTERIOR_ANGLES[activeIndex];

  const stepPrev = () => {
    setActiveIndex((prev) => (prev - 1 + INTERIOR_ANGLES.length) % INTERIOR_ANGLES.length);
  };

  const stepNext = () => {
    setActiveIndex((prev) => (prev + 1) % INTERIOR_ANGLES.length);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepNext();
    }
  };

  const handlePointerDown = (event) => {
    pointerStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (pointerStartXRef.current === null) return;
    const deltaX = event.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) {
      stepNext();
    } else {
      stepPrev();
    }
  };

  const handlePointerCancelOrLeave = () => {
    pointerStartXRef.current = null;
  };

  return (
    <div
      className="interior-gallery-stage"
      data-testid="interior-gallery-viewer"
      onKeyDown={handleKeyDown}
    >
      <div
        className="interior-gallery-frame"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancelOrLeave}
        onPointerLeave={handlePointerCancelOrLeave}
        tabIndex={0}
        role="region"
        aria-roledescription="gallery"
        aria-label={`Interior cabin gallery, angle ${activeIndex + 1} of ${INTERIOR_ANGLES.length}: ${current.label}`}
      >
        <img
          key={current.id}
          src={current.src}
          alt={current.alt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transition: prefersReducedMotion ? 'none' : 'opacity 0.25s ease'
          }}
        />

        <div className="interior-gallery-overlay-top">
          <span className="overview-hud-chip" style={{ minHeight: 'auto', padding: '6px 10px' }}>
            INTERIOR GALLERY · 0{activeIndex + 1} / 0{INTERIOR_ANGLES.length}
          </span>
        </div>

        <div className="interior-gallery-overlay-bottom">
          <div>
            <div style={{ fontSize: '14px', color: 'var(--color-pearl-white)', letterSpacing: '0.0230em' }}>
              {current.label}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
              {current.caption}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={stepPrev}
              aria-label="Previous interior angle"
              className="btn-outlined"
              style={{ minWidth: 'var(--tap-target-min)', padding: '10px 12px', color: 'var(--color-pearl-white)' }}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              aria-label="Next interior angle"
              className="btn-outlined"
              style={{ minWidth: 'var(--tap-target-min)', padding: '10px 12px', color: 'var(--color-pearl-white)' }}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Zone Tap-Through Tabs */}
      <div className="interior-gallery-tabs" role="group" aria-label="Interior cabin angles">
        {INTERIOR_ANGLES.map((angle, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={angle.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveIndex(idx)}
              className="btn-outlined"
              style={{
                flex: '1 1 140px',
                justifyContent: 'space-between',
                padding: '10px 14px',
                fontSize: '11px',
                borderColor: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-graphite-border)',
                color: isSelected ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                backgroundColor: isSelected ? 'rgba(255, 192, 0, 0.06)' : 'var(--surface-carbon-deep)'
              }}
            >
              <span>{angle.label}</span>
              <span style={{ color: 'var(--color-steel-mid)' }}>0{idx + 1}</span>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
        EXISTING STUDIO CABIN ANGLES (3/3) — REAR SEAT &amp; CARGO PHOTOGRAPHY PENDING. SWIPE OR USE ARROW KEYS.
      </div>
    </div>
  );
}
