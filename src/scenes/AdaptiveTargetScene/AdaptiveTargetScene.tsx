import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { HalftoneMoon } from '../../components/HalftoneMoon/HalftoneMoon';
import { MaskedWords, animateMaskedWords } from '../../components/Motion/TextTransitions';

gsap.registerPlugin(ScrollTrigger);

export const AdaptiveTargetScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const topBandRef = useRef<HTMLDivElement>(null);
  const bottomBandRef = useRef<HTMLDivElement>(null);
  const topHeadlineRef = useRef<HTMLHeadingElement>(null);
  const wordMovesRef = useRef<HTMLSpanElement>(null);
  const wordsFollowerRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (prefersReducedMotion() || !container) return;

    let hasPlayedTop = false;
    let hasPlayedBottom = false;
    let topObserver: IntersectionObserver | null = null;
    let bottomObserver: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      const topWords = topHeadlineRef.current?.querySelectorAll('.js-mt-word');
      const followerWords = wordsFollowerRef.current?.querySelectorAll('.js-mt-word');

      if (topWords && topWords.length > 0) {
        gsap.set(topWords, { yPercent: 118, skewY: 2.6, rotateZ: 0.7, opacity: 0 });
      }
      if (wordMovesRef.current) {
        gsap.set(wordMovesRef.current, { x: -34, yPercent: 112, skewX: -8, opacity: 0 });
      }
      if (followerWords && followerWords.length > 0) {
        gsap.set(followerWords, { x: -18, yPercent: 116, skewY: 2.4, opacity: 0 });
      }
      if (copyRef.current) {
        gsap.set(copyRef.current, { y: 18, opacity: 0 });
      }

      const playTop = () => {
        if (hasPlayedTop) return;
        hasPlayedTop = true;
        topObserver?.disconnect();

        const tl = gsap.timeline();
        if (topHeadlineRef.current) {
          animateMaskedWords(topHeadlineRef.current, tl, 0, {
            duration: 0.86,
            stagger: 0.07,
            yPercent: 118,
            skewY: 2.6,
            rotateZ: 0.7
          });
        }

        if (wordMovesRef.current) {
          tl.to(
            wordMovesRef.current,
            {
              x: 0,
              yPercent: 0,
              skewX: 0,
              opacity: 1,
              duration: 0.92,
              ease: 'power4.out',
              force3D: true,
              clearProps: 'transform'
            },
            0.16
          );
        }
      };

      const playBottom = () => {
        if (hasPlayedBottom) return;
        hasPlayedBottom = true;
        bottomObserver?.disconnect();

        const tl = gsap.timeline();
        if (wordsFollowerRef.current) {
          animateMaskedWords(wordsFollowerRef.current, tl, 0, {
            duration: 0.88,
            stagger: 0.06,
            yPercent: 116,
            x: -18,
            skewY: 2.4,
            rotateZ: 0.5
          });
        }

        if (copyRef.current) {
          tl.to(copyRef.current, { y: 0, opacity: 0.92, duration: 0.75, ease: 'power3.out' }, 0.08);
        }
      };

      const topTriggerEl = topBandRef.current ?? container;
      ScrollTrigger.create({
        trigger: topTriggerEl,
        start: 'top 86%',
        once: true,
        onEnter: playTop,
        onEnterBack: playTop
      });

      topObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) playTop();
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.2 }
      );
      topObserver.observe(topTriggerEl);

      const bottomTriggerEl = bottomBandRef.current ?? container;
      ScrollTrigger.create({
        trigger: bottomTriggerEl,
        start: 'top 92%',
        once: true,
        onEnter: playBottom,
        onEnterBack: playBottom
      });

      bottomObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) playBottom();
        },
        { rootMargin: '0px 0px -4% 0px', threshold: 0.15 }
      );
      bottomObserver.observe(bottomTriggerEl);
    }, containerRef);

    return () => {
      topObserver?.disconnect();
      bottomObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex flex-col justify-between py-[clamp(76px,7vw,96px)] px-10 max-[900px]:pt-[84px] max-[900px]:pb-12 max-[900px]:px-6 max-[600px]:px-5"
      aria-label="Your target moves when you do."
    >
      {/* Background Halftone Moon centered cleanly between top and bottom bands */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] pointer-events-auto flex items-center justify-center w-[min(40vw,46svh,440px)] h-[min(40vw,46svh,440px)] max-[900px]:w-[min(68vw,320px)] max-[900px]:h-[min(68vw,320px)]"
        data-motion="moon"
      >
        <HalftoneMoon size={520} rotateOnScroll={true} palette="warm" className="!w-full !h-full !max-w-none" />
      </div>

      {/* Top Editorial Band: Headline */}
      <div ref={topBandRef} className="relative z-[2] w-full max-w-[1360px] mx-auto pointer-events-none select-none [transform:translateZ(0)]" data-motion="giant-type">
        <h2
          ref={topHeadlineRef}
          className="font-serif italic text-[clamp(3.6rem,9.2vw,9rem)] max-[900px]:text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-[#111114] m-0"
          aria-label="Your target moves when you do."
        >
          <MaskedWords text="Your target" />{' '}
          <span className="inline-block overflow-hidden align-baseline pl-[0.12em] -ml-[0.12em] pb-[0.26em] -mb-[0.26em] pr-[0.2em] -mr-[0.2em]">
            <span ref={wordMovesRef} className="inline-block will-change-transform text-[#D97706]">
              moves
            </span>
          </span>
        </h2>
      </div>

      {/* Bottom Editorial Band: Supporting Copy (left) + Follower Headline (right) */}
      <div ref={bottomBandRef} className="relative z-[2] w-full max-w-[1360px] mx-auto grid grid-cols-[minmax(260px,420px)_1fr] max-[900px]:grid-cols-1 gap-x-8 gap-y-5 items-end pt-8 [transform:translateZ(0)]">
        <div data-motion="supporting-text" className="max-[900px]:order-2">
          <p
            ref={copyRef}
            className="font-serif text-[clamp(1.06rem,1.35vw,1.25rem)] leading-[1.52] text-[#111114]/90 m-0"
          >
            Your daily calorie target adjusts as your weight trend changes, so the plan keeps pace with your progress.
          </p>
        </div>

        <div
          className="justify-self-end max-[900px]:justify-self-start max-[900px]:order-1 pointer-events-none select-none"
          data-motion="giant-type"
        >
          <span className="font-serif italic text-[clamp(3.4rem,8.4vw,8.2rem)] max-[900px]:text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-[#111114] block whitespace-nowrap [text-shadow:0_2px_28px_rgba(245,237,223,0.95)] max-[900px]:[text-shadow:none]">
            <span ref={wordsFollowerRef} className="inline-block">
              <MaskedWords text="when you do." />
            </span>
          </span>
        </div>
      </div>
    </section>
  );
};
