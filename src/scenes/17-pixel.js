// Scene 17: 8-bit 复古像素游戏 / 8-bit Pixel Game / 1980s
// True low-res 480x270 (exact 1/4 integer scale of 1920x1080) offscreen nearest-neighbor buffer.
// Strict 8-bit retro palette, 10fps quantized sprite motion, real-time pose-locked pit jump,
// coin pickup, ground shadow, dust puffs, and "1UP" popup.
// Zero Math.random(). Zero copyrighted sprites/logos.

import {
  CENTER_X,
  GROUND_Y,
  LOGIC_H,
  LOGIC_MAX_X,
  LOGIC_MIN_X,
  PANEL_WIDTH,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import { clamp, drawTitleCard, hashInts } from '../kit/index.js';

// Exact 1/4 integer scale of 1920x1080 physical viewport -> square pixels (100/27 logical px each).
const BUF_W = 480;
const BUF_H = 270;
const BUF_SCALE = BUF_W / PANEL_WIDTH; // 0.27 exact
const GROUND_BY = Math.round(GROUND_Y * BUF_SCALE); // 227

// Jump & gag timing synced to audio/engine.js (Coin SFX @ 2.45s, 1UP SFX @ 2.95s).
const JUMP_START = 1.8;
const JUMP_END = 3.1;
const JUMP_APEX = (JUMP_START + JUMP_END) * 0.5; // 2.45
const JUMP_PEAK_Y = -142;
const COIN_TRIGGER_LOCAL = 2.42;
const ONEUP_TRIGGER_LOCAL = 2.92;
const ONEUP_END_LOCAL = 4.95;

// World coordinate (local = 3.0 reference frame where dx = 0) of pelican at any local time.
function worldCenterAt(local) {
  return CENTER_X - SCROLL_SPEED * (3.0 - local);
}

const APEX_WORLD_X = worldCenterAt(JUMP_APEX); // 337.037
const TAKEOFF_WORLD_X = worldCenterAt(JUMP_START); // 144.444
const LANDING_WORLD_X = worldCenterAt(JUMP_END); // 529.630

// Deep pit centered directly under the jump apex so both wheels clear edges cleanly.
const PIT_HALF_W = 96;
const PIT_LEFT_WX = Math.round(APEX_WORLD_X - PIT_HALF_W); // 241
const PIT_RIGHT_WX = Math.round(APEX_WORLD_X + PIT_HALF_W); // 433

// Floating coin & mystery brick block aligned to pelican crown/head at apex (local = 2.45).
// At apex: hubMidY = 842 - 142 - 56 = 644, crown ≈ 644 - 209 = 435, headX ≈ APEX_WORLD_X + 23.
const COIN_WX = Math.round(APEX_WORLD_X + 20);
const COIN_WY = 424;
const BLOCK_SIZE_BP = 16;
const BLOCK_WX = COIN_WX;
const BLOCK_WY_BOTTOM = 398;

// Classic limited 8-bit palette (NES / Master System inspired, original values).
const PAL = {
  outline: [12, 12, 20],
  sky0: '#2d5be0',
  sky1: '#4c84f8',
  sky2: '#74abff',
  sky3: '#9ecbff',
  cloudLight: '#fcfcfc',
  cloudMid: '#c8dfff',
  cloudShade: '#8ab4f4',
  mtnFar: '#274fa0',
  mtnMid: '#1d3c7a',
  mtnHi: '#4e7ed0',
  mtnSnow: '#d8ecff',
  hillDark: '#0e4d24',
  hillMid: '#1f8f38',
  hillLight: '#49c84e',
  hillHi: '#88ea68',
  grassHi: '#8cf058',
  grassMid: '#3cb82c',
  grassDark: '#1c6c1c',
  brickHi: '#e48c44',
  brickMid: '#b85c24',
  brickDark: '#783412',
  brickMortar: '#241008',
  pitDark: '#080814',
  pitMid: '#141026',
  pitWall: '#4a2818',
  pitWallDark: '#26120c',
  blockHi: '#ffea78',
  blockMid: '#f4b824',
  blockDark: '#be6c14',
  blockUsed: '#7c5238',
  blockUsedDark: '#4d2e1e',
  coinHi: '#fff698',
  coinMid: '#f8be1c',
  coinDark: '#c07008',
  oneUp: '#58ff48',
  oneUpShade: '#0d3410',
  dustLight: '#f8f0dc',
  dustMid: '#d0bc98',
  // Sprite quantized RGB table
  white: [252, 252, 252],
  cream: [232, 236, 244],
  shade: [176, 194, 218],
  darkWing: [44, 48, 66],
  beakHi: [252, 192, 68],
  beakMid: [236, 144, 28],
  beakDark: [184, 88, 16],
  pouchHi: [252, 168, 148],
  pouchMid: [228, 118, 102],
  pouchDark: [172, 72, 62],
  leg: [236, 134, 34],
  legDark: [158, 78, 18],
  bikeRed: [236, 52, 62],
  bikeHi: [255, 136, 128],
  tire: [28, 32, 46],
  rim: [198, 212, 228],
  gold: [248, 200, 48],
  saddle: [120, 62, 32],
};

// Compact 5x7 crisp pixel bitmap font for authentic low-res HUD & popups.
const FONT_5X7 = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  'D': ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  'I': ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  'M': ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  'S': ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  'U': ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  'V': ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  'W': ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  'X': ['00000', '00000', '10001', '01010', '00100', '01010', '10001'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '?': ['01110', '10001', '00010', '00100', '00100', '00000', '00100'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

// Cached deterministic offscreen canvases (reused every frame, zero per-frame allocations).
let cachedBuf = null;
let cachedSprite = null;

function makeOffscreen(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
}

function getMainBuffer() {
  if (!cachedBuf) {
    const c = makeOffscreen(BUF_W, BUF_H);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    cachedBuf = { canvas: c, ctx: g };
  }
  return cachedBuf;
}

const SPRITE_W = 104;
const SPRITE_H = 96;
const SPRITE_ANCHOR_X = 52;
const SPRITE_ANCHOR_Y = 86;

function getSpriteBuffer() {
  if (!cachedSprite) {
    const c = makeOffscreen(SPRITE_W, SPRITE_H);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    cachedSprite = { canvas: c, ctx: g };
  }
  return cachedSprite;
}

function toBufX(worldX, scrollDx) {
  return (worldX + scrollDx - LOGIC_MIN_X) * BUF_SCALE;
}

function toBufY(worldY) {
  return worldY * BUF_SCALE;
}

function jumpHeightAt(local) {
  if (local <= JUMP_START || local >= JUMP_END) return 0;
  const u = (local - JUMP_START) / (JUMP_END - JUMP_START);
  return Math.sin(u * Math.PI) * JUMP_PEAK_Y;
}

function rgbStr(rgb) {
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function drawPxText(ctx, text, x, y, color, shadowColor = null, scale = 1, align = 'left') {
  const s = Math.max(1, Math.round(scale));
  const str = String(text).toUpperCase();
  const charW = 6 * s;
  const totalW = str.length * charW - s;
  let ox = Math.round(x);
  if (align === 'center') ox = Math.round(x - totalW * 0.5);
  else if (align === 'right') ox = Math.round(x - totalW);
  const oy = Math.round(y);

  const stamp = (col, dx, dy) => {
    ctx.fillStyle = col;
    for (let i = 0; i < str.length; i++) {
      const glyph = FONT_5X7[str[i]] || FONT_5X7[' '];
      const gx = ox + i * charW + dx;
      for (let r = 0; r < 7; r++) {
        const row = glyph[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') {
            ctx.fillRect(gx + c * s, oy + r * s + dy, s, s);
          }
        }
      }
    }
  };

  if (shadowColor) {
    stamp(shadowColor, s, s);
  }
  stamp(color, 0, 0);
}

function drawPxOutlinedText(ctx, text, x, y, color, outlineCol, scale = 1, align = 'center') {
  const s = Math.max(1, Math.round(scale));
  drawPxText(ctx, text, x - s, y, outlineCol, null, s, align);
  drawPxText(ctx, text, x + s, y, outlineCol, null, s, align);
  drawPxText(ctx, text, x, y - s, outlineCol, null, s, align);
  drawPxText(ctx, text, x, y + s, outlineCol, null, s, align);
  drawPxText(ctx, text, x + s, y + s, outlineCol, null, s, align);
  drawPxText(ctx, text, x, y, color, null, s, align);
}

// Integer Bresenham line on low-res buffer.
function pxLine(ctx, x0, y0, x1, y1, color, thick = 1) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  const off = Math.floor(thick * 0.5);

  ctx.fillStyle = color;
  let guard = 400;
  while (guard-- > 0) {
    ctx.fillRect(ix0 - off, iy0 - off, thick, thick);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function pxCircleOutline(ctx, cx, cy, r, color, thick = 1) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const ir = Math.max(1, Math.round(r));
  ctx.fillStyle = color;
  const steps = Math.max(24, ir * 8);
  const off = Math.floor(thick * 0.5);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const px = Math.round(icx + Math.cos(a) * ir);
    const py = Math.round(icy + Math.sin(a) * ir);
    ctx.fillRect(px - off, py - off, thick, thick);
  }
}

function pxDisk(ctx, cx, cy, r, color) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const ir = Math.max(1, Math.round(r));
  ctx.fillStyle = color;
  for (let dy = -ir; dy <= ir; dy++) {
    const span = Math.floor(Math.sqrt(Math.max(0, ir * ir - dy * dy)));
    ctx.fillRect(icx - span, icy + dy, span * 2 + 1, 1);
  }
}

// ---------- Background layers on 480x270 buffer ----------

function drawPixelSky(ctx) {
  // Stepped 8-bit sky bands with subtle ordered checkerboard seams.
  const bands = [
    { y: 0, h: 66, col: PAL.sky0, next: PAL.sky1 },
    { y: 66, h: 58, col: PAL.sky1, next: PAL.sky2 },
    { y: 124, h: 54, col: PAL.sky2, next: PAL.sky3 },
    { y: 178, h: BUF_H - 178, col: PAL.sky3, next: null },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.col;
    ctx.fillRect(0, b.y, BUF_W, b.h);
    if (b.next) {
      const seamY = b.y + b.h - 2;
      ctx.fillStyle = b.next;
      for (let x = 0; x < BUF_W; x += 2) {
        ctx.fillRect(x, seamY, 1, 1);
        ctx.fillRect(x + 1, seamY + 1, 1, 1);
      }
    }
  }

  // Tiny deterministic twinkling pixel stars in upper indigo band.
  ctx.fillStyle = '#c8dcff';
  for (let i = 0; i < 16; i++) {
    const sx = (hashInts(1701, i) % (BUF_W - 20)) + 10;
    const sy = (hashInts(1702, i) % 44) + 6;
    ctx.fillRect(sx, sy, 1, 1);
  }
}

function drawPixelCloud(ctx, x, y, size) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const w = size * 20;
  // Crisp silhouette outline
  ctx.fillStyle = '#1c3670';
  ctx.fillRect(ix + 3, iy + 2, w - 6, 10 * size);
  ctx.fillRect(ix + 7 * size, iy - 4 * size, 8 * size, 6 * size);
  ctx.fillRect(ix + 12 * size, iy - 2 * size, 5 * size, 5 * size);
  ctx.fillRect(ix - 1, iy + 6, w + 2, 7 * size);

  // Mid blue shade base
  ctx.fillStyle = PAL.cloudMid;
  ctx.fillRect(ix + 1, iy + 6, w - 2, 6 * size);
  ctx.fillStyle = PAL.cloudShade;
  ctx.fillRect(ix + 2, iy + 6 + 4 * size, w - 4, 2 * size);

  // Bright puffy top
  ctx.fillStyle = PAL.cloudLight;
  ctx.fillRect(ix + 4, iy + 3, w - 8, 5 * size);
  ctx.fillRect(ix + 7 * size + 1, iy - 3 * size, 6 * size, 5 * size);
  ctx.fillRect(ix + 12 * size + 1, iy - size, 4 * size, 4 * size);
  // Crisp 1px top highlight
  ctx.fillRect(ix + 8 * size, iy - 3 * size, 4 * size, 1);
}

function drawPixelMountain(ctx, cx, baseY, peakH, halfW, shadeSide) {
  const icx = Math.round(cx);
  const step = 2;
  for (let row = 0; row < peakH; row += step) {
    const t = row / peakH;
    const hw = Math.max(2, Math.round(t * halfW));
    const y = baseY - peakH + row;
    if (y >= GROUND_BY || y < 0) continue;

    // Outline rim
    ctx.fillStyle = '#122248';
    ctx.fillRect(icx - hw - 1, y, hw * 2 + 2, step);

    // Snowcap top 28%
    if (t < 0.28) {
      ctx.fillStyle = PAL.mtnSnow;
      ctx.fillRect(icx - hw, y, hw * 2, step);
      ctx.fillStyle = '#a4c8f0';
      ctx.fillRect(icx + (shadeSide ? 0 : -hw), y, hw, step);
    } else {
      ctx.fillStyle = PAL.mtnFar;
      ctx.fillRect(icx - hw, y, hw * 2, step);
      // Light face
      ctx.fillStyle = PAL.mtnHi;
      ctx.fillRect(icx - hw + 1, y, Math.max(1, hw - 1), step);
      // Deep shadow face
      ctx.fillStyle = PAL.mtnMid;
      ctx.fillRect(icx, y, hw, step);
      // Jagged snow fringe edge
      if (t < 0.34 && ((row / step) | 0) % 2 === 0) {
        ctx.fillStyle = PAL.mtnSnow;
        for (let sx = -hw + 2; sx < hw - 2; sx += 4) {
          ctx.fillRect(icx + sx, y, 2, step);
        }
      }
    }
  }
}

function drawFarParallax(ctx, scrollDx) {
  // Far parallax moves at 0.38x of SCROLL_SPEED on screen.
  const paraShift = scrollDx * 0.38 * BUF_SCALE;

  // Puffy drifting pixel clouds (repeating across wide wrap span).
  const cloudSpan = 720;
  const clouds = [
    { x: 60, y: 54, s: 1 },
    { x: 205, y: 38, s: 2 },
    { x: 350, y: 68, s: 1 },
    { x: 495, y: 46, s: 2 },
    { x: 640, y: 62, s: 1 },
  ];
  for (let rep = -1; rep <= 2; rep++) {
    for (const cl of clouds) {
      const bx = Math.round(cl.x + rep * cloudSpan + paraShift * 0.7);
      if (bx > -80 && bx < BUF_W + 40) {
        drawPixelCloud(ctx, bx, cl.y, cl.s);
      }
    }
  }

  // Blocky stepped pixel mountain range.
  const mtnSpan = 640;
  const mtns = [
    { x: 40, h: 98, hw: 74 },
    { x: 185, h: 126, hw: 94 },
    { x: 330, h: 86, hw: 68 },
    { x: 490, h: 138, hw: 108 },
    { x: 600, h: 78, hw: 62 },
  ];
  for (let rep = -2; rep <= 2; rep++) {
    for (const m of mtns) {
      const bx = Math.round(m.x + rep * mtnSpan + paraShift);
      if (bx + m.hw >= -10 && bx - m.hw <= BUF_W + 10) {
        drawPixelMountain(ctx, bx, GROUND_BY, m.h, m.hw, true);
      }
    }
  }
}

function drawMidgroundHillsAndProps(ctx, scrollDx, animLocal, local) {
  // 1.0x world-locked rounded pixel hills & bushes behind the road.
  const hillSpacing = 360;
  const leftWorld = LOGIC_MIN_X - scrollDx - 400;
  const rightWorld = LOGIC_MAX_X - scrollDx + 400;
  const startK = Math.floor(leftWorld / hillSpacing);
  const endK = Math.ceil(rightWorld / hillSpacing);

  for (let k = startK; k <= endK; k++) {
    const h = hashInts(1720, k + 500);
    const wx = k * hillSpacing + (h % 90) - 45;
    // Keep foreground hills out of the pit column silhouette for readability.
    if (wx > PIT_LEFT_WX - 60 && wx < PIT_RIGHT_WX + 60) continue;
    const bx = Math.round(toBufX(wx, scrollDx));
    const rad = 22 + (h % 14);
    const tall = 28 + ((h >>> 4) % 20);
    // Draw rounded stepped pixel mound
    for (let dy = 0; dy < tall; dy += 2) {
      const u = dy / tall;
      const hw = Math.round(rad * Math.sqrt(Math.max(0.05, u)));
      const y = GROUND_BY - tall + dy;
      ctx.fillStyle = PAL.hillDark;
      ctx.fillRect(bx - hw - 1, y, hw * 2 + 2, 2);
      ctx.fillStyle = PAL.hillMid;
      ctx.fillRect(bx - hw, y, hw * 2, 2);
      ctx.fillStyle = PAL.hillLight;
      ctx.fillRect(bx - hw + 1, y, Math.max(1, hw - 1), 2);
      if (dy < 6) {
        ctx.fillStyle = PAL.hillHi;
        ctx.fillRect(bx - hw + 2, y, Math.max(1, hw - 3), 2);
      }
      // Cute retro dot texture on mound
      if (dy % 8 === 4 && hw > 10) {
        ctx.fillStyle = PAL.hillDark;
        ctx.fillRect(bx + Math.round(hw * 0.35), y, 2, 2);
        ctx.fillRect(bx - Math.round(hw * 0.4), y + 2, 2, 2);
      }
    }
  }

  // Pixel bushes right beside the ground line (skipping over the pit).
  const bushStep = 280;
  const bStart = Math.floor(leftWorld / bushStep);
  const bEnd = Math.ceil(rightWorld / bushStep);
  for (let k = bStart; k <= bEnd; k++) {
    const wx = k * bushStep + 110;
    if (wx > PIT_LEFT_WX - 48 && wx < PIT_RIGHT_WX + 48) continue;
    const bx = Math.round(toBufX(wx, scrollDx));
    if (bx < -40 || bx > BUF_W + 40) continue;
    const y = GROUND_BY - 11;
    ctx.fillStyle = PAL.hillDark;
    ctx.fillRect(bx - 13, y + 3, 26, 8);
    ctx.fillRect(bx - 8, y - 1, 16, 6);
    ctx.fillStyle = PAL.hillMid;
    ctx.fillRect(bx - 12, y + 4, 24, 7);
    ctx.fillRect(bx - 7, y, 14, 5);
    ctx.fillStyle = PAL.hillLight;
    ctx.fillRect(bx - 10, y + 3, 12, 3);
    ctx.fillRect(bx - 6, y, 8, 3);
    ctx.fillStyle = PAL.hillHi;
    ctx.fillRect(bx - 5, y, 5, 1);
  }

  // Floating decorative retro brick clusters flanking the main jump zone.
  const clusterBlocks = [
    { wx: -310, wy: 560, kind: 'brick' },
    { wx: -251, wy: 560, kind: 'brick' },
    { wx: -192, wy: 560, kind: 'mystery' },
    { wx: 760, wy: 540, kind: 'brick' },
    { wx: 819, wy: 540, kind: 'mystery' },
    { wx: 878, wy: 540, kind: 'brick' },
    { wx: 1220, wy: 590, kind: 'brick' },
    { wx: 1279, wy: 590, kind: 'brick' },
  ];
  for (const cb of clusterBlocks) {
    const bx = Math.round(toBufX(cb.wx, scrollDx)) - 8;
    const by = Math.round(toBufY(cb.wy));
    if (bx < -20 || bx > BUF_W + 20) continue;
    if (cb.kind === 'mystery') drawMysteryBlock(ctx, bx, by, false, animLocal);
    else drawFloatingBrick(ctx, bx, by);
  }

  // Main hero floating brick flanking & mystery "?" block right above the jump apex!
  const bonkElapsed = local - COIN_TRIGGER_LOCAL;
  const blockUsed = local >= COIN_TRIGGER_LOCAL;
  const blockBump =
    bonkElapsed >= 0 && bonkElapsed < 0.24
      ? -Math.round(Math.sin((bonkElapsed / 0.24) * Math.PI) * 6)
      : 0;

  const heroBlockBx = Math.round(toBufX(BLOCK_WX, scrollDx)) - BLOCK_SIZE_BP * 0.5;
  const heroBlockBy = Math.round(toBufY(BLOCK_WY_BOTTOM)) - BLOCK_SIZE_BP + blockBump;
  drawFloatingBrick(ctx, heroBlockBx - BLOCK_SIZE_BP, Math.round(toBufY(BLOCK_WY_BOTTOM)) - BLOCK_SIZE_BP);
  drawMysteryBlock(ctx, heroBlockBx, heroBlockBy, blockUsed, animLocal);
  drawFloatingBrick(ctx, heroBlockBx + BLOCK_SIZE_BP, Math.round(toBufY(BLOCK_WY_BOTTOM)) - BLOCK_SIZE_BP);

  // Subtle decorative arcade signpost before the pit ("JUMP" arrow beacon!).
  const signBx = Math.round(toBufX(PIT_LEFT_WX - 46, scrollDx));
  if (signBx > -24 && signBx < BUF_W + 24) {
    ctx.fillStyle = '#181008';
    ctx.fillRect(signBx - 2, GROUND_BY - 18, 4, 18);
    ctx.fillStyle = '#8c5428';
    ctx.fillRect(signBx - 1, GROUND_BY - 17, 2, 17);
    // Arrow sign board
    ctx.fillStyle = '#181008';
    ctx.fillRect(signBx - 10, GROUND_BY - 30, 20, 12);
    ctx.fillStyle = '#f8c838';
    ctx.fillRect(signBx - 9, GROUND_BY - 29, 18, 10);
    ctx.fillStyle = '#b84018';
    // Up-right chevron arrow pixels
    ctx.fillRect(signBx - 4, GROUND_BY - 22, 2, 2);
    ctx.fillRect(signBx - 2, GROUND_BY - 24, 2, 2);
    ctx.fillRect(signBx, GROUND_BY - 26, 2, 2);
    ctx.fillRect(signBx + 2, GROUND_BY - 26, 2, 2);
    ctx.fillRect(signBx + 2, GROUND_BY - 24, 2, 2);
    ctx.fillRect(signBx + 4, GROUND_BY - 26, 2, 2);
    ctx.fillRect(signBx + 4, GROUND_BY - 24, 2, 2);
    ctx.fillRect(signBx + 4, GROUND_BY - 22, 2, 2);
  }
}

function drawFloatingBrick(ctx, x, y) {
  const s = BLOCK_SIZE_BP;
  ctx.fillStyle = PAL.brickMortar;
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = PAL.brickMid;
  ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
  ctx.fillStyle = PAL.brickHi;
  ctx.fillRect(x + 1, y + 1, s - 2, 1);
  ctx.fillRect(x + 1, y + 9, s - 2, 1);
  ctx.fillStyle = PAL.brickDark;
  ctx.fillRect(x + 1, y + 7, s - 2, 1);
  ctx.fillRect(x + 1, y + 14, s - 2, 1);
  // Staggered brick mortar lines
  ctx.fillStyle = PAL.brickMortar;
  ctx.fillRect(x + 1, y + 8, s - 2, 1);
  ctx.fillRect(x + 8, y + 1, 1, 7);
  ctx.fillRect(x + 4, y + 9, 1, 6);
  ctx.fillRect(x + 12, y + 9, 1, 6);
}

function drawMysteryBlock(ctx, x, y, used, animLocal) {
  const s = BLOCK_SIZE_BP;
  ctx.fillStyle = PAL.brickMortar;
  ctx.fillRect(x, y, s, s);

  if (used) {
    ctx.fillStyle = PAL.blockUsed;
    ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    ctx.fillStyle = PAL.blockUsedDark;
    ctx.fillRect(x + 1, y + s - 2, s - 2, 1);
    ctx.fillRect(x + s - 2, y + 1, 1, s - 2);
    // Corner bolts
    ctx.fillStyle = '#2c1810';
    ctx.fillRect(x + 2, y + 2, 1, 1);
    ctx.fillRect(x + s - 3, y + 2, 1, 1);
    ctx.fillRect(x + 2, y + s - 3, 1, 1);
    ctx.fillRect(x + s - 3, y + s - 3, 1, 1);
    return;
  }

  const shimmer = Math.floor(animLocal * 5) % 4;
  const face = shimmer === 0 ? '#ffe054' : shimmer === 2 ? '#e49818' : PAL.blockMid;
  ctx.fillStyle = face;
  ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
  ctx.fillStyle = PAL.blockHi;
  ctx.fillRect(x + 1, y + 1, s - 3, 1);
  ctx.fillRect(x + 1, y + 1, 1, s - 3);
  ctx.fillStyle = PAL.blockDark;
  ctx.fillRect(x + 2, y + s - 2, s - 3, 1);
  ctx.fillRect(x + s - 2, y + 2, 1, s - 3);
  // Corner rivets
  ctx.fillStyle = PAL.brickMortar;
  ctx.fillRect(x + 2, y + 2, 1, 1);
  ctx.fillRect(x + s - 3, y + 2, 1, 1);
  ctx.fillRect(x + 2, y + s - 3, 1, 1);
  ctx.fillRect(x + s - 3, y + s - 3, 1, 1);

  // Original pixel diamond/star-plus bonus glyph (no trademarked question-box logo!).
  const drawGlyph = (col, ox, oy) => {
    ctx.fillStyle = col;
    ctx.fillRect(x + 7 + ox, y + 3 + oy, 2, 10);
    ctx.fillRect(x + 3 + ox, y + 7 + oy, 10, 2);
    ctx.fillRect(x + 5 + ox, y + 5 + oy, 6, 6);
  };
  drawGlyph('#78340c', 1, 1);
  drawGlyph('#fffce0', 0, 0);
  ctx.fillStyle = '#f8c828';
  ctx.fillRect(x + 7, y + 7, 2, 2);
}

function drawGroundAndPit(ctx, scrollDx) {
  const tileSize = 16;
  const pitLeftBx = Math.round(toBufX(PIT_LEFT_WX, scrollDx));
  const pitRightBx = Math.round(toBufX(PIT_RIGHT_WX, scrollDx));

  // Paint deep abyss backdrop strictly inside the pit span first.
  const px0 = Math.max(0, pitLeftBx);
  const px1 = Math.min(BUF_W, pitRightBx);
  if (px1 > px0) {
    ctx.fillStyle = PAL.pitDark;
    ctx.fillRect(px0, GROUND_BY, px1 - px0, BUF_H - GROUND_BY);
    // Faint dark blue depth gradient stripes near bottom of chasm
    ctx.fillStyle = '#0f0e22';
    ctx.fillRect(px0, GROUND_BY, px1 - px0, 12);
    ctx.fillStyle = '#04040a';
    ctx.fillRect(px0, BUF_H - 14, px1 - px0, 14);
    // Subtle pixel depth sparkles in abyss
    for (let i = 0; i < 6; i++) {
      const sx = px0 + (hashInts(1740, i) % Math.max(1, px1 - px0));
      const sy = GROUND_BY + 10 + (hashInts(1741, i) % 28);
      ctx.fillStyle = '#24203c';
      ctx.fillRect(sx, sy, 2, 1);
    }
  }

  // World-locked grass-topped brick tiles spanning generously past both edges.
  const worldLeft = LOGIC_MIN_X - scrollDx - 200;
  const worldRight = LOGIC_MAX_X - scrollDx + 200;
  const tileWorld = tileSize / BUF_SCALE; // 59.259 logical px
  const k0 = Math.floor(worldLeft / tileWorld);
  const k1 = Math.ceil(worldRight / tileWorld);

  for (let k = k0; k <= k1; k++) {
    const wx = k * tileWorld;
    const bx = Math.round(toBufX(wx, scrollDx));
    if (bx + tileSize < 0 || bx > BUF_W) continue;

    // Determine visible clip against pit opening so pit edges are razor-crisp.
    const tCenter = bx + tileSize * 0.5;
    if (tCenter > pitLeftBx && tCenter < pitRightBx) continue;

    const clippedLeft = bx < pitRightBx && bx + tileSize > pitRightBx ? pitRightBx : bx;
    const clippedRight = bx < pitLeftBx && bx + tileSize > pitLeftBx ? pitLeftBx : bx + tileSize;
    const cw = clippedRight - clippedLeft;
    if (cw <= 0) continue;

    // Row 0: grass turf + top earth brick
    drawGroundTileStrip(ctx, clippedLeft, GROUND_BY, cw, tileSize, bx, true);
    // Rows 1..2: subterranean pixel brick tiles
    for (let ty = GROUND_BY + tileSize; ty < BUF_H; ty += tileSize) {
      drawGroundTileStrip(ctx, clippedLeft, ty, cw, Math.min(tileSize, BUF_H - ty), bx, false);
    }
  }

  // Stepped dark rim walls on both edges of the pit for strong depth readability!
  if (pitLeftBx >= 0 && pitLeftBx <= BUF_W) {
    ctx.fillStyle = PAL.pitWallDark;
    ctx.fillRect(pitLeftBx - 2, GROUND_BY, 2, BUF_H - GROUND_BY);
    ctx.fillStyle = '#080814';
    ctx.fillRect(pitLeftBx, GROUND_BY, 2, BUF_H - GROUND_BY);
    // Grass overhang lip
    ctx.fillStyle = PAL.grassMid;
    ctx.fillRect(pitLeftBx - 1, GROUND_BY + 1, 2, 4);
  }
  if (pitRightBx >= 0 && pitRightBx <= BUF_W) {
    ctx.fillStyle = PAL.pitWall;
    ctx.fillRect(pitRightBx, GROUND_BY, 2, BUF_H - GROUND_BY);
    ctx.fillStyle = PAL.grassHi;
    ctx.fillRect(pitRightBx, GROUND_BY + 1, 2, 3);
  }
}

function drawGroundTileStrip(ctx, clipX, y, clipW, h, tileX, hasGrass) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(clipX, y, clipW, h);
  ctx.clip();

  // Base brick mortar & body
  ctx.fillStyle = PAL.brickMortar;
  ctx.fillRect(tileX, y, 16, h);
  ctx.fillStyle = PAL.brickMid;
  ctx.fillRect(tileX + 1, y + 1, 14, Math.max(0, h - 2));
  ctx.fillStyle = PAL.brickHi;
  ctx.fillRect(tileX + 1, y + 1, 14, 1);
  if (h > 9) ctx.fillRect(tileX + 1, y + 9, 14, 1);
  ctx.fillStyle = PAL.brickDark;
  if (h > 7) ctx.fillRect(tileX + 1, y + 7, 14, 1);
  if (h > 14) ctx.fillRect(tileX + 1, y + 14, 14, 1);
  ctx.fillStyle = PAL.brickMortar;
  if (h > 8) ctx.fillRect(tileX + 1, y + 8, 14, 1);
  ctx.fillRect(tileX + 8, y + 1, 1, Math.min(7, h - 1));
  if (h > 9) {
    ctx.fillRect(tileX + 4, y + 9, 1, Math.min(6, h - 9));
    ctx.fillRect(tileX + 12, y + 9, 1, Math.min(6, h - 9));
  }

  if (hasGrass) {
    ctx.fillStyle = '#0c2c0c';
    ctx.fillRect(tileX, y, 16, 1);
    ctx.fillStyle = PAL.grassHi;
    ctx.fillRect(tileX, y + 1, 16, 2);
    ctx.fillStyle = PAL.grassMid;
    ctx.fillRect(tileX, y + 3, 16, 3);
    ctx.fillStyle = PAL.grassDark;
    // Scalloped pixel grass overhang teeth
    ctx.fillRect(tileX + 1, y + 6, 3, 1);
    ctx.fillRect(tileX + 6, y + 6, 4, 1);
    ctx.fillRect(tileX + 12, y + 6, 3, 1);
    ctx.fillStyle = '#0c2c0c';
    ctx.fillRect(tileX + 2, y + 7, 2, 1);
    ctx.fillRect(tileX + 7, y + 7, 2, 1);
    ctx.fillRect(tileX + 13, y + 7, 1, 1);
  }

  ctx.restore();
}

// ---------- Pose-locked ground shadow, dust puffs, coin & 1UP ----------

function drawGroundShadow(ctx, pose, scrollDx) {
  const shBx = Math.round(toBufX(pose.centerX, scrollDx));
  const lift = Math.max(0, -pose.jumpY);
  const scale = clamp(1 - lift / 260, 0.36, 1);
  const halfW = Math.round(28 * scale);
  const shH = lift > 40 ? 2 : 3;

  // Strictly clip shadow away from the open pit so no shadow hovers in empty air!
  const pitLeftBx = Math.round(toBufX(PIT_LEFT_WX, scrollDx));
  const pitRightBx = Math.round(toBufX(PIT_RIGHT_WX, scrollDx));
  const left = shBx - halfW;
  const right = shBx + halfW;

  ctx.fillStyle = 'rgba(12, 12, 24, 0.58)';
  const drawSeg = (x0, x1) => {
    if (x1 <= x0) return;
    // Checkerboard 8-bit dither shadow for authentic retro console feel!
    for (let y = GROUND_BY + 1; y < GROUND_BY + 1 + shH; y++) {
      for (let x = x0; x < x1; x++) {
        if (((x + y) & 1) === 0 || y === GROUND_BY + 1) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };
  if (right <= pitLeftBx || left >= pitRightBx) {
    drawSeg(left, right);
  } else {
    drawSeg(left, pitLeftBx);
    drawSeg(pitRightBx, right);
  }
}

function drawDustPuff(ctx, cx, cy, r, age01) {
  const alpha = age01 < 0.7 ? 1 : 0.65;
  ctx.save();
  ctx.globalAlpha = alpha;
  const ir = Math.max(1, Math.round(r));
  pxDisk(ctx, cx, cy, ir + 1, '#342c24');
  pxDisk(ctx, cx, cy, ir, PAL.dustMid);
  pxDisk(ctx, cx - 1, cy - 1, Math.max(1, ir - 1), PAL.dustLight);
  ctx.restore();
}

function drawJumpDustPuffs(ctx, local, scrollDx) {
  // Takeoff dust burst anchored to exact takeoff world X.
  const takeDt = local - JUMP_START;
  if (takeDt >= 0 && takeDt < 0.45) {
    const u = takeDt / 0.45;
    const baseBx = toBufX(TAKEOFF_WORLD_X, scrollDx);
    for (let i = 0; i < 4; i++) {
      const spread = (i - 1.5) * 6 - u * 18;
      const lift = u * (8 + i * 3);
      const r = (1 - u) * 3.8 + 1;
      drawDustPuff(ctx, baseBx - 12 + spread, GROUND_BY - 3 - lift, r, u);
    }
  }

  // Landing dust burst anchored to exact landing world X.
  const landDt = local - JUMP_END;
  if (landDt >= 0 && landDt < 0.5) {
    const u = landDt / 0.5;
    const baseBx = toBufX(LANDING_WORLD_X, scrollDx);
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 3; i++) {
        const px = baseBx + side * (16 + i * 5 + u * 22);
        const py = GROUND_BY - 3 - u * (6 + i * 2) + u * u * 5;
        const r = (1 - u) * 4.0 + 1;
        drawDustPuff(ctx, px, py, r, u);
      }
    }
  }
}

function drawPixelCoin(ctx, cx, cy, phase) {
  // Quantized 4-frame spinning coin width.
  const widths = [10, 6, 3, 6];
  const w = widths[((Math.floor(phase * 4) % 4) + 4) % 4];
  const h = 12;
  const x = Math.round(cx - w * 0.5);
  const y = Math.round(cy - h * 0.5);

  // Dark 1px pixel outline
  ctx.fillStyle = '#181008';
  ctx.fillRect(x - 1, y + 1, w + 2, h - 2);
  ctx.fillRect(x, y, w, h);
  // Outer bevel gold
  ctx.fillStyle = PAL.coinDark;
  ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), h - 2);
  ctx.fillStyle = PAL.coinMid;
  ctx.fillRect(x, y + 2, Math.max(1, w - 1), h - 4);
  if (w >= 6) {
    ctx.fillStyle = PAL.coinHi;
    ctx.fillRect(x + 1, y + 2, 1, h - 4);
    ctx.fillRect(x + 1, y + 1, w - 3, 1);
    // Inner engraved slot
    ctx.fillStyle = PAL.coinDark;
    ctx.fillRect(Math.round(cx) - 1, y + 3, 1, h - 6);
    ctx.fillStyle = PAL.coinHi;
    ctx.fillRect(Math.round(cx), y + 3, 1, h - 6);
  } else {
    ctx.fillStyle = PAL.coinHi;
    ctx.fillRect(x, y + 2, 1, h - 4);
  }
}

function drawSparkleCross(ctx, cx, cy, r, color) {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const ir = Math.max(1, Math.round(r));
  ctx.fillStyle = color;
  ctx.fillRect(ix - ir, iy, ir * 2 + 1, 1);
  ctx.fillRect(ix, iy - ir, 1, ir * 2 + 1);
}

function drawCoinAndOneUp(ctx, pose, local, animLocal, scrollDx) {
  const coinBaseBx = toBufX(COIN_WX, scrollDx);
  const coinBaseBy = toBufY(COIN_WY);

  if (local < COIN_TRIGGER_LOCAL) {
    // Floating spinning pixel coin waiting right at the pelican's jump apex.
    const bob = Math.round(Math.sin(animLocal * 6) * 2);
    drawPixelCoin(ctx, coinBaseBx, coinBaseBy + bob, animLocal * 2.2);
    // Subtle pulsing glint corner star
    if (Math.floor(animLocal * 6) % 2 === 0) {
      drawSparkleCross(ctx, coinBaseBx + 7, coinBaseBy + bob - 6, 2, '#fffce0');
    }
  } else {
    // Coin collected pop + sparkle burst synced to Coin SFX @ 2.45s!
    const dt = local - COIN_TRIGGER_LOCAL;
    if (dt < 0.55) {
      const u = dt / 0.55;
      const popY = coinBaseBy - Math.round(Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5) * 26);
      if (dt < 0.36) {
        drawPixelCoin(ctx, coinBaseBx, popY, dt * 10);
      }
      // Four radial pixel sparkle bursts
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI * 0.5) + Math.PI * 0.25;
        const dist = 5 + u * 16;
        drawSparkleCross(
          ctx,
          coinBaseBx + Math.cos(a) * dist,
          coinBaseBy - 6 + Math.sin(a) * dist,
          dt < 0.28 ? 3 : 2,
          i % 2 === 0 ? '#fffce0' : '#f8d038'
        );
      }
    }
  }

  // Crisp pixel "1UP" popup strictly anchored above the live moving pose.pelican.head!
  if (local >= ONEUP_TRIGGER_LOCAL && local <= ONEUP_END_LOCAL) {
    const dt = local - ONEUP_TRIGGER_LOCAL;
    const rise = Math.round(clamp(dt / 0.7, 0, 1) * 18);
    const bounce = dt < 0.18 ? -Math.round(Math.sin((dt / 0.18) * Math.PI) * 5) : 0;
    const blinkHide = local > ONEUP_END_LOCAL - 0.5 && Math.floor(local * 14) % 2 === 0;
    if (!blinkHide) {
      const headBx = toBufX(pose.pelican.head.x + 8, scrollDx);
      const crownBy = toBufY(pose.pelican.crown.y);
      const textBx = clamp(Math.round(headBx), 30, BUF_W - 30);
      const textBy = clamp(Math.round(crownBy - 18 - rise + bounce), 34, BUF_H - 60);
      drawPxOutlinedText(ctx, '1UP', textBx, textBy, PAL.oneUp, PAL.oneUpShade, 2, 'center');
      // Small +200 sparkle echo right below during initial pop
      if (dt < 0.9) {
        drawPxOutlinedText(ctx, '+200', textBx, textBy + 18, '#fff478', '#382008', 1, 'center');
      }
    }
  }
}

// ---------- Pixel-art Pelican & Bike sprite rasterized live from env.pose ----------

function postProcessSpriteOutline(sCtx) {
  const img = sCtx.getImageData(0, 0, SPRITE_W, SPRITE_H);
  const d = img.data;
  // Pass 1: hard alpha threshold (zero anti-aliased gray mush!).
  const solid = new Uint8Array(SPRITE_W * SPRITE_H);
  for (let i = 0; i < SPRITE_W * SPRITE_H; i++) {
    const a = d[i * 4 + 3];
    if (a >= 115) {
      d[i * 4 + 3] = 255;
      solid[i] = 1;
    } else {
      d[i * 4 + 3] = 0;
    }
  }
  // Pass 2: 4-neighbor crisp 1px dark console outline around entire sprite silhouette.
  const [or, og, ob] = PAL.outline;
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      const idx = y * SPRITE_W + x;
      if (solid[idx]) continue;
      const hit =
        (x > 0 && solid[idx - 1]) ||
        (x < SPRITE_W - 1 && solid[idx + 1]) ||
        (y > 0 && solid[idx - SPRITE_W]) ||
        (y < SPRITE_H - 1 && solid[idx + SPRITE_W]);
      if (hit) {
        const p = idx * 4;
        d[p] = or;
        d[p + 1] = og;
        d[p + 2] = ob;
        d[p + 3] = 255;
      }
    }
  }
  sCtx.putImageData(img, 0, 0);
}

function drawPixelWheel(sCtx, cx, cy, r, wheelAngle) {
  // Tire outer dark band & rim
  pxCircleOutline(sCtx, cx, cy, r, rgbStr(PAL.tire), 3);
  pxCircleOutline(sCtx, cx, cy, r - 2, rgbStr(PAL.rim), 1);

  // 8 crisp chunky rotating spokes so wheel motion reads unmistakably in pixel art
  const spokes = 8;
  for (let i = 0; i < spokes; i++) {
    const a = wheelAngle + (i / spokes) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * (r - 2.5);
    const y1 = cy + Math.sin(a) * (r - 2.5);
    pxLine(sCtx, cx, cy, x1, y1, rgbStr(i % 2 === 0 ? PAL.rim : [132, 148, 172]), 1);
  }
  // Golden rotating valve pixel marker for clear roll sync
  pxDisk(sCtx, cx + Math.cos(wheelAngle) * (r - 3.5), cy + Math.sin(wheelAngle) * (r - 3.5), 1, rgbStr(PAL.gold));
  // Hub
  pxDisk(sCtx, cx, cy, 2, rgbStr(PAL.tire));
  sCtx.fillStyle = rgbStr(PAL.gold);
  sCtx.fillRect(Math.round(cx), Math.round(cy), 1, 1);
}

function drawPixelLeg(sCtx, leg, isFar, sx, sy) {
  const col = rgbStr(isFar ? PAL.legDark : PAL.leg);
  const hx = sx(leg.hip.x);
  const hy = sy(leg.hip.y);
  const ax = sx(leg.ankle.x);
  const ay = sy(leg.ankle.y);
  const fx = sx(leg.foot.x);
  const fy = sy(leg.foot.y);
  pxLine(sCtx, hx, hy, ax, ay, col, 2);
  pxLine(sCtx, ax, ay, fx, fy, col, 2);
  pxDisk(sCtx, ax, ay, 1, col);
  // Webbed foot block
  sCtx.fillStyle = col;
  sCtx.fillRect(Math.round(fx - 3), Math.round(fy - 1), 7, 2);
}

function drawPelicanSprite(mainCtx, pose, scrollDx) {
  const { canvas: sCanvas, ctx: sCtx } = getSpriteBuffer();
  sCtx.clearRect(0, 0, SPRITE_W, SPRITE_H);

  // Convert world pose coords into local sprite canvas coords anchored at centerX, groundY+jumpY.
  const originX = pose.centerX;
  const originY = pose.groundY + pose.jumpY;
  const sx = (wx) => SPRITE_ANCHOR_X + (wx - originX) * BUF_SCALE;
  const sy = (wy) => SPRITE_ANCHOR_Y + (wy - originY) * BUF_SCALE;

  const b = pose.bike;
  const p = pose.pelican;
  const wr = pose.wheelR * BUF_SCALE;

  // 1. Far pedal & far avian reverse-joint leg
  pxLine(sCtx, sx(b.bb.x), sy(b.bb.y), sx(b.pedalLeft.x), sy(b.pedalLeft.y), rgbStr(PAL.darkWing), 1);
  drawPixelLeg(sCtx, p.legLeft, true, sx, sy);

  // 2. Far wing behind frame
  sCtx.fillStyle = rgbStr(PAL.shade);
  sCtx.beginPath();
  sCtx.moveTo(sx(p.wingLeft.shoulder.x), sy(p.wingLeft.shoulder.y));
  sCtx.lineTo(sx(p.wingLeft.elbow.x), sy(p.wingLeft.elbow.y));
  sCtx.lineTo(sx(p.wingLeft.hand.x), sy(p.wingLeft.hand.y));
  sCtx.lineTo(sx(p.wingLeft.shoulder.x - 10), sy(p.wingLeft.shoulder.y + 16));
  sCtx.closePath();
  sCtx.fill();

  // 3. Wheels
  drawPixelWheel(sCtx, sx(b.rearHub.x), sy(b.rearHub.y), wr, pose.wheelAngle);
  drawPixelWheel(sCtx, sx(b.frontHub.x), sy(b.frontHub.y), wr, pose.wheelAngle);

  // 4. Chain & hero red bicycle frame
  pxLine(sCtx, sx(b.rearHub.x), sy(b.rearHub.y + 6), sx(b.bb.x), sy(b.bb.y + 11), rgbStr(PAL.tire), 1);
  pxLine(sCtx, sx(b.rearHub.x), sy(b.rearHub.y - 6), sx(b.bb.x), sy(b.bb.y - 11), rgbStr(PAL.tire), 1);
  pxDisk(sCtx, sx(b.bb.x), sy(b.bb.y), 3, rgbStr(PAL.rim));
  pxDisk(sCtx, sx(b.bb.x), sy(b.bb.y), 1, rgbStr(PAL.tire));

  const frameCol = rgbStr(PAL.bikeRed);
  const frameHi = rgbStr(PAL.bikeHi);
  pxLine(sCtx, sx(b.rearHub.x), sy(b.rearHub.y), sx(b.bb.x), sy(b.bb.y), frameCol, 2);
  pxLine(sCtx, sx(b.rearHub.x), sy(b.rearHub.y), sx(b.seatCluster.x), sy(b.seatCluster.y), frameCol, 2);
  pxLine(sCtx, sx(b.bb.x), sy(b.bb.y), sx(b.seatCluster.x), sy(b.seatCluster.y), frameCol, 2);
  pxLine(sCtx, sx(b.seatCluster.x), sy(b.seatCluster.y), sx(b.headTop.x), sy(b.headTop.y), frameCol, 2);
  pxLine(sCtx, sx(b.seatCluster.x), sy(b.seatCluster.y), sx(b.headTop.x), sy(b.headTop.y) - 1, frameHi, 1);
  pxLine(sCtx, sx(b.bb.x), sy(b.bb.y), sx(b.headBottom.x), sy(b.headBottom.y), frameCol, 2);
  pxLine(sCtx, sx(b.headTop.x), sy(b.headTop.y), sx(b.headBottom.x), sy(b.headBottom.y), frameCol, 2);
  pxLine(sCtx, sx(b.headBottom.x), sy(b.headBottom.y), sx(b.frontHub.x), sy(b.frontHub.y), frameCol, 2);

  // Seatpost, saddle, stem & handlebars
  pxLine(sCtx, sx(b.seatCluster.x), sy(b.seatCluster.y), sx(b.seatPostTop.x), sy(b.seatPostTop.y), rgbStr(PAL.rim), 1);
  pxLine(sCtx, sx(b.saddleRear.x), sy(b.saddleRear.y), sx(b.saddleFront.x), sy(b.saddleFront.y), rgbStr(PAL.saddle), 3);
  pxLine(sCtx, sx(b.headTop.x), sy(b.headTop.y), sx(b.stemTop.x), sy(b.stemTop.y), rgbStr(PAL.rim), 1);
  pxLine(sCtx, sx(b.stemTop.x), sy(b.stemTop.y), sx(b.handlebarGrip.x), sy(b.handlebarGrip.y), rgbStr(PAL.rim), 2);
  pxLine(sCtx, sx(b.handlebarGrip.x), sy(b.handlebarGrip.y), sx(b.handlebarTip.x), sy(b.handlebarTip.y), rgbStr(PAL.saddle), 2);
  pxDisk(sCtx, sx(b.bell.x), sy(b.bell.y - 3), 1, rgbStr(PAL.gold));

  // 5. Tail feathers
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    pxLine(
      sCtx,
      sx(p.tailBase.x + 8),
      sy(p.tailBase.y + (i - 1.5) * 4),
      sx(tip.x),
      sy(tip.y),
      rgbStr(i < 2 ? PAL.white : PAL.shade),
      2
    );
  }

  // 6. Pelican plump body + S-neck + head (two-tone crisp cel-shaded fills)
  const traceBody = () => {
    sCtx.beginPath();
    sCtx.moveTo(sx(p.tailBase.x + 2), sy(p.tailBase.y + 4));
    sCtx.bezierCurveTo(sx(p.back.x - 10), sy(p.back.y - 4), sx(p.shoulder.x - 8), sy(p.shoulder.y - 8), sx(p.neckBase.x - 8), sy(p.neckBase.y - 6));
    sCtx.bezierCurveTo(sx(p.neckMid.x - 22), sy(p.neckMid.y + 12), sx(p.head.x - 22), sy(p.head.y + 2), sx(p.crown.x - 4), sy(p.crown.y + 2));
    sCtx.lineTo(sx(p.crestTips[0].x), sy(p.crestTips[0].y));
    sCtx.lineTo(sx(p.crown.x + 2), sy(p.crown.y + 3));
    sCtx.quadraticCurveTo(sx(p.head.x + 6), sy(p.head.y - 14), sx(p.beakBaseTop.x), sy(p.beakBaseTop.y));
    sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
    sCtx.bezierCurveTo(sx(p.neckMid.x + 14), sy(p.neckMid.y + 4), sx(p.breast.x + 18), sy(p.breast.y - 18), sx(p.breast.x + 8), sy(p.breast.y + 10));
    sCtx.bezierCurveTo(sx(p.belly.x + 20), sy(p.belly.y + 24), sx(p.pelvis.x - 10), sy(p.pelvis.y + 18), sx(p.tailBase.x + 4), sy(p.tailBase.y + 14));
    sCtx.closePath();
  };
  traceBody();
  sCtx.fillStyle = rgbStr(PAL.white);
  sCtx.fill();

  // Lower belly cool 8-bit shade band
  sCtx.save();
  traceBody();
  sCtx.clip();
  sCtx.fillStyle = rgbStr(PAL.shade);
  sCtx.fillRect(0, Math.round(sy(p.belly.y - 4)), SPRITE_W, SPRITE_H);
  sCtx.fillStyle = rgbStr(PAL.cream);
  sCtx.fillRect(0, Math.round(sy(p.belly.y - 10)), SPRITE_W, 3);
  sCtx.restore();

  // 7. Gular pouch & long hooked bill
  sCtx.beginPath();
  sCtx.moveTo(sx(p.pouchBack.x), sy(p.pouchBack.y));
  sCtx.bezierCurveTo(sx(p.pouchBack.x + 8), sy(p.pouchMid.y + 4), sx(p.pouchMid.x + 16), sy(p.pouchMid.y + 2), sx(p.pouchFront.x), sy(p.pouchFront.y));
  sCtx.lineTo(sx(p.beakTip.x - 2), sy(p.beakTip.y));
  sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
  sCtx.closePath();
  sCtx.fillStyle = rgbStr(PAL.pouchMid);
  sCtx.fill();
  // Pouch bottom shade
  sCtx.fillStyle = rgbStr(PAL.pouchDark);
  sCtx.fillRect(Math.round(sx(p.pouchMid.x - 16)), Math.round(sy(p.pouchMid.y - 4)), 9, 2);

  sCtx.beginPath();
  sCtx.moveTo(sx(p.beakBaseTop.x), sy(p.beakBaseTop.y));
  sCtx.quadraticCurveTo(sx(p.beakMidTop.x), sy(p.beakMidTop.y), sx(p.beakTip.x), sy(p.beakTip.y));
  sCtx.lineTo(sx(p.beakNail.x), sy(p.beakNail.y));
  sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
  sCtx.closePath();
  sCtx.fillStyle = rgbStr(PAL.beakMid);
  sCtx.fill();
  // Bright bill ridge pixel highlight
  pxLine(sCtx, sx(p.beakBaseTop.x + 4), sy(p.beakBaseTop.y + 2), sx(p.beakTip.x - 6), sy(p.beakTip.y - 1), rgbStr(PAL.beakHi), 1);

  // 8. Eye pixels (gold ring + white + crisp black pupil)
  const ex = Math.round(sx(p.eye.x));
  const ey = Math.round(sy(p.eye.y));
  sCtx.fillStyle = rgbStr(PAL.gold);
  sCtx.fillRect(ex - 1, ey - 1, 3, 3);
  sCtx.fillStyle = rgbStr(PAL.white);
  sCtx.fillRect(ex, ey - 1, 2, 2);
  sCtx.fillStyle = rgbStr(PAL.outline);
  sCtx.fillRect(ex + 1, ey, 1, 1);

  // 9. Near folded wing gripping handlebar with dark charcoal wingtips
  const w = p.wingRight;
  sCtx.beginPath();
  sCtx.moveTo(sx(w.shoulder.x - 18), sy(w.shoulder.y + 10));
  sCtx.quadraticCurveTo(sx(w.shoulder.x + 2), sy(w.shoulder.y - 8), sx(w.elbow.x + 12), sy(w.elbow.y - 10));
  sCtx.lineTo(sx(w.hand.x + 2), sy(w.hand.y));
  sCtx.quadraticCurveTo(sx(w.elbow.x - 8), sy(w.elbow.y + 14), sx(w.shoulder.x - 28), sy(w.shoulder.y + 24));
  sCtx.closePath();
  sCtx.fillStyle = rgbStr(PAL.white);
  sCtx.fill();
  // Dark primary wingtips
  pxLine(sCtx, sx(w.shoulder.x - 26), sy(w.shoulder.y + 22), sx(w.elbow.x - 8), sy(w.elbow.y + 10), rgbStr(PAL.darkWing), 3);

  // 10. Near avian reverse-joint leg & pedal block
  drawPixelLeg(sCtx, p.legRight, false, sx, sy);
  pxLine(sCtx, sx(b.bb.x), sy(b.bb.y), sx(b.pedalRight.x), sy(b.pedalRight.y), rgbStr(PAL.rim), 1);
  sCtx.fillStyle = rgbStr(PAL.tire);
  sCtx.fillRect(Math.round(sx(b.pedalRight.x) - 3), Math.round(sy(b.pedalRight.y) - 1), 6, 2);

  // Threshold alpha & stamp crisp 1-px retro dark outline around the whole sprite.
  postProcessSpriteOutline(sCtx);

  // Blit sprite onto the 480x270 game buffer aligned exactly with world pose + scrollDx.
  const destX = Math.round(toBufX(originX, scrollDx) - SPRITE_ANCHOR_X);
  const destY = Math.round(toBufY(originY) - SPRITE_ANCHOR_Y);
  mainCtx.imageSmoothingEnabled = false;
  mainCtx.drawImage(sCanvas, destX, destY);
}

// ---------- Retro Pixel Score HUD (top-right, clear of Chinese title card top-left) ----------

function drawPixelHud(ctx, local, animLocal) {
  const gotCoin = local >= COIN_TRIGGER_LOCAL;
  const gotOneUp = local >= ONEUP_TRIGGER_LOCAL;
  const score = 1700 + (gotCoin ? 200 : 0) + (gotOneUp ? 1000 : 0);
  const coins = 4 + (gotCoin ? 1 : 0);
  const timeLeft = Math.max(0, Math.round(320 - local * 10));

  // Subtle dark-navy pixel header backing bar behind HUD columns for crisp contrast
  ctx.fillStyle = 'rgba(10, 14, 34, 0.56)';
  ctx.fillRect(198, 5, 274, 24);
  ctx.fillStyle = '#fcfcfc';
  ctx.fillRect(198, 29, 274, 1);

  drawPxText(ctx, 'SCORE', 206, 8, '#fcfcfc', '#0c1028', 1, 'left');
  drawPxText(ctx, String(score).padStart(6, '0'), 206, 18, gotOneUp ? '#58ff48' : '#ffe878', '#0c1028', 1, 'left');

  // Mini HUD coin icon
  drawPixelCoin(ctx, 274, 21, animLocal * 1.5);
  drawPxText(ctx, `X${String(coins).padStart(2, '0')}`, 283, 18, '#fcfcfc', '#0c1028', 1, 'left');
  drawPxText(ctx, 'COINS', 268, 8, '#fcfcfc', '#0c1028', 1, 'left');

  drawPxText(ctx, 'WORLD', 326, 8, '#fcfcfc', '#0c1028', 1, 'left');
  drawPxText(ctx, '17-1', 326, 18, '#8cf8ff', '#0c1028', 1, 'left');

  drawPxText(ctx, 'LIVES', 376, 8, '#fcfcfc', '#0c1028', 1, 'left');
  drawPxText(ctx, gotOneUp ? 'X02' : 'X01', 379, 18, gotOneUp ? '#58ff48' : '#fcfcfc', '#0c1028', 1, 'left');

  drawPxText(ctx, 'TIME', 426, 8, '#fcfcfc', '#0c1028', 1, 'left');
  drawPxText(ctx, String(timeLeft).padStart(3, '0'), 426, 18, '#fcfcfc', '#0c1028', 1, 'left');
}

export default {
  id: 'pixel',
  index: 17,
  zh: '8-bit 复古像素游戏',
  en: '8-bit Pixel Game',
  era: '1980s',

  getPoseOpts(t, local, env) {
    const animLocal = env?.animLocal ?? local;
    const sceneT0 = t - local;
    const animT = sceneT0 + animLocal;
    const jumpY = jumpHeightAt(animLocal);
    // Slight upward nose pitch ascending, slight downward landing anticipation descending.
    let pitchAngle = 0;
    if (animLocal > JUMP_START && animLocal < JUMP_END) {
      const u = (animLocal - JUMP_START) / (JUMP_END - JUMP_START);
      pitchAngle = -Math.cos(u * Math.PI) * 0.14;
    }
    return {
      jumpY,
      pitchAngle,
      wheelAngleOverride: animT * (SCROLL_SPEED / WHEEL_R),
      crankAngleOverride: animT * (Math.PI * 2),
      pouchJiggleMul: 1.15,
    };
  },

  render(ctx, env) {
    const { local, animLocal, scrollDx, pose } = env;
    const { canvas: bufCanvas, ctx: bCtx } = getMainBuffer();

    bCtx.save();
    bCtx.imageSmoothingEnabled = false;
    bCtx.globalAlpha = 1;
    bCtx.clearRect(0, 0, BUF_W, BUF_H);

    // 1. Stepped pixel sky & twinkling stars
    drawPixelSky(bCtx);

    // 2. Far parallax (0.38x): clouds & blocky snow-capped pixel mountains
    drawFarParallax(bCtx, scrollDx);

    // 3. Midground (1.0x world-locked): rounded pixel hills, bushes, brick platforms & bonus block
    drawMidgroundHillsAndProps(bCtx, scrollDx, animLocal, local);

    // 4. World-locked ground grass-brick tiles with deep abyss pit
    drawGroundAndPit(bCtx, scrollDx);

    // 5. Real-time pose-aligned shadow (clipped cleanly away over pit!) & dust puffs
    drawGroundShadow(bCtx, pose, scrollDx);
    drawJumpDustPuffs(bCtx, local, scrollDx);

    // 6. Crisp rasterized 1-px-outlined pixel pelican & bike sprite from live IK pose
    drawPelicanSprite(bCtx, pose, scrollDx);

    // 7. Floating coin pickup & pose-locked "1UP" popup
    drawCoinAndOneUp(bCtx, pose, local, animLocal, scrollDx);

    // 8. Retro pixel score HUD (top-right inside buffer)
    drawPixelHud(bCtx, local, animLocal);

    bCtx.restore();

    // Blit exact 1/4 low-res buffer onto screen-locked viewport rect with ZERO smoothing!
    ctx.save();
    ctx.translate(-scrollDx, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bufCanvas, LOGIC_MIN_X, 0, PANEL_WIDTH, LOGIC_H);

    // Subtle crisp CRT horizontal shadow-mask feel (barely perceptible so pixels stay razor sharp)
    ctx.fillStyle = 'rgba(0, 0, 12, 0.06)';
    for (let y = 0; y < LOGIC_H; y += 100 / 27 * 2) {
      ctx.fillRect(LOGIC_MIN_X, Math.round(y), PANEL_WIDTH, 1);
    }
    ctx.restore();

    // Readable 1080p pixel-style title card top-left (snapped hard edges, zero overlap with HUD)
    drawTitleCard(ctx, {
      env,
      index: 17,
      zh: '8-bit 复古像素游戏',
      en: '8-bit Pixel Game',
      era: '1980s',
      style: 'pixel',
      position: 'top-left',
      marginX: 38,
      marginY: 26,
      bg: '#10183a',
      border: '#f8d038',
      accent: '#58ff48',
      titleColor: '#fcfcfc',
      subColor: '#a8d8ff',
      eraColor: '#f8d038',
      fontZh: '"Microsoft YaHei", "SimHei", monospace',
      fontEn: '"Consolas", "Courier New", monospace',
    });
  },
};
