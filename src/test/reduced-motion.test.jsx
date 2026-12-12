import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useReducedMotion } from '../utils/useReducedMotion';
import HeroStage from '../components/HeroStage';
import AeroShowreelStage from '../components/AeroShowreelStage';
import CockpitSequence from '../components/CockpitSequence';
import EventBannerSection from '../components/EventBannerSection';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import StudioConfigurator from '../components/StudioConfigurator';
import ModelLineupSection from '../components/ModelLineupSection';
import { defenderV8Engine } from '../utils/engineAudio';

function mockReducedMotionMediaQuery(initialMatches = true) {
  let matches = initialMatches;
  const listeners = new Set();

  const mql = {
    get matches() {
      return matches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: vi.fn((type, cb) => {
      if (type === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((type, cb) => {
      if (type === 'change') listeners.delete(cb);
    }),
    addListener: vi.fn((cb) => listeners.add(cb)),
    removeListener: vi.fn((cb) => listeners.delete(cb)),
    dispatchEvent: vi.fn()
  };

  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    if (query === '(prefers-reduced-motion: reduce)') {
      return mql;
    }
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    };
  });

  return {
    mql,
    setMatches(next) {
      matches = next;
      const event = { matches: next, media: '(prefers-reduced-motion: reduce)' };
      listeners.forEach((cb) => cb(event));
    }
  };
}

describe('Phase 3 prefers-reduced-motion compliance', () => {
  afterEach(() => {
    defenderV8Engine.stop();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('Task A: useReducedMotion reads initial matchMedia and live-updates on change events without polling', () => {
    const controller = mockReducedMotionMediaQuery(false);

    function HookProbe() {
      const reduced = useReducedMotion();
      return <div data-testid="motion-probe">{reduced ? 'reduce' : 'no-preference'}</div>;
    }

    render(<HookProbe />);
    expect(screen.getByTestId('motion-probe')).toHaveTextContent('no-preference');

    act(() => {
      controller.setMatches(true);
    });
    expect(screen.getByTestId('motion-probe')).toHaveTextContent('reduce');

    act(() => {
      controller.setMatches(false);
    });
    expect(screen.getByTestId('motion-probe')).toHaveTextContent('no-preference');
  });

  it('Task B: gates Studio turntable and Event Banner via matchMedia while keeping Hero Slide 2, AERO, and Cockpit videos playing in loop (poster-only when forceReducedMotion={true})', () => {
    mockReducedMotionMediaQuery(true);

    const hero = render(<HeroStage />);
    const heroVideo = hero.container.querySelector('video.atmospheric-hero-video');
    expect(heroVideo).toBeInTheDocument();
    expect(heroVideo.loop).toBe(true);

    const aero = render(<AeroShowreelStage forceMount={true} />);
    const aeroVideo = aero.container.querySelector('video.aero-showreel-video');
    expect(aeroVideo).toBeInTheDocument();
    expect(aeroVideo.loop).toBe(true);

    const cockpit = render(<CockpitSequence isActive={true} startStatic={false} />);
    expect(cockpit.container.querySelector('video.cockpit-door-video')).toBeInTheDocument();
    const interiorVideo = cockpit.container.querySelector('video.cockpit-interior-video');
    expect(interiorVideo).toBeInTheDocument();
    expect(interiorVideo.loop).toBe(true);

    const studio = render(<StudioConfigurator isActive={true} />);
    expect(studio.container.querySelectorAll('video').length).toBe(0);
    expect(studio.container.querySelector('img.studio-turntable-poster')).toHaveAttribute(
      'src',
      '/videos/studio-turntable-poster.jpg'
    );

    const banner = render(<EventBannerSection forceMount={true} />);
    expect(banner.container.querySelectorAll('video').length).toBe(0);
    expect(banner.container.querySelector('img.event-banner-bg-poster')).toHaveAttribute(
      'src',
      '/videos/desert-expedition-poster.jpg'
    );
  });

  it('Task C: CockpitSequence skips door/power-up sequence straight to COCKPIT SYSTEM ONLINE when forceReducedMotion={true}', () => {
    const { container } = render(<CockpitSequence isActive={true} startStatic={false} forceReducedMotion={true} />);

    expect(container.querySelectorAll('video').length).toBe(0);
    expect(container.querySelector('img.cockpit-interior-poster')).toBeInTheDocument();
    expect(screen.getByText('COCKPIT SYSTEM ONLINE')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /replay sequence/i }));
    expect(screen.getByText('COCKPIT SYSTEM ONLINE')).toBeInTheDocument();
    expect(container.querySelectorAll('video').length).toBe(0);
  });

  it('Task C: ShowroomSpotlightStage stops spotlight drift RAF loop and ignores mouse tracking under reduced motion', () => {
    mockReducedMotionMediaQuery(true);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);

    const { container } = render(<ShowroomSpotlightStage />);
    expect(rafSpy).not.toHaveBeenCalled();

    const section = container.querySelector('#showroom-spotlight');
    const beam = container.querySelector('.showroom-spotlight-beam');
    expect(beam.style.left).toBe('50%');

    fireEvent.mouseMove(section, { clientX: 900, clientY: 200 });
    expect(beam.style.left).toBe('50%');
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('Task D: HeroStage and AtmosphericHero do not attach scroll listener or mount cloud/glow nodes under matchMedia reduce', () => {
    mockReducedMotionMediaQuery(true);
    const addSpy = vi.spyOn(window, 'addEventListener');

    const { container } = render(<HeroStage />);

    const scrollCalls = addSpy.mock.calls.filter(([eventName]) => eventName === 'scroll');
    expect(scrollCalls.length).toBe(0);
    expect(container.querySelector('.atmospheric-cloud-layer')).not.toBeInTheDocument();
    expect(container.querySelector('.atmospheric-glow-hotspot')).not.toBeInTheDocument();
    expect(container.querySelector('.atmospheric-ken-burns')).not.toBeInTheDocument();
    expect(container.querySelector('.atmospheric-hero-bg-layer')).not.toBeInTheDocument();
  });

  it('Task A: ModelLineupSection uses shared useReducedMotion hook and skips scroll listeners when reduced motion matches', () => {
    mockReducedMotionMediaQuery(true);
    const addSpy = vi.spyOn(window, 'addEventListener');

    render(<ModelLineupSection />);
    const scrollCalls = addSpy.mock.calls.filter(([eventName]) => eventName === 'scroll');
    expect(scrollCalls.length).toBe(0);
  });

  it('Task E: engineAudio avoids 60fps RAF loop under reduced motion and ShowroomSpotlightStage keeps tach bars static while updating numeric RPM', async () => {
    mockReducedMotionMediaQuery(true);
    vi.useFakeTimers();
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);

    const updates = [];
    await defenderV8Engine.startIdle((rpm) => updates.push(rpm));
    expect(updates.at(-1)).toBe(750);
    expect(rafSpy).not.toHaveBeenCalled();

    const { container } = render(<ShowroomSpotlightStage />);
    fireEvent.click(screen.getByRole('button', { name: /ignite defender v8/i }));

    expect(rafSpy).not.toHaveBeenCalled();
    const tachVisualizer = container.querySelector('.tach-visualizer');
    expect(tachVisualizer).toHaveAttribute('data-reduced-motion', 'true');
    const bars = container.querySelectorAll('.tach-bar');
    expect(bars.length).toBe(16);
    bars.forEach((bar) => {
      expect(bar.style.height).toBe('6px');
      expect(bar.style.animation).toBe('none');
      expect(bar.classList.contains('active')).toBe(false);
    });
    expect(container.querySelector('.peak-hold-marker')).not.toBeInTheDocument();
  });
});
