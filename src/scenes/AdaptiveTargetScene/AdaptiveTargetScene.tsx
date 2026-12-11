import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { HalftoneMoon } from '../../components/HalftoneMoon/HalftoneMoon';

gsap.registerPlugin(ScrollTrigger);

export const AdaptiveTargetScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const wordMovesRef = useRef<HTMLSpanElement>(null);
  const wordsFollowerRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 88%',
          once: true
        }
      });

      if (wordMovesRef.current) {
        tl.fromTo(
          wordMovesRef.current,
          { x: -32, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          0.08
        );
      }

      if (wordsFollowerRef.current) {
        tl.fromTo(
          wordsFollowerRef.current,
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
          0.22
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 0.92, duration: 0.75, ease: 'power3.out' },
          0.28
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
      <div className="relative z-[2] w-full max-w-[1360px] mx-auto pointer-events-none select-none [transform:translateZ(0)]" data-motion="giant-type">
        <h2
          className="font-serif italic text-[clamp(3.6rem,9.2vw,9rem)] max-[900px]:text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em] text-[#111114] m-0"
          aria-label="Your target moves when you do."
        >
          <span>Your target </span>
          <span ref={wordMovesRef} className="inline-block will-change-transform text-[#D97706]">
            moves
          </span>
        </h2>
      </div>

      {/* Bottom Editorial Band: Supporting Copy (left) + Follower Headline (right) */}
      <div className="relative z-[2] w-full max-w-[1360px] mx-auto grid grid-cols-[minmax(260px,420px)_1fr] max-[900px]:grid-cols-1 gap-x-8 gap-y-5 items-end pt-8 [transform:translateZ(0)]">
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
            <span ref={wordsFollowerRef} className="inline-block will-change-transform">
              when you do.
            </span>
          </span>
        </div>
      </div>
    </section>
  );
};
