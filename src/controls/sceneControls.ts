import { useEffect, type RefObject } from 'react';
import { useExperience, viewMotion } from '../core/experienceStore';

export function wheelPixels(event: WheelEvent) {
  if (event.deltaMode === 1) return event.deltaY * 16;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

export function useSceneControls(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const surface = ref.current;
    if (!surface) return;
    const touches = new Map<number, { x: number; y: number }>();
    let rightPointer: number | null = null;
    let pinchDistance = 0;
    let reverse = 0;
    let lastWheel = 0;

    function applyZoom(amount: number) {
      const state = useExperience.getState();
      if (state.destination) return;
      if (state.scene === 'galaxy') {
        state.setZoom(state.zoom + amount);
      } else {
        reverse = amount < 0 ? reverse - amount : Math.max(0, reverse - amount);
        if (reverse >= .20) {
          reverse = 0;
          state.navigate('galaxy');
        }
      }
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 450) reverse = 0;
      lastWheel = now;
      applyZoom(Math.max(-.48, Math.min(.48, wheelPixels(event) * .0016)));
    }

    function rotate(dx: number, dy: number) {
      viewMotion.azimuth += dx * .005;
      viewMotion.inclination = Math.max(-.31, Math.min(.43, viewMotion.inclination + dy * .003));
      viewMotion.momentum = useExperience.getState().reduced ? 0 : Math.max(-1.5, Math.min(1.5, dx * .045));
    }

    function start(event: PointerEvent) {
      const isTouch = event.pointerType !== 'mouse';
      if (!isTouch && (event.button !== 2 || useExperience.getState().scene !== 'galaxy')) return;
      if (isTouch) touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      else rightPointer = event.pointerId;
      if (touches.size === 1) reverse = 0;
      pinchDistance = 0;
      surface?.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent) {
      const state = useExperience.getState();
      if (state.destination) return;
      if (event.pointerId === rightPointer) {
        if (state.scene === 'galaxy') rotate(event.movementX, event.movementY);
        return;
      }
      const previous = touches.get(event.pointerId);
      if (!previous) return;
      const next = { x: event.clientX, y: event.clientY };
      touches.set(event.pointerId, next);
      if (touches.size >= 2) {
        const [a, b] = touches.values();
        if (!a || !b) return;
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDistance) applyZoom((distance - pinchDistance) * .0055);
        pinchDistance = distance;
      } else {
        const dx = next.x - previous.x;
        const dy = next.y - previous.y;
        if (Math.abs(dy) > Math.abs(dx) * .75) applyZoom(-dy * .0034);
        if (state.scene === 'galaxy') rotate(dx, 0);
      }
    }

    function end(event: PointerEvent) {
      if (event.pointerId === rightPointer) rightPointer = null;
      touches.delete(event.pointerId);
      pinchDistance = 0;
    }

    function contextMenu(event: MouseEvent) {
      if (useExperience.getState().scene === 'galaxy') event.preventDefault();
    }

    surface.addEventListener('wheel', wheel, { passive: false });
    surface.addEventListener('pointerdown', start);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerup', end);
    surface.addEventListener('pointercancel', end);
    surface.addEventListener('lostpointercapture', end);
    surface.addEventListener('contextmenu', contextMenu);
    return () => {
      surface.removeEventListener('wheel', wheel);
      surface.removeEventListener('pointerdown', start);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerup', end);
      surface.removeEventListener('pointercancel', end);
      surface.removeEventListener('lostpointercapture', end);
      surface.removeEventListener('contextmenu', contextMenu);
    };
  }, [ref]);
}
