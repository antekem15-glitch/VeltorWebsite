import { useEffect, useState, type RefObject } from 'react';

/**
 * Progressive Enhancement hook for SystemEstimator.tsx:
 * Keeps the main thread free during initial First-Fold paint by deferring
 * interactive state synchronization until user intent (pointerdown, focusin, keydown)
 * or browser idle time (requestIdleCallback).
 */
export function useDeferredEstimatorHydration(
  containerRef: RefObject<HTMLElement | null>
): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (hydrated || typeof window === 'undefined') return;

    let cancelled = false;
    const activate = () => {
      if (!cancelled) setHydrated(true);
    };

    const el = containerRef.current;
    const events: Array<keyof HTMLElementEventMap> = ['pointerdown', 'focusin', 'keydown'];
    if (el) {
      for (const evt of events) {
        el.addEventListener(evt, activate, { once: true, passive: true });
      }
    }

    let idleId: number | null = null;
    let timerId: number | null = null;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(activate, { timeout: 1400 });
    } else {
      timerId = window.setTimeout(activate, 900);
    }

    return () => {
      cancelled = true;
      if (el) {
        for (const evt of events) {
          el.removeEventListener(evt, activate);
        }
      }
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [containerRef, hydrated]);

  return hydrated;
}
