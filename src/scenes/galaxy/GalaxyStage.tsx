import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, MathUtils, type Group } from 'three';
import { useExperience, viewMotion } from '../../core/experienceStore';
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
    if (!visible || !group.current || useExperience.getState().reduced) return;
    const step = Math.min(delta, .045);
    group.current.rotation.y += (.022 + viewMotion.momentum) * step;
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
