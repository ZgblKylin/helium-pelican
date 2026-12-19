// Scene 04: 唐代白描 / Tang Baimiao Ink (约750)
// "吴带当风" — Wu Daozi inspired pure ink monochrome baimiao on warm-ivory silk.
// Orchid-leaf strokes (兰叶描), gossamer lines (高古游丝描), billowing celestial
// silk ribbons synchronized to wheel speed and beat, distant palace halls & willows.

import { LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_H, GROUND_Y } from '../beat.js';
import {
  clamp,
  lerp,
  smoothstep,
  rngFrom,
  hashInts,
  createSilkTexture,
  tileTexture,
  taperedBrushStroke,
  inkWashBlob,
  jieHuaLine,
  drawParallaxLayer,
  drawStampSeal,
  drawTitleCard,
} from '../kit/index.js';

const BLEED_MIN = -1500;
const BLEED_MAX = 2500;
const BLEED_W = BLEED_MAX - BLEED_MIN;

const INK_DEEP = '#1f1a15';
const INK_MID = '#3c3126';
const INK_SOFT = '#6e5c48';
const INK_PALE = 'rgba(76, 62, 46, 0.34)';
const SILK_BODY = '#f6eedb';
const SILK_SHADE = '#e6d8bc';
const VERMILION = '#a93224';

// Calligraphic orchid-leaf stroke (兰叶描): needle tip -> lush belly -> crisp trailing flick
function orchidStroke(ctx, pts, maxW, opts = {}) {
  taperedBrushStroke(ctx, pts, {
    width: maxW,
    color: opts.color ?? INK_DEEP,
    alpha: opts.alpha ?? 0.94,
    seed: opts.seed ?? 404,
    wobble: opts.wobble ?? 0.08,
    segsPerSpan: opts.segsPerSpan ?? 10,
    pressureFn: (u) => {
      const belly = Math.pow(Math.sin(clamp(u, 0, 1) * Math.PI), 0.78);
      return Math.max(0.75, maxW * (0.18 + belly * 0.82));
    },
  });
}

// Archaic gossamer line (高古游丝描): silky continuous fine ink contour
function gossamerStroke(ctx, pts, w = 1.45, opts = {}) {
  taperedBrushStroke(ctx, pts, {
    width: w,
    widthStart: w * 0.86,
    widthMid: w,
    widthEnd: w * 0.78,
    color: opts.color ?? INK_MID,
    alpha: opts.alpha ?? 0.82,
    seed: opts.seed ?? 411,
    wobble: opts.wobble ?? 0.04,
    segsPerSpan: opts.segsPerSpan ?? 10,
  });
}

// Delicate curling Tang auspicious cloud (卷云 / 祥云) in gossamer linework
function drawTangCloud(ctx, x, y, scale, alpha = 0.28) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK_SOFT;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Flowing ruyi cloud curls
  ctx.beginPath();
  ctx.moveTo(-128, 12);
  ctx.bezierCurveTo(-84, 12, -72, -16, -34, -12);
  ctx.bezierCurveTo(-18, -38, 22, -40, 38, -14);
  ctx.bezierCurveTo(64, -24, 92, -10, 96, 6);
  ctx.bezierCurveTo(116, 4, 134, 12, 138, 16);
  ctx.stroke();

  // Inner spiral hooks
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.bezierCurveTo(-36, 4, -18, 14, -10, 2);
  ctx.moveTo(32, -12);
  ctx.bezierCurveTo(22, 2, 42, 10, 48, -2);
  ctx.moveTo(-78, 6);
  ctx.quadraticCurveTo(-92, -6, -72, -10);
  ctx.stroke();

  ctx.restore();
}

// Far parallax multi-eave Tang palace hall (重檐歇山顶唐殿)
function drawTangPalaceHall(ctx, x, baseY, scale = 1, alpha = 0.34) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;

  const col = '#4a3d30';

  // Raised stone terrace plinth
  jieHuaLine(ctx, -186, 0, 186, 0, { color: col, width: 1.8, pressEnds: false });
  jieHuaLine(ctx, -172, -26, 172, -26, { color: col, width: 1.6, pressEnds: false });
  jieHuaLine(ctx, -172, -26, -186, 0, { color: col, width: 1.4, pressEnds: false });
  jieHuaLine(ctx, 172, -26, 186, 0, { color: col, width: 1.4, pressEnds: false });
  // Balustrade posts
  for (let bx = -160; bx <= 160; bx += 32) {
    jieHuaLine(ctx, bx, -26, bx, -42, { color: col, width: 1.0, pressEnds: false });
  }
  jieHuaLine(ctx, -166, -38, 166, -38, { color: col, width: 1.1, pressEnds: false });

  // Lower hall colonnade pillars
  for (let px = -126; px <= 126; px += 42) {
    jieHuaLine(ctx, px, -26, px, -112, { color: col, width: 2.2, pressEnds: false });
  }
  // Latticed doors / window hints
  ctx.strokeStyle = col;
  ctx.lineWidth = 0.9;
  for (let wx = -105; wx <= 105; wx += 42) {
    ctx.strokeRect(wx - 12, -94, 24, 54);
    ctx.beginPath();
    ctx.moveTo(wx, -94);
    ctx.lineTo(wx, -40);
    ctx.stroke();
  }

  // Dougong bracket frieze (斗拱)
  jieHuaLine(ctx, -142, -112, 142, -112, { color: col, width: 1.8, pressEnds: false });
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.0;
  for (let dx = -126; dx <= 126; dx += 21) {
    ctx.strokeRect(dx - 5, -124, 10, 12);
  }

  // Lower sweeping Tang eave roof
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-208, -116);
  ctx.quadraticCurveTo(-152, -126, -124, -158);
  ctx.lineTo(124, -158);
  ctx.quadraticCurveTo(152, -126, 208, -116);
  ctx.stroke();
  // Eave bottom line
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-198, -112);
  ctx.quadraticCurveTo(-144, -122, -118, -152);
  ctx.moveTo(198, -112);
  ctx.quadraticCurveTo(144, -122, 118, -152);
  ctx.stroke();

  // Upper floor mezzanine
  for (let px = -88; px <= 88; px += 44) {
    jieHuaLine(ctx, px, -158, px, -202, { color: col, width: 1.8, pressEnds: false });
  }
  jieHuaLine(ctx, -104, -202, 104, -202, { color: col, width: 1.5, pressEnds: false });

  // Grand upper sweeping hip-and-gable roof (歇山顶)
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-162, -198);
  ctx.bezierCurveTo(-116, -214, -84, -242, -62, -264);
  ctx.lineTo(62, -264);
  ctx.bezierCurveTo(84, -242, 116, -214, 162, -198);
  ctx.stroke();

  // Subtle tile ridges
  ctx.lineWidth = 0.85;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 22, -202);
    ctx.lineTo(i * 11, -262);
    ctx.stroke();
  }

  // Owl-tail ridge finials (鸱吻)
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-62, -264);
  ctx.quadraticCurveTo(-70, -280, -56, -284);
  ctx.moveTo(62, -264);
  ctx.quadraticCurveTo(70, -280, 56, -284);
  ctx.stroke();

  ctx.restore();
}

// Distant Tang pagoda spire (雁塔剪影)
function drawTangPagoda(ctx, x, baseY, scale = 1, alpha = 0.25) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = '#534436';
  ctx.lineWidth = 1.5;

  let curY = 0;
  for (let t = 0; t < 5; t++) {
    const w = 68 - t * 8;
    const h = 44 - t * 4;
    ctx.strokeRect(-w * 0.5, curY - h, w, h);
    // Upturned eaves
    ctx.beginPath();
    ctx.moveTo(-w * 0.5 - 16, curY - h + 4);
    ctx.quadraticCurveTo(0, curY - h - 10, w * 0.5 + 16, curY - h + 4);
    ctx.stroke();
    // Arched door opening
    ctx.beginPath();
    ctx.arc(0, curY - 12, 5.5, Math.PI, 0);
    ctx.lineTo(5.5, curY);
    ctx.moveTo(-5.5, curY - 12);
    ctx.lineTo(-5.5, curY);
    ctx.stroke();
    curY -= h + 4;
  }
  // Spire finial
  ctx.beginPath();
  ctx.moveTo(0, curY);
  ctx.lineTo(0, curY - 34);
  ctx.stroke();
  ctx.restore();
}

// Far parallax layer (0.38x)
function drawFarParallax(ctx, b, local) {
  // Subtle gossamer mountain silhouettes fading into silk mist
  ctx.save();
  ctx.strokeStyle = INK_PALE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  let first = true;
  for (let x = b.minX; x <= b.maxX; x += 28) {
    const y = 668 + Math.sin(x * 0.0028) * 52 + Math.cos(x * 0.0061 + 1.2) * 26;
    if (first) {
      ctx.moveTo(x, y);
      first = false;
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  // Ultra-faint ink mist pools drifting across mid-horizon
  for (let mx = b.minX; mx < b.maxX; mx += 380) {
    inkWashBlob(ctx, mx + local * 10, 610 + Math.sin(mx * 0.01) * 40, 210, 48, {
      color: '#70604c',
      alpha: 0.045,
      layers: 3,
      seed: hashInts(404, mx),
      wetEdge: false,
    });
  }
  ctx.restore();

  // Distant palace halls & pagodas
  drawTangPalaceHall(ctx, -640, 728, 0.9, 0.30);
  drawTangPagoda(ctx, -180, 718, 0.85, 0.24);
  drawTangPalaceHall(ctx, 560, 726, 1.0, 0.34);
  drawTangPagoda(ctx, 1140, 716, 0.92, 0.26);
  drawTangPalaceHall(ctx, 1780, 730, 0.88, 0.29);

  // Drifting gossamer auspicious clouds
  const cloudSpots = [
    [-900, 220, 0.85], [-340, 290, 0.95], [160, 185, 0.82],
    [760, 250, 1.05], [1280, 195, 0.88], [1860, 275, 0.92],
  ];
  for (let i = 0; i < cloudSpots.length; i++) {
    const [cx, cy, cs] = cloudSpots[i];
    drawTangCloud(ctx, cx + local * 16, cy + Math.sin(local * 1.1 + i) * 6, cs, 0.34);
  }
}

// Graceful sweeping Tang weeping willow (垂柳) with slender orchid-leaf ink leaves
function drawWeepingWillow(ctx, x, baseY, height, leanDir, seed, local) {
  const rng = rngFrom(seed);
  const sway = Math.sin(local * 1.35 + seed * 0.13) * 14;

  // Trunk spline with gnarled sculptural bend
  const trunkPts = [
    { x, y: baseY + 4 },
    { x: x + leanDir * 24, y: baseY - height * 0.32 },
    { x: x + leanDir * 68, y: baseY - height * 0.65 },
    { x: x + leanDir * 98, y: baseY - height * 0.88 },
  ];
  taperedBrushStroke(ctx, trunkPts, {
    width: 30,
    widthStart: 36,
    widthMid: 22,
    widthEnd: 10,
    color: INK_MID,
    alpha: 0.72,
    seed,
    wobble: 0.22,
  });

  // Main upper boughs curving outward
  const boughs = 3;
  for (let b = 0; b < boughs; b++) {
    const bx = trunkPts[2].x + leanDir * (b - 0.6) * 28;
    const by = trunkPts[2].y - b * 24;
    const reachX = bx + (b === 0 ? -leanDir * 140 : leanDir * (120 + b * 48));
    const reachY = by - 55 - b * 20;
    taperedBrushStroke(ctx, [
      { x: bx, y: by },
      { x: lerp(bx, reachX, 0.5), y: lerp(by, reachY, 0.5) - 24 },
      { x: reachX, y: reachY + 18 },
    ], {
      width: 9,
      widthStart: 10,
      widthMid: 6.5,
      widthEnd: 2.2,
      color: INK_MID,
      alpha: 0.62,
      seed: seed + b * 13,
    });

    // Hanging curtains of slender gossamer willow vines & orchid-leaf leaves
    const vines = 5;
    for (let v = 0; v < vines; v++) {
      const t = 0.2 + (v / (vines - 1)) * 0.8;
      const vx0 = lerp(bx, reachX, t);
      const vy0 = lerp(by, reachY + 12, t) - Math.sin(t * Math.PI) * 18;
      const len = rng.float(150, 290);
      const vSway = sway * (0.7 + rng.float(0, 0.6));

      ctx.save();
      ctx.strokeStyle = INK_SOFT;
      ctx.globalAlpha = rng.float(0.32, 0.54);
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(vx0, vy0);
      const mx = vx0 + vSway * 0.45 - 12;
      const my = vy0 + len * 0.55;
      const ex = vx0 + vSway - 24;
      const ey = vy0 + len;
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      // Slender willow leaves along hanging stem
      ctx.fillStyle = INK_MID;
      const leafCount = Math.floor(len / 26);
      for (let l = 1; l <= leafCount; l++) {
        const u = l / (leafCount + 0.4);
        const lx = (1 - u) * (1 - u) * vx0 + 2 * (1 - u) * u * mx + u * u * ex;
        const ly = (1 - u) * (1 - u) * vy0 + 2 * (1 - u) * u * my + u * u * ey;
        const side = l % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.quadraticCurveTo(lx + side * 7, ly + 8, lx + side * 2.5 - 3, ly + 17);
        ctx.quadraticCurveTo(lx - side * 1.5, ly + 9, lx, ly);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

// Scholar garden rock (太湖石) in modulated calligraphic baimiao
function drawGardenRock(ctx, x, groundY, rx, ry, seed) {
  ctx.save();
  const pts = [];
  const n = 9;
  const rng = rngFrom(seed);
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const rad = rng.float(0.82, 1.18);
    pts.push({
      x: x + Math.cos(a) * rx * rad,
      y: groundY + Math.sin(a) * ry * rad + 2,
    });
  }
  // Faint pale indigo-ink stone wash
  inkWashBlob(ctx, x, groundY - ry * 0.42, rx * 0.86, ry * 0.46, {
    color: '#5a666c',
    alpha: 0.09,
    layers: 3,
    seed,
    wetEdge: false,
  });

  // Modulated ink rock outline
  orchidStroke(ctx, pts, 3.8, { color: INK_MID, alpha: 0.72, seed });

  // Inner fissure creases
  gossamerStroke(ctx, [
    { x: x - rx * 0.35, y: groundY - ry * 0.62 },
    { x: x - rx * 0.1, y: groundY - ry * 0.34 },
    { x: x + rx * 0.22, y: groundY - ry * 0.14 },
  ], 1.4, { color: INK_SOFT, alpha: 0.56, seed: seed + 17 });
  ctx.restore();
}

// Serene Tang courtyard attendant holding a round silk fan (团扇仕女)
// Watching the pelican zoom by in hushed baimiao awe
function drawTangAttendant(ctx, x, groundY, scale, local, lookAmt) {
  const wind = Math.sin(local * 2.8 + x * 0.01);
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= 0.66;

  // Flowing high-waisted Tang skirt (齐胸襦裙)
  gossamerStroke(ctx, [
    { x: -16, y: -116 }, { x: -24, y: -62 }, { x: -34, y: -2 },
  ], 1.6, { color: INK_MID, seed: 421 });
  gossamerStroke(ctx, [
    { x: 14, y: -116 }, { x: 20, y: -64 }, { x: 24, y: -2 },
  ], 1.6, { color: INK_MID, seed: 422 });
  // Skirt pleats fluttering softly in breeze
  for (let p = -12; p <= 10; p += 11) {
    gossamerStroke(ctx, [
      { x: p, y: -114 },
      { x: p - 6 + wind * 2, y: -56 },
      { x: p - 12 + wind * 4, y: -2 },
    ], 0.95, { color: INK_SOFT, alpha: 0.58, seed: 430 + p });
  }
  // Wide billowing sleeve holding round silk fan
  orchidStroke(ctx, [
    { x: -14, y: -114 }, { x: -30, y: -90 }, { x: -18, y: -74 }, { x: 8, y: -94 },
  ], 2.4, { color: INK_MID, seed: 423 });

  // Head & iconic Tang high chignon hairstyle (高髻)
  ctx.strokeStyle = INK_MID;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -134, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = INK_MID;
  ctx.beginPath();
  ctx.ellipse(-2, -148, 12, 8.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Hairpin
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-16, -152);
  ctx.lineTo(14, -144);
  ctx.stroke();

  // Gentle side-glance eye
  ctx.fillStyle = INK_DEEP;
  ctx.beginPath();
  ctx.arc(4 - lookAmt * 2.5, -134 + lookAmt * 1.4, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Round silk fan (团扇) held slightly lifted
  const fanLift = lookAmt * 10;
  ctx.strokeStyle = INK_MID;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(22, -110 - fanLift, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -96 - fanLift);
  ctx.lineTo(8, -82 - fanLift);
  ctx.stroke();

  // Billowing shoulder silk shawl ribbon (披帛)
  const rPts = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    rPts.push({
      x: -14 - u * 64,
      y: -112 + Math.sin(u * 4.5 - local * 3.8) * 14 * u + u * 32,
    });
  }
  gossamerStroke(ctx, rPts, 1.35, { color: INK_SOFT, alpha: 0.65, seed: 444 });
  gossamerStroke(ctx, rPts.map((pt) => ({ x: pt.x, y: pt.y + 7 })), 1.15, { color: INK_SOFT, alpha: 0.52, seed: 445 });

  ctx.restore();
}

// Midground free-floating wind ribbons & drifting petals evoking "满壁风动"
function drawDriftingAirRibbons(ctx, local) {
  const ribbons = [
    { x: -720, y: 265, len: 240, amp: 24, ph: 0.4 },
    { x: 180, y: 315, len: 280, amp: 28, ph: 1.9 },
    { x: 1020, y: 235, len: 260, amp: 22, ph: 3.1 },
    { x: 1740, y: 300, len: 250, amp: 26, ph: 4.2 },
  ];
  for (let r = 0; r < ribbons.length; r++) {
    const rb = ribbons[r];
    const ptsA = [];
    const ptsB = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const wx = rb.x + u * rb.len - local * 26;
      const wy = rb.y + Math.sin(u * Math.PI * 2.2 - local * 3.0 + rb.ph) * rb.amp * (0.4 + u * 0.6);
      const thickness = 4.5 + Math.sin(u * Math.PI) * 7.5;
      ptsA.push({ x: wx, y: wy - thickness * 0.5 });
      ptsB.push({ x: wx, y: wy + thickness * 0.5 });
    }
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = SILK_BODY;
    ctx.beginPath();
    ctx.moveTo(ptsA[0].x, ptsA[0].y);
    for (let i = 1; i < ptsA.length; i++) ctx.lineTo(ptsA[i].x, ptsA[i].y);
    for (let i = ptsB.length - 1; i >= 0; i--) ctx.lineTo(ptsB[i].x, ptsB[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    gossamerStroke(ctx, ptsA, 1.15, { color: INK_SOFT, alpha: 0.28, seed: 450 + r });
    gossamerStroke(ctx, ptsB, 1.0, { color: INK_SOFT, alpha: 0.22, seed: 460 + r });
  }
}

// Sinuous ink ground contour (GROUND_Y = 842)
function drawTangGround(ctx, groundY) {
  ctx.save();
  // Soft warm earth tint beneath silk embankment
  const gg = ctx.createLinearGradient(0, groundY, 0, LOGIC_H);
  gg.addColorStop(0, 'rgba(138, 114, 82, 0.14)');
  gg.addColorStop(0.55, 'rgba(122, 98, 68, 0.18)');
  gg.addColorStop(1, 'rgba(98, 76, 52, 0.24)');
  ctx.fillStyle = gg;
  ctx.fillRect(BLEED_MIN, groundY, BLEED_W, LOGIC_H - groundY);

  // Clean flat contact path right along GROUND_Y so tires always kiss silk ground precisely
  const roadPts = [];
  for (let x = BLEED_MIN; x <= BLEED_MAX; x += 120) {
    roadPts.push({ x, y: groundY + Math.sin(x * 0.004) * 1.1 });
  }
  taperedBrushStroke(ctx, roadPts, {
    width: 2.8,
    widthStart: 2.4,
    widthMid: 3.1,
    widthEnd: 2.4,
    color: INK_MID,
    alpha: 0.72,
    seed: 480,
    wobble: 0.05,
  });

  // Lower flowing silk-bank contours (流动的坡岸线条)
  for (let row = 0; row < 2; row++) {
    const pts = [];
    for (let x = BLEED_MIN; x <= BLEED_MAX; x += 160) {
      const y = groundY + 26 + row * 34 + Math.sin(x * 0.0035 + row * 2.1) * 14 + Math.cos(x * 0.008) * 6;
      pts.push({ x, y });
    }
    orchidStroke(ctx, pts, row === 0 ? 3.0 : 2.2, {
      color: INK_SOFT,
      alpha: row === 0 ? 0.36 : 0.26,
      seed: 485 + row,
    });
  }

  // Sparse calligraphic ink grass blades (兰叶小草) along the bank
  for (let x = BLEED_MIN + 40; x < BLEED_MAX; x += 155) {
    const rng = rngFrom(hashInts(404, x));
    if (!rng.chance(0.75)) continue;
    const gy = groundY + rng.float(4, 22);
    for (let b = 0; b < 3; b++) {
      const ang = -1.2 + b * 0.45 + rng.range(-0.2, 0.2);
      const len = rng.float(14, 28);
      orchidStroke(ctx, [
        { x, y: gy },
        { x: x + Math.cos(ang) * len * 0.5, y: gy + Math.sin(ang) * len * 0.55 },
        { x: x + Math.cos(ang) * len, y: gy + Math.sin(ang) * len },
      ], 2.0, { color: INK_MID, alpha: 0.42, seed: hashInts(409, x, b) });
    }
  }

  ctx.restore();
}

// ---------- Hero Monochrome Baimiao Pelican & Bike ("吴带当风") ----------

// Swirling Tang ink-cloud dust puffs curling off both tires
function drawTangCloudDust(ctx, contact, wheelAngle, s, seed) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const ph = ((wheelAngle * 0.38 + i * 0.33) % 1 + 1) % 1;
    const cx = contact.x - 16 * s - ph * 86 * s;
    const cy = contact.y - 6 * s - Math.sin(ph * Math.PI) * 18 * s - i * 4 * s;
    const rad = (7 + ph * 10) * s;
    const alpha = (1 - ph) * 0.58;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.45 * s;
    ctx.lineCap = 'round';
    // Graceful curling cloud whorl
    ctx.beginPath();
    ctx.moveTo(cx + rad * 0.9, cy + rad * 0.25);
    ctx.bezierCurveTo(
      cx + rad * 0.3, cy - rad * 1.1,
      cx - rad * 1.0, cy - rad * 0.85,
      cx - rad * 0.85, cy + rad * 0.15
    );
    ctx.quadraticCurveTo(
      cx - rad * 0.6, cy + rad * 0.85,
      cx - rad * 0.1, cy + rad * 0.4
    );
    ctx.stroke();

    // Inner tiny whorl hook
    ctx.lineWidth = 1.0 * s;
    ctx.beginPath();
    ctx.arc(cx - rad * 0.25, cy - rad * 0.05, rad * 0.28, 0.2, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  void seed;
}

// Dramatic billowing celestial silk ribbon (天衣飘带) anchored strictly to body/bike joint
function drawCelestialRibbon(ctx, ax, ay, len, maxW, wavePhase, gust, tint, seed, liftCurve = -28) {
  const segs = 16;
  const top = [];
  const bot = [];
  const mid = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const x = ax - u * len * (0.94 + gust * 0.12);
    const wave =
      Math.sin(u * Math.PI * 2.5 - wavePhase) * (16 + gust * 18) * Math.pow(u, 0.72) +
      Math.cos(u * Math.PI * 1.3 - wavePhase * 0.65) * 10 * u;
    const lift = Math.sin(u * Math.PI * 0.85) * liftCurve * (0.85 + gust * 0.35);
    const cy = ay + lift + wave;
    const w = maxW * (0.28 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.82) * (1 - u * 0.58);
    top.push({ x, y: cy - w * 0.5 });
    bot.push({ x, y: cy + w * 0.5 });
    mid.push({ x, y: cy });
  }

  // Translucent luminous silk body fill (whisper-thin indigo/ochre/ivory glaze)
  ctx.save();
  ctx.fillStyle = tint;
  ctx.globalAlpha = 0.44;
  ctx.beginPath();
  ctx.moveTo(top[0].x, top[0].y);
  for (let i = 1; i < top.length; i++) ctx.lineTo(top[i].x, top[i].y);
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Flowing orchid-leaf top edge & gossamer bottom edge + silk crease line
  orchidStroke(ctx, top, 2.2, { color: INK_DEEP, alpha: 0.86, seed });
  gossamerStroke(ctx, bot, 1.3, { color: INK_MID, alpha: 0.74, seed: seed + 5 });
  gossamerStroke(ctx, mid.slice(2, segs - 1), 0.75, { color: INK_SOFT, alpha: 0.42, seed: seed + 9 });
}

function drawTangWheel(ctx, hub, r, angle, s) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Subtle pale silk backing so spokes stay crisp over willows
  ctx.fillStyle = 'rgba(242, 232, 208, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, r - 2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Outer tire double gossamer ring
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = SILK_BODY;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = INK_MID;
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9 * s, 0, Math.PI * 2);
  ctx.stroke();

  // 16 whisper-fine ink spokes rotating with wheelAngle
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(42, 33, 25, 0.56)';
  ctx.lineWidth = 0.95 * s;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.16;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 6.5 * s, Math.sin(a + tang) * 6.5 * s);
    ctx.lineTo(Math.cos(a) * (r - 9 * s), Math.sin(a) * (r - 9 * s));
    ctx.stroke();
  }
  // Tiny subtle ochre ink valve dot
  ctx.strokeStyle = '#9c6e3b';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(r - 9 * s, 0);
  ctx.lineTo(r - 16 * s, 0);
  ctx.stroke();
  ctx.restore();

  // Hub flange
  ctx.fillStyle = SILK_BODY;
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.7 * s;
  ctx.beginPath();
  ctx.arc(0, 0, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK_DEEP;
  ctx.beginPath();
  ctx.arc(0, 0, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTangLeg(ctx, leg, isFar, s, seed) {
  const col = isFar ? INK_SOFT : INK_DEEP;
  ctx.save();
  // Upper feathered thigh tuck
  ctx.fillStyle = isFar ? SILK_SHADE : SILK_BODY;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * s, leg.hip.y - 2 * s);
  ctx.quadraticCurveTo(leg.hip.x - 2 * s, leg.hip.y + 18 * s, lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34));
  ctx.quadraticCurveTo(leg.hip.x + 12 * s, leg.hip.y + 12 * s, leg.hip.x + 8 * s, leg.hip.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.45 * s;
  ctx.stroke();

  // Tibiotarsus & tarsometatarsus in pure double-edge baimiao
  ctx.lineCap = 'round';
  ctx.strokeStyle = col;
  ctx.lineWidth = 7.4 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 7 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2 * s);
  ctx.stroke();

  ctx.strokeStyle = isFar ? '#dfcfb2' : '#efe3c9';
  ctx.lineWidth = 4.4 * s;
  ctx.stroke();

  // Delicate knobby ankle dot
  ctx.fillStyle = isFar ? '#dfcfb2' : '#efe3c9';
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Webbed pelican foot gripping pedal
  ctx.fillStyle = isFar ? '#dfcfb2' : '#ead9be';
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x - 1 * s, leg.foot.y - 7 * s, leg.foot.x + 12 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x + 2 * s, leg.foot.y + 5 * s, leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  void seed;
}

function drawTangPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = isFar ? INK_SOFT : INK_DEEP;
  ctx.lineWidth = 4.0 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();
  ctx.strokeStyle = SILK_BODY;
  ctx.lineWidth = 1.4 * s;
  ctx.stroke();

  ctx.fillStyle = isFar ? '#6e5c48' : INK_MID;
  ctx.fillRect(pedal.x - 10 * s, pedal.y - 2.2 * s, 20 * s, 5.2 * s);
  ctx.restore();
}

function drawTangPelicanBike(ctx, pose, env) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;
  const local = env.local ?? 3.0;
  const beatPhase = env.beatPhase ?? 0;

  // Wind surge on bar 2 (天衣飞扬 gag peak!)
  const bar2 = smoothstep(1.6, 2.5, local) * (1 - smoothstep(3.8, 4.7, local));
  const gust = 0.25 + bar2 * 0.72 + Math.sin(beatPhase * Math.PI * 2) * 0.1;
  const wavePhase = pose.wheelAngle * 1.45;

  ctx.save();

  // 1. Subtle ethereal Tang celestial halo ring fading in softly on bar 2 (deadpan divinity gag!)
  if (bar2 > 0.02) {
    ctx.save();
    ctx.translate(p.head.x - 4 * s, p.head.y + 4 * s);
    ctx.globalAlpha = bar2 * 0.34;
    ctx.strokeStyle = '#6c5a44';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 44 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.0 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 38 * s, 0, Math.PI * 2);
    ctx.stroke();
    // Subtle luminous pale-gold nimbus wash
    const hg = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, 48 * s);
    hg.addColorStop(0, 'rgba(246, 234, 198, 0.55)');
    hg.addColorStop(1, 'rgba(246, 234, 198, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, 48 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Back celestial ribbons (from far wing & far handlebar)
  drawCelestialRibbon(
    ctx, p.wingLeft.elbow.x, p.wingLeft.elbow.y,
    330 * s, 20 * s, wavePhase + 0.9, gust, 'rgba(220, 224, 218, 0.72)', 491, -46 * s
  );
  drawCelestialRibbon(
    ctx, b.handlebarFar.x, b.handlebarFar.y,
    210 * s, 10 * s, wavePhase * 1.2 + 2.2, gust, 'rgba(232, 216, 186, 0.65)', 492, -16 * s
  );

  // 3. Swirling Tang ink-cloud dust puffs off both tires
  drawTangCloudDust(ctx, pose.rearContact, pose.wheelAngle, s, 401);
  drawTangCloudDust(ctx, pose.frontContact, pose.wheelAngle + 1.4, s, 402);

  // 4. Far pedal & leg
  drawTangPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawTangLeg(ctx, p.legLeft, true, s, 403);

  // 5. Far wing
  ctx.save();
  ctx.fillStyle = SILK_SHADE;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  gossamerStroke(ctx, [
    p.wingLeft.shoulder,
    { x: p.wingLeft.elbow.x + 6 * s, y: p.wingLeft.elbow.y - 3 * s },
    p.wingLeft.hand,
  ], 1.5 * s, { color: INK_SOFT, seed: 493 });
  ctx.restore();

  // 6. Wheels (16 fine ink spokes)
  drawTangWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, s);
  drawTangWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, s);

  // 7. Chain & chainring
  ctx.save();
  ctx.strokeStyle = INK_MID;
  ctx.lineWidth = 1.6 * s;
  ctx.setLineDash([4 * s, 2.5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = SILK_BODY;
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.7 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.1 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.6 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 8. Diamond bike frame in crisp double-edged calligraphic baimiao
  const drawFrameTube = (a, c, w, seed) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK_DEEP;
    ctx.lineWidth = (w + 1.8) * s;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.strokeStyle = SILK_BODY;
    ctx.lineWidth = (w - 0.8) * s;
    ctx.stroke();
    ctx.restore();
    void seed;
  };
  drawFrameTube(b.rearHub, b.bb, 3.6, 1);
  drawFrameTube(b.rearHub, b.seatCluster, 3.4, 2);
  drawFrameTube(b.bb, b.seatCluster, 4.4, 3);
  drawFrameTube(b.seatCluster, b.headTop, 4.0, 4);
  drawFrameTube(b.bb, b.headBottom, 4.6, 5);
  drawFrameTube(b.headTop, b.headBottom, 5.0, 6);
  drawFrameTube(b.headBottom, b.frontHub, 3.8, 7);

  // Seatpost & stem & swept handlebar
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.stroke();

  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();
  ctx.strokeStyle = SILK_BODY;
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  // Bell dome
  ctx.fillStyle = '#ead8b6';
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 4.6 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Saddle
  ctx.fillStyle = '#6c563f';
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();
  ctx.restore();

  // 9. Tail feathers (pure gossamer linework anchored dynamically to tailBase & tailFeathers)
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    const baseYOff = (i - 1.5) * 4.5 * s;
    ctx.save();
    ctx.fillStyle = i < 2 ? SILK_BODY : SILK_SHADE;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + baseYOff);
    ctx.quadraticCurveTo(
      lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4 * s,
      tip.x, tip.y
    );
    ctx.quadraticCurveTo(
      lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5 * s,
      p.tailBase.x + 8 * s, p.tailBase.y + baseYOff + 6 * s
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    gossamerStroke(ctx, [
      { x: p.tailBase.x + 12 * s, y: p.tailBase.y + baseYOff },
      { x: lerp(p.tailBase.x, tip.x, 0.5), y: lerp(p.tailBase.y, tip.y, 0.5) - 3.5 * s },
      tip,
    ], 1.45 * s, { color: INK_DEEP, seed: 470 + i });
    gossamerStroke(ctx, [
      tip,
      { x: lerp(p.tailBase.x, tip.x, 0.45), y: lerp(p.tailBase.y, tip.y, 0.45) + 6 * s },
      { x: p.tailBase.x + 8 * s, y: p.tailBase.y + baseYOff + 6 * s },
    ], 1.15 * s, { color: INK_MID, seed: 475 + i });
  }

  // 10. Pelican body silhouette fill + expressive orchid-leaf contours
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
  ctx.fillStyle = SILK_BODY;
  ctx.fill();
  ctx.restore();

  // Orchid-leaf brush stroke along back & graceful S-neck
  orchidStroke(ctx, [
    { x: p.tailBase.x + 2 * s, y: p.tailBase.y + 4 * s },
    { x: p.back.x - 8 * s, y: p.back.y - 4 * s },
    { x: p.shoulder.x - 6 * s, y: p.shoulder.y - 6 * s },
    { x: p.neckBase.x - 6 * s, y: p.neckBase.y - 5 * s },
    { x: p.neckMid.x - 14 * s, y: p.neckMid.y + 4 * s },
    { x: p.head.x - 13 * s, y: p.head.y - 2 * s },
    p.crestTips[0],
  ], 3.8 * s, { color: INK_DEEP, seed: 495 });

  // Flowing orchid-leaf stroke along throat, proud breast & belly
  orchidStroke(ctx, [
    p.beakBaseBottom,
    { x: p.neckMid.x + 10 * s, y: p.neckMid.y + 4 * s },
    { x: p.breast.x + 13 * s, y: p.breast.y - 2 * s },
    { x: p.belly.x + 10 * s, y: p.belly.y + 16 * s },
    { x: p.pelvis.x - 8 * s, y: p.pelvis.y + 16 * s },
    { x: p.tailBase.x + 4 * s, y: p.tailBase.y + 14 * s },
  ], 3.6 * s, { color: INK_DEEP, seed: 496 });

  // Crown contour & subtle wispy crest curls
  gossamerStroke(ctx, [
    p.crestTips[0],
    { x: p.crown.x + 2 * s, y: p.crown.y + 2 * s },
    { x: p.head.x + 7 * s, y: p.head.y - 10 * s },
    p.beakBaseTop,
  ], 1.9 * s, { color: INK_DEEP, seed: 497 });
  gossamerStroke(ctx, [
    p.crown,
    p.crestTips[1],
  ], 1.35 * s, { color: INK_MID, seed: 498 });

  // 11. Supple gular pouch & long hooked bill (tiny pale ochre/rose blush only!)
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
  ctx.fillStyle = 'rgba(218, 178, 152, 0.28)';
  ctx.fill();
  ctx.restore();

  orchidStroke(ctx, [
    p.pouchBack,
    { x: lerp(p.pouchBack.x, p.pouchMid.x, 0.45), y: p.pouchMid.y + 2 * s },
    { x: lerp(p.pouchMid.x, p.pouchFront.x, 0.52), y: p.pouchMid.y - 2 * s },
    p.pouchFront,
  ], 2.4 * s, { color: INK_DEEP, seed: 499 });

  // Gossamer pouch fold ripples
  gossamerStroke(ctx, [
    { x: p.beakBaseBottom.x + 14 * s, y: p.beakBaseBottom.y + 2 * s },
    { x: p.pouchMid.x - 6 * s, y: p.pouchMid.y - 8 * s },
    { x: p.pouchMid.x + 8 * s, y: p.pouchMid.y - 12 * s },
  ], 1.0 * s, { color: INK_SOFT, alpha: 0.48, seed: 500 });

  // Upper beak mandible with tiny whisper ochre wash
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(202, 162, 108, 0.28)';
  ctx.fill();
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  gossamerStroke(ctx, [
    { x: p.beakBaseTop.x + 4 * s, y: p.beakBaseTop.y + 3.5 * s },
    { x: p.beakTip.x - 8 * s, y: p.beakTip.y + 1.2 * s },
  ], 1.0 * s, { color: INK_SOFT, alpha: 0.52, seed: 501 });
  ctx.restore();

  // 12. Serene calm Tang baimiao eye
  ctx.save();
  ctx.strokeStyle = INK_DEEP;
  ctx.lineWidth = 1.45 * s;
  // Soft almond lid curve
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 5.2 * s, p.eye.y + 0.5 * s);
  ctx.quadraticCurveTo(p.eye.x, p.eye.y - 4.2 * s, p.eye.x + 5.6 * s, p.eye.y + 0.5 * s);
  ctx.stroke();
  ctx.fillStyle = INK_DEEP;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y + 0.2 * s, 2.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 13. Near wing in crisp orchid-leaf & gossamer feather layering
  const w = p.wingRight;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = SILK_BODY;
  ctx.fill();
  ctx.restore();

  // Subtle dark ink whisper at primary wingtip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22 * s, w.shoulder.y + 16 * s);
  ctx.quadraticCurveTo(w.elbow.x - 12 * s, w.elbow.y + 6 * s, w.elbow.x - 2 * s, w.elbow.y + 4 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(46, 38, 32, 0.28)';
  ctx.fill();
  ctx.restore();

  orchidStroke(ctx, [
    { x: w.shoulder.x - 18 * s, y: w.shoulder.y + 10 * s },
    { x: w.shoulder.x + 2 * s, y: w.shoulder.y - 5 * s },
    { x: w.elbow.x + 8 * s, y: w.elbow.y - 6 * s },
    { x: w.wrist.x + 3 * s, y: w.wrist.y - 1 * s },
    w.hand,
  ], 2.8 * s, { color: INK_DEEP, seed: 502 });

  gossamerStroke(ctx, [
    w.hand,
    { x: w.elbow.x - 8 * s, y: w.elbow.y + 13 * s },
    { x: w.shoulder.x - 28 * s, y: w.shoulder.y + 24 * s },
  ], 1.5 * s, { color: INK_DEEP, seed: 503 });

  gossamerStroke(ctx, [
    { x: w.shoulder.x - 10 * s, y: w.shoulder.y + 8 * s },
    { x: w.elbow.x - 4 * s, y: w.elbow.y - 1 * s },
    { x: w.wrist.x - 4 * s, y: w.wrist.y },
  ], 1.1 * s, { color: INK_MID, alpha: 0.65, seed: 504 });

  // 14. Near leg & pedal
  drawTangLeg(ctx, p.legRight, false, s, 405);
  drawTangPedal(ctx, b.bb, b.pedalRight, false, s);

  // 15. Foreground celestial silk ribbons ("天衣飞扬、满壁风动") billowing dynamically behind!
  drawCelestialRibbon(
    ctx, w.wrist.x - 2 * s, w.wrist.y + 2 * s,
    390 * s, 26 * s, wavePhase, gust, 'rgba(182, 200, 204, 0.56)', 510, -34 * s
  );
  drawCelestialRibbon(
    ctx, b.handlebarTip.x, b.handlebarTip.y,
    255 * s, 12 * s, wavePhase * 1.25 + 1.1, gust, 'rgba(222, 198, 166, 0.52)', 511, 14 * s
  );

  ctx.restore();
}

// Vertical Tang calligraphy colophon + vermilion collector seal in top-right safe zone
function drawTangColophon(ctx, env) {
  ctx.save();
  if (env && Number.isFinite(env.scrollDx)) {
    ctx.translate(-env.scrollDx, 0);
  }
  const x = LOGIC_MAX_X - 78;
  const y = 62;
  const chars = ['吴', '带', '当', '风'];
  ctx.fillStyle = INK_DEEP;
  ctx.font = '600 28px "KaiTi", "FangSong", "SimSun", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.78;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y + i * 36);
  }
  ctx.globalAlpha = 0.92;
  drawStampSeal(ctx, x, y + 4 * 36 + 12, 34, '唐画', {
    style: 'baiwen',
    color: VERMILION,
    paperColor: '#f0e4c8',
    seed: 414,
    fontFamily: '"KaiTi", "FangSong", "SimSun", serif',
  });
  ctx.restore();
}

export default {
  id: 'tang',
  index: 4,
  zh: '唐代白描',
  en: 'Tang Baimiao Ink',
  era: '约750',

  getPoseOpts() {
    return {
      pouchJiggleMul: 1.05,
      tailSwayMul: 1.25,
    };
  },

  render(ctx, env) {
    const local = env.local ?? 3.0;
    const groundY = env.groundY ?? GROUND_Y;
    const pose = env.pose;

    // 1. Aged warm-ivory ripe Xuan / silk substrate (full bleed)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
    bgGrad.addColorStop(0, '#eadbc0');
    bgGrad.addColorStop(0.5, '#e2cfab');
    bgGrad.addColorStop(1, '#d8c399');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(BLEED_MIN, 0, BLEED_W, LOGIC_H);

    const silkTex = createSilkTexture(512, 512, {
      baseColor: '#e2cfa8',
      seed: 406,
    });
    tileTexture(ctx, silkTex, BLEED_MIN, 0, BLEED_W, LOGIC_H, 0.78, 0, 0);

    // Subtle classic handscroll border rule lines (界栏) top & bottom
    ctx.save();
    ctx.strokeStyle = 'rgba(92, 74, 52, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(BLEED_MIN, 22);
    ctx.lineTo(BLEED_MAX, 22);
    ctx.moveTo(BLEED_MIN, 932);
    ctx.lineTo(BLEED_MAX, 932);
    ctx.stroke();
    ctx.restore();

    // 2. Far parallax (0.38x): pale gossamer Tang palace halls, pagodas & auspicious clouds
    drawParallaxLayer(ctx, env, 0.38, (pctx, b) => {
      drawFarParallax(pctx, b, local);
    });

    // 3. Midground (1.0x world-locked): sweeping weeping willows, garden rocks & courtyard attendants
    drawDriftingAirRibbons(ctx, local);

    const willows = [
      { x: -1240, h: 420, lean: 1, s: 410 },
      { x: -460, h: 460, lean: 1, s: 411 },
      { x: 1020, h: 470, lean: -1, s: 412 },
      { x: 1820, h: 440, lean: -1, s: 413 },
    ];
    for (const wl of willows) {
      drawWeepingWillow(ctx, wl.x, groundY + 2, wl.h, wl.lean, wl.s, local);
    }

    const rocks = [
      [-1120, 62, 42, 451], [-340, 74, 48, 452], [180, 44, 28, 453],
      [920, 78, 52, 454], [1690, 64, 44, 455], [2180, 56, 38, 456],
    ];
    for (const [rx, rw, rh, rs] of rocks) {
      drawGardenRock(ctx, rx, groundY + 3, rw, rh, rs);
    }

    const pelicanWorldX = pose ? pose.centerX : 500 - (env.scrollDx ?? 0);
    const attendants = [-760, 1220, 2060];
    for (const ax of attendants) {
      const look = 1 - smoothstep(140, 420, Math.abs(ax - pelicanWorldX));
      drawTangAttendant(ctx, ax, groundY, 0.94, local, look * (local >= 1.2 && local <= 4.8 ? 1 : 0.4));
    }

    // 4. Flowing silk-line embankment ground
    drawTangGround(ctx, groundY);

    // 5. Hero pure ink monochrome baimiao pelican & bike with billowing celestial ribbons
    if (pose) {
      drawTangPelicanBike(ctx, pose, env);
    }

    // 6. Title card (top-left) + vertical Tang calligraphy colophon & seal (top-right)
    drawTitleCard(ctx, {
      env,
      index: 4,
      zh: '唐代白描',
      en: 'Tang Baimiao Ink',
      era: '约750',
      style: 'ink',
      position: 'top-left',
      marginX: 44,
      marginY: 42,
      bg: 'rgba(245, 234, 208, 0.84)',
      border: '#5e4b38',
      accent: VERMILION,
      titleColor: '#1f1914',
      subColor: '#4e3f30',
      eraColor: VERMILION,
      fontZh: '"KaiTi", "FangSong", "SimSun", Georgia, serif',
      fontEn: 'Georgia, "Times New Roman", serif',
    });

    drawTangColophon(ctx, env);
  },
};
