import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { DeviceFrame3D } from '../../components/Device/DeviceFrame3D';
import macroScreenshot from '../../assets/screenshots/IMG_1352.PNG';
import macroScreenshotWebp from '../../assets/screenshots/IMG_1352.webp';
import { MaskedWords, animateMaskedWords } from '../../components/Motion/TextTransitions';

gsap.registerPlugin(ScrollTrigger);

const MACRO_ROWS = [
  { word: 'CARBS', animClass: 'animate-[scrollMarqueeLeft_36s_linear_infinite]', startOutlined: false },
  { word: 'FIBRE', animClass: 'animate-[scrollMarqueeRight_40s_linear_infinite]', startOutlined: true },
  { word: 'PROTEIN', animClass: 'animate-[scrollMarqueeLeft_32s_linear_infinite]', startOutlined: false },
  { word: 'FAT', animClass: 'animate-[scrollMarqueeRight_44s_linear_infinite]', startOutlined: true }
] as const;

const HALF_REPEAT_COUNT = 8;

export const MacrosScene: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const [isInView, setIsInView] = useState(true);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    viewObserver.observe(container);

    if (prefersReducedMotion()) {
      return () => viewObserver.disconnect();
    }

    let hasPlayedHeader = false;
    let hasPlayedFooter = false;
    let headerObserver: IntersectionObserver | null = null;
    let footerObserver: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      const headerWords = headerRef.current?.querySelectorAll('.js-mt-word');
      const headerRule = headerRef.current?.querySelector('.js-macros-header-rule');
      const titleWords = titleRef.current?.querySelectorAll('.js-mt-word');

      if (headerWords && headerWords.length > 0) {
        gsap.set(headerWords, { yPercent: 115, rotateX: -36, opacity: 0, transformOrigin: '50% 100%' });
      }
      if (headerRule) gsap.set(headerRule, { scaleX: 0 });
      if (titleWords && titleWords.length > 0) {
        gsap.set(titleWords, { yPercent: 118, rotateX: -34, skewY: 2.6, opacity: 0, transformOrigin: '50% 100%' });
      }
      if (copyRef.current) gsap.set(copyRef.current, { y: 24, opacity: 0 });

      const playHeader = () => {
        if (hasPlayedHeader) return;
        hasPlayedHeader = true;
        headerObserver?.disconnect();

        const tl = gsap.timeline();
        if (headerRef.current) {
          animateMaskedWords(headerRef.current, tl, 0, {
            duration: 0.78,
            stagger: 0.07,
            yPercent: 115,
            rotateX: -36,
            skewY: 1.5,
            rotateZ: 0
          });
          if (headerRule) {
            tl.to(headerRule, { scaleX: 1, duration: 0.85, ease: 'power4.out' }, 0.06);
          }
        }
      };

      const playFooter = () => {
        if (hasPlayedFooter) return;
        hasPlayedFooter = true;
        footerObserver?.disconnect();

        const tl = gsap.timeline();
        if (titleRef.current) {
          animateMaskedWords(titleRef.current, tl, 0, {
            duration: 0.9,
            stagger: 0.048,
            yPercent: 118,
            rotateX: -34,
            skewY: 2.6,
            rotateZ: 0.7
          });
        }
        if (copyRef.current) {
          tl.to(copyRef.current, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.16);
        }
      };

      if (headerRef.current) {
        ScrollTrigger.create({
          trigger: headerRef.current,
          start: 'top 88%',
          once: true,
          onEnter: playHeader,
          onEnterBack: playHeader
        });

        headerObserver = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) playHeader();
          },
          { rootMargin: '0px 0px -10% 0px', threshold: 0.2 }
        );
        headerObserver.observe(headerRef.current);
      }

      if (footerRef.current) {
        ScrollTrigger.create({
          trigger: footerRef.current,
          start: 'top 92%',
          once: true,
          onEnter: playFooter,
          onEnterBack: playFooter
        });

        footerObserver = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) playFooter();
          },
          { rootMargin: '0px 0px -4% 0px', threshold: 0.15 }
        );
        footerObserver.observe(footerRef.current);
      }
    }, containerRef);

    return () => {
      viewObserver.disconnect();
      headerObserver?.disconnect();
      footerObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  const playState = isInView ? 'running' : 'paused';

  return (
    <section
      ref={containerRef}
      className="relative w-full h-svh min-h-svh max-[860px]:h-auto bg-[#F5EDDF] text-[#111114] flex flex-col justify-between pt-[calc(74px+env(safe-area-inset-top))] px-0 pb-[calc(20px+env(safe-area-inset-bottom))] max-[860px]:pt-[calc(74px+env(safe-area-inset-top))] max-[860px]:pb-[calc(32px+env(safe-area-inset-bottom))] max-[860px]:gap-5 overflow-hidden box-border"
      aria-label="Macro Tracking Poster"
    >
      <header ref={headerRef} className="shrink-0 px-10 pb-3 max-[860px]:px-5 flex justify-between items-baseline gap-4 mb-0 relative z-10 [perspective:1000px]">
        <span className="font-display text-[clamp(1.6rem,2.5vw,2.2rem)] uppercase tracking-[0.02em] leading-none text-[#111114]">
          <MaskedWords
            text="COMPLETE MACROS"
            maskClassName="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em] pt-[0.04em] -mt-[0.04em]"
          />
        </span>
        <span
          className="js-macros-header-rule absolute bottom-0 left-10 right-10 max-[860px]:left-5 max-[860px]:right-5 h-[2px] bg-[#111114]/20 origin-left"
          aria-hidden="true"
        />
      </header>

      <div className="relative flex-1 min-h-0 flex items-center justify-center w-full overflow-hidden max-[860px]:flex-none max-[860px]:py-2">
        {/* Layer 1: Seamless continuous kinetic typography marquee */}
        <div className="flex flex-col justify-center gap-0 w-full overflow-hidden select-none relative z-[1] max-[860px]:absolute max-[860px]:inset-0">
          {MACRO_ROWS.map((row) => (
            <div
              key={row.word}
              className={`flex flex-nowrap whitespace-nowrap leading-[0.86] will-change-transform w-max motion-reduce:!animate-none ${row.animClass}`}
              style={{ animationPlayState: playState }}
            >
              {[0, 1].map((half) => (
                <div
                  key={half}
                  className="flex flex-nowrap shrink-0"
                  aria-hidden={half === 1 ? 'true' : undefined}
                >
                  {Array.from({ length: HALF_REPEAT_COUNT }, (_, idx) => {
                    const isOutlined = row.startOutlined ? idx % 2 === 0 : idx % 2 === 1;
                    return (
                      <span
                        key={idx}
                        className={`font-display text-[clamp(5rem,min(14vw,17.8vh),14rem)] max-[860px]:text-[clamp(4.8rem,20vw,8rem)] uppercase tracking-[-0.04em] px-4 inline-block shrink-0 ${isOutlined
                            ? '[-webkit-text-stroke:2px_rgba(217,119,6,0.34)] text-transparent'
                            : 'text-[#111114]/[0.11]'
                          }`}
                      >
                        {row.word}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Layer 2: 3D interactive device cutout hovering in front */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.92] [@media(max-height:920px)_and_(min-width:861px)]:scale-[0.84] [@media(max-height:780px)_and_(min-width:861px)]:scale-[0.72] max-[860px]:relative max-[860px]:top-auto max-[860px]:left-auto max-[860px]:translate-x-0 max-[860px]:translate-y-0 max-[860px]:scale-[0.84] max-[860px]:-my-9 z-[5] pointer-events-auto"
          data-cursor="view"
        >
          <DeviceFrame3D
            screenSrc={macroScreenshot}
            screenSrcWebp={macroScreenshotWebp}
            label="Every Macro"
            sublabel="Carbohydrates and fibre included by default"
          />
        </div>
      </div>

      <footer ref={footerRef} className="shrink-0 pt-4 px-10 max-[860px]:pt-[18px] max-[860px]:px-5 grid grid-cols-2 max-[860px]:grid-cols-1 gap-9 max-[860px]:gap-[14px] border-t-2 border-[#111114]/20 items-end relative z-10">
        <h2 ref={titleRef} className="font-serif italic text-[clamp(1.85rem,3.6vw,3.1rem)] max-[860px]:text-[clamp(1.75rem,7vw,2.3rem)] leading-[1.06] tracking-[-0.01em] text-[#111114] m-0 [perspective:1000px]">
          <MaskedWords text={'"Every macro, from the first log."'} />
        </h2>
        <p ref={copyRef} className="font-serif text-[clamp(1.05rem,1.45vw,1.25rem)] max-[860px]:text-[1.05rem] leading-[1.48] text-[#111114]/85 m-0">
          Protein, carbohydrates, fibre and fat are tracked on every meal, with nothing hidden in a separate report.
        </p>
      </footer>
    </section>
  );
};
