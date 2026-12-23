import React from 'react';
import { getDefenderModelMedia, computePaintBlendLayers } from '../utils/defenderModelMedia';
import { useReducedMotion } from '../utils/useReducedMotion';

/**
 * Per-model 2D Defender Studio Render component.
 * Resolves each model's exact silhouette from `defenderModelMedia.js`:
 * - Signature match: renders the native factory-painted photograph directly (zero tint artifacts).
 * - Masked models (OCTA, Defender 90): renders the model's neutral base plate + exact per-model
 *   body-panel alpha mask with luminance-aware hue/depth blending.
 * - Unmasked distinct model photography (110, 130 Outbound, Works Trophy): renders the exact model
 *   photograph cleanly with a restrained ambient studio-keylight wash (never stamping Defender 90's
 *   mask onto another silhouette).
 */
export default function BuildStudioRender({
  modelId = 'defender-octa',
  colorHex = '#9e5633',
  presetId = 'petra-copper',
  alt = 'Defender Studio Build',
  className = ''
}) {
  const prefersReducedMotion = useReducedMotion();
  const paintTransition = prefersReducedMotion
    ? 'none'
    : 'background-color 300ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease';
  const media = getDefenderModelMedia(modelId);
  const normalizedHex = (colorHex || '').toLowerCase();
  const isSignatureMatch = Boolean(
    media.signaturePresetId &&
      presetId === media.signaturePresetId &&
      media.signatureHex &&
      normalizedHex === media.signatureHex.toLowerCase()
  );

  const hasBodyMask = Boolean(media.bodyMaskImage);
  const renderMode = isSignatureMatch ? 'signature' : hasBodyMask ? 'masked' : 'ambient-wash';
  const photoSrc = renderMode === 'masked' ? media.neutralBaseImage : media.signatureImage;
  const { bodyOpacity, depthMode, depthOpacity } = computePaintBlendLayers(colorHex, presetId);

  return (
    <div
      className={`build-studio-render ${className}`.trim()}
      data-model-id={media.id}
      data-render-mode={renderMode}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: 'var(--surface-pure-black)'
      }}
    >
      <img
        src={photoSrc}
        alt={alt}
        className="build-studio-photo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          filter: 'contrast(1.04) brightness(1.01)'
        }}
      />

      {renderMode === 'masked' && (
        <>
          <div
            className="build-studio-body-tint"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: colorHex,
              mixBlendMode: 'color',
              opacity: bodyOpacity,
              pointerEvents: 'none',
              transition: paintTransition,
              maskImage: `url(${media.bodyMaskImage})`,
              WebkitMaskImage: `url(${media.bodyMaskImage})`,
              maskSize: 'cover',
              WebkitMaskSize: 'cover',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat'
            }}
          />

          <div
            className="build-studio-specular"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: colorHex,
              mixBlendMode: depthMode,
              opacity: depthOpacity,
              pointerEvents: 'none',
              transition: paintTransition,
              maskImage: `url(${media.bodyMaskImage})`,
              WebkitMaskImage: `url(${media.bodyMaskImage})`,
              maskSize: 'cover',
              WebkitMaskSize: 'cover',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat'
            }}
          />
        </>
      )}

      {renderMode === 'ambient-wash' && (
        <div
          className="build-studio-ambient-wash"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse at 50% 62%, ${colorHex} 0%, transparent 72%)`,
            mixBlendMode: 'color',
            opacity: 0.22,
            pointerEvents: 'none'
          }}
        />
      )}
    </div>
  );
}
