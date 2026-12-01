import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

const TDEE_PILLARS = [
  {
    label: 'Personal',
    detail:
      'Two people with the same height, weight, and age can burn very different calories. A formula treats them the same; MAXIII finds your real number.'
  },
  {
    label: 'Self-correcting',
    detail:
      'When your metabolism, training volume, or body weight shifts, your daily target follows instead of staying stuck on a static guess.'
  },
  {
    label: 'Steady through noise',
    detail:
      'Built on weeks of data and a smoothed weight trend, so one heavy meal or a sudden water-weight jump never throws off your target.'
  },
  {
    label: 'Closer over time',
    detail:
      'Consistent logging narrows in on your true maintenance far more reliably than textbook equations ever can.'
  },
  {
    label: 'Reliable goals',
    detail:
      'An accurate maintenance baseline means lose, hold, and gain targets move your weight the way you planned.'
  },
  {
    label: 'Explainable statistics',
    detail:
      'Shows estimate confidence and why a target moved using transparent trend statistics—predictable, grounded math with zero guesswork.'
  },
  {
    label: 'Yield-powered intake',
    detail:
      'Your raw-to-cooked home food engine feeds cleaner intake data than typical trackers, making every TDEE update sharper.'
  }
] as const;

export const AdaptiveTdeeScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const trendPathRef = useRef<SVGPathElement>(null);
  const ledgerRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 78%',
          once: true
        }
      });

      const titleWords = titleRef.current?.querySelectorAll('.js-tdee-word');
      if (titleWords && titleWords.length > 0) {
        tl.fromTo(
          titleWords,
          { clipPath: 'inset(-20% -15% 108% -15%)', y: 36, opacity: 0 },
          {
            clipPath: 'inset(-20% -15% -20% -15%)',
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.09,
            ease: 'power4.out'
          },
          0
        );
      }

      if (leadRef.current) {
        tl.fromTo(
          leadRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 0.92, duration: 0.75, ease: 'power3.out' },
          0.18
        );
      }

      if (chartRef.current) {
        tl.fromTo(
          chartRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
          0.22
        );
      }

      if (trendPathRef.current) {
        const len = trendPathRef.current.getTotalLength();
        gsap.set(trendPathRef.current, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          trendPathRef.current,
          { strokeDashoffset: 0, duration: 1.25, ease: 'power2.out' },
          0.28
        );
      }

      const rows = ledgerRef.current?.querySelectorAll('.js-tdee-row');
      if (rows && rows.length > 0) {
        tl.fromTo(
          rows,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: 'power3.out' },
          0.16
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-svh bg-black text-cream overflow-hidden box-border flex items-center py-[clamp(68px,6.5vw,92px)] px-[clamp(24px,5vw,64px)] max-[900px]:pt-[88px] max-[900px]:pb-14 max-[900px]:px-6 max-[600px]:px-5"
      aria-label="Adaptive TDEE Poster"
    >
      {/* Subtle radial glow framing dark canvas */}
      <div
        className="absolute inset-0 pointer-events-none z-[0]"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 22% 45%, rgba(255, 138, 31, 0.09) 0%, rgba(20, 40, 208, 0.06) 45%, transparent 78%)'
        }}
        aria-hidden="true"
      />

      <div className="relative z-[2] isolate w-full max-w-[1320px] mx-auto grid grid-cols-[1.02fr_0.98fr] max-[960px]:grid-cols-1 gap-[clamp(28px,5vw,72px)] items-center">
        {/* Left Column: Editorial Headline + Strength Statement + Trend Curve Graphic */}
        <div className="flex flex-col justify-center gap-6 max-[960px]:gap-5">
          <div data-motion="giant-type">
            <h2
              ref={titleRef}
              aria-label="Adaptive TDEE"
              className="font-display text-[clamp(3.4rem,7.2vw,6.8rem)] max-[900px]:text-[clamp(2.8rem,12vw,4.8rem)] uppercase leading-[0.9] tracking-[-0.02em] text-cream m-0"
            >
              <span className="js-tdee-word inline-block will-change-[transform,opacity,clip-path]">Adaptive</span>{' '}
              <span className="js-tdee-word inline-block text-saffron will-change-[transform,opacity,clip-path]">TDEE</span>
            </h2>
          </div>

          <div data-motion="supporting-text">
            <p
              ref={leadRef}
              className="font-serif text-[clamp(1.12rem,1.55vw,1.38rem)] leading-[1.5] text-cream/92 max-w-[510px] m-0 will-change-[transform,opacity]"
            >
              Its strength is simple: instead of locking you into a static textbook guess, MAXIII tracks how your body actually responds across weeks of real logs.
            </p>
          </div>

          {/* Editorial Signal-vs-Noise Trend Curve */}
          <div
            ref={chartRef}
            className="mt-1 pt-5 border-t border-cream/15 max-w-[500px] will-change-[transform,opacity]"
            aria-hidden="true"
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-cream/60 mb-2.5">
              <span>Daily weight noise</span>
              <span className="text-saffron">Smoothed TDEE trend</span>
            </div>
            <svg viewBox="0 0 460 112" className="w-full h-auto block overflow-visible" fill="none">
              <line x1="0" y1="88" x2="460" y2="88" stroke="#FBF1DC" strokeOpacity="0.12" strokeWidth="1" />
              <line x1="0" y1="52" x2="460" y2="52" stroke="#FBF1DC" strokeOpacity="0.12" strokeDasharray="4 5" strokeWidth="1" />
              {/* Jagged raw scale fluctuations */}
              <path
                d="M 0 74 L 38 42 L 74 82 L 114 58 L 152 24 L 190 68 L 228 48 L 266 78 L 304 38 L 344 54 L 382 32 L 420 46 L 460 36"
                stroke="#FBF1DC"
                strokeOpacity="0.28"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Smooth exponential TDEE convergence curve */}
              <path
                ref={trendPathRef}
                d="M 0 68 C 90 66, 155 56, 230 50 C 310 44, 385 40, 460 38"
                stroke="#FF8A1F"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="460" cy="38" r="4.5" fill="#FF8A1F" />
              <circle cx="460" cy="38" r="10" fill="#FF8A1F" fillOpacity="0.2" />
            </svg>
          </div>
        </div>

        {/* Right Column: Editorial Ledger of Adaptive TDEE Pillars */}
        <div data-motion="supporting-text">
          <ul
            ref={ledgerRef}
            className="list-none m-0 p-0 border-t border-cream/15 flex flex-col"
            aria-label="Adaptive TDEE capabilities"
          >
            {TDEE_PILLARS.map((item) => (
              <li
                key={item.label}
                className="js-tdee-row py-3 max-[900px]:py-3.5 border-b border-cream/15 grid grid-cols-[152px_1fr] max-[600px]:grid-cols-1 gap-x-5 gap-y-1 items-baseline will-change-[transform,opacity]"
              >
                <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.09em] text-saffron">
                  {item.label}
                </span>
                <span className="font-sans text-[14.5px] max-[900px]:text-[15px] leading-[1.5] text-cream/88">
                  {item.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

