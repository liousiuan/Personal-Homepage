import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { gsap } from 'gsap';
import type { Group, Texture } from 'three';
import { planets, type Planet } from '../../config/planets';
import { useExperience } from '../../core/experienceStore';
import type { Quality } from '../../core/quality';
import { getPlanetTexture } from '../../core/planetTextures';
import PlanetBody from './PlanetBody';
import SystemOrbits from './SystemOrbits';

export function warmSolar(planet: Planet) {
  void getPlanetTexture(planet.map).catch(() => {});
}

export default function SolarStage({ visible, quality, onWarm }: { visible: boolean; quality: Quality; onWarm: () => void }) {
  const selected = useExperience((state) => state.planet);
  const reduced = useExperience((state) => state.reduced);
  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const root = useRef<Group>(null);
  const incoming = useRef<Group>(null);
  const outgoing = useRef<Group>(null);
  const previous = useRef(selected);
  const [departing, setDeparting] = useState<number | null>(null);
  const current = planets[selected] ?? planets[0];
  const upload = useCallback((texture: Texture) => gl.initTexture(texture), [gl]);

  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    let active = true;
    void gl.compileAsync(group, camera, scene).catch(() => {}).then(() => { if (active) onWarm(); });
    return () => { active = false; };
  }, [gl, camera, scene, onWarm]);

  useLayoutEffect(() => {
    warmSolar(current);
    if (!visible) return;
    const currentNode = incoming.current;
    const last = previous.current;
    previous.current = selected;
    if (!currentNode || last === selected) return;
    setDeparting(reduced ? null : last);
    if (reduced) return;
    const direction = Math.sign(selected - last);
    const tl = gsap.timeline();
    tl.fromTo(currentNode.position, { x: direction * 2.9, y: -.36, z: -3.1 }, { x: 0, y: 0, z: 0, duration: .82, ease: 'power3.out' });
    tl.fromTo(currentNode.scale, { x: .17, y: .17, z: .17 }, { x: 1, y: 1, z: 1, duration: .82, ease: 'power3.out' }, 0);
    return () => {
      tl.kill();
      currentNode.position.set(0, 0, 0);
      currentNode.scale.setScalar(1);
    };
  }, [selected, current, visible, reduced]);

  useLayoutEffect(() => {
    const node = outgoing.current;
    if (departing === null || !node) return;
    if (reduced) {
      setDeparting(null);
      return;
    }
    const direction = Math.sign(selected - departing);
    const tl = gsap.timeline({ onComplete: () => setDeparting(null) });
    tl.to(node.position, { x: -direction * 3.45, y: .30, z: -3.8, duration: .54, ease: 'power2.in' });
    tl.to(node.scale, { x: 0, y: 0, z: 0, duration: .54, ease: 'power2.in' }, 0);
    return () => { tl.kill(); };
  }, [departing, selected, reduced]);

  useLayoutEffect(() => {
    if (!visible) return;
    const idle = window.setTimeout(() => {
      const before = planets[selected - 1];
      const after = planets[selected + 1];
      if (before) warmSolar(before);
      if (after) warmSolar(after);
    }, 600);
    return () => window.clearTimeout(idle);
  }, [selected, visible]);

  const oldPlanet = departing === null ? undefined : planets[departing];
  return (
    <group ref={root} visible={visible}>
      <SystemOrbits />
      {oldPlanet && oldPlanet.id !== current.id && <group key={oldPlanet.id} ref={outgoing}><PlanetBody planet={oldPlanet} segments={quality.segments} onSurface={upload} /></group>}
      <group key={current.id} ref={incoming}><PlanetBody planet={current} segments={quality.segments} onSurface={upload} /></group>
    </group>
  );
}
