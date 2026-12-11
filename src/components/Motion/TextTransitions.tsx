import React, { useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../motion/tokens';
import { TransitionContext } from '../../transitions/TransitionContext';

export interface TextSegment {
  text: string;
  className?: string;
}

export interface MaskedWordsProps {
  text?: string;
  segments?: readonly TextSegment[];
  wordClassName?: string;
  maskClassName?: string;
}

const DEFAULT_WORD_MASK_CLASS =
  'inline-block overflow-hidden align-baseline pl-[0.28em] -ml-[0.28em] pr-[0.28em] -mr-[0.28em] pt-[0.12em] -mt-[0.12em] pb-[0.34em] -mb-[0.34em]';

function normalizeSegments(text?: string, segments?: readonly TextSegment[]): readonly TextSegment[] {
  if (segments && segments.length > 0) return segments;
  return text ? [{ text }] : [];
}

interface TokenizedWord {
  word: string;
  className?: string;
  trailingSpace: boolean;
  isLineBreak?: boolean;
}

function tokenizeSegments(segments: readonly TextSegment[]): TokenizedWord[] {
  const tokens: TokenizedWord[] = [];

  segments.forEach((seg, segIdx) => {
    if (seg.text === '\n') {
      tokens.push({ word: '', className: seg.className, trailingSpace: false, isLineBreak: true });
      return;
    }

    const hasLeadingSpace = /^\s/.test(seg.text);
    const hasTrailingSpace = /\s$/.test(seg.text);
    const words = seg.text.trim().split(/\s+/).filter(Boolean);

    if (hasLeadingSpace && tokens.length > 0 && !tokens[tokens.length - 1].isLineBreak) {
      tokens[tokens.length - 1].trailingSpace = true;
    }

    words.forEach((word, wordIdx) => {
      const isLastInSeg = wordIdx === words.length - 1;
      const nextSeg = segments[segIdx + 1];
      const nextStartsWithSpace = nextSeg ? /^\s/.test(nextSeg.text) : false;

      tokens.push({
        word,
        className: seg.className,
        trailingSpace: !isLastInSeg || hasTrailingSpace || nextStartsWithSpace
      });
    });
  });

  return tokens;
}

/**
 * Splits copy into masked word spans with generous italic/descender padding
 * and real space nodes so screen readers and text matchers remain intact.
 */
export const MaskedWords: React.FC<MaskedWordsProps> = ({
  text,
  segments,
  wordClassName = '',
  maskClassName = DEFAULT_WORD_MASK_CLASS
}) => {
  const tokens = tokenizeSegments(normalizeSegments(text, segments));

  return (
    <>
      {tokens.map((token, idx) =>
        token.isLineBreak ? (
          <React.Fragment key={`br-${idx}`}>
            <br className={token.className} />{' '}
          </React.Fragment>
        ) : (
          <React.Fragment key={`w-${idx}`}>
            <span className={maskClassName}>
              <span
                className={`js-mt-word inline-block will-change-transform ${token.className ?? ''} ${wordClassName}`.trim()}
              >
                {token.word}
              </span>
            </span>
            {token.trailingSpace ? ' ' : null}
          </React.Fragment>
        )
      )}
    </>
  );
};

export interface WordAnimateOptions {
  duration?: number;
  stagger?: number;
  yPercent?: number;
  rotateX?: number;
  skewY?: number;
  rotateZ?: number;
  x?: number;
  ease?: string;
}

/**
 * Editorial masked word curtain reveal with optional 3D perspective pivot.
 */
export function animateMaskedWords(
  container: Element | null | undefined,
  tl: gsap.core.Timeline,
  position: gsap.Position = 0,
  options: WordAnimateOptions = {}
): void {
  if (!container) return;
  const words = container.querySelectorAll('.js-mt-word');
  if (words.length === 0) return;

  const {
    duration = 0.88,
    stagger = 0.05,
    yPercent = 118,
    rotateX = 0,
    skewY = 2.6,
    rotateZ = 0.7,
    x = 0,
    ease = 'power4.out'
  } = options;

  tl.fromTo(
    words,
    {
      yPercent,
      rotateX,
      skewY,
      rotateZ,
      x,
      opacity: 0,
      transformOrigin: '50% 100%'
    },
    {
      yPercent: 0,
      rotateX: 0,
      skewY: 0,
      rotateZ: 0,
      x: 0,
      opacity: 1,
      duration,
      stagger,
      ease,
      force3D: true,
      clearProps: 'transform'
    },
    position
  );
}

export interface PageTitleRevealProps {
  text: string;
  as?: 'h1' | 'h2';
  className?: string;
  maskClassName?: string;
  delay?: number;
  stagger?: number;
  rotateX?: number;
}

/**
 * Self-contained above-the-fold page title reveal using useLayoutEffect
 * to avoid pre-paint flash while preserving exact text content.
 */
export const PageTitleReveal: React.FC<PageTitleRevealProps> = ({
  text,
  as = 'h1',
  className = '',
  maskClassName = 'inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] pt-[0.04em] -mt-[0.04em]',
  delay = 0.06,
  stagger = 0.055,
  rotateX = -42
}) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const transitionCtx = useContext(TransitionContext);
  const isTransitioning = transitionCtx?.state.isTransitioning ?? false;

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('.js-mt-word');
      if (isTransitioning) {
        if (words.length > 0) {
          gsap.set(words, {
            yPercent: 116,
            rotateX,
            skewY: 1.8,
            opacity: 0,
            transformOrigin: '50% 100%'
          });
        }
        return;
      }

      const tl = gsap.timeline();
      animateMaskedWords(el, tl, delay, {
        duration: 0.9,
        stagger,
        yPercent: 116,
        rotateX,
        skewY: 1.8,
        rotateZ: 0
      });
    }, titleRef);

    return () => ctx.revert();
  }, [delay, stagger, rotateX, isTransitioning]);

  const Tag = as;

  return (
    <Tag ref={titleRef} className={`${className} [perspective:1000px]`.trim()}>
      <MaskedWords text={text} maskClassName={maskClassName} />
    </Tag>
  );
};
