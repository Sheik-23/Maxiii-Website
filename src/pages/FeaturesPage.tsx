import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../motion/tokens';
import { MaskedWords, animateMaskedWords } from '../components/Motion/TextTransitions';
import { TransitionContext } from '../transitions/TransitionContext';

gsap.registerPlugin(ScrollTrigger);
import { DeviceFrame3D } from '../components/Device/DeviceFrame3D';
import macroScreenshot from '../assets/screenshots/IMG_1352.PNG';
import macroScreenshotWebp from '../assets/screenshots/IMG_1352.webp';
import homeFoodScreenshot from '../assets/screenshots/IMG_1353.PNG';
import homeFoodScreenshotWebp from '../assets/screenshots/IMG_1353.webp';
import { MagneticButton } from '../components/Button/MagneticButton';
import { PosterStack, type PosterItem } from '../components/PosterStack/PosterStack';
import { POSTER_COLORS } from '../config/tokens';
import Seo from '../components/Seo';

const CLOSING_FEATURES = [
  { text: 'EVERY MACRO', outline: false },
  { text: 'ADAPTIVE TDEE', outline: true },
  { text: 'HOME COOKING', outline: false },
  { text: 'BARCODE SCANNER', outline: true },
  { text: 'CUSTOMISATION', outline: false },
  { text: 'REAL PROGRESS', outline: true }
];

const FEATURE_INNER_BASE =
  'js-feature-section relative w-full h-svh min-h-svh overflow-hidden box-border pt-[clamp(76px,7.5vh,104px)] pb-[clamp(32px,4vh,52px)] px-[clamp(24px,5vw,64px)] flex flex-col justify-center max-[900px]:h-auto max-[900px]:pt-[calc(104px+env(safe-area-inset-top))] max-[900px]:px-6 max-[900px]:pb-[clamp(56px,8vw,88px)] max-[900px]:justify-start';
const CONTENT_GRID =
  'relative z-[2] grid grid-cols-2 gap-[clamp(36px,5.5vw,84px)] items-center max-w-[1320px] mx-auto w-full max-[900px]:grid-cols-1 max-[900px]:gap-9 max-[900px]:items-start';
const COPY_COL = 'flex flex-col gap-3.5 max-w-[580px] max-[900px]:max-w-full';
const COPY_COL_RIGHT =
  'flex flex-col gap-3.5 max-w-[580px] justify-self-end max-[900px]:justify-self-start max-[900px]:max-w-full min-[901px]:order-2 max-[900px]:order-1';
const PHONE_COL =
  'flex justify-center items-center relative z-[2] w-full min-[901px]:invisible min-[901px]:pointer-events-none max-[900px]:mt-3';
const PHONE_COL_LEFT =
  'flex justify-center items-center relative z-[2] w-full min-[901px]:order-1 max-[900px]:order-2 min-[901px]:invisible min-[901px]:pointer-events-none max-[900px]:mt-3';
const GIANT_TITLE =
  'js-feature-title font-display text-[clamp(2.75rem,4.9vw,4.3rem)] text-[#F5EDDF] uppercase leading-[0.94] tracking-[0.02em] m-0 [perspective:1000px]';
const HEADLINE =
  'js-feature-line font-serif text-[clamp(1.22rem,1.55vw,1.5rem)] text-[#F5EDDF] leading-[1.3] m-0 font-semibold will-change-[transform,opacity]';
const BODY_COPY =
  'js-feature-line font-sans text-[clamp(1rem,1.08vw,1.1rem)] text-[#F5EDDF]/90 leading-[1.6] m-0 font-normal tracking-[-0.01em] max-w-[580px] will-change-[transform,opacity]';
const SPEC_STACK =
  'js-feature-line flex flex-col gap-3 mt-1 max-w-[580px] will-change-[transform,opacity]';
const SPEC_ITEM_DARK = 'border-l-[3px] border-[#F59E0B] pl-4 py-0.5';
const SPEC_ITEM_INK = 'border-l-[3px] border-[#F59E0B] pl-4 py-0.5';
const SPEC_ITEM_LIGHT = 'border-l-[3px] border-[#F59E0B] pl-4 py-0.5';
const SPEC_TITLE = 'font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F59E0B] leading-[1.3] mb-0.5';
const SPEC_DESC = 'font-sans text-[clamp(0.94rem,1vw,1rem)] text-[#F5EDDF]/90 leading-[1.52] m-0';

export const FeaturesPage: React.FC = () => {
  const mainRef = useRef<HTMLElement>(null);
  const heroWrapRef = useRef<HTMLDivElement>(null);
  const travelStageRef = useRef<HTMLDivElement>(null);
  const travelPhoneRef = useRef<HTMLDivElement>(null);
  const travelGlowRef = useRef<HTMLDivElement>(null);
  const transitionCtx = useContext(TransitionContext);
  const isTransitioning = transitionCtx?.state.isTransitioning ?? false;

  useLayoutEffect(() => {
    document.title = 'Features | Maxiii';
    if (prefersReducedMotion() || !mainRef.current) return;

    const observers: IntersectionObserver[] = [];

    const ctx = gsap.context(() => {
      if (heroWrapRef.current) {
        const titleInner = heroWrapRef.current.querySelector('.js-hero-word-inner');
        const copyLines = heroWrapRef.current.querySelectorAll('.js-hero-copy > *');

        if (isTransitioning) {
          if (titleInner) {
            gsap.set(titleInner, {
              yPercent: 112,
              rotateX: -38,
              scaleY: 1.06,
              opacity: 0,
              transformOrigin: '50% 100%'
            });
          }
          if (copyLines.length > 0) {
            gsap.set(copyLines, { y: 26, opacity: 0 });
          }
        } else {
          const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
          if (titleInner) {
            tl.fromTo(
              titleInner,
              {
                yPercent: 112,
                rotateX: -38,
                scaleY: 1.06,
                opacity: 0,
                transformOrigin: '50% 100%'
              },
              {
                yPercent: 0,
                rotateX: 0,
                scaleY: 1,
                opacity: 1,
                duration: 0.95,
                force3D: true,
                clearProps: 'transform'
              },
              0.06
            );
          }
          if (copyLines.length > 0) {
            tl.fromTo(
              copyLines,
              { y: 26, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out' },
              0.24
            );
          }
        }
      }

      const featureSections = mainRef.current?.querySelectorAll('.js-feature-section');
      featureSections?.forEach((sectionEl) => {
        const titleEl = sectionEl.querySelector('.js-feature-title');
        const lineEls = sectionEl.querySelectorAll('.js-feature-line');
        if (!titleEl && lineEls.length === 0) return;

        const titleWords = titleEl?.querySelectorAll('.js-mt-word');
        if (titleWords && titleWords.length > 0) {
          gsap.set(titleWords, {
            yPercent: 116,
            rotateX: -44,
            skewY: 2,
            opacity: 0,
            transformOrigin: '50% 100%'
          });
        }
        if (lineEls.length > 0) {
          gsap.set(lineEls, { y: 22, opacity: 0 });
        }

        if (isTransitioning) return;

        let hasPlayed = false;
        let obs: IntersectionObserver | null = null;

        const playSection = () => {
          if (hasPlayed) return;
          hasPlayed = true;
          obs?.disconnect();

          const tl = gsap.timeline();

          if (titleEl) {
            animateMaskedWords(titleEl, tl, 0, {
              duration: 0.88,
              stagger: 0.065,
              yPercent: 116,
              rotateX: -44,
              skewY: 2,
              rotateZ: 0
            });
          }

          if (lineEls.length > 0) {
            tl.to(
              lineEls,
              { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' },
              0.14
            );
          }
        };

        const triggerTarget = titleEl ?? sectionEl;
        ScrollTrigger.create({
          trigger: triggerTarget,
          start: 'top 84%',
          once: true,
          onEnter: playSection,
          onEnterBack: playSection
        });

        obs = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              playSection();
            }
          },
          { rootMargin: '0px 0px -12% 0px', threshold: 0.2 }
        );
        obs.observe(triggerTarget);
        observers.push(obs);
      });
    }, mainRef);

    return () => {
      observers.forEach((obs) => obs.disconnect());
      ctx.revert();
    };
  }, [isTransitioning]);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {

      // Desktop forward-facing iOS mockup gliding smoothly across left and right columns
      mm.add('(min-width: 901px)', () => {
        const phone = travelPhoneRef.current;
        const glow = travelGlowRef.current;
        if (!phone) return;

        const getSideOffset = (): number => {
          const w = travelStageRef.current?.clientWidth || Math.min(1320, window.innerWidth - 128);
          const gap = Math.min(84, Math.max(36, window.innerWidth * 0.055));
          return (w + gap) * 0.25;
        };

        const getEntryStartY = (): number => window.innerHeight;
        const getExitEndY = (): number => -Math.round(window.innerHeight * 0.34);

        gsap.set(phone, {
          x: () => getSideOffset(),
          y: () => getEntryStartY(),
          opacity: 0,
          scale: 0.96,
          rotateX: 0,
          rotateY: -8,
          rotateZ: -2,
          transformPerspective: 1400
        });

        if (glow) {
          gsap.set(glow, {
            x: () => getSideOffset(),
            y: () => getEntryStartY(),
            opacity: 0,
            scale: 0.9
          });
        }

        let wasVisible = false;

        const travelTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#feature-macros',
            start: 'top bottom',
            endTrigger: '#feature-closing',
            end: 'top top',
            scrub: 0.14,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const timelinePos = self.progress * 7;
              const visibleNow = timelinePos > 0.08 && timelinePos < 6.52;
              if (visibleNow !== wasVisible) {
                wasVisible = visibleNow;
                phone.style.pointerEvents = visibleNow ? 'auto' : 'none';
                if (visibleNow) {
                  phone.setAttribute('data-cursor', 'view');
                } else {
                  phone.removeAttribute('data-cursor');
                }
              }
            }
          }
        });

        // Entry (0 to 0.90): Rise linearly inside #feature-macros and settle cleanly into vertical center before rest
        travelTl.to(
          phone,
          {
            x: () => getSideOffset(),
            y: 0,
            duration: 0.9,
            ease: 'none'
          },
          0
        );
        travelTl.to(
          phone,
          {
            scale: 1,
            rotateY: -6,
            rotateZ: -1.5,
            duration: 0.9,
            ease: 'power2.out'
          },
          0
        );
        travelTl.to(phone, { opacity: 1, duration: 0.32, ease: 'sine.out' }, 0.06);
        if (glow) {
          travelTl.to(glow, { x: () => getSideOffset(), y: 0, duration: 0.9, ease: 'none' }, 0);
          travelTl.to(glow, { scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
          travelTl.to(glow, { opacity: 1, duration: 0.36, ease: 'sine.out' }, 0.06);
        }

        // Steps 2 to 6: Cross center early in the scroll window so the mockup settles cleanly before incoming copy rises
        const glides = [
          { start: 1, xSign: -1, rotY: 6, rotZ: 1.5 },
          { start: 2, xSign: 1, rotY: -6, rotZ: -1.5 },
          { start: 3, xSign: -1, rotY: 6, rotZ: 1.5 },
          { start: 4, xSign: 1, rotY: -6, rotZ: -1.5 },
          { start: 5, xSign: -1, rotY: 6, rotZ: 1.5 }
        ];

        glides.forEach((hop) => {
          travelTl.to(
            phone,
            {
              x: () => hop.xSign * getSideOffset(),
              duration: 0.58,
              ease: 'power2.inOut'
            },
            hop.start
          );
          travelTl.to(
            phone,
            {
              rotateY: hop.rotY,
              rotateZ: hop.rotZ,
              duration: 0.68,
              ease: 'power2.inOut'
            },
            hop.start
          );
          travelTl.to(
            phone,
            {
              keyframes: [
                { y: -18, scale: 1.03, duration: 0.3, ease: 'sine.out' },
                { y: 0, scale: 1, duration: 0.38, ease: 'sine.inOut' }
              ]
            },
            hop.start
          );
          if (glow) {
            travelTl.to(
              glow,
              {
                x: () => hop.xSign * getSideOffset(),
                duration: 0.58,
                ease: 'power2.inOut'
              },
              hop.start
            );
            travelTl.to(
              glow,
              {
                keyframes: [
                  { y: -12, scale: 1.06, duration: 0.3, ease: 'sine.out' },
                  { y: 0, scale: 1, duration: 0.38, ease: 'sine.inOut' }
                ]
              },
              hop.start
            );
          }
        });

        // Exit (6 to 7): Duration exactly 1.0 so total timeline duration is strictly 7.0 aligned 1-to-1 with 7vh scroll
        travelTl.to(
          phone,
          {
            y: () => getExitEndY(),
            scale: 0.9,
            rotateY: 0,
            rotateZ: 0,
            duration: 1,
            ease: 'power2.inOut'
          },
          6
        );
        travelTl.to(phone, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 6.06);
        if (glow) {
          travelTl.to(glow, { y: () => getExitEndY() * 0.7, scale: 0.85, duration: 1, ease: 'power2.inOut' }, 6);
          travelTl.to(glow, { opacity: 0, duration: 0.42, ease: 'power2.out' }, 6.06);
        }

        return () => {
          phone.style.pointerEvents = 'none';
          phone.removeAttribute('data-cursor');
        };
      });
    }, mainRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const posters = useMemo<PosterItem[]>(
    () => [
    // Hero Poster: Giant "Features"
    {
      id: 'features-hero',
      component: (
        <div
          ref={heroWrapRef}
          className="relative w-full h-svh bg-black text-[#F5EDDF] flex flex-col justify-between pt-[clamp(100px,12vw,140px)] px-[clamp(24px,5vw,64px)] pb-[clamp(40px,6vw,80px)] box-border overflow-hidden"
        >
          <div className="relative w-full [perspective:1000px]" data-motion="giant-type">
            <h1 className="js-hero-title font-display text-[clamp(4.5rem,16.5vw,16.5rem)] text-[#F5EDDF] uppercase leading-[0.88] tracking-[0.04em] m-0 block whitespace-nowrap select-none">
              <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] pt-[0.04em] -mt-[0.04em]">
                <span className="js-hero-word-inner inline-block will-change-transform origin-bottom">Features</span>
              </span>
            </h1>
          </div>
          <div className="js-hero-copy relative max-w-[1200px] mt-6 flex flex-col gap-6" data-motion="supporting-text">
            <div className="max-w-[780px] flex flex-col gap-3">
              <p className="font-serif text-[clamp(1.5rem,2.5vw,2.3rem)] leading-[1.3] m-0 text-[#F5EDDF] font-semibold">
                Built for people who care about what goes on the plate.
              </p>
              <p className="font-sans text-[clamp(1.04rem,1.22vw,1.18rem)] leading-[1.6] m-0 text-[#F5EDDF]/90 font-normal tracking-[-0.01em]">
                Most food trackers rely on rough restaurant guesses and static formulas that never update as you change. Maxiii tracks every macro and dietary fibre, adjusts for real home cooking changes, and updates your calorie targets based on how your body actually responds.
              </p>
            </div>
            <div className="grid grid-cols-3 max-[900px]:grid-cols-1 gap-8 max-[900px]:gap-4 pt-5 border-t border-[#F59E0B]/35">
              <div>
                <div className="font-mono text-[12px] font-bold uppercase tracking-[0.09em] text-[#F59E0B] mb-1.5">
                  Calories and macros
                </div>
                <p className="font-sans text-[clamp(0.95rem,1.02vw,1.02rem)] leading-[1.52] text-[#F5EDDF]/90 m-0">
                  Track protein, carbs, fibre, and fat together on every meal without digging through extra tabs.
                </p>
              </div>
              <div>
                <div className="font-mono text-[12px] font-bold uppercase tracking-[0.09em] text-[#F59E0B] mb-1.5">
                  Raw to cooked tracking
                </div>
                <p className="font-sans text-[clamp(0.95rem,1.02vw,1.02rem)] leading-[1.52] text-[#F5EDDF]/90 m-0">
                  Weigh ingredients before or after cooking, with moisture changes and cooking fats properly included.
                </p>
              </div>
              <div>
                <div className="font-mono text-[12px] font-bold uppercase tracking-[0.09em] text-[#F59E0B] mb-1.5">
                  Adaptive goals
                </div>
                <p className="font-sans text-[clamp(0.95rem,1.02vw,1.02rem)] leading-[1.52] text-[#F5EDDF]/90 m-0">
                  Follow daily targets guided by your weight trend instead of staying stuck on generic textbook guesses.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
      color: POSTER_COLORS.black
    },

      // 1. Every macro
      {
        id: 'feature-macros',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            <div
              className="absolute right-[4vw] top-1/2 -translate-y-1/2 flex flex-col items-end pointer-events-none opacity-[0.05] select-none whitespace-nowrap z-[1]"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <div className="font-display text-[clamp(4.5rem,11vw,9.5rem)] text-[#F5EDDF] leading-[0.88]">PROTEIN • FAT</div>
              <div className="font-display text-[clamp(4.5rem,11vw,9.5rem)] text-transparent [-webkit-text-stroke:1.5px_#F59E0B] leading-[0.88]">
                CARBS • FIBRE
              </div>
            </div>

          <div className={CONTENT_GRID}>
            <div className={COPY_COL} data-motion="supporting-text">
              <h2 className={GIANT_TITLE}>
                <MaskedWords
                  text="Every macro."
                  maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                />
              </h2>
              <h3 className={HEADLINE}>Clear calorie and macro tracking on every meal.</h3>
              <p className={BODY_COPY}>
                Many food apps treat carbs as a single flat number and hide detailed breakdowns inside weekly recaps. Maxiii puts protein, carbs, fibre, and fat together right from your first log so you always know what you ate.
              </p>
              <p className={BODY_COPY}>
                Keeping dietary fibre alongside carbs makes it simple to tell whether your intake supports hard training, recovery, and fullness while you still have meals left in the day.
              </p>
              <div className={SPEC_STACK}>
                <div className={SPEC_ITEM_INK}>
                  <div className={SPEC_TITLE}>Carbs and fibre side by side</div>
                  <p className={SPEC_DESC}>
                    Track total carbs together with dietary fibre so vegetables and grains never confuse your energy numbers.
                  </p>
                </div>
              </div>
            </div>
            <div className={PHONE_COL} data-motion="phone">
              <DeviceFrame3D
                screenSrc={macroScreenshot}
                screenSrcWebp={macroScreenshotWebp}
                label="Macros"
                sublabel="Daily macro breakdown"
                tiltIntensity={-16}
              />
            </div>
          </div>
        </div>
      ),
        color: POSTER_COLORS.black
      },

      // 2. Adaptive TDEE (Phone Left, Copy Right on Desktop)
      {
        id: 'feature-adaptive-tdee',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            <div
              className="absolute right-[4vw] top-1/2 -translate-y-1/2 flex flex-col items-end pointer-events-none opacity-[0.055] select-none whitespace-nowrap z-[1]"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <div className="font-display text-[clamp(5rem,14vw,12rem)] text-[#F5EDDF] leading-[0.88]">ADAPTIVE</div>
              <div className="font-display text-[clamp(5rem,14vw,12rem)] text-transparent [-webkit-text-stroke:2px_#F59E0B] leading-[0.88]">TDEE</div>
            </div>

          <div className={CONTENT_GRID}>
            <div className={COPY_COL_RIGHT} data-motion="supporting-text">
              <h2 className={GIANT_TITLE}>
                <MaskedWords
                  text="Adaptive TDEE."
                  maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                />
              </h2>
              <h3 className={HEADLINE}>Calorie targets that learn how your body responds.</h3>
              <p className={BODY_COPY}>
                Two people with the same height, weight, and age rarely burn the same calories every day. Instead of leaving you stuck on a static formula, Maxiii looks at your food logs alongside your weight trend to find your true daily burn.
              </p>
              <p className={BODY_COPY}>
                Because it reads progress across weeks, one salty meal or a tough training block never derails your plan. Your calorie target adjusts naturally for fat loss, maintenance, or lean muscle gain.
              </p>
              <div className={SPEC_STACK}>
                <div className={SPEC_ITEM_DARK}>
                  <div className={SPEC_TITLE}>Updates as your routine changes</div>
                  <p className={SPEC_DESC}>
                    Moves steadily with shifts in training load, daily steps, and metabolism so your calorie target fits how active you are.
                  </p>
                </div>
              </div>
            </div>
            <div className={PHONE_COL_LEFT} data-motion="phone">
              <DeviceFrame3D
                screenSrc={homeFoodScreenshot}
                screenSrcWebp={homeFoodScreenshotWebp}
                label="Adaptive TDEE"
                sublabel="Calorie burn trend"
                tiltIntensity={16}
              />
            </div>
          </div>
        </div>
      ),
        color: POSTER_COLORS.black
      },

      // 2. Home cooking
      {
        id: 'feature-home-cooking',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            <div
              className="absolute left-[4vw] bottom-[8%] pointer-events-none opacity-[0.05] select-none z-[1] whitespace-nowrap"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <span className="font-serif italic text-[clamp(5.5rem,14vw,13rem)] text-[#F59E0B] leading-[0.9]">Home cooking.</span>
            </div>

          <div className={CONTENT_GRID}>
            <div className={COPY_COL} data-motion="supporting-text">
              <h2 className={GIANT_TITLE}>
                <MaskedWords
                  text="Home cooking."
                  maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                />
              </h2>
              <h3 className={HEADLINE}>Log raw or cooked ingredients the way you prepare meals.</h3>
              <p className={BODY_COPY}>
                Weigh your ingredients before cooking or after plating, with changes in cooked weight plus oil and ghee included.
              </p>
              <p className={BODY_COPY}>
                Boiling, simmering, and roasting change how much food weighs as dishes either lose moisture or soak up water.
              </p>
              <p className={BODY_COPY}>
                Maxiii takes those cooking shifts into account along with the fats used in the pan, bringing your log closer to what actually lands on your plate.
              </p>
              <div className={SPEC_STACK}>
                <div className={SPEC_ITEM_LIGHT}>
                  <div className={SPEC_TITLE}>Raw to cooked food tracking</div>
                  <p className={SPEC_DESC}>
                    Switch cleanly between dry prep weights and plated cooked portions across grains, meats, and everyday home dishes.
                  </p>
                </div>
              </div>
            </div>
            <div className={PHONE_COL} data-motion="phone">
              <DeviceFrame3D
                screenSrc={homeFoodScreenshot}
                screenSrcWebp={homeFoodScreenshotWebp}
                label="Home cooking"
                sublabel="Raw and cooked food logs"
                tiltIntensity={20}
              />
            </div>
          </div>
        </div>
      ),
        color: POSTER_COLORS.black
      },

      // 4. Barcode scanner (Phone Left, Copy Right on Desktop)
      {
        id: 'feature-scanner',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            {/* Barcode scanner artwork aligned directly behind the Left column where the iOS mockup lands */}
            <div
              className="absolute inset-0 px-[clamp(24px,5vw,64px)] pointer-events-none flex items-center z-[1]"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <div className="max-w-[1320px] mx-auto w-full grid grid-cols-2 gap-[clamp(36px,5.5vw,84px)] max-[900px]:grid-cols-1">
                <div className="flex justify-center items-center">
                  <div className="relative w-[clamp(260px,26vw,360px)] h-[112vh] opacity-[0.14] text-[#F59E0B]">
                    <span className="absolute left-0 right-0 h-1 bg-[#F5EDDF] shadow-[0_0_15px_3px_#F5EDDF,0_0_35px_8px_#F59E0B] z-[2] animate-[sweepAnim_3.2s_ease-in-out_infinite_alternate]" />
                    <svg viewBox="0 0 320 800" preserveAspectRatio="none" className="w-full h-full">
                      <rect x="0" y="0" width="8" height="800" fill="currentColor" />
                      <rect x="14" y="0" width="4" height="800" fill="currentColor" />
                      <rect x="24" y="0" width="14" height="800" fill="currentColor" />
                      <rect x="44" y="0" width="6" height="800" fill="currentColor" />
                      <rect x="56" y="0" width="16" height="800" fill="currentColor" />
                      <rect x="78" y="0" width="8" height="800" fill="currentColor" />
                      <rect x="92" y="0" width="6" height="800" fill="currentColor" />
                      <rect x="104" y="0" width="12" height="800" fill="currentColor" />
                      <rect x="124" y="0" width="18" height="800" fill="currentColor" />
                      <rect x="148" y="0" width="6" height="800" fill="currentColor" />
                      <rect x="160" y="0" width="10" height="800" fill="currentColor" />
                      <rect x="176" y="0" width="16" height="800" fill="currentColor" />
                      <rect x="198" y="0" width="4" height="800" fill="currentColor" />
                      <rect x="208" y="0" width="14" height="800" fill="currentColor" />
                      <rect x="228" y="0" width="8" height="800" fill="currentColor" />
                      <rect x="242" y="0" width="16" height="800" fill="currentColor" />
                      <rect x="264" y="0" width="6" height="800" fill="currentColor" />
                      <rect x="276" y="0" width="18" height="800" fill="currentColor" />
                      <rect x="300" y="0" width="10" height="800" fill="currentColor" />
                    </svg>
                  </div>
                </div>
                <div className="max-[900px]:hidden" />
              </div>
            </div>

            <div className={CONTENT_GRID}>
              <div className={COPY_COL_RIGHT} data-motion="supporting-text">
                <h2 className={GIANT_TITLE}>
                  <MaskedWords
                    text="Barcode scanner."
                    maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                  />
                </h2>
                <h3 className={HEADLINE}>Scan packaged foods without slow manual typing.</h3>
                <p className={BODY_COPY}>
                  Packaged snacks, dairy tubs, protein powder, and pantry staples should never slow down your day. Point your camera at a product barcode to pull label calories, protein, carbs, fibre, and fat straight into your meal.
                </p>
                <p className={BODY_COPY}>
                  Once an item appears, adjust the exact grams, scoops, or portions you had so packaged snacks fit cleanly alongside your everyday cooked food.
                </p>
                <div className={SPEC_STACK}>
                  <div className={SPEC_ITEM_INK}>
                    <div className={SPEC_TITLE}>Quick label import and portion scaling</div>
                    <p className={SPEC_DESC}>
                      Brings printed nutrition labels straight into your log and updates automatically for partial scoops, drinks, or measured grams.
                    </p>
                  </div>
                  <div className={SPEC_ITEM_INK}>
                    <div className={SPEC_TITLE}>Ready beside home meals</div>
                    <p className={SPEC_DESC}>
                      Keeps your daily supplements and fridge staples easy to repeat so mornings and quick snacks take almost no effort.
                    </p>
                  </div>
                </div>
              </div>
              <div className={PHONE_COL_LEFT} data-motion="phone">
                <DeviceFrame3D
                  screenSrc={homeFoodScreenshot}
                  screenSrcWebp={homeFoodScreenshotWebp}
                  label="Barcode scanner"
                  sublabel="Packaged food capture"
                  tiltIntensity={14}
                />
              </div>
            </div>
          </div>
        ),
        color: POSTER_COLORS.black
      },

      // 5. Customisation
      {
        id: 'feature-customisation',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            <div
              className="absolute left-[4vw] top-1/2 -translate-y-1/2 flex flex-col justify-center items-start pointer-events-none opacity-[0.055] select-none z-[1]"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <span className="font-display text-[clamp(5.5rem,16vw,14rem)] leading-[0.84] text-[#F5EDDF]">YOUR</span>
              <span className="font-display text-[clamp(5.5rem,16vw,14rem)] leading-[0.84] text-transparent [-webkit-text-stroke:2px_#F59E0B]">
                RHYTHM
              </span>
            </div>

          <div className={CONTENT_GRID}>
            <div className={COPY_COL} data-motion="supporting-text">
              <h2 className={GIANT_TITLE}>
                <MaskedWords
                  text="Customisation."
                  maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                />
              </h2>
              <h3 className={HEADLINE}>Personalised nutrition goals shaped around your week.</h3>
              <p className={BODY_COPY}>
                Not everyone eats three standard meals at fixed hours. Set up Maxiii around early morning training, custom eating windows, or meals before and after lifting so the layout fits your real schedule.
              </p>
              <p className={BODY_COPY}>
                Adjust daily macro targets for heavy workout days versus rest days, rename meal slots to match your routine, and highlight the numbers you care about most.
              </p>
              <div className={SPEC_STACK}>
                <div className={SPEC_ITEM_LIGHT}>
                  <div className={SPEC_TITLE}>Training and rest day targets</div>
                  <p className={SPEC_DESC}>
                    Set higher carb and calorie goals for harder gym sessions while keeping lighter rest days simple and balanced.
                  </p>
                </div>
              </div>
            </div>
            <div className={PHONE_COL} data-motion="phone">
              <DeviceFrame3D
                screenSrc={macroScreenshot}
                screenSrcWebp={macroScreenshotWebp}
                label="Customisation"
                sublabel="Goals built for your week"
                tiltIntensity={-18}
              />
            </div>
          </div>
        </div>
      ),
        color: POSTER_COLORS.black
      },

      // 6. Weight and progress (Phone Left, Copy Right on Desktop)
      {
        id: 'feature-floor',
        component: (
          <div className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20`}>
            <div
              className="absolute right-[4vw] top-1/2 -translate-y-1/2 flex flex-col items-end pointer-events-none opacity-[0.055] select-none whitespace-nowrap z-[1]"
              aria-hidden="true"
              data-motion="giant-type"
            >
              <div className="font-display text-[clamp(4.5rem,14vw,12rem)] text-[#F5EDDF] leading-[0.9]">REAL</div>
              <div className="font-display text-[clamp(4.5rem,14vw,12rem)] text-transparent [-webkit-text-stroke:2px_#F59E0B] leading-[0.9]">PROGRESS</div>
              <div className="font-display text-[clamp(4.5rem,14vw,12rem)] text-[#F5EDDF] leading-[0.9]">TRENDS</div>
            </div>

          <div className={CONTENT_GRID}>
            <div className={COPY_COL_RIGHT} data-motion="supporting-text">
              <h2 className={GIANT_TITLE}>
                <MaskedWords
                  text="Weight and progress."
                  maskClassName="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]"
                />
              </h2>
              <h3 className={HEADLINE}>See real progress instead of stressing over daily scale jumps.</h3>
              <p className={BODY_COPY}>
                Stepping on the scale every morning can feel frustrating when normal water shifts hide steady fat loss or muscle growth. Maxiii turns your daily weigh ins into a smooth trend line right alongside your logged meals.
              </p>
              <p className={BODY_COPY}>
                Open your analytics view anytime to compare weekly calorie averages, protein habits, and body weight direction together. Seeing steady progress over weeks helps you stay confident and trust the work you put in.
              </p>
              <div className={SPEC_STACK}>
                <div className={SPEC_ITEM_DARK}>
                  <div className={SPEC_TITLE}>Smoothed weight trend lines</div>
                  <p className={SPEC_DESC}>
                    Separates normal daily swings caused by hydration, salt, or tough training from genuine progress across weeks.
                  </p>
                </div>
              </div>
            </div>
            <div className={PHONE_COL_LEFT} data-motion="phone">
              <DeviceFrame3D
                screenSrc={homeFoodScreenshot}
                screenSrcWebp={homeFoodScreenshotWebp}
                label="Weight and progress"
                sublabel="Trends, streaks, and analytics"
                tiltIntensity={16}
              />
            </div>
          </div>
        </div>
      ),
        color: POSTER_COLORS.black
      },

      // 7. Closing poster
      {
        id: 'feature-closing',
        component: (
          <div
            className={`${FEATURE_INNER_BASE} bg-black text-[#F5EDDF] border-t border-[#F59E0B]/20 text-center items-center max-[900px]:!h-svh max-[900px]:!p-0 max-[900px]:!justify-center`}
          >
            <div
              className="absolute inset-0 flex justify-center items-center overflow-hidden pointer-events-none select-none"
              data-motion="giant-type"
            >
              <div className="flex flex-col items-center will-change-transform animate-[loopTopToBottom_22s_linear_infinite] motion-reduce:animate-none motion-reduce:transform-none">
                {[0, 1].map((halfIdx) => (
                  <div key={halfIdx} className="flex flex-col items-center gap-[clamp(14px,2.5vh,28px)] max-md:gap-4 py-[clamp(7px,1.25vh,14px)] max-md:py-2 px-0">
                    {[0, 1].map((seqIdx) => (
                      <React.Fragment key={seqIdx}>
                        {CLOSING_FEATURES.map((item) => (
                          <div
                            key={`${halfIdx}-${seqIdx}-${item.text}`}
                            className={
                              item.outline
                                ? 'font-display text-[clamp(2.8rem,7.5vw,6.5rem)] max-md:text-[clamp(2rem,8vw,3.4rem)] leading-[0.92] text-transparent [-webkit-text-stroke:2.5px_#F59E0B] max-md:[-webkit-text-stroke-width:1.5px] uppercase tracking-[-0.02em] whitespace-nowrap'
                                : 'font-display text-[clamp(2.8rem,7.5vw,6.5rem)] max-md:text-[clamp(2rem,8vw,3.4rem)] leading-[0.92] text-[#F5EDDF] uppercase tracking-[-0.02em] whitespace-nowrap'
                            }
                          >
                            {item.text}
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="absolute bottom-[clamp(32px,6vh,60px)] max-md:bottom-6 inset-x-0 flex justify-center px-6 z-10"
              data-motion="supporting-text"
            >
              <MagneticButton
                to="/join"
                className="!bg-[#F59E0B] !text-black !border-[#F5EDDF] !shadow-[4px_4px_0px_#F5EDDF] hover:!bg-[#F59E0B]/90 hover:!shadow-[6px_6px_0px_#F5EDDF] active:!shadow-[2px_2px_0px_#F5EDDF]"
              >
                Join the waitlist
              </MagneticButton>
            </div>
          </div>
        ),
        color: POSTER_COLORS.black
      }
    ],
    []);

  return (
    <main ref={mainRef} className="w-full overflow-x-clip bg-black text-[#F5EDDF]">
      <Seo
        title="Features | Maxiii"
        description="Explore Maxiii's features: accurate macro tracking, home-cooked meal logging and adaptive daily targets."
        path="/features"
      />
      {/* Persistent Desktop Travelling iOS Mockup gliding smoothly across left and right columns */}
      <div
        className="fixed inset-0 z-[40] pointer-events-none pt-[52px] px-[clamp(24px,5vw,64px)] flex items-center justify-center max-[900px]:hidden motion-reduce:hidden"
        aria-hidden="true"
      >
        <div
          ref={travelStageRef}
          className="relative max-w-[1320px] mx-auto w-full h-full flex items-center justify-center [perspective:1400px]"
        >
          {/* Subtle warm spotlight gliding smoothly beneath the device */}
          <div
            ref={travelGlowRef}
            className="pointer-events-none absolute w-[500px] h-[500px] rounded-full opacity-0 will-change-[transform,opacity]"
            style={{
              background:
                'radial-gradient(circle, rgba(245,158,11,0.16) 0%, rgba(245,237,223,0.06) 44%, transparent 72%)'
            }}
          />

          <div
            ref={travelPhoneRef}
            className="opacity-0 pointer-events-none will-change-[transform,opacity]"
          >
            <div className="scale-[1.08] [@media(max-height:940px)]:scale-[1.02] [@media(max-height:840px)]:scale-[0.94] [@media(max-height:740px)]:scale-[0.84] origin-center">
              <DeviceFrame3D
                screenSrc={macroScreenshot}
                screenSrcWebp={macroScreenshotWebp}
                label="Every macro"
                sublabel="Carbs and fibre tracked together"
                tiltIntensity={-14}
              />
            </div>
          </div>
        </div>
      </div>

      <PosterStack posters={posters} />
    </main>
  );
};
