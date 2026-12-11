import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let activeLockCleanup: (() => void) | null = null;
let isLocked = false;
let suppressLockUntil = 0;
let suppressNavbarRevealUntil = 0;

export const getLenis = () => activeLenis;

export const isScrollLocked = (): boolean => isLocked;

export const isNavbarRevealSuppressed = (): boolean =>
  isLocked || performance.now() < suppressNavbarRevealUntil;

export const isScrollLockSuppressed = (): boolean => performance.now() < suppressLockUntil;

export const setLenisPaused = (paused: boolean): void => {
  if (!activeLenis) return;
  if (paused) {
    activeLenis.stop();
  } else if (!isLocked) {
    activeLenis.start();
  }
};

export const suppressScrollLock = (durationMs: number = 1400): void => {
  suppressLockUntil = Math.max(suppressLockUntil, performance.now() + durationMs);
};

export const cancelScrollLock = (): void => {
  if (activeLockCleanup) {
    activeLockCleanup();
    activeLockCleanup = null;
  }
  isLocked = false;
};

/**
 * Smoothly settles onto `targetY` like a natural magnetic detent and holds
 * for `durationMs` total (default 450ms: brief ease-out settle + calm rest),
 * immediately releasing if the user intentionally scrolls upward.
 */
export const lockScrollForDuration = (
  targetY: number,
  durationMs: number = 450,
  onUnlock?: () => void
): void => {
  if (typeof window === 'undefined') return;
  cancelScrollLock();

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedY = Math.max(0, Math.min(Math.round(targetY), maxScroll));

  isLocked = true;
  suppressNavbarRevealUntil = performance.now() + durationMs + 140;

  let settleRafId: number | null = null;
  let lastTouchY: number | null = null;
  let currentAnimatedY = window.scrollY;
  const distance = Math.abs(clampedY - currentAnimatedY);
  const settleDuration = distance > 3 ? Math.min(220, Math.max(120, distance * 1.8)) : 0;

  // Stop Lenis momentum cleanly, then ease smoothly into clampedY
  if (activeLenis) {
    activeLenis.stop();
  }

  if (settleDuration > 0) {
    const startY = currentAnimatedY;
    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const stepSettle = (now: number) => {
      if (!isLocked) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / settleDuration);
      currentAnimatedY = startY + (clampedY - startY) * easeOutCubic(progress);
      window.scrollTo(0, currentAnimatedY);
      ScrollTrigger.update();

      if (progress < 1) {
        settleRafId = requestAnimationFrame(stepSettle);
      } else {
        settleRafId = null;
        currentAnimatedY = clampedY;
        window.scrollTo(0, clampedY);
        ScrollTrigger.update();
      }
    };

    settleRafId = requestAnimationFrame(stepSettle);
  } else {
    window.scrollTo(0, clampedY);
    ScrollTrigger.update();
  }

  const releaseImmediately = () => {
    if (activeLockCleanup) {
      activeLockCleanup();
      activeLockCleanup = null;
    }
    onUnlock?.();
  };

  const handleWheel = (e: WheelEvent) => {
    // Allow immediate escape if the user intentionally scrolls upward
    if (e.deltaY < -4) {
      suppressScrollLock(450);
      releaseImmediately();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  };

  const handleTouchStart = (e: TouchEvent) => {
    lastTouchY = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: TouchEvent) => {
    const touchY = e.touches[0]?.clientY;
    if (lastTouchY !== null && touchY !== undefined && touchY - lastTouchY > 10) {
      // Swiping down on screen = scrolling page UP -> release immediately
      suppressScrollLock(450);
      releaseImmediately();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        (active as HTMLElement).isContentEditable)
    ) {
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') {
      suppressScrollLock(450);
      releaseImmediately();
      return;
    }
    if (
      e.key === 'ArrowDown' ||
      e.key === 'PageDown' ||
      e.key === ' ' ||
      e.key === 'Spacebar' ||
      e.key === 'End'
    ) {
      e.preventDefault();
    }
  };

  const pinScroll = () => {
    if (settleRafId !== null) return;
    if (Math.abs(window.scrollY - clampedY) > 1) {
      window.scrollTo(0, clampedY);
    }
  };

  // Release immediately if user grabs the browser scrollbar
  const releaseOnScrollbarDrag = (e: PointerEvent) => {
    if (e.clientX >= document.documentElement.clientWidth) {
      suppressScrollLock(1200);
      releaseImmediately();
    }
  };

  window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
  window.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
  window.addEventListener('keydown', handleKeyDown, { capture: true });
  window.addEventListener('pointerdown', releaseOnScrollbarDrag, { capture: true });
  window.addEventListener('scroll', pinScroll, { passive: true });

  const timerId = window.setTimeout(releaseImmediately, durationMs);

  activeLockCleanup = () => {
    window.clearTimeout(timerId);
    if (settleRafId !== null) {
      cancelAnimationFrame(settleRafId);
      settleRafId = null;
    }
    window.removeEventListener('wheel', handleWheel, { capture: true });
    window.removeEventListener('touchstart', handleTouchStart, { capture: true });
    window.removeEventListener('touchmove', handleTouchMove, { capture: true });
    window.removeEventListener('keydown', handleKeyDown, { capture: true });
    window.removeEventListener('pointerdown', releaseOnScrollbarDrag, { capture: true });
    window.removeEventListener('scroll', pinScroll);
    isLocked = false;
    if (activeLenis) {
      activeLenis.scrollTo(window.scrollY, { immediate: true, force: true });
      activeLenis.start();
    }
  };
};

/**
 * Computes the natural (non-sticky) document Y offset for a target element,
 * handling sections nested inside sticky PosterStack containers accurately.
 */
export const getSectionScrollTop = (el: HTMLElement): number => {
  const posterStack = el.closest('[data-poster-stack="true"]');
  if (posterStack && el.parentElement === posterStack) {
    const stackTop = posterStack.getBoundingClientRect().top + window.scrollY;
    let offset = 0;
    const children = Array.from(posterStack.children) as HTMLElement[];
    for (const child of children) {
      if (child === el) break;
      offset += child.offsetHeight;
    }
    return Math.max(0, Math.round(stackTop + offset));
  }

  return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
};

export const scrollToSectionById = (
  id: string,
  options: { immediate?: boolean } = {}
): boolean => {
  const el = document.getElementById(id);
  if (!el) return false;

  const targetY = getSectionScrollTop(el);
  const { immediate = false } = options;

  cancelScrollLock();
  suppressScrollLock(immediate ? 400 : 1600);

  if (activeLenis) {
    activeLenis.scrollTo(targetY, {
      immediate,
      force: true,
      onComplete: () => {
        suppressScrollLock(150);
      }
    });
  } else {
    window.scrollTo({
      top: targetY,
      behavior: immediate ? 'auto' : 'smooth'
    });
  }

  if (immediate) {
    window.scrollTo(0, targetY);
  }

  return true;
};

export const resetScroll = async () => {
  cancelScrollLock();
  suppressScrollLock(500);
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo(0, 0);
  if (document.fonts) {
    await document.fonts.ready;
  }
  ScrollTrigger.refresh();
};

export function useLenis() {
  useEffect(() => {
    // Respect prefers-reduced-motion: Lenis off
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.22,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0
    });
    activeLenis = lenis;

    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const normPath = window.location.pathname.replace(/\/+$/, '') || '/';
    const isSectionPath = normPath === '/training' || normPath === '/scanner' || normPath === '/join';
    if (!window.location.hash && !isSectionPath && (navEntry?.type === 'reload' || window.scrollY === 0)) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      lenis.scrollTo(0, { immediate: true, force: true });
    }

    // Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    let isMounted = true;

    // Refresh triggers after fonts are ready
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (isMounted) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      isMounted = false;
      cancelScrollLock();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      activeLenis = null;
    };
  }, []);
}
