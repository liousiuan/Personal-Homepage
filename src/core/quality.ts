export const qualityPresets = [
  { dpr: 1, particles: 36000, stars: 1600, segments: 40, bloom: false },
  { dpr: 1.25, particles: 82000, stars: 3000, segments: 64, bloom: false },
  { dpr: 1.65, particles: 145000, stars: 5200, segments: 96, bloom: true },
] as const;

export type Quality = (typeof qualityPresets)[number];

export function initialQuality() {
  if (matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4) return 1;
  return 2;
}

export function hasWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
