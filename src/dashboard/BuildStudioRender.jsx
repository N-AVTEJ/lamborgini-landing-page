import React from 'react';

/**
 * Shared 2D color-tinted Defender render component.
 * Reuses the exact showroom Studio 2D asset pipeline (`/images/defender-90-studio.jpg`
 * + `/images/defender-body-mask.png` body-panel blend layers) pointed at saved build data.
 */
export default function BuildStudioRender({
  colorHex = '#ffc000',
  presetId = 'giallo-vivo',
  alt = 'Defender Studio Build',
  className = ''
}) {
  const bodyOpacity =
    presetId === 'carpathian-grey' ? 0.35 : presetId === 'fuji-white' ? 0.40 : 0.88;
  const specularOpacity = presetId === 'fuji-white' ? 0.65 : 0.45;

  return (
    <div
      className={`build-studio-render ${className}`.trim()}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#0c0c0c'
      }}
    >
      <img
        src="/images/defender-90-studio.jpg"
        alt={alt}
        className="build-studio-photo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          filter: 'contrast(1.05) brightness(1.02)'
        }}
      />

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
          maskImage: 'url(/images/defender-body-mask.png)',
          WebkitMaskImage: 'url(/images/defender-body-mask.png)',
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
          mixBlendMode: 'soft-light',
          opacity: specularOpacity,
          pointerEvents: 'none',
          maskImage: 'url(/images/defender-body-mask.png)',
          WebkitMaskImage: 'url(/images/defender-body-mask.png)',
          maskSize: 'cover',
          WebkitMaskSize: 'cover',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat'
        }}
      />
    </div>
  );
}
