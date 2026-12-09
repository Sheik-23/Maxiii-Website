import React, { useEffect, useState, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: -100, y: -100, targetX: -100, targetY: -100, dotX: -100, dotY: -100 });
  const modeRef = useRef<'default' | 'link' | 'view' | 'text'>('default');
  const visibleRef = useRef(false);
  const pressedRef = useRef(false);
  const prevStateRef = useRef({ mode: 'default', visible: false, pressed: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsFinePointer(media.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsFinePointer(e.matches);
    };

    media.addEventListener('change', handleMediaChange);
    return () => media.removeEventListener('change', handleMediaChange);
  }, []);

  useEffect(() => {
    if (!isFinePointer) return;

    let animId: number | null = null;

    const startLoop = () => {
      if (animId === null) {
        animId = requestAnimationFrame(updatePosition);
      }
    };

    const syncClasses = () => {
      const ring = ringRef.current;
      const dot = dotRef.current;
      if (!ring || !dot) return;

      const prev = prevStateRef.current;
      if (
        prev.mode === modeRef.current &&
        prev.visible === visibleRef.current &&
        prev.pressed === pressedRef.current
      ) {
        return;
      }

      prev.mode = modeRef.current;
      prev.visible = visibleRef.current;
      prev.pressed = pressedRef.current;

      const vis = visibleRef.current ? 'true' : 'false';
      const prs = pressedRef.current ? 'true' : 'false';
      ring.dataset.mode = modeRef.current;
      ring.dataset.visible = vis;
      ring.dataset.pressed = prs;
      dot.dataset.mode = modeRef.current;
      dot.dataset.visible = vis;
      dot.dataset.pressed = prs;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
      visibleRef.current = true;

      const rawTarget = e.target as Node | null;
      const target = rawTarget instanceof Element ? rawTarget : rawTarget?.parentElement ?? null;
      if (target) {
        const cursorAttrEl = target.closest('[data-cursor]') as HTMLElement | null;
        const cursorType = cursorAttrEl?.getAttribute('data-cursor');
        if (
          target.closest('textarea, input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"])')
        ) {
          modeRef.current = 'text';
        } else if (cursorType === 'view') {
          modeRef.current = 'view';
        } else if (
          cursorType === 'link' ||
          cursorType === 'pointer' ||
          target.closest('a, button, select, [role="button"], [role="radio"], [tabindex="0"]')
        ) {
          modeRef.current = 'link';
        } else {
          modeRef.current = 'default';
        }
      } else {
        modeRef.current = 'default';
      }

      syncClasses();
      startLoop();
    };

    const handleMouseDown = () => {
      pressedRef.current = true;
      syncClasses();
      startLoop();
    };

    const handleMouseUp = () => {
      pressedRef.current = false;
      syncClasses();
      startLoop();
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      syncClasses();
      startLoop();
    };

    const handleMouseEnter = () => {
      visibleRef.current = true;
      syncClasses();
      startLoop();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    const updatePosition = () => {
      const state = mouseRef.current;
      state.x += (state.targetX - state.x) * 0.2;
      state.y += (state.targetY - state.y) * 0.2;
      state.dotX += (state.targetX - state.dotX) * 0.55;
      state.dotY += (state.targetY - state.dotY) * 0.55;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${state.dotX}px, ${state.dotY}px, 0) translate(-50%, -50%)`;
      }

      const settled =
        Math.abs(state.targetX - state.x) < 0.05 &&
        Math.abs(state.targetY - state.y) < 0.05 &&
        Math.abs(state.targetX - state.dotX) < 0.05 &&
        Math.abs(state.targetY - state.dotY) < 0.05;

      if (settled) {
        animId = null;
      } else {
        animId = requestAnimationFrame(updatePosition);
      }
    };

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-6 h-6 border-[1.5px] border-[#111114]/70 shadow-[0_0_0_1px_rgba(251,241,220,0.65)] rounded-full pointer-events-none z-[999999] opacity-0 transition-[width,height,border-color,background-color,opacity,box-shadow] duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform data-[visible=true]:opacity-100 data-[mode=text]:!opacity-0 data-[mode=link]:w-11 data-[mode=link]:h-11 data-[mode=link]:border-saffron data-[mode=link]:bg-[rgba(255,138,31,0.14)] data-[mode=link]:shadow-none data-[mode=view]:w-14 data-[mode=view]:h-14 data-[mode=view]:border-[#D97706]/85 data-[mode=view]:bg-[rgba(217,119,6,0.08)] data-[mode=view]:shadow-[0_0_0_1px_rgba(251,241,220,0.6)] data-[pressed=true]:!w-[18px] data-[pressed=true]:!h-[18px]"
        data-mode="default"
        data-visible="false"
        data-pressed="false"
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-[5px] h-[5px] rounded-full bg-saffron shadow-[0_0_0_1px_rgba(17,17,20,0.35)] pointer-events-none z-[999999] opacity-0 transition-[width,height,opacity,background-color] duration-200 will-change-transform data-[visible=true]:opacity-100 data-[mode=text]:!opacity-0 data-[mode=link]:w-1.5 data-[mode=link]:h-1.5 data-[mode=view]:w-2 data-[mode=view]:h-2 data-[mode=view]:bg-[#D97706] data-[pressed=true]:!w-[10px] data-[pressed=true]:!h-[10px]"
        data-mode="default"
        data-visible="false"
        data-pressed="false"
        aria-hidden="true"
      />
    </>
  );
};
