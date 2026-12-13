import { useEffect, type RefObject } from 'react';
import { planets } from '../config/planets';
import { galaxyZoom } from '../config/galaxyZoom';
import { planetOrientation, useExperience, viewMotion, type SceneName } from '../core/experienceStore';
import { galaxyDrag, galaxyDragSettings } from '../core/galaxyMotion';

type MouseDrag = {
  id: number; scene: SceneName; planet: number; button: 0 | 2;
  x: number; y: number; time: number; speed: number;
};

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
    let mouseDrag: MouseDrag | null = null;
    let pinchDistance = 0;
    let reverse = 0;
    let lastWheel = -Infinity;
    let wheelNeedsRest = false;

    function applyZoom(amount: number) {
      const state = useExperience.getState();
      if (state.destination) return;
      if (state.scene === 'galaxy') {
        state.setZoom(state.zoom + amount);
      } else {
        reverse = Math.max(0, reverse - amount);
        if (reverse >= galaxyZoom.solarExitPressure) {
          reverse = 0;
          state.navigate('galaxy');
        }
      }
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > galaxyZoom.wheelIdleMs) {
        reverse = 0;
        wheelNeedsRest = false;
      }
      lastWheel = now;
      const { scene, destination } = useExperience.getState();
      if (destination) wheelNeedsRest = true;
      if (wheelNeedsRest) return;
      const galaxy = scene === 'galaxy';
      const limit = galaxy ? galaxyZoom.maxWheelStep : .48;
      const sensitivity = galaxy ? galaxyZoom.wheelSensitivity : .0016;
      applyZoom(Math.max(-limit, Math.min(limit, wheelPixels(event) * sensitivity)));
    }

    function orbitGalaxy(dx: number, dy: number) {
      viewMotion.azimuth += dx * .0065;
      viewMotion.inclination = Math.max(-.39, Math.min(.61, viewMotion.inclination + dy * .005));
      viewMotion.momentum = useExperience.getState().reduced ? 0 : Math.max(-1.5, Math.min(1.5, dx * .045));
    }

    function dragGalaxyBody(drag: MouseDrag, dx: number, dy: number) {
      const { sensitivity, tiltLimit, maxReleaseSpeed } = galaxyDragSettings;
      const now = performance.now();
      const yaw = dx * sensitivity;
      galaxyDrag.yawDelta += yaw;
      galaxyDrag.tilt = Math.max(-tiltLimit, Math.min(tiltLimit, galaxyDrag.tilt + dy * sensitivity * .48));
      const speed = yaw / Math.max(.012, (now - drag.time) / 1000);
      drag.speed = Math.max(-maxReleaseSpeed, Math.min(maxReleaseSpeed, drag.speed * .28 + speed * .72));
      drag.time = now;
    }

    function start(event: PointerEvent) {
      if (event.pointerType === 'mouse') {
        const { scene, planet, destination, graphics } = useExperience.getState();
        const button = event.button;
        if (mouseDrag || destination || graphics !== 'ready' || (button !== 0 && (button !== 2 || scene !== 'galaxy'))) return;
        event.preventDefault();
        mouseDrag = { id: event.pointerId, scene, planet, button, x: event.clientX, y: event.clientY, time: performance.now(), speed: 0 };
        if (scene === 'galaxy' && button === 0) {
          galaxyDrag.active = true;
          galaxyDrag.velocity = 0;
        }
        surface.dataset.dragging = 'true';
      } else {
        if (useExperience.getState().destination) return;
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
        const button = drag.button === 2 ? 2 : 1;
        if (state.destination || state.scene !== drag.scene || (drag.scene === 'solar' && state.planet !== drag.planet) || !(event.buttons & button)) {
          stopMouseDrag(false);
          return;
        }
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        drag.x = event.clientX;
        drag.y = event.clientY;
        if (drag.scene === 'galaxy') {
          if (drag.button === 2) orbitGalaxy(dx, dy);
          else dragGalaxyBody(drag, dx, dy);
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
        if (pinchDistance) applyZoom((distance - pinchDistance) * (state.scene === 'galaxy' ? galaxyZoom.pinchSensitivity : .0055));
        pinchDistance = distance;
      } else {
        const dx = next.x - previous.x;
        const dy = next.y - previous.y;
        if (Math.abs(dy) > Math.abs(dx) * .75) applyZoom(-dy * (state.scene === 'galaxy' ? galaxyZoom.swipeSensitivity : .0034));
        if (state.scene === 'galaxy') orbitGalaxy(dx, 0);
      }
    }

    function stopMouseDrag(release: boolean) {
      const drag = mouseDrag;
      if (!drag) return;
      mouseDrag = null;
      if (drag.scene === 'galaxy' && drag.button === 0) {
        const fresh = performance.now() - drag.time < galaxyDragSettings.releaseWindowMs;
        galaxyDrag.active = false;
        galaxyDrag.velocity = release && fresh && !useExperience.getState().reduced ? drag.speed : 0;
      }
      delete surface.dataset.dragging;
      if (surface.hasPointerCapture(drag.id)) surface.releasePointerCapture(drag.id);
    }

    function end(event: PointerEvent) {
      if (event.pointerId === mouseDrag?.id) stopMouseDrag(event.type === 'pointerup');
      if (touches.delete(event.pointerId)) pinchDistance = 0;
    }

    function cancelMouseDrag() {
      stopMouseDrag(false);
      galaxyDrag.velocity = 0;
    }

    function onVisibilityChange() {
      if (document.hidden) cancelMouseDrag();
    }

    function contextMenu(event: MouseEvent) {
      if (useExperience.getState().scene === 'galaxy') event.preventDefault();
    }

    const unsubscribe = useExperience.subscribe((state, previous) => {
      const sceneChanged = state.scene !== previous.scene;
      const switching = sceneChanged || (state.destination && !previous.destination);
      if (switching) {
        // Discard momentum from the gesture that initiated the scene change.
        const now = performance.now();
        if (now - lastWheel <= galaxyZoom.wheelIdleMs) wheelNeedsRest = true;
        if (sceneChanged && wheelNeedsRest) lastWheel = now;
        touches.clear();
        pinchDistance = 0;
        reverse = 0;
      }
      if (switching
        || (state.graphics === 'fallback' && previous.graphics !== 'fallback')) {
        cancelMouseDrag();
      }
    });
    surface.addEventListener('wheel', wheel, { passive: false });
    surface.addEventListener('pointerdown', start);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerup', end);
    surface.addEventListener('pointercancel', end);
    surface.addEventListener('lostpointercapture', end);
    surface.addEventListener('contextmenu', contextMenu);
    window.addEventListener('blur', cancelMouseDrag);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelMouseDrag();
      unsubscribe();
      surface.removeEventListener('wheel', wheel);
      surface.removeEventListener('pointerdown', start);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerup', end);
      surface.removeEventListener('pointercancel', end);
      surface.removeEventListener('lostpointercapture', end);
      surface.removeEventListener('contextmenu', contextMenu);
      window.removeEventListener('blur', cancelMouseDrag);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [ref]);
}
