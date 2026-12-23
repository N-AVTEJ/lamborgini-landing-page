import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { ArrowRight, Play, Square, Activity } from 'lucide-react';
import { defenderV8Engine } from '../utils/engineAudio';
import { useReducedMotion } from '../utils/useReducedMotion';
import { useScrollReveal } from '../utils/useScrollReveal';
import CockpitSequence from './CockpitSequence';
import AeroShowreelStage from './AeroShowreelStage';
import StageErrorBoundary from './StageErrorBoundary';
import { getDefenderModelMedia } from '../utils/defenderModelMedia';

const StudioConfigurator = lazy(() => import('./StudioConfigurator'));

const MODEL_SHOWROOM_SPECS = {
  'defender-octa': {
    id: 'defender-octa',
    name: 'DEFENDER OCTA',
    specLabel: 'PETRA COPPER SPOTLIGHT SPEC',
    aeroBadge: 'OCTA PETRA COPPER SHOWROOM SPEC',
    defaultPresetId: 'petra-copper',
    defaultHex: '#9e5633',
    power: { target: 635, subtext: '4.4L TWIN-TURBO MHEV V8 ENGINE' },
    accel: { target: 3.8, subtext: 'DYNAMIC LAUNCH MODE WITH 750 NM TORQUE' },
    topSpeed: { target: 250, subtext: '6D DYNAMICS HYDRAULIC INTERLINKED SUSPENSION' },
    wading: { target: 1000, subtext: 'CLASS-EXCLUSIVE EXTREME TERRAIN WATER FORDING' },
    redline: { target: 7200, subtext: 'TUNED TWIN-TURBO INDUCTION WITH ACTIVE EXHAUST' }
  },
  'defender-110': {
    id: 'defender-110',
    name: 'DEFENDER 110',
    specLabel: 'PANGEA GREEN EXPEDITION SPEC',
    aeroBadge: 'DEFENDER 110 SUPERCHARGED V8 SPEC',
    defaultPresetId: 'pangea-green',
    defaultHex: '#5d6b58',
    power: { target: 525, subtext: '5.0L SUPERCHARGED V8 POWERTRAIN' },
    accel: { target: 5.2, subtext: 'DUAL-SPEED TRANSFER BOX AWD LAUNCH' },
    topSpeed: { target: 240, subtext: 'ELECTRONIC AIR SUSPENSION & TERRAIN RESPONSE 2' },
    wading: { target: 900, subtext: 'ALL-TERRAIN EXPEDITION WATER FORDING' },
    redline: { target: 6500, subtext: 'SUPERCHARGED V8 WITH ACTIVE QUAD EXHAUST' }
  },
  'defender-90': {
    id: 'defender-90',
    name: 'DEFENDER 90',
    specLabel: 'TASMAN BLUE SHORT WHEELBASE SPEC',
    aeroBadge: 'DEFENDER 90 COMPACT THREE-DOOR SPEC',
    defaultPresetId: 'tasman-blue',
    defaultHex: '#3f5866',
    power: { target: 525, subtext: '5.0L SUPERCHARGED V8 POWERTRAIN' },
    accel: { target: 5.2, subtext: 'SHORT-WHEELBASE AGILE LAUNCH DYNAMICS' },
    topSpeed: { target: 240, subtext: '31° BREAKOVER GEOMETRY & AIR SUSPENSION' },
    wading: { target: 900, subtext: 'COMPACT CHASSIS WATER FORDING CAPABILITY' },
    redline: { target: 6500, subtext: 'SUPERCHARGED V8 HIGH-RESPONSE INDUCTION' }
  },
  'defender-130': {
    id: 'defender-130',
    name: 'DEFENDER 130 OUTBOUND',
    specLabel: 'FUJI WHITE EXPEDITION 130 SPEC',
    aeroBadge: 'DEFENDER 130 8-PASSENGER OUTBOUND SPEC',
    defaultPresetId: 'fuji-white',
    defaultHex: '#eef0f2',
    power: { target: 500, subtext: '5.0L V8 OUTBOUND OVERLAND POWERTRAIN' },
    accel: { target: 5.7, subtext: 'EXTENDED CHASSIS ALL-TERRAIN TRACTION' },
    topSpeed: { target: 220, subtext: '2,516L CARGO ARCHITECTURE & OVERLAND RIG' },
    wading: { target: 900, subtext: 'DEEP-WATER EXPEDITION WADE SENSING' },
    redline: { target: 6200, subtext: 'TUNED EXPEDITION TORQUE BAND & EXHAUST' }
  },
  'defender-trophy': {
    id: 'defender-trophy',
    name: 'DEFENDER WORKS TROPHY',
    specLabel: 'EASTNOR YELLOW WORKS TROPHY SPEC',
    aeroBadge: 'LIMITED WORKS V8 EXPEDITION RECREATION',
    defaultPresetId: 'eastnor-yellow',
    defaultHex: '#e0a419',
    power: { target: 405, subtext: '5.0L NATURALLY ASPIRATED WORKS V8' },
    accel: { target: 5.6, subtext: '8-SPEED ZF AUTOMATIC WORKS CALIBRATION' },
    topSpeed: { target: 170, subtext: 'INTEGRATED WINCH & EXPEDITION ROLL CAGE' },
    wading: { target: 500, subtext: 'RAISED AIR INTAKE & UNDERBODY ARMOR' },
    redline: { target: 6000, subtext: 'CLASSIC WORKS V8 ACOUSTIC TUNING' }
  }
};

// Smooth Count-Up Telemetry Metric Component
function TelemetryCard({ label, unit, subtext, targetNumber, decimals = 0 }) {
  const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
  const prefersReducedMotion = useReducedMotion();
  const shouldSkipAnimation = isTest || prefersReducedMotion;
  const [displayNumber, setDisplayNumber] = useState(shouldSkipAnimation ? targetNumber : 0);
  const cardRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(shouldSkipAnimation);

  useEffect(() => {
    if (shouldSkipAnimation || hasAnimated) return;

    let animId;
    const startVal = 0;
    const endVal = targetNumber;
    const duration = 1400; // 1.4s smooth count up
    let startTime = null;

    const runCountUp = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayNumber(current);

      if (progress < 1) {
        animId = requestAnimationFrame(runCountUp);
      } else {
        setDisplayNumber(endVal);
        setHasAnimated(true);
      }
    };

    if (typeof IntersectionObserver !== 'undefined' && cardRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0] && entries[0].isIntersecting) {
            animId = requestAnimationFrame(runCountUp);
            observer.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(cardRef.current);
      return () => {
        observer.disconnect();
        if (animId) cancelAnimationFrame(animId);
      };
    } else {
      animId = requestAnimationFrame(runCountUp);
      return () => {
        if (animId) cancelAnimationFrame(animId);
      };
    }
  }, [targetNumber, isTest, hasAnimated, shouldSkipAnimation]);

  const formattedNum = shouldSkipAnimation
    ? (decimals === 1 ? targetNumber.toFixed(1) : targetNumber.toLocaleString())
    : (decimals === 1 ? displayNumber.toFixed(1) : Math.round(displayNumber).toLocaleString());

  const fullDisplay = `${formattedNum} ${unit}`;

  return (
    <div
      ref={cardRef}
      className="telemetry-card"
      style={{
        backgroundColor: 'var(--surface-carbon-deep)',
        padding: 'var(--spacing-32)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div className="telemetry-hairline-accent" />
      <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginBottom: '8px' }}>
        {label}
      </div>
      <div
        style={{
          fontSize: '44px',
          color: 'var(--color-pearl-white)',
          lineHeight: 1,
          marginBottom: '8px',
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        {fullDisplay}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
        {subtext}
      </div>
    </div>
  );
}

export default function ShowroomSpotlightStage({ selectedModelId = 'defender-octa' } = {}) {
  const activeModelSpec = MODEL_SHOWROOM_SPECS[selectedModelId] || MODEL_SHOWROOM_SPECS['defender-octa'];
  const [spotlightMode, setSpotlightMode] = useState('theater'); // 'theater' | 'ambient' | 'stealth'
  const [currentAngle, setCurrentAngle] = useState('aero'); // 'aero' | 'cockpit' | 'studio'
  const [previousAngle, setPreviousAngle] = useState(null);
  const currentAngleRef = useRef('aero');
  const [engineRunning, setEngineRunning] = useState(false);
  const [currentRPM, setCurrentRPM] = useState(0);
  const [peakRPM, setPeakRPM] = useState(0);
  const [studioPaintOverride, setStudioPaintOverride] = useState(null);
  const studioPresetId =
    studioPaintOverride?.modelId === activeModelSpec.id
      ? studioPaintOverride.presetId
      : activeModelSpec.defaultPresetId;
  const studioColor =
    studioPaintOverride?.modelId === activeModelSpec.id
      ? studioPaintOverride.hex
      : activeModelSpec.defaultHex;
  const [hasOpenedStudio, setHasOpenedStudio] = useState(false);
  const [cockpitDoorPreload, setCockpitDoorPreload] = useState('metadata');
  const [cockpitReplayTrigger, setCockpitReplayTrigger] = useState(0);
  const switchTimerRef = useRef(null);
  const revTimerRef = useRef(null);

  // Keep currentAngleRef in sync
  useEffect(() => {
    currentAngleRef.current = currentAngle;
  }, [currentAngle]);

  // Dynamic Spotlight Beam mouse follow & ambient drift (disabled under prefers-reduced-motion)
  const prefersReducedMotion = useReducedMotion();
  const { ref: headerRevealRef, isRevealed: isHeaderRevealed } = useScrollReveal({
    threshold: 0.15,
    rootMargin: '0px 0px -16% 0px'
  });
  const [beamPos, setBeamPos] = useState({ x: 50, tilt: 0 });
  const beamPosRef = useRef({ x: 50, tilt: 0 });
  const [isHoveringStage, setIsHoveringStage] = useState(false);
  const stageRef = useRef(null);

  const angleImages = {
    aero: {
      url: '/images/defender-octa-yellow-spotlight.jpg',
      label: 'EXTERIOR 3/4 FRONT STANCE',
      badge: activeModelSpec.aeroBadge
    },
    cockpit: {
      url: '/images/defender-interior-cockpit.jpg',
      label: 'TACTICAL LUXURY COCKPIT',
      badge: 'MAGNESIUM BEAM & PIVI PRO'
    },
    studio: {
      url: getDefenderModelMedia(activeModelSpec.id).signatureImage,
      label: 'SOLIHULL STUDIO STAGE',
      badge: 'CARPATHIAN GREY SATIN FINISH'
    }
  };

  const handleSelectAngle = (newAngle) => {
    if (newAngle === 'studio') {
      setHasOpenedStudio(true);
    }
    if (newAngle === currentAngleRef.current) return;
    const prev = currentAngleRef.current;
    currentAngleRef.current = newAngle;
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
    }
    setPreviousAngle(prev);
    setCurrentAngle(newAngle);
    switchTimerRef.current = setTimeout(() => {
      setPreviousAngle(null);
      switchTimerRef.current = null;
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  // Ambient gentle beam drift when mouse is not actively hovering (no RAF loop under reduced motion)
  useEffect(() => {
    if (prefersReducedMotion || isHoveringStage) return;
    let animId;
    const startX = beamPosRef.current.x;
    const startTilt = beamPosRef.current.tilt;
    const start = performance.now();
    const driftLoop = (now) => {
      const elapsed = (now - start) / 1000;
      // Smoothly blend from where cursor exited toward the center oscillation
      const blend = Math.min(1, elapsed / 1.2);
      const targetX = 50 + Math.sin(elapsed * 0.7) * 6;
      const targetTilt = Math.sin(elapsed * 0.7) * 2.5;
      const x = startX + (targetX - startX) * blend;
      const tilt = startTilt + (targetTilt - startTilt) * blend;
      const current = { x, tilt };
      beamPosRef.current = current;
      setBeamPos(current);
      animId = requestAnimationFrame(driftLoop);
    };
    animId = requestAnimationFrame(driftLoop);
    return () => cancelAnimationFrame(animId);
  }, [isHoveringStage, prefersReducedMotion]);

  const handleStageMouseMove = (e) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(15, Math.min(85, ((e.clientX - rect.left) / rect.width) * 100));
    const tilt = ((x - 50) / 35) * 12; // tilt between -12deg and +12deg
    const nextPos = { x, tilt };
    beamPosRef.current = nextPos;
    setBeamPos(nextPos);
    setIsHoveringStage(true);
  };

  const handleStageMouseLeave = () => {
    if (prefersReducedMotion) return;
    setIsHoveringStage(false);
  };

  const handleToggleEngine = () => {
    if (engineRunning) {
      if (revTimerRef.current) {
        clearTimeout(revTimerRef.current);
        revTimerRef.current = null;
      }
      defenderV8Engine.stop();
      setEngineRunning(false);
      setCurrentRPM(0);
      setPeakRPM(0);
    } else {
      defenderV8Engine.startIdle((rpm) => {
        setCurrentRPM(rpm);
        setPeakRPM((prev) => Math.max(prev, rpm));
      });
      setEngineRunning(true);
    }
  };

  const handleRevThrottle = () => {
    if (!engineRunning) {
      defenderV8Engine.startIdle((rpm) => {
        setCurrentRPM(rpm);
        setPeakRPM((prev) => Math.max(prev, rpm));
      });
      setEngineRunning(true);
      if (revTimerRef.current) {
        clearTimeout(revTimerRef.current);
      }
      revTimerRef.current = setTimeout(() => {
        revTimerRef.current = null;
        defenderV8Engine.revEngine();
      }, 400);
    } else {
      defenderV8Engine.revEngine();
    }
  };

  useEffect(() => {
    defenderV8Engine.preloadAudioClips();
    return () => {
      if (revTimerRef.current) {
        clearTimeout(revTimerRef.current);
        revTimerRef.current = null;
      }
      defenderV8Engine.stop();
    };
  }, []);

  const isNearRedline = currentRPM >= 6800;
  const activeBeamPos = prefersReducedMotion ? { x: 50, tilt: 0 } : beamPos;

  return (
    <section
      id="showroom-spotlight"
      ref={stageRef}
      tabIndex={-1}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      aria-label="Showroom Spotlight Stage"
      className="surface-pure-black showroom-stage-wrap"
      style={{
        width: '100%',
        backgroundColor: 'var(--surface-pure-black)',
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        borderTop: '1px solid var(--color-graphite-border)',
        borderBottom: '1px solid var(--color-graphite-border)'
      }}
    >
      {/* 1. Atmospheric Ambient Stage Haze */}
      <div className="showroom-stage-haze" />

      {/* 2. Softened Downward Overhead Spotlight Beam with Dynamic Follow */}
      <div
        className={`showroom-spotlight-beam ${spotlightMode}`}
        style={{
          left: `${activeBeamPos.x}%`,
          transform: `translateX(-50%) rotate(${activeBeamPos.tilt}deg)`,
          transformOrigin: 'top center',
          transition: prefersReducedMotion
            ? 'none'
            : (isHoveringStage
              ? 'left 0.18s ease-out, transform 0.18s ease-out, opacity 0.5s ease'
              : 'opacity 0.5s ease, background 0.5s ease')
        }}
      />

      {/* 3. Soft Floor Specular Pool beneath Vehicle */}
      <div
        className="showroom-floor-pool"
        style={{
          left: `${45 + activeBeamPos.x * 0.1}%`,
          transform: `translateX(-50%) scale(${spotlightMode === 'theater' ? 1.05 : spotlightMode === 'ambient' ? 1.2 : 0.85})`,
          opacity: spotlightMode === 'stealth' ? 0.2 : 0.85,
          transition: prefersReducedMotion ? 'none' : undefined
        }}
      />

      <div className="defender-container" style={{ position: 'relative', zIndex: 10 }}>
        {/* Section Heading Block — Dark Stage Variant */}
        <div
          ref={headerRevealRef}
          className={`defender-section-header${isHeaderRevealed ? ' is-revealed' : ''}`}
          data-reveal-state={isHeaderRevealed ? 'revealed' : 'hidden'}
          style={{ paddingTop: 0, paddingBottom: 'var(--spacing-48)' }}
        >
          <div>
            <div className="reveal-mask">
              <div
                data-testid="showroom-active-model"
                className="reveal-line"
                style={{
                  fontSize: '12px',
                  color: 'var(--color-steel-mid)',
                  letterSpacing: '0.0230em',
                  marginBottom: '8px',
                  '--reveal-delay': '120ms'
                }}
              >
                {activeModelSpec.id === 'defender-octa'
                  ? 'SPECIAL VEHICLE OPERATIONS · SOLIHULL'
                  : `${activeModelSpec.name} · SOLIHULL`}
              </div>
            </div>
            <div className="reveal-mask">
              <h2
                className="section-title reveal-line"
                style={{ color: 'var(--color-pearl-white)', '--reveal-delay': '240ms' }}
              >
                SHOWROOM STAGE
              </h2>
            </div>
          </div>

          <div
            className="reveal-action"
            style={{ display: 'flex', alignItems: 'center', gap: '20px', '--reveal-delay': '380ms' }}
          >
            <span
              style={{
                fontSize: '12px',
                color: 'var(--color-steel-mid)',
                letterSpacing: '0.0230em',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: '8px',
                  height: '8px',
                  backgroundColor: 'var(--color-giallo-vivo)'
                }}
              />
              {activeModelSpec.specLabel}
            </span>
          </div>
        </div>

        <div
          className={`reveal-hairline${isHeaderRevealed ? ' is-revealed' : ''}`}
          aria-hidden="true"
          style={{
            backgroundColor: 'var(--color-steel-mid)',
            marginBottom: 'var(--spacing-32)',
            '--reveal-delay': '0ms'
          }}
        />

        {/* Theatrical Spotlight Showcase Canvas */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            backgroundColor: 'var(--surface-carbon-deep)',
            border: '1px solid var(--color-graphite-border)',
            overflow: 'hidden'
          }}
        >
          {/* Main Visual Display: Shared-Element Staging Canvas with Zero-Blank Crossfade */}
          <div
            className={`shared-staging-canvas${currentAngle === 'studio' ? ' studio-active' : ''}`}
            style={{
              position: 'relative',
              width: '100%',
              backgroundColor: 'var(--surface-pure-black)'
            }}
          >
            {/* Perspective Layer 1: AERO Exterior 3/4 Front Showreel */}
            <div
              inert={currentAngle !== 'aero'}
              aria-hidden={currentAngle !== 'aero' || undefined}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: currentAngle === 'aero' ? 1 : 0,
                transform: currentAngle === 'aero' ? 'scale(1)' : 'scale(1.025)',
                transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                pointerEvents: currentAngle === 'aero' ? 'auto' : 'none',
                zIndex: currentAngle === 'aero' ? 4 : (previousAngle === 'aero' ? 3 : 1)
              }}
            >
              <StageErrorBoundary stageName="AERO SHOWREEL STAGE">
                <AeroShowreelStage
                  isActive={currentAngle === 'aero'}
                  spotlightMode={spotlightMode}
                />
              </StageErrorBoundary>
            </div>

            {/* Perspective Layer 2: COCKPIT Scripted Sequence */}
            <div
              inert={currentAngle !== 'cockpit'}
              aria-hidden={currentAngle !== 'cockpit' || undefined}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: currentAngle === 'cockpit' ? 1 : 0,
                transform: currentAngle === 'cockpit' ? 'scale(1)' : 'scale(0.97)',
                transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                pointerEvents: currentAngle === 'cockpit' ? 'auto' : 'none',
                zIndex: currentAngle === 'cockpit' ? 4 : (previousAngle === 'cockpit' ? 3 : 1)
              }}
            >
              <StageErrorBoundary stageName="COCKPIT SEQUENCE STAGE">
                <CockpitSequence
                  isActive={currentAngle === 'cockpit'}
                  doorPreload={cockpitDoorPreload}
                  replayTrigger={cockpitReplayTrigger}
                />
              </StageErrorBoundary>
            </div>

            {/* Perspective Layer 3: STUDIO 3D Configurator (Lazy-loaded on first tab open) */}
            <div
              className={`staging-layer-studio${currentAngle === 'studio' ? ' is-active' : ''}`}
              inert={currentAngle !== 'studio'}
              aria-hidden={currentAngle !== 'studio' || undefined}
              style={{
                opacity: currentAngle === 'studio' ? 1 : 0,
                transform: currentAngle === 'studio' ? 'scale(1)' : 'scale(1.02)',
                transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
                pointerEvents: currentAngle === 'studio' ? 'auto' : 'none',
                zIndex: currentAngle === 'studio' ? 4 : (previousAngle === 'studio' ? 3 : 1)
              }}
            >
              {hasOpenedStudio && (
                <StageErrorBoundary stageName="STUDIO 3D CONFIGURATOR">
                  <Suspense
                    fallback={
                      <div
                        className="studio-suspense-fallback"
                        role="status"
                        style={{
                          width: '100%',
                          height: '100%',
                          minHeight: '300px',
                          backgroundColor: 'var(--surface-pure-black)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                          color: 'var(--color-pearl-white)',
                          fontSize: '11px',
                          letterSpacing: '0.04em'
                        }}
                      >
                        <span>LOADING SOLIHULL 3D STUDIO...</span>
                      </div>
                    }
                  >
                    <StudioConfigurator
                      modelId={activeModelSpec.id}
                      isActive={currentAngle === 'studio'}
                      currentColor={studioColor}
                      onColorChange={(hex) => {
                        setStudioPaintOverride({ modelId: activeModelSpec.id, presetId: 'custom', hex });
                      }}
                      selectedPresetId={studioPresetId}
                      onSelectPreset={(swatch) => {
                        setStudioPaintOverride({ modelId: activeModelSpec.id, presetId: swatch.id, hex: swatch.hex });
                      }}
                    />
                  </Suspense>
                </StageErrorBoundary>
              )}
            </div>

            {/* Stage Mode & Perspective Badges */}
            <div
              className={`stage-perspective-badge-wrap${currentAngle === 'cockpit' ? ' is-cockpit' : ''}`}
              style={{
                display: currentAngle === 'studio' ? 'none' : 'flex',
                gap: '12px',
                zIndex: 10,
                pointerEvents: 'none'
              }}
            >
              <div
                className="stage-perspective-badge"
                style={{
                  backgroundColor: 'rgba(24, 24, 24, 0.85)',
                  border: '1px solid var(--color-graphite-border)',
                  color: 'var(--color-pearl-white)',
                  letterSpacing: '0.0230em'
                }}
              >
                {angleImages[currentAngle].badge}
              </div>
            </div>

            {/* Live RPM Digital HUD Overlay with Peak Hold and Rev-Limit Shift Flash */}
            {engineRunning && (
              <div
                style={{
                  position: 'absolute',
                  top: '24px',
                  right: '24px',
                  backgroundColor: 'rgba(0, 0, 0, 0.90)',
                  border: isNearRedline ? '1px solid var(--color-giallo-vivo)' : '1px solid var(--color-graphite-border)',
                  padding: '14px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  zIndex: 10,
                  minWidth: '220px',
                  transition: 'border-color 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '4px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                    4.4L TWIN-TURBO V8 TELEMETRY
                  </span>
                  <span style={{ fontSize: '10px', color: 'var(--color-giallo-vivo)', letterSpacing: '0.0230em' }}>
                    PEAK: {peakRPM.toLocaleString()} RPM
                  </span>
                </div>

                {/* Rev-Limit Shift Flash Banner */}
                {isNearRedline && (
                  <div
                    className="hud-shift-alert"
                    data-reduced-motion={prefersReducedMotion ? 'true' : undefined}
                    style={{
                      marginBottom: '6px',
                      ...(prefersReducedMotion ? { animation: 'none', transition: 'none' } : {})
                    }}
                  >
                    REV LIMIT · SHIFT DEFENDER V8
                  </div>
                )}

                <div
                  style={{
                    fontSize: '34px',
                    color: isNearRedline ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                    lineHeight: 1.1,
                    fontVariantNumeric: 'tabular-nums',
                    margin: '2px 0'
                  }}
                >
                  {currentRPM.toLocaleString()} <span style={{ fontSize: '14px', color: 'var(--color-steel-mid)' }}>RPM</span>
                </div>

                {/* 16-Segment Tachometer Visualizer with Peak Hold Needle (visual bars stay static under reduced motion) */}
                <div
                  className="tach-visualizer"
                  data-reduced-motion={prefersReducedMotion ? 'true' : undefined}
                  style={{ display: 'flex', alignItems: 'flex-end', height: '20px', gap: '3px', marginTop: '4px' }}
                >
                  {(() => {
                    const peakIndex = !prefersReducedMotion && peakRPM > 0 ? Math.min(15, Math.floor(Math.max(0, peakRPM - 650) / 410)) : -1;
                    return [...Array(16)].map((_, i) => {
                      const threshold = 650 + i * 410;
                      const isActive = !prefersReducedMotion && currentRPM >= threshold;
                      const isPeak = i === peakIndex;
                      const isRedlineZone = i >= 13;

                      return (
                        <div
                          key={i}
                          style={{
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                            height: '100%'
                          }}
                        >
                          {isPeak && <div className="peak-hold-marker" />}
                          <span
                            className={`tach-bar ${isActive ? 'active' : ''}`}
                            style={{
                              backgroundColor: isRedlineZone ? 'var(--color-giallo-vivo)' : 'var(--color-pearl-white)',
                              height: prefersReducedMotion ? '6px' : (isActive ? `${6 + (i * 0.9)}px` : '4px'),
                              opacity: prefersReducedMotion ? 0.35 : (isActive ? 1 : 0.25),
                              animation: prefersReducedMotion ? 'none' : undefined,
                              transition: prefersReducedMotion ? 'none' : undefined,
                              marginRight: 0
                            }}
                          />
                        </div>
                      );
                    });
                  })()}
                </div>

                <div style={{ fontSize: '10px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em', marginTop: '6px' }}>
                  ACTIVE SPORT EXHAUST: QUAD VALVES UNLEASHED
                </div>
              </div>
            )}
          </div>

          {/* Interactive Showroom Control Bar */}
          <div
            className="showroom-control-bar"
            style={{
              backgroundColor: 'var(--color-carbony-black)',
              borderTop: '1px solid var(--color-graphite-border)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            {/* Camera / Angle Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)', marginRight: '8px' }}>
                PERSPECTIVE:
              </span>
              {Object.keys(angleImages).map((angleKey) => (
                <button
                  key={angleKey}
                  type="button"
                  aria-pressed={currentAngle === angleKey}
                  onClick={() => {
                    if (angleKey === 'cockpit') {
                      setCockpitDoorPreload('auto');
                      if (currentAngle === 'cockpit' || currentAngleRef.current === 'cockpit') {
                        setCockpitReplayTrigger((prev) => prev + 1);
                      }
                    }
                    handleSelectAngle(angleKey);
                  }}
                  onMouseEnter={angleKey === 'cockpit' ? () => setCockpitDoorPreload('auto') : undefined}
                  onFocus={angleKey === 'cockpit' ? () => setCockpitDoorPreload('auto') : undefined}
                  onTouchStart={angleKey === 'cockpit' ? () => setCockpitDoorPreload('auto') : undefined}
                  className="btn-outlined spec-chip-tactile"
                  style={{
                    padding: '8px 14px',
                    fontSize: '11px',
                    borderColor: currentAngle === angleKey ? 'var(--color-pearl-white)' : 'var(--color-graphite-border)',
                    backgroundColor: currentAngle === angleKey ? 'rgba(255,255,255,0.1)' : 'transparent',
                    color: currentAngle === angleKey ? 'var(--color-pearl-white)' : 'var(--color-steel-mid)',
                    cursor: 'pointer'
                  }}
                >
                  {angleKey.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Lighting Mode Selector */}
            <div
              className="showroom-spotlight-controls"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
            >
              <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)', marginRight: '8px' }}>
                SPOTLIGHT:
              </span>
              {[
                { key: 'theater', label: 'THEATRICAL BEAM' },
                { key: 'ambient', label: 'AMBIENT GLOW' },
                { key: 'stealth', label: 'STEALTH CONTRAST' }
              ].map((mode) => (
                <button
                  key={mode.key}
                  type="button"
                  aria-pressed={spotlightMode === mode.key}
                  onClick={() => setSpotlightMode(mode.key)}
                  className="btn-outlined spec-chip-tactile"
                  style={{
                    padding: '8px 14px',
                    fontSize: '11px',
                    borderColor: spotlightMode === mode.key ? 'var(--color-pearl-white)' : 'var(--color-graphite-border)',
                    backgroundColor: spotlightMode === mode.key ? 'rgba(255,255,255,0.1)' : 'transparent',
                    color: spotlightMode === mode.key ? 'var(--color-pearl-white)' : 'var(--color-steel-mid)',
                    cursor: 'pointer'
                  }}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {/* Engine Audio Synthesizer Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleToggleEngine}
                className="btn-outlined spec-chip-tactile"
                style={{
                  padding: '8px 18px',
                  fontSize: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  borderColor: engineRunning ? 'var(--color-pearl-white)' : 'var(--color-steel-mid)',
                  color: 'var(--color-pearl-white)',
                  cursor: 'pointer'
                }}
              >
                {engineRunning ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                <span>{engineRunning ? 'SHUTDOWN DEFENDER V8 (STOP)' : 'IGNITE DEFENDER V8 (START)'}</span>
              </button>

              {engineRunning && (
                <button
                  type="button"
                  onClick={handleRevThrottle}
                  className="btn-outlined spec-chip-tactile"
                  style={{
                    padding: '8px 18px',
                    fontSize: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderColor: 'var(--color-pearl-white)',
                    color: 'var(--color-pearl-white)',
                    cursor: 'pointer'
                  }}
                >
                  <Activity size={14} />
                  <span>REV TO 7,200 RPM</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Monolithic Telemetry Specification Panels with Smooth Count-Up Animations */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1px',
            backgroundColor: 'var(--color-graphite-border)',
            marginTop: 'var(--spacing-40)',
            border: '1px solid var(--color-graphite-border)'
          }}
        >
          <TelemetryCard
            key={`${activeModelSpec.id}-power`}
            label="COMBINED SYSTEM POWER"
            unit="PS"
            targetNumber={activeModelSpec.power.target}
            subtext={activeModelSpec.power.subtext}
          />

          <TelemetryCard
            key={`${activeModelSpec.id}-accel`}
            label="0–100 KM/H ACCELERATION"
            unit="SEC"
            targetNumber={activeModelSpec.accel.target}
            decimals={1}
            subtext={activeModelSpec.accel.subtext}
          />

          <TelemetryCard
            key={`${activeModelSpec.id}-speed`}
            label="MAXIMUM VELOCITY"
            unit="KM/H"
            targetNumber={activeModelSpec.topSpeed.target}
            subtext={activeModelSpec.topSpeed.subtext}
          />

          <TelemetryCard
            key={`${activeModelSpec.id}-wading`}
            label="WADING DEPTH CAPACITY"
            unit="MM"
            targetNumber={activeModelSpec.wading.target}
            subtext={activeModelSpec.wading.subtext}
          />

          <TelemetryCard
            key={`${activeModelSpec.id}-redline`}
            label="PEAK ENGINE REDLINE"
            unit="RPM"
            targetNumber={activeModelSpec.redline.target}
            subtext={activeModelSpec.redline.subtext}
          />
        </div>

        {/* Chassis Architecture Engineering Note */}
        <div
          style={{
            marginTop: '24px',
            padding: '24px',
            backgroundColor: 'var(--color-carbon-deep)',
            border: '1px solid var(--color-graphite-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)', marginBottom: '4px' }}>
              D7X ALL-ALUMINUM MONOCOQUE ARCHITECTURE
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)' }}>
              LIGHTWEIGHT EXTREME-STIFFNESS ALUMINUM MONOCOQUE · 29 KNM/DEG TORSIONAL RIGIDITY · 3X STRONGER THAN BODY-ON-FRAME
            </div>
          </div>
          <a href="#event-banner" className="btn-ghost" style={{ fontSize: '12px', color: 'var(--color-pearl-white)' }}>
            <span>DISCOVER D7X ARCHITECTURE</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
