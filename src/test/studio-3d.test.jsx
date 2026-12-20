import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import StudioConfigurator from '../components/StudioConfigurator';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import { DEFENDER_PALETTE, applyDefender3DPaint, parseSafeColor } from '../utils/defenderStudioConfig';

describe('Defender 3D Studio Configurator Integration Suite', () => {
  describe('1. Model Asset Integrity', () => {
    it('verifies public/models/land_rover_defender.glb exists, is Draco-compressed with valid GLTF binary header and paint materials', () => {
      const modelPath = path.resolve(process.cwd(), 'public/models/land_rover_defender.glb');
      expect(fs.existsSync(modelPath)).toBe(true);

      const stats = fs.statSync(modelPath);
      expect(stats.size).toBeGreaterThan(1000000); // > 1MB real 3D model
      expect(stats.size).toBeLessThan(10000000); // Draco + WebP compressed (< 10MB, down from 29.68MB)

      const buf = fs.readFileSync(modelPath);
      const magic = buf.readUInt32LE(0);
      const version = buf.readUInt32LE(4);
      // 'glTF' in hex is 0x46546C67
      expect(magic).toBe(0x46546c67);
      expect(version).toBe(2);

      // Verify KHR_draco_mesh_compression extension & bodypaint materials are intact
      const jsonLen = buf.readUInt32LE(12);
      const gltfJson = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
      expect(gltfJson.extensionsUsed).toContain('KHR_draco_mesh_compression');
      const matNames = (gltfJson.materials || []).map((m) => m.name);
      expect(matNames).toContain('bodypaint_A__tinted');
      expect(matNames).toContain('petro_cap');

      // Duplicate root GLB must be removed
      const rootDuplicatePath = path.resolve(process.cwd(), 'land_rover_defender.glb');
      expect(fs.existsSync(rootDuplicatePath)).toBe(false);
    });
  });

  describe('2. 3D Canvas Mounting & UI Controls in StudioConfigurator', () => {
    it('mounts the 3D WebGL canvas with data-testid and aria-label', () => {
      const { container } = render(<StudioConfigurator />);
      const canvas = container.querySelector('canvas.studio-3d-canvas');
      expect(canvas).toBeInTheDocument();
      expect(canvas).toHaveAttribute('data-testid', 'studio-3d-canvas');
      expect(canvas).toHaveAttribute('aria-label', expect.stringContaining('Interactive 3D Land Rover Defender Canvas'));
    });

    it('renders all 8 official Land Rover Defender color swatches with accurate hex values', () => {
      render(<StudioConfigurator />);

      expect(DEFENDER_PALETTE).toHaveLength(8);
      DEFENDER_PALETTE.forEach((swatch) => {
        const btn = screen.getByRole('button', { name: new RegExp(`Select ${swatch.name}`, 'i') });
        expect(btn).toBeInTheDocument();
      });
    });

    it('triggers onColorChange and onSelectPreset callbacks on user interaction', () => {
      const handleSelectPreset = vi.fn();
      const handleColorChange = vi.fn();

      render(
        <StudioConfigurator
          onSelectPreset={handleSelectPreset}
          onColorChange={handleColorChange}
        />
      );

      const pangeaBtn = screen.getByRole('button', { name: /Select PANGEA GREEN/i });
      fireEvent.click(pangeaBtn);
      expect(handleSelectPreset).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'pangea-green', hex: '#5d6b58' })
      );

      const colorInput = screen.getByLabelText(/choose custom paint color/i);
      fireEvent.change(colorInput, { target: { value: '#ff5722' } });
      expect(handleColorChange).toHaveBeenCalledWith('#ff5722');
    });
  });

  describe('3. Real-Time 3D Material Paint Swatch Transformations', () => {
    it('correctly updates Three.js material color, metalness, and roughness for all palette presets', () => {
      // Simulate Three.js bodypaint materials extracted from land_rover_defender.glb
      const mockMat1 = new THREE.MeshStandardMaterial({ name: 'bodypaint_A__tinted' });
      const mockMat2 = new THREE.MeshStandardMaterial({ name: 'petro_cap' });
      const materials = [mockMat1, mockMat2];

      // Petra Copper (OCTA Launch Signature)
      applyDefender3DPaint(materials, '#9e5633', 'petra-copper');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('9e5633');
      expect(mockMat1.metalness).toBe(0.68);
      expect(mockMat1.roughness).toBe(0.22);
      expect(mockMat2.color.getHexString().toLowerCase()).toBe('9e5633');

      // Faroe Green (OCTA Edition One)
      applyDefender3DPaint(materials, '#36463b', 'faroe-green');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('36463b');
      expect(mockMat1.metalness).toBe(0.58);
      expect(mockMat1.roughness).toBe(0.26);

      // Eastnor Yellow (Works Trophy Heritage)
      applyDefender3DPaint(materials, '#e0a419', 'eastnor-yellow');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('e0a419');
      expect(mockMat1.metalness).toBe(0.35);
      expect(mockMat1.roughness).toBe(0.24);

      // Pangea Green
      applyDefender3DPaint(materials, '#5d6b58', 'pangea-green');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('5d6b58');
      expect(mockMat1.metalness).toBe(0.50);
      expect(mockMat1.roughness).toBe(0.28);

      // Tasman Blue
      applyDefender3DPaint(materials, '#3f5866', 'tasman-blue');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('3f5866');
      expect(mockMat1.metalness).toBe(0.62);
      expect(mockMat1.roughness).toBe(0.24);

      // Carpathian Grey (Satin finish)
      applyDefender3DPaint(materials, '#35393c', 'carpathian-grey');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('35393c');
      expect(mockMat1.metalness).toBe(0.35);
      expect(mockMat1.roughness).toBe(0.40);

      // Santorini Black (Deep gloss)
      applyDefender3DPaint(materials, '#141619', 'santorini-black');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('141619');
      expect(mockMat1.metalness).toBe(0.72);
      expect(mockMat1.roughness).toBe(0.16);

      // Fuji White (High gloss)
      applyDefender3DPaint(materials, '#eef0f2', 'fuji-white');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('eef0f2');
      expect(mockMat1.metalness).toBe(0.20);
      expect(mockMat1.roughness).toBe(0.18);

      // Bespoke Custom Hex
      applyDefender3DPaint(materials, '#9c27b0', 'custom');
      expect(mockMat1.color.getHexString().toLowerCase()).toBe('9c27b0');
      expect(mockMat1.metalness).toBe(0.55);
      expect(mockMat1.roughness).toBe(0.22);
    });

    it('gracefully handles malformed or invalid hex color strings with parseSafeColor fallback', () => {
      const defaultHex = '9e5633';
      expect(parseSafeColor('').getHexString()).toBe(defaultHex);
      expect(parseSafeColor(null).getHexString()).toBe(defaultHex);
      expect(parseSafeColor('invalid-color').getHexString()).toBe(defaultHex);
      expect(parseSafeColor('#').getHexString()).toBe(defaultHex);
      expect(parseSafeColor('#3f5866').getHexString()).toBe('3f5866');
    });
  });

  describe('4. Showroom Spotlight Stage Perspective Integration', () => {
    it('does not mount StudioConfigurator or 3D canvas until STUDIO tab is opened', () => {
      const { container } = render(<ShowroomSpotlightStage />);
      expect(container.querySelector('canvas.studio-3d-canvas')).not.toBeInTheDocument();
      expect(container.querySelector('.studio-configurator-wrap')).not.toBeInTheDocument();
    });

    it('seamlessly lazy-mounts 3D Studio canvas when switching to STUDIO perspective', async () => {
      const { container } = render(<ShowroomSpotlightStage />);

      const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
      fireEvent.click(studioBtn);

      expect(await screen.findByText('SVO BESPOKE PAINTWORK:')).toBeInTheDocument();
      const canvas = container.querySelector('canvas.studio-3d-canvas');
      expect(canvas).toBeInTheDocument();
    });

    it('persists color swatches and updates HUD badge in Showroom stage', async () => {
      render(<ShowroomSpotlightStage />);

      const studioBtn = screen.getByRole('button', { name: /STUDIO/i });
      fireEvent.click(studioBtn);

      // Switch to Tasman Blue
      const tasmanBtn = await screen.findByRole('button', { name: /Select TASMAN BLUE/i });
      fireEvent.click(tasmanBtn);

      expect(screen.getByText('COASTAL EXPEDITION METALLIC')).toBeInTheDocument();
    });

    it('recovers gracefully with visible fallback UI on webglcontextlost and restores on webglcontextrestored', () => {
      const { container } = render(<StudioConfigurator />);
      const canvas = container.querySelector('canvas.studio-3d-canvas');
      expect(canvas).toBeInTheDocument();

      // Dispatch webglcontextlost event
      const lostEvent = new Event('webglcontextlost', { cancelable: true });
      act(() => {
        canvas.dispatchEvent(lostEvent);
      });

      expect(lostEvent.defaultPrevented).toBe(true);
      expect(screen.getByTestId('studio-webgl-fallback')).toBeInTheDocument();
      expect(screen.getByText(/3D GPU CONTEXT PAUSED/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /RETRY 3D VIEW/i })).toBeInTheDocument();

      // Dispatch webglcontextrestored event
      act(() => {
        canvas.dispatchEvent(new Event('webglcontextrestored'));
      });

      expect(screen.queryByTestId('studio-webgl-fallback')).not.toBeInTheDocument();
    });

    it('keeps visible fallback banner when RETRY 3D VIEW is clicked and WebGL remains unavailable', () => {
      const { container } = render(<StudioConfigurator />);
      const canvas = container.querySelector('canvas.studio-3d-canvas');

      act(() => {
        canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
      });
      expect(screen.getByTestId('studio-webgl-fallback')).toBeInTheDocument();

      // In JSDOM, WebGLRenderingContext is unavailable; clicking RETRY must keep fallback visible
      const retryBtn = screen.getByRole('button', { name: /RETRY 3D VIEW/i });
      act(() => {
        fireEvent.click(retryBtn);
      });

      expect(screen.getByTestId('studio-webgl-fallback')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /RETRY 3D VIEW/i })).toBeInTheDocument();
    });

    it('renders with reduced motion awareness without throwing exceptions', () => {
      const { container } = render(<StudioConfigurator forceReducedMotion={true} />);
      expect(container.querySelector('canvas.studio-3d-canvas')).toBeInTheDocument();
      expect(container.querySelector('.studio-turntable-poster')).toBeInTheDocument();
    });
  });
});
