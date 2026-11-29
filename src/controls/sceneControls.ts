import { useEffect, type RefObject } from 'react';
import { planets } from '../config/planets';
import { planetOrientation, useExperience, viewMotion, type SceneName } from '../core/experienceStore';

export function wheelPixels(event: WheelEvent) {
  if (event.deltaMode === 1) return event.deltaY * 16;
  if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
  return event.deltaY;
}

export function useSceneControls(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const surface = target;
    const touches = new Map<number, { x: number; y: number }>();
    let mouseDrag: { id: number; scene: SceneName; planet: number; x: number; y: number } | null = null;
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
      const galaxy = useExperience.getState().scene === 'galaxy';
      const limit = galaxy ? .24 : .48;
      applyZoom(Math.max(-limit, Math.min(limit, wheelPixels(event) * (galaxy ? .001 : .0016))));
    }

    function orbitGalaxy(dx: number, dy: number) {
      viewMotion.azimuth += dx * .0065;
      viewMotion.inclination = Math.max(-.39, Math.min(.61, viewMotion.inclination + dy * .005));
      viewMotion.momentum = useExperience.getState().reduced ? 0 : Math.max(-1.5, Math.min(1.5, dx * .045));
    }

    function start(event: PointerEvent) {
      if (event.pointerType === 'mouse') {
        const { scene, planet, destination, graphics } = useExperience.getState();
        if (destination || graphics !== 'ready' || event.button !== (scene === 'galaxy' ? 2 : 0)) return;
        event.preventDefault();
        mouseDrag = { id: event.pointerId, scene, planet, x: event.clientX, y: event.clientY };
        surface.dataset.dragging = 'true';
      } else {
        touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }
      if (touches.size === 1) reverse = 0;
      pinchDistance = 0;
      surface.setPointerCapture(event.pointerId);
    }

    function move(event: PointerEvent) {
      const state = useExperience.getState();
      const drag = mouseDrag;
      if (drag && event.pointerId === drag.id) {
        const button = drag.scene === 'galaxy' ? 2 : 1;
        if (state.destination || state.scene !== drag.scene || (drag.scene === 'solar' && state.planet !== drag.planet) || !(event.buttons & button)) {
          end(event);
          return;
        }
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        drag.x = event.clientX;
        drag.y = event.clientY;
        if (drag.scene === 'galaxy') {
          orbitGalaxy(dx, dy);
        } else {
          const planet = planets[drag.planet] ?? planets[0];
          const orientation = planetOrientation(planet.id);
          orientation.yaw += dx * .008;
          orientation.pitch = Math.max(-1.35, Math.min(1.35, orientation.pitch + dy * .008));
        }
        return;
      }
      if (state.destination) return;
      const previous = touches.get(event.pointerId);
      if (!previous) return;
      const next = { x: event.clientX, y: event.clientY };
      touches.set(event.pointerId, next);
      if (touches.size >= 2) {
        const [a, b] = touches.values();
        if (!a || !b) return;
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDistance) applyZoom((distance - pinchDistance) * (state.scene === 'galaxy' ? .0044 : .0055));
        pinchDistance = distance;
      } else {
        const dx = next.x - previous.x;
        const dy = next.y - previous.y;
        if (Math.abs(dy) > Math.abs(dx) * .75) applyZoom(-dy * (state.scene === 'galaxy' ? .0028 : .0034));
        if (state.scene === 'galaxy') orbitGalaxy(dx, 0);
      }
    }

    function end(event: PointerEvent) {
      if (event.pointerId === mouseDrag?.id) {
        mouseDrag = null;
        delete surface.dataset.dragging;
        if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId);
      }
      if (touches.delete(event.pointerId)) pinchDistance = 0;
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
