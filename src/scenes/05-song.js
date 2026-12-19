// Scene 05: 宋代青绿水墨山水 / Song Blue-Green Shanshui / 约1000
// Homage to Fan Kuan's Travelers Among Mountains and Streams (《溪山行旅图》).
// Exact 1:3:1 camera rhythm (1.2s / 3.6s / 1.2s) zooming around Q = (500 - dx, 842)
// with +100 px/s uphill climb progression during the wide monumental shot.
// Pure deterministic rendering (seeded PRNG only, no nondeterministic RNG).

import { CENTER_X, GROUND_Y, SCENE_DUR, getScrollDx } from '../beat.js';
import { WHEEL_BASE } from '../rig.js';
import {
  clamp,
  lerp,
  smoothstep,
  smootherstep,
  rngFrom,
  valueNoise2D,
} from '../kit/seeded.js';
import {
  createXuanPaperTexture,
  tileTexture,
} from '../kit/texture.js';
import {
  taperedBrushStroke,
  flyingWhiteStroke,
  inkWashBlob,
  cunStroke,
  drawStampSeal,
} from '../kit/ink.js';
import { rgba, drawTitleCard } from '../kit/draw.js';

const PAL = {
  paperLight: '#f3ead4',
  paperWarm: '#e9dcc0',
  paperDeep: '#dcc8a2',
  inkCore: '#151816',
  inkHeavy: '#252b27',
  inkMid: '#444e47',
  inkSoft: '#6a776e',
  inkMist: '#9ca89e',
  azuriteDark: '#1f445c',
  azurite: '#2f617f',
  azuriteLight: '#5c8ca3',
  malachiteDark: '#2f624d',
  malachite: '#498265',
  malachiteLight: '#7dae8c',
  ochreDark: '#744b2c',
  ochre: '#9e6d47',
  ochreLight: '#c49668',
  stoneLight: '#cfd1be',
  stoneMid: '#9ea695',
  waterTint: '#b8ccc8',
  sealRed: '#ad3022',
  pelicanCream: '#f6f0df',
  pelicanShade: '#cdd2be',
  beakOchre: '#d99a42',
  pouchWarm: '#d69771',
};

// Uphill climb path geometry in mountain-trail coordinates u
// uPelican(local) = (CENTER_X - getScrollDx(local)) + getExtraClimbShift(local)
// Flat before u=10 (local ~ 1.24) and flat terrace after u=1340 (local ~ 4.86)
const CLIMB_START_U = 10;
const CLIMB_END_U = 1340;
const CLIMB_RAMP = 220;
const CLIMB_GRADE = 0.22; // dy/du = -0.22 (~12.4 deg authentic uphill slope)
const MAX_CLIMB_ELEV = CLIMB_GRADE * (CLIMB_END_U - CLIMB_START_U - CLIMB_RAMP); // ~244.2 px

const ZOOM_MIN = 0.40;
const ZOOM_OUT_START = 1.2;
const ZOOM_OUT_SETTLE = 1.92;
const ZOOM_IN_START = 4.08;
const ZOOM_IN_END = 4.8;
const EXTRA_SPEED_PEAK = 100; // +100 px/s forward climb progression inside zoom-out span

const PEAK_CACHE_W = 2400;
const PEAK_CACHE_H = 1850;
const PEAK_ORIGIN_X = -460;
const PEAK_ORIGIN_Y = -1260;

let peakCacheCanvas = null;

/**
 * Exact analytic integral of smoothstep(a, b, t) for C2-smooth camera/climb shifts.
 */
function integrateSmoothstep(a, b, t) {
  if (t <= a) return 0;
  const w = b - a;
  if (w <= 0) return t - a;
  const s = (t - a) / w;
  if (s >= 1) return w * (s - 0.5);
  return w * (s * s * s - 0.5 * s * s * s * s);
}

/**
 * Extra horizontal climb progression (logical px) accumulated during 1.2..4.8s.
 * Derivative is exactly +100 px/s across [1.65, 4.35] and 0 outside [1.2, 4.8].
 */
export function getExtraClimbShift(local) {
  const s = clamp(local, -2, SCENE_DUR + 2);
  return EXTRA_SPEED_PEAK * (
    integrateSmoothstep(1.2, 1.65, s) - integrateSmoothstep(4.35, 4.8, s)
  );
}

/**
 * Extra instantaneous uphill speed (logical px/s).
 */
export function getExtraClimbSpeed(local) {
  return EXTRA_SPEED_PEAK * (
    smoothstep(1.2, 1.65, local) - smoothstep(4.35, 4.8, local)
  );
}

/**
 * Trail elevation ABOVE GROUND_Y=842 (positive = higher up mountain slope).
 * Strictly flat 0 for u <= 10 and flat MAX_CLIMB_ELEV for u >= 1340.
 */
export function sampleMountainElev(u) {
  if (u <= CLIMB_START_U) return 0;
  if (u >= CLIMB_END_U) return MAX_CLIMB_ELEV;
  return CLIMB_GRADE * (
    integrateSmoothstep(CLIMB_START_U, CLIMB_START_U + CLIMB_RAMP, u) -
    integrateSmoothstep(CLIMB_END_U - CLIMB_RAMP, CLIMB_END_U, u)
  );
}

/**
 * Raw mountain-space Y coordinate of the bluestone path at trail coordinate u.
 */
export function sampleMountainWorldY(u) {
  return GROUND_Y - sampleMountainElev(u);
}

/**
 * Exact 1:3:1 Song camera & rhythm state at panel-local time `local` in [0, 6].
 */
export function getSongCameraState(local) {
  const tLocal = clamp(local, 0, SCENE_DUR);
  const dx = getScrollDx(tLocal);
  const anchorX = CENTER_X - dx;
  const anchorY = GROUND_Y;
  const extraShift = getExtraClimbShift(tLocal);
  const extraSpeed = getExtraClimbSpeed(tLocal);
  const uPelican = anchorX + extraShift;

  let zoom = 1.0;
  let phase = 'entry';
  if (tLocal >= ZOOM_OUT_START && tLocal <= ZOOM_IN_END) {
    phase = 'wide';
    if (tLocal < ZOOM_OUT_SETTLE) {
      const k = smootherstep(ZOOM_OUT_START, ZOOM_OUT_SETTLE, tLocal);
      zoom = lerp(1.0, ZOOM_MIN, k);
    } else if (tLocal <= ZOOM_IN_START) {
      // Tiny tranquil breath inside [0.39, 0.405] for living scroll scale
      const breath = Math.sin(((tLocal - ZOOM_OUT_SETTLE) / (ZOOM_IN_START - ZOOM_OUT_SETTLE)) * Math.PI);
      zoom = ZOOM_MIN - breath * 0.01;
    } else {
      const k = smootherstep(ZOOM_IN_START, ZOOM_IN_END, tLocal);
      zoom = lerp(ZOOM_MIN, 1.0, k);
    }
  } else if (tLocal > ZOOM_IN_END) {
    phase = 'exit';
    zoom = 1.0;
  }

  const camY = sampleMountainWorldY(uPelican);
  const halfBase = WHEEL_BASE * 0.5;
  const rearY = GROUND_Y + (sampleMountainWorldY(uPelican - halfBase) - camY);
  const frontY = GROUND_Y + (sampleMountainWorldY(uPelican + halfBase) - camY);
  const slopeAngle = Math.atan2(frontY - rearY, WHEEL_BASE);

  const colophonAlpha =
    smoothstep(1.35, 1.85, tLocal) * (1 - smoothstep(4.25, 4.75, tLocal));

  return {
    local: tLocal,
    phase,
    zoom,
    anchorX,
    anchorY,
    extraShift,
    extraSpeed,
    uPelican,
    camY,
    rearGroundY: rearY,
    frontGroundY: frontY,
    slopeAngle,
    colophonAlpha,
    groundY: GROUND_Y,
  };
}

function getPoseOpts(t, local, _env) {
  const cam = getSongCameraState(local);
  // Subtle uphill straining bob & slightly lowered determined beak during climb
  const climbEffort = smoothstep(1.4, 2.0, local) * (1 - smoothstep(4.3, 4.8, local));
  return {
    groundY: GROUND_Y,
    rearWheelGroundY: cam.rearGroundY,
    frontWheelGroundY: cam.frontGroundY,
    pitchAngle: 0,
    pouchJiggleMul: 1 + climbEffort * 0.35,
    tailSwayMul: 1 + climbEffort * 0.18,
  };
}

// ---------- Static cached Fan Kuan monumental peak artwork ----------

function makeOffscreen(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  return null;
}

function tracePoly(ctx, pts) {
  if (!pts || pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
}

function drawFanKuanMass(ctx, ridgePts, opts) {
  const {
    baseY,
    topColor,
    midColor,
    botColor,
    azuriteAlpha = 0.35,
    malachiteAlpha = 0.25,
    ochreAlpha = 0.16,
    seed = 505,
    cunCount = 420,
    shrubCount = 48,
    fissures = [],
    contourWidth = 4.2,
  } = opts;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  for (let i = 0; i < ridgePts.length; i++) {
    const [x, y] = ridgePts[i];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
  }
  const poly = [[minX - 60, baseY], ...ridgePts, [maxX + 60, baseY]];

  ctx.save();
  tracePoly(ctx, poly);
  const baseGrad = ctx.createLinearGradient(0, minY, 0, baseY);
  baseGrad.addColorStop(0, topColor);
  baseGrad.addColorStop(0.42, midColor);
  baseGrad.addColorStop(0.84, botColor);
  baseGrad.addColorStop(1, rgba(PAL.paperWarm, 0.08));
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Clip washes & raindrop strokes cleanly inside mountain silhouette
  ctx.clip();

  // Mineral azurite (石青) near lofty upper cliffs
  const azGrad = ctx.createLinearGradient(minX, minY, maxX, minY + (baseY - minY) * 0.65);
  azGrad.addColorStop(0, rgba(PAL.azuriteDark, azuriteAlpha * 0.85));
  azGrad.addColorStop(0.45, rgba(PAL.azurite, azuriteAlpha));
  azGrad.addColorStop(1, rgba(PAL.azuriteLight, azuriteAlpha * 0.25));
  ctx.fillStyle = azGrad;
  ctx.fillRect(minX - 60, minY, maxX - minX + 120, (baseY - minY) * 0.66);

  // Malachite green (石绿) sweeping across shoulders & lower forested slopes
  const maGrad = ctx.createLinearGradient(0, minY + (baseY - minY) * 0.25, 0, baseY);
  maGrad.addColorStop(0, rgba(PAL.malachiteLight, 0));
  maGrad.addColorStop(0.32, rgba(PAL.malachite, malachiteAlpha));
  maGrad.addColorStop(0.75, rgba(PAL.malachiteDark, malachiteAlpha * 0.72));
  maGrad.addColorStop(1, rgba(PAL.malachiteLight, 0));
  ctx.fillStyle = maGrad;
  ctx.fillRect(minX - 60, minY, maxX - minX + 120, baseY - minY);

  // Warm ochre (赭石) sunlit cliff faces
  const rng = rngFrom(seed);
  for (let i = 0; i < 6; i++) {
    const cx = lerp(minX, maxX, rng.float(0.14, 0.86));
    const cy = lerp(minY, baseY, rng.float(0.22, 0.72));
    const rx = rng.float(120, 290);
    const ry = rng.float(90, 220);
    inkWashBlob(ctx, cx, cy, rx, ry, {
      color: i % 2 === 0 ? PAL.ochre : PAL.inkHeavy,
      alpha: i % 2 === 0 ? ochreAlpha : 0.14,
      layers: 3,
      seed: seed + i * 29,
      wetEdge: false,
    });
  }

  // Deep vertical crag fissures (墨骨)
  for (let f = 0; f < fissures.length; f++) {
    const pts = fissures[f].map(([fx, fy]) => ({ x: fx, y: fy }));
    taperedBrushStroke(ctx, pts, {
      width: 11 + (f % 3) * 5,
      widthStart: 3,
      widthEnd: 1.8,
      color: PAL.inkCore,
      alpha: 0.42,
      seed: seed + 100 + f * 17,
      wobble: 0.25,
    });
    // Adjacent pale mineral cliff highlight edge
    const hiPts = fissures[f].map(([fx, fy]) => ({ x: fx - 9, y: fy + 4 }));
    flyingWhiteStroke(ctx, hiPts, {
      width: 16,
      bristles: 5,
      color: PAL.malachiteLight,
      alpha: 0.22,
      dryness: 0.52,
      seed: seed + 200 + f * 13,
    });
  }

  // Authentic Fan Kuan Raindrop-dot texture strokes (雨点皴)
  for (let i = 0; i < cunCount; i++) {
    const u = rng.float(0.03, 0.97);
    const x = lerp(minX, maxX, u);
    // Approximate top Y on ridge
    let ry = minY;
    for (let k = 0; k < ridgePts.length - 1; k++) {
      const a = ridgePts[k];
      const b = ridgePts[k + 1];
      if (x >= a[0] && x <= b[0]) {
        const frac = (x - a[0]) / Math.max(1, b[0] - a[0]);
        ry = lerp(a[1], b[1], frac);
        break;
      }
    }
    const depth = Math.pow(rng.next(), 0.78);
    const y = lerp(ry + 18, baseY - 120, depth);
    // Higher density near upper cliff ridges & vertical crags
    const n = valueNoise2D(x * 0.0045, y * 0.0038, seed + 555);
    if (n < 0.26 && rng.chance(0.7)) continue;

    const shadePick = rng.next();
    const col = shadePick < 0.52
      ? PAL.inkHeavy
      : shadePick < 0.76
        ? PAL.inkMid
        : shadePick < 0.9
          ? PAL.azuriteDark
          : PAL.malachiteDark;
    const len = rng.float(10, 26);
    const ang = Math.PI * 0.5 + rng.range(-0.18, 0.16);
    cunStroke(ctx, x, y, ang, len, {
      type: 'yudian',
      color: col,
      alpha: rng.float(0.28, 0.68) * (1 - depth * 0.35),
      width: rng.float(2.4, 5.2),
      seed: seed + 1000 + i * 7,
    });
  }

  // Summit Fan Kuan "velvet cap" dwarf shrubs (巅顶密林苔点)
  for (let i = 0; i < shrubCount; i++) {
    const k = rng.int(0, ridgePts.length - 2);
    const a = ridgePts[k];
    const b = ridgePts[k + 1];
    const frac = rng.next();
    const sx = lerp(a[0], b[0], frac);
    const sy = lerp(a[1], b[1], frac) + rng.float(4, 24);
    const rx = rng.float(4, 13);
    const ry = rng.float(5, 16);
    cunStroke(ctx, sx, sy, Math.PI * 0.5 + rng.range(-0.22, 0.22), ry * 1.4, {
      type: 'yudian',
      color: i % 3 === 0 ? PAL.malachiteDark : PAL.inkCore,
      alpha: rng.float(0.55, 0.88),
      width: rx * 1.15,
      seed: seed + 3000 + i * 11,
    });
  }

  ctx.restore();

  // Monumental brushed ridge outline
  const ridgeObj = ridgePts.map(([x, y]) => ({ x, y }));
  taperedBrushStroke(ctx, ridgeObj, {
    width: contourWidth,
    widthStart: contourWidth * 0.45,
    widthEnd: contourWidth * 0.35,
    color: PAL.inkCore,
    alpha: 0.72,
    seed: seed + 909,
    wobble: 0.28,
  });
}

function getPeakCacheCanvas() {
  if (peakCacheCanvas) return peakCacheCanvas;
  const c = makeOffscreen(PEAK_CACHE_W, PEAK_CACHE_H);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(-PEAK_ORIGIN_X, -PEAK_ORIGIN_Y);

  // Far flanking ethereal receding blue-green ridges
  drawFanKuanMass(ctx, [
    [-440, 260], [-280, 90], [-140, -10], [-20, -180], [90, -290],
    [210, -240], [340, -390], [440, -320], [540, -160],
  ], {
    baseY: 560,
    topColor: rgba(PAL.azuriteLight, 0.42),
    midColor: rgba(PAL.malachiteLight, 0.3),
    botColor: rgba(PAL.paperWarm, 0.14),
    azuriteAlpha: 0.28,
    malachiteAlpha: 0.22,
    ochreAlpha: 0.08,
    seed: 511,
    cunCount: 160,
    shrubCount: 22,
    contourWidth: 2.6,
  });

  drawFanKuanMass(ctx, [
    [980, -210], [1120, -360], [1260, -470], [1390, -410],
    [1510, -520], [1630, -390], [1760, -210], [1900, 10],
  ], {
    baseY: 560,
    topColor: rgba(PAL.azurite, 0.46),
    midColor: rgba(PAL.malachiteLight, 0.32),
    botColor: rgba(PAL.paperWarm, 0.14),
    azuriteAlpha: 0.3,
    malachiteAlpha: 0.24,
    ochreAlpha: 0.1,
    seed: 523,
    cunCount: 180,
    shrubCount: 26,
    contourWidth: 2.8,
  });

  // THE MONUMENTAL NORTHERN SONG CENTRAL PEAK (巨峰主山 — Fan Kuan tribute)
  drawFanKuanMass(ctx, [
    [120, 480], [160, 110], [210, -210], [250, -540], [305, -770],
    [390, -960], [490, -1080], [600, -1120], [720, -1095], [840, -1115],
    [955, -1060], [1045, -935], [1105, -760], [1155, -510], [1215, -195],
    [1285, 160], [1340, 490],
  ], {
    baseY: 560,
    topColor: '#364444',
    midColor: '#566b63',
    botColor: '#8d9b8e',
    azuriteAlpha: 0.38,
    malachiteAlpha: 0.28,
    ochreAlpha: 0.18,
    seed: 500,
    cunCount: 780,
    shrubCount: 120,
    contourWidth: 5.0,
    fissures: [
      [[420, -960], [400, -680], [440, -390], [385, -80], [340, 260]],
      [[610, -1100], [595, -810], [635, -510], [600, -190], [560, 240]],
      [[845, -1095], [815, -840], [875, -520], [840, -180], [820, 260]],
      [[980, -960], [955, -670], [995, -360], [965, -20], [1030, 310]],
      [[290, -650], [320, -380], [270, -110], [250, 220]],
      [[1090, -680], [1075, -380], [1110, -110], [1140, 260]],
      // Dark rocky ravine framing the plunging waterfall cleft on the right shoulder
      [[1015, -740], [1045, -520], [1020, -260], [1050, 40], [1025, 360]],
    ],
  });

  // Dramatic dark ink-green shoulder cliff cradling the waterfall slot
  drawFanKuanMass(ctx, [
    [940, 520], [970, 210], [995, -60], [1025, -155], [1070, -140],
    [1085, 60], [1110, 520],
  ], {
    baseY: 560,
    topColor: '#25312e',
    midColor: '#364a42',
    botColor: '#667a6c',
    azuriteAlpha: 0.28,
    malachiteAlpha: 0.34,
    ochreAlpha: 0.14,
    seed: 577,
    cunCount: 150,
    shrubCount: 28,
    contourWidth: 3.4,
  });

  // Right craggy secondary boulder bluff (creating deep atmospheric slot)
  drawFanKuanMass(ctx, [
    [1135, 520], [1155, 190], [1185, -135], [1235, -255], [1310, -230],
    [1380, -40], [1465, 220], [1540, 520],
  ], {
    baseY: 560,
    topColor: '#2c3a37',
    midColor: '#485d54',
    botColor: '#7a8c7e',
    azuriteAlpha: 0.32,
    malachiteAlpha: 0.32,
    ochreAlpha: 0.18,
    seed: 589,
    cunCount: 190,
    shrubCount: 34,
    contourWidth: 3.6,
  });

  // Left flanking rocky promontory
  drawFanKuanMass(ctx, [
    [-190, 530], [-130, 210], [-65, -20], [20, -130], [125, -110],
    [225, 45], [305, 290], [360, 530],
  ], {
    baseY: 560,
    topColor: '#2e3b38',
    midColor: '#4c5f55',
    botColor: '#849383',
    azuriteAlpha: 0.24,
    malachiteAlpha: 0.32,
    ochreAlpha: 0.16,
    seed: 593,
    cunCount: 170,
    shrubCount: 30,
    contourWidth: 3.4,
  });

  ctx.restore();
  peakCacheCanvas = c;
  return c;
}

// ---------- Dynamic landscape layers ----------

function drawSkyAndPaper(ctx, env) {
  // Huge bleed covering zoom=0.38..1.0 across full scroll range
  const minX = -3400;
  const maxX = 4400;
  const minY = -1700;
  const maxY = 1900;
  const w = maxX - minX;
  const h = maxY - minY;

  const skyGrad = ctx.createLinearGradient(0, minY, 0, maxY);
  skyGrad.addColorStop(0, '#dfd0b0');
  skyGrad.addColorStop(0.28, '#ebe0c6');
  skyGrad.addColorStop(0.54, '#f3ebd8');
  skyGrad.addColorStop(0.76, '#eae0c8');
  skyGrad.addColorStop(1, '#dfd1b3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(minX, minY, w, h);

  // Warm Shu-Xuan paper grain tiled seamlessly across full bleed
  const xuan = createXuanPaperTexture(512, 512, { raw: false, seed: 305, baseColor: '#eadec2' });
  tileTexture(ctx, xuan, minX, minY, w, h, 0.42, 0, 0);

  // Soft pale azurite aerial wash far above the peak for luminous depth
  const zenithWash = ctx.createRadialGradient(780, -820, 120, 780, -820, 1850);
  zenithWash.addColorStop(0, rgba(PAL.azuriteLight, 0.09));
  zenithWash.addColorStop(0.55, rgba(PAL.paperLight, 0.06));
  zenithWash.addColorStop(1, 'rgba(235, 224, 198, 0)');
  ctx.fillStyle = zenithWash;
  ctx.fillRect(minX, minY, w, h);

  // Pale silk-ink distant mountain wisps beyond left & right bleeds so zoomed horizon never ends
  const farRanges = [
    { pts: [[-3300, 460], [-2700, 120], [-2100, 260], [-1450, -140], [-900, 40], [-360, 220]], col: rgba(PAL.azuriteLight, 0.16) },
    { pts: [[1480, 230], [1980, -120], [2560, 40], [3120, -210], [3720, 110], [4360, 390]], col: rgba(PAL.azuriteLight, 0.15) },
  ];
  for (const r of farRanges) {
    ctx.beginPath();
    ctx.moveTo(r.pts[0][0], 1100);
    for (const [px, py] of r.pts) ctx.lineTo(px, py);
    ctx.lineTo(r.pts[r.pts.length - 1][0], 1100);
    ctx.closePath();
    ctx.fillStyle = r.col;
    ctx.fill();
  }

  // Subtle wild geese V-formation drifting across upper heaven whitespace (classic Song life!)
  const flockX = 1120 - env.t * 14 % 1800;
  ctx.save();
  ctx.strokeStyle = rgba(PAL.inkMid, 0.42);
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const gx = flockX + i * 36 + (i % 2) * 14;
    const gy = -480 + Math.abs(i - 2.5) * 26 + Math.sin(env.t * 3.8 + i) * 4;
    const flap = Math.sin(env.t * 6.5 + i * 1.1) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy - 4 - flap);
    ctx.quadraticCurveTo(gx - 4, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 7, gx + 12, gy - 4 - flap);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCloudBand(ctx, cx, cy, width, height, alpha, seed) {
  const grad = ctx.createLinearGradient(0, cy - height * 0.55, 0, cy + height * 0.55);
  grad.addColorStop(0, 'rgba(244, 236, 218, 0)');
  grad.addColorStop(0.32, rgba(PAL.paperLight, alpha));
  grad.addColorStop(0.64, rgba(PAL.paperLight, alpha * 0.92));
  grad.addColorStop(1, 'rgba(244, 236, 218, 0)');
  ctx.fillStyle = grad;

  const lobes = 9;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.5, cy + height * 0.35);
  for (let i = 0; i <= lobes; i++) {
    const u = i / lobes;
    const px = cx - width * 0.5 + width * u;
    const wave = (valueNoise2D(u * 4.5, seed * 0.13, seed) - 0.5) * height * 0.42;
    const py = cy - height * 0.25 + wave - Math.sin(u * Math.PI) * height * 0.18;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(cx + width * 0.5, cy + height * 0.42);
  ctx.closePath();
  ctx.fill();
}

function drawMonumentalPeakLayer(ctx, env, cam) {
  // Slow majestic parallax: monumental peak looms overhead & drifts softly
  const dx = env.scrollDx;
  const parX = -dx * 0.62 - cam.extraShift * 0.28 + 160;
  const parY = (GROUND_Y - cam.camY) * 0.24 + 40;

  ctx.save();
  ctx.translate(parX, parY);

  const cached = getPeakCacheCanvas();
  if (cached) {
    ctx.drawImage(cached, PEAK_ORIGIN_X, PEAK_ORIGIN_Y);
  }

  // Animated plunging slender waterfall (飞瀑) down the dark right cleft
  const wfX = 1110;
  const wfTop = -175;
  const wfBot = 535;
  ctx.save();
  // Soft pale waterfall channel backdrop
  const wfGrad = ctx.createLinearGradient(wfX - 18, wfTop, wfX + 18, wfTop);
  wfGrad.addColorStop(0, 'rgba(246, 240, 224, 0)');
  wfGrad.addColorStop(0.28, rgba(PAL.paperLight, 0.88));
  wfGrad.addColorStop(0.55, rgba(PAL.paperLight, 0.96));
  wfGrad.addColorStop(1, 'rgba(246, 240, 224, 0)');
  ctx.fillStyle = wfGrad;
  ctx.fillRect(wfX - 20, wfTop, 40, wfBot - wfTop);

  // Flowing silk waterfall streaks animated cleanly by env.t
  const phase = (env.t * 165) % 90;
  ctx.strokeStyle = rgba(PAL.azuriteLight, 0.42);
  ctx.lineWidth = 2.0;
  for (let s = -1; s <= 1; s++) {
    ctx.beginPath();
    for (let y = wfTop + phase - 90; y < wfBot; y += 90) {
      const y0 = Math.max(wfTop, y);
      const y1 = Math.min(wfBot, y + 48);
      if (y1 > y0) {
        ctx.moveTo(wfX + s * 6 + Math.sin(y0 * 0.03) * 1.5, y0);
        ctx.lineTo(wfX + s * 6 + Math.sin(y1 * 0.03) * 1.5, y1);
      }
    }
    ctx.stroke();
  }
  // Plunging mist spray plume at waterfall foot
  for (let i = 0; i < 4; i++) {
    const pulse = Math.sin(env.t * 2.2 + i * 1.7) * 12;
    inkWashBlob(ctx, wfX + (i - 1.5) * 26 + pulse * 0.4, wfBot - 20 - i * 12, 68 + i * 16, 28 + i * 8, {
      color: PAL.paperLight,
      alpha: 0.42,
      layers: 2,
      seed: 640 + i * 19,
      wetEdge: false,
    });
  }
  ctx.restore();

  // Horizontal drifting waist cloud bands (云雾拦腰 — signature Song depth!)
  const driftA = Math.sin(env.t * 0.35) * 42;
  const driftB = Math.cos(env.t * 0.28 + 1.2) * 55;
  drawCloudBand(ctx, 560 + driftA, 290, 2900, 210, 0.88, 701);
  drawCloudBand(ctx, 180 + driftB, 420, 2500, 175, 0.72, 709);
  drawCloudBand(ctx, 1180 - driftA * 0.8, 170, 1950, 150, 0.56, 719);
  drawCloudBand(ctx, 690 + driftB * 0.6, -610, 1800, 130, 0.28, 733);

  ctx.restore();
}

function drawGnarledPine(ctx, x, y, scale, flip, seed, swayT = 0) {
  const rng = rngFrom(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (flip ? -1 : 1), scale);

  // Subtle wind sway in upper crown
  const sway = Math.sin(swayT * 1.35 + seed) * 2.8;

  // Exposed clinging roots
  taperedBrushStroke(ctx, [
    { x: -12, y: 12 }, { x: -4, y: 2 }, { x: 4, y: 8 },
  ], { width: 5, color: PAL.inkCore, alpha: 0.82, seed: seed + 1 });

  // Gnarled flying-white pine trunk
  const trunkPts = [
    { x: 0, y: 6 },
    { x: -14, y: -38 },
    { x: 16, y: -92 },
    { x: -8 + sway * 0.35, y: -152 },
    { x: 18 + sway * 0.7, y: -206 },
  ];
  taperedBrushStroke(ctx, trunkPts, {
    width: 14,
    widthStart: 17,
    widthMid: 11,
    widthEnd: 4.5,
    color: PAL.inkCore,
    alpha: 0.88,
    seed: seed + 2,
    wobble: 0.24,
  });
  flyingWhiteStroke(ctx, trunkPts, {
    width: 12,
    bristles: 6,
    color: PAL.ochreDark,
    alpha: 0.42,
    dryness: 0.56,
    seed: seed + 3,
  });

  // Dramatic lateral branches & Song pine-needle fan whorls
  const branches = [
    [{ x: -4, y: -74 }, { x: -56, y: -66 }, { x: -94 + sway * 0.5, y: -56 }],
    [{ x: 10, y: -116 }, { x: 64, y: -124 }, { x: 102 + sway * 0.7, y: -112 }],
    [{ x: -6 + sway * 0.3, y: -154 }, { x: -58 + sway * 0.5, y: -164 }, { x: -86 + sway * 0.8, y: -152 }],
    [{ x: 12 + sway * 0.6, y: -194 }, { x: 52 + sway, y: -208 }, { x: 76 + sway, y: -198 }],
    [{ x: 14 + sway * 0.7, y: -202 }, { x: -14 + sway, y: -232 }, { x: -34 + sway, y: -222 }],
  ];
  for (let b = 0; b < branches.length; b++) {
    const bp = branches[b];
    taperedBrushStroke(ctx, bp, {
      width: 6.2 - b * 0.55,
      widthStart: 7,
      widthEnd: 2,
      color: PAL.inkCore,
      alpha: 0.84,
      seed: seed + 10 + b,
    });
    const tip = bp[bp.length - 1];
    // Layered malachite & ink needle fans
    for (let w = 0; w < 3; w++) {
      const fx = tip.x + (w - 1) * 20;
      const fy = tip.y - (w === 1 ? 8 : 2) + rng.range(-3, 3);
      inkWashBlob(ctx, fx, fy, 26, 10, {
        color: w === 1 ? PAL.malachite : PAL.malachiteDark,
        alpha: 0.45,
        layers: 2,
        seed: seed + 50 + b * 9 + w,
        wetEdge: false,
      });
      ctx.strokeStyle = PAL.inkCore;
      ctx.lineWidth = 1.3;
      const needles = 9;
      for (let n = 0; n < needles; n++) {
        const a = Math.PI + (n / (needles - 1)) * Math.PI;
        const r = rng.float(15, 25);
        ctx.beginPath();
        ctx.moveTo(fx, fy + 4);
        ctx.lineTo(fx + Math.cos(a) * r, fy + 4 + Math.sin(a) * r * 0.58);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawJaggedRock(ctx, x, y, w, h, seed) {
  const rng = rngFrom(seed);
  const pts = [
    [x - w * 0.5, y],
    [x - w * 0.46, y - h * 0.48],
    [x - w * 0.22, y - h * 0.92],
    [x + w * 0.14, y - h * 0.98],
    [x + w * 0.42, y - h * 0.62],
    [x + w * 0.5, y],
  ];
  ctx.save();
  tracePoly(ctx, pts);
  const g = ctx.createLinearGradient(x, y - h, x, y);
  g.addColorStop(0, '#5a685e');
  g.addColorStop(0.55, '#86917f');
  g.addColorStop(1, '#c4b898');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();

  // Azurite/malachite moss cap wash
  inkWashBlob(ctx, x - w * 0.08, y - h * 0.85, w * 0.45, h * 0.28, {
    color: PAL.malachite,
    alpha: 0.34,
    layers: 2,
    seed: seed + 3,
    wetEdge: false,
  });
  inkWashBlob(ctx, x + w * 0.15, y - h * 0.5, w * 0.35, h * 0.4, {
    color: PAL.ochre,
    alpha: 0.22,
    layers: 2,
    seed: seed + 7,
    wetEdge: false,
  });
  // Raindrop / axe-cut shading facets
  for (let i = 0; i < 16; i++) {
    cunStroke(
      ctx,
      x + rng.range(-w * 0.38, w * 0.38),
      y - rng.float(h * 0.12, h * 0.86),
      Math.PI * 0.5 + rng.range(-0.35, 0.2),
      rng.float(10, 24),
      {
        type: 'yudian',
        color: PAL.inkHeavy,
        alpha: rng.float(0.28, 0.62),
        width: rng.float(2.4, 4.6),
        seed: seed + 20 + i,
      }
    );
  }
  ctx.restore();

  taperedBrushStroke(ctx, pts.slice(0, -1).map(([px, py]) => ({ x: px, y: py })), {
    width: 3.4,
    widthStart: 2.2,
    widthEnd: 1.6,
    color: PAL.inkCore,
    alpha: 0.85,
    seed: seed + 99,
  });
}

function drawMidgroundStreamAndWoods(ctx, env, cam) {
  const shiftX = -cam.extraShift;
  const shiftY = GROUND_Y - cam.camY;

  ctx.save();
  ctx.translate(shiftX, shiftY);

  // Winding clear mountain stream (清溪) cutting across the valley floor below the trail
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-1900, 1020);
  ctx.bezierCurveTo(-900, 960, -100, 1010, 520, 910);
  ctx.bezierCurveTo(1060, 810, 1650, 740, 2450, 720);
  ctx.lineTo(2450, 1520);
  ctx.lineTo(-1900, 1520);
  ctx.closePath();
  const sGrad = ctx.createLinearGradient(0, 760, 0, 1280);
  sGrad.addColorStop(0, rgba(PAL.waterTint, 0.52));
  sGrad.addColorStop(0.5, rgba(PAL.azuriteLight, 0.24));
  sGrad.addColorStop(1, rgba(PAL.paperWarm, 0.1));
  ctx.fillStyle = sGrad;
  ctx.fill();

  // Delicate ink ripples drifting along stream
  ctx.strokeStyle = rgba(PAL.azuriteDark, 0.24);
  ctx.lineWidth = 1.6;
  const rOff = (env.t * 28) % 160;
  for (let i = 0; i < 18; i++) {
    const rx = -1100 + i * 210 - rOff;
    const ry = 1040 - (rx + 900) * 0.06 + Math.sin(i * 1.9) * 32;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 42, ry - 4, rx + 84, ry + 1);
    ctx.stroke();
  }
  ctx.restore();

  // Dense foot-of-mountain woods (山脚密林) anchored along the uphill flank behind the trail
  const trees = [
    { x: -1240, scale: 0.72, flip: false, seed: 801 },
    { x: -880, scale: 0.94, flip: true, seed: 802 },
    { x: -520, scale: 0.78, flip: false, seed: 803 },
    { x: -240, scale: 1.05, flip: true, seed: 804 },
    { x: 180, scale: 0.88, flip: false, seed: 805 },
    { x: 460, scale: 0.76, flip: true, seed: 806 },
    { x: 860, scale: 1.12, flip: false, seed: 807 },
    { x: 1180, scale: 0.95, flip: true, seed: 808 },
    { x: 1520, scale: 1.08, flip: false, seed: 809 },
    { x: 1860, scale: 0.84, flip: true, seed: 810 },
    { x: 2220, scale: 0.92, flip: false, seed: 811 },
  ];

  // Lower grove ink-wash canopy clusters behind the bluestone path
  for (let i = 0; i < 24; i++) {
    const gx = -1500 + i * 175;
    const gy = sampleMountainWorldY(gx) + 60 + (i % 3) * 28;
    inkWashBlob(ctx, gx, gy, 95, 58, {
      color: i % 3 === 0 ? PAL.malachiteDark : i % 3 === 1 ? PAL.inkMid : PAL.azuriteDark,
      alpha: 0.24,
      layers: 2,
      seed: 850 + i * 13,
      wetEdge: false,
    });
  }

  for (const tr of trees) {
    const baseY = sampleMountainWorldY(tr.x) - 4;
    drawGnarledPine(ctx, tr.x, baseY, tr.scale, tr.flip, tr.seed, env.t);
  }

  // Jagged boulders anchoring cliff bends behind the road
  const rocks = [
    { x: -640, w: 180, h: 120, seed: 871 },
    { x: 50, w: 220, h: 145, seed: 872 },
    { x: 640, w: 195, h: 118, seed: 873 },
    { x: 1320, w: 260, h: 175, seed: 874 },
    { x: 1980, w: 210, h: 132, seed: 875 },
  ];
  for (const rk of rocks) {
    drawJaggedRock(ctx, rk.x, sampleMountainWorldY(rk.x) + 18, rk.w, rk.h, rk.seed);
  }

  // Tiny authentic Fan Kuan donkey-caravan echo far below in the valley mist (subtle homage!)
  const carX = 280;
  const carY = sampleMountainWorldY(carX) + 185;
  ctx.save();
  ctx.globalAlpha = 0.58;
  for (let d = 0; d < 2; d++) {
    const dx = carX + d * 28;
    const dy = carY - d * 4;
    ctx.fillStyle = PAL.inkHeavy;
    ctx.beginPath();
    ctx.ellipse(dx, dy - 7, 6.5, 3.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dx - 4, dy - 4, 1.5, 5);
    ctx.fillRect(dx + 3, dy - 4, 1.5, 5);
    ctx.fillStyle = PAL.ochreLight;
    ctx.beginPath();
    ctx.ellipse(dx - 1, dy - 11, 3.6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function drawBluestoneMountainPath(ctx, cam) {
  const shiftX = -cam.extraShift;
  const shiftY = GROUND_Y - cam.camY;
  const minU = -2800;
  const maxU = 4200;
  const step = 48;

  ctx.save();
  ctx.translate(shiftX, shiftY);

  // Fill hillside earth beneath the stone path so zooming out never floats
  ctx.beginPath();
  ctx.moveTo(minU, sampleMountainWorldY(minU));
  for (let u = minU; u <= maxU; u += step) {
    ctx.lineTo(u, sampleMountainWorldY(u));
  }
  ctx.lineTo(maxU, 1900);
  ctx.lineTo(minU, 1900);
  ctx.closePath();

  const earthGrad = ctx.createLinearGradient(0, 560, 0, 1450);
  earthGrad.addColorStop(0, '#cfc7ac');
  earthGrad.addColorStop(0.2, '#b9ae8f');
  earthGrad.addColorStop(0.55, '#a89a78');
  earthGrad.addColorStop(1, '#d8c9a8');
  ctx.fillStyle = earthGrad;
  ctx.fill();

  // Soft malachite-moss & ochre mineral washes along the embankment face
  for (let u = -2200; u <= 3600; u += 260) {
    const ry = sampleMountainWorldY(u);
    inkWashBlob(ctx, u, ry + 78, 170, 56, {
      color: Math.abs(u) % 520 < 260 ? PAL.malachite : PAL.ochre,
      alpha: 0.16,
      layers: 2,
      seed: 900 + Math.round(u * 0.1),
      wetEdge: false,
    });
  }

  // Carved bluestone paved path ribbon along top crest (exact surface = sampleMountainWorldY)
  ctx.beginPath();
  ctx.moveTo(minU, sampleMountainWorldY(minU) - 2);
  for (let u = minU; u <= maxU; u += step) {
    ctx.lineTo(u, sampleMountainWorldY(u) - 2);
  }
  for (let u = maxU; u >= minU; u -= step) {
    ctx.lineTo(u, sampleMountainWorldY(u) + 34);
  }
  ctx.closePath();
  ctx.fillStyle = '#c5c7b2';
  ctx.fill();

  // Pale azurite shadow wash along bottom stone edge
  ctx.beginPath();
  ctx.moveTo(minU, sampleMountainWorldY(minU) + 18);
  for (let u = minU; u <= maxU; u += step) {
    ctx.lineTo(u, sampleMountainWorldY(u) + 18);
  }
  ctx.lineTo(maxU, sampleMountainWorldY(maxU) + 38);
  ctx.lineTo(minU, sampleMountainWorldY(minU) + 38);
  ctx.closePath();
  ctx.fillStyle = rgba(PAL.azuriteDark, 0.16);
  ctx.fill();

  // Hand-brushed bluestone slab joints & dry ink curb edge
  ctx.strokeStyle = rgba(PAL.inkHeavy, 0.44);
  ctx.lineWidth = 2.0;
  for (let u = -2400; u <= 3800; u += 64) {
    const y0 = sampleMountainWorldY(u);
    const y1 = sampleMountainWorldY(u + 64);
    const slant = ((Math.abs(u) / 64) % 3) * 4 - 4;
    ctx.beginPath();
    ctx.moveTo(u + slant, y0 + 2);
    ctx.lineTo(u - 6 + slant, y0 + 30);
    ctx.stroke();

    // Subtle raindrop moss dappling under slab edge
    if (((Math.abs(u) / 64) | 0) % 2 === 0) {
      cunStroke(ctx, u + 22, y0 + 38, Math.PI * 0.5 + 0.18, 16, {
        type: 'yudian',
        color: PAL.malachiteDark,
        alpha: 0.42,
        width: 3.4,
        seed: 950 + u,
      });
    }
    // Delicate surface stone glint
    ctx.strokeStyle = rgba(PAL.paperLight, 0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(u + 8, y0 + 4);
    ctx.lineTo(u + 46, lerp(y0, y1, 0.72) + 4);
    ctx.stroke();
    ctx.strokeStyle = rgba(PAL.inkHeavy, 0.44);
    ctx.lineWidth = 2.0;
  }

  // Crisp dry-brush upper trail contour line
  const topPts = [];
  for (let u = -2600; u <= 4000; u += 80) {
    topPts.push({ x: u, y: sampleMountainWorldY(u) });
  }
  flyingWhiteStroke(ctx, topPts, {
    width: 6.5,
    bristles: 5,
    color: PAL.inkCore,
    alpha: 0.78,
    dryness: 0.36,
    seed: 991,
  });

  // Scattered cliff moss tufts along road front apron
  const tuftRng = rngFrom(997);
  for (let i = 0; i < 36; i++) {
    const tu = lerp(-1800, 3200, i / 35) + tuftRng.range(-40, 40);
    const ty = sampleMountainWorldY(tu) + tuftRng.float(36, 95);
    ctx.strokeStyle = i % 2 === 0 ? PAL.malachiteDark : PAL.inkMid;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(tu, ty);
    ctx.quadraticCurveTo(tu - 8, ty - 14, tu - 12, ty - 18);
    ctx.moveTo(tu, ty);
    ctx.quadraticCurveTo(tu + 2, ty - 18, tu + 4, ty - 24);
    ctx.moveTo(tu, ty);
    ctx.quadraticCurveTo(tu + 10, ty - 12, tu + 14, ty - 15);
    ctx.stroke();
  }

  ctx.restore();
}

// ---------- Song Blue-Green & Five-Shade Ink Pelican + Bicycle ----------

function drawInkWheel(ctx, hub, r, angle, seed) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Subtle translucent ink tire wash
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 7.4;
  ctx.stroke();

  // Azurite inner rim tint
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.azurite;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Dry-brush flying-white ring accent sweeping wheel rim
  ctx.strokeStyle = rgba(PAL.paperLight, 0.25);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([14, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 16 fine centered-brush ink spokes
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = rgba(PAL.inkHeavy, 0.72);
  ctx.lineWidth = 1.15;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.16;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 6, Math.sin(a + tang) * 6);
    ctx.lineTo(Math.cos(a) * (r - 9.2), Math.sin(a) * (r - 9.2));
    ctx.stroke();
  }
  // Ochre-gold valve mark for crisp visual rotation tracking
  ctx.strokeStyle = PAL.ochreLight;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(r - 9.5, 0);
  ctx.lineTo(r - 17, 0);
  ctx.stroke();
  ctx.restore();

  // Hub medallion
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ochre;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = PAL.paperLight;
  ctx.fill();

  // Tiny dry-brush motion arc near rear bottom rim
  if (seed === 1) {
    ctx.strokeStyle = rgba(PAL.inkMid, 0.28);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, Math.PI * 0.65, Math.PI * 1.15);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInkBirdLeg(ctx, leg, isFar) {
  const fillCol = isFar ? PAL.ochreDark : PAL.ochre;
  const hiCol = isFar ? PAL.ochre : PAL.ochreLight;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper feathered thigh tuck
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10, leg.hip.y - 2);
  ctx.quadraticCurveTo(leg.hip.x - 2, leg.hip.y + 18, lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34));
  ctx.quadraticCurveTo(leg.hip.x + 12, leg.hip.y + 12, leg.hip.x + 8, leg.hip.y - 4);
  ctx.closePath();
  ctx.fillStyle = isFar ? PAL.pelicanShade : PAL.pelicanCream;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Tibiotarsus
  taperedBrushStroke(ctx, [
    { x: leg.hip.x, y: leg.hip.y + 6 },
    { x: lerp(leg.hip.x, leg.ankle.x, 0.5), y: lerp(leg.hip.y, leg.ankle.y, 0.5) },
    { x: leg.ankle.x, y: leg.ankle.y },
  ], {
    width: 8.8,
    widthStart: 9.8,
    widthEnd: 7.4,
    color: PAL.inkCore,
    alpha: 0.92,
    seed: isFar ? 41 : 42,
    wobble: 0.1,
  });
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 7);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.stroke();

  // Tarsometatarsus
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 7.4;
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2);
  ctx.stroke();
  ctx.strokeStyle = hiCol;
  ctx.lineWidth = 4.4;
  ctx.stroke();

  // Intertarsal ankle
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Webbed foot gripping pedal
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x - 1, leg.foot.y - 7, leg.foot.x + 12, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x + 2, leg.foot.y + 5, leg.foot.x - 10, leg.foot.y + 1);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawSongPelicanBike(ctx, pose, env, cam) {
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Ground contact ink wash shadow strictly aligned along uphill stone surface
  ctx.save();
  const shX = (pose.rearContact.x + pose.frontContact.x) * 0.5;
  const shY = (pose.rearContact.y + pose.frontContact.y) * 0.5 + 3;
  ctx.translate(shX, shY);
  ctx.rotate(pose.slopeAngle);
  ctx.fillStyle = rgba(PAL.inkCore, 0.24);
  ctx.beginPath();
  ctx.ellipse(0, 0, 96, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far crank & leg
  ctx.strokeStyle = PAL.inkMid;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.stroke();
  ctx.fillStyle = PAL.inkCore;
  ctx.fillRect(b.pedalLeft.x - 10, b.pedalLeft.y - 2.5, 20, 5.5);
  drawInkBirdLeg(ctx, p.legLeft, true);

  // Far wing
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8, p.wingLeft.elbow.y - 6, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4, p.wingLeft.elbow.y + 8, p.wingLeft.shoulder.x - 8, p.wingLeft.shoulder.y + 12);
  ctx.closePath();
  ctx.fillStyle = PAL.pelicanShade;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Wheels
  drawInkWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, 1);
  drawInkWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, 2);

  // Chain & chainring
  ctx.save();
  ctx.strokeStyle = rgba(PAL.inkHeavy, 0.8);
  ctx.lineWidth = 2.3;
  ctx.setLineDash([4.5, 2.5]);
  ctx.lineDashOffset = -(pose.crankAngle * 14);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6);
  ctx.lineTo(b.bb.x, b.bb.y - 13);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6);
  ctx.lineTo(b.bb.x, b.bb.y + 13);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5, 0, Math.PI * 2);
  ctx.fillStyle = PAL.stoneLight;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.2, 0, Math.PI * 2);
  ctx.fillStyle = PAL.azuriteDark;
  ctx.fill();
  ctx.restore();

  // Mineral blue-green brush-drawn bicycle diamond frame
  const drawBrushTube = (a, c, w, seed) => {
    taperedBrushStroke(ctx, [a, { x: (a.x + c.x) * 0.5, y: (a.y + c.y) * 0.5 }, c], {
      width: w + 3.0,
      widthStart: w + 2.4,
      widthEnd: w + 2.2,
      color: PAL.inkCore,
      alpha: 0.94,
      seed,
      wobble: 0.08,
    });
    ctx.strokeStyle = PAL.azurite;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.strokeStyle = PAL.malachiteLight;
    ctx.lineWidth = Math.max(1.0, w * 0.3);
    ctx.stroke();
  };

  drawBrushTube(b.rearHub, b.bb, 4.2, 101);
  drawBrushTube(b.rearHub, b.seatCluster, 3.8, 102);
  drawBrushTube(b.bb, b.seatCluster, 5.2, 103);
  drawBrushTube(b.seatCluster, b.headTop, 4.6, 104);
  drawBrushTube(b.bb, b.headBottom, 5.4, 105);
  drawBrushTube(b.headTop, b.headBottom, 5.8, 106);
  drawBrushTube(b.headBottom, b.frontHub, 4.6, 107);

  // Seatpost, stem & swept handlebar
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10, b.stemTop.y - 6, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = PAL.stoneLight;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Ochre saddle & tiny brass bell
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8, b.saddleRear.x + 4, b.saddleRear.y + 5);
  ctx.closePath();
  ctx.fillStyle = PAL.ochreDark;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3, 4.8, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = PAL.ochreLight;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Pelican tail feathers with flying-white ink strokes
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12, p.tailBase.y + (i - 1.5) * 4.5);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5, p.tailBase.x + 8, p.tailBase.y + (i - 1.5) * 5.2 + 6);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? PAL.pelicanCream : PAL.pelicanShade;
    ctx.fill();
    ctx.strokeStyle = PAL.inkCore;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Plump white pelican body + graceful S-neck + crest
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
  ctx.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
  ctx.quadraticCurveTo(p.head.x + 8, p.crown.y - 2, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(p.neckMid.x + 12, p.neckMid.y - 4, p.breast.x + 20, p.breast.y - 14, p.breast.x + 12, p.breast.y + 6);
  ctx.bezierCurveTo(p.breast.x + 4, p.belly.y + 16, p.pelvis.x + 6, p.belly.y + 18, p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(p.crown.x, p.crown.y, p.belly.x, p.belly.y + 18);
  bodyGrad.addColorStop(0, PAL.pelicanCream);
  bodyGrad.addColorStop(0.65, '#eee7d1');
  bodyGrad.addColorStop(1, PAL.pelicanShade);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Subtle Song mineral green-blue belly shadow wash
  ctx.save();
  ctx.clip();
  inkWashBlob(ctx, p.belly.x - 4, p.belly.y + 10, 42, 18, {
    color: PAL.azuriteLight,
    alpha: 0.16,
    layers: 2,
    seed: 555,
    wetEdge: false,
  });
  ctx.restore();

  // Brushed centered-tip outline (中锋用笔)
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  flyingWhiteStroke(ctx, [
    { x: p.tailBase.x + 2, y: p.tailBase.y + 4 },
    { x: p.back.x - 8, y: p.back.y - 3 },
    { x: p.shoulder.x - 6, y: p.shoulder.y - 6 },
    { x: p.neckBase.x - 7, y: p.neckBase.y - 5 },
  ], {
    width: 4.5,
    bristles: 4,
    color: PAL.inkCore,
    alpha: 0.56,
    dryness: 0.48,
    seed: 559,
  });

  // Crest tufts
  for (let i = 0; i < p.crestTips.length; i++) {
    const tip = p.crestTips[i];
    taperedBrushStroke(ctx, [
      { x: p.crown.x - 2, y: p.crown.y + 5 + i * 3 },
      { x: lerp(p.crown.x, tip.x, 0.55), y: lerp(p.crown.y, tip.y, 0.55) },
      tip,
    ], { width: 4.6 - i * 0.6, color: PAL.inkCore, alpha: 0.85, seed: 560 + i });
  }
  ctx.restore();

  // Beak & billowing gular pouch in warm ochre mineral washes
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 8, p.pouchMid.x, p.pouchMid.y);
  ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 6, p.beakTip.x - 2, p.beakTip.y + 1);
  ctx.lineTo(p.beakBaseBottom.x + 6, p.beakBaseBottom.y - 2);
  ctx.closePath();
  ctx.fillStyle = PAL.pouchWarm;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.lineTo(p.beakNail.x, p.beakNail.y);
  ctx.quadraticCurveTo(p.beakTip.x - 6, p.beakTip.y + 4, p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PAL.beakOchre;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  // Expressive determined Song ink eye
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.9, 0, Math.PI * 2);
  ctx.fillStyle = PAL.paperLight;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = PAL.inkCore;
  ctx.fill();

  // Near wing gripping handlebar with dark ink-and-azurite primary feathers
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.wingRight.shoulder.x - 10, p.wingRight.shoulder.y - 4);
  ctx.quadraticCurveTo(p.wingRight.elbow.x + 14, p.wingRight.elbow.y - 16, p.wingRight.hand.x + 2, p.wingRight.hand.y - 3);
  ctx.quadraticCurveTo(p.wingRight.wrist.x - 4, p.wingRight.wrist.y + 10, p.wingRight.elbow.x - 10, p.wingRight.elbow.y + 16);
  ctx.quadraticCurveTo(p.shoulder.x - 28, p.back.y + 14, p.wingRight.shoulder.x - 10, p.wingRight.shoulder.y - 4);
  ctx.closePath();
  const wingGrad = ctx.createLinearGradient(p.wingRight.shoulder.x, p.wingRight.shoulder.y, p.wingRight.elbow.x, p.wingRight.elbow.y + 14);
  wingGrad.addColorStop(0, PAL.pelicanCream);
  wingGrad.addColorStop(0.65, '#dce0cd');
  wingGrad.addColorStop(1, '#313f42');
  ctx.fillStyle = wingGrad;
  ctx.fill();
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Calligraphic wing covert ridges
  for (let i = 0; i < 3; i++) {
    taperedBrushStroke(ctx, [
      { x: lerp(p.wingRight.shoulder.x, p.wingRight.elbow.x, 0.2 + i * 0.16), y: lerp(p.wingRight.shoulder.y, p.wingRight.elbow.y, 0.18 + i * 0.16) },
      { x: lerp(p.wingRight.elbow.x, p.wingRight.hand.x, 0.12 + i * 0.18), y: lerp(p.wingRight.elbow.y, p.wingRight.hand.y, 0.25 + i * 0.14) + 5 },
    ], { width: 2.3, color: PAL.azuriteDark, alpha: 0.65, seed: 580 + i });
  }
  ctx.restore();

  // Near crank & leg
  ctx.strokeStyle = PAL.inkCore;
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);
  ctx.stroke();
  ctx.strokeStyle = PAL.stoneLight;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = PAL.inkCore;
  ctx.fillRect(b.pedalRight.x - 11, b.pedalRight.y - 2.5, 22, 6);
  drawInkBirdLeg(ctx, p.legRight, false);

  // Subtle ink cloud-puff & uphill determination drops during climb
  if (cam.colophonAlpha > 0.1) {
    const puffPhase = (env.t * 2.5) % 1;
    ctx.save();
    ctx.globalAlpha = cam.colophonAlpha * (1 - puffPhase) * 0.65;
    inkWashBlob(
      ctx,
      pose.rearContact.x - 24 - puffPhase * 56,
      pose.rearContact.y - 12 - puffPhase * 10,
      14 + puffPhase * 18,
      7 + puffPhase * 7,
      { color: PAL.inkSoft, alpha: 0.45, layers: 2, seed: 599, wetEdge: false }
    );
    ctx.restore();
  }

  ctx.restore();
}

function drawClimbColophon(ctx, env, cam) {
  if (cam.colophonAlpha <= 0.01) return;

  ctx.save();
  // Undo stage scroll so poetic colophon stays crisp & legible in 1080p screen space
  ctx.translate(-env.scrollDx, 0);
  ctx.globalAlpha = cam.colophonAlpha;

  const boxX = 936;
  const boxY = 178;
  const boxW = 368;
  const boxH = 104;

  // Delicate translucent silk-paper backing strip for crisp readability over ink washes
  ctx.fillStyle = rgba(PAL.paperLight, 0.84);
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = rgba(PAL.inkMid, 0.55);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = rgba(PAL.azurite, 0.35);
  ctx.lineWidth = 1.0;
  ctx.strokeRect(boxX + 5, boxY + 5, boxW - 10, boxH - 10);

  // Red Song mountain-climbing seal
  drawStampSeal(ctx, boxX + 38, boxY + 52, 42, '登高', {
    style: 'baiwen',
    color: PAL.sealRed,
    paperColor: PAL.paperLight,
    seed: 5055,
  });

  // Poetic Chinese colophon matching prompt requirement
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PAL.inkCore;
  ctx.font = '700 26px "FangSong", "KaiTi", "SimSun", "Microsoft YaHei", serif';
  ctx.fillText('山脚小径 · 奋力爬坡中', boxX + 70, boxY + 38);

  ctx.fillStyle = PAL.azuriteDark;
  ctx.font = '500 15px "Segoe UI", Georgia, serif';
  ctx.fillText('Foothill Trail · Climbing Steadily', boxX + 71, boxY + 70);

  // Subtle leader line angling gently down toward the tiny climbing pelican at screen (500, 842)
  const targetX = CENTER_X + 30;
  const targetY = GROUND_Y - 125 * cam.zoom - 46;
  ctx.strokeStyle = rgba(PAL.sealRed, 0.62);
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(boxX + 58, boxY + boxH + 6);
  ctx.quadraticCurveTo(boxX - 24, boxY + 260, targetX, targetY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Small red cinnabar ring around the destination end
  ctx.beginPath();
  ctx.arc(targetX, targetY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = PAL.sealRed;
  ctx.fill();

  ctx.restore();
}

function drawSongTitleLabel(ctx, env) {
  drawTitleCard(ctx, {
    env,
    index: 5,
    zh: '宋代青绿水墨山水',
    en: 'Song Blue-Green Shanshui',
    era: '约1000',
    style: 'ink',
    position: 'top-left',
    bg: rgba('#f2e8cf', 0.90),
    border: '#386f8f',
    accent: PAL.sealRed,
    titleColor: '#1a2420',
    subColor: '#36544e',
    eraColor: PAL.sealRed,
    fontZh: '"KaiTi", "FangSong", "SimSun", "Microsoft YaHei", serif',
    fontEn: 'Georgia, "Segoe UI", serif',
    marginX: 44,
    marginY: 38,
  });

  // Tiny authentic imperial Song seal tucked neatly beside the card
  ctx.save();
  ctx.translate(-env.scrollDx, 0);
  ctx.font = '700 30px "KaiTi", "FangSong", "SimSun", "Microsoft YaHei", serif';
  const zhW = ctx.measureText('宋代青绿水墨山水').width;
  const cardW = Math.ceil(Math.max(zhW, 180) + 48);
  drawStampSeal(ctx, env.minX + 44 + cardW + 28, 86, 36, '宣和', {
    style: 'zhuwen',
    color: PAL.sealRed,
    paperColor: '#f2e8cf',
    fillBg: true,
    seed: 5001,
  });
  ctx.restore();
}

export default {
  id: 'song',
  index: 5,
  zh: '宋代青绿水墨山水',
  en: 'Song Blue-Green Shanshui',
  era: '约1000',
  getPoseOpts,
  render(ctx, env) {
    const cam = getSongCameraState(env.local);

    ctx.save();
    // MANDATORY: zoom pivots cleanly around current centered world anchor Q = (500 - dx, 842)
    if (Math.abs(cam.zoom - 1.0) > 1e-5) {
      ctx.translate(cam.anchorX, cam.anchorY);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.anchorX, -cam.anchorY);
    }

    // 1. Wide-bleed luminous Xuan paper & sky backdrop
    drawSkyAndPaper(ctx, env);

    // 2. Monumental Fan Kuan central peak + raindrop-dot texture + plunging waterfall + waist clouds
    drawMonumentalPeakLayer(ctx, env, cam);

    // 3. Midground stream, woods, jagged rocks, cliff pines (1.0x world + extra uphill shift)
    drawMidgroundStreamAndWoods(ctx, env, cam);

    // 4. Meandering rising bluestone mountain trail
    drawBluestoneMountainPath(ctx, cam);

    // 5. Song blue-green & five-shade ink pelican + bicycle (centered on Q)
    drawSongPelicanBike(ctx, env.pose, env, cam);

    // Subtle foreground cliff pine silhouettes passing near valley bottom edges
    ctx.save();
    ctx.translate(-cam.extraShift, GROUND_Y - cam.camY);
    drawGnarledPine(ctx, -1120, sampleMountainWorldY(-1120) + 210, 1.32, false, 891, env.t);
    drawGnarledPine(ctx, 2060, sampleMountainWorldY(2060) + 190, 1.24, true, 892, env.t);
    ctx.restore();

    ctx.restore();

    // Screen-pinned poetic climb colophon & Song silk title label (razor sharp at 1080p!)
    drawClimbColophon(ctx, env, cam);
    drawSongTitleLabel(ctx, env);
  },
};
