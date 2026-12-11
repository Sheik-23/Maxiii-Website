import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';
import { MaskedWords, animateMaskedWords } from '../../components/Motion/TextTransitions';

gsap.registerPlugin(ScrollTrigger);

interface WeekNode {
  week: string;
  shortLabel: string;
  note: string;
  x: number;
  y: number;
  tdee: number;
}

interface Point {
  x: number;
  y: number;
}

/** Converts ordered [x, y] points into a smooth C1 Catmull-Rom cubic Bezier SVG path. */
function buildCatmullRomPath(pts: readonly Point[], tension = 0.5): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = Math.min(pts.length - 1, i + 2);
    const p3Pt = pts[p3];

    const cp1x = +(p1.x + ((p2.x - p0.x) / 6) * (tension * 2)).toFixed(2);
    const cp1y = +(p1.y + ((p2.y - p0.y) / 6) * (tension * 2)).toFixed(2);
    const cp2x = +(p2.x - ((p3Pt.x - p1.x) / 6) * (tension * 2)).toFixed(2);
    const cp2y = +(p2.y - ((p3Pt.y - p1.y) / 6) * (tension * 2)).toFixed(2);

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const WEEK_NODES: WeekNode[] = [
  { week: 'Week 1', shortLabel: 'Wk 1', note: 'Starting estimate', x: 40, y: 196, tdee: 2420 },
  { week: 'Week 2', shortLabel: 'Wk 2', note: 'Learning patterns', x: 216, y: 178, tdee: 2450 },
  { week: 'Week 3', shortLabel: 'Wk 3', note: 'Balancing swings', x: 392, y: 162, tdee: 2475 },
  { week: 'Week 4', shortLabel: 'Wk 4', note: 'Refining baseline', x: 568, y: 150, tdee: 2495 },
  { week: 'Week 5', shortLabel: 'Wk 5', note: 'Dialing in', x: 744, y: 143, tdee: 2505 },
  { week: 'Week 6', shortLabel: 'Wk 6', note: 'True maintenance', x: 920, y: 140, tdee: 2510 }
];

// Natural human daily log observations (varied multi-day plateaus, rest dips & weekend refeeds)
const DAILY_OBSERVATIONS: readonly Point[] = [
  { x: 40, y: 224 },
  { x: 78, y: 162 },
  { x: 108, y: 168 },
  { x: 142, y: 138 },
  { x: 180, y: 206 },
  { x: 208, y: 222 },
  { x: 246, y: 174 },
  { x: 282, y: 180 },
  { x: 318, y: 198 },
  { x: 356, y: 152 },
  { x: 392, y: 120 },
  { x: 426, y: 146 },
  { x: 458, y: 182 },
  { x: 496, y: 176 },
  { x: 532, y: 142 },
  { x: 568, y: 154 },
  { x: 606, y: 166 },
  { x: 644, y: 158 },
  { x: 686, y: 134 },
  { x: 724, y: 148 },
  { x: 760, y: 145 },
  { x: 798, y: 136 },
  { x: 840, y: 145 },
  { x: 882, y: 138 },
  { x: 920, y: 140 }
];

const BAND_UPPER: readonly Point[] = [
  { x: 40, y: 132 },
  { x: 216, y: 128 },
  { x: 392, y: 126 },
  { x: 568, y: 126 },
  { x: 744, y: 128 },
  { x: 920, y: 130 }
];

const BAND_LOWER: readonly Point[] = [
  { x: 920, y: 150 },
  { x: 744, y: 160 },
  { x: 568, y: 176 },
  { x: 392, y: 198 },
  { x: 216, y: 224 },
  { x: 40, y: 248 }
];

/** Builds proportional SVG geometry and callout placement for desktop panoramic or mobile portrait viewBoxes. */
function buildChartGeometry(isMobile: boolean) {
  const mapPoint = (pt: Point): Point =>
    isMobile
      ? {
          x: +(24 + ((pt.x - 40) / 880) * 372).toFixed(2),
          y: +(134 + (pt.y - 160) * 1.12).toFixed(2)
        }
      : pt;

  const nodes = WEEK_NODES.map((n) => ({ ...n, ...mapPoint(n) }));
  const observations = DAILY_OBSERVATIONS.map(mapPoint);
  const bandUpper = BAND_UPPER.map(mapPoint);
  const bandLower = BAND_LOWER.map(mapPoint);

  const smoothTrendPath = buildCatmullRomPath(nodes, 0.48);
  const dailyNoisePath = buildCatmullRomPath(observations, 0.45);

  const startX = nodes[0].x;
  const endX = nodes[nodes.length - 1].x;
  const baselineY = isMobile ? 240 : 276;
  const refY = nodes[nodes.length - 1].y;
  const bandEndLowerY = bandLower[0].y;

  const confidenceBandPath = `${buildCatmullRomPath(bandUpper, 0.48)} L ${endX} ${bandEndLowerY} ${buildCatmullRomPath(
    bandLower,
    0.48
  ).replace(/^M [^ ]+ [^ ]+/, '')} Z`;
  const trendAreaPath = `${smoothTrendPath} L ${endX} ${baselineY} L ${startX} ${baselineY} Z`;

  const crestPt = mapPoint({ x: 392, y: 120 });

  return {
    viewBox: isMobile ? '0 0 420 274' : '0 8 960 314',
    width: isMobile ? 420 : 960,
    baselineY,
    guideTopY: isMobile ? 76 : 112,
    labelY: isMobile ? 264 : 304,
    hitWidth: isMobile ? 64 : 132,
    hitHeight: isMobile ? 245 : 270,
    refY,
    nodes,
    observations,
    smoothTrendPath,
    dailyNoisePath,
    confidenceBandPath,
    trendAreaPath,
    crestPt,
    trendStrokeWidth: isMobile ? 3.2 : 4,
    noiseStrokeWidth: isMobile ? 1.45 : 1.65,
    obsRadius: isMobile ? 2.1 : 2.1,
    calloutLabelSize: isMobile ? '13.5px' : '19px',
    calloutValueSize: isMobile ? '19.5px' : '28px',
    weekLabelSize: isMobile ? '13px' : '16px',
    callout1: isMobile
      ? {
          points: `${crestPt.x},${crestPt.y} ${crestPt.x - 22},38 148,38`,
          textX: 142,
          labelY: 34,
          valueY: 56
        }
      : {
          points: `${crestPt.x},${crestPt.y} 352,52 318,52`,
          textX: 310,
          labelY: 48,
          valueY: 80
        },
    callout2: isMobile
      ? {
          points: `${endX},${refY} ${endX - 24},38 352,38`,
          textX: 346,
          labelY: 34,
          valueY: 56
        }
      : {
          points: `${endX},${refY} 872,52 838,52`,
          textX: 830,
          labelY: 48,
          valueY: 80
        }
  };
}

export const AdaptiveTdeeScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerBandRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const trendPathRef = useRef<SVGPathElement>(null);
  const noisePathRef = useRef<SVGPathElement>(null);
  const areaClipRectRef = useRef<SVGRectElement>(null);
  const activeHaloRef = useRef<SVGCircleElement>(null);
  const weekNoteRef = useRef<HTMLSpanElement>(null);
  const [activeIdx, setActiveIdx] = useState<number>(WEEK_NODES.length - 1);
  const [displayedTdee, setDisplayedTdee] = useState<number>(WEEK_NODES[WEEK_NODES.length - 1].tdee);
  const tdeeCounterRef = useRef<{ val: number }>({ val: WEEK_NODES[WEEK_NODES.length - 1].tdee });
  const hasEnteredGraphRef = useRef(false);
  const hasMountedWeekRef = useRef(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 640px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const chart = useMemo(() => buildChartGeometry(isMobile), [isMobile]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (prefersReducedMotion() || !container) return;

    let hasPlayedHeader = false;
    let hasPlayedGraph = false;
    let headerObserver: IntersectionObserver | null = null;
    let graphObserver: IntersectionObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let haloTween: gsap.core.Tween | null = null;

    const ctx = gsap.context(() => {
      const titleWords = titleRef.current?.querySelectorAll('.js-mt-word');
      const readoutWords = chartRef.current?.querySelectorAll('.js-graph-readout');
      const weekLabels = chartRef.current?.querySelectorAll('.js-graph-week-label');
      const weekGuides = chartRef.current?.querySelectorAll('.js-graph-week-guide');
      const obsDots = chartRef.current?.querySelectorAll('.js-graph-obs-dot');
      const weekNodes = chartRef.current?.querySelectorAll('.js-graph-week-node');
      const baselineEl = chartRef.current?.querySelector('.js-graph-baseline');
      const refLineEl = chartRef.current?.querySelector('.js-graph-refline');
      const activeOverlayEl = chartRef.current?.querySelector('.js-graph-active-overlay');
      const callout1Dot = chartRef.current?.querySelector('.js-callout-1-dot');
      const callout2Dot = chartRef.current?.querySelector('.js-callout-2-dot');
      const callout1Texts = chartRef.current?.querySelectorAll('.js-callout-1-text');
      const callout2Texts = chartRef.current?.querySelectorAll('.js-callout-2-text');
      const callout1Line = chartRef.current?.querySelector<SVGPolylineElement>('.js-callout-1-line');
      const callout2Line = chartRef.current?.querySelector<SVGPolylineElement>('.js-callout-2-line');

      if (titleWords && titleWords.length > 0) {
        gsap.set(titleWords, {
          yPercent: 118,
          rotateX: -48,
          skewY: 2,
          opacity: 0,
          transformOrigin: '50% 100%'
        });
      }
      if (leadRef.current) gsap.set(leadRef.current, { y: 18, opacity: 0 });
      if (chartRef.current) gsap.set(chartRef.current, { y: 18, opacity: 0 });
      if (readoutWords && readoutWords.length > 0) {
        gsap.set(readoutWords, { yPercent: 115, opacity: 0 });
      }
      if (baselineEl) gsap.set(baselineEl, { scaleX: 0, transformOrigin: '0% 50%' });
      if (refLineEl) gsap.set(refLineEl, { opacity: 0 });
      if (weekGuides && weekGuides.length > 0) {
        gsap.set(weekGuides, { scaleY: 0, transformOrigin: '50% 100%' });
      }
      if (obsDots && obsDots.length > 0) {
        gsap.set(obsDots, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      }
      if (weekNodes && weekNodes.length > 0) {
        gsap.set(weekNodes, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      }
      if (activeOverlayEl) gsap.set(activeOverlayEl, { opacity: 0 });
      if (areaClipRectRef.current) gsap.set(areaClipRectRef.current, { attr: { width: 0 } });
      if (weekLabels && weekLabels.length > 0) {
        gsap.set(weekLabels, { y: 10, opacity: 0 });
      }
      if (callout1Dot) gsap.set(callout1Dot, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      if (callout2Dot) gsap.set(callout2Dot, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
      if (callout1Texts && callout1Texts.length > 0) {
        gsap.set(callout1Texts, { y: 12, opacity: 0 });
      }
      if (callout2Texts && callout2Texts.length > 0) {
        gsap.set(callout2Texts, { y: 12, opacity: 0 });
      }
      if (callout1Line) {
        const len = callout1Line.getTotalLength();
        gsap.set(callout1Line, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (callout2Line) {
        const len = callout2Line.getTotalLength();
        gsap.set(callout2Line, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (noisePathRef.current) {
        const len = noisePathRef.current.getTotalLength();
        gsap.set(noisePathRef.current, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (trendPathRef.current) {
        const len = trendPathRef.current.getTotalLength();
        gsap.set(trendPathRef.current, { strokeDasharray: len, strokeDashoffset: len });
      }

      const playHeader = () => {
        if (hasPlayedHeader) return;
        hasPlayedHeader = true;
        headerObserver?.disconnect();

        const tl = gsap.timeline();

        if (titleRef.current) {
          animateMaskedWords(titleRef.current, tl, 0, {
            duration: 0.92,
            stagger: 0.09,
            yPercent: 118,
            rotateX: -48,
            skewY: 2,
            rotateZ: 0
          });
        }

        if (leadRef.current) {
          tl.to(leadRef.current, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, 0.16);
        }
      };

      const playGraph = () => {
        if (hasPlayedGraph) return;
        hasPlayedGraph = true;
        hasEnteredGraphRef.current = true;
        graphObserver?.disconnect();

        const tl = gsap.timeline();

        if (chartRef.current) {
          tl.to(chartRef.current, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, 0);
        }

        if (readoutWords && readoutWords.length > 0) {
          tl.to(
            readoutWords,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.05,
              ease: 'power4.out',
              force3D: true,
              clearProps: 'transform'
            },
            0.05
          );
        }

        if (baselineEl) {
          tl.to(baselineEl, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, 0.04);
        }

        if (weekGuides && weekGuides.length > 0) {
          tl.to(
            weekGuides,
            { scaleY: 1, duration: 0.55, stagger: 0.045, ease: 'power3.out' },
            0.08
          );
        }

        if (refLineEl) {
          tl.to(refLineEl, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.25);
        }

        if (noisePathRef.current) {
          const noiseEl = noisePathRef.current;
          tl.to(
            noiseEl,
            {
              strokeDashoffset: 0,
              duration: 0.88,
              ease: 'power2.inOut',
              onComplete: () => {
                gsap.set(noiseEl, { clearProps: 'strokeDasharray,strokeDashoffset' });
              }
            },
            0.12
          );
        }

        if (obsDots && obsDots.length > 0) {
          tl.to(
            obsDots,
            {
              scale: 1,
              opacity: 1,
              duration: 0.34,
              stagger: 0.024,
              ease: 'power3.out'
            },
            0.14
          );
        }

        const targetTdee = WEEK_NODES[WEEK_NODES.length - 1].tdee;
        tdeeCounterRef.current.val = 2150;
        tl.to(
          tdeeCounterRef.current,
          {
            val: targetTdee,
            duration: 1.05,
            ease: 'power2.out',
            onUpdate: () => {
              setDisplayedTdee(Math.round(tdeeCounterRef.current.val));
            }
          },
          0.18
        );

        if (weekLabels && weekLabels.length > 0) {
          tl.to(
            weekLabels,
            {
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform'
            },
            0.16
          );
        }

        if (areaClipRectRef.current) {
          tl.to(
            areaClipRectRef.current,
            {
              attr: { width: chart.width },
              duration: 1.12,
              ease: 'power2.inOut'
            },
            0.22
          );
        }

        if (trendPathRef.current) {
          const trendEl = trendPathRef.current;
          tl.to(
            trendEl,
            {
              strokeDashoffset: 0,
              duration: 1.12,
              ease: 'power2.inOut',
              onComplete: () => {
                gsap.set(trendEl, { clearProps: 'strokeDasharray,strokeDashoffset' });
              }
            },
            0.22
          );
        }

        if (weekNodes && weekNodes.length > 0) {
          tl.to(
            weekNodes,
            {
              scale: 1,
              opacity: 1,
              duration: 0.4,
              stagger: 0.16,
              ease: 'power3.out'
            },
            0.24
          );
        }

        if (activeOverlayEl) {
          tl.to(activeOverlayEl, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 1.08);
        }

        if (activeHaloRef.current) {
          haloTween = gsap.to(activeHaloRef.current, {
            scale: 1.38,
            opacity: 0.1,
            duration: 1.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            transformOrigin: '50% 50%',
            delay: 1.15
          });
        }

        if (callout1Dot) {
          tl.to(callout1Dot, { scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.46);
        }

        if (callout1Line) {
          tl.to(
            callout1Line,
            {
              strokeDashoffset: 0,
              duration: 0.42,
              ease: 'power2.out',
              onComplete: () => {
                gsap.set(callout1Line, { clearProps: 'strokeDasharray,strokeDashoffset' });
              }
            },
            0.5
          );
        }

        if (callout1Texts && callout1Texts.length > 0) {
          tl.to(
            callout1Texts,
            {
              y: 0,
              opacity: 1,
              duration: 0.58,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform'
            },
            0.56
          );
        }

        if (callout2Dot) {
          tl.to(callout2Dot, { scale: 1, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.96);
        }

        if (callout2Line) {
          tl.to(
            callout2Line,
            {
              strokeDashoffset: 0,
              duration: 0.42,
              ease: 'power2.out',
              onComplete: () => {
                gsap.set(callout2Line, { clearProps: 'strokeDasharray,strokeDashoffset' });
              }
            },
            1.0
          );
        }

        if (callout2Texts && callout2Texts.length > 0) {
          tl.to(
            callout2Texts,
            {
              y: 0,
              opacity: 1,
              duration: 0.58,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform'
            },
            1.06
          );
        }
      };

      const headerTriggerEl = headerBandRef.current ?? container;
      ScrollTrigger.create({
        trigger: headerTriggerEl,
        start: 'top 86%',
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
      headerObserver.observe(headerTriggerEl);

      const graphTriggerEl = chartRef.current ?? container;
      ScrollTrigger.create({
        trigger: graphTriggerEl,
        start: 'top 86%',
        once: true,
        onEnter: playGraph,
        onEnterBack: playGraph
      });

      graphObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) playGraph();
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.16 }
      );
      graphObserver.observe(graphTriggerEl);

      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          if (!haloTween) return;
          if (entry.isIntersecting) {
            haloTween.resume();
          } else {
            haloTween.pause();
          }
        },
        { threshold: 0.05 }
      );
      visibilityObserver.observe(container);
    }, containerRef);

    return () => {
      headerObserver?.disconnect();
      graphObserver?.disconnect();
      visibilityObserver?.disconnect();
      haloTween?.kill();
      ctx.revert();
    };
  }, []);

  const currentNode = chart.nodes[activeIdx] ?? chart.nodes[chart.nodes.length - 1];

  useEffect(() => {
    if (!hasMountedWeekRef.current) {
      hasMountedWeekRef.current = true;
      return;
    }

    const targetTdee = currentNode.tdee;
    if (prefersReducedMotion()) {
      tdeeCounterRef.current.val = targetTdee;
      setDisplayedTdee(targetTdee);
      return;
    }

    const numTween = gsap.to(tdeeCounterRef.current, {
      val: targetTdee,
      duration: 0.4,
      ease: 'power3.out',
      onUpdate: () => {
        setDisplayedTdee(Math.round(tdeeCounterRef.current.val));
      }
    });

    let noteTween: gsap.core.Tween | null = null;
    if (weekNoteRef.current && hasEnteredGraphRef.current) {
      noteTween = gsap.fromTo(
        weekNoteRef.current,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.36,
          ease: 'power3.out',
          clearProps: 'transform'
        }
      );
    }

    return () => {
      numTween.kill();
      noteTween?.kill();
    };
  }, [activeIdx, currentNode.tdee]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex items-center py-[clamp(48px,5vw,84px)] px-10 max-[960px]:pt-[84px] max-[960px]:pb-14 max-[960px]:px-6 max-[600px]:px-5"
      aria-label="Adaptive TDEE Poster"
    >
      {/* 12-Column Editorial Grid System matching HeroScene */}
      <div className="relative z-[2] isolate w-full max-w-[1360px] mx-auto grid grid-cols-12 max-[960px]:grid-cols-1 gap-x-8 gap-y-8 max-[960px]:gap-y-7 items-end">
        {/* Top-Left Columns (1–7): Display Headline */}
        <div ref={headerBandRef} className="col-span-7 max-[960px]:col-span-1" data-motion="giant-type">
          <div className="[perspective:1000px]">
            <h2
              ref={titleRef}
              aria-label="Adaptive TDEE"
              className="font-display text-[clamp(3.6rem,6.4vw,6.1rem)] max-[900px]:text-[clamp(2.7rem,11.5vw,4.3rem)] uppercase leading-[0.9] tracking-[-0.02em] text-[#111114] m-0"
            >
              <MaskedWords
                segments={[
                  { text: 'Adaptive' },
                  { text: 'TDEE', className: 'text-[#D97706]' }
                ]}
                maskClassName="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em] pt-[0.06em] -mt-[0.06em] pr-[0.06em] -mr-[0.06em]"
              />
            </h2>
          </div>
        </div>

        {/* Top-Right Columns (8–12): Concise Lead Statement */}
        <div className="col-span-5 max-[960px]:col-span-1 flex flex-col gap-3 pb-1" data-motion="supporting-text">
          <p
            ref={leadRef}
            className="font-serif text-[clamp(1.06rem,1.28vw,1.24rem)] leading-[1.52] text-[#111114]/90 m-0"
          >
            Your maintenance calories, learned from your daily food intake and weight changes over time, giving you a more accurate picture of your body&apos;s needs.
          </p>
        </div>

        {/* Bottom Full-Span Columns (1–12): Spacious Convergence Graph */}
        <div className="col-span-12 max-[960px]:col-span-1 pt-6 border-t border-[#111114]/15">
          <div ref={chartRef} className="w-full select-none">
            {/* Metric Readout & Key */}
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 mb-5 max-[640px]:mb-3">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
                  <span className="js-graph-readout inline-block font-display text-[clamp(2.6rem,3.8vw,3.5rem)] leading-none tracking-[-0.02em] text-[#111114] tabular-nums will-change-transform">
                    {displayedTdee.toLocaleString('en-US')}
                  </span>
                </span>
                <span className="inline-block overflow-hidden align-baseline pb-[0.12em] -mb-[0.12em]">
                  <span className="js-graph-readout inline-block font-serif italic text-[clamp(1.05rem,1.3vw,1.25rem)] text-[#111114]/78 will-change-transform">
                    kcal maintenance
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-4 font-serif italic text-[14.5px] text-[#111114]/70">
                  <span className="inline-block overflow-hidden align-baseline pb-[0.1em] -mb-[0.1em]">
                    <span className="js-graph-readout inline-flex items-center gap-2 will-change-transform">
                      <span className="w-2 h-2 rounded-full bg-[#111114]/45" aria-hidden="true" />
                      Daily logs
                    </span>
                  </span>
                  <span className="inline-block overflow-hidden align-baseline pb-[0.1em] -mb-[0.1em]">
                    <span className="js-graph-readout inline-flex items-center gap-2 text-[#B45309] will-change-transform">
                      <span className="w-4 h-[2.5px] rounded-full bg-[#D97706]" aria-hidden="true" />
                      Maintenance trend
                    </span>
                  </span>
                </div>
                <span className="inline-block overflow-hidden align-baseline pb-[0.12em] -mb-[0.12em] shrink-0">
                  <span
                    ref={weekNoteRef}
                    className="js-graph-readout inline-block font-serif italic text-[17px] text-[#B45309] will-change-transform"
                  >
                    {currentNode.week} &middot; {currentNode.note}
                  </span>
                </span>
              </div>
            </div>

            {/* Responsive Organic Convergence Diagram (desktop panoramic + mobile optimized proportions) */}
            <div onMouseLeave={() => setActiveIdx(chart.nodes.length - 1)}>
              <svg
                viewBox={chart.viewBox}
                className="w-full h-auto block overflow-visible"
                role="img"
                aria-label="Natural daily weight and calorie observations settling smoothly onto a 2,510 kcal maintenance baseline across six weeks"
              >
                <defs>
                  <linearGradient id="tdeeWarmWash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D97706" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#EAE0CF" stopOpacity="0" />
                  </linearGradient>
                  <clipPath id="tdeeRevealClip">
                    <rect ref={areaClipRectRef} x="0" y="0" width={chart.width} height="340" />
                  </clipPath>
                </defs>

                {/* Subtle vertical week markers */}
                {chart.nodes.map((node) => (
                  <line
                    key={`guide-${node.week}`}
                    x1={node.x}
                    y1={chart.guideTopY}
                    x2={node.x}
                    y2={chart.baselineY}
                    stroke="#111114"
                    strokeOpacity="0.07"
                    strokeWidth="1"
                    className="js-graph-week-guide"
                  />
                ))}

                {/* Soft area wash & narrowing parchment confidence envelope */}
                <g clipPath="url(#tdeeRevealClip)">
                  <path d={chart.trendAreaPath} fill="url(#tdeeWarmWash)" />
                  <path d={chart.confidenceBandPath} fill="#EAE0CF" fillOpacity="0.72" />
                </g>

                {/* Architectural baseline & 2,510 kcal maintenance reference */}
                <line x1="0" y1={chart.baselineY} x2={chart.width} y2={chart.baselineY} stroke="#111114" strokeWidth="1.25" className="js-graph-baseline" />
                <line
                  x1="0"
                  y1={chart.refY}
                  x2={chart.width}
                  y2={chart.refY}
                  stroke="#111114"
                  strokeOpacity="0.15"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                  className="js-graph-refline"
                />

                {/* Soft organic daily observations curve + discrete log dots */}
                <path
                  ref={noisePathRef}
                  d={chart.dailyNoisePath}
                  fill="none"
                  stroke="#111114"
                  strokeOpacity="0.34"
                  strokeWidth={chart.noiseStrokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {chart.observations.map((pt, i) => (
                  <circle
                    key={`obs-${i}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={chart.obsRadius}
                    fill="#111114"
                    fillOpacity="0.32"
                    className="js-graph-obs-dot pointer-events-none"
                  />
                ))}

                {/* Bold Amber smoothed maintenance convergence curve */}
                <path
                  ref={trendPathRef}
                  d={chart.smoothTrendPath}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth={chart.trendStrokeWidth}
                  strokeLinecap="round"
                />

                {/* Callout 1: Daily refeed / water fluctuation crest at Wk 3 */}
                <g className="pointer-events-none">
                  <circle cx={chart.crestPt.x} cy={chart.crestPt.y} r="4" fill="#111114" className="js-callout-1-dot" />
                  <polyline
                    points={chart.callout1.points}
                    fill="none"
                    stroke="#111114"
                    strokeWidth="1.35"
                    className="js-callout-1-line"
                  />
                  <text
                    x={chart.callout1.textX}
                    y={chart.callout1.labelY}
                    textAnchor="end"
                    className="js-callout-1-text font-serif italic fill-[#111114]/82"
                    style={{ fontSize: chart.calloutLabelSize }}
                  >
                    Daily swings
                  </text>
                  <text
                    x={chart.callout1.textX}
                    y={chart.callout1.valueY}
                    textAnchor="end"
                    className="js-callout-1-text font-display fill-[#111114]"
                    style={{ fontSize: chart.calloutValueSize }}
                  >
                    &plusmn;350 kcal
                  </text>
                </g>

                {/* Callout 2: Converged maintenance at Wk 6 */}
                <g
                  className="pointer-events-none transition-opacity duration-200"
                  style={{ opacity: activeIdx === chart.nodes.length - 1 ? 1 : 0.42 }}
                >
                  <circle cx={chart.nodes[chart.nodes.length - 1].x} cy={chart.refY} r="4" fill="#111114" className="js-callout-2-dot" />
                  <polyline
                    points={chart.callout2.points}
                    fill="none"
                    stroke="#111114"
                    strokeWidth="1.35"
                    className="js-callout-2-line"
                  />
                  <text
                    x={chart.callout2.textX}
                    y={chart.callout2.labelY}
                    textAnchor="end"
                    className="js-callout-2-text font-serif italic fill-[#B45309]"
                    style={{ fontSize: chart.calloutLabelSize }}
                  >
                    True maintenance
                  </text>
                  <text
                    x={chart.callout2.textX}
                    y={chart.callout2.valueY}
                    textAnchor="end"
                    className="js-callout-2-text font-display fill-[#111114]"
                    style={{ fontSize: chart.calloutValueSize }}
                  >
                    2,510 kcal
                  </text>
                </g>

                {/* Interactive weekly anchor nodes & X-axis labels */}
                {chart.nodes.map((node, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <g
                      key={node.week}
                      className="cursor-pointer"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => setActiveIdx(idx)}
                    >
                      <rect
                        x={node.x - chart.hitWidth / 2}
                        y="24"
                        width={chart.hitWidth}
                        height={chart.hitHeight}
                        fill="transparent"
                      />

                      {isActive && (
                        <g className="js-graph-active-overlay pointer-events-none">
                          <line
                            x1={node.x}
                            y1={node.y}
                            x2={node.x}
                            y2={chart.baselineY}
                            stroke="#D97706"
                            strokeOpacity="0.45"
                            strokeDasharray="3 4"
                            strokeWidth="1.35"
                          />
                          <circle
                            ref={activeHaloRef}
                            cx={node.x}
                            cy={node.y}
                            r="12"
                            fill="#F59E0B"
                            fillOpacity="0.24"
                          />
                        </g>
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? 5.2 : 3.8}
                        fill={isActive ? '#D97706' : '#F5EDDF'}
                        stroke="#111114"
                        strokeWidth="1.7"
                        className="js-graph-week-node pointer-events-none"
                      />
                      <text
                        x={node.x}
                        y={chart.labelY}
                        textAnchor="middle"
                        className={`js-graph-week-label font-serif italic pointer-events-none ${
                          isActive ? 'fill-[#B45309] font-semibold' : 'fill-[#111114]/65'
                        }`}
                        style={{ fontSize: chart.weekLabelSize }}
                      >
                        {node.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Touch-friendly mobile week selector pills */}
              <div className="hidden max-[640px]:grid grid-cols-6 gap-1.5 mt-4" role="group" aria-label="Select week">
                {chart.nodes.map((node, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={`pill-${node.week}`}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`py-1.5 rounded-[4px] font-serif italic text-[12px] border transition-colors ${
                        isActive
                          ? 'bg-[#D97706] text-[#F5EDDF] border-[#D97706]'
                          : 'bg-transparent text-[#111114]/75 border-[#111114]/20'
                      }`}
                    >
                      {node.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
