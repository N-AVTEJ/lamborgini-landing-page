import React, { useState, useEffect } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import AtmosphericHero from './AtmosphericHero';
import { useReducedMotion } from '../utils/useReducedMotion';

const heroSlides = [
  {
    id: 'defender-octa',
    eyebrow: 'MASTER OF EXTREMES',
    title: 'DEFENDER OCTA',
    subtitle: 'THE MOST POWERFUL & CAPABLE DEFENDER EVER BUILT — 635 PS TWIN-TURBO V8',
    mediaType: 'image',
    image: '/images/defender-octa-yellow-spotlight.jpg',
    actionText: 'EXPLORE DEFENDER OCTA',
    targetSection: '#showroom-spotlight',
    glowHotspots: [
      { left: '34%', top: '54%', size: 180, color: 'rgba(255, 248, 220, 0.22)' },
      { left: '56%', top: '52%', size: 160, color: 'rgba(255, 192, 0, 0.16)' }
    ]
  },
  {
    id: 'defender-110',
    eyebrow: 'UNSTOPPABLE BY DESIGN',
    title: 'DEFENDER 110',
    subtitle: 'PURPOSEFUL GEOMETRY, 525 PS SUPERCHARGED V8 AND WORLD-CONQUERING 4X4',
    mediaType: 'video',
    webmSrc: '/videos/hero-coastal-road.webm',
    videoSrc: '/videos/hero-coastal-road.mp4',
    poster: '/videos/hero-coastal-road-poster.jpg',
    image: '/images/defender-110-hero-night.jpg',
    actionText: 'DISCOVER DEFENDER 110',
    targetSection: '#models',
    glowHotspots: [
      { left: '38%', top: '56%', size: 170, color: 'rgba(255, 250, 235, 0.24)' },
      { left: '60%', top: '55%', size: 170, color: 'rgba(255, 250, 235, 0.20)' },
      { left: '22%', top: '42%', size: 120, color: 'rgba(255, 192, 0, 0.12)' }
    ]
  }
];

export default function HeroStage({ forceReducedMotion } = {}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const systemReducedMotion = useReducedMotion();
  const prefersReducedMotion = forceReducedMotion !== undefined ? forceReducedMotion : systemReducedMotion;
  const effectiveScrollY = prefersReducedMotion ? 0 : scrollY;

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Scroll-linked parallax across background, midground atmospheric depth, and foreground typography
  useEffect(() => {
    const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
    if (isTest || prefersReducedMotion) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [prefersReducedMotion]);

  const slide = heroSlides[currentSlide];

  return (
    <section
      aria-label="Hero Stage"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: 'var(--color-carbony-black)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        paddingTop: '64px' // navbar offset
      }}
    >
      {/* Background Atmospheric Imagery Layer 1: Video on Slide 1 + Atmospheric Parallax/Ken Burns */}
      {heroSlides.map((item, index) => (
        <AtmosphericHero
          key={item.id}
          mediaType={item.mediaType || 'image'}
          src={item.mediaType === 'video' ? (item.webmSrc || item.videoSrc) : item.image}
          mp4Src={item.mediaType === 'video' ? item.videoSrc : undefined}
          poster={item.poster || item.image}
          alt={item.title}
          isActive={index === currentSlide}
          slideDurationMs={6000}
          scrollY={effectiveScrollY}
          prefersReducedMotion={prefersReducedMotion}
          allowVideoUnderReducedMotion={forceReducedMotion !== true}
          glowHotspots={item.glowHotspots}
        />
      ))}

      {/* Midground Atmospheric Depth & Lighting Highlight Layer 2: Medium-rate Parallax */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          transform: prefersReducedMotion ? 'none' : `translate3d(0, ${effectiveScrollY * 0.18}px, 0)`,
          background: 'radial-gradient(ellipse at 70% 40%, rgba(255, 192, 0, 0.08) 0%, transparent 60%)',
          zIndex: 2,
          willChange: prefersReducedMotion ? 'auto' : 'transform'
        }}
      />

      {/* Foreground Content Stage Layer 3: Subtle counter-rate Parallax */}
      <div
        className="defender-container"
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          paddingBottom: '80px',
          transform: prefersReducedMotion ? 'none' : `translate3d(0, ${effectiveScrollY * 0.06}px, 0)`,
          willChange: prefersReducedMotion ? 'auto' : 'transform'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            width: '100%',
            flexWrap: 'wrap',
            gap: '32px'
          }}
        >
          {/* Content Column: Max 50% viewport width with sleek reveal */}
          <div key={slide.id} className={prefersReducedMotion ? undefined : 'animate-monolithic-reveal'} style={{ maxWidth: '640px', width: '100%' }}>
            {/* Eyebrow Label: 12-16px Defender Condensed UPPERCASE */}
            <div
              style={{
                fontSize: '14px',
                letterSpacing: '0.0230em',
                lineHeight: '1.5',
                color: 'var(--color-pearl-white)',
                marginBottom: '16px',
                textTransform: 'uppercase'
              }}
            >
              {slide.eyebrow}
            </div>

            {/* Monolithic Display Headline: 80-120px UPPERCASE, line-height 0.92 */}
            <h1
              style={{
                fontSize: 'clamp(80px, 8.5vw, 120px)',
                lineHeight: 0.92,
                letterSpacing: '0.0230em',
                color: 'var(--color-pearl-white)',
                marginBottom: '20px',
                textTransform: 'uppercase'
              }}
            >
              {slide.title}
            </h1>

            {/* Subtitle / Spec statement */}
            <p
              style={{
                fontSize: 'clamp(14px, 2vw, 18px)',
                lineHeight: 1.35,
                letterSpacing: '0.0230em',
                color: 'var(--color-pearl-white)',
                marginBottom: '32px',
                textTransform: 'uppercase'
              }}
            >
              {slide.subtitle}
            </p>

            {/* Giallo Action Button — Sole vivid yellow element on this screen */}
            <div>
              <a
                href={slide.targetSection}
                className="btn-giallo"
                style={{
                  fontSize: '14px',
                  padding: '16px 24px'
                }}
              >
                <span>{slide.actionText}</span>
                <ArrowRight size={16} strokeWidth={2} />
              </a>
            </div>
          </div>

          {/* Carousel Navigation Pips, Slide Counter & Hexagonal Pause Button anchored bottom-right */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              paddingBottom: '8px'
            }}
          >
            {/* Monolithic Slide Counter */}
            <div
              aria-live="polite"
              style={{
                fontSize: '12px',
                letterSpacing: '0.0230em',
                color: 'var(--color-pearl-white)',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{`0${currentSlide + 1}`}</span>
              <span style={{ color: 'var(--color-steel-mid)', margin: '0 6px' }}>/</span>
              <span style={{ color: 'var(--color-steel-mid)' }}>{`0${heroSlides.length}`}</span>
            </div>

            {/* Horizontal short lines with smooth 6s linear progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="hero-pip-btn"
                >
                  <span
                    style={{
                      position: 'relative',
                      display: 'block',
                      width: '40px',
                      height: '2px',
                      backgroundColor: 'rgba(255, 255, 255, 0.28)',
                      overflow: 'hidden'
                    }}
                  >
                    {idx === currentSlide && (
                      <span
                        key={`pip-${currentSlide}`}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          bottom: 0,
                          width: '100%',
                          backgroundColor: 'var(--color-pearl-white)',
                          animation: prefersReducedMotion ? 'none' : 'heroPipProgress 6s linear forwards',
                          animationPlayState: isPaused ? 'paused' : 'running'
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            {/* Hexagonal Pause Button outlined in pearl white */}
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? "Resume Carousel" : "Pause Carousel"}
              aria-label={isPaused ? "Play slide carousel" : "Pause slide carousel"}
              className="hero-pause-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              {/* Hexagon outline SVG */}
              <svg width="44" height="44" viewBox="0 0 40 40" style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
                <polygon
                  points="20,2 36,11 36,29 20,38 4,29 4,11"
                  stroke="var(--color-pearl-white)"
                  strokeWidth="1.5"
                  fill="transparent"
                />
              </svg>
              <span style={{ position: 'relative', zIndex: 2, color: 'var(--color-pearl-white)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-center editorial scroll indicator */}
      <a
        href="#models"
        className="hero-scroll-cue"
        aria-label="Scroll to explore models"
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '44px',
          minWidth: '44px',
          padding: '4px 8px',
          gap: '8px',
          color: 'var(--color-pearl-white)',
          fontSize: '10px',
          letterSpacing: '0.0230em',
          opacity: prefersReducedMotion ? 0.78 : Math.max(0, 0.78 * (1 - effectiveScrollY / 140)),
          pointerEvents: !prefersReducedMotion && effectiveScrollY > 120 ? 'none' : 'auto'
        }}
      >
        <span>SCROLL TO EXPLORE</span>
        <span
          className="hero-scroll-line"
          style={{
            width: '1px',
            height: '24px',
            backgroundColor: 'var(--color-pearl-white)',
            display: 'block',
            transformOrigin: 'top center',
            animation: prefersReducedMotion ? 'none' : 'heroScrollLine 2.4s ease-in-out infinite'
          }}
        />
      </a>
    </section>
  );
}
