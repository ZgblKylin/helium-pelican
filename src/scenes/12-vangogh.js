// Scene 12: Van Gogh — The Starry Night (1889)
// Deep cobalt/Prussian impasto sky, swirling nebula vortices strictly synced 1:1
// clockwise with the bicycle wheel rotation, sleeping village & steeple, flaming cypresses,
// swirling impasto country road, and oil-stroke pelican & bicycle with luminous halo separation.
// Pure deterministic rendering.

import { GROUND_Y, WHEEL_R } from '../beat.js';
import { SPOKES } from '../rig.js';
import {
  rngFrom,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
} from '../kit/seeded.js';
import {
  rgba,
  mixColor,
  drawParallaxLayer,
} from '../kit/draw.js';

const PALETTE = {
  prussianDeep: '#091633',
  prussian: '#0f2552',
  indigo: '#152f66',
  cobalt: '#1f4f9c',
  ultramarine: '#295db0',
  cerulean: '#4a88c4',
  glacier: '#89bad9',
  ivory: '#f6f0d8',
  cream: '#f0df9c',
  chrome: '#f4c531',
  chromeBright: '#ffe169',
  amber: '#e39627',
  ochre: '#c78c32',
  sienna: '#8f5222',
  viridian: '#1e6e58',
  cypressDeep: '#0a1c17',
  cypressMid: '#163c29',
  cypressOlive: '#3f6331',
  villageDark: '#101d35',
  windowGlow: '#ffd45e',
};

const SKY_BLUES = [
  PALETTE.prussian,
  PALETTE.indigo,
  PALETTE.cobalt,
  PALETTE.ultramarine,
  PALETTE.cerulean,
  PALETTE.glacier,
];

const VORTEX_PALETTE = [
  PALETTE.cobalt,
  PALETTE.ultramarine,
  PALETTE.cerulean,
  PALETTE.glacier,
  PALETTE.ivory,
  PALETTE.cream,
];

// ---------- Safe offscreen oil-canvas texture cache (graceful fallback in headless Node) ----------

let cachedOilTile = null;
let oilTileAttempted = false;

function getImpastoSkyTile() {
  if (oilTileAttempted) return cachedOilTile;
  oilTileAttempted = true;
  let canvas = null;
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(512, 512);
  }
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const w = canvas.width;
  const h = canvas.height;
  const rng = rngFrom(188901);

  ctx.fillStyle = PALETTE.prussian;
  ctx.fillRect(0, 0, w, h);

  ctx.lineCap = 'round';
  // Dense tiled directional short oil brushstrokes with slight wave flow
  for (let i = 0; i < 2400; i++) {
    const x = rng.float(0, w);
    const y = rng.float(0, h);
    const wave = Math.sin((x / w) * Math.PI * 4 + (y / h) * Math.PI * 2) * 0.28;
    const ang = wave + rng.range(-0.18, 0.18);
    const len = rng.float(14, 34);
    const thick = rng.float(3.0, 6.8);
    const shade = fbm2D((x / w) * 6, (y / h) * 6, 1889, 2);
    const colIdx = clamp(Math.floor(shade * SKY_BLUES.length + rng.range(-0.6, 0.6)), 0, SKY_BLUES.length - 1);
    const col = SKY_BLUES[colIdx];
    const alpha = rng.float(0.32, 0.72);
    const dx = Math.cos(ang) * len * 0.5;
    const dy = Math.sin(ang) * len * 0.5;

    ctx.strokeStyle = rgba(col, alpha);
    ctx.lineWidth = thick;
    for (const ox of [0, -w, w]) {
      if (x + ox + dx < -40 || x + ox - dx > w + 40) continue;
      ctx.beginPath();
      ctx.moveTo(x + ox - dx, y - dy);
      ctx.lineTo(x + ox + dx, y + dy);
      ctx.stroke();
    }
    // Thin raised impasto highlight edge on bright strokes
    if (colIdx >= 3 && rng.chance(0.45)) {
      ctx.strokeStyle = rgba(PALETTE.ivory, 0.14);
      ctx.lineWidth = thick * 0.28;
      ctx.beginPath();
      ctx.moveTo(x - dx, y - dy - thick * 0.22);
      ctx.lineTo(x + dx, y + dy - thick * 0.22);
      ctx.stroke();
    }
  }

  cachedOilTile = canvas;
  return cachedOilTile;
}

// ---------- Precomputed deterministic geometry & impasto stroke arrays ----------

function buildSkyRibbons() {
  const ribbons = [];
  const rng = rngFrom(188912);
  // Span full parallax bleed [-1380, 2380]
  for (let row = 0; row < 20; row++) {
    const baseY = 30 + row * 28 + rng.range(-10, 10);
    const freq1 = rng.float(0.0032, 0.0056);
    const freq2 = rng.float(0.007, 0.0115);
    const amp1 = rng.float(18, 44);
    const amp2 = rng.float(8, 22);
    const phase = rng.float(0, Math.PI * 2);
    const colA = SKY_BLUES[clamp(Math.floor(row / 3.8), 0, SKY_BLUES.length - 1)];
    const colB = SKY_BLUES[clamp(Math.floor(row / 3.8) + 1, 0, SKY_BLUES.length - 1)];
    const strokes = [];
    for (let x = -1380; x <= 2380; x += rng.float(22, 34)) {
      const y = baseY + Math.sin(x * freq1 + phase) * amp1 + Math.cos(x * freq2 - phase * 0.6) * amp2;
      const dy = Math.cos(x * freq1 + phase) * amp1 * freq1 - Math.sin(x * freq2 - phase * 0.6) * amp2 * freq2;
      const ang = Math.atan2(dy, 1);
      const len = rng.float(16, 28);
      const lw = rng.float(4.0, 7.6);
      const col = rng.chance(0.55) ? colA : colB;
      strokes.push({
        x,
        y,
        ang,
        len,
        lw,
        col: rng.chance(0.14) ? PALETTE.ivory : col,
        alpha: rng.float(0.32, 0.68),
      });
    }
    ribbons.push(strokes);
  }
  return ribbons;
}

function buildVortexStrokes(outerR, armCount, seed, hasGoldCore) {
  const rng = rngFrom(seed);
  const strokes = [];
  const rings = Math.max(5, Math.round(outerR / 19));

  for (let rIdx = 0; rIdx < rings; rIdx++) {
    const frac = (rIdx + 0.55) / rings;
    const baseR = outerR * frac;
    const strokesOnRing = Math.max(8, Math.round((Math.PI * 2 * baseR) / 22));
    for (let i = 0; i < strokesOnRing; i++) {
      const t = i / strokesOnRing;
      const baseAngle = t * Math.PI * 2 + frac * 3.1;
      const r = baseR + Math.sin(t * Math.PI * 2 * armCount + frac * 4.5) * (6 + frac * 8);
      const x = Math.cos(baseAngle) * r;
      const y = Math.sin(baseAngle) * r;
      // Tangential spiral tilt (slightly inward so arms read as unmistakable vortex)
      const tangAngle = baseAngle + Math.PI * 0.5 + 0.24 * (1 - frac * 0.35);
      const len = clamp(rng.float(14, 24) * (0.55 + frac * 0.6), 9, 28);
      const lw = clamp(rng.float(3.6, 6.8) * (0.65 + frac * 0.45), 2.8, 7.8);

      // Organize color bands into luminous spiral arms so clockwise rotation is crystal-clear!
      const armWave = Math.sin(baseAngle * armCount - frac * 4.8);
      let col;
      if (hasGoldCore && frac < 0.28) {
        col = armWave > 0 ? PALETTE.chromeBright : PALETTE.cream;
      } else if (armWave > 0.55) {
        col = frac < 0.7 ? PALETTE.ivory : PALETTE.glacier;
      } else if (armWave > 0.05) {
        col = PALETTE.cerulean;
      } else if (armWave > -0.45) {
        col = PALETTE.ultramarine;
      } else {
        col = PALETTE.prussian;
      }

      // Faint gold rim glint along primary spiral arm for joyful wheel-to-sky echo
      if (hasGoldCore && armWave > 0.78 && frac > 0.35 && frac < 0.85 && rng.chance(0.45)) {
        col = PALETTE.cream;
      }

      strokes.push({
        x,
        y,
        ang: tangAngle,
        len,
        lw,
        col,
        alpha: rng.float(0.68, 0.96),
      });
    }
  }

  // Distinct bright cream/gold radial reference spiral streak (matches wheel's brass marker spoke!)
  const marker = [];
  for (let s = 0; s < 14; s++) {
    const f = (s + 0.5) / 14;
    const mr = outerR * (0.14 + f * 0.82);
    const ma = f * 2.1;
    marker.push({
      x: Math.cos(ma) * mr,
      y: Math.sin(ma) * mr,
      ang: ma + Math.PI * 0.5 + 0.22,
      len: 16 + f * 10,
      lw: 4.8 + (1 - f) * 2.2,
      col: s % 2 === 0 ? PALETTE.chromeBright : PALETTE.ivory,
      alpha: 0.92,
    });
  }

  return { strokes, marker };
}

function buildStarHalo(radius, seed) {
  const rng = rngFrom(seed);
  const strokes = [];
  const rings = Math.max(3, Math.round(radius / 17));
  for (let ri = 0; ri < rings; ri++) {
    const f = (ri + 1) / rings;
    const r = radius * f;
    const count = Math.max(6, Math.round((Math.PI * 2 * r) / 16));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ri * 0.27;
      const col = f < 0.34
        ? PALETTE.chromeBright
        : f < 0.62
          ? (i % 3 === 0 ? PALETTE.ivory : PALETTE.chrome)
          : f < 0.85
            ? (i % 2 === 0 ? PALETTE.cream : PALETTE.glacier)
            : PALETTE.cerulean;
      strokes.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        ang: a + Math.PI * 0.5 + 0.08,
        len: clamp(rng.float(9, 15) * (0.65 + f * 0.55), 7, 18),
        lw: clamp(rng.float(3.2, 5.2), 2.8, 5.8),
        col,
        alpha: lerp(0.95, 0.62, f),
      });
    }
  }
  return strokes;
}

function groupStrokesByStyle(strokes) {
  const map = new Map();
  for (let i = 0; i < strokes.length; i++) {
    const s = strokes[i];
    const lwQ = Math.max(2, Math.round(s.lw));
    const aQ = Math.round((s.alpha ?? 0.9) * 10) / 10;
    const key = `${s.col}|${lwQ}|${aQ}`;
    let bucket = map.get(key);
    if (!bucket) {
      bucket = { col: s.col, lw: lwQ, alpha: aQ, segs: [] };
      map.set(key, bucket);
    }
    const dx = Math.cos(s.ang) * s.len * 0.5;
    const dy = Math.sin(s.ang) * s.len * 0.5;
    const x = s.x ?? s.dx ?? 0;
    const y = s.y ?? s.dy ?? 0;
    bucket.segs.push(x - dx, y - dy, x + dx, y + dy);
  }
  return Array.from(map.values());
}

function drawBatchedStrokes(ctx, buckets, ox = 0, oy = 0, cullMinX = -Infinity, cullMaxX = Infinity) {
  const prevAlpha = ctx.globalAlpha;
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    ctx.strokeStyle = b.col;
    ctx.lineWidth = b.lw;
    ctx.globalAlpha = prevAlpha * b.alpha;
    ctx.beginPath();
    const segs = b.segs;
    let drawn = false;
    for (let j = 0; j < segs.length; j += 4) {
      const x1 = segs[j] + ox;
      if (x1 < cullMinX || x1 > cullMaxX) continue;
      ctx.moveTo(x1, segs[j + 1] + oy);
      ctx.lineTo(segs[j + 2] + ox, segs[j + 3] + oy);
      drawn = true;
    }
    if (drawn) ctx.stroke();
  }
  ctx.globalAlpha = prevAlpha;
}

const SKY_RIBBON_BATCHES = groupStrokesByStyle(buildSkyRibbons().flat());

// Giant swirling Starry Night vortices spanning [-1100, 2100] in parallax coords
const VORTICES = [
  { x: -940, y: 215, r: 155, arms: 2, phase: 0.4, gold: true, data: buildVortexStrokes(155, 2, 1201, true) },
  { x: -450, y: 310, r: 118, arms: 2, phase: 1.9, gold: false, data: buildVortexStrokes(118, 2, 1202, false) },
  { x: 65, y: 195, r: 145, arms: 2, phase: 1.1, gold: true, data: buildVortexStrokes(145, 2, 1203, true) },
  { x: 605, y: 268, r: 235, arms: 3, phase: 0.0, gold: true, data: buildVortexStrokes(235, 3, 1204, true) },
  { x: 935, y: 355, r: 108, arms: 2, phase: 2.3, gold: false, data: buildVortexStrokes(108, 2, 1205, false) },
  { x: 1495, y: 270, r: 168, arms: 2, phase: 0.7, gold: true, data: buildVortexStrokes(168, 2, 1206, true) },
  { x: 1940, y: 198, r: 148, arms: 2, phase: 2.9, gold: true, data: buildVortexStrokes(148, 2, 1207, true) },
].map((v) => ({
  ...v,
  strokeBatches: groupStrokesByStyle(v.data.strokes),
  markerBatches: groupStrokesByStyle(v.data.marker),
}));

// Chrome-yellow stars with concentric rotating impasto halos
const STARS = [
  { x: -1120, y: 110, r: 44, core: 11, phase: 0.3, halo: buildStarHalo(44, 1301) },
  { x: -720, y: 95, r: 52, core: 13, phase: 1.2, halo: buildStarHalo(52, 1302) },
  { x: -245, y: 122, r: 46, core: 11, phase: 2.1, halo: buildStarHalo(46, 1303) },
  { x: -45, y: 392, r: 48, core: 12, phase: 0.8, halo: buildStarHalo(48, 1304) },
  { x: 255, y: 96, r: 58, core: 14, phase: 1.7, halo: buildStarHalo(58, 1305) },
  { x: 355, y: 360, r: 42, core: 10, phase: 2.8, halo: buildStarHalo(42, 1306) },
  { x: 790, y: 96, r: 50, core: 12, phase: 0.5, halo: buildStarHalo(50, 1307) },
  { x: 965, y: 142, r: 38, core: 9, phase: 1.9, halo: buildStarHalo(38, 1308) },
  { x: 845, y: 462, r: 66, core: 16, phase: 0.0, halo: buildStarHalo(66, 1309) }, // Bright Venus above steeple/hills
  { x: 1355, y: 430, r: 52, core: 12, phase: 2.4, halo: buildStarHalo(52, 1310) },
  { x: 1695, y: 105, r: 48, core: 11, phase: 1.1, halo: buildStarHalo(48, 1311) },
  { x: 2110, y: 340, r: 54, core: 13, phase: 0.6, halo: buildStarHalo(54, 1312) },
].map((s) => ({
  ...s,
  haloBatches: groupStrokesByStyle(s.halo),
}));

const MOON_POS = { x: 1190, y: 168, r: 102 };
const MOON_HALO_BATCHES = groupStrokesByStyle(
  buildStarHalo(MOON_POS.r, 1400).map((d, i) => ({
    ...d,
    len: d.len * 1.15,
    lw: d.lw * 1.18,
    col: i % 5 === 0 ? PALETTE.amber : d.col,
  }))
);

// Far village cottages across parallax [-1150, 2150]
function buildVillage() {
  const rng = rngFrom(188955);
  const houses = [];
  const clusters = [-920, -390, 280, 915, 1520, 1980];
  for (const cx of clusters) {
    const count = cx === 915 ? 9 : rng.int(4, 6);
    for (let i = 0; i < count; i++) {
      const hx = cx + (i - count * 0.5) * rng.float(34, 48) + rng.range(-8, 8);
      const hw = rng.float(24, 44);
      const hh = rng.float(22, 42);
      const roofH = rng.float(14, 24);
      const winCount = rng.int(1, 3);
      const wins = [];
      for (let w = 0; w < winCount; w++) {
        wins.push({
          ox: (w + 0.5) / winCount - 0.5,
          oy: rng.float(0.28, 0.62),
          lit: rng.chance(0.76),
        });
      }
      houses.push({
        x: hx,
        baseY: 718 + rng.range(-12, 18),
        w: hw,
        h: hh,
        roofH,
        tilt: rng.range(-0.04, 0.04),
        bodyCol: rng.chance(0.5) ? '#152746' : '#1b3154',
        roofCol: rng.chance(0.5) ? '#0b1830' : '#263858',
        wins,
      });
    }
  }
  return houses;
}

const VILLAGE_HOUSES = buildVillage();

// Flame-like cypress trees locked to 1.0x world space (framing pelican cleanly at local=3.0)
function buildCypressData() {
  const rng = rngFrom(188977);
  const trees = [
    { x: -1020, baseY: 830, h: 430, w: 72 },
    { x: -720, baseY: 834, h: 355, w: 60 },
    { x: -245, baseY: 830, h: 490, w: 84 }, // Hero left flame cypress
    { x: -158, baseY: 832, h: 345, w: 58 },
    { x: 1090, baseY: 830, h: 470, w: 78 }, // Hero right flame cypress
    { x: 1175, baseY: 832, h: 325, w: 56 },
    { x: 1580, baseY: 830, h: 410, w: 68 },
    { x: 1940, baseY: 832, h: 390, w: 66 },
  ];
  return trees.map((t, idx) => {
    const strokes = [];
    const layers = 110 + (idx % 2) * 35;
    for (let i = 0; i < layers; i++) {
      const f = rng.float(0, 1); // 0 bottom, 1 flame tip
      const halfW = t.w * (1 - Math.pow(f, 0.92)) * (0.48 + 0.35 * Math.sin(f * Math.PI));
      const spineBend = Math.sin(f * Math.PI * 2.2 + idx) * (10 + f * 18);
      const x = t.x + spineBend + rng.range(-halfW, halfW);
      const y = t.baseY - f * t.h;
      const swayAng = -Math.PI * 0.5 + Math.cos(f * Math.PI * 2.2 + idx) * 0.28 + rng.range(-0.22, 0.22);
      const len = lerp(34, 18, f) * rng.float(0.8, 1.25);
      const lw = lerp(8.5, 3.8, f) * rng.float(0.85, 1.2);
      const edgeSide = (x - (t.x + spineBend)) / Math.max(8, halfW);
      let col = PALETTE.cypressDeep;
      if (rng.chance(0.45)) col = PALETTE.cypressMid;
      if (edgeSide > 0.45 && rng.chance(0.62)) col = PALETTE.cypressOlive;
      else if (edgeSide < -0.5 && rng.chance(0.45)) col = '#1b415a';
      else if (edgeSide > 0.65 && rng.chance(0.28)) col = '#6d7033';
      strokes.push({
        dx: x - t.x,
        dy: y - t.baseY,
        ang: swayAng,
        len,
        lw,
        col,
        f,
      });
    }
    return { ...t, strokes };
  });
}

const CYPRESS_TREES = buildCypressData().map((t) => ({
  ...t,
  strokeBatches: groupStrokesByStyle(t.strokes.map((s) => ({ ...s, alpha: 0.94 }))),
}));

// Road impasto dashes across [-1300, 2300]
function buildRoadStrokes() {
  const rng = rngFrom(188999);
  const strokes = [];
  const palette = [
    '#142a52',
    '#1c3c72',
    '#2f598d',
    '#4f78a6',
    '#8e6f3d',
    '#c79c45',
    '#dfb85e',
    '#102242',
  ];
  for (let i = 0; i < 680; i++) {
    const x = rng.float(-1320, 2320);
    const y = rng.float(820, 1005);
    const roadCenter = 852 + Math.sin(x * 0.0024) * 10;
    const distFromCenter = Math.abs(y - roadCenter);
    const isWarm = distFromCenter < 34 ? rng.chance(0.56) : rng.chance(0.24);
    const col = isWarm
      ? palette[rng.int(4, 6)]
      : palette[rng.chance(0.25) ? 7 : rng.int(0, 3)];
    const slope = Math.cos(x * 0.0024) * 0.045;
    strokes.push({
      x,
      y,
      ang: slope + rng.range(-0.1, 0.1),
      len: rng.float(22, 48),
      lw: rng.float(4.5, 9.2),
      col,
      alpha: rng.float(0.65, 0.95),
    });
  }
  return strokes;
}

const ROAD_BATCHES = groupStrokesByStyle(buildRoadStrokes());

// Olive-grove bushes along low stone wall
function buildShrubs() {
  const rng = rngFrom(188941);
  const bushes = [];
  for (let x = -1260; x <= 2260; x += 105) {
    if (Math.abs(x + 210) < 90 || Math.abs(x - 1120) < 90) continue;
    bushes.push({
      x: x + rng.range(-18, 18),
      y: 808 + rng.range(-10, 12),
      r: rng.float(26, 46),
      seed: 1500 + Math.round(x + 2000),
    });
  }
  return bushes;
}

const SHRUBS = buildShrubs();

// ---------- Drawing helpers ----------

function paintDab(ctx, x, y, len, ang, lw, color, alpha = 1) {
  const dx = Math.cos(ang) * len * 0.5;
  const dy = Math.sin(ang) * len * 0.5;
  const prevAlpha = ctx.globalAlpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.globalAlpha = prevAlpha * alpha;
  ctx.beginPath();
  ctx.moveTo(x - dx, y - dy);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
  ctx.globalAlpha = prevAlpha;
}

function paintOilPolyline(ctx, pts, opts = {}) {
  if (!pts || pts.length < 2) return;
  const color = opts.color ?? PALETTE.ivory;
  const highlight = opts.highlight ?? null;
  const lw = opts.lw ?? 5;
  const segLen = opts.segLen ?? 12;
  const alpha = opts.alpha ?? 1;
  const seed = opts.seed ?? 1889;
  const rng = rngFrom(seed);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) continue;
    const ang = Math.atan2(dy, dx);
    const steps = Math.max(1, Math.round(dist / segLen));
    for (let s = 0; s < steps; s++) {
      const f = (s + 0.5) / steps;
      const px = lerp(a.x, b.x, f) + rng.range(-1.1, 1.1);
      const py = lerp(a.y, b.y, f) + rng.range(-1.1, 1.1);
      const dabAng = ang + rng.range(-0.14, 0.14);
      const dabLen = Math.min(dist * 1.15, segLen * rng.float(1.05, 1.45));
      paintDab(ctx, px, py, dabLen, dabAng, lw * rng.float(0.88, 1.14), color, alpha);
      if (highlight && s % 2 === 0) {
        paintDab(
          ctx,
          px - Math.sin(ang) * lw * 0.25,
          py + Math.cos(ang) * lw * 0.25,
          dabLen * 0.8,
          dabAng,
          lw * 0.34,
          highlight,
          alpha * 0.8
        );
      }
    }
  }
  ctx.restore();
}

function paintOilFillDabs(ctx, cx, cy, rx, ry, count, colors, seed, angleBias = 0, lw = 4.6, len = 13) {
  const rng = rngFrom(seed);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = rng.float(0, Math.PI * 2);
    const rr = Math.sqrt(rng.float(0, 1));
    const px = cx + Math.cos(a) * rx * rr;
    const py = cy + Math.sin(a) * ry * rr;
    const tang = angleBias === 'radial'
      ? a + Math.PI * 0.5 + rng.range(-0.18, 0.18)
      : angleBias + rng.range(-0.28, 0.28);
    const col = colors[rng.int(0, colors.length - 1)];
    paintDab(ctx, px, py, len * rng.float(0.75, 1.25), tang, lw * rng.float(0.8, 1.2), col, rng.float(0.82, 0.98));
  }
  ctx.restore();
}

// ---------- Background & Midground Layers ----------

function drawStarrySky(ctx, b, swirlAngle, local) {
  // Deep Prussian-to-cobalt sky gradient covering full bleed bounds
  const g = ctx.createLinearGradient(0, 0, 0, 790);
  g.addColorStop(0, PALETTE.prussianDeep);
  g.addColorStop(0.32, PALETTE.indigo);
  g.addColorStop(0.68, PALETTE.cobalt);
  g.addColorStop(0.92, '#316ea8');
  g.addColorStop(1, '#588cb8');
  ctx.fillStyle = g;
  ctx.fillRect(b.minX, -20, b.width, 860);

  // Cached impasto oil texture tile underpainting
  const tile = getImpastoSkyTile();
  if (tile) {
    ctx.save();
    ctx.globalAlpha = 0.56;
    const tw = tile.width;
    const th = tile.height;
    const startX = Math.floor(b.minX / tw) * tw;
    for (let y = 0; y < 780; y += th) {
      for (let x = startX; x < b.maxX; x += tw) {
        ctx.drawImage(tile, x, y);
      }
    }
    ctx.restore();
  }

  // Rolling Van Gogh impasto sky currents (batched by style for blazing 60fps)
  ctx.save();
  ctx.lineCap = 'round';
  drawBatchedStrokes(ctx, SKY_RIBBON_BATCHES, 0, 0, b.minX - 40, b.maxX + 40);
  ctx.restore();

  // Giant swirling vortices — STRICT 1:1 clockwise angular sync with wheelAngle!
  for (let v = 0; v < VORTICES.length; v++) {
    const vor = VORTICES[v];
    if (vor.x + vor.r < b.minX - 60 || vor.x - vor.r > b.maxX + 60) continue;
    ctx.save();
    ctx.translate(vor.x, vor.y);

    // Subtle luminous base halo behind spiral strokes
    const vg = ctx.createRadialGradient(0, 0, vor.r * 0.08, 0, 0, vor.r * 1.08);
    vg.addColorStop(0, vor.gold ? rgba(PALETTE.cream, 0.34) : rgba(PALETTE.glacier, 0.25));
    vg.addColorStop(0.45, rgba(PALETTE.cerulean, 0.2));
    vg.addColorStop(1, rgba(PALETTE.prussian, 0));
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(0, 0, vor.r * 1.08, 0, Math.PI * 2);
    ctx.fill();

    // Rotate strictly by swirlAngle (1:1 clockwise with pose.wheelAngle!)
    ctx.rotate(swirlAngle + vor.phase);
    ctx.lineCap = 'round';

    drawBatchedStrokes(ctx, vor.strokeBatches);
    drawBatchedStrokes(ctx, vor.markerBatches);

    // Crisp luminous vortex center knot
    ctx.globalAlpha = 1;
    ctx.fillStyle = vor.gold ? PALETTE.chromeBright : PALETTE.ivory;
    ctx.beginPath();
    ctx.arc(0, 0, vor.gold ? 8.5 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Luminous chrome-yellow stars — concentric brush rings rotate strictly 1:1 with swirlAngle!
  for (let i = 0; i < STARS.length; i++) {
    const st = STARS[i];
    if (st.x + st.r < b.minX - 40 || st.x - st.r > b.maxX + 40) continue;
    ctx.save();
    ctx.translate(st.x, st.y);

    const sg = ctx.createRadialGradient(0, 0, st.core * 0.4, 0, 0, st.r * 1.15);
    sg.addColorStop(0, rgba(PALETTE.chromeBright, 0.7));
    sg.addColorStop(0.42, rgba(PALETTE.chrome, 0.28));
    sg.addColorStop(1, rgba(PALETTE.cobalt, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, st.r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Rotate halo rings at EXACT swirlAngle
    ctx.rotate(swirlAngle + st.phase);
    ctx.lineCap = 'round';
    drawBatchedStrokes(ctx, st.haloBatches);

    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.chromeBright;
    ctx.beginPath();
    ctx.arc(0, 0, st.core, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ivory;
    ctx.beginPath();
    ctx.arc(-st.core * 0.14, -st.core * 0.14, st.core * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Iconic Crescent Moon with radiating rotating brush halo rings (1:1 swirlAngle!)
  if (MOON_POS.x + MOON_POS.r * 1.4 > b.minX && MOON_POS.x - MOON_POS.r * 1.4 < b.maxX) {
    ctx.save();
    ctx.translate(MOON_POS.x, MOON_POS.y);

    const mg = ctx.createRadialGradient(0, 0, 22, 0, 0, MOON_POS.r * 1.42);
    mg.addColorStop(0, rgba(PALETTE.chromeBright, 0.78));
    mg.addColorStop(0.45, rgba(PALETTE.amber, 0.36));
    mg.addColorStop(0.75, rgba(PALETTE.cerulean, 0.18));
    mg.addColorStop(1, rgba(PALETTE.cobalt, 0));
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, MOON_POS.r * 1.42, 0, Math.PI * 2);
    ctx.fill();

    // Outer brush halo rotates 1:1 clockwise with wheelAngle
    ctx.save();
    ctx.rotate(swirlAngle);
    ctx.lineCap = 'round';
    drawBatchedStrokes(ctx, MOON_HALO_BATCHES);
    // Radiating golden marker flares matching wheel orientation
    for (let k = 0; k < 4; k++) {
      const ka = (k * Math.PI) * 0.5;
      paintDab(
        ctx,
        Math.cos(ka) * (MOON_POS.r * 0.62),
        Math.sin(ka) * (MOON_POS.r * 0.62),
        20,
        ka,
        4.4,
        k === 0 ? PALETTE.ivory : PALETTE.chromeBright,
        0.88
      );
    }
    ctx.restore();

    // Radiant orange-chrome crescent body nestled in center
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.chromeBright;
    ctx.beginPath();
    ctx.arc(2, -1, 39, 0, Math.PI * 2);
    ctx.fill();

    // Carved inner night bite (deep cobalt-indigo core)
    ctx.fillStyle = '#204588';
    ctx.beginPath();
    ctx.arc(-14, -7, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ivory;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(2, -1, 39, -0.7, 2.35);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle bar-2 painterly shooting-star brush streak (local ~ 2.05..3.55s)
  if (local >= 2.05 && local <= 3.55) {
    const u = (local - 2.05) / 1.5;
    const ease = smoothstep(0, 1, u);
    const fade = Math.sin(u * Math.PI);
    const sx = lerp(-180, 1080, ease);
    const sy = lerp(112, 238, ease) + Math.sin(ease * Math.PI) * -28;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const f = i / 16;
      paintDab(
        ctx,
        sx - i * 14,
        sy - i * 2.2 + Math.sin(i * 0.6) * 2.5,
        18 * (1 - f * 0.45),
        0.16,
        6.2 * (1 - f * 0.65),
        i < 4 ? PALETTE.ivory : PALETTE.chromeBright,
        fade * (1 - f) * 0.85
      );
    }
    ctx.restore();
  }
}

function drawAlpillesAndVillage(ctx, b) {
  const sampleFarHill = (x) =>
    610 + Math.sin(x * 0.0031 + 0.5) * 48 + Math.sin(x * 0.0074 - 0.8) * 26 + Math.cos(x * 0.013) * 9;
  const sampleNearHill = (x) =>
    682 + Math.sin(x * 0.0042 + 1.9) * 30 + Math.cos(x * 0.0091) * 14;

  // Far undulating Alpilles mountain ridge
  ctx.beginPath();
  ctx.moveTo(b.minX, 880);
  for (let x = b.minX; x <= b.maxX + 24; x += 24) {
    ctx.lineTo(x, sampleFarHill(x));
  }
  ctx.lineTo(b.maxX + 24, 880);
  ctx.closePath();
  ctx.fillStyle = '#183768';
  ctx.fill();

  // Flowing contour impasto strokes across mountain slopes
  ctx.save();
  ctx.lineCap = 'round';
  for (let band = 0; band < 4; band++) {
    for (let x = b.minX; x <= b.maxX; x += 32) {
      const hy = sampleFarHill(x) + band * 18 + 6;
      const slope = (sampleFarHill(x + 12) - sampleFarHill(x - 12)) / 24;
      const col = band === 0 ? PALETTE.glacier : band === 1 ? '#295796' : '#112954';
      paintDab(ctx, x, hy, 28, Math.atan(slope), band === 0 ? 4.2 : 6.4, col, band === 0 ? 0.52 : 0.72);
    }
  }
  ctx.restore();

  // Nearer rolling Prussian-teal foothills
  ctx.beginPath();
  ctx.moveTo(b.minX, 890);
  for (let x = b.minX; x <= b.maxX + 20; x += 20) {
    ctx.lineTo(x, sampleNearHill(x));
  }
  ctx.lineTo(b.maxX + 20, 890);
  ctx.closePath();
  ctx.fillStyle = '#112642';
  ctx.fill();

  ctx.save();
  ctx.lineCap = 'round';
  for (let band = 0; band < 5; band++) {
    for (let x = b.minX; x <= b.maxX; x += 28) {
      const hy = sampleNearHill(x) + band * 20 + 8;
      const slope = (sampleNearHill(x + 12) - sampleNearHill(x - 12)) / 24;
      const col = band === 0 ? '#31627a' : band < 3 ? '#1a3b52' : '#0f2338';
      paintDab(ctx, x, hy, 26, Math.atan(slope) + 0.06, 6.2, col, 0.75);
    }
  }
  ctx.restore();

  // Sleeping Provençal village cottages with warm glowing amber windows
  for (let i = 0; i < VILLAGE_HOUSES.length; i++) {
    const h = VILLAGE_HOUSES[i];
    if (h.x + h.w < b.minX - 40 || h.x - h.w > b.maxX + 40) continue;
    ctx.save();
    ctx.translate(h.x, h.baseY);
    ctx.rotate(h.tilt);

    ctx.fillStyle = h.bodyCol;
    ctx.fillRect(-h.w * 0.5, -h.h, h.w, h.h);

    // Roof
    ctx.beginPath();
    ctx.moveTo(-h.w * 0.58, -h.h + 2);
    ctx.lineTo(0, -h.h - h.roofH);
    ctx.lineTo(h.w * 0.58, -h.h + 2);
    ctx.closePath();
    ctx.fillStyle = h.roofCol;
    ctx.fill();

    // Subtle impasto roof ridge edge
    ctx.strokeStyle = PALETTE.cerulean;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-h.w * 0.5, -h.h + 1);
    ctx.lineTo(0, -h.h - h.roofH + 1);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Glowing amber cottage windows
    for (let w = 0; w < h.wins.length; w++) {
      const win = h.wins[w];
      if (!win.lit) continue;
      const wx = win.ox * h.w;
      const wy = -h.h * (1 - win.oy);
      ctx.fillStyle = rgba(PALETTE.windowGlow, 0.34);
      ctx.beginPath();
      ctx.arc(wx, wy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.windowGlow;
      ctx.fillRect(wx - 2.6, wy - 3.6, 5.2, 7.2);
    }
    ctx.restore();
  }

  // Iconic soaring pointed church steeple (Saint-Rémy) around parallax x = 928
  const steeplePositions = [928, -380, 1525];
  for (let s = 0; s < steeplePositions.length; s++) {
    const sx = steeplePositions[s];
    const scale = s === 0 ? 1.0 : 0.72;
    const baseY = 720;
    if (sx < b.minX - 60 || sx > b.maxX + 60) continue;
    ctx.save();
    ctx.translate(sx, baseY);
    ctx.scale(scale, scale);

    // Tower shaft
    ctx.fillStyle = '#0d1b33';
    ctx.fillRect(-13, -110, 26, 110);
    // Pointed spire piercing the cobalt night sky
    ctx.beginPath();
    ctx.moveTo(-16, -108);
    ctx.lineTo(0, -228);
    ctx.lineTo(16, -108);
    ctx.closePath();
    ctx.fillStyle = '#0a152a';
    ctx.fill();
    // Luminous cerulean edge catching starlight
    ctx.strokeStyle = PALETTE.glacier;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(0, -226);
    ctx.lineTo(15, -108);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Tiny warm glowing steeple window
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(-3.5, -86, 7, 13);
    ctx.restore();
  }
}

function drawMidgroundLandscape(ctx) {
  // Low stone hillside wall across [-1300, 2300]
  ctx.fillStyle = '#182b47';
  ctx.fillRect(-1320, 796, 3640, 40);

  ctx.save();
  ctx.lineCap = 'round';
  for (let x = -1300; x <= 2300; x += 26) {
    const waveY = 804 + Math.sin(x * 0.008) * 5;
    paintDab(ctx, x, waveY, 22, 0.04, 7.2, x % 52 === 0 ? '#3a6085' : '#243c5e', 0.85);
    paintDab(ctx, x + 8, waveY + 12, 20, -0.05, 6.2, x % 78 === 0 ? '#6e723d' : '#17283f', 0.8);
  }
  ctx.restore();

  // Swirled olive shrubs behind the road
  for (let i = 0; i < SHRUBS.length; i++) {
    const sh = SHRUBS[i];
    paintOilFillDabs(
      ctx,
      sh.x,
      sh.y,
      sh.r * 1.15,
      sh.r * 0.72,
      30,
      [PALETTE.cypressDeep, PALETTE.cypressMid, '#2c5442', '#4c6d36', '#21475c'],
      sh.seed,
      'radial',
      6.4,
      15
    );
  }

  // Iconic flame-like dark-emerald cypress trees surging upward (1.0x world-locked)
  ctx.save();
  ctx.lineCap = 'round';
  for (let t = 0; t < CYPRESS_TREES.length; t++) {
    const tree = CYPRESS_TREES[t];
    // Dark inner silhouette backing so flame shape reads solidly
    ctx.fillStyle = PALETTE.cypressDeep;
    ctx.beginPath();
    ctx.moveTo(tree.x - tree.w * 0.42, tree.baseY + 8);
    ctx.bezierCurveTo(
      tree.x - tree.w * 0.82, tree.baseY - tree.h * 0.34,
      tree.x - tree.w * 0.34, tree.baseY - tree.h * 0.78,
      tree.x + 12, tree.baseY - tree.h
    );
    ctx.bezierCurveTo(
      tree.x + tree.w * 0.42, tree.baseY - tree.h * 0.72,
      tree.x + tree.w * 0.72, tree.baseY - tree.h * 0.32,
      tree.x + tree.w * 0.4, tree.baseY + 8
    );
    ctx.closePath();
    ctx.fill();

    // Writhing upward-licking directional impasto strokes (batched by style)
    drawBatchedStrokes(ctx, tree.strokeBatches, tree.x, tree.baseY);
  }
  ctx.restore();
}

function drawImpastoRoad(ctx) {
  // Base cobalt-indigo country road band covering [-1320, 2320]
  const rg = ctx.createLinearGradient(0, GROUND_Y - 18, 0, 1005);
  rg.addColorStop(0, '#224578');
  rg.addColorStop(0.28, '#385f91');
  rg.addColorStop(0.6, '#1a3560');
  rg.addColorStop(1, '#0c1b36');
  ctx.fillStyle = rg;
  ctx.fillRect(-1320, GROUND_Y - 18, 3640, 200);

  // Subtle swirling warm ochre-gold wheel path band right under the tires
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rgba(PALETTE.ochre, 0.24);
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(-1320, GROUND_Y + 4);
  for (let x = -1280; x <= 2320; x += 60) {
    ctx.lineTo(x, GROUND_Y + 4 + Math.sin(x * 0.0024) * 6);
  }
  ctx.stroke();

  // Dense tactile impasto road dashes moving at 1.0x (batched by style)
  drawBatchedStrokes(ctx, ROAD_BATCHES);
  ctx.restore();
}

// ---------- Impasto Oil Redraw of Pelican & Bicycle ----------

function drawOilWheel(ctx, hub, r, angle, seed) {
  ctx.save();
  ctx.translate(hub.x, hub.y);
  ctx.lineCap = 'round';

  // Soft outer starlight rim halo separating tire from dark road
  ctx.strokeStyle = rgba(PALETTE.cream, 0.3);
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Thick Prussian-blue & cobalt tire built from short tangential impasto dashes
  const tireDabs = 28;
  for (let i = 0; i < tireDabs; i++) {
    const a = (i / tireDabs) * Math.PI * 2;
    const col = i % 3 === 0 ? PALETTE.cobalt : PALETTE.prussianDeep;
    paintDab(ctx, Math.cos(a) * (r - 3.5), Math.sin(a) * (r - 3.5), 14, a + Math.PI * 0.5, 8.2, col, 0.96);
  }

  // Luminous chrome-yellow rim dashes
  const rimDabs = 22;
  for (let i = 0; i < rimDabs; i++) {
    const a = (i / rimDabs) * Math.PI * 2;
    paintDab(
      ctx,
      Math.cos(a) * (r - 9.2),
      Math.sin(a) * (r - 9.2),
      13,
      a + Math.PI * 0.5,
      3.4,
      i % 2 === 0 ? PALETTE.chrome : PALETTE.ivory,
      0.92
    );
  }

  // 16 rotating impasto spokes — rotating strictly clockwise at pose.wheelAngle!
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const isMarker = i === 0;
    const col = isMarker ? PALETTE.chromeBright : (i % 2 === 0 ? PALETTE.ivory : PALETTE.cream);
    ctx.strokeStyle = col;
    ctx.lineWidth = isMarker ? 3.8 : 1.9;
    ctx.globalAlpha = isMarker ? 1.0 : 0.88;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
    ctx.lineTo(Math.cos(a) * (r - 9.5), Math.sin(a) * (r - 9.5));
    ctx.stroke();

    // Thick impasto spoke dab near outer rim for bold visual rotation cue
    if (i % 4 === 0 || isMarker) {
      paintDab(
        ctx,
        Math.cos(a) * (r - 17),
        Math.sin(a) * (r - 17),
        12,
        a,
        isMarker ? 5.2 : 3.2,
        isMarker ? PALETTE.chromeBright : PALETTE.amber,
        0.95
      );
    }
  }
  ctx.restore();

  // Center hub medallion with oil highlight
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.prussianDeep;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.chrome;
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ivory;
  ctx.beginPath();
  ctx.arc(-1.2, -1.2, 2.0, 0, Math.PI * 2);
  ctx.fill();

  void seed;
  ctx.restore();
}

function drawOilLeg(ctx, leg, isFar, s, seed) {
  const baseCol = isFar ? '#b57b24' : PALETTE.chrome;
  const hiCol = isFar ? PALETTE.ochre : PALETTE.ivory;

  // Dark outline backing for crisp silhouette
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 10.5 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 6 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 1 * s);
  ctx.stroke();
  ctx.restore();

  paintOilPolyline(ctx, [
    { x: leg.hip.x, y: leg.hip.y + 6 * s },
    leg.ankle,
    { x: leg.foot.x, y: leg.foot.y - 1 * s },
  ], { color: baseCol, highlight: hiCol, lw: 6.2 * s, segLen: 10 * s, seed });

  // Ankle knot
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Webbed foot
  ctx.fillStyle = baseCol;
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x, leg.foot.y - 7 * s, leg.foot.x + 13 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x + 2 * s, leg.foot.y + 5 * s, leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawOilPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 6.6 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();

  ctx.strokeStyle = isFar ? PALETTE.cerulean : PALETTE.ivory;
  ctx.lineWidth = 3.4 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();

  ctx.fillStyle = PALETTE.prussianDeep;
  ctx.fillRect(pedal.x - 11 * s, pedal.y - 2.5 * s, 22 * s, 6.2 * s);
  ctx.fillStyle = isFar ? PALETTE.ochre : PALETTE.chrome;
  ctx.fillRect(pedal.x - 9 * s, pedal.y - 1.5 * s, 18 * s, 3.2 * s);
  ctx.restore();
}

function drawVanGoghPelicanBike(ctx, pose, local) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;
  const wheelAngle = pose.bike?.wheelAngle ?? pose.wheelAngle ?? 0;

  ctx.save();

  // 1. Subtle golden-cerulean impasto ground contact shadow
  ctx.save();
  ctx.lineCap = 'round';
  const shY = Math.max(pose.rearGroundY, pose.frontGroundY) + 3 * s;
  for (let i = -4; i <= 4; i++) {
    paintDab(ctx, (pose.rearContact.x + pose.frontContact.x) * 0.5 + i * 20 * s, shY, 24 * s, 0.02, 7 * s, PALETTE.prussianDeep, 0.42);
  }
  ctx.restore();

  // 2. Crisp luminous halo aura around rider & bike so silhouette separates vividly from cobalt sky!
  const drawHaloBlob = (x, y, rx, ry, col, alpha) => {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, Math.min(rx, ry) * 0.25, x, y, Math.max(rx, ry));
    g.addColorStop(0, rgba(col, alpha));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawHaloBlob(p.belly.x + 4 * s, p.belly.y - 24 * s, 96 * s, 68 * s, PALETTE.glacier, 0.24);
  drawHaloBlob(p.head.x + 18 * s, p.head.y + 8 * s, 72 * s, 46 * s, PALETTE.cream, 0.22);

  // Subtle bar-2 golden starlight slipstream trail off rear wheel & tail
  if (local >= 2.0 && local <= 3.7) {
    const u = Math.sin(((local - 2.0) / 1.7) * Math.PI);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const f = i / 10;
      paintDab(
        ctx,
        b.rearHub.x - (56 + f * 125) * s,
        b.rearHub.y - 12 * s + Math.sin(f * 6 + local * 9) * 14 * s,
        22 * s,
        Math.sin(f * 4) * 0.14,
        4.2 * (1 - f * 0.5) * s,
        i % 2 === 0 ? PALETTE.chromeBright : PALETTE.ivory,
        u * (1 - f) * 0.65
      );
    }
    ctx.restore();
  }

  // 3. Far leg & far pedal
  drawOilPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawOilLeg(ctx, p.legLeft, true, s, 1211);

  // 4. Far wing reaching handlebar
  ctx.save();
  ctx.fillStyle = '#d8e3ec';
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Rear & front impasto wheels (strict 1:1 clockwise rotation = wheelAngle!)
  drawOilWheel(ctx, b.rearHub, pose.wheelR, wheelAngle, 1221);
  drawOilWheel(ctx, b.frontHub, pose.wheelR, wheelAngle, 1222);

  // 6. Chain & chrome chainring
  ctx.save();
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 3.2 * s;
  ctx.setLineDash([5 * s, 3 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = PALETTE.chrome;
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.prussianDeep;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 6.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Viridian & cobalt impasto bicycle frame with luminous chrome edges
  const drawFrameTube = (a, c, col, hi, w, seed) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.prussianDeep;
    ctx.lineWidth = (w + 3.4) * s;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.restore();
    paintOilPolyline(ctx, [a, c], { color: col, highlight: hi, lw: w * s, segLen: 11 * s, seed });
  };

  drawFrameTube(b.rearHub, b.bb, PALETTE.viridian, PALETTE.chromeBright, 4.8, 1231);
  drawFrameTube(b.rearHub, b.seatCluster, PALETTE.cobalt, PALETTE.glacier, 4.4, 1232);
  drawFrameTube(b.bb, b.seatCluster, PALETTE.viridian, PALETTE.ivory, 5.8, 1233);
  drawFrameTube(b.seatCluster, b.headTop, PALETTE.viridian, PALETTE.chrome, 5.4, 1234);
  drawFrameTube(b.bb, b.headBottom, PALETTE.cobalt, PALETTE.chromeBright, 6.0, 1235);
  drawFrameTube(b.headTop, b.headBottom, PALETTE.viridian, PALETTE.ivory, 6.4, 1236);
  drawFrameTube(b.headBottom, b.frontHub, PALETTE.viridian, PALETTE.chrome, 5.0, 1237);

  // Seatpost, stem, handlebar & brass bell
  paintOilPolyline(ctx, [b.seatCluster, b.seatPostTop], { color: PALETTE.ivory, lw: 4.0 * s, segLen: 9 * s, seed: 1238 });
  paintOilPolyline(ctx, [b.headTop, b.stemTop, b.handlebarGrip, b.handlebarTip], {
    color: PALETTE.chrome,
    highlight: PALETTE.ivory,
    lw: 4.4 * s,
    segLen: 10 * s,
    seed: 1239,
  });

  // Bell
  ctx.fillStyle = PALETTE.chromeBright;
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5.2 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ochre-sienna oil-painted leather saddle
  ctx.fillStyle = PALETTE.sienna;
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4.5 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8.5 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  paintDab(ctx, b.saddleMid.x, b.saddleMid.y - 0.5 * s, 26 * s, 0.04, 3.2 * s, PALETTE.chrome, 0.85);

  // 8. Pelican tail feathers (impasto ivory & cobalt tips)
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4 * s, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? PALETTE.ivory : '#cadbe8';
    ctx.fill();
    ctx.strokeStyle = PALETTE.prussianDeep;
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();
    paintDab(ctx, lerp(p.tailBase.x, tip.x, 0.65), lerp(p.tailBase.y, tip.y, 0.65), 14 * s, Math.atan2(tip.y - p.tailBase.y, tip.x - p.tailBase.x), 3.6 * s, i % 2 === 0 ? PALETTE.cream : PALETTE.glacier, 0.9);
  }

  // 9. Pelican body + S-neck + head painted with dense directional oil strokes
  const drawBodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
    ctx.bezierCurveTo(p.back.x - 10 * s, p.back.y - 4 * s, p.shoulder.x - 8 * s, p.shoulder.y - 8 * s, p.neckBase.x - 8 * s, p.neckBase.y - 6 * s);
    ctx.bezierCurveTo(p.neckMid.x - 22 * s, p.neckMid.y + 12 * s, p.head.x - 22 * s, p.head.y + 2 * s, p.crown.x - 4 * s, p.crown.y + 2 * s);
    ctx.lineTo(p.crestTips[0].x, p.crestTips[0].y);
    ctx.lineTo(p.crown.x + 2 * s, p.crown.y + 3 * s);
    ctx.quadraticCurveTo(p.head.x + 6 * s, p.head.y - 14 * s, p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    ctx.bezierCurveTo(p.neckMid.x + 14 * s, p.neckMid.y + 4 * s, p.breast.x + 18 * s, p.breast.y - 18 * s, p.breast.x + 8 * s, p.breast.y + 10 * s);
    ctx.bezierCurveTo(p.belly.x + 20 * s, p.belly.y + 24 * s, p.pelvis.x - 10 * s, p.pelvis.y + 18 * s, p.tailBase.x + 4 * s, p.tailBase.y + 14 * s);
    ctx.closePath();
  };

  drawBodyPath();
  ctx.fillStyle = PALETTE.ivory;
  ctx.fill();

  // Clip directional impasto strokes inside torso/neck silhouette
  ctx.save();
  drawBodyPath();
  ctx.clip();
  paintOilFillDabs(
    ctx,
    p.belly.x - 4 * s,
    p.belly.y - 14 * s,
    56 * s,
    38 * s,
    68,
    [PALETTE.ivory, PALETTE.cream, '#f9f5e6', PALETTE.glacier, '#c9dde8'],
    1250,
    -0.25,
    5.4 * s,
    15 * s
  );
  // Cool cobalt shadow underbelly contour dabs
  paintOilFillDabs(
    ctx,
    p.belly.x - 2 * s,
    p.belly.y + 14 * s,
    46 * s,
    16 * s,
    24,
    [PALETTE.cerulean, PALETTE.glacier, '#7aa4c9'],
    1251,
    0.05,
    4.6 * s,
    13 * s
  );
  // S-neck upward wrapping oil brushstrokes
  paintOilFillDabs(
    ctx,
    p.neckMid.x,
    p.neckMid.y,
    22 * s,
    36 * s,
    34,
    [PALETTE.ivory, PALETTE.cream, PALETTE.glacier],
    1252,
    -1.22,
    4.8 * s,
    13 * s
  );
  // Head & crown luminous cream dabs
  paintOilFillDabs(
    ctx,
    p.head.x,
    p.head.y,
    20 * s,
    16 * s,
    18,
    [PALETTE.ivory, '#fffbe8', PALETTE.cream],
    1253,
    -0.1,
    4.4 * s,
    11 * s
  );
  ctx.restore();

  // Bold Prussian-blue contour + warm golden rim highlight on back & crown
  drawBodyPath();
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  paintOilPolyline(ctx, [p.back, p.shoulder, p.neckBase], {
    color: PALETTE.chromeBright,
    lw: 3.0 * s,
    segLen: 12 * s,
    alpha: 0.72,
    seed: 1255,
  });

  // 10. Gular pouch + iconic long chrome-yellow hooked beak
  const drawPouchPath = () => {
    ctx.beginPath();
    ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
    ctx.bezierCurveTo(p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s, p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s, p.pouchFront.x, p.pouchFront.y);
    ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
    ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    ctx.closePath();
  };
  drawPouchPath();
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.save();
  drawPouchPath();
  ctx.clip();
  paintOilFillDabs(ctx, p.pouchMid.x, p.pouchMid.y - 6 * s, 34 * s, 20 * s, 32, [PALETTE.chrome, PALETTE.amber, '#e5884a', PALETTE.cream], 1261, 0.35, 4.4 * s, 12 * s);
  ctx.restore();
  drawPouchPath();
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.2 * s;
  ctx.stroke();

  // Upper hooked mandible
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PALETTE.chrome;
  ctx.fill();
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.3 * s;
  ctx.stroke();
  paintOilPolyline(ctx, [p.beakBaseTop, p.beakMidTop, p.beakTip], {
    color: PALETTE.ivory,
    lw: 3.2 * s,
    segLen: 11 * s,
    alpha: 0.85,
    seed: 1262,
  });

  // 11. Luminous Van Gogh eye
  ctx.fillStyle = PALETTE.chromeBright;
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 6.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ivory;
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.prussianDeep;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.pupil.x - 0.8 * s, p.pupil.y - 0.9 * s, 1.0 * s, 0, Math.PI * 2);
  ctx.fill();

  // 12. Near impasto wing gripping handlebar with Prussian/viridian flight feathers
  const w = p.wingRight;
  const drawWingPath = () => {
    ctx.beginPath();
    ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
    ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
    ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
    ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
    ctx.closePath();
  };
  drawWingPath();
  ctx.fillStyle = PALETTE.ivory;
  ctx.fill();
  ctx.save();
  drawWingPath();
  ctx.clip();
  paintOilFillDabs(ctx, w.elbow.x - 4 * s, w.elbow.y - 4 * s, 32 * s, 22 * s, 34, [PALETTE.ivory, PALETTE.cream, PALETTE.glacier], 1270, 0.35, 4.6 * s, 13 * s);
  paintOilFillDabs(ctx, w.shoulder.x - 16 * s, w.shoulder.y + 14 * s, 20 * s, 12 * s, 18, [PALETTE.prussian, PALETTE.cobalt, PALETTE.viridian], 1271, 0.45, 5.0 * s, 12 * s);
  ctx.restore();
  drawWingPath();
  ctx.strokeStyle = PALETTE.prussianDeep;
  ctx.lineWidth = 2.4 * s;
  ctx.stroke();

  // 13. Near avian leg & near pedal
  drawOilLeg(ctx, p.legRight, false, s, 1280);
  drawOilPedal(ctx, b.bb, b.pedalRight, false, s);

  ctx.restore();
}

// ---------- Painterly Oil-Plaque Title Card ----------

function drawVanGoghTitleCard(ctx, env) {
  const x = env.minX + 44;
  const y = 36;
  const w = 368;
  const h = 114;

  ctx.save();
  // Undo stage scroll so plaque stays crisp in top-left safe zone
  ctx.translate(-env.scrollDx, 0);

  // Impasto Prussian plaque backing with rough golden brush border
  ctx.fillStyle = rgba(PALETTE.prussianDeep, 0.88);
  ctx.fillRect(x, y, w, h);

  // Subtle horizontal sky-blue impasto glaze across plaque
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const px = x + 16 + (i * 21) % (w - 30);
    const py = y + 18 + ((i * 37) % (h - 32));
    paintDab(ctx, px, py, 28, (i % 2 === 0 ? 0.05 : -0.04), 7, mixColor(PALETTE.indigo, PALETTE.cobalt, (i % 5) / 4), 0.34);
  }
  ctx.restore();

  // Thick chrome-yellow painterly brush frame
  const corners = [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
    { x, y },
  ];
  paintOilPolyline(ctx, corners, {
    color: PALETTE.chrome,
    highlight: PALETTE.ivory,
    lw: 4.0,
    segLen: 20,
    alpha: 0.94,
    seed: 188988,
  });

  // Tiny swirling chrome medallion accent on left edge
  ctx.fillStyle = PALETTE.chromeBright;
  ctx.beginPath();
  ctx.arc(x + 22, y + h * 0.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x + 22, y + h * 0.5, 10.5, 0.3, Math.PI * 1.75);
  ctx.stroke();

  const tx = x + 44;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.font = '600 15px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.chromeBright;
  ctx.fillText('12 · 1889 · SAINT-RÉMY', tx, y + 15);

  ctx.font = '700 32px "Microsoft YaHei", "SimSun", serif';
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillText('梵高《星月夜》', tx, y + 36);

  ctx.font = 'italic 500 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('The Starry Night', tx, y + 79);

  ctx.restore();
}

// ---------- Scene Export ----------

export default {
  id: 'vangogh',
  index: 12,
  zh: '梵高《星月夜》',
  en: 'The Starry Night',
  era: '1889',

  getPoseOpts() {
    return {
      wheelR: WHEEL_R,
    };
  },

  render(ctx, env) {
    const pose = env.pose;
    // STRICT 1:1 clockwise visual sync: sky swirls & star halos rotate at EXACT wheelAngle!
    const swirlAngle = pose.bike?.wheelAngle ?? pose.wheelAngle ?? 0;

    // 1. Far parallax (0.38x) deep cobalt sky, 1:1 spinning vortices, stars, moon, hills & sleeping village
    drawParallaxLayer(
      ctx,
      env,
      0.38,
      (pCtx, b) => {
        drawStarrySky(pCtx, b, swirlAngle, env.local);
        drawAlpillesAndVillage(pCtx, b);
      },
      { bleed: 520 }
    );

    // 2. Midground (1.0x world-locked): stone wall, swirled olive bushes, flame-like dark-emerald cypresses
    drawMidgroundLandscape(ctx);

    // 3. Swirling blue-gold impasto country road (GROUND_Y = 842)
    drawImpastoRoad(ctx);

    // 4. Oil-stroke pelican & bicycle with crisp luminous halo separation
    drawVanGoghPelicanBike(ctx, pose, env.local);

    // 5. Painterly oil-plaque title card (top-left safe zone)
    drawVanGoghTitleCard(ctx, env);
  },
};
