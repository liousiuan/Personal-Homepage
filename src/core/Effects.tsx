import { Bloom, EffectComposer } from '@react-three/postprocessing';

export default function Effects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={.27} luminanceThreshold={.74} luminanceSmoothing={.16} resolutionScale={.5} />
    </EffectComposer>
  );
}
