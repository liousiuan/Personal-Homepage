import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { planets } from '../config/planets';
import { galaxyCamera } from '../config/site';
import { useExperience } from './experienceStore';
import { initialQuality, qualityPresets, type Quality } from './quality';
import { loadSolar } from './loadScenes';
import { useJourney } from '../animations/useJourney';
import CameraRig from '../animations/CameraRig';
import GalaxyStage from '../scenes/galaxy/GalaxyStage';
import { skyGeometry } from '../scenes/galaxy/starGeometry';
import StarPoints from '../scenes/galaxy/StarPoints';
import FlightStreaks from '../scenes/galaxy/FlightStreaks';

const SolarStage = lazy(loadSolar);
const Effects = lazy(() => import('./Effects'));

function RendererMonitor({ lower }: { lower: () => void }) {
  const { gl, camera, scene } = useThree();
  const sample = useRef({ elapsed: 0, seconds: 0, frames: 0 });

  useEffect(() => {
    let active = true;
    const contextLost = () => {
      const state = useExperience.getState();
      if (state.destination) state.arrive(state.destination);
      state.finish();
      state.setGraphics('fallback');
    };
    gl.domElement.addEventListener('webglcontextlost', contextLost);
    void gl.compileAsync(scene, camera).catch(() => {}).then(() => {
      if (active) useExperience.getState().setGraphics('ready');
    });
    return () => {
      active = false;
      gl.domElement.removeEventListener('webglcontextlost', contextLost);
    };
  }, [gl, camera, scene]);

  useFrame((_, delta) => {
    const stats = sample.current;
    if (document.hidden || useExperience.getState().destination || delta > .65) return;
    stats.elapsed += Math.min(delta, .15);
    if (stats.elapsed < 1.7) return;
    stats.seconds += delta;
    stats.frames += 1;
    if (stats.seconds < 3) return;
    if (stats.frames / stats.seconds < 36) lower();
    stats.frames = 0;
    stats.seconds = 0;
  });

  return null;
}

function World({ quality, lower }: { quality: Quality; lower: () => void }) {
  const scene = useExperience((state) => state.scene);
  const destination = useExperience((state) => state.destination);
  const reduced = useExperience((state) => state.reduced);
  const [solarRequested, setSolarRequested] = useState(scene === 'solar');
  const [solarReady, setSolarReady] = useState(false);
  const sky = useMemo(() => skyGeometry(quality.stars), [quality.stars]);
  const markSolarReady = useCallback(() => setSolarReady(true), []);
  const solar = scene === 'solar';
  useJourney(destination, solarReady);

  useEffect(() => {
    if (solar || destination === 'solar') setSolarRequested(true);
  }, [solar, destination]);

  useEffect(() => {
    if (solarRequested) return;
    const timer = window.setTimeout(() => {
      const network = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (!network?.saveData && !network?.effectiveType?.includes('2g')) {
        void loadSolar().then(({ warmSolar }) => warmSolar(planets[0])).catch(() => {});
      }
    }, 3700);
    return () => window.clearTimeout(timer);
  }, [solarRequested]);

  return (
    <>
      <color attach="background" args={['#060810']} />
      <CameraRig />
      <StarPoints geometry={sky} scale={55} sky />
      <GalaxyStage quality={quality} visible={!solar} />
      {solarRequested && <Suspense fallback={null}>
        <SolarStage visible={solar} quality={quality} onWarm={markSolarReady} />
      </Suspense>}
      <FlightStreaks />
      <RendererMonitor lower={lower} />
      {quality.bloom && !reduced && <Suspense fallback={null}><Effects /></Suspense>}
    </>
  );
}

export default function Viewport() {
  const [tier, setTier] = useState(initialQuality);
  const lower = useCallback(() => setTier((value) => Math.max(0, value - 1)), []);
  const quality = qualityPresets[tier] ?? qualityPresets[0];
  const dpr = Math.min(window.devicePixelRatio, quality.dpr);

  return <div className="space-viewport" aria-hidden="true">
    <Canvas flat dpr={dpr} gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: galaxyCamera.fieldOfView, near: .12, far: 150, position: [0, 8.7, 17] }}>
      <World quality={quality} lower={lower} />
    </Canvas>
  </div>;
}
