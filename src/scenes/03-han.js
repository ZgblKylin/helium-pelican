// Scene 03: 汉画像石拓片 / Han Stone Rubbing (约100)
// Heavy-ink Eastern Han stone rubbing on Xuan paper: incised white-line relief,
// Han fretwork & cloud-scroll borders, imperial chariot procession, and an
// utterly unbothered pelican pedaling dead center inside the solemn parade.

import { LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_H, GROUND_Y } from '../beat.js';
import {
  clamp,
  lerp,
  hashInts,
  rngFrom,
  smoothstep,
  createXuanPaperTexture,
  tileTexture,
  rubbingNoiseOverlay,
  drawOrnamentBorder,
  drawParallaxLayer,
  drawStampSeal,
} from '../kit/index.js';

const BLEED_MIN = -1500;
const BLEED_MAX = 2500;
const BLEED_W = BLEED_MAX - BLEED_MIN;

const STONE_DARK = '#141311';
const STONE_MID = '#1a1815';
const STONE_EDGE = '#1f1c18';
const IVORY = '#ebe3d0';
const IVORY_SOFT = '#d6ccb4';
const IVORY_MID = '#b9ae97';
const IVORY_FAINT = 'rgba(222, 214, 196, 0.34)';

// Offscreen stone rubbing noise tile cache (built once, tiled world-locked for crisp 60fps speed)
const rubbingTileCache = new Map();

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

function getRubbingTile(seed) {
  const key = `han-rub-${seed}`;
  if (rubbingTileCache.has(key)) return rubbingTileCache.get(key);
  const w = 640;
  const h = 512;
  const c = makeOffscreen(w, h);
  if (!c) return null;
  const tctx = c.getContext('2d');
  if (!tctx) return null;

  // Diagonal carved chisel pecking marks (汉代斜排细凿纹)
  const rng = rngFrom(seed + 77);
  tctx.strokeStyle = 'rgba(220, 212, 194, 0.055)';
  tctx.lineWidth = 0.8;
  for (let row = 0; row < h; row += 10) {
    for (let col = 0; col < w; col += 14) {
      if (rng.chance(0.72)) {
        const cx = col + rng.range(-3, 3);
        const cy = row + rng.range(-2, 2);
        const len = rng.float(4.5, 9.5);
        const ang = 0.72 + rng.range(-0.14, 0.14);
        tctx.beginPath();
        tctx.moveTo(cx, cy);
        tctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        tctx.stroke();
      }
    }
  }

  // Authentic mallet blotches, stone pitting & chisel grooves from kit
  rubbingNoiseOverlay(tctx, 0, 0, w, h, { seed, intensity: 1.05, chiselAngle: 0.74 });
  rubbingTileCache.set(key, c);
  return c;
}

// Draw a curling Han cloud-scroll ribbon (云气纹) across [x0, x1]
function drawHanCloudBand(ctx, x0, x1, y, amp, step, alpha = 0.9, flip = false) {
  const dir = flip ? -1 : 1;
  ctx.save();
  ctx.strokeStyle = IVORY_SOFT;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const start = Math.floor(x0 / step) * step;
  for (let x = start; x <= x1 + step; x += step) {
    // Sweeping S-wave vine
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + step * 0.28, y - amp * 0.75 * dir,
      x + step * 0.62, y + amp * 0.68 * dir,
      x + step, y
    );
    ctx.stroke();

    // Inner curling spiral volute above
    ctx.beginPath();
    ctx.moveTo(x + step * 0.3, y - amp * 0.35 * dir);
    ctx.bezierCurveTo(
      x + step * 0.42, y - amp * 0.92 * dir,
      x + step * 0.66, y - amp * 0.78 * dir,
      x + step * 0.62, y - amp * 0.38 * dir
    );
    ctx.quadraticCurveTo(
      x + step * 0.56, y - amp * 0.16 * dir,
      x + step * 0.47, y - amp * 0.36 * dir
    );
    ctx.stroke();

    // Lower trailing hook tendril
    ctx.beginPath();
    ctx.moveTo(x + step * 0.74, y + amp * 0.22 * dir);
    ctx.quadraticCurveTo(
      x + step * 0.88, y + amp * 0.7 * dir,
      x + step * 0.68, y + amp * 0.62 * dir
    );
    ctx.stroke();
  }
  ctx.restore();
}

// Sawtooth border band (汉代锯齿纹)
function drawSawtoothBand(ctx, x0, x1, y, h, step, inverted = false) {
  ctx.save();
  ctx.fillStyle = IVORY_MID;
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.1;
  ctx.globalAlpha *= 0.82;
  ctx.beginPath();
  const start = Math.floor(x0 / step) * step;
  for (let x = start; x <= x1 + step; x += step) {
    if (inverted) {
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + step * 0.5, y);
      ctx.lineTo(x + step, y + h);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + step * 0.5, y + h);
      ctx.lineTo(x + step, y);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

// Diamond lozenge frieze (汉代菱形纹)
function drawDiamondBand(ctx, x0, x1, y, h, step) {
  ctx.save();
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.3;
  ctx.globalAlpha *= 0.82;
  const start = Math.floor(x0 / step) * step;
  const cy = y + h * 0.5;
  ctx.beginPath();
  for (let x = start; x <= x1 + step; x += step) {
    const cx = x + step * 0.5;
    ctx.moveTo(x + 2, cy);
    ctx.lineTo(cx, y + 2);
    ctx.lineTo(x + step - 2, cy);
    ctx.lineTo(cx, y + h - 2);
    ctx.closePath();
  }
  ctx.stroke();

  // Inner carved diamond pip
  ctx.fillStyle = IVORY_SOFT;
  for (let x = start; x <= x1 + step; x += step) {
    const cx = x + step * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.lineTo(cx, cy - 3.2);
    ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx, cy + 3.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Top and bottom architectural borders framing the Han stone frieze
function drawHanBorders(ctx) {
  // Top register band (y: 0..86)
  ctx.save();
  ctx.fillStyle = '#12110f';
  ctx.fillRect(BLEED_MIN, 0, BLEED_W, 86);

  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, 5);
  ctx.lineTo(BLEED_MAX, 5);
  ctx.moveTo(BLEED_MIN, 82);
  ctx.lineTo(BLEED_MAX, 82);
  ctx.stroke();

  drawOrnamentBorder(ctx, BLEED_MIN, 10, BLEED_W, 28, {
    style: 'meander',
    color: IVORY_SOFT,
    bgColor: '#12110f',
    step: 40,
    lineWidth: 2.0,
  });

  drawSawtoothBand(ctx, BLEED_MIN, BLEED_MAX, 41, 10, 20, false);
  drawHanCloudBand(ctx, BLEED_MIN, BLEED_MAX, 65, 11, 88, 0.78, false);

  ctx.strokeStyle = IVORY_MID;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, 39);
  ctx.lineTo(BLEED_MAX, 39);
  ctx.moveTo(BLEED_MIN, 52);
  ctx.lineTo(BLEED_MAX, 52);
  ctx.moveTo(BLEED_MIN, 86);
  ctx.lineTo(BLEED_MAX, 86);
  ctx.stroke();

  // Bottom register band (y: 904..1000)
  ctx.fillStyle = '#12110f';
  ctx.fillRect(BLEED_MIN, 904, BLEED_W, 96);

  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, 904);
  ctx.lineTo(BLEED_MAX, 904);
  ctx.moveTo(BLEED_MIN, 992);
  ctx.lineTo(BLEED_MAX, 992);
  ctx.stroke();

  drawSawtoothBand(ctx, BLEED_MIN, BLEED_MAX, 908, 10, 20, true);
  drawDiamondBand(ctx, BLEED_MIN, BLEED_MAX, 922, 22, 36);
  drawOrnamentBorder(ctx, BLEED_MIN, 950, BLEED_W, 34, {
    style: 'meander',
    color: IVORY_SOFT,
    bgColor: '#12110f',
    step: 44,
    lineWidth: 2.1,
  });

  ctx.restore();
}

// Incised auspicious flying bird (汉代朱雀/瑞鸟) in far sky parallax
function drawHanAuspiciousBird(ctx, x, y, scale, wingPhase, alpha = 0.42) {
  const flap = Math.sin(wingPhase) * 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = IVORY_SOFT;
  ctx.fillStyle = IVORY_SOFT;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Flowing streamlined body
  ctx.beginPath();
  ctx.moveTo(-42, 4);
  ctx.quadraticCurveTo(-12, -10, 24, -4);
  ctx.quadraticCurveTo(38, -14, 48, -10);
  ctx.lineTo(58, -7); // pointed beak
  ctx.lineTo(46, -2);
  ctx.quadraticCurveTo(26, 14, -4, 12);
  ctx.quadraticCurveTo(-24, 14, -42, 4);
  ctx.closePath();
  ctx.stroke();

  // Swept archaic crest plumes
  ctx.beginPath();
  ctx.moveTo(41, -11);
  ctx.quadraticCurveTo(26, -28, 6, -24);
  ctx.moveTo(39, -12);
  ctx.quadraticCurveTo(28, -22, 16, -20);
  ctx.stroke();

  // Upward dramatic curving wing
  ctx.beginPath();
  ctx.moveTo(-2, -2);
  ctx.bezierCurveTo(-10, -34 + flap, -34, -44 + flap * 1.1, -56, -28 + flap);
  ctx.quadraticCurveTo(-36, -20 + flap * 0.7, -26, -12 + flap * 0.35);
  ctx.quadraticCurveTo(-16, -8, -8, -2);
  ctx.stroke();

  // Diagonal hatch feathers on wing
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const fx = -14 - i * 8;
    ctx.beginPath();
    ctx.moveTo(fx, -10 - i * 2 + flap * 0.25);
    ctx.lineTo(fx - 9, -22 - i * 2 + flap * 0.65);
    ctx.stroke();
  }

  // Lower trailing wing
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, 6);
  ctx.quadraticCurveTo(-8, 24 - flap * 0.45, -28, 22 - flap * 0.4);
  ctx.stroke();

  // Twin curling phoenix tail ribbons
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-40, 4);
  ctx.bezierCurveTo(-68, -12 + flap * 0.3, -96, 10 - flap * 0.2, -122, -6);
  ctx.moveTo(-39, 9);
  ctx.bezierCurveTo(-66, 26 + flap * 0.2, -98, 24 - flap * 0.3, -128, 14);
  ctx.stroke();

  // Small tail ribbon flourish circle
  ctx.beginPath();
  ctx.arc(-125, -7, 3.2, 0, Math.PI * 2);
  ctx.arc(-131, 15, 2.8, 0, Math.PI * 2);
  ctx.stroke();

  // Carved eye dot
  ctx.beginPath();
  ctx.arc(44, -8, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Incised Han sun disc with three-legged golden crow (日中金乌)
function drawHanSunDisc(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = IVORY_SOFT;
  ctx.fillStyle = IVORY_SOFT;
  ctx.globalAlpha *= 0.36;
  ctx.lineWidth = 2.0;

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
  ctx.stroke();

  // Radiating incised sawtooth solar rays
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
    ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
    ctx.stroke();
  }

  // Stylized three-legged crow silhouette inside disc
  ctx.beginPath();
  ctx.ellipse(-2, 0, r * 0.34, r * 0.2, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(r * 0.25, -r * 0.14);
  ctx.lineTo(r * 0.44, -r * 0.1);
  ctx.moveTo(-r * 0.3, r * 0.08);
  ctx.quadraticCurveTo(-r * 0.56, r * 0.14, -r * 0.62, r * 0.34);
  ctx.moveTo(-r * 0.1, r * 0.2);
  ctx.lineTo(-r * 0.18, r * 0.46);
  ctx.moveTo(0, r * 0.2);
  ctx.lineTo(0, r * 0.48);
  ctx.moveTo(r * 0.12, r * 0.18);
  ctx.lineTo(r * 0.2, r * 0.45);
  ctx.stroke();
  ctx.restore();
}

// Distant Han que-gate watchtower silhouette (汉阙)
function drawHanQueGate(ctx, x, baseY, scale = 1) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = IVORY_MID;
  ctx.globalAlpha *= 0.23;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  // Main pillar shaft
  ctx.strokeRect(-26, -150, 52, 150);
  // Subtle recessed panel
  ctx.strokeRect(-18, -138, 36, 126);
  // Horizontal timber beam band
  ctx.strokeRect(-38, -166, 76, 16);
  // Dougong bracket teeth
  for (let bx = -32; bx <= 32; bx += 16) {
    ctx.strokeRect(bx - 5, -176, 10, 10);
  }
  // Sweeping Han tile roof
  ctx.beginPath();
  ctx.moveTo(-66, -176);
  ctx.quadraticCurveTo(-36, -184, -22, -206);
  ctx.lineTo(22, -206);
  ctx.quadraticCurveTo(36, -184, 66, -176);
  ctx.closePath();
  ctx.stroke();

  // Roof tile rib lines
  ctx.lineWidth = 1.0;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 14, -177);
    ctx.lineTo(i * 6, -204);
    ctx.stroke();
  }

  // Secondary side turret (子阙)
  ctx.lineWidth = 1.4;
  ctx.strokeRect(26, -98, 28, 98);
  ctx.beginPath();
  ctx.moveTo(22, -98);
  ctx.lineTo(66, -98);
  ctx.quadraticCurveTo(50, -108, 44, -122);
  ctx.lineTo(26, -122);
  ctx.stroke();

  // Roof ridge finial birds
  ctx.beginPath();
  ctx.arc(-22, -210, 3.2, 0, Math.PI * 2);
  ctx.arc(22, -210, 3.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// Far parallax layer (0.40x)
function drawFarParallax(ctx, b, local) {
  // Massive stone-cut Han cloud ribbons sweeping across upper register
  const drift = local * 18;
  for (let cx = b.minX - 100; cx < b.maxX + 200; cx += 420) {
    const idx = Math.round(cx / 420);
    const cy = 175 + ((Math.abs(idx * 97) % 5) * 42);
    const wave = Math.sin(local * 1.1 + idx * 1.4) * 5;
    ctx.save();
    ctx.strokeStyle = IVORY_SOFT;
    ctx.globalAlpha *= 0.24;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + drift * 0.25, cy + wave);
    ctx.bezierCurveTo(
      cx + 68 + drift * 0.25, cy - 36 + wave,
      cx + 150 + drift * 0.25, cy + 28 + wave,
      cx + 224 + drift * 0.25, cy - 10 + wave
    );
    ctx.bezierCurveTo(
      cx + 248 + drift * 0.25, cy - 26 + wave,
      cx + 236 + drift * 0.25, cy - 46 + wave,
      cx + 214 + drift * 0.25, cy - 34 + wave
    );
    ctx.stroke();

    // Inner curl tail
    ctx.beginPath();
    ctx.moveTo(cx + 80 + drift * 0.25, cy - 14 + wave);
    ctx.bezierCurveTo(
      cx + 98 + drift * 0.25, cy - 44 + wave,
      cx + 132 + drift * 0.25, cy - 34 + wave,
      cx + 122 + drift * 0.25, cy - 12 + wave
    );
    ctx.stroke();
    ctx.restore();
  }

  // Faint distant Han que-gate towers anchoring horizon
  const quePositions = [-920, -180, 660, 1480, 2120];
  for (let i = 0; i < quePositions.length; i++) {
    drawHanQueGate(ctx, quePositions[i], 776, i % 2 === 0 ? 1.0 : 0.84);
  }

  // Iconic Han sun disc high right
  drawHanSunDisc(ctx, 1020, 210, 44);

  // Flying auspicious white-line birds soaring across sky
  const birdDefs = [
    { x: -760, y: 255, s: 0.72, p: 0.2 },
    { x: -240, y: 192, s: 0.84, p: 1.4 },
    { x: 260, y: 270, s: 0.92, p: 2.3 },
    { x: 760, y: 175, s: 0.78, p: 0.8 },
    { x: 1280, y: 252, s: 0.88, p: 3.1 },
    { x: 1780, y: 205, s: 0.76, p: 4.0 },
  ];
  for (const bd of birdDefs) {
    drawHanAuspiciousBird(
      ctx,
      bd.x + local * 14,
      bd.y + Math.sin(local * 2.1 + bd.p) * 7,
      bd.s,
      local * 3.4 + bd.p,
      0.38
    );
  }
}

// Flat-relief Han prancing horse (汉马) facing RIGHT
function drawHanHorse(ctx, x, groundY, scale, stridePhase, alpha = 0.82) {
  const step = Math.sin(stridePhase);
  const liftA = Math.max(0, step) * 20;
  const liftB = Math.max(0, -step) * 14;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;

  const fill = IVORY_MID;
  const incise = STONE_DARK;

  // Back legs (slightly darker ivory for depth separation)
  ctx.strokeStyle = fill;
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Far foreleg raised proud
  ctx.beginPath();
  ctx.moveTo(26, -68);
  ctx.lineTo(44 + step * 10, -40 - liftA * 0.6);
  ctx.lineTo(50 + step * 14, -8 - liftA);
  ctx.stroke();
  // Far hindleg
  ctx.beginPath();
  ctx.moveTo(-36, -66);
  ctx.lineTo(-48 - step * 8, -36 - liftB * 0.4);
  ctx.lineTo(-56 - step * 10, -4 - liftB * 0.5);
  ctx.stroke();

  // Body silhouette (flat sculpted Han horse relief)
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-50, -76);
  ctx.quadraticCurveTo(-48, -104, -18, -98);
  ctx.quadraticCurveTo(8, -94, 24, -106);
  // Thick arched stallion neck
  ctx.bezierCurveTo(36, -124, 46, -152, 66, -162);
  // Ears & proud head
  ctx.lineTo(70, -172);
  ctx.lineTo(75, -160);
  ctx.quadraticCurveTo(94, -154, 102, -138);
  ctx.lineTo(94, -130);
  ctx.quadraticCurveTo(78, -136, 70, -136);
  // Swept chest
  ctx.bezierCurveTo(60, -116, 56, -86, 40, -68);
  ctx.quadraticCurveTo(6, -60, -34, -64);
  ctx.quadraticCurveTo(-50, -64, -50, -76);
  ctx.closePath();
  ctx.fill();

  // Knotted Han war-horse tail
  ctx.beginPath();
  ctx.moveTo(-48, -88);
  ctx.bezierCurveTo(-74, -96, -86, -68, -74, -36);
  ctx.quadraticCurveTo(-64, -52, -62, -70);
  ctx.closePath();
  ctx.fill();

  // Near legs
  ctx.strokeStyle = fill;
  ctx.lineWidth = 9.2;
  // Near foreleg high prance
  ctx.beginPath();
  ctx.moveTo(22, -68);
  ctx.lineTo(42 - step * 8, -42 - liftB * 0.7);
  ctx.lineTo(54 - step * 12, -8 - liftB);
  ctx.stroke();
  // Near hindleg
  ctx.beginPath();
  ctx.moveTo(-34, -68);
  ctx.lineTo(-40 + step * 9, -36 - liftA * 0.35);
  ctx.lineTo(-34 + step * 12, -4 - liftA * 0.45);
  ctx.stroke();

  // Incised dark stone line details inside white relief mass
  ctx.strokeStyle = incise;
  ctx.lineWidth = 2.0;
  // Saddle blanket border
  ctx.strokeRect(-26, -98, 44, 24);
  ctx.beginPath();
  ctx.moveTo(-26, -86);
  ctx.lineTo(18, -86);
  // Harness strap across chest
  ctx.moveTo(26, -96);
  ctx.quadraticCurveTo(42, -90, 52, -82);
  // Bridle line
  ctx.moveTo(74, -142);
  ctx.lineTo(96, -135);
  // Mane hatch ticks
  for (let i = 0; i < 6; i++) {
    const mx = 36 + i * 5;
    const my = -124 - i * 6.5;
    ctx.moveTo(mx - 4, my + 2);
    ctx.lineTo(mx + 4, my - 2);
  }
  ctx.stroke();

  // Eye dot
  ctx.fillStyle = incise;
  ctx.beginPath();
  ctx.arc(76, -150, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Flat-relief Han royal canopy chariot (轺车) with charioteer & official
// sideEyeAmt in [0..1] drives deadpan side-eye glance toward the pelican!
function drawHanChariot(ctx, x, groundY, scale, wheelAngle, sideEyeAmt, beatPhase, alpha = 0.8) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;

  const fill = IVORY_MID;
  const incise = STONE_DARK;

  // Hitching shaft (辕) & pulling horse in front
  drawHanHorse(ctx, 168, 0, 0.92, wheelAngle * 1.15, 1.0);

  // Curved upward chariot shaft connecting box to yoke
  ctx.strokeStyle = fill;
  ctx.lineWidth = 6.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, -44);
  ctx.bezierCurveTo(86, -42, 128, -94, 184, -96);
  ctx.stroke();
  // Yoke vertical crossbar
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(182, -108);
  ctx.lineTo(182, -84);
  ctx.stroke();

  // Reins line from charioteer to horse bridle
  ctx.strokeStyle = fill;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, -118);
  ctx.quadraticCurveTo(118, -116, 232, -124);
  ctx.stroke();

  // Tall domed canopy umbrella (华盖) & central pole
  const canopyBob = Math.sin(beatPhase * Math.PI * 2) * 1.6;
  ctx.strokeStyle = fill;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(-22, -66);
  ctx.lineTo(-22, -196 + canopyBob);
  ctx.stroke();

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-108, -172 + canopyBob);
  ctx.quadraticCurveTo(-22, -238 + canopyBob, 66, -172 + canopyBob);
  ctx.quadraticCurveTo(-22, -190 + canopyBob, -108, -172 + canopyBob);
  ctx.closePath();
  ctx.fill();

  // Canopy carved ribbing & dangling silk tassels
  ctx.strokeStyle = incise;
  ctx.lineWidth = 1.8;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-22, -214 + canopyBob);
    ctx.quadraticCurveTo(-22 + i * 16, -194 + canopyBob, -22 + i * 26, -176 + canopyBob);
    ctx.stroke();
  }
  ctx.strokeStyle = fill;
  ctx.lineWidth = 2.0;
  for (let tx = -98; tx <= 56; tx += 22) {
    ctx.beginPath();
    ctx.moveTo(tx, -174 + canopyBob);
    ctx.lineTo(tx - Math.sin(beatPhase * Math.PI * 2) * 3, -158 + canopyBob);
    ctx.stroke();
  }

  // Two dignified passengers wearing tall Han official hats (进贤冠)
  const drawOfficial = (ox, oy, lookingDown) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = fill;
    // Wide-sleeved robe torso
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-14, -46);
    ctx.lineTo(14, -46);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(2, -58, 11, 0, Math.PI * 2);
    ctx.fill();
    // Tall curved Han official cap (进贤冠)
    ctx.beginPath();
    ctx.moveTo(-12, -66);
    ctx.lineTo(-10, -86);
    ctx.lineTo(10, -82);
    ctx.lineTo(14, -64);
    ctx.closePath();
    ctx.fill();
    // Incised garment folds
    ctx.strokeStyle = incise;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, -44);
    ctx.lineTo(4, -22);
    ctx.moveTo(8, -44);
    ctx.lineTo(0, -24);
    ctx.stroke();
    // Eye — deadpan side-eye glances down straight at the pelican!
    ctx.fillStyle = incise;
    const gx = lookingDown ? -2.8 * sideEyeAmt : 2.5;
    const gy = lookingDown ? 2.4 * sideEyeAmt : -0.5;
    ctx.beginPath();
    ctx.arc(5 + gx, -58 + gy, 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (lookingDown && sideEyeAmt > 0.35) {
      // Subtle raised skeptical brow incised above eye
      ctx.strokeStyle = incise;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1, -63.5);
      ctx.lineTo(7.5, -62);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawOfficial(-40, -80, true);
  drawOfficial(6, -80, false);

  // Ornate Han chariot box (车舆)
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-76, -84);
  ctx.lineTo(42, -84);
  ctx.lineTo(50, -44);
  ctx.lineTo(-72, -44);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = incise;
  ctx.lineWidth = 2.0;
  ctx.strokeRect(-64, -76, 98, 24);
  for (let rx = -46; rx <= 22; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, -76);
    ctx.lineTo(rx, -52);
    ctx.stroke();
  }

  // Tall 16-spoke Han chariot wheel
  const wr = 46;
  ctx.save();
  ctx.translate(-14, -wr);
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.arc(0, 0, wr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(0, 0, wr - 3.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.rotate(wheelAngle);
  ctx.lineWidth = 2.1;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
    ctx.lineTo(Math.cos(a) * (wr - 7), Math.sin(a) * (wr - 7));
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = incise;
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tiny deadpan carved question mark floating subtly beside noble official at peak bar 2
  if (sideEyeAmt > 0.45) {
    ctx.save();
    ctx.globalAlpha *= (sideEyeAmt - 0.45) / 0.55;
    ctx.strokeStyle = IVORY;
    ctx.fillStyle = IVORY;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-62, -162, 6, Math.PI, Math.PI * 0.2);
    ctx.lineTo(-62, -148);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-62, -141, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// Flat-relief marching Han halberd honor guard (持戟武士 / 旄节侍从)
function drawHanGuard(ctx, x, groundY, scale, marchPhase, variant, sideEyeAmt, alpha = 0.78) {
  const step = Math.sin(marchPhase);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;

  const fill = IVORY_MID;
  const incise = STONE_DARK;

  // Tall weapon shaft (卜-shaped Han Ji halberd or tasseled banner)
  ctx.strokeStyle = fill;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(14, variant === 0 ? -192 : -184);
  ctx.stroke();

  if (variant === 0) {
    // Authentic Han Ji (戟) crescent side blade + spear point
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(14, -196);
    ctx.lineTo(9, -166);
    ctx.lineTo(19, -166);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -172);
    ctx.lineTo(36, -168);
    ctx.quadraticCurveTo(28, -158, 14, -160);
    ctx.closePath();
    ctx.fill();
  } else {
    // Feather-tasseled staff (节杖 / 旄节)
    ctx.fillStyle = fill;
    for (let k = 0; k < 3; k++) {
      const ty = -176 + k * 20;
      ctx.beginPath();
      ctx.moveTo(14, ty);
      ctx.quadraticCurveTo(28, ty + 6, 30, ty + 15);
      ctx.lineTo(14, ty + 11);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Flowing skirted tunic / Han armored robe
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.lineTo(-14, -92);
  ctx.lineTo(14, -92);
  ctx.lineTo(18, -22);
  ctx.closePath();
  ctx.fill();

  // Stepping booted feet
  ctx.strokeStyle = fill;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -22);
  ctx.lineTo(-10 - step * 6, -4);
  ctx.moveTo(6, -22);
  ctx.lineTo(12 + step * 6, -4);
  ctx.stroke();

  // Head & Han cap
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(1, -104, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, -110);
  ctx.lineTo(-8, -126);
  ctx.lineTo(8, -126);
  ctx.lineTo(12, -110);
  ctx.closePath();
  ctx.fill();

  // Incised stone details
  ctx.strokeStyle = incise;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.lineTo(8, -62);
  ctx.moveTo(10, -88);
  ctx.lineTo(-4, -64);
  ctx.moveTo(-14, -54);
  ctx.lineTo(16, -54);
  ctx.stroke();

  // Subtle side-eye glance
  ctx.fillStyle = incise;
  ctx.beginPath();
  ctx.arc(5 - sideEyeAmt * 2.4, -104 + sideEyeAmt * 1.4, 2.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Midground solemn Han imperial procession arrayed along rear register baseline (y=778)
function drawMidgroundProcession(ctx, pelicanWorldX, local, beatPhase) {
  const procY = 778;

  // Crisp incised register line separating upper parade terrace from foreground road
  ctx.save();
  ctx.strokeStyle = IVORY_FAINT;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, procY + 2);
  ctx.lineTo(BLEED_MAX, procY + 2);
  ctx.stroke();
  ctx.restore();

  // Chariots evenly spaced across full bleed (1.0x world-locked, zero wheel moonwalking)
  const chariotPositions = [-1180, -480, 210, 880, 1560, 2180];
  for (let i = 0; i < chariotPositions.length; i++) {
    const cx = chariotPositions[i];
    const dist = Math.abs(cx - pelicanWorldX);
    const sideEye = 1 - smoothstep(140, 380, dist);
    const barBoost = (local >= 1.6 && local <= 4.4) ? 1.0 : 0.45;
    drawHanChariot(ctx, cx, procY, 0.88, local * 2.4 + i * 0.7, sideEye * barBoost, beatPhase, 0.42);
  }

  // Marching honor guards between chariots
  const guardPositions = [
    -1340, -900, -760, -210, -85, 490, 615, 1180, 1305, 1850, 1975, 2380,
  ];
  for (let i = 0; i < guardPositions.length; i++) {
    const gx = guardPositions[i];
    const dist = Math.abs(gx - pelicanWorldX);
    const sideEye = 1 - smoothstep(100, 300, dist);
    drawHanGuard(
      ctx,
      gx,
      procY,
      0.86,
      local * 3.8 + i * 0.9,
      i % 2,
      sideEye * (local >= 1.5 && local <= 4.5 ? 1.0 : 0.35),
      0.40
    );
  }
}

// Stone slab vertical joint seams for museum monumentality
function drawStoneSlabSeams(ctx) {
  const seams = [-1100, 20, 1120, 2220];
  ctx.save();
  for (let i = 0; i < seams.length; i++) {
    const sx = seams[i];
    ctx.strokeStyle = 'rgba(232, 224, 206, 0.14)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(sx, 86);
    ctx.lineTo(sx, 904);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(8, 7, 6, 0.65)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx + 3, 86);
    ctx.lineTo(sx + 3, 904);
    ctx.stroke();

    // Subtle chipped edge dings along seam
    const rng = rngFrom(hashInts(303, i));
    ctx.fillStyle = 'rgba(220, 212, 194, 0.18)';
    for (let k = 0; k < 14; k++) {
      const cy = rng.float(98, 892);
      ctx.fillRect(sx - 2, cy, rng.float(2, 6), rng.float(2, 9));
    }
  }
  ctx.restore();
}

// Ground register band with chiseled diagonal hatching grooves
function drawGroundBand(ctx, groundY) {
  ctx.save();
  // Slightly lighter charcoal ground strip
  const gg = ctx.createLinearGradient(0, groundY, 0, 904);
  gg.addColorStop(0, '#201d19');
  gg.addColorStop(1, '#151412');
  ctx.fillStyle = gg;
  ctx.fillRect(BLEED_MIN, groundY, BLEED_W, 904 - groundY);

  // Crisp double-incised Han stone baseline
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, groundY + 1);
  ctx.lineTo(BLEED_MAX, groundY + 1);
  ctx.stroke();

  ctx.strokeStyle = IVORY_MID;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN, groundY + 9);
  ctx.lineTo(BLEED_MAX, groundY + 9);
  ctx.stroke();

  // Diagonal chiseled groove ticks scrolling cleanly across the register
  ctx.strokeStyle = 'rgba(224, 216, 198, 0.32)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let x = BLEED_MIN; x < BLEED_MAX; x += 18) {
    const jitter = (hashInts(303, x) % 7) - 3;
    ctx.moveTo(x, groundY + 14);
    ctx.lineTo(x + 9, groundY + 34 + jitter);
    ctx.moveTo(x + 6, groundY + 42);
    ctx.lineTo(x + 15, groundY + 58 + jitter * 0.5);
  }
  ctx.stroke();

  // Subtle carved dashed stone course
  ctx.strokeStyle = 'rgba(224, 216, 198, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = BLEED_MIN; x < BLEED_MAX; x += 64) {
    ctx.moveTo(x + 6, groundY + 38);
    ctx.lineTo(x + 42, groundY + 38);
  }
  ctx.stroke();

  ctx.restore();
}

// ---------- Hero Intaglio White-Line Redraw of Pelican & Bike ----------

function drawHatchLines(ctx, x0, y0, x1, y1, count, dx, dy, alpha = 0.55) {
  ctx.save();
  ctx.strokeStyle = IVORY_SOFT;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const u = count <= 1 ? 0.5 : i / (count - 1);
    const px = lerp(x0, x1, u);
    const py = lerp(y0, y1, u);
    ctx.moveTo(px, py);
    ctx.lineTo(px + dx, py + dy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawHanWheel(ctx, hub, r, angle, s) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Dark carved cutout backing to cleanly separate wheel from procession
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.arc(0, 0, r + 1.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Outer carved ivory tire ring
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 6.2 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Inner carved dark groove inside tire (classic double-line bronze/stone feel)
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Rim ring
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating notched tread chisel marks & 16 archaic spokes
  ctx.save();
  ctx.rotate(angle);

  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 1.8 * s;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 6.8 * s), Math.sin(a) * (r - 6.8 * s));
    ctx.lineTo(Math.cos(a) * (r + 0.2 * s), Math.sin(a) * (r + 0.2 * s));
    ctx.stroke();
  }

  // 16 crisp white-line spokes
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 1.55 * s;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.14;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 7.5 * s, Math.sin(a + tang) * 7.5 * s);
    ctx.lineTo(Math.cos(a) * (r - 9 * s), Math.sin(a) * (r - 9 * s));
    ctx.stroke();
  }

  // Carved archaic bronze valve notch
  ctx.fillStyle = IVORY;
  ctx.fillRect(r - 17 * s, -2 * s, 8 * s, 4 * s);
  ctx.restore();

  // Hub flange
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(0, 0, 7.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = IVORY;
  ctx.beginPath();
  ctx.arc(0, 0, 2.8 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHanTube(ctx, a, c, w, s) {
  ctx.save();
  ctx.lineCap = 'round';
  // Black separation gap halo
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = (w + 4.4) * s;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(c.x, c.y);
  ctx.stroke();

  // Bold ivory carved bar
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = w * s;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(c.x, c.y);
  ctx.stroke();

  // Interior dark incised groove giving authentic double-edge bronze/stone feel
  if (w >= 4.2) {
    ctx.strokeStyle = STONE_DARK;
    ctx.lineWidth = Math.max(1.2, w * 0.34) * s;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHanLeg(ctx, leg, isFar, s) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const outerCol = isFar ? IVORY_MID : IVORY;

  // Feathered upper thigh tuck
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * s, leg.hip.y - 2 * s);
  ctx.quadraticCurveTo(
    leg.hip.x - 2 * s, leg.hip.y + 18 * s,
    lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34)
  );
  ctx.quadraticCurveTo(leg.hip.x + 12 * s, leg.hip.y + 12 * s, leg.hip.x + 8 * s, leg.hip.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tibiotarsus (double-line carved bone)
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = 8.4 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 7 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.stroke();
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 4.2 * s;
  ctx.stroke();

  // Tarsometatarsus (backward ankle -> foot)
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = 6.8 * s;
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2 * s);
  ctx.stroke();
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 3.0 * s;
  ctx.stroke();

  // Knobby avian ankle ring
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Webbed foot gripping pedal
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = outerCol;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x - 1 * s, leg.foot.y - 7 * s, leg.foot.x + 12 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x + 2 * s, leg.foot.y + 5 * s, leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawHanPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  const col = isFar ? IVORY_MID : IVORY;
  ctx.lineCap = 'round';
  ctx.strokeStyle = col;
  ctx.lineWidth = 5.0 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.8 * s;
  ctx.fillRect(pedal.x - 11 * s, pedal.y - 2.5 * s, 22 * s, 6 * s);
  ctx.strokeRect(pedal.x - 11 * s, pedal.y - 2.5 * s, 22 * s, 6 * s);
  ctx.restore();
}

// Incised mini Han cloud-scroll puffs trailing behind wheels
function drawHanWheelDust(ctx, contact, wheelAngle, s) {
  ctx.save();
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.6 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const phase = ((wheelAngle * 0.45 + i * 0.33) % 1 + 1) % 1;
    const dx = -18 * s - phase * 68 * s;
    const dy = -6 * s - Math.sin(phase * Math.PI) * 14 * s - i * 3 * s;
    ctx.globalAlpha = (1 - phase) * 0.56;
    const r = (6 + phase * 8) * s;
    ctx.beginPath();
    ctx.arc(contact.x + dx, contact.y + dy, r, Math.PI * 0.2, Math.PI * 1.65);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHanPelicanBike(ctx, pose) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Tire cloud puffs
  drawHanWheelDust(ctx, pose.rearContact, pose.wheelAngle, s);
  drawHanWheelDust(ctx, pose.frontContact, pose.wheelAngle + 1.1, s);

  // Far pedal & far avian leg
  drawHanPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawHanLeg(ctx, p.legLeft, true, s);

  // Far wing
  ctx.save();
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY_MID;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Wheels (16 carved spokes each)
  drawHanWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, s);
  drawHanWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, s);

  // Chain & bronze-mirror pierced chainring
  ctx.save();
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 2.0 * s;
  ctx.setLineDash([4.5 * s, 3.0 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Bronze mirror inner carved notches
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.6 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Diamond bicycle frame (double-incised archaic stone/bronze style)
  drawHanTube(ctx, b.rearHub, b.bb, 4.6, s);
  drawHanTube(ctx, b.rearHub, b.seatCluster, 4.2, s);
  drawHanTube(ctx, b.bb, b.seatCluster, 5.4, s);
  drawHanTube(ctx, b.seatCluster, b.headTop, 5.0, s);
  drawHanTube(ctx, b.bb, b.headBottom, 5.6, s);
  drawHanTube(ctx, b.headTop, b.headBottom, 6.0, s);
  drawHanTube(ctx, b.headBottom, b.frontHub, 4.8, s);

  // Subtle decorative Han lug bosses at main frame joints
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 1.8 * s;
  for (const joint of [b.seatCluster, b.headTop, b.headBottom]) {
    ctx.beginPath();
    ctx.arc(joint.x, joint.y, 4.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Seatpost & stem
  drawHanTube(ctx, b.seatCluster, b.seatPostTop, 3.6, s);
  drawHanTube(ctx, b.headTop, b.stemTop, 3.8, s);

  // Swept handlebars
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 5.4 * s;
  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  // Bell dome
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5.0 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Vintage saddle
  ctx.save();
  ctx.fillStyle = STONE_DARK;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pelican tail feathers (derived dynamically from tailBase & tailFeathers)
  ctx.save();
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    const baseYOff = (i - 1.5) * 4.5 * s;
    ctx.fillStyle = STONE_DARK;
    ctx.strokeStyle = IVORY;
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + baseYOff);
    ctx.quadraticCurveTo(
      lerp(p.tailBase.x, tip.x, 0.5),
      lerp(p.tailBase.y, tip.y, 0.5) - 4 * s,
      tip.x,
      tip.y
    );
    ctx.quadraticCurveTo(
      lerp(p.tailBase.x, tip.x, 0.45),
      lerp(p.tailBase.y, tip.y, 0.45) + 6.5 * s,
      p.tailBase.x + 8 * s,
      p.tailBase.y + baseYOff + 6 * s
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Diagonal hatch ticks along each tail plume
    drawHatchLines(
      ctx,
      p.tailBase.x + 2 * s, p.tailBase.y + baseYOff + 1 * s,
      lerp(p.tailBase.x, tip.x, 0.72), lerp(p.tailBase.y, tip.y, 0.72),
      3, 4 * s, -3 * s, 0.65
    );
  }
  ctx.restore();

  // Pelican torso, S-curved neck, crown & crest (bold white-line intaglio)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
  ctx.bezierCurveTo(
    p.back.x - 10 * s, p.back.y - 4 * s,
    p.shoulder.x - 8 * s, p.shoulder.y - 8 * s,
    p.neckBase.x - 8 * s, p.neckBase.y - 6 * s
  );
  ctx.bezierCurveTo(
    p.neckMid.x - 22 * s, p.neckMid.y + 12 * s,
    p.head.x - 22 * s, p.head.y + 2 * s,
    p.crown.x - 4 * s, p.crown.y + 2 * s
  );
  ctx.lineTo(p.crestTips[0].x, p.crestTips[0].y);
  ctx.lineTo(p.crown.x + 2 * s, p.crown.y + 3 * s);
  ctx.quadraticCurveTo(p.head.x + 6 * s, p.head.y - 14 * s, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(
    p.neckMid.x + 14 * s, p.neckMid.y + 4 * s,
    p.breast.x + 18 * s, p.breast.y - 18 * s,
    p.breast.x + 8 * s, p.breast.y + 10 * s
  );
  ctx.bezierCurveTo(
    p.belly.x + 20 * s, p.belly.y + 24 * s,
    p.pelvis.x - 10 * s, p.pelvis.y + 18 * s,
    p.tailBase.x + 4 * s, p.tailBase.y + 14 * s
  );
  ctx.closePath();

  // Dark separation halo + deep charcoal carved interior + crisp ivory chisel rim
  ctx.strokeStyle = STONE_DARK;
  ctx.lineWidth = 7.2 * s;
  ctx.stroke();
  ctx.fillStyle = STONE_DARK;
  ctx.fill();
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Fine archaic diagonal chisel hatching shading lower belly & neck curve
  drawHatchLines(
    ctx,
    p.pelvis.x - 12 * s, p.belly.y + 2 * s,
    p.breast.x + 4 * s, p.belly.y + 10 * s,
    9, -6 * s, 9 * s, 0.58
  );
  drawHatchLines(
    ctx,
    p.neckBase.x - 4 * s, p.neckBase.y - 8 * s,
    p.neckMid.x - 8 * s, p.neckMid.y + 10 * s,
    6, 9 * s, -4 * s, 0.45
  );
  ctx.restore();

  // Supple gular pouch + hooked upper mandible
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(
    p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s,
    p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s,
    p.pouchFront.x, p.pouchFront.y
  );
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = STONE_DARK;
  ctx.fill();
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.3 * s;
  ctx.stroke();

  // Pouch carved chisel rib lines
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.25 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 12 * s, p.beakBaseBottom.y + 2 * s);
  ctx.quadraticCurveTo(p.pouchMid.x - 10 * s, p.pouchMid.y - 6 * s, p.pouchMid.x + 6 * s, p.pouchMid.y - 12 * s);
  ctx.moveTo(p.beakBaseBottom.x + 26 * s, p.beakBaseBottom.y + 1 * s);
  ctx.quadraticCurveTo(p.pouchMid.x + 6 * s, p.pouchMid.y - 10 * s, p.pouchFront.x - 8 * s, p.pouchFront.y - 2 * s);
  ctx.stroke();

  // Upper beak mandible
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = STONE_MID;
  ctx.fill();
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.4 * s;
  ctx.stroke();

  // Archaic ridge groove along bill
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 5 * s, p.beakBaseTop.y + 3.5 * s);
  ctx.lineTo(p.beakTip.x - 8 * s, p.beakTip.y + 1.2 * s);
  ctx.stroke();
  ctx.restore();

  // Dignified Han carved eye (crisp white ring + dark iris)
  ctx.save();
  ctx.fillStyle = IVORY;
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 5.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Near wing with bold scalloped feather registers & fine diagonal hatch strokes
  ctx.save();
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = STONE_DARK;
  ctx.fill();
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.5 * s;
  ctx.stroke();

  // Layered cloud-scroll covert arc + primary feather diagonal hatching
  ctx.strokeStyle = IVORY_SOFT;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 12 * s, w.shoulder.y + 8 * s);
  ctx.quadraticCurveTo(w.elbow.x - 4 * s, w.elbow.y - 3 * s, w.wrist.x - 4 * s, w.wrist.y - 1 * s);
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 14 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 4 * s, w.wrist.x - 10 * s, w.wrist.y + 4 * s);
  ctx.stroke();

  drawHatchLines(
    ctx,
    w.shoulder.x - 22 * s, w.shoulder.y + 18 * s,
    w.elbow.x - 2 * s, w.elbow.y + 4 * s,
    8, -5 * s, 9 * s, 0.78
  );
  ctx.restore();

  // Near avian leg & pedal
  drawHanLeg(ctx, p.legRight, false, s);
  drawHanPedal(ctx, b.bb, b.pedalRight, false, s);

  ctx.restore();
}

// Crisp carved stele cartouche title card (白文/阴刻风格) pinned top-left in safe zone
function drawHanCartoucheTitle(ctx, env) {
  ctx.save();
  if (env && Number.isFinite(env.scrollDx)) {
    ctx.translate(-env.scrollDx, 0);
  }

  const x = LOGIC_MIN_X + 46;
  const y = 104;
  const w = 312;
  const h = 114;

  // Matte rubbing stone plaque backing
  ctx.fillStyle = 'rgba(18, 16, 14, 0.90)';
  ctx.fillRect(x, y, w, h);

  // Double incised white border lines
  ctx.strokeStyle = IVORY;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.strokeStyle = IVORY_MID;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);

  // Corner key-fret (回纹角饰) accents
  const drawCornerFret = (cx, cy, sx, sy) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = IVORY_SOFT;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(14, 14);
    ctx.lineTo(14, 0);
    ctx.moveTo(0, 9);
    ctx.lineTo(9, 9);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.restore();
  };
  drawCornerFret(x + 8, y + 8, 1, 1);
  drawCornerFret(x + w - 8, y + 8, -1, 1);
  drawCornerFret(x + 8, y + h - 8, 1, -1);
  drawCornerFret(x + w - 8, y + h - 8, -1, -1);

  // Subtle carved white text (白文/阴刻)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = IVORY_MID;
  ctx.font = '600 15px Georgia, "Times New Roman", serif';
  ctx.fillText('03 · 约100', x + 28, y + 20);

  ctx.fillStyle = IVORY;
  ctx.font = '700 30px "FangSong", "KaiTi", "SimSun", Georgia, serif';
  ctx.fillText('汉画像石拓片', x + 28, y + 40);

  ctx.fillStyle = IVORY_SOFT;
  ctx.font = '500 17px Georgia, "Times New Roman", serif';
  ctx.fillText('Han Stone Rubbing', x + 28, y + 78);

  // Classic carved Han rubbing baiwen seal at right edge of cartouche
  drawStampSeal(ctx, x + w - 42, y + h * 0.5, 38, '汉石', {
    style: 'baiwen',
    color: IVORY_SOFT,
    paperColor: STONE_DARK,
    seed: 309,
    fontFamily: '"KaiTi", "FangSong", "SimSun", serif',
  });

  ctx.restore();
}

export default {
  id: 'han',
  index: 3,
  zh: '汉画像石拓片',
  en: 'Han Stone Rubbing',
  era: '约100',

  getPoseOpts() {
    return {
      pouchJiggleMul: 0.72,
      tailSwayMul: 0.65,
    };
  },

  render(ctx, env) {
    const local = env.local ?? 3.0;
    const beatPhase = env.beatPhase ?? 0;
    const groundY = env.groundY ?? GROUND_Y;
    const pose = env.pose;

    // 1. Deep charcoal-ink stone slab base spanning full bleed
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
    bgGrad.addColorStop(0, STONE_EDGE);
    bgGrad.addColorStop(0.42, STONE_MID);
    bgGrad.addColorStop(0.84, STONE_DARK);
    bgGrad.addColorStop(1, STONE_EDGE);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(BLEED_MIN, 0, BLEED_W, LOGIC_H);

    // Subtle Xuan paper fiber sheen through heavy ink rubbing
    const xuanTex = createXuanPaperTexture(512, 512, {
      raw: false,
      baseColor: '#28241f',
      seed: 304,
    });
    tileTexture(ctx, xuanTex, BLEED_MIN, 0, BLEED_W, LOGIC_H, 0.34, 0, 0);

    // World-locked Han rubbing noise tile (stone-flower pitting, mallet density, chisel marks)
    const rubTileA = getRubbingTile(303);
    if (rubTileA) {
      tileTexture(ctx, rubTileA, BLEED_MIN, 86, BLEED_W, 818, 0.92, 0, 0);
    } else {
      rubbingNoiseOverlay(ctx, BLEED_MIN, 86, BLEED_W, 818, { seed: 303, intensity: 0.8 });
    }

    // Monumental stone block joints
    drawStoneSlabSeams(ctx);

    // 2. Far parallax layer (0.40x): auspicious birds, clouds, sun disc & Han que-gates
    drawParallaxLayer(ctx, env, 0.40, (pctx, b) => {
      drawFarParallax(pctx, b, local);
    });

    // 3. Midground (1.0x world-locked): solemn imperial Han chariot & guard procession
    const pelicanWorldX = pose ? pose.centerX : 500 - (env.scrollDx ?? 0);
    drawMidgroundProcession(ctx, pelicanWorldX, local, beatPhase);

    // 4. Chiseled stone ground register band
    drawGroundBand(ctx, groundY);

    // 5. Hero pure white-line intaglio rubbing pelican & bicycle
    if (pose) {
      drawHanPelicanBike(ctx, pose);
    }

    // 6. Ornate Han fretwork (回纹) & curling cloud-scroll (云气纹) borders
    drawHanBorders(ctx);

    // 7. Crisp rubbing-style carved cartouche title card (pinned top-left safe zone)
    drawHanCartoucheTitle(ctx, env);
  },
};
