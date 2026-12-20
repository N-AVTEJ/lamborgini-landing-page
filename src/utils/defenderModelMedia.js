/**
 * Single source of truth for per-model Defender photography & body-panel masks.
 * Pure JS module with ZERO Three.js imports so StudioConfigurator stays strictly lazy-loaded.
 *
 * Every model (`defender-octa`, `defender-110`, `defender-90`, `defender-130`, `defender-trophy`)
 * has its own pixel-aligned neutral metallic base plate + transparent-alpha body-panel mask so
 * customers can inspect all 8 official Defender paints + Custom SV Bespoke Hex on every car.
 */
export const DEFENDER_MODEL_MEDIA = {
  'defender-octa': {
    id: 'defender-octa',
    signatureImage: '/images/studio-defender-octa-petra.jpg',
    signaturePresetId: 'petra-copper',
    signatureHex: '#9e5633',
    neutralBaseImage: '/images/studio-defender-octa-base.jpg',
    bodyMaskImage: '/images/studio-defender-octa-mask.png'
  },
  'defender-110': {
    id: 'defender-110',
    signatureImage: '/images/defender-110-hero-night.jpg',
    signaturePresetId: null,
    signatureHex: null,
    neutralBaseImage: '/images/studio-defender-110-base.jpg',
    bodyMaskImage: '/images/studio-defender-110-mask.png'
  },
  'defender-90': {
    id: 'defender-90',
    signatureImage: '/images/defender-90-studio.jpg',
    signaturePresetId: null,
    signatureHex: null,
    neutralBaseImage: '/images/defender-90-studio.jpg',
    bodyMaskImage: '/images/defender-body-mask.png'
  },
  'defender-130': {
    id: 'defender-130',
    signatureImage: '/images/defender-130-outbound.jpg',
    signaturePresetId: null,
    signatureHex: null,
    neutralBaseImage: '/images/studio-defender-130-base.jpg',
    bodyMaskImage: '/images/studio-defender-130-mask.png'
  },
  'defender-trophy': {
    id: 'defender-trophy',
    signatureImage: '/images/defender-rally-expedition.jpg',
    signaturePresetId: null,
    signatureHex: null,
    neutralBaseImage: '/images/studio-defender-trophy-base.jpg',
    bodyMaskImage: '/images/studio-defender-trophy-mask.png'
  }
};

export function getDefenderModelMedia(modelId) {
  return DEFENDER_MODEL_MEDIA[modelId] || DEFENDER_MODEL_MEDIA['defender-octa'];
}

function parseHexLuminance(hex) {
  if (!hex || typeof hex !== 'string') return 0.4;
  const clean = hex.trim().replace(/^#/, '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return 0.4;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * Luminance-aware 2-layer blend parameters for neutral metallic base plates.
 * Derives opacity consistently across both preset swatches and custom SV Bespoke hexes:
 * - Deep/dark finishes (Santorini Black, Carpathian Grey, Faroe Green, Tasman Blue, dark hex)
 *   deepen luminance via `multiply`.
 * - Bright Arctic finishes (Fuji White, bright hex) lift cleanly via `screen`.
 * - Mid chromatic finishes (Petra Copper, Eastnor Yellow, Pangea Green, mid hex) preserve
 *   metallic clearcoat sheen via `soft-light`.
 */
export function computePaintBlendLayers(colorHex, presetId) {
  const lum = parseHexLuminance(colorHex);
  const isDeepBlack = presetId === 'santorini-black' || lum < 0.14;
  const isArcticWhite = presetId === 'fuji-white' || lum > 0.78;
  const isSatinGrey = presetId === 'carpathian-grey';

  let bodyOpacity = 0.88;
  if (isDeepBlack) bodyOpacity = 0.25;
  else if (isSatinGrey) bodyOpacity = 0.36;
  else if (isArcticWhite) bodyOpacity = 0.28;

  const isDarkFinish =
    isDeepBlack ||
    isSatinGrey ||
    presetId === 'faroe-green' ||
    presetId === 'tasman-blue' ||
    lum < 0.28;

  if (isDarkFinish) {
    return {
      bodyOpacity,
      depthMode: 'multiply',
      depthOpacity: isDeepBlack ? 0.85 : 0.58
    };
  }

  if (isArcticWhite) {
    return {
      bodyOpacity,
      depthMode: 'screen',
      depthOpacity: 0.44
    };
  }

  return {
    bodyOpacity,
    depthMode: 'soft-light',
    depthOpacity: 0.52
  };
}
