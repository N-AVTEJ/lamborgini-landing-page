/**
 * Single source of truth for per-model Defender photography & body-panel masks.
 * Pure JS module with ZERO Three.js imports so StudioConfigurator stays strictly lazy-loaded.
 *
 * When additional Nano Banana Solihull studio plates & body masks are added for
 * 110 / 130 / Works Trophy, updating the paths below activates pixel-masked body
 * recoloring with zero component code changes.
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
    signaturePresetId: 'pangea-green',
    signatureHex: '#5d6b58',
    neutralBaseImage: '/images/defender-110-hero-night.jpg',
    bodyMaskImage: null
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
    signaturePresetId: 'fuji-white',
    signatureHex: '#eef0f2',
    neutralBaseImage: '/images/defender-130-outbound.jpg',
    bodyMaskImage: null
  },
  'defender-trophy': {
    id: 'defender-trophy',
    signatureImage: '/images/defender-rally-expedition.jpg',
    signaturePresetId: 'eastnor-yellow',
    signatureHex: '#e0a419',
    neutralBaseImage: '/images/defender-rally-expedition.jpg',
    bodyMaskImage: null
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
 * Luminance-aware 2-layer blend parameters for neutral metallic studio base plates.
 * Ensures dark paints (Santorini Black, Faroe Green, Carpathian Grey, Tasman Blue)
 * genuinely deepen luminance via `multiply`, Arctic Fuji White lifts via `screen`,
 * and rich chromatic paints keep clearcoat metallic luster via `soft-light`.
 */
export function computePaintBlendLayers(colorHex, presetId) {
  const lum = parseHexLuminance(colorHex);

  let bodyOpacity = 0.88;
  if (presetId === 'santorini-black') bodyOpacity = 0.25;
  else if (presetId === 'carpathian-grey') bodyOpacity = 0.36;
  else if (presetId === 'fuji-white') bodyOpacity = 0.28;

  const isDarkFinish =
    presetId === 'santorini-black' ||
    presetId === 'carpathian-grey' ||
    presetId === 'faroe-green' ||
    presetId === 'tasman-blue' ||
    lum < 0.28;

  if (isDarkFinish) {
    return {
      bodyOpacity,
      depthMode: 'multiply',
      depthOpacity: presetId === 'santorini-black' ? 0.85 : 0.58
    };
  }

  if (presetId === 'fuji-white' || lum > 0.78) {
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
