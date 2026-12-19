// Deterministic pseudo-random, hashing, noise, interpolation, and easing utilities.
// Zero Math.random() anywhere in this module.

export function hashString(str) {
  const s = String(str ?? '');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function hashInts(...nums) {
  let h = 0x9e3779b9;
  for (let i = 0; i < nums.length; i++) {
    let k = (nums[i] | 0) >>> 0;
    k = Math.imul(k ^ (k >>> 16), 0x85ebca6b);
    k = Math.imul(k ^ (k >>> 13), 0xc2b2ae35);
    k = (k ^ (k >>> 16)) >>> 0;
    h ^= k + 0x9e3779b9 + ((h << 6) >>> 0) + (h >>> 2);
    h >>>= 0;
  }
  return h >>> 0;
}

export function normalizeSeed(seed) {
  if (typeof seed === 'string') return hashString(seed);
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    // Mix floats cleanly too so seeds like 1.5 and 1.7 diverge properly
    const i = Math.floor(seed);
    const f = Math.floor((seed - i) * 65536);
    return hashInts(i, f, 0x27d4eb2d);
  }
  return 0x12345678;
}

/**
 * Stateful PRNG closure (Mulberry32). Returns () => number in [0, 1).
 */
export function mulberry32(seed) {
  let a = typeof seed === 'string' || typeof seed === 'number' && !Number.isInteger(seed)
    ? normalizeSeed(seed)
    : (seed | 0) >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pure stateless hash returning a deterministic float in [0, 1) for a given seed.
 */
export function seededRandom(seed) {
  const s = normalizeSeed(seed);
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Ergonomic deterministic RNG object for procedural drawing loops.
 */
export function rngFrom(seed) {
  const next = mulberry32(normalizeSeed(seed));
  return {
    next,
    float(min = 0, max = 1) {
      return min + (max - min) * next();
    },
    range(min = -1, max = 1) {
      return min + (max - min) * next();
    },
    int(min, maxInclusive) {
      const lo = Math.ceil(min);
      const hi = Math.floor(maxInclusive);
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    chance(p = 0.5) {
      return next() < p;
    },
    sign() {
      return next() < 0.5 ? -1 : 1;
    },
    pick(arr) {
      if (!arr || arr.length === 0) return undefined;
      return arr[Math.floor(next() * arr.length)];
    },
    gaussian(mean = 0, std = 1) {
      const u1 = Math.max(1e-7, next());
      const u2 = next();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      return mean + z * std;
    },
    fork(subSeed) {
      return rngFrom(hashInts(normalizeSeed(seed), normalizeSeed(subSeed)));
    },
  };
}

export function clamp(v, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function invLerp(a, b, v) {
  if (a === b) return 0;
  return (v - a) / (b - a);
}

export function remap(v, inMin, inMax, outMin, outMax, clamped = false) {
  const u = invLerp(inMin, inMax, v);
  const t = clamped ? clamp(u, 0, 1) : u;
  return lerp(outMin, outMax, t);
}

export function wrap(v, mod) {
  if (mod === 0) return 0;
  return ((v % mod) + mod) % mod;
}

export function pingPong(t, len = 1) {
  if (len <= 0) return 0;
  const u = wrap(t, len * 2);
  return u <= len ? u : len * 2 - u;
}

export function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function gridNoise(ix, iy, seedInt) {
  return (hashInts(ix, iy, seedInt) >>> 0) / 4294967296;
}

/**
 * Smooth 2D value noise in [0, 1].
 */
export function valueNoise2D(x, y, seed = 0) {
  const s = normalizeSeed(seed);
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = gridNoise(ix, iy, s);
  const b = gridNoise(ix + 1, iy, s);
  const c = gridNoise(ix, iy + 1, s);
  const d = gridNoise(ix + 1, iy + 1, s);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

/**
 * Tileable periodic 2D value noise in [0, 1] over period (periodX, periodY).
 */
export function periodicNoise2D(x, y, periodX, periodY, seed = 0) {
  const s = normalizeSeed(seed);
  const px = Math.max(1, Math.round(periodX));
  const py = Math.max(1, Math.round(periodY));
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const x0 = wrap(ix, px);
  const x1 = wrap(ix + 1, px);
  const y0 = wrap(iy, py);
  const y1 = wrap(iy + 1, py);

  const a = gridNoise(x0, y0, s);
  const b = gridNoise(x1, y0, s);
  const c = gridNoise(x0, y1, s);
  const d = gridNoise(x1, y1, s);

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

/**
 * Fractal Brownian Motion in [0, 1].
 */
export function fbm2D(x, y, seed = 0, octaves = 4, persistence = 0.5, lacunarity = 2.0) {
  const s = normalizeSeed(seed);
  let total = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise2D(x * freq, y * freq, hashInts(s, i)) * amp;
    norm += amp;
    amp *= persistence;
    freq *= lacunarity;
  }
  return norm > 0 ? total / norm : 0;
}

// Easing curves (input t typically in [0, 1])
export function easeInQuad(t) {
  const u = clamp(t, 0, 1);
  return u * u;
}

export function easeOutQuad(t) {
  const u = clamp(t, 0, 1);
  return 1 - (1 - u) * (1 - u);
}

export function easeInOutQuad(t) {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
}

export function easeInCubic(t) {
  const u = clamp(t, 0, 1);
  return u * u * u;
}

export function easeOutCubic(t) {
  const u = clamp(t, 0, 1);
  return 1 - Math.pow(1 - u, 3);
}

export function easeInOutCubic(t) {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeInOutSine(t) {
  const u = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * u) - 1) / 2;
}

export function easeOutBack(t, overshoot = 1.70158) {
  const u = clamp(t, 0, 1);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + overshoot * Math.pow(u - 1, 2);
}

export function easeOutElastic(t) {
  const u = clamp(t, 0, 1);
  if (u === 0 || u === 1) return u;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * c4) + 1;
}
