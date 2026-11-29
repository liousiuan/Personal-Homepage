import { Billboard } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, Color, DoubleSide, MathUtils, type Group, type ShaderMaterial, type Texture } from 'three';
import type { Planet } from '../../config/planets';
import { planetOrientation, useExperience } from '../../core/experienceStore';
import { getPlanetTexture } from '../../core/planetTextures';
import { atmosphereFragment, planetFragment, sphereVertex } from '../../shaders/planet';
import { coronaFragment, coronaVertex, sunFragment } from '../../shaders/sun';
import { ringsFragment, ringsVertex } from '../../shaders/rings';

export default function PlanetBody({ planet, segments, onSurface }: { planet: Planet; segments: number; onSurface: (texture: Texture) => void }) {
  const body = useRef<Group>(null);
  const sphere = useRef<Group>(null);
  const surface = useRef<ShaderMaterial>(null);
  const corona = useRef<ShaderMaterial>(null);
  const radius = 1.48 * planet.size;
  const sun = planet.id === 'sun';
  const earth = planet.id === 'earth';
  const saturn = planet.id === 'saturn';
  const uniforms = useMemo(() => ({
    uAlbedo: { value: new Color(planet.color) },
    uAir: { value: new Color(planet.air) },
    uAtmosphere: { value: planet.atmosphere },
    uTime: { value: 0 },
    uUseMap: { value: 0 },
    uUseEarth: { value: 0 },
    uMap: { value: null as Texture | null },
    uNight: { value: null as Texture | null },
    uCloud: { value: null as Texture | null },
  }), [planet]);
  const air = useMemo(() => ({ uAir: { value: new Color(planet.air) }, uStrength: { value: planet.atmosphere } }), [planet]);
  const rings = useMemo(() => ({ uSize: { value: 1 } }), []);
  const coronaTime = useMemo(() => ({ uTime: { value: 0 } }), []);
  const orientation = planetOrientation(planet.id);

  useEffect(() => {
    let active = true;
    void getPlanetTexture(planet.map).then((texture) => {
      if (!active || !surface.current) return;
      onSurface(texture);
      const values = surface.current.uniforms as typeof uniforms;
      values.uMap.value = texture;
      values.uUseMap.value = 1;
    }).catch(() => {});
    if (earth) {
      void Promise.all([getPlanetTexture('earth_nightmap'), getPlanetTexture('earth_clouds')]).then(([night, clouds]) => {
        if (!active || !surface.current) return;
        onSurface(night);
        onSurface(clouds);
        const values = surface.current.uniforms as typeof uniforms;
        values.uNight.value = night;
        values.uCloud.value = clouds;
        values.uUseEarth.value = 1;
      }).catch(() => {});
    }
    return () => { active = false; };
  }, [planet.map, uniforms, earth, onSurface]);

  useFrame((_, rawDelta) => {
    const reduced = useExperience.getState().reduced;
    const delta = Math.min(rawDelta, .05);
    const rotation = body.current?.rotation;
    if (rotation) {
      rotation.y = reduced ? orientation.yaw : MathUtils.damp(rotation.y, orientation.yaw, 18, delta);
      rotation.x = reduced ? orientation.pitch : MathUtils.damp(rotation.x, orientation.pitch, 18, delta);
    }
    if (reduced) return;
    if (sphere.current) sphere.current.rotation.y += delta * planet.spin;
    const values = surface.current?.uniforms as typeof uniforms | undefined;
    const glow = corona.current?.uniforms as typeof coronaTime | undefined;
    if (values) values.uTime.value += delta;
    if (glow) glow.uTime.value += delta;
  });

  return (
    <group ref={body} rotation-order="YXZ">
      {sun && <Billboard renderOrder={-1}>
        <mesh renderOrder={-1}>
          <planeGeometry args={[radius * 3.74, radius * 3.74]} />
          <shaderMaterial ref={corona} uniforms={coronaTime} vertexShader={coronaVertex} fragmentShader={coronaFragment} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </Billboard>}
      {planet.atmosphere > 0 && !sun && <mesh renderOrder={2}>
        <sphereGeometry args={[radius * 1.027, segments, segments / 2]} />
        <shaderMaterial vertexShader={sphereVertex} fragmentShader={atmosphereFragment} uniforms={air} side={BackSide} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>}
      <group rotation-z={-MathUtils.degToRad(planet.tilt % 180)}>
        <group ref={sphere} rotation-y={earth ? -1.78 : -.32}>
          <mesh>
            <sphereGeometry args={[radius, segments, segments / 2]} />
            <shaderMaterial ref={surface} uniforms={uniforms} vertexShader={sphereVertex} fragmentShader={sun ? sunFragment : planetFragment} toneMapped={false} />
          </mesh>
        </group>
        {saturn && <mesh rotation-x={-1.19} renderOrder={1} scale={radius}>
          <ringGeometry args={[1.26, 2.36, 180, 1]} />
          <shaderMaterial uniforms={rings} vertexShader={ringsVertex} fragmentShader={ringsFragment} transparent side={DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>}
      </group>
    </group>
  );
}
