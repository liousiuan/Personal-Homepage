export const sphereVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;
  void main() {
    vUv = uv;
    vLocal = normalize(position);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const planetFragment = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  uniform vec3 uAlbedo;
  uniform vec3 uAir;
  uniform float uTime;
  uniform float uAtmosphere;
  uniform float uUseMap;
  uniform float uUseEarth;
  uniform sampler2D uMap;
  uniform sampler2D uNight;
  uniform sampler2D uCloud;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 lightDirection = normalize(vec3(-3.9, 2.3, 3.25));
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float sun = dot(n, lightDirection);
    vec3 mapColor = mix(uAlbedo, texture2D(uMap, vUv).rgb, uUseMap);
    float lighting = smoothstep(-.14, .7, sun);
    float shade = .035 + lighting * .98 + max(0., sun) * .17;
    vec3 surface = mapColor * shade;
    float rim = pow(1. - max(0., dot(n, viewDirection)), 3.4);
    surface += uAir * rim * uAtmosphere * (.12 + .42 * lighting);

    if (uUseEarth > .0) {
      vec2 cloudUV = vec2(fract(vUv.x + uTime * .0016), vUv.y);
      float cloud = smoothstep(.11, .80, texture2D(uCloud, cloudUV).r) * .83;
      vec3 night = texture2D(uNight, vUv).rgb;
      surface += night * (1. - smoothstep(-.16, .13, sun)) * .71 * (1. - cloud);
      surface = mix(surface, vec3(.72, .78, .9) * shade, cloud);
      float ocean = smoothstep(.0, .15, mapColor.b - mapColor.r);
      float specular = pow(max(0., dot(n, normalize(lightDirection + viewDirection))), 36.);
      surface += vec3(.50, .69, 1.) * specular * ocean * (1. - cloud) * .40;
    }
    gl_FragColor = vec4(surface, 1.);
    #include <colorspace_fragment>
  }
`;

export const atmosphereFragment = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  uniform vec3 uAir;
  uniform float uStrength;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorld);
    float grazing = pow(1. - abs(dot(n, viewDirection)), 3.9);
    float daylight = .36 + .64 * smoothstep(-.6, .7, dot(n, normalize(vec3(-3.9, 2.3, 3.25))));
    gl_FragColor = vec4(uAir, grazing * daylight * uStrength);
    #include <colorspace_fragment>
  }
`;
