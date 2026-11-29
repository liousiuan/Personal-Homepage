import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { gsap } from 'gsap';
import { planets } from '../config/planets';
import { useExperience } from '../core/experienceStore';
import { wheelPixels } from '../controls/sceneControls';

const clamp = (index: number) => Math.max(0, Math.min(planets.length - 1, index));

export function usePlanetDial(track: RefObject<HTMLDivElement | null>) {
  const selected = useExperience((state) => state.planet);
  const reduced = useExperience((state) => state.reduced);
  const [position, updatePosition] = useState(selected);
  const [dragging, setDragging] = useState(false);
  const cursor = useRef({ value: selected });
  const gesture = useRef<{ id: number; axis: 'x' | 'y'; origin: number; start: number; last: number; time: number; velocity: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const pendingFocus = useRef<number | null>(null);

  useEffect(() => {
    const value = cursor.current;
    if (gesture.current) return;
    const tween = gsap.to(value, {
      value: selected,
      duration: reduced ? 0 : .58,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => updatePosition(value.value),
      onComplete: () => {
        if (pendingFocus.current !== selected) return;
        pendingFocus.current = null;
        requestAnimationFrame(() => track.current?.querySelector<HTMLButtonElement>(`[data-planet-index="${selected}"]`)?.focus({ preventScroll: true }));
      },
    });
    return () => { tween.kill(); };
  }, [selected, reduced, track]);

  useEffect(() => {
    const target = track.current;
    if (!target) return;
    let amount = 0;
    let last = 0;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey) return;
      event.preventDefault();
      const value = wheelPixels(event) || event.deltaX;
      const now = performance.now();
      if (now - last > 240 || Math.sign(amount) !== Math.sign(value)) amount = 0;
      amount += value;
      last = now;
      if (Math.abs(amount) < 38) return;
      const state = useExperience.getState();
      state.setPlanet(state.planet + Math.sign(amount));
      amount = 0;
    }
    target.addEventListener('wheel', wheel, { passive: false });
    return () => target.removeEventListener('wheel', wheel);
  }, [track]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick.current = false;
    const axis = matchMedia('(max-width: 740px)').matches ? 'x' : 'y';
    const coordinate = axis === 'x' ? event.clientX : event.clientY;
    gesture.current = { id: event.pointerId, axis, origin: coordinate, start: cursor.current.value, last: coordinate, time: performance.now(), velocity: 0, moved: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const coordinate = drag.axis === 'x' ? event.clientX : event.clientY;
    const travel = drag.origin - coordinate;
    if (!drag.moved && Math.abs(travel) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      ignoreClick.current = true;
      gsap.killTweensOf(cursor.current);
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    const now = performance.now();
    drag.velocity = drag.velocity * .40 + .60 * (drag.last - coordinate) / Math.max(8, now - drag.time);
    drag.last = coordinate;
    drag.time = now;
    const span = drag.axis === 'x' ? 81 : 67;
    const desired = drag.start + travel / span;
    const bound = clamp(desired);
    cursor.current.value = reduced ? bound : bound + (desired - bound) * .18;
    updatePosition(cursor.current.value);
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    gesture.current = null;
    if (!drag.moved) return;
    setDragging(false);
    const speed = performance.now() - drag.time < 105 ? drag.velocity : 0;
    const extra = reduced || event.type === 'pointercancel' ? 0 : Math.max(-1.8, Math.min(1.8, speed * 1.7));
    const next = clamp(Math.round(cursor.current.value + extra));
    const state = useExperience.getState();
    if (state.planet !== next) state.setPlanet(next);
    else {
      const value = cursor.current;
      gsap.to(value, { value: next, duration: reduced ? 0 : .48, ease: 'power3.out', overwrite: true, onUpdate: () => updatePosition(value.value) });
    }
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    const state = useExperience.getState();
    const target: Record<string, number> = {
      ArrowLeft: state.planet - 1,
      ArrowUp: state.planet - 1,
      ArrowRight: state.planet + 1,
      ArrowDown: state.planet + 1,
      Home: 0,
      End: planets.length - 1,
    };
    const next = target[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = clamp(next);
    const button = track.current?.querySelector<HTMLButtonElement>(`[data-planet-index="${index}"]`);
    if (button && button.dataset.offscreen !== 'true') {
      button.focus({ preventScroll: true });
    } else {
      pendingFocus.current = index;
    }
    state.setPlanet(index);
  }

  return { selected, position, dragging, ignoreClick, down, move, end, key, leave: (event: PointerEvent<HTMLDivElement>) => {
    if (!gesture.current?.moved) end(event);
  } };
}
