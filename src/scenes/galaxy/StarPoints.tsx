import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type BufferGeometry, type ShaderMaterial } from 'three';
import { starVertex, starFragment } from '../../shaders/stars';
import { useExperience } from '../../core/experienceStore';

export default function StarPoints({ geometry, scale, sky = false }: { geometry: BufferGeometry; scale: number; sky?: boolean }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({
    uPixelRatio: { value: 1 },
    uScale: { value: scale },
    uTime: { value: 0 },
    uOpacity: { value: sky ? .92 : 1 },
  }), [scale, sky]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ gl }, delta) => {
    if (!material.current) return;
    const values = material.current.uniforms as typeof uniforms;
    values.uPixelRatio.value = gl.getPixelRatio();
    if (!useExperience.getState().reduced) values.uTime.value += delta;
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={sky ? -4 : 0}>
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={starVertex} fragmentShader={starFragment} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  );
}
