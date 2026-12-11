import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { DeviceFrame3D } from '../../components/Device/DeviceFrame3D';
import homeFoodScreenshot from '../../assets/screenshots/IMG_1353.PNG';
import homeFoodScreenshotWebp from '../../assets/screenshots/IMG_1353.webp';
import { MaskedWords, animateMaskedWords } from '../../components/Motion/TextTransitions';

gsap.registerPlugin(ScrollTrigger);

export const HomeFoodScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const bgWatermarkRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const viewObserver = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    viewObserver.observe(container);

    if (prefersReducedMotion()) {
      return () => viewObserver.disconnect();
    }

    let hasPlayed = false;
    let revealObserver: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      const titleWords = headlineRef.current?.querySelectorAll('.js-mt-word');
      if (titleWords && titleWords.length > 0) {
        gsap.set(titleWords, {
          yPercent: 118,
          rotateX: -38,
          skewY: 2.8,
          opacity: 0,
          transformOrigin: '50% 100%'
        });
      }
      if (ruleRef.current) gsap.set(ruleRef.current, { scaleX: 0, opacity: 0 });
      if (taglineRef.current) gsap.set(taglineRef.current, { y: 20, opacity: 0 });
      if (bodyRef.current) gsap.set(bodyRef.current, { y: 22, opacity: 0 });
      if (phoneRef.current) gsap.set(phoneRef.current, { y: 44, scale: 0.96, opacity: 0 });

      const playReveal = () => {
        if (hasPlayed) return;
        hasPlayed = true;
        revealObserver?.disconnect();

        const tl = gsap.timeline();

        if (headlineRef.current) {
          animateMaskedWords(headlineRef.current, tl, 0, {
            duration: 0.94,
            stagger: 0.09,
            yPercent: 118,
            rotateX: -38,
            skewY: 2.8,
            rotateZ: 0.8
          });
        }

        if (ruleRef.current) {
          tl.to(ruleRef.current, { scaleX: 1, opacity: 1, duration: 0.75, ease: 'power3.out' }, 0.14);
        }

        if (taglineRef.current) {
          tl.to(
            taglineRef.current,
            { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', force3D: true, clearProps: 'transform' },
            0.18
          );
        }

        if (bodyRef.current) {
          tl.to(bodyRef.current, { y: 0, opacity: 0.9, duration: 0.85, ease: 'power3.out' }, 0.34);
        }

        if (phoneRef.current) {
          tl.to(
            phoneRef.current,
            { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' },
            0.14
          );
        }
      };

      const triggerEl = headlineRef.current ?? container;
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top 84%',
        once: true,
        onEnter: playReveal,
        onEnterBack: playReveal
      });

      revealObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            playReveal();
          }
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.2 }
      );
      revealObserver.observe(triggerEl);

      if (bgWatermarkRef.current) {
        gsap.fromTo(
          bgWatermarkRef.current,
          { xPercent: 4 },
          {
            xPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    }, containerRef);

    return () => {
      viewObserver.disconnect();
      revealObserver?.disconnect();
      ctx.revert();
    };
  }, []);

  const playState = isInView ? 'running' : 'paused';

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex items-center max-[900px]:items-start py-[clamp(72px,8vw,104px)] px-[clamp(24px,5vw,64px)] max-[900px]:pt-[88px] max-[900px]:pb-12 max-[900px]:px-6 max-[600px]:px-5"
      aria-label="Home Food Poster"
    >
      {/* Creative Editorial Background: Outlined Watermark + Warm Amber Steam Curves */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden z-[0]"
        aria-hidden="true"
      >
        {/* Architectural Outlined Display Watermark drifting subtly on scroll */}
        <div
          ref={bgWatermarkRef}
          className="absolute -bottom-[6%] -left-[4vw] whitespace-nowrap will-change-transform opacity-[0.1]"
        >
          <span className="font-display text-[clamp(8rem,22vw,22rem)] uppercase leading-[0.82] tracking-[-0.03em] text-transparent [-webkit-text-stroke:2px_#111114] max-md:[-webkit-text-stroke:1.5px_#111114]">
            RAW TO COOKED
          </span>
        </div>

        {/* Warm amber rising steam curves behind editorial column & phone */}
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          className="absolute inset-0 w-full h-full transform-gpu"
        >
          <path
            d="M 760 820 C 720 640, 840 520, 770 340 C 710 190, 810 80, 775 -40"
            stroke="#D97706"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            className="opacity-70 animate-[steamRise_9s_ease-in-out_infinite] motion-reduce:animate-none"
            style={{ animationPlayState: playState }}
          />
          <path
            d="M 880 840 C 930 660, 800 500, 895 310 C 960 180, 845 70, 890 -40"
            stroke="#D97706"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            className="opacity-70 animate-[steamRise_11s_ease-in-out_1.5s_infinite] motion-reduce:animate-none"
            style={{ animationPlayState: playState }}
          />
          <path
            d="M 995 830 C 950 650, 1060 510, 985 330 C 930 195, 1030 90, 995 -40"
            stroke="#D97706"
            strokeOpacity="0.18"
            strokeWidth="1.25"
            className="opacity-70 animate-[steamRise_13s_ease-in-out_3s_infinite] motion-reduce:animate-none"
            style={{ animationPlayState: playState }}
          />
        </svg>
      </div>

      <div className="relative z-[2] isolate w-full max-w-[1320px] mx-auto grid grid-cols-[1.15fr_0.85fr] max-[900px]:grid-cols-1 gap-10 max-[900px]:gap-8 items-center">
        {/* Left Editorial Stack: Giant Italic Headline + Hairline + Supporting Copy */}
        <div className="flex flex-col justify-center gap-7 max-[900px]:gap-5">
          <div className="relative w-full pointer-events-none z-[1] select-none [perspective:1000px]" data-motion="giant-type">
            <h2
              ref={headlineRef}
              aria-label="Home food."
              className="font-serif italic text-[clamp(4.4rem,10.5vw,10.5rem)] max-[900px]:text-[clamp(3rem,12.5vw,6.2rem)] leading-[1.08] tracking-[-0.03em] text-[#111114] whitespace-nowrap m-0 block pl-[0.06em] pr-[0.14em]"
            >
              <MaskedWords
                segments={[
                  { text: 'Home' },
                  { text: 'food.', className: 'text-[#D97706]' }
                ]}
                maskClassName="inline-block overflow-hidden align-baseline pl-[0.36em] -ml-[0.36em] pr-[0.32em] -mr-[0.32em] pt-[0.16em] -mt-[0.16em] pb-[0.4em] -mb-[0.4em]"
              />
            </h2>
          </div>

          <div className="relative z-[3] max-w-[520px]" data-motion="supporting-text">
            <div className="flex flex-col gap-3.5">
              <span
                ref={ruleRef}
                className="block w-14 h-[2px] bg-[#F59E0B] origin-left mb-1"
                aria-hidden="true"
              />
              <p
                ref={taglineRef}
                className="font-serif italic text-[clamp(1.35rem,2.1vw,1.9rem)] leading-[1.2] tracking-[-0.01em] text-[#111114] m-0"
              >
                From raw ingredients to the cooked plate.
              </p>
              <p
                ref={bodyRef}
                className="font-serif text-[clamp(1.08rem,1.45vw,1.3rem)] max-[900px]:text-[1.06rem] leading-[1.55] text-[#111114]/88 m-0 max-w-[460px]"
              >
                Log ingredients raw or cooked. Maxiii accounts for cooking changes, including oil and ghee, so your numbers reflect the plate in front of you.
              </p>
            </div>
          </div>
        </div>

        {/* Right: 3D device mockup */}
        <div className="flex justify-center items-center z-[2]" data-cursor="view" data-motion="phone">
          <div ref={phoneRef}>
            <div className="[transform:rotate(-7deg)_rotateY(-7deg)_scale(0.94)] [@media(max-height:840px)_and_(min-width:901px)]:scale-[0.84] max-[900px]:[transform:rotate(-4deg)_scale(0.88)] max-[900px]:-my-2">
              <DeviceFrame3D
                screenSrc={homeFoodScreenshot}
                screenSrcWebp={homeFoodScreenshotWebp}
                label="Cooking Yield"
                sublabel="Raw to cooked with oil and ghee"
                tiltIntensity={22}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
