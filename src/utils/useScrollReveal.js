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

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setHasIntersected(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [skipReveal, hasIntersected, threshold, rootMargin]);

  return { ref, isRevealed, prefersReducedMotion };
}
