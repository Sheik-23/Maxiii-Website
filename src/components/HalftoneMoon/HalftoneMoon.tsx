import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../motion/tokens';

interface HalftoneMoonProps {
  className?: string;
  size?: number;
  rotateOnScroll?: boolean;
  palette?: 'dark' | 'warm';
}

interface LatRow {
  y: number;
  cosLat: number;
  colsAtLat: number;
  lonStep: number;
}

const ROWS = 30;
const COLS = 30;

const LAT_ROWS: LatRow[] = Array.from({ length: ROWS }, (_, r) => {
  const lat = ((r + 0.5) / ROWS - 0.5) * Math.PI;
  const y = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const colsAtLat = Math.max(4, Math.round(COLS * cosLat));
  return { y, cosLat, colsAtLat, lonStep: (2 * Math.PI) / colsAtLat };
});

const PALETTE_COLORS = {
  warm: ['#F59E0B', '#B45309', '#111114'],
  dark: ['#FBF1DC', '#FF8A1F', '#EBB945']
} as const;

export const HalftoneMoon: React.FC<HalftoneMoonProps> = ({
  className = '',
  size = 480,
  rotateOnScroll = true,
  palette = 'dark'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pxSize = Math.round(size * dpr);
    canvas.width = pxSize;
    canvas.height = pxSize;

    let animId: number | null = null;
    let isVisible = false;
    const startTime = performance.now();

    const radius = pxSize * 0.42;
    const center = pxSize / 2;
    const colors = PALETTE_COLORS[palette];

    const targetLight = { x: -0.55, y: -0.35, z: 0.75 };
    const currentLight = { x: -0.55, y: -0.35, z: 0.75 };

    let scrollRotation = 0;
    let pointerDirty = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const handleScroll = () => {
      if (isVisible && !reducedMotion && rotateOnScroll) {
        scrollRotation = window.scrollY * 0.0015;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isVisible || e.pointerType === 'touch' || reducedMotion) return;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pointerDirty = true;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const render = (time: number) => {
      if (!isVisible) {
        animId = null;
        return;
      }

      if (pointerDirty && containerRef.current) {
        pointerDirty = false;
        const rect = containerRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = Math.max(-1, Math.min(1, (lastPointerX - cx) / (rect.width * 0.65 || 1)));
        const dy = Math.max(-1, Math.min(1, -(lastPointerY - cy) / (rect.height * 0.65 || 1)));
        const len = Math.hypot(dx, dy, 0.85);
        targetLight.x = dx / len;
        targetLight.y = dy / len;
        targetLight.z = 0.85 / len;
      }

      ctx.clearRect(0, 0, pxSize, pxSize);

      currentLight.x += (targetLight.x - currentLight.x) * 0.08;
      currentLight.y += (targetLight.y - currentLight.y) * 0.08;
      currentLight.z += (targetLight.z - currentLight.z) * 0.08;
      const lLen = Math.hypot(currentLight.x, currentLight.y, currentLight.z) || 1;
      const lx = currentLight.x / lLen;
      const ly = currentLight.y / lLen;
      const lz = currentLight.z / lLen;

      const elapsed = (time - startTime) * 0.001;
      const buildProgress = reducedMotion ? 1.0 : Math.min(1.0, elapsed / 1.1);
      const easeOut = 1 - Math.pow(1 - buildProgress, 3);
      const totalAngle = (reducedMotion ? 0 : elapsed * 0.14) + scrollRotation;

      // Batch all dots into 3 Path2D buckets instead of 1,200+ beginPath/fill calls per frame
      const pHigh = new Path2D();
      const pMid = new Path2D();
      const pLow = new Path2D();

      for (let r = 0; r < ROWS; r++) {
        const { y, cosLat, colsAtLat, lonStep } = LAT_ROWS[r];
        const screenY = center - y * radius;

        for (let c = 0; c < colsAtLat; c++) {
          const lon = c * lonStep + totalAngle;
          const x = cosLat * Math.sin(lon);
          const z = cosLat * Math.cos(lon);
          if (z <= 0) continue;

          const dot = x * lx + y * ly + z * lz;
          const intensity = dot > 0 ? dot : 0;
          const distToLight = Math.hypot(x - lx, y - ly, z - lz);
          const radialGrowth = Math.max(0, Math.min(1, (easeOut * 2.4 - distToLight) * 2.2));
          const baseRadius = Math.max(0.8 * dpr, intensity * 6.8 * dpr * (0.8 + 0.2 * z));
          const dotRadius = baseRadius * radialGrowth;
          if (dotRadius <= 0.25) continue;

          const screenX = center + x * radius;
          const bucket = intensity > 0.58 ? pHigh : intensity > 0.28 ? pMid : pLow;
          bucket.moveTo(screenX + dotRadius, screenY);
          bucket.arc(screenX, screenY, dotRadius, 0, Math.PI * 2);
        }
      }

      ctx.fillStyle = colors[0];
      ctx.fill(pHigh);
      ctx.fillStyle = colors[1];
      ctx.fill(pMid);
      ctx.fillStyle = colors[2];
      ctx.fill(pLow);

      if (!reducedMotion && isVisible) {
        animId = requestAnimationFrame(render);
      } else {
        animId = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const wasVisible = isVisible;
          isVisible = e.isIntersecting;
          if (!wasVisible && isVisible && animId === null) {
            animId = requestAnimationFrame(render);
          }
        });
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [size, rotateOnScroll, palette]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-[480px] aspect-square mx-auto flex items-center justify-center ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block rounded-full" />
    </div>
  );
};
