import { BufferAttribute, BufferGeometry } from 'three';
import { gaussian, seededRandom } from '../../core/seededRandom';

type Star = { at: [number, number, number]; tint: readonly [number, number, number]; size: number; light: number; seed: number };

function geometryFrom(count: number, makeStar: () => Star) {
  const geometry = new BufferGeometry();
  const position = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const light = new Float32Array(count);
  const seeds = new Float32Array(count);
  for (let index = 0; index < count; index++) {
    const star = makeStar();
    position.set(star.at, index * 3);
    tint.set(star.tint, index * 3);
    size[index] = star.size;
    light[index] = star.light;
    seeds[index] = star.seed;
  }
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aTint', new BufferAttribute(tint, 3));
  geometry.setAttribute('aSize', new BufferAttribute(size, 1));
  geometry.setAttribute('aLight', new BufferAttribute(light, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  return geometry;
}

export function galaxyGeometry(count: number) {
  const random = seededRandom(2262);
  return geometryFrom(count, () => {
    const population = random();
    const core = population < 0.17;
    const spread = population > 0.86;
    const radius = core
      ? Math.min(3.15, -Math.log(Math.max(.014, random())) * .56)
      : Math.min(11.2, .3 + Math.sqrt(random()) * 9.7 + gaussian(random) * .32);
    const arm = Math.floor(random() * 4);
    const offset = arm * Math.PI * .5;
    const pitch = radius * .64;
    const variation = gaussian(random) * (.112 + .245 / Math.max(radius, .3));
    const theta = core || spread ? random() * Math.PI * 2 : offset + pitch + variation + (arm % 2 ? .11 : 0);
    const vertical = gaussian(random) * (core ? .38 : .115 + .013 * radius) / (1 + radius * .075);
    const color = random();
    const tint = core && color < .8
      ? [1, .70 + color * .20, .52 + color * .35] as const
      : color < .22
        ? [.66 + color, .49 + color, 1] as const
        : color > .79 ? [.90, .91, 1] as const : [.47 + color * .48, .59 + color * .36, 1] as const;
    const bright = random();
    const size = bright > .996 ? 3.2 + random() * 3.5 : .56 + Math.pow(random(), 3) * 1.33;
    const density = 1 - Math.max(0, radius - 5.0) / 7.7;
    return {
      at: [Math.cos(theta) * radius, vertical, Math.sin(theta) * radius],
      tint, size,
      light: Math.min(1, (bright > .996 ? .86 : (.14 + Math.pow(random(), 2) * .56) * density) * (arm % 2 && !core ? .62 : 1)),
      seed: random(),
    };
  });
}

export function skyGeometry(count: number) {
  const random = seededRandom(1776);
  return geometryFrom(count, () => {
    const height = random() * 2 - 1;
    const heading = random() * Math.PI * 2;
    const sphere = 46 + random() * 32;
    const circle = Math.sqrt(1 - height * height) * sphere;
    const bright = random();
    const tone = random();
    return {
      at: [circle * Math.cos(heading), height * sphere, circle * Math.sin(heading)],
      tint: tone > .85 ? [1, .77, .68] : [.65 + tone * .32, .72 + tone * .24, 1],
      size: bright > .95 ? 3.1 + random() * 4.5 : .75 + random() * 1.5,
      light: .21 + Math.pow(bright, 3) * .73,
      seed: random(),
    };
  });
}
