import React, { useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { WaitlistForm } from '../../components/WaitlistForm/WaitlistForm';
import { MaskedWords, animateMaskedWords } from '../../components/Motion/TextTransitions';
import { TransitionContext } from '../../transitions/TransitionContext';

gsap.registerPlugin(ScrollTrigger);

interface JoinSceneProps {
  isPage?: boolean;
}

export const JoinScene: React.FC<JoinSceneProps> = ({ isPage = false }) => {
  const containerRef = useRef<HTMLElement>(null);
  const innerWrapRef = useRef<HTMLDivElement>(null);
  const trialLineRef = useRef<HTMLParagraphElement>(null);
  const transitionCtx = useContext(TransitionContext);
  const isTransitioning = transitionCtx?.state.isTransitioning ?? false;

  const startLetters = ['S', 'T', 'A', 'R', 'T'];

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    let hasPlayed = false;
    let observer: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      const letters = container.querySelectorAll('.js-start-letter');
      const words = trialLineRef.current?.querySelectorAll('.js-mt-word');

      if (letters.length > 0) {
        gsap.set(letters, {
          yPercent: 115,
          rotateX: -46,
          opacity: 0,
          transformOrigin: '50% 100%'
        });
      }
      if (words && words.length > 0) {
        gsap.set(words, { yPercent: 118, skewY: 2.4, rotateZ: 0.6, opacity: 0 });
      }

      if (isTransitioning) {
        return;
      }

      const playReveal = () => {
        if (hasPlayed) return;
        hasPlayed = true;
        observer?.disconnect();

        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        if (letters.length > 0) {
          letters.forEach((l, idx) => {
            tl.fromTo(
              l,
              {
                yPercent: 115,
                rotateX: -46,
                skewY: idx % 2 === 0 ? 2.5 : -2.5,
                opacity: 0,
                transformOrigin: '50% 100%'
              },
              {
                yPercent: 0,
                rotateX: 0,
                skewY: 0,
                opacity: 1,
                duration: 0.88,
                ease: 'power4.out',
                force3D: true,
                clearProps: 'transform'
              },
              idx * 0.05
            );
          });
        }

        if (trialLineRef.current) {
          animateMaskedWords(trialLineRef.current, tl, 0.2, {
            duration: 0.8,
            stagger: 0.042,
            yPercent: 118,
            skewY: 2.2,
            rotateZ: 0.5
          });
        }
      };

      const isDirectJoinTarget =
        isPage ||
        window.location.hash === '#join' ||
        window.location.pathname.replace(/\/+$/, '') === '/join';

      if (isDirectJoinTarget) {
        playReveal();
        return;
      }

      const triggerEl = innerWrapRef.current ?? container;
      ScrollTrigger.create({
        trigger: triggerEl,
        start: 'top 86%',
        once: true,
        onEnter: playReveal,
        onEnterBack: playReveal
      });

      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            playReveal();
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.2 }
      );
      observer.observe(triggerEl);
    }, containerRef);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [isPage, isTransitioning]);

  const Component = isPage ? 'main' : 'section';

  const headingClass =
    'font-display text-[clamp(4.5rem,min(18vw,22svh),15.5rem)] uppercase leading-[0.88] tracking-[0.04em] text-[#111114] mb-5 flex justify-center items-center gap-[clamp(4px,1vw,12px)] [perspective:1000px]';
  const letterMaskClass =
    'inline-block overflow-hidden align-bottom pt-[0.06em] -mt-[0.06em] pb-[0.08em] -mb-[0.08em]';
  const letterClass = 'js-start-letter inline-block will-change-transform origin-bottom';

  return (
    <Component
      ref={containerRef}
      className={`relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] px-10 pb-12 max-[860px]:px-5 max-[860px]:pb-10 flex flex-col justify-center items-center box-border ${
        isPage
          ? 'pt-[calc(112px+env(safe-area-inset-top))] max-[860px]:pt-[calc(92px+env(safe-area-inset-top))]'
          : 'pt-[calc(88px+env(safe-area-inset-top))] max-[860px]:pt-[calc(76px+env(safe-area-inset-top))]'
      }`}
      id={isPage ? 'join' : undefined}
      aria-label="Join Waitlist"
    >
      <div ref={innerWrapRef} className="w-full max-w-[900px] text-center">
        {isPage ? (
          <h1 className={headingClass} data-motion="giant-type" aria-label="START">
            {startLetters.map((l, i) => (
              <span key={i} className={letterMaskClass}>
                <span className={letterClass}>{l}</span>
              </span>
            ))}
          </h1>
        ) : (
          <h2 className={headingClass} data-motion="giant-type" aria-label="START">
            {startLetters.map((l, i) => (
              <span key={i} className={letterMaskClass}>
                <span className={letterClass}>{l}</span>
              </span>
            ))}
          </h2>
        )}

        <p
          ref={trialLineRef}
          className="font-serif italic text-[clamp(1.35rem,2.8vw,2.15rem)] leading-[1.3] text-[#111114] mb-8 max-w-[720px] mx-auto"
          data-motion="supporting-text"
        >
          <MaskedWords text="Try Maxiii and maximise your gains" />
        </p>

        <div className="mt-4 [transform:translateZ(0)]" data-motion="supporting-text">
          <WaitlistForm source={isPage ? 'direct_join_page' : 'homepage_join_scene'} />
        </div>
      </div>
    </Component>
  );
};
