export const galaxyZoom = {
  // Matches roughly 61% of the previous 1.225-unit approach.
  solarEntryDistance: 3.65,
  returnProgress: .16,
  settleTolerance: .0015,
  wheelSensitivity: .0008,
  maxWheelStep: .18,
  pinchSensitivity: .0036,
  swipeSensitivity: .0023,
  solarExitPressure: .24,
  wheelIdleMs: 450,
};

export function galaxyDollyDistance(startDistance: number, progress: number) {
  return startDistance * Math.pow(galaxyZoom.solarEntryDistance / startDistance, progress);
}
