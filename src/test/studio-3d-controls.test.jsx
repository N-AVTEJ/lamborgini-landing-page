import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('three', async () => {
  const actual = await vi.importActual('three');
  class MockWebGLRenderer {
    constructor({ canvas } = {}) {
      this.domElement = canvas || document.createElement('canvas');
      this.toneMapping = 0;
      this.toneMappingExposure = 1;
      this.outputColorSpace = '';
    }
    setPixelRatio() {}
    setSize() {}
    render() {}
    dispose() {}
  }
  return {
    ...actual,
    WebGLRenderer: MockWebGLRenderer
  };
});

vi.mock('three/examples/jsm/controls/OrbitControls.js', async () => {
  const THREE = await vi.importActual('three');
  class MockOrbitControls {
    constructor() {
      this.target = new THREE.Vector3();
      this.enableDamping = false;
      this.dampingFactor = 0;
      this.minDistance = 0;
      this.maxDistance = 0;
      this.maxPolarAngle = 0;
      this.minPolarAngle = 0;
      this.autoRotate = false;
      this.autoRotateSpeed = 0;
      this.touches = {};
    }
    addEventListener() {}
    removeEventListener() {}
    update() {}
    dispose() {}
  }
  return { OrbitControls: MockOrbitControls };
});

vi.mock('three/examples/jsm/loaders/DRACOLoader.js', () => ({
  DRACO_GLTF_CONFIG: '/draco/',
  DRACOLoader: class MockDRACOLoader {
    setDecoderPath() {}
    setWorkerLimit() {}
    dispose() {}
  }
}));

vi.mock('three/examples/jsm/loaders/GLTFLoader.js', async () => {
  const THREE = await vi.importActual('three');
  class MockGLTFLoader {
    setDRACOLoader() {}
    load(_url, onLoad) {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 4),
        new THREE.MeshStandardMaterial({ name: 'bodypaint_A__tinted' })
      );
      group.add(mesh);
      onLoad({ scene: group });
    }
  }
  return { GLTFLoader: MockGLTFLoader };
});

import StudioConfigurator from '../components/StudioConfigurator';

const EXPECTED_VIEWPOINTS = [
  '3/4 FRONT ANGLE',
  'FRONT HEADLINE',
  'SIDE PROFILE',
  'REAR EXPEDITION',
  'OVERHEAD AERIAL'
];

describe('StudioConfigurator 3D Camera Controls (Rendered DOM & WCAG 2.5.3)', () => {
  const originalWebGL = window.WebGLRenderingContext;

  beforeEach(() => {
    window.WebGLRenderingContext = function MockWebGLRenderingContext() {};
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalWebGL === undefined) {
      delete window.WebGLRenderingContext;
    } else {
      window.WebGLRenderingContext = originalWebGL;
    }
  });

  it('renders VIEW ANGLE and RESET buttons when 3D scene is ready, cycles all 5 viewpoints with WCAG 2.5.3 Label in Name, and resets cleanly', () => {
    render(<StudioConfigurator forceReducedMotion={true} />);

    // Cycle through all 5 viewpoints and wrap back to index 0
    for (let i = 0; i <= EXPECTED_VIEWPOINTS.length; i++) {
      const label = EXPECTED_VIEWPOINTS[i % EXPECTED_VIEWPOINTS.length];
      const expectedVisible = `VIEW ANGLE · ${label}`;

      const viewBtn = screen.getByRole('button', {
        name: new RegExp(`View angle · ${label.replace('/', '\\/')} — cycle 3D camera angles`, 'i')
      });

      expect(viewBtn).toHaveTextContent(expectedVisible);
      // WCAG 2.5.3 (Label in Name): accessible name must contain visible label verbatim (case-insensitive)
      expect(viewBtn.getAttribute('aria-label').toLowerCase()).toContain(expectedVisible.toLowerCase());

      if (i < EXPECTED_VIEWPOINTS.length) {
        fireEvent.click(viewBtn);
      }
    }

    // Advance once to FRONT HEADLINE, then click RESET and confirm return to 3/4 FRONT ANGLE
    const currentViewBtn = screen.getByRole('button', { name: /View angle · 3\/4 FRONT ANGLE/i });
    fireEvent.click(currentViewBtn);
    expect(screen.getByRole('button', { name: /View angle · FRONT HEADLINE/i })).toHaveTextContent(
      'VIEW ANGLE · FRONT HEADLINE'
    );

    const resetBtn = screen.getByRole('button', { name: /Reset 3D camera to default angle/i });
    expect(resetBtn).toHaveTextContent(/^RESET$/i);
    expect(resetBtn.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(resetBtn);

    const resetViewBtn = screen.getByRole('button', { name: /View angle · 3\/4 FRONT ANGLE/i });
    expect(resetViewBtn).toHaveTextContent('VIEW ANGLE · 3/4 FRONT ANGLE');
  });
});
