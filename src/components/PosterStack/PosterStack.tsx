import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import {
  cancelScrollLock,
  isScrollLocked,
  isScrollLockSuppressed,
  lockScrollForDuration
} from '../../hooks/useLenis';

gsap.registerPlugin(ScrollTrigger);

export interface PosterItem {
  id: string;
  component: React.ReactNode;
  color: string;
  skipScrollLock?: boolean;
}

interface PosterStackProps {
  posters: PosterItem[];
  className?: string;
}

/**
 * Returns a rich, harmonious underlay framing color suitable with the poster's color.
 * When the poster content scales down to 0.96 on scroll, this color frames the poster.
 */
export const getSuitableUnderlayColor = (color: string): string => {
  const c = color.toUpperCase();
  switch (c) {
    case '#EBB945': // Mustard: rich warm dark amber
      return '#5C4410';
    case '#7C0F0F': // Deep Red: rich dark burgundy
      return '#380707';
    case '#E4501A': // Burnt Orange: rich dark rust
      return '#5C1D06';
    case '#1428D0': // Cobalt: rich dark navy
      return '#0A1468';
    case '#000000': // Black: pure black
      return '#000000';
    case '#F5EDDF': // Warm Cream: subtle parchment shadow frame
      return '#E8DAC2';
    case '#FBF1DC': // Cream: dark warm tone
      return '#26221A';
    default:
      return color;
  }
};

export const PosterStack: React.FC<PosterStackProps> = ({ posters, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimmerRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Synchronize document background color on initial mount with the first poster
  useEffect(() => {
    if (typeof document !== 'undefined' && posters.length > 0) {
      document.documentElement.style.backgroundColor = posters[0].color;
      document.body.style.backgroundColor = posters[0].color;
    }
  }, [posters]);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      // Poster stacked scroll parallax, scaling, and dimming (desktop sticky stack only)
      posters.forEach((_, idx) => {
        if (idx === 0) return;

        const currentEl = sectionRefs.current[idx];
        const prevContent = contentRefs.current[idx - 1];
        const prevDimmer = dimmerRefs.current[idx - 1];
        if (!currentEl || !prevContent) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: currentEl,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            invalidateOnRefresh: true
          }
        });

        tl.fromTo(
          prevContent,
          { scale: 1 },
          { scale: 0.965, ease: 'none', force3D: true },
          0
        );

        if (prevDimmer) {
          tl.fromTo(
            prevDimmer,
            { opacity: 0 },
            { opacity: 0.1, ease: 'none' },
            0
          );
        }
      });
    }, containerRef);

    return () => {
      mm.revert();
    };
  }, [posters]);

  // Lock each non-hero poster page (idx >= 1) flush at top: 0 for 0.45 seconds when scrolling down (desktop fine-pointer only)
  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current || posters.length < 2) return;

    const desktopQuery = window.matchMedia('(min-width: 901px) and (pointer: fine)');
    const container = containerRef.current;
    let lastY = window.scrollY;
    let recentLockedIdx: number | null = null;
    let recentLockedY = 0;
    let isDraggingScrollbar = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.clientX >= document.documentElement.clientWidth) {
        isDraggingScrollbar = true;
      }
    };

    const onPointerUp = () => {
      if (isDraggingScrollbar) {
        isDraggingScrollbar = false;
        lastY = window.scrollY;
      }
    };

    let cachedTops: number[] = [];

    const computePosterTops = (): number[] => {
      const stackTop = container.getBoundingClientRect().top + window.scrollY;
      const tops: number[] = [];
      let offset = 0;
      for (let i = 0; i < posters.length; i++) {
        tops.push(Math.round(stackTop + offset));
        offset += sectionRefs.current[i]?.offsetHeight ?? 0;
      }
      cachedTops = tops;
      return tops;
    };

    computePosterTops();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => computePosterTops()) : null;
    resizeObserver?.observe(container);

    const handleScroll = () => {
      const currY = window.scrollY;

      if (!desktopQuery.matches || isDraggingScrollbar || isScrollLocked() || isScrollLockSuppressed()) {
        lastY = currY;
        return;
      }

      const prevY = lastY;
      lastY = currY;

      // Never hold when scrolling up (only lock on downward scroll)
      if (currY <= prevY) {
        if (recentLockedIdx !== null && Math.abs(currY - recentLockedY) > 160) {
          recentLockedIdx = null;
        }
        return;
      }

      const tops = cachedTops.length === posters.length ? cachedTops : computePosterTops();

      if (recentLockedIdx !== null && Math.abs(currY - recentLockedY) > 160) {
        recentLockedIdx = null;
      }

      let matchedIdx = -1;

      // Scrolling down: find first non-hero poster boundary crossed (skipping Join/opted-out posters)
      for (let i = 1; i < tops.length; i++) {
        if (posters[i]?.skipScrollLock || posters[i]?.id === 'join') {
          continue;
        }
        const topY = tops[i];
        if (prevY < topY - 2 && currY >= topY - 2) {
          if (recentLockedIdx === i && Math.abs(currY - recentLockedY) <= 160) {
            continue;
          }
          matchedIdx = i;
          break;
        }
      }

      if (matchedIdx >= 1) {
        const lockY = tops[matchedIdx];
        recentLockedIdx = matchedIdx;
        recentLockedY = lockY;
        lastY = lockY;
        lockScrollForDuration(lockY, 450, () => {
          lastY = window.scrollY;
        });
      }
    };

    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        cancelScrollLock();
      }
      lastY = window.scrollY;
    };

    desktopQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('resize', computePosterTops, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    window.addEventListener('pointerup', onPointerUp, { capture: true, passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      resizeObserver?.disconnect();
      desktopQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('resize', computePosterTops);
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      window.removeEventListener('pointerup', onPointerUp, { capture: true });
      window.removeEventListener('scroll', handleScroll);
      cancelScrollLock();
    };
  }, [posters]);

  return (
    <div ref={containerRef} data-poster-stack="true" className={`relative w-full overflow-visible ${className}`}>
      {posters.map((poster, idx) => (
        <section
          key={poster.id}
          id={poster.id}
          ref={(el) => {
            sectionRefs.current[idx] = el;
          }}
          className={`sticky top-0 w-full min-h-svh overflow-hidden box-border max-[900px]:relative max-[900px]:top-auto motion-reduce:relative motion-reduce:top-auto motion-reduce:[clip-path:none] motion-reduce:!transform-none motion-reduce:!opacity-100 ${
            idx > 0 && poster.color.toUpperCase() === '#F5EDDF' ? 'border-t border-[#111114]/12' : ''
          }`}
          style={{
            zIndex: idx + 1,
            backgroundColor: getSuitableUnderlayColor(poster.color)
          }}
        >
          <div
            ref={(el) => {
              contentRefs.current[idx] = el;
            }}
            className="relative w-full min-h-svh overflow-hidden origin-center box-border [contain:layout_paint] motion-reduce:!transform-none"
            style={{
              backgroundColor: poster.color
            }}
          >
            {poster.component}
            <div
              ref={(el) => {
                dimmerRefs.current[idx] = el;
              }}
              className="absolute inset-0 bg-black opacity-0 pointer-events-none z-[990] will-change-[opacity] motion-reduce:hidden"
            />
          </div>
        </section>
      ))}
    </div>
  );
};
