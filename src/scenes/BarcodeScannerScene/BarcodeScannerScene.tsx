import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

gsap.registerPlugin(ScrollTrigger);

const BARCODE_BARS = [
  { x: 0, w: 8 },
  { x: 14, w: 4 },
  { x: 24, w: 12 },
  { x: 42, w: 6 },
  { x: 54, w: 16 },
  { x: 76, w: 8 },
  { x: 90, w: 4 },
  { x: 100, w: 14 },
  { x: 120, w: 8 },
  { x: 134, w: 18 },
  { x: 158, w: 4 },
  { x: 168, w: 12 },
  { x: 186, w: 8 },
  { x: 200, w: 4 },
  { x: 210, w: 16 },
  { x: 232, w: 8 },
  { x: 246, w: 14 },
  { x: 266, w: 4 },
  { x: 276, w: 18 },
  { x: 300, w: 8 },
  { x: 314, w: 6 }
] as const;

export const BarcodeScannerScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const laserRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    let sweepTl: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const laser = laserRef.current;

      if (laser) {
        sweepTl = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
        sweepTl.fromTo(
          laser,
          { xPercent: 4 },
          {
            xPercent: 92,
            duration: 1.65,
            ease: 'sine.inOut',
            force3D: true
          }
        );
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 95%',
          once: true
        }
      });

      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { y: 18 },
          { y: 0, duration: 0.65, ease: 'power3.out', force3D: true, clearProps: 'transform' },
          0
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { y: 14, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', force3D: true, clearProps: 'transform' },
          0.08
        );
      }
    }, containerRef);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!sweepTl) return;
        if (entry.isIntersecting) {
          sweepTl.resume();
        } else {
          sweepTl.pause();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative isolate w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex flex-col justify-between max-[900px]:justify-center max-[900px]:gap-8 py-[clamp(76px,7vw,96px)] px-10 max-[900px]:py-20 max-[900px]:px-6 max-[600px]:px-5"
      aria-label="Barcode Scanner Poster"
      data-cursor="view"
    >
      {/* Architectural Barcode Field & compositor-only Laser Sweep */}
      <div
        className="absolute inset-y-0 right-[clamp(24px,6vw,96px)] max-[900px]:right-5 max-[900px]:left-5 w-[min(56vw,680px)] max-[900px]:w-auto pointer-events-none z-[1] text-[#111114]"
        aria-hidden="true"
        data-motion="giant-type"
      >
        <div
          ref={laserRef}
          className="absolute inset-0 z-[2] pointer-events-none will-change-transform"
        >
          <span className="relative flex justify-center h-full w-16 -ml-8 bg-gradient-to-r from-transparent via-[#F59E0B]/20 to-transparent">
            <span className="block h-full w-[2.5px] bg-[#F59E0B]" />
          </span>
        </div>
        <svg viewBox="0 0 320 800" preserveAspectRatio="none" className="w-full h-full opacity-[0.1] max-[900px]:opacity-[0.08]">
          {BARCODE_BARS.map((bar) => (
            <rect key={bar.x} x={bar.x} y="0" width={bar.w} height="800" fill="currentColor" />
          ))}
        </svg>
      </div>

      {/* Main Display Headline aligned to sitewide 1360px editorial grid */}
      <div className="relative z-[3] w-full max-w-[1360px] mx-auto my-auto max-[900px]:my-0 py-8 max-[900px]:py-0" data-motion="giant-type">
        <h2
          ref={headlineRef}
          className="font-display text-[clamp(6rem,21vw,19.5rem)] max-[900px]:text-[clamp(4.4rem,21vw,8.5rem)] leading-[0.86] tracking-[-0.025em] uppercase text-[#111114] -ml-[0.028em] m-0"
          aria-label="Scan it."
        >
          Scan<span className="inline-block w-[0.14em]" aria-hidden="true" />it<span className="text-[#F59E0B]">.</span>
        </h2>
      </div>

      {/* Bottom Copy aligned cleanly with headline edge on 1360px editorial grid */}
      <div
        className="relative z-[4] w-full max-w-[1360px] mx-auto pt-6"
        data-motion="supporting-text"
      >
        <p
          ref={copyRef}
          className="font-serif text-[clamp(1.08rem,1.4vw,1.3rem)] leading-[1.52] text-[#111114]/90 max-w-[460px] m-0"
        >
          Scan a barcode quickly and add food to your daily log in Maxiii.
        </p>
      </div>
    </section>
  );
};
