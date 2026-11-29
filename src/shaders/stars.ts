export const starVertex = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute float aLight;
  attribute vec3 aTint;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vLight;
  varying float vSize;

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vTint = aTint;
    vLight = aLight * uOpacity * (0.93 + 0.07 * sin(uTime * 0.75 + aSeed * 43.0));
    vSize = aSize;
    gl_PointSize = clamp(aSize * uPixelRatio * uScale / max(0.45, -view.z), 1.0, 25.0);
    gl_Position = projectionMatrix * view;
  }
`;

export const starFragment = /* glsl */ `
  varying vec3 vTint;
  varying float vLight;
  varying float vSize;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float d = dot(p, p);
    if (d > 1.0) discard;
    float core = exp(-8.5 * d) * 0.79;
    float halo = exp(-3.8 * d) * 0.25;
    vec2 a = abs(p);
    float diffraction = (exp(-27.0 * a.x) * exp(-3.1 * a.y)
      + exp(-27.0 * a.y) * exp(-3.1 * a.x)) * smoothstep(3.0, 7.0, vSize) * 0.29;
    gl_FragColor = vec4(vTint, (core + halo + diffraction) * vLight * (1.0 - smoothstep(0.72, 1.0, d)));
  }
`;
