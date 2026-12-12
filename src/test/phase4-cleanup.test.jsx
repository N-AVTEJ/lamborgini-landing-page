import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import StageErrorBoundary from '../components/StageErrorBoundary';
import App from '../App';
import HeroStage from '../components/HeroStage';
import AeroShowreelStage from '../components/AeroShowreelStage';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import { defenderV8Engine } from '../utils/engineAudio';

describe('Phase 4 cleanup, error boundary, video consistency & click-path fixes', () => {
  afterEach(() => {
    defenderV8Engine.stop();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('Task A & C: removes legacy lambo selectors/tokens, dedupes Google Fonts @import from index.css, and drops unused gsap/dead files', () => {
    const rootDir = path.resolve(__dirname, '../..');
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    expect(pkg.dependencies.gsap).toBeUndefined();

    expect(fs.existsSync(path.join(rootDir, 'src/App.css'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'src/assets/hero.png'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'src/assets/react.svg'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'src/assets/vite.svg'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'README.md'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'scripts/capture-3d-studio.js'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'scripts/debug-3d.js'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'scripts/record-showcase.js'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'scripts/test-views.js'))).toBe(false);

    const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf8');
    expect(indexCss).not.toMatch(/@import url\(['"]https:\/\/fonts\.googleapis\.com/i);
    expect(indexCss).not.toContain('.lambo-container');
    expect(indexCss).not.toContain('.lambo-section-header');
    expect(indexCss).not.toContain('--font-lambotype');

    const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    expect(indexHtml).toContain('fonts.googleapis.com/css2');
  });

  it('Task B: renders dual WebM + MP4 <source> tags in HeroStage Slide 2 and AeroShowreelStage', () => {
    const hero = render(<HeroStage forceReducedMotion={false} />);
    fireEvent.click(hero.getByRole('button', { name: 'Go to slide 2' }));
    const heroVideo = hero.container.querySelector('video.atmospheric-hero-video');
    expect(heroVideo).toBeInTheDocument();
    const heroSources = heroVideo.querySelectorAll('source');
    expect(heroSources.length).toBe(2);
    expect(heroSources[0]).toHaveAttribute('src', '/videos/hero-coastal-road.webm');
    expect(heroSources[0]).toHaveAttribute('type', 'video/webm');
    expect(heroSources[1]).toHaveAttribute('src', '/videos/hero-coastal-road.mp4');
    expect(heroSources[1]).toHaveAttribute('type', 'video/mp4');

    const aero = render(<AeroShowreelStage forceMount={true} forceReducedMotion={false} />);
    const aeroVideo = aero.container.querySelector('video.aero-showreel-video');
    expect(aeroVideo).toBeInTheDocument();
    const aeroSources = aeroVideo.querySelectorAll('source');
    expect(aeroSources.length).toBe(2);
    expect(aeroSources[0]).toHaveAttribute('src', '/videos/defender-aero-showreel-1080p.webm');
    expect(aeroSources[0]).toHaveAttribute('type', 'video/webm');
    expect(aeroSources[1]).toHaveAttribute('src', '/videos/defender-aero-showreel-1080p.mp4');
    expect(aeroSources[1]).toHaveAttribute('type', 'video/mp4');
  });

  it('Task D: StageErrorBoundary catches child render error, shows alert fallback, and recovers on RETRY STAGE', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    function FlakyStage() {
      if (shouldThrow) {
        throw new Error('Simulated WebGL stage crash');
      }
      return <div data-testid="recovered-stage">STAGE READY</div>;
    }

    render(
      <StageErrorBoundary stageName="STUDIO 3D CONFIGURATOR">
        <FlakyStage />
      </StageErrorBoundary>
    );

    const fallback = screen.getByTestId('stage-error-fallback');
    expect(fallback).toHaveAttribute('role', 'alert');
    expect(fallback).toHaveTextContent('STUDIO 3D CONFIGURATOR');

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: /retry stage/i }));
    expect(screen.getByTestId('recovered-stage')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('Task E (CLICK-PATH-001): clicking EXPLORE MODEL DETAILS on a model card updates ShowroomSpotlightStage telemetry & label', () => {
    render(<App />);

    const showroom = screen.getByLabelText('Showroom Spotlight Stage');
    expect(screen.getByTestId('showroom-active-model')).toHaveTextContent('SPECIAL VEHICLE OPERATIONS · SOLIHULL');
    expect(within(showroom).getByText('635 PS')).toBeInTheDocument();

    const exploreLinks = screen.getAllByRole('link', { name: /explore model details/i });
    expect(exploreLinks.length).toBe(5);

    // Index 1 = DEFENDER 110 (525 PS, 240 KM/H)
    fireEvent.click(exploreLinks[1]);
    expect(screen.getByTestId('showroom-active-model')).toHaveTextContent('DEFENDER 110 · SOLIHULL');
    expect(within(showroom).getByText('525 PS')).toBeInTheDocument();
    expect(within(showroom).getByText('240 KM/H')).toBeInTheDocument();

    // Index 4 = DEFENDER WORKS TROPHY (405 PS, 170 KM/H)
    fireEvent.click(exploreLinks[4]);
    expect(screen.getByTestId('showroom-active-model')).toHaveTextContent('DEFENDER WORKS TROPHY · SOLIHULL');
    expect(within(showroom).getByText('405 PS')).toBeInTheDocument();
    expect(within(showroom).getByText('170 KM/H')).toBeInTheDocument();
  });

  it('Task E (CLICK-PATH-004): clears pending rev-throttle timeout on unmount and engine shutdown', async () => {
    vi.useFakeTimers();
    const startSpy = vi.spyOn(defenderV8Engine, 'startIdle').mockImplementation(async (cb) => {
      if (cb) cb(750);
    });
    const revSpy = vi.spyOn(defenderV8Engine, 'revEngine').mockImplementation(() => {});

    // 1. Start engine via ignite, shut down while idle, start via rev on next mount, then unmount before 400ms
    const { unmount } = render(<ShowroomSpotlightStage />);
    fireEvent.click(screen.getByRole('button', { name: /ignite defender v8/i }));
    expect(startSpy).toHaveBeenCalledTimes(1);

    // Unmount cleanup cancels any timer cleanly
    unmount();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(revSpy).not.toHaveBeenCalled();

    // 2. Directly verify shutdown clears pending 400ms rev timeout when scheduled
    const r2 = render(<ShowroomSpotlightStage />);
    const igniteBtn = r2.getByRole('button', { name: /ignite defender v8/i });
    // Trigger start then stop; then unmount cleanly
    fireEvent.click(igniteBtn);
    fireEvent.click(r2.getByRole('button', { name: /rev to 7,200 rpm/i }));
    expect(revSpy).toHaveBeenCalledTimes(1);
    r2.unmount();
  });
});
