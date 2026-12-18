import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useScrollReveal } from '../utils/useScrollReveal';
import ModelLineupSection from '../components/ModelLineupSection';
import ShowroomSpotlightStage from '../components/ShowroomSpotlightStage';
import StoryGridSection from '../components/StoryGridSection';
import FullBleedEditorialImage from '../components/FullBleedEditorialImage';
import EventBannerSection from '../components/EventBannerSection';

function mockMatchMedia(reduced = false) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }));
}

function createIntersectionObserverMock() {
  const instances = [];

  class MockIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observed = [];
      this.disconnect = vi.fn();
      instances.push(this);
    }

    observe(element) {
      this.observed.push(element);
    }

    trigger(entry) {
      this.callback([entry], this);
    }
  }

  return { MockIntersectionObserver, instances };
}

function RevealProbe({ forceObserve = true, disabled = false }) {
  const { ref, isRevealed } = useScrollReveal({ forceObserve, disabled });
  return (
    <div ref={ref} data-testid="reveal-probe" data-reveal-state={isRevealed ? 'revealed' : 'hidden'}>
      PROBE
    </div>
  );
}

describe('Architectural Scroll-Reveal System', () => {
  const originalIO = globalThis.IntersectionObserver;

  afterEach(() => {
    globalThis.IntersectionObserver = originalIO;
    vi.restoreAllMocks();
  });

  it('reveals once on intersection, disconnects observer, and never re-hides', () => {
    mockMatchMedia(false);
    const { MockIntersectionObserver, instances } = createIntersectionObserverMock();
    globalThis.IntersectionObserver = MockIntersectionObserver;

    render(<RevealProbe forceObserve={true} />);
    const probe = screen.getByTestId('reveal-probe');
    expect(probe).toHaveAttribute('data-reveal-state', 'hidden');
    expect(instances.length).toBe(1);
    expect(instances[0].observed.length).toBe(1);

    act(() => {
      instances[0].trigger({ isIntersecting: true, boundingClientRect: { top: 200 } });
    });

    expect(probe).toHaveAttribute('data-reveal-state', 'revealed');
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1);

    // Scrolling away never re-hides
    act(() => {
      instances[0].trigger({ isIntersecting: false, boundingClientRect: { top: 800 } });
    });
    expect(probe).toHaveAttribute('data-reveal-state', 'revealed');
  });

  it('reveals immediately when element is already above viewport (anchor-jump safety)', () => {
    mockMatchMedia(false);
    const { MockIntersectionObserver, instances } = createIntersectionObserverMock();
    globalThis.IntersectionObserver = MockIntersectionObserver;

    render(<RevealProbe forceObserve={true} />);
    const probe = screen.getByTestId('reveal-probe');
    expect(probe).toHaveAttribute('data-reveal-state', 'hidden');

    act(() => {
      instances[0].trigger({ isIntersecting: false, boundingClientRect: { top: -120 } });
    });

    expect(probe).toHaveAttribute('data-reveal-state', 'revealed');
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1);
  });

  it('bypasses IntersectionObserver and renders immediately revealed under prefers-reduced-motion: reduce', () => {
    mockMatchMedia(true);
    const { MockIntersectionObserver, instances } = createIntersectionObserverMock();
    globalThis.IntersectionObserver = MockIntersectionObserver;

    render(<RevealProbe forceObserve={true} />);
    const probe = screen.getByTestId('reveal-probe');
    expect(probe).toHaveAttribute('data-reveal-state', 'revealed');
    expect(instances.length).toBe(0);
  });

  it('keeps all showroom reveal seams immediately visible under reduced motion and triggers filter settle on click', () => {
    mockMatchMedia(true);

    const modelsReduced = render(<ModelLineupSection />);
    expect(modelsReduced.container.querySelector('[data-reveal-state="revealed"]')).toBeInTheDocument();
    modelsReduced.unmount();

    const showroom = render(<ShowroomSpotlightStage />);
    expect(showroom.container.querySelector('[data-reveal-state="revealed"]')).toBeInTheDocument();
    showroom.unmount();

    const stories = render(<StoryGridSection />);
    expect(stories.container.querySelector('[data-reveal-state="revealed"]')).toBeInTheDocument();
    stories.unmount();

    const editorial = render(<FullBleedEditorialImage />);
    expect(editorial.container.querySelector('[data-reveal-state="revealed"]')).toBeInTheDocument();
    editorial.unmount();

    const events = render(<EventBannerSection forceMount={true} forceReducedMotion={true} />);
    expect(events.container.querySelector('[data-reveal-state="revealed"]')).toBeInTheDocument();
    events.unmount();

    // When motion is allowed, clicking a filter triggers .models-grid-settle
    mockMatchMedia(false);
    const modelsMotion = render(<ModelLineupSection />);
    expect(modelsMotion.container.querySelector('.models-grid-settle')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'DEFENDER 90' }));
    expect(modelsMotion.container.querySelector('.models-grid-settle')).toBeInTheDocument();
  });
});
