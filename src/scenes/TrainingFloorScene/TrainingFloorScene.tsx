import React, { useEffect, useRef, useState } from 'react';

const ROW_TRACK_CLASS =
  'flex flex-nowrap whitespace-nowrap leading-[0.9] will-change-transform w-max motion-reduce:!animate-none';
const WORD_PRIMARY_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-[#111114]/[0.095]';
const WORD_SECONDARY_CLASS =
  'font-display text-[clamp(4.5rem,13vw,12rem)] max-md:text-[clamp(3.2rem,15vw,5.5rem)] leading-[0.9] tracking-[-0.02em] uppercase text-[#111114]/[0.045]';
const DOT_CLASS = 'font-display text-[clamp(3rem,8vw,8rem)] text-[#F59E0B]/65';

const ROWS_CONFIG = [
  { id: 'r1', secondary: false, animClass: 'animate-[scrollMarqueeLeft_48s_linear_infinite]' },
  { id: 'r2', secondary: true, animClass: 'animate-[scrollMarqueeRight_56s_linear_infinite]' },
  { id: 'r3', secondary: false, animClass: 'animate-[scrollMarqueeLeft_44s_linear_infinite]' },
  { id: 'r4', secondary: true, animClass: 'animate-[scrollMarqueeRight_60s_linear_infinite]' }
] as const;

const HALF_REPEAT_COUNT = 2;

export const TrainingFloorScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const playState = isInView ? 'running' : 'paused';

  return (
    <section
      ref={containerRef}
      className="relative isolate w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex flex-col justify-end pt-[clamp(64px,7vw,96px)] pb-[clamp(64px,8vw,108px)] px-[clamp(24px,5vw,64px)] max-[900px]:pt-[76px] max-[900px]:px-6 max-[600px]:px-5 max-[900px]:pb-16"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 60% at 50% 38%, rgba(245, 158, 11, 0.12) 0%, rgba(245, 237, 223, 0) 70%)'
      }}
      aria-label="Fuel the lift Poster"
    >
      {/* Pure GPU compositor marquee backdrop without heavy glyph-stroke tessellation */}
      <div
        className="absolute inset-x-0 top-0 bottom-[26%] max-[900px]:bottom-[34%] flex flex-col justify-evenly pointer-events-none select-none z-[1] overflow-hidden [contain:layout_style_paint]"
        data-motion="giant-type"
      >
        {ROWS_CONFIG.map((cfg) => {
          const wordClass = cfg.secondary ? WORD_SECONDARY_CLASS : WORD_PRIMARY_CLASS;
          return (
            <div key={cfg.id} className="overflow-hidden">
              <div
                className={`${ROW_TRACK_CLASS} ${cfg.animClass}`}
                style={{ animationPlayState: playState }}
              >
                {[0, 1].map((half) => (
                  <div
                    key={half}
                    className="flex flex-nowrap items-center gap-[clamp(24px,4vw,48px)] pr-[clamp(24px,4vw,48px)] shrink-0"
                    aria-hidden={half === 1 ? 'true' : undefined}
                  >
                    {Array.from({ length: HALF_REPEAT_COUNT }, (_, rep) => (
                      <React.Fragment key={rep}>
                        <span className={wordClass}>Fuel the lift</span>
                        <span className={DOT_CLASS} aria-hidden="true">&bull;</span>
                      </React.Fragment>
                    ))}
                  </div>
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

      {/* Editorial Copy Block (rendered steadily without ScrollTrigger stutter) */}
      <div
        className="relative z-[3] isolate grid grid-cols-[1.15fr_1fr] max-[900px]:grid-cols-1 gap-8 max-[900px]:gap-4 items-end w-full"
        data-motion="supporting-text"
      >
        <h2 className="font-serif italic text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1.02] tracking-[-0.02em] text-[#111114] m-0">
          &ldquo;Built for lifters, <span className="text-[#D97706]">not guesswork.&rdquo;</span>
        </h2>
        <p className="font-serif text-[clamp(1.08rem,1.5vw,1.35rem)] max-[900px]:text-[1.06rem] leading-[1.52] text-[#111114]/90 max-w-[500px] m-0">
          Stay on top of your protein, fuel your workouts with the right carbs, and log your meals wherever you are.
        </p>
      </div>
    </section>
  );
};
