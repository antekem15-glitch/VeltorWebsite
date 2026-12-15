let activeScrollRaf: number | null = null;

function cancelActiveScroll() {
  if (activeScrollRaf !== null) {
    window.cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = null;
  }
}

function computeScrollTop(sectionId: string): number | null {
  const target = document.getElementById(sectionId);
  if (!target) return null;

  const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
  const visibleHeading = Array.from(target.querySelectorAll('h2')).find(
    (el) => el.offsetParent !== null
  );

  // For the funnel, guarantee the interactive card and all Step 1 buttons fit inside the viewport.
  if (sectionId === 'funnel') {
    const card = document.getElementById('funnel-card');
    const headingTop = visibleHeading
      ? window.scrollY + visibleHeading.getBoundingClientRect().top
      : window.scrollY + target.getBoundingClientRect().top;

    if (card && window.innerWidth < 1024) {
      const cardRect = card.getBoundingClientRect();
      const cardTop = window.scrollY + cardRect.top;
      const cardBottom = cardTop + cardRect.height;
      const headingAlignedScroll = Math.max(0, headingTop - headerHeight - 12);
      const visibleBottomAtHeading = headingAlignedScroll + window.innerHeight - 12;

      if (cardBottom > visibleBottomAtHeading) {
        return Math.max(0, cardTop - headerHeight - 10);
      }
      return headingAlignedScroll;
    }

    return Math.max(0, headingTop - headerHeight - 16);
  }

  const anchorEl = visibleHeading || target;
  const rect = anchorEl.getBoundingClientRect();
  return Math.max(0, window.scrollY + rect.top - headerHeight - 16);
}

export function scrollToSection(sectionId: string): boolean {
  if (typeof window === 'undefined') return false;
  const initialTarget = computeScrollTop(sectionId);
  if (initialTarget === null) return false;

  cancelActiveScroll();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    window.scrollTo({ top: initialTarget, behavior: 'instant' });
    return true;
  }

  const startY = window.scrollY;
  const durationMs = 360;
  const startTime = performance.now();

  const stopOnUserInput = () => {
    cancelActiveScroll();
    cleanupListeners();
  };
  const cleanupListeners = () => {
    window.removeEventListener('wheel', stopOnUserInput);
    window.removeEventListener('touchstart', stopOnUserInput);
  };

  window.addEventListener('wheel', stopOnUserInput, { passive: true, once: true });
  window.addEventListener('touchstart', stopOnUserInput, { passive: true, once: true });

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    // Cubic ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    const liveTarget = computeScrollTop(sectionId) ?? initialTarget;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTarget = Math.min(liveTarget, maxScroll);
    const nextY = startY + (clampedTarget - startY) * eased;

    window.scrollTo({ top: nextY, behavior: 'instant' });

    if (progress < 1) {
      activeScrollRaf = window.requestAnimationFrame(step);
    } else {
      activeScrollRaf = null;
      cleanupListeners();
      const finalTop = computeScrollTop(sectionId);
      if (finalTop !== null) {
        window.scrollTo({ top: Math.min(finalTop, maxScroll), behavior: 'instant' });
      }
    }
  };

  activeScrollRaf = window.requestAnimationFrame(step);
  return true;
}
