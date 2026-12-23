import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useScrollReveal } from '../utils/useScrollReveal';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

const editorialStories = [
  {
    id: 'defender-rally',
    date: '24 NOV 2026',
    category: 'EXPEDITION & RALLY',
    title: 'DEFENDER OCTA: RECORD TRANS-DESERT RALLY RAID ACROSS THE DAKAR CORRIDOR',
    summary: 'Special Vehicle Operations proves extreme durability with 6D Dynamics interlinked hydraulic suspension across 5,000 km of brutal wilderness.',
    body: [
      'Engineered in Solihull and calibrated across 13,960 additional extreme-terrain tests, Defender OCTA pairs a 635 PS 4.4-liter Twin-Turbo MHEV V8 with hydraulically interlinked 6D Dynamics pitch-and-roll control.',
      'Across 5,000 kilometers of washboard desert corridors, soft dune crests, and rock-strewn wadis, OCTA Mode decouples anti-roll stiffness dynamically to maximize wheel articulation while delivering dedicated off-road ABS braking calibration on loose gravel.',
      'Flared arches, upgraded Brembo 400mm front discs, and reinforced underbody armor allow teams to sustain rally-raid pace without sacrificing cabin composure.'
    ],
    image: '/images/defender-rally-expedition.jpg'
  },
  {
    id: 'tactical-luxury',
    date: '18 NOV 2026',
    category: 'MATERIAL INNOVATION',
    title: 'TACTICAL LUXURY: INSIDE THE REDESIGNED DEFENDER HIGH-DURABILITY COCKPIT',
    summary: 'Engineered with Ultrafabrics, powder-coated magnesium structural cross-beam, and integrated Pivi Pro navigation for limitless exploration.',
    body: [
      'Every touchpoint inside the Defender cabin is conceived as exposed architectural hardware rather than decorative trim. The structural magnesium cross-car beam doubles as a grab handle and rigid chassis brace.',
      'Seat bolsters feature high-durability Ultrafabrics PU and Kvadrat textile options tested for abrasion, mud, and moisture resistance, paired with Body and Soul Seat tactile audio technology on Defender OCTA.',
      'At the center of the console, the curved Pivi Pro interface surfaces ClearSight Ground View, live terrain articulation telemetry, and wade-sensing depth readouts in a single glance.'
    ],
    image: '/images/defender-interior-cockpit.jpg'
  },
  {
    id: 'solihull-heritage',
    date: '04 NOV 2026',
    category: 'HERITAGE & CLASSIC WORKS',
    title: 'SOLIHULL CLASSIC WORKS: 75 YEARS OF DEFENDER HERITAGE RESTORATION',
    summary: 'Master technicians at the Solihull historical facility restore original Series I and Defender Works V8 Trophy icons using factory heritage archives.',
    body: [
      'Inside Land Rover Classic Works near Solihull, master coachbuilders reconstruct original Series I and Classic Defender chassis using archived factory blueprints and period-correct hand-formed aluminum panels.',
      'Each Defender Works V8 Trophy commission blends authentic heritage geometry with a 405 PS 5.0-liter naturally aspirated V8, 8-speed ZF automatic transmission, and expedition-ready winch, roll cage, and heavy-duty suspension.',
      'Every restored vehicle enters the Solihull provenance ledger with full mechanical certification and direct concierge technical support.'
    ],
    image: '/images/defender-classic-heritage.jpg'
  }
];

export default function StoryGridSection() {
  const { ref: headerRevealRef, isRevealed: isHeaderRevealed } = useScrollReveal({
    threshold: 0.15,
    rootMargin: '0px 0px -16% 0px'
  });
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  const isDialogOpen = activeStoryIndex !== null;
  const activeStory = isDialogOpen ? editorialStories[activeStoryIndex] : null;

  const closeStory = useCallback(() => {
    setActiveStoryIndex(null);
    queueMicrotask(() => {
      triggerRef.current?.focus();
    });
  }, []);

  // Move initial focus to Close button only when opening the dialog (not when stepping Next/Previous story)
  useEffect(() => {
    if (!isDialogOpen) return;
    closeBtnRef.current?.focus();
  }, [isDialogOpen]);

  // Trap Tab/Shift+Tab inside the aria-modal dialog and dismiss on Escape
  useEffect(() => {
    if (!isDialogOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeStory();
        return;
      }

      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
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
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDialogOpen, closeStory]);

  return (
    <section
      id="story-grid"
      tabIndex={-1}
      className="surface-canvas"
      style={{
        width: '100%',
        backgroundColor: 'var(--surface-canvas-white)',
        color: 'var(--color-carbony-black)'
      }}
    >
      <div className="defender-container">
        {/* Signature Section Heading Block on #ffffff with Polarity Seam Reveal */}
        <div
          ref={headerRevealRef}
          className={isHeaderRevealed ? 'is-revealed' : ''}
          data-reveal-state={isHeaderRevealed ? 'revealed' : 'hidden'}
        >
          <div
            className="reveal-hairline"
            aria-hidden="true"
            style={{ backgroundColor: 'var(--color-carbony-black)', '--reveal-delay': '0ms' }}
          />
          <div className="defender-section-header">
            <div>
              <div className="reveal-mask">
                <div
                  className="reveal-line"
                  style={{
                    fontSize: '12px',
                    color: 'var(--color-steel-mid)',
                    letterSpacing: '0.0230em',
                    marginBottom: '8px',
                    '--reveal-delay': '120ms'
                  }}
                >
                  NEWS, EXPEDITIONS &amp; HERITAGE
                </div>
              </div>
              <div className="reveal-mask">
                <h2
                  className="section-title reveal-line"
                  style={{ color: 'var(--color-carbony-black)', '--reveal-delay': '240ms' }}
                >
                  NEWS &amp; STORIES
                </h2>
              </div>
            </div>

            <a
              href="#story-grid-articles"
              onClick={(e) => {
                e.preventDefault();
                triggerRef.current = e.currentTarget;
                setActiveStoryIndex(0);
              }}
              className="section-action reveal-action"
              style={{ color: 'var(--color-carbony-black)', '--reveal-delay': '380ms' }}
            >
              <span>DISCOVER EDITORIALS</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>

        {/* Three-Column Story Grid: Three equal-width columns with 24px gap, no card chrome */}
        <div id="story-grid-articles" className="story-grid-3">
          {editorialStories.map((story, idx) => (
            <article
              key={story.id}
              className="story-card-interactive"
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                padding: 0
              }}
            >
              {/* Date Stamp & Category: 10-12px UPPERCASE */}
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--color-steel-mid)',
                  letterSpacing: '0.0230em',
                  marginBottom: '10px'
                }}
              >
                {story.date} · {story.category}
              </div>

              {/* Headline: 16-27px UPPERCASE */}
              <h3
                style={{
                  fontSize: '20px',
                  lineHeight: '1.25',
                  letterSpacing: '0.0230em',
                  color: 'var(--color-carbon-deep)',
                  marginBottom: '16px',
                  minHeight: '50px',
                  fontWeight: 400
                }}
              >
                {story.title}
              </h3>

              {/* Full-bleed Photograph below headline at 0px radius */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16/10',
                  overflow: 'hidden',
                  backgroundColor: 'var(--color-marble-gray)',
                  marginBottom: '16px'
                }}
              >
                <img
                  src={story.image}
                  alt={story.title}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>

              {/* Summary text */}
              <p
                style={{
                  fontSize: '14px',
                  lineHeight: '1.5',
                  color: 'var(--color-anvil)',
                  marginBottom: '20px',
                  flex: 1
                }}
              >
                {story.summary}
              </p>

              {/* Ghost Action Button opening Editorial Reader */}
              <div>
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setActiveStoryIndex(idx);
                  }}
                  aria-label={`Read story: ${story.title}`}
                  className="btn-ghost"
                  style={{
                    fontSize: '12px',
                    color: 'var(--color-carbony-black)'
                  }}
                >
                  <span>READ STORY</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Editorial Story Reader Dialog */}
      {activeStory && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-reader-title"
          data-testid="story-reader-dialog"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeStory();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            overflowY: 'auto'
          }}
        >
          <div
            className="surface-carbon-deep"
            style={{
              width: '100%',
              maxWidth: '780px',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1px solid var(--color-graphite-border)',
              backgroundColor: 'var(--surface-carbon-deep)',
              color: 'var(--color-pearl-white)'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                padding: '16px 24px',
                borderBottom: '1px solid var(--color-graphite-border)'
              }}
            >
              <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                {activeStory.date} · {activeStory.category}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeStory}
                aria-label="Close editorial story"
                className="btn-outlined"
                style={{ padding: '8px 14px', fontSize: '11px', color: 'var(--color-pearl-white)' }}
              >
                <X size={15} aria-hidden="true" />
                <span>CLOSE</span>
              </button>
            </div>

            <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderBottom: '1px solid var(--color-graphite-border)' }}>
              <img
                src={activeStory.image}
                alt={activeStory.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3
                id="story-reader-title"
                style={{
                  fontSize: 'clamp(22px, 3vw, 32px)',
                  lineHeight: 1.15,
                  color: 'var(--color-pearl-white)',
                  fontWeight: 400
                }}
              >
                {activeStory.title}
              </h3>

              {activeStory.body.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  style={{
                    fontSize: '14px',
                    lineHeight: 1.6,
                    color: 'var(--color-pearl-white)',
                    letterSpacing: '0.0230em'
                  }}
                >
                  {paragraph}
                </p>
              ))}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingTop: '20px',
                  marginTop: '8px',
                  borderTop: '1px solid var(--color-graphite-border)'
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveStoryIndex((prev) => (prev - 1 + editorialStories.length) % editorialStories.length)
                  }
                  className="btn-outlined"
                  style={{ fontSize: '11px', padding: '10px 14px', color: 'var(--color-pearl-white)' }}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>PREVIOUS STORY</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStoryIndex((prev) => (prev + 1) % editorialStories.length)}
                  className="btn-outlined"
                  style={{ fontSize: '11px', padding: '10px 14px', color: 'var(--color-pearl-white)' }}
                >
                  <span>NEXT STORY</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
