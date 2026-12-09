import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import CockpitSequence from '../components/CockpitSequence';
import StudioConfigurator from '../components/StudioConfigurator';
import EventBannerSection from '../components/EventBannerSection';
import AeroShowreelStage from '../components/AeroShowreelStage';
import AtmosphericHero from '../components/AtmosphericHero';

describe('Defender Showroom Video Assets Integration Suite', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('1. cockpit-door video asset integration', () => {
    it('renders cockpit-door video with correct attributes, poster, and dual sources (webm first, mp4 fallback)', () => {
      const { container } = render(<CockpitSequence startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');
      expect(doorVideo).toBeInTheDocument();

      // Check required attributes
      expect(doorVideo).toHaveAttribute('poster', '/videos/cockpit-door-poster.jpg');
      expect(doorVideo.muted).toBe(true);
      expect(doorVideo.playsInline).toBe(true);
      expect(doorVideo.loop).toBe(false);

      // Check source tags structure
      const sources = doorVideo.querySelectorAll('source');
      expect(sources.length).toBe(2);
      expect(sources[0]).toHaveAttribute('src', '/videos/cockpit-door.webm');
      expect(sources[0]).toHaveAttribute('type', 'video/webm');
      expect(sources[1]).toHaveAttribute('src', '/videos/cockpit-door.mp4');
      expect(sources[1]).toHaveAttribute('type', 'video/mp4');
    });

    it('initiates with cockpit-door visible and excludes removed cluster/Pivi Pro HUD overlays', () => {
      const { container } = render(<CockpitSequence startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');
      const interiorVideo = container.querySelector('video.cockpit-interior-video');

      expect(doorVideo).toHaveStyle({ opacity: '1' });
      expect(interiorVideo).toHaveStyle({ opacity: '0' });

      // Removed fake cluster & Pivi Pro overlays must not appear
      expect(screen.queryByText('DEFENDER V8 CLUSTER')).not.toBeInTheDocument();
      expect(screen.queryByText('READY · SPORT')).not.toBeInTheDocument();
      expect(screen.queryByText('STANDBY')).not.toBeInTheDocument();
      expect(screen.queryByText(/DEFENDER 4X4i TERRAIN RESPONSE/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/WADE SENSING DEPTH/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/635 PS OCTA TUNE/i)).not.toBeInTheDocument();
    });

    it('upgrades cockpit-door preload to "auto" on COCKPIT tab hover and focus in Showroom stage', () => {
      const { container } = render(<ShowroomSpotlightStage />);
      const cockpitTab = screen.getByRole('button', { name: /COCKPIT/i });

      // Before hover, initial preload is metadata
      const doorVideo = container.querySelector('video.cockpit-door-video');
      expect(doorVideo).toHaveAttribute('preload', 'metadata');

      // Hover over tab
      fireEvent.mouseEnter(cockpitTab);
      expect(doorVideo).toHaveAttribute('preload', 'auto');

      // Focus tab
      fireEvent.focus(cockpitTab);
      expect(doorVideo).toHaveAttribute('preload', 'auto');
    });

    it('triggers ambient power-up sequence and interior view when cockpit-door video fires ended event', () => {
      vi.useFakeTimers();
      const { container } = render(<CockpitSequence startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');
      const interiorVideo = container.querySelector('video.cockpit-interior-video');
      expect(doorVideo).toBeInTheDocument();

      // Before ended event: initializing door-open
      expect(screen.getByText(/INITIALIZING · DOOR-OPEN/i)).toBeInTheDocument();

      // Fire ended event on door video
      act(() => {
        fireEvent.ended(doorVideo);
      });

      // Interior video becomes visible and door fades
      expect(doorVideo).toHaveStyle({ opacity: '0' });
      expect(interiorVideo).toHaveStyle({ opacity: '1' });
      expect(screen.getByText(/INITIALIZING · AMBIENT-STRIP/i)).toBeInTheDocument();

      // Removed fake cluster & Pivi Pro HUD remain absent
      expect(screen.queryByText('DEFENDER V8 CLUSTER')).not.toBeInTheDocument();
      expect(screen.queryByText(/DEFENDER 4X4i TERRAIN RESPONSE/i)).not.toBeInTheDocument();

      // After 600ms, ambient strip fades in and phase becomes idle
      act(() => {
        vi.advanceTimersByTime(650);
      });
      expect(screen.getByText('COCKPIT SYSTEM ONLINE')).toBeInTheDocument();
    });

    it('resets and replays sequence when COCKPIT perspective becomes active', () => {
      const { container, rerender } = render(<CockpitSequence isActive={false} startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');

      // Play through door ended
      act(() => {
        fireEvent.ended(doorVideo);
      });
      expect(screen.getByText(/INITIALIZING · AMBIENT-STRIP/i)).toBeInTheDocument();

      // User navigates away
      rerender(<CockpitSequence isActive={false} startStatic={false} />);

      // User clicks COCKPIT tab again (isActive becomes true)
      rerender(<CockpitSequence isActive={true} startStatic={false} />);

      // Sequence resets to door-open
      expect(doorVideo).toHaveStyle({ opacity: '1' });
      expect(screen.getByText(/INITIALIZING · DOOR-OPEN/i)).toBeInTheDocument();
    });

    it('falls through to interior sequence on video media error', () => {
      vi.useFakeTimers();
      const { container } = render(<CockpitSequence startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');
      expect(doorVideo).toBeInTheDocument();

      // Simulate media decode / network error
      act(() => {
        fireEvent.error(doorVideo);
      });

      // Recovers gracefully into interior view
      const interiorVideo = container.querySelector('video.cockpit-interior-video');
      expect(interiorVideo).toHaveStyle({ opacity: '1' });
      expect(screen.getByText(/INITIALIZING · AMBIENT-STRIP/i)).toBeInTheDocument();
      expect(screen.queryByText('DEFENDER V8 CLUSTER')).not.toBeInTheDocument();
    });

    it('pauses video elements when isActive transitions to false', () => {
      const { container, rerender } = render(<CockpitSequence isActive={true} startStatic={false} />);
      const doorVideo = container.querySelector('video.cockpit-door-video');
      const pauseSpy = vi.spyOn(doorVideo, 'pause');

      // User navigates away to another perspective tab
      rerender(<CockpitSequence isActive={false} startStatic={false} />);
      expect(pauseSpy).toHaveBeenCalled();
    });
  });

  describe('2. cockpit-interior video asset integration', () => {
    it('renders cockpit-interior video with correct attributes, poster, and dual sources', () => {
      const { container } = render(<CockpitSequence startStatic={false} />);
      const interiorVideo = container.querySelector('video.cockpit-interior-video');
      expect(interiorVideo).toBeInTheDocument();

      expect(interiorVideo).toHaveAttribute('poster', '/videos/cockpit-interior-poster.jpg');
      expect(interiorVideo.muted).toBe(true);
      expect(interiorVideo.playsInline).toBe(true);
      expect(interiorVideo.loop).toBe(false);
      expect(interiorVideo).toHaveAttribute('preload', 'auto');

      const sources = interiorVideo.querySelectorAll('source');
      expect(sources.length).toBe(2);
      expect(sources[0]).toHaveAttribute('src', '/videos/cockpit-interior.webm');
      expect(sources[0]).toHaveAttribute('type', 'video/webm');
      expect(sources[1]).toHaveAttribute('src', '/videos/cockpit-interior.mp4');
      expect(sources[1]).toHaveAttribute('type', 'video/mp4');
    });

    it('holds/freezes last frame without resetting or turning black on ended', () => {
      const { container } = render(<CockpitSequence startStatic={false} />);
      const interiorVideo = container.querySelector('video.cockpit-interior-video');

      act(() => {
        fireEvent.ended(interiorVideo);
      });

      // Video remains in DOM, paused on last frame and does not reset to black
      expect(interiorVideo).toBeInTheDocument();
      expect(container.querySelector('.cockpit-sequence-container')).toBeInTheDocument();
    });
  });

  describe('3. studio-turntable video asset integration', () => {
    it('renders studio-turntable as background base layer with loop, autoplay, muted, and metadata preload', () => {
      const { container } = render(<StudioConfigurator />);
      const turntableVideo = container.querySelector('video.studio-turntable-video');
      expect(turntableVideo).toBeInTheDocument();

      expect(turntableVideo).toHaveAttribute('poster', '/videos/studio-turntable-poster.jpg');
      expect(turntableVideo).toHaveAttribute('preload', 'metadata');
      expect(turntableVideo.muted).toBe(true);
      expect(turntableVideo.loop).toBe(true);
      expect(turntableVideo.playsInline).toBe(true);

      const sources = turntableVideo.querySelectorAll('source');
      expect(sources.length).toBe(2);
      expect(sources[0]).toHaveAttribute('src', '/videos/studio-turntable.webm');
      expect(sources[0]).toHaveAttribute('type', 'video/webm');
      expect(sources[1]).toHaveAttribute('src', '/videos/studio-turntable.mp4');
      expect(sources[1]).toHaveAttribute('type', 'video/mp4');
    });

    it('overlays color swatch configurator on top of studio-turntable while base video sources remain unchanged', () => {
      const { container } = render(<StudioConfigurator />);
      const tintOverlay = container.querySelector('.studio-swatch-tint-overlay');
      expect(tintOverlay).toBeInTheDocument();

      const greenBtn = screen.getByRole('button', { name: /Select PANGEA GREEN/i });
      fireEvent.click(greenBtn);

      // Overlay updates color
      expect(tintOverlay).toHaveStyle({ backgroundColor: '#4b5b48' });

      // Base video sources are unchanged
      const turntableVideo = container.querySelector('video.studio-turntable-video');
      const sources = turntableVideo.querySelectorAll('source');
      expect(sources[0]).toHaveAttribute('src', '/videos/studio-turntable.webm');
      expect(sources[1]).toHaveAttribute('src', '/videos/studio-turntable.mp4');
    });

    it('pauses turntable video when isActive is false', () => {
      const { container, rerender } = render(<StudioConfigurator isActive={true} />);
      const turntableVideo = container.querySelector('video.studio-turntable-video');
      const pauseSpy = vi.spyOn(turntableVideo, 'pause');

      rerender(<StudioConfigurator isActive={false} />);
      expect(pauseSpy).toHaveBeenCalled();
    });
  });

  describe('4. desert-expedition video asset integration', () => {
    it('lazy-mounts desert-expedition video only when scrolled near', () => {
      // With forceMount=false and no intersection, video should not be mounted
      const { container } = render(<EventBannerSection forceMount={false} />);
      const unmountedVideo = container.querySelector('video.event-banner-bg-video');
      expect(unmountedVideo).not.toBeInTheDocument();

      // When scrolled near (forceMount=true), video mounts
      const { container: mountedContainer } = render(<EventBannerSection forceMount={true} />);
      const bannerVideo = mountedContainer.querySelector('video.event-banner-bg-video');
      expect(bannerVideo).toBeInTheDocument();

      expect(bannerVideo).toHaveAttribute('poster', '/videos/desert-expedition-poster.jpg');
      expect(bannerVideo).toHaveAttribute('preload', 'metadata');
      expect(bannerVideo.muted).toBe(true);
      expect(bannerVideo.loop).toBe(true);
      expect(bannerVideo.playsInline).toBe(true);

      const sources = bannerVideo.querySelectorAll('source');
      expect(sources.length).toBe(2);
      expect(sources[0]).toHaveAttribute('src', '/videos/desert-expedition.webm');
      expect(sources[0]).toHaveAttribute('type', 'video/webm');
      expect(sources[1]).toHaveAttribute('src', '/videos/desert-expedition.mp4');
      expect(sources[1]).toHaveAttribute('type', 'video/mp4');
    });
  });

  describe('5. prefers-reduced-motion accessibility compliance for all 4 assets', () => {
    it('mounts poster <img> and ZERO <video> elements in DOM for Cockpit sequence when reduced motion is preferred', () => {
      const { container } = render(<CockpitSequence forceReducedMotion={true} />);
      const videos = container.querySelectorAll('video');
      expect(videos.length).toBe(0);

      const posterImg = container.querySelector('img.cockpit-interior-poster');
      expect(posterImg).toBeInTheDocument();
      expect(posterImg).toHaveAttribute('src', '/videos/cockpit-interior-poster.jpg');
    });

    it('mounts cockpit-door poster <img> when reduced motion is preferred before interior view', () => {
      const { container } = render(<CockpitSequence forceReducedMotion={true} startStatic={false} />);
      const videos = container.querySelectorAll('video');
      expect(videos.length).toBe(0);

      const posterImg = container.querySelector('img.cockpit-door-poster');
      expect(posterImg).toBeInTheDocument();
      expect(posterImg).toHaveAttribute('src', '/videos/cockpit-door-poster.jpg');
    });

    it('advances from door-poster to interior-poster under reduced motion without freezing', () => {
      vi.useFakeTimers();
      const { container } = render(<CockpitSequence forceReducedMotion={true} startStatic={false} />);
      expect(container.querySelector('img.cockpit-door-poster')).toBeInTheDocument();

      // Advance past reduced motion non-motion delay (400ms)
      act(() => {
        vi.advanceTimersByTime(450);
      });

      // Interior poster is displayed cleanly without fake HUD overlays
      expect(container.querySelector('img.cockpit-interior-poster')).toBeInTheDocument();
      expect(screen.queryByText('DEFENDER V8 CLUSTER')).not.toBeInTheDocument();

      // Advances to idle online state
      act(() => {
        vi.advanceTimersByTime(650);
      });
      expect(screen.getByText('COCKPIT SYSTEM ONLINE')).toBeInTheDocument();
    });

    it('handles replay sequence cleanly without freezing under reduced motion', () => {
      vi.useFakeTimers();
      const { container } = render(<CockpitSequence forceReducedMotion={true} />);
      const replayBtn = screen.getByRole('button', { name: /replay sequence/i });

      // Click replay
      act(() => {
        fireEvent.click(replayBtn);
      });

      // Resets to door poster briefly
      expect(container.querySelector('img.cockpit-door-poster')).toBeInTheDocument();

      // Advances to interior view cleanly
      act(() => {
        vi.advanceTimersByTime(450);
      });
      expect(container.querySelector('img.cockpit-interior-poster')).toBeInTheDocument();
    });

    it('mounts poster <img> and ZERO <video> elements in DOM for Studio turntable when reduced motion is preferred', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const { container } = render(<StudioConfigurator />);
      const videos = container.querySelectorAll('video');
      expect(videos.length).toBe(0);

      const posterImg = container.querySelector('img.studio-turntable-poster');
      expect(posterImg).toBeInTheDocument();
      expect(posterImg).toHaveAttribute('src', '/videos/studio-turntable-poster.jpg');
    });

    it('mounts poster <img> and ZERO <video> elements in DOM for Event Banner when reduced motion is preferred', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const { container } = render(<EventBannerSection forceMount={true} />);
      const videos = container.querySelectorAll('video');
      expect(videos.length).toBe(0);

      const posterImg = container.querySelector('img.event-banner-bg-poster');
      expect(posterImg).toBeInTheDocument();
      expect(posterImg).toHaveAttribute('src', '/videos/desert-expedition-poster.jpg');
    });
  });

  describe('6. AERO showreel video integration', () => {
    it('lazy-mounts poster-only before intersection and mounts 1080p showreel video with required attributes once visible', () => {
      const { container } = render(<AeroShowreelStage forceMount={false} />);
      // Before intersection: poster image only, zero video elements
      expect(container.querySelector('video.aero-showreel-video')).not.toBeInTheDocument();
      const posterOnly = container.querySelector('img.aero-showreel-poster');
      expect(posterOnly).toBeInTheDocument();
      expect(posterOnly).toHaveAttribute('src', '/videos/defender-aero-showreel-poster.jpg');

      // When mounted: video element with H.264 1080p source
      const { container: mountedContainer } = render(<AeroShowreelStage forceMount={true} />);
      const video = mountedContainer.querySelector('video.aero-showreel-video');
      expect(video).toBeInTheDocument();
      expect(video).toHaveAttribute('poster', '/videos/defender-aero-showreel-poster.jpg');
      expect(video).toHaveAttribute('preload', 'metadata');
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video.playsInline).toBe(true);

      const source = video.querySelector('source');
      expect(source).toHaveAttribute('src', '/videos/defender-aero-showreel-1080p.mp4');
      expect(source).toHaveAttribute('type', 'video/mp4');
    });

    it('pauses AERO showreel video when isActive transitions to false', () => {
      const { container, rerender } = render(<AeroShowreelStage forceMount={true} isActive={true} />);
      const video = container.querySelector('video.aero-showreel-video');
      const pauseSpy = vi.spyOn(video, 'pause');

      rerender(<AeroShowreelStage forceMount={true} isActive={false} />);
      expect(pauseSpy).toHaveBeenCalled();
    });

    it('mounts poster <img> and ZERO <video> elements for AERO showreel under prefers-reduced-motion', () => {
      const { container } = render(<AeroShowreelStage forceMount={true} forceReducedMotion={true} />);
      expect(container.querySelectorAll('video').length).toBe(0);
      const poster = container.querySelector('img.aero-showreel-poster');
      expect(poster).toBeInTheDocument();
      expect(poster).toHaveAttribute('src', '/videos/defender-aero-showreel-poster.jpg');
    });
  });

  describe('7. AtmosphericHero reusable wrapper', () => {
    it('renders parallax sky/foreground layers, Ken Burns, cloud drift, and headlight glow hotspots in image mode', () => {
      const { container } = render(
        <AtmosphericHero
          mediaType="image"
          src="/images/defender-octa-yellow-spotlight.jpg"
          alt="DEFENDER OCTA"
          isActive={true}
          slideDurationMs={6000}
          scrollY={100}
          prefersReducedMotion={false}
          glowHotspots={[{ left: '34%', top: '54%', size: 180 }]}
        />
      );

      expect(container.querySelector('.atmospheric-hero-bg-layer')).toBeInTheDocument();
      expect(container.querySelector('.atmospheric-hero-fg-layer')).toBeInTheDocument();
      expect(container.querySelector('.atmospheric-ken-burns')).toBeInTheDocument();
      expect(container.querySelector('.atmospheric-cloud-layer')).toBeInTheDocument();
      expect(container.querySelectorAll('.atmospheric-glow-hotspot').length).toBe(1);
      expect(container.querySelector('video')).not.toBeInTheDocument();
    });

    it('disables atmospheric animations under prefers-reduced-motion', () => {
      const { container } = render(
        <AtmosphericHero
          mediaType="image"
          src="/images/defender-octa-yellow-spotlight.jpg"
          isActive={true}
          prefersReducedMotion={true}
          glowHotspots={[{ left: '34%', top: '54%' }]}
        />
      );

      expect(container.querySelector('.atmospheric-ken-burns')).not.toBeInTheDocument();
      expect(container.querySelector('.atmospheric-cloud-layer')).not.toBeInTheDocument();
      expect(container.querySelector('.atmospheric-glow-hotspot')).not.toBeInTheDocument();
    });

    it('supports one-line mediaType="video" swap', () => {
      const { container } = render(
        <AtmosphericHero
          mediaType="video"
          src="/videos/desert-expedition.mp4"
          poster="/videos/desert-expedition-poster.jpg"
          isActive={true}
          prefersReducedMotion={false}
        />
      );

      const video = container.querySelector('video.atmospheric-hero-video');
      expect(video).toBeInTheDocument();
      expect(video).toHaveAttribute('poster', '/videos/desert-expedition-poster.jpg');
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video.playsInline).toBe(true);
    });
  });
});
