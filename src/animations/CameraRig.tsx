import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { gsap } from 'gsap';
import { galaxyCamera } from '../config/site';
import { galaxyDollyDistance, galaxyZoom } from '../config/galaxyZoom';
import { useExperience, viewMotion } from '../core/experienceStore';

const origin = new Vector3();

export default function CameraRig() {
  const solar = useExperience((state) => state.scene === 'solar');
  const selected = useExperience((state) => state.planet);
  const reduced = useExperience((state) => state.reduced);
  const { camera, size } = useThree();
  const lens = useRef({ yaw: 0, dolly: 0, lift: 0, settled: 0 });
  const current = useRef({ zoom: 0, yaw: 0, pitch: 0 });
  const mobile = size.width <= 740;

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || !size.width || !size.height) return;
    const offsetX = solar || mobile ? 0 : -.13 * size.width;
    const offsetY = solar ? (mobile ? .135 : .055) * size.height : (mobile ? .205 : .026) * size.height;
    camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);
  }, [solar, mobile, size.width, size.height, camera]);

  useEffect(() => {
    const orbit = lens.current;
    const x = Math.sin(selected * 1.35) * .58;
    const y = Math.cos(selected * 1.18) * .22;
    if (!solar || reduced) {
      Object.assign(orbit, { yaw: x, lift: y, dolly: 0, settled: selected });
      return;
    }
    if (orbit.settled === selected) return;
    orbit.settled = selected;
    const timeline = gsap.timeline();
    timeline.to(orbit, { yaw: x, lift: y, duration: .97, ease: 'power3.out' })
      .to(orbit, { dolly: .87, duration: .34, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0);
    return () => { timeline.kill(); orbit.dolly = 0; };
  }, [solar, selected, reduced]);

  useFrame((_, rawDelta) => {
    const step = Math.min(rawDelta, .06);
    const flight = viewMotion.flight;
    const state = current.current;
    if (solar) {
      const { yaw, lift, dolly } = lens.current;
      const distance = mobile ? Math.max(9.8, 7.9 * size.height / Math.max(1, size.width) * .64) : 8.9;
      camera.up.set(0, 1, 0);
      camera.position.set(yaw, .31 + lift, distance - flight * 2.42 + dolly);
      camera.lookAt(origin);
      return;
    }
    const experience = useExperience.getState();
    const zoom = experience.zoom;
    state.zoom = reduced ? zoom : MathUtils.damp(state.zoom, zoom, 6.2, step);
    if (Math.abs(state.zoom - zoom) < galaxyZoom.settleTolerance) state.zoom = zoom;
    state.yaw = reduced ? viewMotion.azimuth : MathUtils.damp(state.yaw, viewMotion.azimuth, 15, step);
    state.pitch = reduced ? viewMotion.inclination : MathUtils.damp(state.pitch, viewMotion.inclination, 15, step);
    const wide = mobile ? Math.max(19.5, 14.7 * size.height / Math.max(1, size.width)) : galaxyCamera.distance;
    const distance = galaxyDollyDistance(wide, state.zoom) * (1 - flight * .86);
    const angle = galaxyCamera.inclination + state.pitch;
    const heading = .12 + state.yaw;
    const roll = galaxyCamera.roll;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.position.set(distance * Math.cos(angle) * Math.sin(heading), distance * Math.sin(angle), distance * Math.cos(angle) * Math.cos(heading));
    camera.lookAt(origin);

    if (state.zoom === 1 && zoom === 1 && experience.scene === 'galaxy' && !experience.destination) {
      experience.navigate('solar');
    }
  }, -2);

  return null;
}
