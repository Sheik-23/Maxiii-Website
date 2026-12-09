import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../motion/tokens';

interface MacroSegment {
  id: 'protein' | 'carbs' | 'fibre' | 'fat';
  label: string;
  grams: string;
  kcal: number;
  sublabel: string;
  detailText?: string;
  color: string;
  startDeg: number;
  endDeg: number;
  dotX: number;
  dotY: number;
  elbowX: number;
  elbowY: number;
  lineEndX: number;
  lineEndY: number;
  textX: number;
  textY: number;
  align: 'start' | 'end';
}

const CX = 340;
const CY = 230;
const R_OUTER = 212;
const R_ARC = 158;
const R_INNER = 114;
const STROKE_W = 80;

const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: +(CX + r * Math.cos(rad)).toFixed(2),
    y: +(CY + r * Math.sin(rad)).toFixed(2)
  };
};

const describeArc = (startDeg: number, endDeg: number, r: number) => {
  const start = polar(startDeg, r);
  const end = polar(endDeg, r);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
};

const SEGMENTS: MacroSegment[] = (() => {
  const pDot = polar(50, 197);
  const cDot = polar(154, 197);
  const fibDot = polar(242, 197);
  const fatDot = polar(310, 197);

  return [
    {
      id: 'protein',
      label: 'Protein',
      grams: '180 g',
      kcal: 720,
      sublabel: '29% of day',
      color: '#111114',
      startDeg: 2,
      endDeg: 103,
      dotX: pDot.x,
      dotY: pDot.y,
      elbowX: 540,
      elbowY: 68,
      lineEndX: 568,
      lineEndY: 68,
      textX: 576,
      textY: 64,
      align: 'start'
    },
    {
      id: 'carbs',
      label: 'Carbs',
      grams: '290 g',
      kcal: 1160,
      sublabel: '46% of day',
      color: '#E89B2D',
      startDeg: 106,
      endDeg: 218,
      dotX: cDot.x,
      dotY: cDot.y,
      elbowX: 462,
      elbowY: 446,
      lineEndX: 496,
      lineEndY: 446,
      textX: 504,
      textY: 442,
      align: 'start'
    },
    {
      id: 'fibre',
      label: 'Fibre',
      grams: '38 g',
      kcal: 76,
      sublabel: 'of 290 g carbs',
      detailText: 'Part of 290 g carbs',
      color: '#C86D14',
      startDeg: 221,
      endDeg: 264,
      dotX: fibDot.x,
      dotY: fibDot.y,
      elbowX: 126,
      elbowY: 366,
      lineEndX: 98,
      lineEndY: 366,
      textX: 90,
      textY: 362,
      align: 'end'
    },
    {
      id: 'fat',
      label: 'Fat',
      grams: '70 g',
      kcal: 630,
      sublabel: '25% of day',
      color: '#8F3F0E',
      startDeg: 267,
      endDeg: 359,
      dotX: fatDot.x,
      dotY: fatDot.y,
      elbowX: 140,
      elbowY: 68,
      lineEndX: 112,
      lineEndY: 68,
      textX: 104,
      textY: 64,
      align: 'end'
    }
  ];
})();

export const HeroCalorieRing: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGCircleElement>(null);
  const innerDiscRef = useRef<SVGCircleElement>(null);
  const centerKcalRef = useRef<SVGTextElement>(null);
  const [hoveredId, setHoveredId] = useState<MacroSegment['id'] | null>(null);
  const [pinnedId, setPinnedId] = useState<MacroSegment['id'] | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !wrapRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.2 });

      if (outerRingRef.current) {
        const outerEl = outerRingRef.current;
        const outerLen = outerEl.getTotalLength();
        gsap.set(outerEl, { strokeDasharray: outerLen, strokeDashoffset: outerLen });
        tl.to(
          outerEl,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: 'power3.out',
            onComplete: () => {
              gsap.set(outerEl, { clearProps: 'strokeDasharray,strokeDashoffset' });
            }
          },
          0
        );
      }

      if (innerDiscRef.current) {
        tl.fromTo(
          innerDiscRef.current,
          { scale: 0.85, opacity: 0, transformOrigin: '50% 50%' },
          { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out' },
          0.1
        );
      }

      const arcs = wrapRef.current?.querySelectorAll<SVGPathElement>('.js-macro-arc');
      arcs?.forEach((arc, idx) => {
        const len = arc.getTotalLength();
        gsap.set(arc, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          arc,
          {
            strokeDashoffset: 0,
            duration: 0.75,
            ease: 'power3.out',
            onComplete: () => {
              gsap.set(arc, { clearProps: 'strokeDasharray,strokeDashoffset' });
            }
          },
          0.14 + idx * 0.08
        );
      });

      const leaders = wrapRef.current?.querySelectorAll<SVGPolylineElement>('.js-macro-leader');
      leaders?.forEach((line, idx) => {
        const len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          line,
          {
            strokeDashoffset: 0,
            duration: 0.5,
            ease: 'power2.out',
            onComplete: () => {
              gsap.set(line, { clearProps: 'strokeDasharray,strokeDashoffset' });
            }
          },
          0.45 + idx * 0.06
        );
      });

      const labels = wrapRef.current?.querySelectorAll<SVGGElement>('.js-macro-label');
      if (labels && labels.length > 0) {
        tl.fromTo(
          labels,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power3.out' },
          0.55
        );
      }

      if (centerKcalRef.current) {
        const counter = { val: 0 };
        tl.to(
          counter,
          {
            val: 2510,
            duration: 1.0,
            ease: 'power2.out',
            onUpdate: () => {
              if (centerKcalRef.current) {
                centerKcalRef.current.textContent = Math.round(counter.val).toLocaleString('en-US');
              }
            },
            onComplete: () => {
              if (centerKcalRef.current) {
                centerKcalRef.current.textContent = '2,510';
              }
            }
          },
          0.2
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  const activeId = hoveredId ?? pinnedId;
  const activeSeg = SEGMENTS.find((s) => s.id === activeId) ?? null;

  return (
    <div
      ref={wrapRef}
      className="w-full max-w-[600px] mx-auto select-none isolate"
      onMouseLeave={() => {
        setHoveredId(null);
        setPinnedId(null);
      }}
    >
      <svg
        viewBox="22 10 636 478"
        className="w-full h-auto max-h-[56svh] max-[960px]:max-h-none block overflow-visible"
        role="img"
        aria-label="Daily calorie ring showing 2,510 kcal split across 180 g protein, 290 g carbs, 38 g fibre, and 70 g fat"
      >
        {/* Outer architectural border circle */}
        <circle
          ref={outerRingRef}
          cx={CX}
          cy={CY}
          r={R_OUTER}
          fill="none"
          stroke="#111114"
          strokeWidth="1.75"
          className="pointer-events-none"
        />

        {/* Warm inner dish */}
        <circle
          ref={innerDiscRef}
          cx={CX}
          cy={CY}
          r={R_INNER}
          fill="#EAE0CF"
          onClick={() => setPinnedId(null)}
        />

        {/* Macro arc slices */}
        <g>
          {SEGMENTS.map((seg) => {
            const isActive = activeId === seg.id;
            const isDimmed = activeId !== null && !isActive;
            return (
              <path
                key={seg.id}
                d={describeArc(seg.startDeg, seg.endDeg, R_ARC)}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? STROKE_W + 7 : STROKE_W}
                strokeLinecap="butt"
                className="js-macro-arc cursor-pointer transition-[opacity,stroke-width] duration-150 ease-out"
                style={{ opacity: isDimmed ? 0.38 : 1 }}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === seg.id ? null : prev))}
                onClick={() => {
                  if (pinnedId === seg.id) {
                    setPinnedId(null);
                    setHoveredId(null);
                  } else {
                    setPinnedId(seg.id);
                  }
                }}
              />
            );
          })}
        </g>

        {/* Center total / hovered macro readout */}
        <text
          x={CX}
          y={CY - 40}
          textAnchor="middle"
          className="font-serif italic fill-[#111114]/80 pointer-events-none"
          style={{ fontSize: '20px' }}
        >
          {activeSeg ? activeSeg.label : ''}
        </text>
        <text
          ref={centerKcalRef}
          x={CX}
          y={CY + 10}
          textAnchor="middle"
          className="font-display fill-[#111114] tracking-[-0.02em] pointer-events-none"
          style={{ fontSize: '68px', display: activeSeg ? 'none' : undefined }}
        >
          2,510
        </text>
        <text
          x={CX}
          y={CY + 24}
          textAnchor="middle"
          className="font-display fill-[#111114] tracking-[-0.02em] pointer-events-none"
          style={{ fontSize: '68px', display: activeSeg ? undefined : 'none' }}
        >
          {activeSeg?.grams ?? ''}
        </text>
        <text
          x={CX}
          y={activeSeg ? CY + 52 : CY + 40}
          textAnchor="middle"
          className="font-serif italic fill-[#111114]/75 pointer-events-none"
          style={{ fontSize: activeSeg ? '15px' : '18px' }}
        >
          {activeSeg ? (activeSeg.detailText ?? `${activeSeg.kcal.toLocaleString('en-US')} kcal · ${activeSeg.sublabel}`) : 'kcal'}
        </text>

        {/* External macro callouts with bent leader lines */}
        {SEGMENTS.map((seg) => {
          const isActive = activeId === seg.id;
          const isDimmed = activeId !== null && !isActive;
          const hitX = seg.align === 'start' ? seg.lineEndX - 4 : seg.textX - 92;
          return (
            <g
              key={`callout-${seg.id}`}
              className="cursor-pointer transition-opacity duration-150 ease-out"
              style={{ opacity: isDimmed ? 0.42 : 1 }}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === seg.id ? null : prev))}
              onClick={() => {
                if (pinnedId === seg.id) {
                  setPinnedId(null);
                  setHoveredId(null);
                } else {
                  setPinnedId(seg.id);
                }
              }}
            >
              <polyline
                points={`${seg.dotX},${seg.dotY} ${seg.elbowX},${seg.elbowY} ${seg.lineEndX},${seg.lineEndY}`}
                fill="none"
                stroke="transparent"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={seg.dotX} cy={seg.dotY} r="10" fill="transparent" />
              <rect
                x={hitX}
                y={seg.textY - 26}
                width="104"
                height="76"
                fill="transparent"
              />
              <circle cx={seg.dotX} cy={seg.dotY} r="4.5" fill="#111114" className="pointer-events-none" />
              <polyline
                points={`${seg.dotX},${seg.dotY} ${seg.elbowX},${seg.elbowY} ${seg.lineEndX},${seg.lineEndY}`}
                fill="none"
                stroke="#111114"
                strokeWidth="1.5"
                className="js-macro-leader pointer-events-none"
              />
              <g className="js-macro-label pointer-events-none">
                <text
                  x={seg.textX}
                  y={seg.textY}
                  textAnchor={seg.align}
                  className="font-serif italic fill-[#111114]/85"
                  style={{ fontSize: '23px' }}
                >
                  {seg.label}
                </text>
                <text
                  x={seg.textX}
                  y={seg.textY + 36}
                  textAnchor={seg.align}
                  className="font-display fill-[#111114] tracking-[0.01em]"
                  style={{ fontSize: '38px' }}
                >
                  {seg.grams}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
