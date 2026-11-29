export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function gaussian(random: () => number) {
  return Math.sqrt(-2 * Math.log(Math.max(0.000001, random()))) * Math.cos(2 * Math.PI * random());
}
