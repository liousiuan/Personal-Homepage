export const nebulaVertex = /* glsl */ `
  varying vec2 vPosition;
  void main() {
    vPosition = vec2(position.x, -position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const nebulaFragment = /* glsl */ `
  varying vec2 vPosition;
  uniform float uOpacity;
  uniform float uDetail;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
      mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
  }

  float clouds(vec2 p) {
    mat2 turn = mat2(0.82, 0.57, -0.57, 0.82);
    float sum = 0.0, weight = 0.55;
    for (int i = 0; i < 5; i++) {
      if (i > 3 && uDetail < 0.5) break;
      sum += weight * noise(p);
      p = turn * p * 2.07 + vec2(2.1, 7.3);
      weight *= .48;
    }
    return sum;
  }

  void main() {
    vec2 p = vPosition;
    float radius = length(p);
    if (radius > 10.6) discard;
    float theta = atan(p.y, p.x);
    float pattern = theta - radius * 0.64;
    vec2 bend = vec2(clouds(p * .65 + 7.), clouds(p * .71 - 4.));
    float texture = clouds(p * 1.46 + bend * 2.8);
    float filaments = clouds(p * 3.4 + bend * 4.6);
    float arms = pow(max(.0, cos(pattern * 2.0 + (texture - .5) * 2.2)), 2.7);
    float branches = pow(max(.0, cos(pattern * 4.0 - 1.8 + filaments * 2.0)), 5.0) * .24;
    float inner = smoothstep(.35, 2.1, radius);
    float edge = 1.0 - smoothstep(5.8, 10.6, radius);
    float disk = exp(-radius * .19) * edge;
    float lane = smoothstep(.2, .76, filaments * .86 + arms * .31);
    float mist = (arms * .85 + branches + .15) * disk * inner * lane;
    float dust = smoothstep(.35, .83, texture + filaments * .28);
    vec3 cooler = mix(vec3(.15, .23, .66), vec3(.62, .39, .77), dust);
    vec3 stellarGas = mix(cooler, vec3(.65, .76, 1.), smoothstep(.47, .89, texture));
    float bulge = exp(-radius * 1.42) * (.82 + .18 * texture);
    float nucleus = exp(-radius * radius * 6.7);
    vec3 tint = stellarGas * mist * 0.95;
    tint += vec3(1., .58, .33) * bulge * .73;
    tint += vec3(1., .84, .65) * nucleus * 0.70;
    gl_FragColor = vec4(tint * uOpacity, 1.);
  }
`;
