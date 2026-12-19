// Scene 09: 八大山人写意 / Bada Shanren Xieyi (约1690)
// Extreme austere emptiness (>80% raw Xuan paper 留白), fierce condensed xieyi
// brushwork (焦墨 / 浓墨 / 淡墨 / 枯笔飞白). ALL pelican strokes — especially the
// 3 flying-white tail feathers & head-attached "翻白眼" note — track pose dynamically!

import { LOGIC_MIN_X, LOGIC_H, GROUND_Y } from '../beat.js';
import {
  clamp,
  lerp,
  smoothstep,
  createXuanPaperTexture,
  tileTexture,
  taperedBrushStroke,
  flyingWhiteStroke,
  inkWashBlob,
  drawParallaxLayer,
  drawStampSeal,
  drawTitleCard,
} from '../kit/index.js';

const BLEED_MIN = -1500;
const BLEED_MAX = 2500;
const BLEED_W = BLEED_MAX - BLEED_MIN;

const PAPER = '#f2ebd9';
const JIAO = '#12110f'; // 焦墨 scorched black
const NONG = '#262320'; // 浓墨 heavy ink
const KU = '#2c2824';   // 枯笔 dry ink
const DAN = '#6f6a61';  // 淡墨 watery grey ink
const VERMILION = '#b53326';

// Sparse corner strange rock (怪石) in Bada Shanren's precarious top-heavy style
function drawStrangeRock(ctx, x, groundY, scale = 1, seed = 911) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Subtle watery interior wash leaving upper face mostly crisp paper
  inkWashBlob(ctx, -4, -108, 72, 62, {
    color: DAN,
    alpha: 0.13,
    layers: 3,
    seed,
    wetEdge: false,
  });

  // Precarious angular egg/cliff contour in wet-to-dry side-brush strokes
  flyingWhiteStroke(ctx, [
    { x: -34, y: 2 },
    { x: -46, y: -48 },
    { x: -86, y: -112 },
    { x: -52, y: -178 },
    { x: 24, y: -194 },
  ], { width: 13, bristles: 6, dryness: 0.56, color: NONG, alpha: 0.88, seed });

  taperedBrushStroke(ctx, [
    { x: 24, y: -194 },
    { x: 74, y: -146 },
    { x: 64, y: -76 },
    { x: 30, y: 2 },
  ], { width: 10, widthStart: 12, widthMid: 8, widthEnd: 3.2, color: JIAO, alpha: 0.82, seed: seed + 5 });

  // Sharp angular internal rock cleavage stroke
  flyingWhiteStroke(ctx, [
    { x: -38, y: -124 },
    { x: 8, y: -102 },
    { x: 38, y: -56 },
  ], { width: 8, bristles: 5, dryness: 0.62, color: KU, alpha: 0.68, seed: seed + 9 });

  // Crisp scorched-ink moss dots (点苔)
  const dots = [[-52, -172, 6], [-32, -184, 5], [44, -162, 6], [62, -124, 5]];
  ctx.fillStyle = JIAO;
  for (let i = 0; i < dots.length; i++) {
    const [dx, dy, r] = dots[i];
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 1.15, r * 0.72, i * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Sparse gnarled diagonal withered lotus motif (残荷) descending from upper corner
function drawWitheredLotusCorner(ctx, anchorX, anchorY, scale = 1, seed = 921) {
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.scale(scale, scale);

  // One dramatic diagonal broken stem with crisp thorn nodes
  flyingWhiteStroke(ctx, [
    { x: 185, y: -12 },
    { x: 112, y: 118 },
    { x: 24, y: 214 },
    { x: -42, y: 318 },
  ], { width: 9.5, bristles: 6, dryness: 0.48, color: NONG, alpha: 0.86, seed });

  // Secondary slender stem drooping down to a solitary lotus seedpod (莲蓬)
  taperedBrushStroke(ctx, [
    { x: 108, y: 122 },
    { x: 128, y: 230 },
    { x: 102, y: 312 },
  ], { width: 4.5, widthStart: 5.2, widthMid: 4.2, widthEnd: 3.0, color: NONG, alpha: 0.82, seed: seed + 7 });

  // Broad crumpled withered lotus leaf formed from 3 overlapping pale ink washes
  inkWashBlob(ctx, 20, 212, 92, 54, {
    color: '#46433e',
    alpha: 0.32,
    layers: 4,
    seed: seed + 12,
    irregularity: 0.42,
    wetEdge: true,
  });
  inkWashBlob(ctx, 56, 206, 54, 34, {
    color: '#2c2925',
    alpha: 0.24,
    layers: 3,
    seed: seed + 16,
    irregularity: 0.36,
    wetEdge: true,
  });

  // Dry scorched ink leaf-vein flicks radiating from stem center
  for (let i = 0; i < 4; i++) {
    const ang = 0.2 + i * 0.72;
    taperedBrushStroke(ctx, [
      { x: 22, y: 212 },
      { x: 22 + Math.cos(ang) * 44, y: 212 + Math.sin(ang) * 28 },
      { x: 22 + Math.cos(ang) * 82, y: 212 + Math.sin(ang) * 48 },
    ], { width: 2.6, widthStart: 3.0, widthMid: 2.2, widthEnd: 0.7, color: JIAO, alpha: 0.72, seed: seed + 20 + i });
  }

  // Solitary tilted lotus pod (莲蓬)
  ctx.save();
  ctx.translate(102, 316);
  ctx.rotate(0.45);
  ctx.fillStyle = DAN;
  ctx.globalAlpha = 0.68;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-10, -24);
  ctx.lineTo(10, -24);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = JIAO;
  ctx.lineWidth = 2.0;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = JIAO;
  for (let sx = -10; sx <= 10; sx += 10) {
    ctx.beginPath();
    ctx.arc(sx, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle corner Bada collector seal attached faithfully to this painted scroll motif
  drawStampSeal(ctx, 160, 412, 30, '八大', {
    style: 'zhuwen',
    color: VERMILION,
    paperColor: PAPER,
    seed: 929,
    fontFamily: '"KaiTi", "FangSong", "SimSun", serif',
  });

  ctx.restore();
}

// Minimalist broken reed / withered branch snippet for right scroll edge
function drawSparseTwigCluster(ctx, x, y, seed = 941) {
  ctx.save();
  ctx.translate(x, y);
  flyingWhiteStroke(ctx, [
    { x: 110, y: 0 },
    { x: 24, y: 86 },
    { x: -64, y: 122 },
  ], { width: 7.5, bristles: 5, dryness: 0.58, color: NONG, alpha: 0.82, seed });

  taperedBrushStroke(ctx, [
    { x: 30, y: 80 },
    { x: -16, y: 36 },
    { x: -58, y: 24 },
  ], { width: 3.6, color: JIAO, alpha: 0.78, seed: seed + 4 });

  // 4 sparse slashing bamboo-style ink leaves
  const leaves = [
    [-58, 24, -108, 6],
    [-46, 28, -94, 48],
    [-64, 122, -112, 136],
    [-54, 124, -84, 168],
  ];
  for (let i = 0; i < leaves.length; i++) {
    const [x0, y0, x1, y1] = leaves[i];
    taperedBrushStroke(ctx, [
      { x: x0, y: y0 },
      { x: lerp(x0, x1, 0.45), y: lerp(y0, y1, 0.45) - 3 },
      { x: x1, y: y1 },
    ], { width: 7.2, widthStart: 2.2, widthMid: 8.0, widthEnd: 0.8, color: i % 2 === 0 ? JIAO : NONG, alpha: 0.86, seed: seed + 10 + i });
  }
  ctx.restore();
}

// Single dramatic dry-brush flying-white ground horizon stroke (GROUND_Y = 842)
function drawFlyingWhiteGround(ctx, groundY) {
  // Continuous sweeping ground stroke broken into authentic master brush-loads spanning full bleed
  const spans = [
    [BLEED_MIN, -760, 951],
    [-810, 40, 952],
    [-10, 860, 953],
    [810, 1680, 954],
    [1630, BLEED_MAX, 955],
  ];
  for (let i = 0; i < spans.length; i++) {
    const [x0, x1, seed] = spans[i];
    const pts = [];
    const mid = (x0 + x1) * 0.5;
    pts.push({ x: x0, y: groundY + 3 + (i % 2 === 0 ? -1 : 1.5) });
    pts.push({ x: lerp(x0, mid, 0.5), y: groundY + 1.5 });
    pts.push({ x: mid, y: groundY + 4 });
    pts.push({ x: lerp(mid, x1, 0.5), y: groundY + 2 });
    pts.push({ x: x1, y: groundY + 3.5 + (i % 2 === 0 ? 1 : -1) });

    flyingWhiteStroke(ctx, pts, {
      width: 11.5,
      bristles: 8,
      dryness: 0.56,
      color: KU,
      alpha: 0.82,
      seed,
      segsPerSpan: 12,
    });
  }

  // Subtle sparse stone/moss ink dots along ground so scroll motion reads effortlessly
  ctx.save();
  ctx.fillStyle = JIAO;
  for (let x = BLEED_MIN + 80; x < BLEED_MAX; x += 195) {
    ctx.globalAlpha = (Math.abs(x * 17) % 10 < 5) ? 0.65 : 0.42;
    const dy = (x % 3) * 2.2;
    ctx.beginPath();
    ctx.ellipse(x, groundY + 12 + dy, 4.2, 2.1, 0.12, 0, Math.PI * 2);
    ctx.fill();
    if (Math.abs(x) % 2 === 0) {
      ctx.beginPath();
      ctx.arc(x + 26, groundY + 17, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- Hero Fierce Freehand Xieyi Pelican & Bike ----------

function drawXieyiWheel(ctx, hub, r, angle, s, seed) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Expressive broken flying-white brush circle rim (drawn in 2 bold sweeping half-strokes)
  const arcA = [];
  const arcB = [];
  for (let i = 0; i <= 10; i++) {
    const a1 = -0.15 + (i / 10) * (Math.PI + 0.25);
    const a2 = Math.PI - 0.1 + (i / 10) * (Math.PI + 0.22);
    arcA.push({ x: Math.cos(a1) * (r - 3.5 * s), y: Math.sin(a1) * (r - 3.5 * s) });
    arcB.push({ x: Math.cos(a2) * (r - 3.5 * s), y: Math.sin(a2) * (r - 3.5 * s) });
  }
  flyingWhiteStroke(ctx, arcA, {
    width: 7.4 * s, bristles: 6, dryness: 0.44, color: JIAO, alpha: 0.90, seed, segsPerSpan: 5,
  });
  flyingWhiteStroke(ctx, arcB, {
    width: 6.8 * s, bristles: 6, dryness: 0.50, color: NONG, alpha: 0.86, seed: seed + 3, segsPerSpan: 5,
  });

  // 16 whisper-thin flicked bamboo-ink spokes strictly rotating with wheelAngle
  ctx.save();
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.12;
    ctx.strokeStyle = i % 3 === 0 ? NONG : DAN;
    ctx.globalAlpha = i % 4 === 0 ? 0.62 : 0.36;
    ctx.lineWidth = (i % 4 === 0 ? 1.35 : 0.85) * s;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 6.5 * s, Math.sin(a + tang) * 6.5 * s);
    ctx.lineTo(Math.cos(a) * (r - 7.5 * s), Math.sin(a) * (r - 7.5 * s));
    ctx.stroke();
  }
  // Bold valve ink flick cue
  ctx.strokeStyle = JIAO;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(r - 7 * s, 0);
  ctx.lineTo(r - 17 * s, 0);
  ctx.stroke();
  ctx.restore();

  // Heavy scorched hub blot
  ctx.fillStyle = JIAO;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawXieyiLeg(ctx, leg, isFar, s, seed) {
  const col = isFar ? DAN : JIAO;
  const alpha = isFar ? 0.56 : 0.94;
  taperedBrushStroke(ctx, [
    { x: leg.hip.x, y: leg.hip.y + 4 * s },
    { x: lerp(leg.hip.x, leg.ankle.x, 0.5), y: lerp(leg.hip.y, leg.ankle.y, 0.5) },
    leg.ankle,
  ], { width: 6.2 * s, widthStart: 7.5 * s, widthMid: 5.5 * s, widthEnd: 4.0 * s, color: col, alpha, seed });

  taperedBrushStroke(ctx, [
    leg.ankle,
    { x: lerp(leg.ankle.x, leg.foot.x, 0.5), y: lerp(leg.ankle.y, leg.foot.y, 0.5) },
    { x: leg.foot.x, y: leg.foot.y - 1 * s },
  ], { width: 4.8 * s, widthStart: 5.2 * s, widthMid: 4.4 * s, widthEnd: 3.4 * s, color: col, alpha, seed: seed + 3 });

  // Knobby angular ankle ink blot
  ctx.save();
  ctx.fillStyle = col;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 3.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Fierce 3-flick clawed webbed pelican foot gripping pedal
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 9 * s, leg.foot.y + 1 * s);
  ctx.lineTo(leg.foot.x + 12 * s, leg.foot.y + 1 * s);
  ctx.moveTo(leg.foot.x - 2 * s, leg.foot.y - 3 * s);
  ctx.lineTo(leg.foot.x + 8 * s, leg.foot.y - 1 * s);
  ctx.stroke();
  ctx.restore();
}

function drawXieyiPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  ctx.strokeStyle = isFar ? DAN : NONG;
  ctx.globalAlpha = isFar ? 0.62 : 0.92;
  ctx.lineWidth = 3.8 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();

  ctx.fillStyle = isFar ? DAN : JIAO;
  ctx.fillRect(pedal.x - 10 * s, pedal.y - 2.2 * s, 20 * s, 5 * s);
  ctx.restore();
}

// Sparse dry-brush tire flicks behind rear wheel contact
function drawXieyiWheelFlicks(ctx, contact, wheelAngle, s) {
  ctx.save();
  ctx.strokeStyle = KU;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = ((wheelAngle * 0.42 + i * 0.5) % 1 + 1) % 1;
    const x = contact.x - 16 * s - ph * 56 * s;
    const y = contact.y - 4 * s - ph * 10 * s - i * 4 * s;
    ctx.globalAlpha = (1 - ph) * 0.45;
    ctx.lineWidth = (2.4 - ph * 1.4) * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 18 * s, y - 3 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBadaPelicanBike(ctx, pose, env) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;
  const local = env.local ?? 3.0;
  const beatPhase = env.beatPhase ?? 0;

  // Dynamic eye-roll intensity: strong throughout, peaking haughtily across bar 1 & bar 2!
  const rollBoost = smoothstep(0.3, 1.2, local) * (1 - smoothstep(4.6, 5.7, local));
  const beatSnap = Math.sin(beatPhase * Math.PI * 2) * 0.25;

  ctx.save();

  // 1. Minimal dry-brush rear tire dust flicks
  drawXieyiWheelFlicks(ctx, pose.rearContact, pose.wheelAngle, s);

  // 2. Far pedal & far leg
  drawXieyiPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawXieyiLeg(ctx, p.legLeft, true, s, 960);

  // 3. Wheels in expressive broken flying-white strokes
  drawXieyiWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, s, 962);
  drawXieyiWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, s, 966);

  // 4. Minimal chain & chainring
  ctx.save();
  ctx.strokeStyle = DAN;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.6 * s;
  ctx.setLineDash([7 * s, 5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 12 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 12 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = NONG;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 12.6 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 5. Slashed calligraphic bicycle frame tubes
  const frameStroke = (a, c, w, seed) => {
    taperedBrushStroke(ctx, [a, { x: (a.x + c.x) * 0.5, y: (a.y + c.y) * 0.5 }, c], {
      width: w * s,
      widthStart: w * 1.15 * s,
      widthMid: w * 0.92 * s,
      widthEnd: w * 1.08 * s,
      color: NONG,
      alpha: 0.90,
      seed,
      wobble: 0.14,
    });
  };
  frameStroke(b.rearHub, b.bb, 4.4, 970);
  frameStroke(b.rearHub, b.seatCluster, 4.0, 971);
  frameStroke(b.bb, b.seatCluster, 5.2, 972);
  frameStroke(b.seatCluster, b.headTop, 4.8, 973);
  frameStroke(b.bb, b.headBottom, 5.6, 974);
  frameStroke(b.headTop, b.headBottom, 6.0, 975);
  frameStroke(b.headBottom, b.frontHub, 4.6, 976);

  // Heavy pressed-brush (顿笔) ink blot accents at joints
  ctx.fillStyle = JIAO;
  for (const pt of [b.bb, b.seatCluster, b.headTop, b.headBottom]) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seatpost, stem, sweeping handlebar & ink-dot bell
  frameStroke(b.seatCluster, b.seatPostTop, 3.6, 977);
  frameStroke(b.headTop, b.stemTop, 3.8, 978);
  taperedBrushStroke(ctx, [
    b.stemTop,
    { x: b.stemTop.x - 10 * s, y: b.stemTop.y - 5 * s },
    b.handlebarGrip,
    b.handlebarTip,
  ], { width: 5.2 * s, color: JIAO, alpha: 0.92, seed: 979 });

  ctx.fillStyle = JIAO;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 4.0 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Slashed horizontal heavy ink saddle wedge
  taperedBrushStroke(ctx, [
    b.saddleRear,
    { x: b.saddleMid.x, y: b.saddleMid.y - 1 * s },
    b.saddleFront,
  ], { width: 8.6 * s, widthStart: 10.5 * s, widthMid: 8.2 * s, widthEnd: 4.0 * s, color: JIAO, alpha: 0.95, seed: 980 });

  // 6. THREE FIERCE FLYING-WHITE TAIL FEATHERS
  // Strictly derived from pose.pelican.tailBase & pose.pelican.tailFeathers[0..2]!
  const tb = p.tailBase;
  for (let i = 0; i < 3; i++) {
    const tip = p.tailFeathers[i] ?? { x: tb.x - 36 * s, y: tb.y + (i - 1) * 10 * s };
    const startPt = { x: tb.x + 8 * s, y: tb.y + (i - 1) * 4.5 * s };
    const midPt = {
      x: lerp(startPt.x, tip.x, 0.52),
      y: lerp(startPt.y, tip.y, 0.52) - (i === 0 ? 5 : 2) * s,
    };
    flyingWhiteStroke(ctx, [startPt, midPt, tip], {
      width: (11.5 - i * 1.1) * s,
      bristles: 6,
      dryness: 0.56 + i * 0.05,
      color: i === 0 ? JIAO : NONG,
      alpha: 0.92,
      seed: 984 + i * 7,
      segsPerSpan: 7,
    });
    // Crisp scorched spine flick following exact feather vector
    taperedBrushStroke(ctx, [startPt, midPt, tip], {
      width: 2.2 * s,
      widthStart: 3.4 * s,
      widthMid: 1.8 * s,
      widthEnd: 0.5 * s,
      color: JIAO,
      alpha: 0.72,
      seed: 990 + i,
    });
  }

  // 7. Pelican plump body: watery pale wash pools + fierce broken back/neck contours
  // Interior stays radiant untouched Xuan paper (以白当黑!)
  inkWashBlob(ctx, p.back.x + 8 * s, p.back.y + 18 * s, 30 * s, 22 * s, {
    color: '#5a554e', alpha: 0.14, layers: 3, seed: 995, wetEdge: false,
  });
  inkWashBlob(ctx, p.belly.x - 6 * s, p.belly.y + 6 * s, 26 * s, 16 * s, {
    color: '#736d64', alpha: 0.10, layers: 2, seed: 996, wetEdge: false,
  });

  // Back & proud S-curved neck masterstroke (焦墨 + 飞白 transition)
  flyingWhiteStroke(ctx, [
    { x: tb.x + 2 * s, y: tb.y + 4 * s },
    { x: p.back.x - 6 * s, y: p.back.y - 4 * s },
    { x: p.shoulder.x - 6 * s, y: p.shoulder.y - 6 * s },
    { x: p.neckBase.x - 6 * s, y: p.neckBase.y - 4 * s },
  ], { width: 11.5 * s, bristles: 6, dryness: 0.44, color: JIAO, alpha: 0.92, seed: 1001 });

  taperedBrushStroke(ctx, [
    { x: p.neckBase.x - 6 * s, y: p.neckBase.y - 4 * s },
    { x: p.neckMid.x - 16 * s, y: p.neckMid.y + 6 * s },
    { x: p.head.x - 14 * s, y: p.head.y - 2 * s },
    { x: p.crown.x - 2 * s, y: p.crown.y + 1 * s },
    { x: p.head.x + 8 * s, y: p.head.y - 10 * s },
    p.beakBaseTop,
  ], { width: 6.2 * s, widthStart: 7.4 * s, widthMid: 5.2 * s, widthEnd: 3.4 * s, color: JIAO, alpha: 0.95, seed: 1002 });

  // Expressive loose throat & chest brush line (leaving breathing paper gaps!)
  taperedBrushStroke(ctx, [
    { x: p.neckMid.x + 12 * s, y: p.neckMid.y + 6 * s },
    { x: p.breast.x + 14 * s, y: p.breast.y - 2 * s },
    { x: p.belly.x + 10 * s, y: p.belly.y + 16 * s },
    { x: p.pelvis.x - 8 * s, y: p.pelvis.y + 15 * s },
  ], { width: 4.8 * s, widthStart: 2.0 * s, widthMid: 5.6 * s, widthEnd: 1.6 * s, color: NONG, alpha: 0.84, seed: 1003 });

  // Snappy angular crest flicks (strictly from crown / crestTips)
  for (let c = 0; c < Math.min(2, p.crestTips.length); c++) {
    taperedBrushStroke(ctx, [
      p.crown,
      p.crestTips[c],
    ], { width: 3.8 * s, widthStart: 4.5 * s, widthEnd: 0.7 * s, color: JIAO, alpha: 0.90, seed: 1006 + c });
  }

  // 8. Audacious beak & loose watery gular pouch
  inkWashBlob(ctx, p.pouchMid.x - 2 * s, p.pouchMid.y - 10 * s, 26 * s, 14 * s, {
    color: '#6e685f', alpha: 0.14, layers: 2, seed: 1010, wetEdge: false,
  });

  // Loose dry-brush sweeping pouch arc
  flyingWhiteStroke(ctx, [
    p.pouchBack,
    { x: lerp(p.pouchBack.x, p.pouchMid.x, 0.45), y: p.pouchMid.y + 3 * s },
    { x: lerp(p.pouchMid.x, p.pouchFront.x, 0.52), y: p.pouchMid.y - 2 * s },
    p.pouchFront,
  ], { width: 5.6 * s, bristles: 5, dryness: 0.48, color: NONG, alpha: 0.86, seed: 1011 });

  // Slashing razor-sharp upper mandible in heavy scorched ink (焦墨)
  taperedBrushStroke(ctx, [
    p.beakBaseTop,
    p.beakMidTop,
    p.beakTip,
    p.beakNail,
  ], { width: 6.4 * s, widthStart: 8.6 * s, widthMid: 5.4 * s, widthEnd: 2.2 * s, color: JIAO, alpha: 0.96, seed: 1012 });

  taperedBrushStroke(ctx, [
    p.beakBaseBottom,
    { x: lerp(p.beakBaseBottom.x, p.beakTip.x, 0.55), y: lerp(p.beakBaseBottom.y, p.beakTip.y, 0.55) },
    { x: p.beakTip.x - 4 * s, y: p.beakTip.y + 2 * s },
  ], { width: 2.6 * s, color: NONG, alpha: 0.88, seed: 1013 });

  // 9. ICONIC BADA SHANREN DISDAINFUL WHITE EYE (孤傲白眼)
  // Dynamically locked strictly to pose.pelican.eye!
  ctx.save();
  ctx.translate(p.eye.x, p.eye.y);
  // Bright untouched Xuan sclera framed in tilted angular squarish contour
  ctx.fillStyle = '#fbf6e9';
  ctx.strokeStyle = JIAO;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(-7.8 * s, 0.2 * s);
  ctx.lineTo(-4.6 * s, -4.6 * s);
  ctx.lineTo(7.2 * s, -3.6 * s);
  ctx.lineTo(6.2 * s, 4.4 * s);
  ctx.lineTo(-5.8 * s, 4.2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy scornful upper eyelid slash
  ctx.strokeStyle = JIAO;
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8.8 * s, -0.4 * s);
  ctx.lineTo(-4.6 * s, -5.0 * s);
  ctx.lineTo(8.4 * s, -3.8 * s);
  ctx.stroke();

  // Tiny stark pupil rolled dramatically up to the top rim ("白眼看世界"!)
  const pupilShiftY = -2.2 * s - rollBoost * 1.15 * s;
  const pupilShiftX = 0.6 * s - rollBoost * 0.4 * s;
  ctx.fillStyle = JIAO;
  ctx.beginPath();
  ctx.arc(pupilShiftX, pupilShiftY, 2.0 * s, 0, Math.PI * 2);
  ctx.fill();

  // Sharp haughty arched eyebrow slash above eye
  ctx.lineWidth = 2.1 * s;
  ctx.beginPath();
  ctx.moveTo(-7.2 * s, -10.5 * s - rollBoost * 2.2 * s - beatSnap * 1.2 * s);
  ctx.quadraticCurveTo(0, -13.5 * s - rollBoost * 2.4 * s, 7.6 * s, -9.2 * s - rollBoost * 1.0 * s);
  ctx.stroke();
  ctx.restore();

  // 10. Near wing: fierce crouched angular xieyi brushwork
  const w = p.wingRight;
  inkWashBlob(ctx, lerp(w.shoulder.x, w.elbow.x, 0.5) - 6 * s, w.elbow.y - 2 * s, 26 * s, 16 * s, {
    color: '#34302b', alpha: 0.18, layers: 2, seed: 1020, wetEdge: false,
  });

  taperedBrushStroke(ctx, [
    { x: w.shoulder.x - 16 * s, y: w.shoulder.y + 8 * s },
    { x: w.shoulder.x + 2 * s, y: w.shoulder.y - 5 * s },
    { x: w.elbow.x + 8 * s, y: w.elbow.y - 6 * s },
    w.hand,
  ], { width: 5.8 * s, color: NONG, alpha: 0.90, seed: 1021 });

  // Bold slashing primary flight-feather flicks in scorched black ink
  for (let f = 0; f < 3; f++) {
    const start = {
      x: lerp(w.elbow.x, w.shoulder.x, 0.25 + f * 0.28),
      y: lerp(w.elbow.y, w.shoulder.y, 0.15 + f * 0.12) + (6 + f * 2) * s,
    };
    const end = {
      x: start.x - (24 + f * 6) * s,
      y: start.y + (12 + f * 2) * s,
    };
    taperedBrushStroke(ctx, [
      start,
      { x: lerp(start.x, end.x, 0.5), y: lerp(start.y, end.y, 0.5) - 2 * s },
      end,
    ], { width: 6.2 * s, widthStart: 7.4 * s, widthMid: 4.8 * s, widthEnd: 1.0 * s, color: JIAO, alpha: 0.94, seed: 1025 + f });
  }

  // 11. Near avian leg & pedal
  drawXieyiLeg(ctx, p.legRight, false, s, 965);
  drawXieyiPedal(ctx, b.bb, b.pedalRight, false, s);

  // 12. Head-attached vertical inscription ("翻白眼") dynamically tracking pose.pelican.head!
  // NEVER orphaned in background coordinates!
  const noteAlpha = 0.26 + rollBoost * 0.54;
  const noteX = p.head.x - 16 * s;
  const noteY = p.head.y - 122 * s;
  ctx.save();
  ctx.globalAlpha = noteAlpha;
  ctx.fillStyle = NONG;
  ctx.font = `600 ${Math.round(22 * s)}px "KaiTi", "FangSong", "SimSun", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const colChars = ['白', '眼', '看'];
  for (let i = 0; i < colChars.length; i++) {
    ctx.fillText(colChars[i], noteX, noteY + i * 25 * s);
  }
  // Tiny subtle vertical hairline pointer drifting gently down toward head crown
  ctx.strokeStyle = DAN;
  ctx.globalAlpha = noteAlpha * 0.48;
  ctx.lineWidth = 1.0 * s;
  ctx.beginPath();
  ctx.moveTo(noteX + 6 * s, noteY + 72 * s);
  ctx.quadraticCurveTo(noteX + 10 * s, p.head.y - 32 * s, p.crown.x - 2 * s, p.crown.y - 10 * s);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export default {
  id: 'bada',
  index: 9,
  zh: '八大山人写意',
  en: 'Bada Shanren Xieyi',
  era: '约1690',

  getPoseOpts(t, local) {
    const enter = smoothstep(0.4, 1.3, local);
    const exit = 1 - smoothstep(4.8, 5.7, local);
    const peak = Math.sin(clamp((local - 1.5) / 3.0, 0, 1) * Math.PI);
    const turn = -0.26 * (enter * exit) - 0.10 * peak;
    void t;
    return {
      headTurn: turn,
      pouchJiggleMul: 0.85,
      tailSwayMul: 1.15,
    };
  },

  render(ctx, env) {
    const groundY = env.groundY ?? GROUND_Y;
    const pose = env.pose;

    // 1. Raw absorbent Xuan paper (ShengXuan) — >80% untouched extreme austere emptiness!
    ctx.fillStyle = PAPER;
    ctx.fillRect(BLEED_MIN, 0, BLEED_W, LOGIC_H);

    const rawXuan = createXuanPaperTexture(512, 512, {
      raw: true,
      baseColor: PAPER,
      seed: 909,
    });
    tileTexture(ctx, rawXuan, BLEED_MIN, 0, BLEED_W, LOGIC_H, 0.88, 0, 0);

    // 2. Far parallax (0.40x): ultra-faint raw paper bloom whispers only (pure emptiness preserved!)
    drawParallaxLayer(ctx, env, 0.40, (pctx) => {
      inkWashBlob(pctx, -420, 290, 280, 140, { color: '#9c9282', alpha: 0.025, layers: 2, seed: 901, wetEdge: false });
      inkWashBlob(pctx, 880, 620, 320, 150, { color: '#9c9282', alpha: 0.022, layers: 2, seed: 902, wetEdge: false });
    });

    // 3. Sparse masterstroke corner motifs (wide empty gaps keep >80% untouched 留白!)
    drawStrangeRock(ctx, -640, groundY + 4, 1.0, 911);
    drawWitheredLotusCorner(ctx, 1140, 16, 1.0, 921);
    drawSparseTwigCluster(ctx, 1890, 180, 941);
    drawStrangeRock(ctx, -1240, groundY + 4, 0.72, 915);

    // 4. Single sweeping dramatic dry-brush flying-white ground horizon stroke
    drawFlyingWhiteGround(ctx, groundY);

    // 5. Ultra-condensed fierce freehand xieyi pelican & bicycle
    // (3 flying-white tail feathers & "白眼看" note dynamically track pose!)
    if (pose) {
      drawBadaPelicanBike(ctx, pose, env);
    }

    // 6. Minimalist elegant title card + collector stamp preserving >80% negative space
    drawTitleCard(ctx, {
      env,
      index: 9,
      zh: '八大山人写意',
      en: 'Bada Shanren Xieyi',
      era: '约1690',
      style: 'minimal',
      position: 'top-left',
      marginX: 44,
      marginY: 42,
      bg: 'rgba(242, 235, 217, 0.72)',
      border: 'rgba(40, 36, 32, 0.25)',
      accent: VERMILION,
      titleColor: '#1a1816',
      subColor: '#524b42',
      eraColor: VERMILION,
      fontZh: '"KaiTi", "FangSong", "SimSun", Georgia, serif',
      fontEn: 'Georgia, "Times New Roman", serif',
    });

    ctx.save();
    if (env && Number.isFinite(env.scrollDx)) {
      ctx.translate(-env.scrollDx, 0);
    }
    drawStampSeal(ctx, LOGIC_MIN_X + 64, 182, 32, '写意', {
      style: 'baiwen',
      color: VERMILION,
      paperColor: PAPER,
      seed: 931,
      fontFamily: '"KaiTi", "FangSong", "SimSun", serif',
    });
    ctx.restore();
  },
};
