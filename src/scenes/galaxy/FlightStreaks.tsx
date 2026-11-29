import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Float32BufferAttribute, BufferGeometry, type LineSegments, type ShaderMaterial } from 'three';
import { seededRandom } from '../../core/seededRandom';
import { viewMotion } from '../../core/experienceStore';
import { flightFragment, flightVertex } from '../../shaders/flight';

export default function FlightStreaks() {
  const lines = useRef<LineSegments>(null);
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uIntensity: { value: 0 }, uPhase: { value: 0 } }), []);
  const geometry = useMemo(() => {
    const random = seededRandom(7741);
    const positions: number[] = [];
    const ends: number[] = [];
    for (let i = 0; i < 580; i++) {
      const theta = Math.PI * 2 * random();
      const radius = .25 + random() * 9.2;
      const point = [Math.cos(theta) * radius, Math.sin(theta) * radius, random()];
      positions.push(...point, ...point);
      ends.push(0, 1);
    }
    const buffer = new BufferGeometry();
    buffer.setAttribute('position', new Float32BufferAttribute(positions, 3));
    buffer.setAttribute('aEnd', new Float32BufferAttribute(ends, 1));
    return buffer;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    const intensity = viewMotion.streaks;
    if (lines.current) lines.current.visible = intensity > .003;
    if (!material.current) return;
    const values = material.current.uniforms as typeof uniforms;
    if (intensity <= .003) {
      values.uPhase.value = 0;
    } else {
      values.uIntensity.value = intensity;
      values.uPhase.value += Math.min(delta, .05) * 1.2;
    }
  });

  return <lineSegments ref={lines} geometry={geometry} frustumCulled={false} visible={false} renderOrder={8}>
    <shaderMaterial ref={material} uniforms={uniforms} vertexShader={flightVertex} fragmentShader={flightFragment} depthTest={false} depthWrite={false} transparent blending={AdditiveBlending} toneMapped={false} />
  </lineSegments>;
}
