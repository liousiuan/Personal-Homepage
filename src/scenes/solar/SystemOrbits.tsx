import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, type Group, type Mesh } from 'three';
import { planets } from '../../config/planets';
import { useExperience } from '../../core/experienceStore';

const orbitalDistances = [.39, .72, 1, 1.52, 5.20, 9.58, 19.2, 30.05];
const guide = new Color('#7484b6');
const orbits = orbitalDistances.map((distance, index) => ({
  radius: .87 + Math.log1p(distance * 2) * 1.5,
  period: Math.pow(distance, 1.5),
  angle: .8 + index * 2.42,
}));

export default function SystemOrbits() {
  const model = useRef<Group>(null);
  const clock = useRef(0);
  useFrame((_, delta) => {
    const state = useExperience.getState();
    if (!model.current || state.scene !== 'solar' || state.reduced) return;
    clock.current += Math.min(delta, .045);
    model.current.children.forEach((child, index) => {
      const orbit = orbits[index];
      if (!orbit) return;
      const angle = orbit.angle + clock.current * .065 / orbit.period;
      (child as Mesh).position.set(Math.cos(angle) * orbit.radius, .019, Math.sin(angle) * orbit.radius);
    });
  });

  return <group position={[0, -1.72, -4.9]} rotation={[.06, .12, -.10]}>
    {orbits.map(({ radius }, index) => (
      <mesh key={radius} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[radius - .009, radius + .009, 128]} />
        <meshBasicMaterial color={guide} transparent opacity={index < 4 ? .085 : .13} depthWrite={false} />
      </mesh>
    ))}
    <mesh>
      <sphereGeometry args={[.15, 16, 10]} />
      <meshBasicMaterial color="#e1b47b" transparent opacity={.53} />
    </mesh>
    <group ref={model}>
      {orbits.map(({ radius, angle }, index) => (
        <mesh key={radius} position={[Math.cos(angle) * radius, .019, Math.sin(angle) * radius]}>
          <sphereGeometry args={[index === 4 || index === 5 ? .07 : .047, 12, 8]} />
          <meshBasicMaterial color={planets[index + 1]?.color ?? '#bac9f9'} transparent opacity={.63} />
        </mesh>
      ))}
    </group>
  </group>;
}
