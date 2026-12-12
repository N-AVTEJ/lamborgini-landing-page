import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Maximize2 } from 'lucide-react';
import { useReducedMotion } from '../utils/useReducedMotion';

function safePlay(video) {
  if (!video || typeof video.play !== 'function') return;
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  try {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch {
    // ignore synchronous play errors
  }
}

export default function AeroShowreelStage({
  isActive = true,
  spotlightMode = 'theater',
  forceMount = false,
  forceReducedMotion
}) {
  const systemReducedMotion = useReducedMotion();
  const prefersReducedMotion = forceReducedMotion !== undefined ? forceReducedMotion : systemReducedMotion;
  const disableVideo = forceReducedMotion === true;
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const [hasEnteredViewport, setHasEnteredViewport] = useState(() => {
    return forceMount || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined';
  });
  const [isInViewport, setIsInViewport] = useState(() => {
    return forceMount || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined';
  });

  const shouldMountMedia = forceMount || hasEnteredViewport;

  useEffect(() => {
    if (forceMount || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = Boolean(entry.isIntersecting);
        setIsInViewport(intersecting);
        if (intersecting) {
          setHasEnteredViewport(true);
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [forceMount]);

  useEffect(() => {
    if (disableVideo || !shouldMountMedia || !videoRef.current) return;
    if (isActive && isInViewport) {
      safePlay(videoRef.current);
    } else if (typeof videoRef.current.pause === 'function') {
      try {
        videoRef.current.pause();
      } catch {
        // ignore pause errors
      }
    }
  }, [isActive, isInViewport, disableVideo, shouldMountMedia]);

  const setVideoRef = useCallback((el) => {
    videoRef.current = el;
    if (el) {
      el.muted = true;
      el.defaultMuted = true;
      el.playsInline = true;
    }
  }, []);

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (typeof video.requestFullscreen === 'function') {
        video.requestFullscreen();
      } else if (typeof video.webkitRequestFullscreen === 'function') {
        video.webkitRequestFullscreen();
      } else if (typeof video.webkitEnterFullscreen === 'function') {
        video.webkitEnterFullscreen();
      }
    } catch {
      // ignore fullscreen errors in unsupported contexts
    }
  };

  const mediaFilter = spotlightMode === 'stealth'
    ? 'contrast(1.25) brightness(0.8)'
    : 'contrast(1.08) brightness(1.02)';

  const mediaStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    filter: mediaFilter,
    transition: prefersReducedMotion ? 'none' : 'filter 0.4s ease, transform 0.6s ease',
    display: 'block'
  };

  return (
    <div
      ref={containerRef}
      className="aero-showreel-stage"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000000'
      }}
    >
      {shouldMountMedia && !disableVideo ? (
        <>
          <video
            ref={setVideoRef}
            className="aero-showreel-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/videos/defender-aero-showreel-poster.jpg"
            onCanPlay={() => {
              if (isActive && isInViewport && videoRef.current) {
                safePlay(videoRef.current);
              }
            }}
            onLoadedData={() => {
              if (isActive && isInViewport && videoRef.current) {
                safePlay(videoRef.current);
              }
            }}
            style={mediaStyle}
          >
            <source src="/videos/defender-aero-showreel-1080p.webm" type="video/webm" />
            <source src="/videos/defender-aero-showreel-1080p.mp4" type="video/mp4" />
          </video>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Watch AERO showreel in fullscreen"
            className="btn-outlined spec-chip-tactile"
            style={{
              position: 'absolute',
              bottom: '24px',
              right: '24px',
              zIndex: 6,
              backgroundColor: 'rgba(24, 24, 24, 0.85)',
              border: '1px solid var(--color-graphite-border)',
              color: 'var(--color-pearl-white)',
              fontSize: '11px',
              fontWeight: 400,
              letterSpacing: '0.0230em',
              padding: '8px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Maximize2 size={12} color="var(--color-giallo-vivo)" />
            <span>FULLSCREEN</span>
          </button>
        </>
      ) : (
        <img
          src="/videos/defender-aero-showreel-poster.jpg"
          alt="Defender OCTA AERO Showreel"
          className="aero-showreel-poster"
          style={mediaStyle}
        />
      )}

      {/* Floor reflection gradient overlay */}
      <div className="showroom-floor-reflection" />
    </div>
  );
}
