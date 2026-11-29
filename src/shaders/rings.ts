export const ringsVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vPosition;
  void main() {
    vPosition = position.xy;
    vec4 world = modelMatrix * vec4(position, 1.);
    vWorld = world.xyz - modelMatrix[3].xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const ringsFragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec2 vPosition;
  uniform float uSize;
  void main() {
    float r = length(vPosition);
    float bands = .57 + .20 * sin(r * 198.) + .11 * sin(r * 617.) + .07 * sin(r * 906.);
    float division = 1. - smoothstep(.006, .018, abs(r - 1.97));
    float edges = smoothstep(1.26, 1.48, r) * (1. - smoothstep(2.29, 2.36, r));
    float color = .53 + .16 * sin(r * 19.) + .12 * cos(r * 42.);
    vec3 tint = mix(vec3(.30, .19, .125), vec3(.83, .68, .49), color);
    vec3 toSun = normalize(vec3(-3.9, 2.3, 3.25));
    float projection = dot(vWorld, toSun);
    float closest = length(vWorld - projection * toSun);
    float shadow = projection < 0. ? smoothstep(uSize * .86, uSize * 1.03, closest) : 1.;
    gl_FragColor = vec4(tint * (.2 + .8 * shadow), bands * edges * (1. - division * .97));
    #include <colorspace_fragment>
  }
`;
