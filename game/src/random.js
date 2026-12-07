// random.js — a tiny seeded RNG (mulberry32) plus the small helpers the
// game uses for deterministic-looking variation: dust drift, poster tilt,
// seat wear. A seed keeps a staged screenshot reproducible.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Pick one element from an array with a seeded RNG.
export function pick(rng, array) {
  return array[Math.floor(rng() * array.length)];
}

// A stable per-scene jitter value: same input, same output, every load.
export function jitter(seed, index, amount) {
  const rng = mulberry32(seed * 1000 + index);
  return (rng() - 0.5) * 2 * amount;
}
