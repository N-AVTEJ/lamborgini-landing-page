import * as THREE from 'three';
import { DEFENDER_PALETTE } from './defenderPalette';

export { DEFENDER_PALETTE };

export function parseSafeColor(hex, fallback = '#ffc000') {
  if (!hex || typeof hex !== 'string') return new THREE.Color(fallback);
  const trimmed = hex.trim();
  const hexRegex = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  if (!hexRegex.test(trimmed)) {
    return new THREE.Color(fallback);
  }
  try {
    const formatted = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    return new THREE.Color(formatted);
  } catch {
    return new THREE.Color(fallback);
  }
}

export function applyDefender3DPaint(materials, hex, presetId) {
  if (!materials || !materials.length) return;
  const spec = DEFENDER_PALETTE.find((s) => s.id === presetId) || {};
  const targetColor = parseSafeColor(hex);
  const targetMetalness = spec.metalness ?? 0.55;
  const targetRoughness = spec.roughness ?? 0.22;

  materials.forEach((mat) => {
    mat.color.copy(targetColor);
    mat.metalness = targetMetalness;
    mat.roughness = targetRoughness;
    mat.needsUpdate = true;
  });
}
