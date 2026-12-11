import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

export interface PosterItem {
  id: string;
  component: React.ReactNode;
  color: string;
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

  return (
    <div ref={containerRef} className={`relative w-full overflow-visible ${className}`}>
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
