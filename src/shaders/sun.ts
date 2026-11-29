export const sunFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;
  uniform float uTime;
  uniform float uUseMap;
  uniform sampler2D uMap;

  float cell(vec3 p) {
    return sin(p.x) * sin(p.y) * sin(p.z) + .32 * sin(dot(p, vec3(1.7, 2., .81)));
  }

  void main() {
    vec3 n = normalize(vNormal);
    float limb = pow(max(.0, dot(n, normalize(cameraPosition - vWorld))), .35);
    vec3 drift = vec3(uTime * .036, uTime * .012, 0.);
    float granules = cell(vLocal * 83. + drift + cell(vLocal * 29.) * 1.3);
    float filaments = cell(vLocal * 36. - drift + granules * .56);
    vec3 photo = texture2D(uMap, vUv).rgb;
    float surface = .22 + (.34 + .18 * granules + .15 * filaments) * (.87 + limb * .22);
    surface += uUseMap * (photo.r * .19 + photo.g * .33);
    vec3 hot = mix(vec3(.61, .058, .012), vec3(1.0, .48, .105), smoothstep(.24, .85, surface));
    hot += vec3(.70, .40, .10) * smoothstep(.53, .93, surface);
    gl_FragColor = vec4(hot * (.47 + .64 * limb), 1.);
    #include <colorspace_fragment>
  }
`;

export const coronaVertex = /* glsl */ `
  varying vec2 vPoint;
  void main() {
    vPoint = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

export const coronaFragment = /* glsl */ `
  varying vec2 vPoint;
  uniform float uTime;
  void main() {
    float r = length(vPoint);
    float theta = atan(vPoint.y, vPoint.x);
    float ribs = sin(theta * 25. + sin(theta * 7.) * 1.1 + uTime * .17) * .5 + .5;
    float wisps = .7 + .3 * sin(theta * 11. - uTime * .10);
    float falloff = exp(-max(0., r - .53) * (14. + 7. * ribs)) * (1. - smoothstep(.76, 1., r));
    float edge = exp(-abs(r - .54) * 107.);
    vec3 glow = mix(vec3(.93, .14, .025), vec3(1., .47, .12), edge);
    gl_FragColor = vec4(glow, (falloff * .28 + edge * .39) * wisps);
  }
`;
