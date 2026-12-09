import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

const ROW_OUTER_CLASS = 'overflow-visible';
const ROW_TRACK_CLASS = 'js-row-track flex items-center gap-[clamp(24px,4vw,48px)] whitespace-nowrap w-max -ml-[10vw] will-change-transform';
const WORD_FILLED_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-[#111114]/[0.1]';
const WORD_OUTLINED_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-transparent [-webkit-text-stroke:2px_rgba(17,17,20,0.18)] max-md:[-webkit-text-stroke:1.5px_rgba(17,17,20,0.18)]';
const DOT_CLASS = 'font-display text-[clamp(3rem,8vw,8rem)] text-[#F59E0B]/70';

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
          { x: -24, letterSpacing: '0.03em', opacity: 0 },
          { x: 0, letterSpacing: '-0.02em', opacity: 1, duration: 0.85, stagger: 0.12, ease: 'power3.out' },
          0.18
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex flex-col justify-end pt-[clamp(64px,7vw,96px)] pb-[clamp(64px,8vw,108px)] px-[clamp(24px,5vw,64px)] max-[900px]:pt-[76px] max-[900px]:px-6 max-[600px]:px-5 max-[900px]:pb-16"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 60% at 50% 38%, rgba(245, 158, 11, 0.12) 0%, rgba(245, 237, 223, 0) 70%)'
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

      {/* Smooth warm cream scrim rising behind the editorial footer band */}
      <div
        className="absolute inset-x-0 bottom-0 h-[48%] max-[900px]:h-[58%] pointer-events-none z-[2] bg-gradient-to-t from-[#F5EDDF] via-[#F5EDDF]/95 to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Copy Block */}
      <div
        className="relative z-[3] isolate grid grid-cols-[1.15fr_1fr] max-[900px]:grid-cols-1 gap-8 max-[900px]:gap-4 items-end w-full"
        data-motion="supporting-text"
      >
        <h2 className="js-copy-line font-serif italic text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.02] tracking-[-0.02em] text-[#111114] m-0">
          &ldquo;Built for lifters, <span className="text-[#D97706]">not guesswork.&rdquo;</span>
        </h2>
        <p className="js-copy-line font-serif text-[clamp(1.08rem,1.5vw,1.35rem)] max-[900px]:text-[1.06rem] leading-[1.52] text-[#111114]/90 max-w-[500px] m-0">
          Stay on top of your protein, fuel your workouts with the right carbs, and log your meals wherever you are.
        </p>
      </div>
    </section>
  );
};
