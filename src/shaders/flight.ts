export const flightVertex = /* glsl */ `
  uniform float uPhase;
  varying float vLight;
  attribute float aEnd;
  void main() {
    float phase = fract(position.z + uPhase * 1.2);
    float z = 1.0 + phase * 21.0;
    vLight = smoothstep(.07, .29, phase) * (1. - smoothstep(.70, 1.0, phase)) * (.16 + .84 * aEnd);
    gl_Position = projectionMatrix * vec4(position.xy, -z - aEnd * (.76 + uPhase * 3.1), 1.);
  }
`;

export const flightFragment = /* glsl */ `
  uniform float uIntensity;
  varying float vLight;
  void main() {
    gl_FragColor = vec4(.62, .68, 1., vLight * uIntensity * .64);
  }
`;
