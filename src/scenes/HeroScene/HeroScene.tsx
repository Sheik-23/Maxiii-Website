import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../motion/tokens';
import { MagneticButton } from '../../components/Button/MagneticButton';
import { HeroCalorieRing } from './HeroCalorieRing';

export const HeroScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  const narrativeRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      const heroWords = headlineRef.current?.querySelectorAll('.js-hero-word');
      if (heroWords && heroWords.length > 0) {
        tl.fromTo(
          heroWords,
          { yPercent: 115, skewY: 3, opacity: 0 },
          {
            yPercent: 0,
            skewY: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.08,
            ease: 'power4.out',
            force3D: true
          },
          0.1
        );
      }

      if (narrativeRef.current) {
        tl.fromTo(
          narrativeRef.current,
          { opacity: 0, y: 18 },
          { opacity: 0.92, y: 0, duration: 0.75, ease: 'power3.out' },
          0.36
        );
      }

      if (ruleRef.current) {
        tl.fromTo(
          ruleRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power3.out' },
          0.44
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { opacity: 0, y: 16, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' },
          0.54
        );
      }

      if (bottomBarRef.current) {
        tl.fromTo(
          bottomBarRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          0.66
        );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] flex flex-col justify-between pt-[calc(88px+env(safe-area-inset-top))] px-10 pb-[calc(28px+env(safe-area-inset-bottom))] max-[960px]:pt-[calc(80px+env(safe-area-inset-top))] max-[960px]:px-6 max-[600px]:px-5 max-[960px]:pb-[calc(28px+env(safe-area-inset-bottom))] overflow-hidden box-border"
      aria-label="Hero Poster"
    >
      {/* 12-Column Editorial Grid System */}
      <div className="relative z-10 w-full max-w-[1360px] mx-auto my-auto grid grid-cols-12 max-[960px]:grid-cols-1 gap-x-8 gap-y-8 items-center py-4">
        {/* Left Columns (1–7): Dominant Headline + Sub-headline + Rule + Primary CTA */}
        <div
          className="col-span-7 max-[960px]:col-span-1 flex flex-col justify-center gap-5 max-[960px]:gap-4 pr-4 max-[960px]:pr-0"
          data-motion="supporting-text"
        >
          <h1
            ref={headlineRef}
            className="font-serif italic text-[clamp(3.75rem,6.6vw,6.4rem)] max-[960px]:text-[clamp(2.75rem,11vw,4.2rem)] leading-[1.02] tracking-[-0.025em] text-[#111114] m-0"
            aria-label="Count what you actually eat."
          >
            <span className="inline-block overflow-hidden pl-[0.12em] -ml-[0.12em] pb-[0.28em] -mb-[0.28em] pr-[0.16em] -mr-[0.16em]">
              <span className="js-hero-word inline-block">&ldquo;Count</span>
            </span>{' '}
            <span className="inline-block overflow-hidden pl-[0.12em] -ml-[0.12em] pb-[0.28em] -mb-[0.28em] pr-[0.16em] -mr-[0.16em]">
              <span className="js-hero-word inline-block">what</span>
            </span>{' '}
            <span className="inline-block overflow-hidden pl-[0.14em] -ml-[0.14em] pb-[0.28em] -mb-[0.28em] pr-[0.16em] -mr-[0.16em]">
              <span className="js-hero-word inline-block">you</span>
            </span>
            <br className="max-[600px]:hidden" />{' '}
            <span className="inline-block overflow-hidden pl-[0.12em] -ml-[0.12em] pb-[0.28em] -mb-[0.28em] pr-[0.16em] -mr-[0.16em]">
              <span className="js-hero-word inline-block text-[#D97706]">actually</span>
            </span>{' '}
            <span className="inline-block overflow-hidden pl-[0.12em] -ml-[0.12em] pb-[0.28em] -mb-[0.28em] pr-[0.24em] -mr-[0.24em]">
              <span className="js-hero-word inline-block text-[#D97706]">eat.&rdquo;</span>
            </span>
          </h1>

          <p
            ref={narrativeRef}
            className="font-serif text-[clamp(1.06rem,1.28vw,1.24rem)] leading-[1.55] text-[#111114]/88 max-w-[540px] m-0 pt-1"
          >
            Maximise your gains. Every calorie and macro counted accurately, so you know exactly what&rsquo;s on your plate.
          </p>

          <span ref={ruleRef} className="block w-16 h-[2px] bg-[#F59E0B] origin-left my-1" aria-hidden="true" />

          <div ref={ctaRef} className="flex items-center gap-5 flex-wrap pt-1">
            <MagneticButton to="/#join">
              Join the waitlist
            </MagneticButton>
          </div>
        </div>

        {/* Right Columns (8–12): Interactive Calorie Ring */}
        <div
          className="col-span-5 max-[960px]:col-span-1 flex items-center justify-center"
          data-motion="giant-type"
        >
          <HeroCalorieRing />
        </div>
      </div>

      {/* Bottom Pre-Launch Centered Strip */}
      <div
        ref={bottomBarRef}
        className="relative z-10 w-full max-w-[1080px] mx-auto pt-4 flex flex-wrap items-center justify-center gap-x-12 gap-y-5"
      >
        {/* Left group: 5 overlapping amber badges + early adopters text */}
        <div className="flex items-center justify-center gap-4 max-[600px]:flex-col max-[600px]:text-center max-[600px]:gap-2.5">
          <div className="flex items-center -space-x-2.5 shrink-0" aria-hidden="true">
            <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCE0A2] to-[#ECA63E] border-[1.5px] border-[#111114] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#111114]" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6.5 6.5L17.5 17.5" />
                <path d="M3.5 9.5L9.5 3.5" />
                <path d="M14.5 20.5L20.5 14.5" />
                <path d="M5 11L11 5" />
                <path d="M13 19L19 13" />
              </svg>
            </span>
            <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCE0A2] to-[#ECA63E] border-[1.5px] border-[#111114] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#111114]" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 4v7a3 3 0 0 0 6 0V4" />
                <path d="M10 4v16" />
                <path d="M17 4v16" />
                <path d="M17 4c2 0 3 2 3 5s-1 4-3 4" />
              </svg>
            </span>
            <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCE0A2] to-[#ECA63E] border-[1.5px] border-[#111114] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#111114]" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="13" r="7.5" />
                <path d="M12 9.5V13l2.2 1.8" />
                <path d="M9.5 3h5" />
                <path d="M12 3v2.5" />
              </svg>
            </span>
            <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCE0A2] to-[#ECA63E] border-[1.5px] border-[#111114] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#111114]" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3.5c2.8 3.2 5.5 6.2 5.5 9.8a5.5 5.5 0 1 1-11 0c0-2.4 1.2-4.6 2.8-6.4.3 1.7 1.4 2.7 2.2 3-.1-2.4.1-4.3.5-6.4Z" />
              </svg>
            </span>
            <span className="w-10 h-10 rounded-full bg-gradient-to-b from-[#FCE0A2] to-[#ECA63E] border-[1.5px] border-[#111114] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#111114]" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7.5 12.5l3 3 6-6.5" />
              </svg>
            </span>
          </div>

          <div className="font-sans leading-[1.3]">
            <p className="m-0 text-[13.5px] font-bold text-[#111114]">
              Real meals, tracked right
            </p>
            <p className="m-0 text-[12.5px] text-[#111114]/65">
              Macros, home cooking &amp; training
            </p>
            <div className="flex items-center gap-0.5 mt-1 max-[600px]:justify-center" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg key={i} viewBox="0 0 20 20" className="w-3.5 h-3.5 fill-[#E59E2D]">
                  <path d="M10 1.6l2.45 5.1 5.6.75-4.1 3.95 1.02 5.55L10 14.3l-4.97 2.65 1.02-5.55-4.1-3.95 5.6-.75L10 1.6z" />
                </svg>
              ))}
            </div>
          </div>
        </div>

        {/* Subtle divider separating left group from equal 3-column highlights on desktop */}
        <span className="hidden min-[960px]:block w-px h-8 bg-[#111114]/15" aria-hidden="true" />

        {/* Right group: Equal-width 3-column grid with symmetrical centered hairlines */}
        <div className="grid grid-cols-3 max-[520px]:grid-cols-1 max-[520px]:gap-y-3 items-center divide-x max-[520px]:divide-x-0 divide-[#111114]/15 font-sans text-[13px] leading-[1.35]">
          <div className="px-6 max-[640px]:px-3.5 text-center whitespace-nowrap">
            <span className="block font-bold text-[#111114]">iOS &amp; Android</span>
            <span className="text-[#111114]/65">Launching Soon</span>
          </div>
          <div className="px-6 max-[640px]:px-3.5 text-center whitespace-nowrap">
            <span className="block font-bold text-[#111114]">Built for</span>
            <span className="text-[#111114]/65">Serious Lifters</span>
          </div>
          <div className="px-6 max-[640px]:px-3.5 text-center whitespace-nowrap">
            <span className="block font-bold text-[#111114]">Waitlist Open</span>
            <span className="text-[#111114]/65">Early Access</span>
          </div>
        </div>
      </div>
    </section>
  );
};
