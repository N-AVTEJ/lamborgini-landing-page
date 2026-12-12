import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../utils/useReducedMotion';

/**
 * Reusable AtmosphericHero wrapper.
 * Renders depth-separated parallax layers, continuous subtle Ken Burns scale creep,
 * drifting upper-sky cloud atmosphere, and radial headlight/window glow pulses in image mode.
 * Designed so swapping mediaType="image" -> mediaType="video" is a one-line change.
 */
export default function AtmosphericHero({
  mediaType = 'image',
  src,
  mp4Src,
  poster,
  alt = '',
  isActive = false,
  slideDurationMs = 6000,
  scrollY = 0,
  prefersReducedMotion: prefersReducedMotionProp,
  allowVideoUnderReducedMotion,
  glowHotspots = []
}) {
  const systemReducedMotion = useReducedMotion();
  const prefersReducedMotion = prefersReducedMotionProp !== undefined
    ? prefersReducedMotionProp
    : systemReducedMotion;
  const videoRef = useRef(null);
  const canPlayVideoUnderReducedMotion =
    allowVideoUnderReducedMotion !== undefined
      ? allowVideoUnderReducedMotion
      : prefersReducedMotionProp !== true;
  const useVideoElement = mediaType === 'video' && (canPlayVideoUnderReducedMotion || !prefersReducedMotion);

  const safePlay = (el) => {
    if (!el || typeof el.play !== 'function') return;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    try {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // ignore play errors
    }
  };

  useEffect(() => {
    if (!useVideoElement || !videoRef.current) return;
    const el = videoRef.current;
    if (isActive) {
      safePlay(el);
    } else if (typeof el.pause === 'function') {
      try {
        el.pause();
      } catch {
        // ignore pause errors
      }
    }
  }, [useVideoElement, isActive]);

  const fallbackPosterSrc = poster || src;

  return (
    <div
      className="atmospheric-hero-slide"
      aria-label={alt || undefined}
      style={{
        position: 'absolute',
        inset: 0,
        opacity: isActive ? 1 : 0,
        transition: prefersReducedMotion ? 'none' : 'opacity 0.8s ease-in-out',
        zIndex: isActive ? 2 : 1,
        pointerEvents: 'none',
        overflow: 'hidden'
      }}
    >
      {useVideoElement ? (
        <video
          ref={(el) => {
            videoRef.current = el;
            if (el) {
              el.muted = true;
              el.defaultMuted = true;
              el.playsInline = true;
            }
          }}
          className="atmospheric-hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload={isActive ? 'auto' : 'metadata'}
          poster={fallbackPosterSrc}
          onCanPlay={() => {
            if (isActive && videoRef.current) safePlay(videoRef.current);
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `translate3d(0, ${scrollY * 0.25}px, 0)`,
            willChange: 'transform'
          }}
        >
          {src && (
            <source
              src={src}
              type={src.endsWith('.webm') ? 'video/webm' : 'video/mp4'}
            />
          )}
          {mp4Src && <source src={mp4Src} type="video/mp4" />}
        </video>
      ) : (
        <>
          {/* Foreground / Vehicle & Road Layer: Faster scroll parallax + Continuous Ken Burns */}
          <div
            className={`atmospheric-hero-fg-layer ${isActive && !prefersReducedMotion ? 'atmospheric-ken-burns' : ''}`}
            style={{
              position: 'absolute',
              inset: 0,
              transform: prefersReducedMotion ? 'none' : `translate3d(0, ${scrollY * 0.34}px, 0)`,
              willChange: prefersReducedMotion ? 'auto' : 'transform'
            }}
          >
            <div
              className="atmospheric-ken-burns-inner"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${fallbackPosterSrc})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                animationName: isActive && !prefersReducedMotion ? 'atmosphericKenBurns' : 'none',
                animationDuration: `${slideDurationMs}ms`,
                animationTimingFunction: 'linear',
                animationIterationCount: 'infinite',
                animationFillMode: 'both'
              }}
            />
          </div>

          {/* Sky / Upper Horizon Background Layer: Slower scroll parallax + feathered blend + subtle idle drift */}
          {!prefersReducedMotion && (
            <div
              className="atmospheric-hero-bg-layer"
              style={{
                position: 'absolute',
                inset: 0,
                maskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.9) 28%, rgba(0, 0, 0, 0) 56%)',
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.9) 28%, rgba(0, 0, 0, 0) 56%)',
                transform: `translate3d(0, ${scrollY * 0.14}px, 0)`,
                willChange: 'transform',
                pointerEvents: 'none'
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: `url(${fallbackPosterSrc})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  animation: isActive ? 'atmosphericSkyDrift 18s ease-in-out infinite alternate' : 'none'
                }}
              />
            </div>
          )}
        </>
      )}

      {/* Atmosphere Overlays: Drifting Clouds & Headlight/Window Glow Pulses */}
      {!prefersReducedMotion && (
        <>
          <div
            className="atmospheric-cloud-layer"
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: '-15%',
              width: '130%',
              height: '58%',
              backgroundImage: [
                'radial-gradient(ellipse 36% 24% at 22% 32%, rgba(255, 255, 255, 0.12) 0%, transparent 72%)',
                'radial-gradient(ellipse 42% 28% at 58% 24%, rgba(220, 228, 236, 0.10) 0%, transparent 70%)',
                'radial-gradient(ellipse 30% 22% at 84% 38%, rgba(255, 255, 255, 0.09) 0%, transparent 74%)'
              ].join(', '),
              animation: 'atmosphericCloudDrift 28s linear infinite',
              pointerEvents: 'none',
              zIndex: 3
            }}
          />

          {glowHotspots.map((spot, idx) => {
            const size = spot.size || 160;
            const color = spot.color || 'rgba(255, 240, 200, 0.22)';
            return (
              <div
                key={idx}
                className="atmospheric-glow-hotspot"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: spot.left,
                  top: spot.top,
                  width: `${size}px`,
                  height: `${size}px`,
                  transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(circle, ${color} 0%, rgba(255, 192, 0, 0.06) 42%, transparent 72%)`,
                  mixBlendMode: 'screen',
                  animation: `atmosphericGlowPulse ${3.4 + idx * 0.35}s ease-in-out infinite`,
                  animationDelay: `${idx * 0.4}s`,
                  pointerEvents: 'none',
                  zIndex: 4
                }}
              />
            );
          })}
        </>
      )}

      {/* Dark Contrast Vignette for Crisp White Monolithic Typography */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, rgba(24, 24, 24, 0.88) 0%, rgba(24, 24, 24, 0.42) 48%, rgba(0, 0, 0, 0.2) 100%), linear-gradient(to top, rgba(24, 24, 24, 0.96) 0%, transparent 40%)',
          zIndex: 5,
          pointerEvents: 'none'
        }}
      />
    </div>
  );
}
