import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, MathUtils, type Group } from 'three';
import { useExperience, viewMotion } from '../../core/experienceStore';
import { galaxyDrag, stepGalaxyInertia } from '../../core/galaxyMotion';
import type { Quality } from '../../core/quality';
import { nebulaFragment, nebulaVertex } from '../../shaders/nebula';
import { galaxyGeometry } from './starGeometry';
import StarPoints from './StarPoints';

export default function GalaxyStage({ quality, visible }: { quality: Quality; visible: boolean }) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => galaxyGeometry(quality.particles), [quality.particles]);
  const uniforms = useMemo(() => ({
    uOpacity: { value: .87 },
    uDetail: { value: quality.bloom ? 1 : 0 },
  }), [quality.bloom]);

  useFrame((_, delta) => {
    if (!visible || !group.current) return;
    const { rotation } = group.current;
    const { reduced } = useExperience.getState();
    rotation.y += galaxyDrag.yawDelta;
    galaxyDrag.yawDelta = 0;
    rotation.x = reduced ? galaxyDrag.tilt : MathUtils.damp(rotation.x, galaxyDrag.tilt, 12, delta);
    if (reduced) {
      galaxyDrag.velocity = 0;
      return;
    }

    const step = Math.min(delta, .045);
    if (!galaxyDrag.active) {
      rotation.y += (.022 + viewMotion.momentum) * step;
      if (galaxyDrag.velocity) {
        const inertia = stepGalaxyInertia(galaxyDrag.velocity, Math.min(delta, .12));
        rotation.y += inertia.angle;
        galaxyDrag.velocity = inertia.velocity;
      }
    }
    viewMotion.momentum = MathUtils.damp(viewMotion.momentum, 0, 3.1, step);
  });

  return (
    <group ref={group} visible={visible} rotation={[0, 0.60, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={-.01} renderOrder={-3}>
        <planeGeometry args={[22, 22]} />
        <shaderMaterial uniforms={uniforms} vertexShader={nebulaVertex} fragmentShader={nebulaFragment} blending={AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <StarPoints geometry={geometry} scale={21} />
    </group>
  );
}
