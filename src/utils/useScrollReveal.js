import { useState, useEffect, useRef } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * Shared architectural scroll-reveal hook.
 * Triggers once when an element enters the viewport (or is already above it after an anchor jump),
 * immediately disconnects the IntersectionObserver, and bypasses hidden state under reduced motion.
 */
export function useScrollReveal({
  threshold = 0.12,
  rootMargin = '0px 0px -48px 0px',
  disabled = false,
  forceObserve = false
} = {}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isTest = !forceObserve && typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
  const skipReveal =
    disabled ||
    prefersReducedMotion ||
    isTest ||
    typeof window === 'undefined' ||
    typeof IntersectionObserver === 'undefined';

  const [hasIntersected, setHasIntersected] = useState(false);
  const isRevealed = skipReveal || hasIntersected;

  useEffect(() => {
    if (skipReveal || hasIntersected) {
      return;
    }

    const node = ref.current;
    if (!node) {
      return;
    }

    let revealed = false;
    let rafId = null;

    const revealNow = () => {
      if (revealed) return;
      revealed = true;
      setHasIntersected(true);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const checkPosition = () => {
      rafId = null;
      if (revealed) return;
      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      if (rect.top <= viewportHeight * 0.92) {
        revealNow();
      }
    };

    const onScroll = () => {
      if (revealed || rafId !== null) return;
      rafId = window.requestAnimationFrame(checkPosition);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          revealNow();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [skipReveal, hasIntersected, threshold, rootMargin]);

  return { ref, isRevealed, prefersReducedMotion };
}
