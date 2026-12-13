export const galaxyDrag = {
  yawDelta: 0,
  tilt: 0,
  velocity: 0,
  active: false,
};

export const galaxyDragSettings = {
  sensitivity: .0055,
  tiltLimit: .28,
  maxReleaseSpeed: .52,
  releaseWindowMs: 110,
  damping: 3.4,
};

export function stepGalaxyInertia(velocity: number, seconds: number) {
  const decay = Math.exp(-galaxyDragSettings.damping * seconds);
  const remaining = velocity * decay;
  return {
    angle: (velocity - remaining) / galaxyDragSettings.damping,
    velocity: Math.abs(remaining) >= .002 ? remaining : 0,
  };
}
