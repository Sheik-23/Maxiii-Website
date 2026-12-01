import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

const ROW_OUTER_CLASS = 'overflow-visible will-change-[transform,opacity]';
const ROW_TRACK_CLASS = 'js-row-track flex items-center gap-[clamp(24px,4vw,48px)] whitespace-nowrap w-max -ml-[10vw] will-change-transform';
const WORD_FILLED_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-cream';
const WORD_OUTLINED_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-transparent [-webkit-text-stroke:2px_#FBF1DC] max-md:[-webkit-text-stroke:1.5px_#FBF1DC]';
const DOT_CLASS = 'font-display text-[clamp(3rem,8vw,8rem)] text-saffron';

const ROWS_CONFIG = [
  { id: 'r1', outlined: false, fromX: -2, toX: -12 },
  { id: 'r2', outlined: true, fromX: -12, toX: -2 },
  { id: 'r3', outlined: false, fromX: -4, toX: -15 },
  { id: 'r4', outlined: true, fromX: -14, toX: -4 }
] as const;

export const TrainingFloorScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const rowOuterRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 76%',
          once: true
        }
      });

      const validOuters = rowOuterRefs.current.filter(Boolean) as HTMLDivElement[];
      if (validOuters.length > 0) {
        tl.fromTo(
          validOuters,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out' },
          0
        );
      }

      const scrollConfig = {
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      };

      // Drive horizontal scroll scrub strictly on inner tracks so entrance y/opacity never collides with xPercent
      ROWS_CONFIG.forEach((cfg, idx) => {
        const track = rowOuterRefs.current[idx]?.querySelector('.js-row-track');
        if (track) {
          gsap.fromTo(
            track,
            { xPercent: cfg.fromX },
            { xPercent: cfg.toX, ease: 'none', scrollTrigger: scrollConfig }
          );
        }
      });

      const copyLines = containerRef.current?.querySelectorAll('.js-copy-line');
      if (copyLines && copyLines.length > 0) {
        tl.fromTo(
          copyLines,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out' },
          0.2
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-svh bg-cobalt text-cream overflow-hidden box-border flex flex-col justify-end pt-[clamp(64px,7vw,96px)] pb-[clamp(64px,8vw,108px)] px-[clamp(24px,5vw,64px)] max-[900px]:pt-[76px] max-[900px]:px-6 max-[600px]:px-5 max-[900px]:pb-16"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 85% 70% at 50% 40%, rgba(32, 58, 245, 0.55) 0%, rgba(20, 40, 208, 0.96) 60%, #0b188a 100%)'
      }}
      aria-label="Fuel the lift Poster"
    >
      <div
        className="absolute inset-x-0 top-0 bottom-[26%] max-[900px]:bottom-[34%] flex flex-col justify-evenly pointer-events-none select-none z-[1] opacity-90"
        data-motion="giant-type"
      >
        {ROWS_CONFIG.map((cfg, idx) => {
          const wordClass = cfg.outlined ? WORD_OUTLINED_CLASS : WORD_FILLED_CLASS;
          return (
            <div
              key={cfg.id}
              ref={(el) => {
                rowOuterRefs.current[idx] = el;
              }}
              className={ROW_OUTER_CLASS}
            >
              <div className={ROW_TRACK_CLASS}>
                {[0, 1, 2, 3].map((rep) => (
                  <React.Fragment key={rep}>
                    <span className={wordClass}>Fuel the lift</span>
                    <span className={DOT_CLASS} aria-hidden="true">•</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Smooth cobalt scrim rising behind the editorial footer band */}
      <div
        className="absolute inset-x-0 bottom-0 h-[48%] max-[900px]:h-[58%] pointer-events-none z-[2] bg-gradient-to-t from-[#09157a] via-[#0b188a]/95 to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Copy Block matching Hero / Macros / Adaptive posters */}
      <div
        className="relative z-[3] isolate grid grid-cols-[1.15fr_1fr] max-[900px]:grid-cols-1 gap-8 max-[900px]:gap-4 items-end w-full"
        data-motion="supporting-text"
      >
        <h2 className="js-copy-line font-serif italic text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.02] tracking-[-0.02em] text-cream m-0 will-change-[transform,opacity]">
          "Built for lifters, not guesswork."
        </h2>
        <p className="js-copy-line font-serif text-[clamp(1.08rem,1.5vw,1.35rem)] max-[900px]:text-[1.06rem] leading-[1.52] text-cream/95 max-w-[500px] m-0 will-change-[transform,opacity]">
          Stay on top of your protein, fuel your workouts with the right carbs, and log your meals wherever you are.
        </p>
      </div>
    </section>
  );
};
