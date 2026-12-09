import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../motion/tokens';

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
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const trendPathRef = useRef<SVGPathElement>(null);
  const [activeIdx, setActiveIdx] = useState<number>(WEEK_NODES.length - 1);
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

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 86%',
          once: true
        }
      });

      const titleWords = titleRef.current?.querySelectorAll('.js-tdee-word');
      if (titleWords && titleWords.length > 0) {
        tl.fromTo(
          titleWords,
          { rotateX: 28, y: 34, opacity: 0, transformOrigin: '50% 100%' },
          {
            rotateX: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power4.out'
          },
          0
        );
      }

      if (leadRef.current) {
        tl.fromTo(
          leadRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          0.16
        );
      }

      if (chartRef.current) {
        tl.fromTo(
          chartRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
          0.2
        );
      }

      if (trendPathRef.current) {
        const trendEl = trendPathRef.current;
        const len = trendEl.getTotalLength();
        gsap.set(trendEl, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          trendEl,
          {
            strokeDashoffset: 0,
            duration: 1.15,
            ease: 'power2.out',
            onComplete: () => {
              gsap.set(trendEl, { clearProps: 'strokeDasharray,strokeDashoffset' });
            }
          },
          0.32
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const currentNode = chart.nodes[activeIdx] ?? chart.nodes[chart.nodes.length - 1];

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-svh bg-[#F5EDDF] text-[#111114] overflow-hidden box-border flex items-center py-[clamp(48px,5vw,84px)] px-10 max-[960px]:pt-[84px] max-[960px]:pb-14 max-[960px]:px-6 max-[600px]:px-5"
      aria-label="Adaptive TDEE Poster"
    >
      {/* 12-Column Editorial Grid System matching HeroScene */}
      <div className="relative z-[2] isolate w-full max-w-[1360px] mx-auto grid grid-cols-12 max-[960px]:grid-cols-1 gap-x-8 gap-y-8 max-[960px]:gap-y-7 items-end">
        {/* Top-Left Columns (1–7): Display Headline */}
        <div className="col-span-7 max-[960px]:col-span-1" data-motion="giant-type">
          <div className="[perspective:900px]">
            <h2
              ref={titleRef}
              aria-label="Adaptive TDEE"
              className="font-display text-[clamp(3.6rem,6.4vw,6.1rem)] max-[900px]:text-[clamp(2.7rem,11.5vw,4.3rem)] uppercase leading-[0.9] tracking-[-0.02em] text-[#111114] m-0"
            >
              <span className="js-tdee-word inline-block">Adaptive</span>{' '}
              <span className="js-tdee-word inline-block text-[#D97706]">TDEE</span>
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
                <span className="font-display text-[clamp(2.6rem,3.8vw,3.5rem)] leading-none tracking-[-0.02em] text-[#111114]">
                  {currentNode.tdee.toLocaleString('en-US')}
                </span>
                <span className="font-serif italic text-[clamp(1.05rem,1.3vw,1.25rem)] text-[#111114]/78">
                  kcal maintenance
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-4 font-serif italic text-[14.5px] text-[#111114]/70">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#111114]/45" aria-hidden="true" />
                    Daily logs
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#B45309]">
                    <span className="w-4 h-[2.5px] rounded-full bg-[#D97706]" aria-hidden="true" />
                    Maintenance trend
                  </span>
                </div>
                <span className="font-serif italic text-[17px] text-[#B45309] shrink-0">
                  {currentNode.week} &middot; {currentNode.note}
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
                  />
                ))}

                {/* Soft area wash & narrowing parchment confidence envelope */}
                <path d={chart.trendAreaPath} fill="url(#tdeeWarmWash)" />
                <path d={chart.confidenceBandPath} fill="#EAE0CF" fillOpacity="0.72" />

                {/* Architectural baseline & 2,510 kcal maintenance reference */}
                <line x1="0" y1={chart.baselineY} x2={chart.width} y2={chart.baselineY} stroke="#111114" strokeWidth="1.25" />
                <line
                  x1="0"
                  y1={chart.refY}
                  x2={chart.width}
                  y2={chart.refY}
                  stroke="#111114"
                  strokeOpacity="0.15"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />

                {/* Soft organic daily observations curve + discrete log dots */}
                <path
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
                    className="pointer-events-none"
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
                  <circle cx={chart.crestPt.x} cy={chart.crestPt.y} r="4" fill="#111114" />
                  <polyline
                    points={chart.callout1.points}
                    fill="none"
                    stroke="#111114"
                    strokeWidth="1.35"
                  />
                  <text
                    x={chart.callout1.textX}
                    y={chart.callout1.labelY}
                    textAnchor="end"
                    className="font-serif italic fill-[#111114]/82"
                    style={{ fontSize: chart.calloutLabelSize }}
                  >
                    Daily swings
                  </text>
                  <text
                    x={chart.callout1.textX}
                    y={chart.callout1.valueY}
                    textAnchor="end"
                    className="font-display fill-[#111114]"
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
                  <circle cx={chart.nodes[chart.nodes.length - 1].x} cy={chart.refY} r="4" fill="#111114" />
                  <polyline
                    points={chart.callout2.points}
                    fill="none"
                    stroke="#111114"
                    strokeWidth="1.35"
                  />
                  <text
                    x={chart.callout2.textX}
                    y={chart.callout2.labelY}
                    textAnchor="end"
                    className="font-serif italic fill-[#B45309]"
                    style={{ fontSize: chart.calloutLabelSize }}
                  >
                    True maintenance
                  </text>
                  <text
                    x={chart.callout2.textX}
                    y={chart.callout2.valueY}
                    textAnchor="end"
                    className="font-display fill-[#111114]"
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
                        <>
                          <line
                            x1={node.x}
                            y1={node.y}
                            x2={node.x}
                            y2={chart.baselineY}
                            stroke="#D97706"
                            strokeOpacity="0.45"
                            strokeDasharray="3 4"
                            strokeWidth="1.35"
                            className="pointer-events-none"
                          />
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r="12"
                            fill="#F59E0B"
                            fillOpacity="0.24"
                            className="pointer-events-none"
                          />
                        </>
                      )}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isActive ? 5.2 : 3.8}
                        fill={isActive ? '#D97706' : '#F5EDDF'}
                        stroke="#111114"
                        strokeWidth="1.7"
                        className="pointer-events-none"
                      />
                      <text
                        x={node.x}
                        y={chart.labelY}
                        textAnchor="middle"
                        className={`font-serif italic pointer-events-none ${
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
