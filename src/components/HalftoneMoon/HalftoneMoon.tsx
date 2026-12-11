import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../motion/tokens';

interface HalftoneMoonProps {
  className?: string;
  size?: number;
  rotateOnScroll?: boolean;
  palette?: 'dark' | 'warm';
}

interface LatCol {
  sinC: number;
  cosC: number;
}

interface LatRow {
  y: number;
  cosLat: number;
  cols: LatCol[];
}

function buildSphereGrid(rows: number, cols: number): LatRow[] {
  return Array.from({ length: rows }, (_, r) => {
    const lat = ((r + 0.5) / rows - 0.5) * Math.PI;
    const y = Math.sin(lat);
    const cosLat = Math.cos(lat);
    const colsAtLat = Math.max(4, Math.round(cols * cosLat));
    const lonStep = (2 * Math.PI) / colsAtLat;
    const rowCols: LatCol[] = Array.from({ length: colsAtLat }, (_, c) => {
      const a = c * lonStep;
      return { sinC: Math.sin(a), cosC: Math.cos(a) };
    });
    return { y, cosLat, cols: rowCols };
  });
}

function gridToVertexArray(grid: LatRow[]): Float32Array {
  let count = 0;
  for (let r = 0; r < grid.length; r++) count += grid[r].cols.length;
  const data = new Float32Array(count * 3);
  let i = 0;
  for (let r = 0; r < grid.length; r++) {
    const { y, cosLat, cols } = grid[r];
    for (let c = 0; c < cols.length; c++) {
      data[i++] = cosLat * cols[c].sinC;
      data[i++] = y;
      data[i++] = cosLat * cols[c].cosC;
    }
  }
  return data;
}

const DESKTOP_GRID = buildSphereGrid(30, 30);
const MOBILE_GRID = buildSphereGrid(24, 24);
const DESKTOP_VERTS = gridToVertexArray(DESKTOP_GRID);
const MOBILE_VERTS = gridToVertexArray(MOBILE_GRID);

type Rgb = readonly [number, number, number];

const PALETTE_HEX = {
  warm: ['#F59E0B', '#B45309', '#111114'],
  dark: ['#FBF1DC', '#FF8A1F', '#EBB945']
} as const;

const PALETTE_RGB: Record<'warm' | 'dark', readonly [Rgb, Rgb, Rgb]> = {
  warm: [
    [245 / 255, 158 / 255, 11 / 255],
    [180 / 255, 83 / 255, 9 / 255],
    [17 / 255, 17 / 255, 20 / 255]
  ],
  dark: [
    [251 / 255, 241 / 255, 220 / 255],
    [255 / 255, 138 / 255, 31 / 255],
    [235 / 255, 185 / 255, 69 / 255]
  ]
};

const VS_SOURCE = `
  attribute vec3 a_pos;
  uniform vec2 u_rot;
  uniform vec3 u_light;
  uniform float u_dotScale;
  uniform float u_easeOut;
  uniform vec3 u_colHigh;
  uniform vec3 u_colMid;
  uniform vec3 u_colLow;

  varying float v_radius;
  varying float v_pointSize;
  varying vec3 v_color;

  void main() {
    float x = a_pos.x * u_rot.y + a_pos.z * u_rot.x;
    float z = a_pos.z * u_rot.y - a_pos.x * u_rot.x;
    float y = a_pos.y;

    if (z <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
      gl_PointSize = 0.0;
      v_radius = 0.0;
      v_pointSize = 0.0;
      v_color = vec3(0.0);
      return;
    }

    float intensity = max(0.0, dot(vec3(x, y, z), u_light));
    float r = max(0.8 * u_dotScale, intensity * 6.8 * u_dotScale * (0.8 + 0.2 * z));

    if (u_easeOut < 0.999) {
      float distToLight = distance(vec3(x, y, z), u_light);
      float radialGrowth = clamp((u_easeOut * 2.4 - distToLight) * 2.2, 0.0, 1.0);
      r *= radialGrowth;
    }

    if (r <= 0.25) {
      gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
      gl_PointSize = 0.0;
      v_radius = 0.0;
      v_pointSize = 0.0;
      v_color = vec3(0.0);
      return;
    }

    float ptSize = ceil(r * 2.0 + 2.0);
    gl_Position = vec4(x * 0.84, y * 0.84, 0.0, 1.0);
    gl_PointSize = ptSize;
    v_radius = r;
    v_pointSize = ptSize;
    v_color = intensity > 0.58 ? u_colHigh : (intensity > 0.28 ? u_colMid : u_colLow);
  }
`;

const FS_SOURCE = `
  precision mediump float;
  varying float v_radius;
  varying float v_pointSize;
  varying vec3 v_color;

  void main() {
    if (v_radius <= 0.0) discard;
    float d = length(gl_PointCoord - 0.5) * v_pointSize;
    float alpha = smoothstep(v_radius + 0.65, v_radius - 0.65, d);
    if (alpha <= 0.01) discard;
    gl_FragColor = vec4(v_color * alpha, alpha);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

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

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
      premultipliedAlpha: true
    });
    const ctx = gl ? null : canvas.getContext('2d');
    if (!gl && !ctx) return;

    const reducedMotion = prefersReducedMotion();
    const isCoarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const isMobileViewport = () => isCoarsePointer || window.innerWidth <= 900;

    let mobileMode = isMobileViewport();
    let dpr = Math.min(window.devicePixelRatio || 1, mobileMode ? 1.5 : 1.5);
    const measurePxSize = () => {
      const renderedWidth = containerRef.current?.clientWidth || size;
      return Math.max(180, Math.round(Math.min(size, renderedWidth) * dpr));
    };

    let pxSize = measurePxSize();
    canvas.width = pxSize;
    canvas.height = pxSize;

    // WebGL program setup when available
    let glProgram: WebGLProgram | null = null;
    let glBuffer: WebGLBuffer | null = null;
    let glVertCount = 0;
    let uRot: WebGLUniformLocation | null = null;
    let uLight: WebGLUniformLocation | null = null;
    let uDotScale: WebGLUniformLocation | null = null;
    let uEaseOut: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SOURCE);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SOURCE);
      if (vs && fs) {
        glProgram = gl.createProgram();
        if (glProgram) {
          gl.attachShader(glProgram, vs);
          gl.attachShader(glProgram, fs);
          gl.linkProgram(glProgram);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
          if (gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
            gl.useProgram(glProgram);
            glBuffer = gl.createBuffer();
            const verts = mobileMode ? MOBILE_VERTS : DESKTOP_VERTS;
            glVertCount = verts.length / 3;
            gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

            const aPos = gl.getAttribLocation(glProgram, 'a_pos');
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

            uRot = gl.getUniformLocation(glProgram, 'u_rot');
            uLight = gl.getUniformLocation(glProgram, 'u_light');
            uDotScale = gl.getUniformLocation(glProgram, 'u_dotScale');
            uEaseOut = gl.getUniformLocation(glProgram, 'u_easeOut');

            const [cH, cM, cL] = PALETTE_RGB[palette];
            gl.uniform3f(gl.getUniformLocation(glProgram, 'u_colHigh'), cH[0], cH[1], cH[2]);
            gl.uniform3f(gl.getUniformLocation(glProgram, 'u_colMid'), cM[0], cM[1], cM[2]);
            gl.uniform3f(gl.getUniformLocation(glProgram, 'u_colLow'), cL[0], cL[1], cL[2]);

            gl.viewport(0, 0, pxSize, pxSize);
            gl.clearColor(0, 0, 0, 0);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          } else {
            gl.deleteProgram(glProgram);
            glProgram = null;
          }
        }
      }
    }

    const colors = PALETTE_HEX[palette];
    let animId: number | null = null;
    let isVisible = false;
    let revealStartTime: number | null = null;

    const targetLight = { x: -0.55, y: -0.35, z: 0.75 };
    const currentLight = { x: -0.55, y: -0.35, z: 0.75 };

    let targetScrollRotation = rotateOnScroll ? window.scrollY * 0.0015 : 0;
    let currentScrollRotation = targetScrollRotation;
    let pointerDirty = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const handleScroll = () => {
      if (isVisible && !reducedMotion && rotateOnScroll) {
        targetScrollRotation = window.scrollY * 0.0015;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isVisible || e.pointerType === 'touch' || reducedMotion) return;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      pointerDirty = true;
    };

    const syncCanvasSize = () => {
      const prevMobile = mobileMode;
      mobileMode = isMobileViewport();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextPxSize = measurePxSize();
      if (Math.abs(nextPxSize - pxSize) >= 24 || prevMobile !== mobileMode) {
        pxSize = nextPxSize;
        canvas.width = pxSize;
        canvas.height = pxSize;
        if (gl && glProgram) {
          gl.viewport(0, 0, pxSize, pxSize);
          if (prevMobile !== mobileMode && glBuffer) {
            const verts = mobileMode ? MOBILE_VERTS : DESKTOP_VERTS;
            glVertCount = verts.length / 3;
            gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(syncCanvasSize)
        : null;
    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    const render = (time: number) => {
      if (!isVisible) {
        animId = null;
        return;
      }

      if (revealStartTime === null) {
        revealStartTime = time;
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

      currentLight.x += (targetLight.x - currentLight.x) * 0.08;
      currentLight.y += (targetLight.y - currentLight.y) * 0.08;
      currentLight.z += (targetLight.z - currentLight.z) * 0.08;
      const lLen = Math.hypot(currentLight.x, currentLight.y, currentLight.z) || 1;
      const lx = currentLight.x / lLen;
      const ly = currentLight.y / lLen;
      const lz = currentLight.z / lLen;

      currentScrollRotation += (targetScrollRotation - currentScrollRotation) * (mobileMode ? 0.18 : 0.28);

      const elapsed = (time - revealStartTime) * 0.001;
      const buildProgress = reducedMotion ? 1.0 : Math.min(1.0, elapsed / 1.0);
      const easeOut = 1 - Math.pow(1 - buildProgress, 3);
      const totalAngle = (reducedMotion ? 0 : elapsed * 0.14) + currentScrollRotation;
      const sinA = Math.sin(totalAngle);
      const cosA = Math.cos(totalAngle);
      const dotScale = (pxSize / 520) * (mobileMode ? 1.18 : 1);

      if (gl && glProgram) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uRot, sinA, cosA);
        gl.uniform3f(uLight, lx, ly, lz);
        gl.uniform1f(uDotScale, dotScale);
        gl.uniform1f(uEaseOut, easeOut);
        gl.drawArrays(gl.POINTS, 0, glVertCount);
      } else if (ctx) {
        ctx.clearRect(0, 0, pxSize, pxSize);
        const grid = mobileMode ? MOBILE_GRID : DESKTOP_GRID;
        const radius = pxSize * 0.42;
        const center = pxSize * 0.5;
        const isGrowing = buildProgress < 1.0;

        const pHigh = new Path2D();
        const pMid = new Path2D();
        const pLow = new Path2D();

        for (let r = 0; r < grid.length; r++) {
          const { y, cosLat, cols } = grid[r];
          const screenY = center - y * radius;

          for (let c = 0; c < cols.length; c++) {
            const { sinC, cosC } = cols[c];
            const x = cosLat * (sinC * cosA + cosC * sinA);
            const z = cosLat * (cosC * cosA - sinC * sinA);
            if (z <= 0) continue;

            const dot = x * lx + y * ly + z * lz;
            const intensity = dot > 0 ? dot : 0;

            let dotRadius = Math.max(0.8 * dotScale, intensity * 6.8 * dotScale * (0.8 + 0.2 * z));
            if (isGrowing) {
              const distToLight = Math.hypot(x - lx, y - ly, z - lz);
              const radialGrowth = Math.max(0, Math.min(1, (easeOut * 2.4 - distToLight) * 2.2));
              dotRadius *= radialGrowth;
            }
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
      }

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
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      if (gl) {
        if (glBuffer) gl.deleteBuffer(glBuffer);
        if (glProgram) gl.deleteProgram(glProgram);
      }
    };
  }, [size, rotateOnScroll, palette]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-[480px] aspect-square mx-auto flex items-center justify-center [contain:layout_paint] ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block rounded-full [transform:translateZ(0)] will-change-transform" />
    </div>
  );
};
