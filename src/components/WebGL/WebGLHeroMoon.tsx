import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../motion/tokens';

const VS_SOURCE = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FS_SOURCE = `
  precision mediump float;
  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_time;
  uniform float u_buildProgress;
  uniform float u_hover;
  uniform float u_pulse;

  float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 st = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    vec2 mouse = (u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    float distMouse = length(st - mouse);
    float rippleWave = sin(distMouse * 28.0 - u_pulse * 12.0) * exp(-distMouse * 4.5) * max(0.0, 1.0 - u_pulse) * 0.022;
    float repelStrength = 0.032 + 0.036 * u_hover;
    vec2 displacedSt = st + normalize(st - mouse + 0.001) * (exp(-distMouse * 3.8) * repelStrength + rippleWave);

    float r = length(displacedSt);
    float radius = 0.44;

    float breathe = sin(u_time * 3.2) * 0.025;

    if (r > radius) {
      float glow = exp(-(r - radius) * 20.0) * (0.07 + 0.08 * u_hover);
      vec3 glowCol = vec3(0.96, 0.62, 0.04);
      float alpha = clamp(glow * clamp(u_buildProgress * 2.0, 0.0, 1.0), 0.0, 1.0);
      gl_FragColor = vec4(glowCol * alpha, alpha);
      return;
    }

    float z = sqrt(max(0.0, radius * radius - r * r));
    vec3 N = normalize(vec3(displacedSt.x, displacedSt.y, z));

    // Dynamic spotlight mixes subtle idle drift with active cursor tracking
    float idleX = sin(u_time * 0.65) * 0.18;
    float idleY = cos(u_time * 0.5) * 0.14 + 0.22;
    float lightX = mix(idleX - 0.25, mouse.x * 1.9, 0.35 + 0.65 * u_hover);
    float lightY = mix(idleY, mouse.y * 1.9 + 0.2, 0.35 + 0.65 * u_hover);
    vec3 L = normalize(vec3(lightX, lightY, 0.78));
    float diff = max(0.0, dot(N, L));

    vec2 screenGrid = gl_FragCoord.xy / 9.5;
    vec2 cell = fract(screenGrid) - 0.5;
    float cellDist = length(cell);

    float normDist = r / radius;
    float radialGrowth = clamp((u_buildProgress * 1.25 - normDist * 0.95) * 3.5, 0.0, 1.0);

    // Subtle baseline dots across full sphere + prominent illuminated dots + interactive cursor swell
    float nearBoost = exp(-distMouse * 4.2) * (0.14 + 0.16 * u_hover);
    float baseShape = 0.12 + 0.38 * diff;
    float dotRadius = clamp((baseShape + nearBoost) * radialGrowth * (1.0 + breathe * 0.9), 0.0, 0.45);
    float dotVal = smoothstep(dotRadius + 0.06, dotRadius - 0.06, cellDist);

    // Airy editorial print palette: transparent between dots (#F5EDDF shows cleanly), warm espresso -> caramel -> saffron dots
    vec3 shadowEspresso = vec3(0.16, 0.12, 0.10);
    vec3 midCaramel = vec3(0.71, 0.33, 0.04);
    vec3 brightAmber = vec3(0.96, 0.62, 0.04);
    vec3 dotColor = mix(shadowEspresso, midCaramel, smoothstep(0.12, 0.52, diff));
    dotColor = mix(dotColor, brightAmber, smoothstep(0.55, 0.95, diff));

    float edgeAA = smoothstep(radius, radius - 0.008, r);
    float dotAlpha = dotVal * (0.42 + 0.50 * diff + 0.15 * u_hover) * radialGrowth * edgeAA;
    dotAlpha = clamp(dotAlpha, 0.0, 0.92);

    float grain = (rand(gl_FragCoord.xy + u_time * 0.05) - 0.5) * 0.02;
    vec3 finalColor = clamp(dotColor + grain, 0.0, 1.0);

    gl_FragColor = vec4(finalColor * dotAlpha, dotAlpha);
  }
`;

export const WebGLHeroMoon: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const mouseRef = useRef({ x: 300, y: 300 });

  useEffect(() => {
    if (prefersReducedMotion()) {
      setWebglSupported(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });

    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const compileShader = (src: string, type: number) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(VS_SOURCE, gl.VERTEX_SHADER);
    const fs = compileShader(FS_SOURCE, gl.FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglSupported(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglSupported(false);
      return;
    }

    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0
      ]),
      gl.STATIC_DRAW
    );

    const posAttr = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uBuild = gl.getUniformLocation(program, 'u_buildProgress');
    const uHover = gl.getUniformLocation(program, 'u_hover');
    const uPulse = gl.getUniformLocation(program, 'u_pulse');

    let animId: number;
    let isVisible = true;
    const startTime = performance.now();
    const smoothMouse = { x: 300, y: 300 };
    let targetHover = 0;
    let smoothHover = 0;
    let pulseStart = -10;

    const isCoarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2);

    const handleResize = () => {
      if (!canvas) return;
      const width = canvas.clientWidth * dpr;
      const height = canvas.clientHeight * dpr;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    handleResize();
    smoothMouse.x = canvas.width * 0.5;
    smoothMouse.y = canvas.height * 0.5;
    mouseRef.current = { x: smoothMouse.x, y: smoothMouse.y };
    window.addEventListener('resize', handleResize);

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) * dpr;
      const y = (rect.bottom - clientY) * dpr;
      mouseRef.current = { x, y };
      targetHover = 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      pulseStart = (performance.now() - startTime) * 0.001;
    };

    const handleMouseLeave = () => {
      targetHover = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const wasVisible = isVisible;
          isVisible = entry.isIntersecting;
          if (!wasVisible && isVisible) {
            animId = requestAnimationFrame(render);
          }
        });
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    const render = (time: number) => {
      if (!isVisible) return;

      smoothMouse.x += (mouseRef.current.x - smoothMouse.x) * 0.1;
      smoothMouse.y += (mouseRef.current.y - smoothMouse.y) * 0.1;
      smoothHover += (targetHover - smoothHover) * 0.08;

      const elapsed = (time - startTime) * 0.001;
      const progress = Math.min(1.0, elapsed / 1.4);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const pulseAge = Math.min(1.0, Math.max(0.0, elapsed - pulseStart));

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, smoothMouse.x, smoothMouse.y);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uBuild, easeOut);
      gl.uniform1f(uHover, smoothHover);
      gl.uniform1f(uPulse, pulseAge);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(positionBuffer);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[400px] flex items-center justify-center overflow-hidden select-none"
      aria-label="Interactive Halftone Moon"
    >
      {webglSupported ? (
        <canvas
          ref={canvasRef}
          className="w-full h-full max-w-[540px] max-h-[540px] aspect-square block pointer-events-auto rounded-full touch-pan-y cursor-pointer"
        />
      ) : (
        <div
          className="w-full max-w-[480px] aspect-square rounded-full shadow-[0_0_60px_rgba(245,158,11,0.22)] flex items-center justify-center border-2 border-dashed border-[#111114]/20"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(245, 158, 11, 0.35) 0%, rgba(245, 158, 11, 0.12) 55%, transparent 100%)'
          }}
        >
          <span className="font-sans text-[11px] font-bold tracking-[0.12em] uppercase text-[#111114] bg-[#F5EDDF]/90 py-1.5 px-3.5 rounded-[16px]">
            ILLUSTRATION
          </span>
        </div>
      )}
    </div>
  );
};
