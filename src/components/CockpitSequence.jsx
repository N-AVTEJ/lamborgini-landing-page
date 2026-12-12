import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { useReducedMotion } from '../utils/useReducedMotion';

function safePlay(video, name = 'video') {
  if (!video || typeof video.play !== 'function') {
    console.warn(`[safePlay] ${name} is not a valid video element:`, video);
    return;
  }
  // Enforce DOM properties required by browser autoplay policies
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  try {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        console.error(`[safePlay] ${name}.play() promise rejected:`, err.name, err.message);
        // If rejected by autoplay policy, ensure muted property and retry
        if (err.name === 'NotAllowedError') {
          video.muted = true;
          video.defaultMuted = true;
          video.play().catch((retryErr) => {
            console.error(`[safePlay] ${name}.play() retry failed:`, retryErr);
          });
        }
      });
    }
  } catch (err) {
    console.error(`[safePlay] ${name}.play() threw synchronously:`, err);
  }
}

export default function CockpitSequence({
  isActive = true,
  doorPreload = 'metadata',
  forceReducedMotion,
  startStatic: propStartStatic,
  replayTrigger = 0
}) {
  const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
  const systemReducedMotion = useReducedMotion();
  const prefersReducedMotion = forceReducedMotion !== undefined ? forceReducedMotion : systemReducedMotion;
  const startStatic = propStartStatic !== undefined ? propStartStatic : (isTest || prefersReducedMotion);

  // States: 'door-open' -> 'ambient-strip' -> 'idle'
  const [phase, setPhase] = useState(prefersReducedMotion || startStatic ? 'idle' : 'door-open');
  const [showInterior, setShowInterior] = useState(prefersReducedMotion || startStatic);
  const [ambientLit, setAmbientLit] = useState(prefersReducedMotion || startStatic);

  const doorVideoRef = useRef(null);
  const interiorVideoRef = useRef(null);
  const timersRef = useRef([]);
  const prevActiveRef = useRef(isActive);
  const prevReplayTriggerRef = useRef(replayTrigger);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const triggerPowerUpSequence = useCallback(() => {
    clearAllTimers();
    setPhase('ambient-strip');

    const t1 = setTimeout(() => {
      // Ambient interior LED light strip fades in
      setAmbientLit(true);
      setPhase('idle');
    }, 600);

    timersRef.current.push(t1);
  }, [clearAllTimers]);

  // Handle cockpit-door video ended: immediately play interior video & trigger power-up
  const handleDoorEnded = useCallback(() => {
    setShowInterior(true);
    if (interiorVideoRef.current) {
      try {
        interiorVideoRef.current.currentTime = 0;
      } catch {
        // ignore seek errors on unseekable media
      }
      safePlay(interiorVideoRef.current);
    }
    triggerPowerUpSequence();
  }, [triggerPowerUpSequence]);

  // Handle cockpit-interior video ended: hold/freeze last frame into live UI state
  const handleInteriorEnded = useCallback(() => {
    if (interiorVideoRef.current) {
      try {
        interiorVideoRef.current.pause();
      } catch {
        // ignore pause errors
      }
    }
  }, []);

  const resetAndPlay = useCallback(() => {
    clearAllTimers();
    if (prefersReducedMotion) {
      setPhase('idle');
      setShowInterior(true);
      setAmbientLit(true);
      return;
    }

    setPhase('door-open');
    setShowInterior(false);
    setAmbientLit(false);

    if (doorVideoRef.current) {
      doorVideoRef.current.muted = true;
      doorVideoRef.current.defaultMuted = true;
      doorVideoRef.current.playsInline = true;
      if (doorVideoRef.current.currentTime > 0) {
        try {
          doorVideoRef.current.currentTime = 0;
        } catch (e) {
          console.warn('[CockpitSequence] Failed to reset currentTime:', e);
        }
      }
      safePlay(doorVideoRef.current, 'cockpit-door');
    }
    if (interiorVideoRef.current) {
      interiorVideoRef.current.muted = true;
      interiorVideoRef.current.defaultMuted = true;
      interiorVideoRef.current.playsInline = true;
      if (interiorVideoRef.current.currentTime > 0) {
        try {
          interiorVideoRef.current.currentTime = 0;
        } catch {
          // ignore seek errors
        }
      }
      try {
        interiorVideoRef.current.pause();
      } catch {
        // ignore pause errors
      }
    }
  }, [clearAllTimers, prefersReducedMotion]);

  // Under reduced motion: immediately snap to final cockpit-active state with zero timers or door animation
  useEffect(() => {
    if (prefersReducedMotion) {
      clearAllTimers();
      setPhase('idle');
      setShowInterior(true);
      setAmbientLit(true);
    }
  }, [prefersReducedMotion, clearAllTimers]);

  // When tab becomes inactive: pause videos and clear pending power-up timers to save CPU & battery
  useEffect(() => {
    if (!isActive) {
      clearAllTimers();
      if (doorVideoRef.current && typeof doorVideoRef.current.pause === 'function') {
        try {
          doorVideoRef.current.pause();
        } catch {
          // ignore pause errors
        }
      }
      if (interiorVideoRef.current && typeof interiorVideoRef.current.pause === 'function') {
        try {
          interiorVideoRef.current.pause();
        } catch {
          // ignore pause errors
        }
      }
    }
  }, [isActive, clearAllTimers]);

  // When tab becomes active or is clicked from another tab: reset and play cockpit-door
  useEffect(() => {
    const justBecameActive = isActive && !prevActiveRef.current;
    prevActiveRef.current = isActive;

    if (prefersReducedMotion) return;

    if (justBecameActive && !startStatic) {
      resetAndPlay();
    } else if (isActive && !startStatic && phase === 'door-open') {
      if (doorVideoRef.current) {
        safePlay(doorVideoRef.current);
      }
    }
  }, [isActive, startStatic, phase, prefersReducedMotion, resetAndPlay]);

  // Handle replay trigger from parent (e.g. clicking COCKPIT tab while already active)
  useEffect(() => {
    if (replayTrigger > prevReplayTriggerRef.current) {
      prevReplayTriggerRef.current = replayTrigger;
      resetAndPlay();
    }
  }, [replayTrigger, resetAndPlay]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const handleReplay = () => {
    resetAndPlay();
  };

  const effectivePhase = prefersReducedMotion ? 'idle' : phase;
  const effectiveShowInterior = prefersReducedMotion ? true : showInterior;
  const effectiveAmbientLit = prefersReducedMotion ? true : ambientLit;

  return (
    <div
      className="cockpit-sequence-container"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#000000'
      }}
    >
      {/* Background Media Layers: Videos or Reduced Motion Static Posters */}
      {prefersReducedMotion ? (
        <img
          src="/videos/cockpit-interior-poster.jpg"
          alt="Defender Cockpit Interior"
          className="cockpit-interior-poster"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 1
          }}
        />
      ) : (
        <>
          {/* 1. cockpit-door: plays once on COCKPIT tab click */}
          <video
            ref={(el) => {
              doorVideoRef.current = el;
              if (el) {
                el.muted = true;
                el.defaultMuted = true;
                el.playsInline = true;
              }
            }}
            className="cockpit-door-video"
            autoPlay={isActive}
            muted
            playsInline
            loop={false}
            preload={doorPreload}
            poster="/videos/cockpit-door-poster.jpg"
            onEnded={handleDoorEnded}
            onError={(e) => {
              console.error('[CockpitSequence] cockpit-door video error:', e);
              handleDoorEnded();
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: showInterior ? 0 : 1,
              pointerEvents: showInterior ? 'none' : 'auto',
              zIndex: showInterior ? 1 : 3,
              transition: 'opacity 0.45s ease'
            }}
          >
            <source src="/videos/cockpit-door.webm" type="video/webm" />
            <source src="/videos/cockpit-door.mp4" type="video/mp4" />
          </video>

          {/* 2. cockpit-interior: plays immediately after cockpit-door ends and freezes last frame */}
          <video
            ref={(el) => {
              interiorVideoRef.current = el;
              if (el) {
                el.muted = true;
                el.defaultMuted = true;
                el.playsInline = true;
              }
            }}
            className="cockpit-interior-video"
            muted
            playsInline
            loop={false}
            preload="auto"
            poster="/videos/cockpit-interior-poster.jpg"
            onEnded={handleInteriorEnded}
            onError={(e) => {
              console.error('[CockpitSequence] cockpit-interior video error:', e);
              handleInteriorEnded();
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: showInterior ? 1 : 0,
              pointerEvents: showInterior ? 'auto' : 'none',
              zIndex: 2,
              transition: 'opacity 0.45s ease'
            }}
          >
            <source src="/videos/cockpit-interior.webm" type="video/webm" />
            <source src="/videos/cockpit-interior.mp4" type="video/mp4" />
          </video>
        </>
      )}

      {/* Interior Cockpit POV Overlays (HUD, Center Screen, Ambient Strip) */}
      <div
        className="cockpit-interior-view"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: effectiveShowInterior ? 1 : 0,
          pointerEvents: effectiveShowInterior ? 'auto' : 'none',
          zIndex: 4,
          transition: prefersReducedMotion ? 'none' : 'opacity 0.45s ease'
        }}
      >
        {/* Subtle Ambient Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 60%, transparent 40%, rgba(0, 0, 0, 0.65) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Ambient Interior Light Strip under Structural Magnesium Cross Beam */}
        <div
          className="cockpit-ambient-strip"
          style={{
            position: 'absolute',
            top: '56%',
            left: '12%',
            right: '12%',
            height: '3px',
            backgroundColor: 'var(--color-giallo-vivo)',
            opacity: effectiveAmbientLit ? 0.88 : 0,
            boxShadow: effectiveAmbientLit ? '0 0 20px 4px rgba(255, 192, 0, 0.45)' : 'none',
            transition: prefersReducedMotion ? 'none' : 'opacity 0.8s ease, box-shadow 0.8s ease',
            animation: (effectiveAmbientLit && !prefersReducedMotion) ? 'cockpitAmbientBreathing 3.6s infinite ease-in-out' : 'none',
            zIndex: 9,
            pointerEvents: 'none'
          }}
        />

        {/* Footwell / Door Accent Ambience */}
        <div
          style={{
            position: 'absolute',
            bottom: '12%',
            left: '20%',
            right: '20%',
            height: '2px',
            backgroundColor: 'var(--color-giallo-vivo)',
            opacity: effectiveAmbientLit ? 0.35 : 0,
            boxShadow: effectiveAmbientLit ? '0 0 16px 2px rgba(255, 192, 0, 0.25)' : 'none',
            transition: prefersReducedMotion ? 'none' : 'opacity 0.8s ease, box-shadow 0.8s ease',
            zIndex: 9,
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* Floating Tactical Overlay: Replay Control & Spec Badges */}
      <div className="cockpit-hud-controls">
        <button
          onClick={handleReplay}
          className="btn-outlined spec-chip-tactile cockpit-replay-btn"
          title="Replay scripted cockpit power-up sequence"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            border: '1px solid var(--color-graphite-border)',
            color: 'var(--color-pearl-white)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={12} color="var(--color-giallo-vivo)" />
          <span>REPLAY SEQUENCE</span>
        </button>

        <div
          className="cockpit-status-badge"
          style={{
            backgroundColor: 'rgba(24, 24, 24, 0.85)',
            border: '1px solid var(--color-graphite-border)',
            color: 'var(--color-pearl-white)',
            letterSpacing: '0.0230em',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Zap size={11} color="var(--color-giallo-vivo)" />
          <span>{effectivePhase === 'idle' ? 'COCKPIT SYSTEM ONLINE' : `INITIALIZING · ${effectivePhase.toUpperCase()}`}</span>
        </div>
      </div>
    </div>
  );
}
