// Deterministic, Map/LRU-cached offscreen procedural texture generators.
// Zero Math.random(). All textures tile cleanly or carry organic world fiber detail.

import { rngFrom, fbm2D, periodicNoise2D, clamp, hashString } from './seeded.js';

const MAX_CACHE_ENTRIES = 64;
const textureCache = new Map();

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  throw new Error('No Canvas backend available for texture generation');
}

function getCached(key, factory) {
  if (textureCache.has(key)) {
    const hit = textureCache.get(key);
    // Refresh insertion order for LRU behavior
    textureCache.delete(key);
    textureCache.set(key, hit);
    return hit;
  }
  const value = factory();
  textureCache.set(key, value);
  if (textureCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = textureCache.keys().next().value;
    textureCache.delete(oldestKey);
  }
  return value;
}

export function clearTextureCache() {
  textureCache.clear();
}

function hexToRgbTuple(hex) {
  const clean = String(hex || '#f0e6d2').replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function cacheKey(name, w, h, opts) {
  return `${name}|${w}x${h}|${JSON.stringify(opts || {})}`;
}

/**
 * Tile a texture seamlessly within (x, y, w, h) locked to an optional world scroll offset.
 */
export function tileTexture(ctx, tex, x, y, w, h, alpha = 1, scrollOffsetX = 0, scrollOffsetY = 0) {
  if (!tex || tex.width <= 0 || tex.height <= 0) return;
  const tw = tex.width;
  const th = tex.height;
  const ox = ((scrollOffsetX % tw) + tw) % tw;
  const oy = ((scrollOffsetY % th) + th) % th;
  const startX = x - ox;
  const startY = y - oy;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let py = startY; py < y + h; py += th) {
    for (let px = startX; px < x + w; px += tw) {
      ctx.drawImage(tex, px, py);
    }
  }
  ctx.restore();
}

/**
 * Warm archival rag paper with soft mottling, fibers, and mineral foxing specks.
 */
export function createPaperTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('paper', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 101;
    const baseHex = opts.baseColor ?? '#f0e6d2';
    const grain = opts.grain ?? 14;
    const fibers = opts.fibers ?? Math.round((w * h) / 720);
    const [br, bg, bb] = hexToRgbTuple(baseHex);

    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n1 = periodicNoise2D(x / 64, y / 64, Math.max(1, w / 64), Math.max(1, h / 64), seed);
        const n2 = periodicNoise2D(x / 16, y / 16, Math.max(1, w / 16), Math.max(1, h / 16), seed + 17);
        const fine = (rng.next() - 0.5) * grain;
        const delta = (n1 - 0.5) * 18 + (n2 - 0.5) * 9 + fine;
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.94, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.82, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle paper fibers
    for (let i = 0; i < fibers; i++) {
      const fx = rng.float(0, w);
      const fy = rng.float(0, h);
      const len = rng.float(6, 22);
      const ang = rng.float(0, Math.PI * 2);
      const light = rng.chance(0.45);
      ctx.strokeStyle = light
        ? `rgba(255, 250, 236, ${rng.float(0.08, 0.2).toFixed(3)})`
        : `rgba(116, 92, 62, ${rng.float(0.04, 0.12).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.5, 1.1);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(
        fx + Math.cos(ang + 0.3) * len * 0.5,
        fy + Math.sin(ang + 0.3) * len * 0.5,
        fx + Math.cos(ang) * len,
        fy + Math.sin(ang) * len
      );
      ctx.stroke();
    }

    // Occasional soft age specks
    const specks = Math.round((w * h) / 4500);
    for (let i = 0; i < specks; i++) {
      const sx = rng.float(0, w);
      const sy = rng.float(0, h);
      const r = rng.float(0.5, 1.8);
      ctx.fillStyle = `rgba(112, 82, 48, ${rng.float(0.05, 0.16).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });
}

/**
 * Chinese Xuan paper (宣纸). raw=true yields fibrous absorbent ShengXuan (八大山人);
 * raw=false yields warm smooth aged ShuXuan (唐/宋/明).
 */
export function createXuanPaperTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('xuan', w, h, opts);
  return getCached(key, () => {
    const raw = opts.raw ?? false;
    const seed = opts.seed ?? (raw ? 309 : 304);
    const baseHex = opts.baseColor ?? (raw ? '#efe7d5' : '#e6d6b4');
    const [br, bg, bb] = hexToRgbTuple(baseHex);

    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      const laid = Math.sin(y * 1.15) * (raw ? 2.5 : 1.5);
      for (let x = 0; x < w; x++) {
        const cloud = periodicNoise2D(x / 80, y / 80, Math.max(1, w / 80), Math.max(1, h / 80), seed);
        const micro = periodicNoise2D(x / 18, y / 18, Math.max(1, w / 18), Math.max(1, h / 18), seed + 41);
        const delta = (cloud - 0.5) * (raw ? 18 : 22) + (micro - 0.5) * 10 + laid + (rng.next() - 0.5) * (raw ? 11 : 7);
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.92, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.78, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Long bamboo/mulberry fibers characteristic of Xuan paper
    const count = Math.round((w * h) / (raw ? 240 : 480));
    for (let i = 0; i < count; i++) {
      const fx = rng.float(0, w);
      const fy = rng.float(0, h);
      const len = rng.float(raw ? 14 : 9, raw ? 46 : 26);
      const ang = rng.float(-0.45, 0.45) + (rng.chance(0.25) ? Math.PI * 0.5 : 0);
      const pale = rng.chance(0.6);
      ctx.strokeStyle = pale
        ? `rgba(255, 252, 242, ${rng.float(0.1, raw ? 0.28 : 0.16).toFixed(3)})`
        : `rgba(128, 102, 68, ${rng.float(0.03, raw ? 0.12 : 0.08).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.45, raw ? 1.25 : 0.85);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      const bend = rng.range(-5, 5);
      ctx.quadraticCurveTo(
        fx + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
        fy + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
        fx + Math.cos(ang) * len,
        fy + Math.sin(ang) * len
      );
      ctx.stroke();
    }

    // Subtle tea-aged water blooms
    const blooms = raw ? 3 : 6;
    for (let i = 0; i < blooms; i++) {
      const bx = rng.float(0, w);
      const by = rng.float(0, h);
      const r = rng.float(w * 0.08, w * 0.28);
      const g = ctx.createRadialGradient(bx, by, r * 0.1, bx, by, r);
      g.addColorStop(0, 'rgba(166, 130, 82, 0.0)');
      g.addColorStop(0.75, 'rgba(150, 114, 68, 0.045)');
      g.addColorStop(1, 'rgba(150, 114, 68, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });
}

/**
 * Woven aged silk (绢本) texture with crisp warp/weft threads (Tang Baimiao / Qingming / Song).
 */
export function createSilkTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('silk', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 406;
    const baseHex = opts.baseColor ?? '#ddc496';
    const [br, bg, bb] = hexToRgbTuple(baseHex);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      const weftVar = Math.sin(y * 1.57) * 4.5 + (periodicNoise2D(0, y / 24, 1, Math.max(1, h / 24), seed + 5) - 0.5) * 6;
      for (let x = 0; x < w; x++) {
        const warpVar = Math.sin(x * 1.57) * 4.5 + (periodicNoise2D(x / 24, 0, Math.max(1, w / 24), 1, seed + 11) - 0.5) * 6;
        const weave = ((x + y) & 1) ? 2.2 : -2.2;
        const stain = (periodicNoise2D(x / 96, y / 96, Math.max(1, w / 96), Math.max(1, h / 96), seed) - 0.5) * 26;
        const delta = warpVar * 0.55 + weftVar * 0.55 + weave + stain + (rng.next() - 0.5) * 5;
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.9, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.72, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle silk sheen threads
    const step = 4;
    ctx.lineWidth = 0.7;
    for (let y = 0; y < h; y += step) {
      if (rng.chance(0.45)) {
        ctx.strokeStyle = `rgba(255, 240, 204, ${rng.float(0.03, 0.09).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }
    }
    for (let x = 0; x < w; x += step) {
      if (rng.chance(0.35)) {
        ctx.strokeStyle = `rgba(115, 82, 42, ${rng.float(0.025, 0.07).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
    }
    return canvas;
  });
}

/**
 * Egyptian papyrus & lime fresco substrate with perpendicular reed strips.
 */
export function createPapyrusTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('papyrus', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 202;
    const baseHex = opts.baseColor ?? '#e5cfa0';
    const [br, bg, bb] = hexToRgbTuple(baseHex);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const rng = rngFrom(seed);

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    // Horizontal & vertical laminated reed strips
    const stripW = 24;
    for (let y = 0; y < h; y += stripW) {
      const shade = rng.range(-10, 10);
      ctx.fillStyle = `rgb(${clamp(br + shade, 0, 255) | 0}, ${clamp(bg + shade * 0.9, 0, 255) | 0}, ${clamp(bb + shade * 0.75, 0, 255) | 0})`;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(0, y, w, stripW - 1);
      ctx.fillStyle = 'rgba(110, 78, 38, 0.14)';
      ctx.fillRect(0, y + stripW - 1, w, 1);
    }
    for (let x = 0; x < w; x += stripW) {
      const shade = rng.range(-12, 12);
      ctx.fillStyle = `rgb(${clamp(br + shade, 0, 255) | 0}, ${clamp(bg + shade * 0.9, 0, 255) | 0}, ${clamp(bb + shade * 0.75, 0, 255) | 0})`;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x, 0, stripW - 1, h);
      ctx.fillStyle = 'rgba(110, 78, 38, 0.12)';
      ctx.fillRect(x + stripW - 1, 0, 1, h);
    }
    ctx.globalAlpha = 1;

    // Fine reed veins
    for (let i = 0; i < Math.round((w * h) / 280); i++) {
      const horiz = rng.chance(0.5);
      const sx = rng.float(0, w);
      const sy = rng.float(0, h);
      const len = rng.float(18, 64);
      ctx.strokeStyle = rng.chance(0.55)
        ? `rgba(128, 90, 44, ${rng.float(0.05, 0.16).toFixed(3)})`
        : `rgba(255, 245, 214, ${rng.float(0.05, 0.14).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.5, 1.2);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(horiz ? sx + len : sx + rng.range(-1.5, 1.5), horiz ? sy + rng.range(-1.5, 1.5) : sy + len);
      ctx.stroke();
    }

    // Lime plaster scuffs
    for (let i = 0; i < Math.round((w * h) / 3600); i++) {
      ctx.fillStyle = `rgba(98, 68, 34, ${rng.float(0.05, 0.15).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(rng.float(0, w), rng.float(0, h), rng.float(0.7, 2.2), 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });
}

/**
 * Weathered Sahara ochre sandstone rock wall with mineral strata, pits, and hairline fissures.
 */
export function createRockWallTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('rock', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 111;
    const baseHex = opts.baseColor ?? '#b98252';
    const [br, bg, bb] = hexToRgbTuple(baseHex);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const strata = fbm2D(x * 0.008, y * 0.032, seed, 4, 0.55, 2.1);
        const bumps = fbm2D(x * 0.045, y * 0.045, seed + 37, 3, 0.5, 2.0);
        const grit = (rng.next() - 0.5) * 20;
        const delta = (strata - 0.5) * 58 + (bumps - 0.5) * 34 + grit;
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta * 1.05, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.85, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.62, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle rock fracture crevices
    const cracks = opts.cracks ?? 9;
    for (let i = 0; i < cracks; i++) {
      let cx = rng.float(0, w);
      let cy = rng.float(0, h);
      let ang = rng.float(-0.4, Math.PI + 0.4);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const steps = rng.int(6, 16);
      for (let s = 0; s < steps; s++) {
        ang += rng.range(-0.45, 0.45);
        const len = rng.float(10, 26);
        cx += Math.cos(ang) * len;
        cy += Math.sin(ang) * len;
        ctx.lineTo(cx, cy);
      }
      ctx.strokeStyle = `rgba(54, 30, 18, ${rng.float(0.14, 0.34).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.9, 2.4);
      ctx.stroke();

      ctx.strokeStyle = `rgba(232, 188, 134, ${rng.float(0.08, 0.2).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.save();
      ctx.translate(1.2, 1.2);
      ctx.stroke();
      ctx.restore();
    }

    // Mineral speckles
    for (let i = 0; i < Math.round((w * h) / 1000); i++) {
      const dark = rng.chance(0.55);
      ctx.fillStyle = dark
        ? `rgba(60, 32, 18, ${rng.float(0.08, 0.22).toFixed(3)})`
        : `rgba(244, 212, 168, ${rng.float(0.06, 0.16).toFixed(3)})`;
      ctx.fillRect(rng.float(0, w), rng.float(0, h), rng.float(1, 2.8), rng.float(1, 2.2));
    }
    return canvas;
  });
}

/**
 * Maya amate bark paper texture with coarse organic cellulose strands.
 */
export function createBarkPaperTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('bark', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 707;
    const baseHex = opts.baseColor ?? '#d9c396';
    const [br, bg, bb] = hexToRgbTuple(baseHex);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const mottle = fbm2D(x * 0.02, y * 0.02, seed, 4, 0.52, 2.0);
        const streak = fbm2D(x * 0.09, y * 0.015, seed + 13, 3, 0.5, 2.2);
        const delta = (mottle - 0.5) * 34 + (streak - 0.5) * 26 + (rng.next() - 0.5) * 14;
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.9, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.72, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Coarse diagonal/beaten bark fibers
    for (let i = 0; i < Math.round((w * h) / 220); i++) {
      const fx = rng.float(0, w);
      const fy = rng.float(0, h);
      const len = rng.float(14, 48);
      const ang = rng.range(-0.6, 0.6) + (rng.chance(0.5) ? Math.PI * 0.5 : 0);
      ctx.strokeStyle = rng.chance(0.42)
        ? `rgba(248, 232, 194, ${rng.float(0.08, 0.22).toFixed(3)})`
        : `rgba(94, 62, 34, ${rng.float(0.06, 0.18).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.7, 2.0);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      ctx.stroke();
    }
    return canvas;
  });
}

/**
 * Japanese washi woodblock paper with subtle baren rub woodgrain & kozo strands.
 */
export function createWashiTexture(w = 512, h = 512, opts = {}) {
  const key = cacheKey('washi', w, h, opts);
  return getCached(key, () => {
    const seed = opts.seed ?? 1101;
    const baseHex = opts.baseColor ?? '#f2e6cc';
    const [br, bg, bb] = hexToRgbTuple(baseHex);
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(seed);

    for (let y = 0; y < h; y++) {
      const grain = Math.sin(y * 0.14 + fbm2D(0, y * 0.01, seed, 2) * 8) * 6;
      for (let x = 0; x < w; x++) {
        const cloud = periodicNoise2D(x / 64, y / 64, Math.max(1, w / 64), Math.max(1, h / 64), seed);
        const wood = fbm2D(x * 0.008, y * 0.065, seed + 59, 3, 0.5, 2.0);
        const delta = (cloud - 0.5) * 14 + (wood - 0.5) * 14 + grain * 0.55 + (rng.next() - 0.5) * 10;
        const idx = (y * w + x) * 4;
        d[idx] = clamp(br + delta, 0, 255);
        d[idx + 1] = clamp(bg + delta * 0.94, 0, 255);
        d[idx + 2] = clamp(bb + delta * 0.84, 0, 255);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Washi kozo fibers
    for (let i = 0; i < Math.round((w * h) / 360); i++) {
      const fx = rng.float(0, w);
      const fy = rng.float(0, h);
      const len = rng.float(10, 32);
      const ang = rng.float(0, Math.PI * 2);
      ctx.strokeStyle = rng.chance(0.65)
        ? `rgba(255, 250, 238, ${rng.float(0.12, 0.28).toFixed(3)})`
        : `rgba(118, 92, 58, ${rng.float(0.04, 0.1).toFixed(3)})`;
      ctx.lineWidth = rng.float(0.5, 1.3);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(
        fx + Math.cos(ang + 0.4) * len * 0.5,
        fy + Math.sin(ang + 0.4) * len * 0.5,
        fx + Math.cos(ang) * len,
        fy + Math.sin(ang) * len
      );
      ctx.stroke();
    }
    return canvas;
  });
}

/**
 * Deterministic vintage film grain overlay (alpha-blended monochrome grain + occasional dust).
 */
export function createFilmGrainTexture(w = 320, h = 180, opts = {}) {
  const frameSeed = opts.seed ?? 1922;
  const key = cacheKey('film', w, h, { frameSeed, density: opts.density ?? 0.5 });
  return getCached(key, () => {
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const rng = rngFrom(hashString(`film-${frameSeed}`));
    const alphaScale = opts.alpha ?? 54;

    for (let i = 0; i < d.length; i += 4) {
      const v = rng.next();
      const lum = v < 0.5 ? 16 : 240;
      const strength = Math.abs(v - 0.5) * 2;
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
      d[i + 3] = Math.round(strength * alphaScale);
    }
    ctx.putImageData(img, 0, 0);

    // Subtle film dust specks
    const dust = opts.dust ?? 18;
    for (let i = 0; i < dust; i++) {
      const dx = rng.float(0, w);
      const dy = rng.float(0, h);
      ctx.fillStyle = rng.chance(0.6) ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(dx, dy, rng.float(0.5, 1.4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle vertical emulsion scratches
    const scratches = opts.scratches ?? 2;
    for (let i = 0; i < scratches; i++) {
      const sx = rng.float(0, w);
      ctx.strokeStyle = rng.chance(0.5) ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.25)';
      ctx.lineWidth = rng.float(0.4, 0.9);
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + rng.range(-2, 2), h);
      ctx.stroke();
    }
    return canvas;
  });
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/**
 * Crisp 4x4 Bayer ordered dither tile canvas (for 2000s GIF / retro halftone shading).
 */
export function createOrderedDitherPattern(opts = {}) {
  const key = cacheKey('bayer', 0, 0, opts);
  return getCached(key, () => {
    const level = clamp(opts.level ?? 0.5, 0, 1);
    const cell = Math.max(1, Math.round(opts.scale ?? 2));
    const color = opts.color ?? '#000000';
    const bgColor = opts.bgColor ?? null;
    const size = 4 * cell;
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext('2d');
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, size, size);
    }
    ctx.fillStyle = color;
    const threshold = level * 16;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (BAYER_4X4[y][x] < threshold) {
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
    }
    return canvas;
  });
}

/**
 * Angled dot halftone pattern tile canvas.
 */
export function createHalftonePattern(opts = {}) {
  const key = cacheKey('halftone', 0, 0, opts);
  return getCached(key, () => {
    const cell = Math.max(4, Math.round(opts.cellSize ?? 12));
    const density = clamp(opts.density ?? 0.35, 0.05, 0.95);
    const color = opts.color ?? 'rgba(0,0,0,0.22)';
    const bgColor = opts.bgColor ?? null;
    const canvas = makeCanvas(cell * 2, cell * 2);
    const ctx = canvas.getContext('2d');
    if (bgColor) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    const r = Math.max(0.7, cell * 0.45 * Math.sqrt(density));
    ctx.fillStyle = color;
    const centers = [
      [cell * 0.5, cell * 0.5],
      [cell * 1.5, cell * 1.5],
    ];
    for (const [cx, cy] of centers) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  });
}
