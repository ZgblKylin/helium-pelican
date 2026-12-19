import {
  GROUND_Y,
  CENTER_X,
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  LOGIC_H,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import { computePose } from '../rig.js';

const FONT_SERIF =
  '"FangSong", "STFangsong", "SimSun", "Songti SC", "Noto Serif CJK SC", Georgia, "Times New Roman", serif';
const FONT_TITLE =
  '"SimSun", "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
const FONT_SANS =
  '"Microsoft YaHei", "PingFang SC", "Segoe UI", system-ui, sans-serif';

// Deterministic local PRNG so textures remain 100% pure across arbitrary seeks.
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutCubic(x) {
  const t = clamp(x, 0, 1);
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

let cachedPaperTile = null;
function getArchivalPaperTile() {
  if (cachedPaperTile) return cachedPaperTile;
  const size = 384;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const rng = createRng(18420917);

  // Base aged rag paper wash
  g.fillStyle = '#efe5cf';
  g.fillRect(0, 0, size, size);

  // Subtle mottled warm/cool watercolor blooms
  for (let i = 0; i < 42; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 28 + rng() * 96;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const warm = rng() > 0.4;
    grad.addColorStop(
      0,
      warm ? 'rgba(186, 152, 102, 0.055)' : 'rgba(128, 108, 82, 0.04)'
    );
    grad.addColorStop(1, 'rgba(239, 229, 207, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }

  // Fine cotton rag fibers
  g.lineCap = 'round';
  for (let i = 0; i < 620; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 4 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    g.strokeStyle =
      rng() > 0.55
        ? `rgba(118, 92, 62, ${(0.03 + rng() * 0.055).toFixed(3)})`
        : `rgba(255, 250, 238, ${(0.08 + rng() * 0.1).toFixed(3)})`;
    g.lineWidth = 0.5 + rng() * 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }

  // Archival foxing speckles
  for (let i = 0; i < 160; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.6 + rng() * 1.9;
    g.fillStyle = `rgba(130, 88, 48, ${(0.04 + rng() * 0.08).toFixed(3)})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Subtle laid-paper horizontal wire lines
  g.strokeStyle = 'rgba(140, 114, 78, 0.045)';
  g.lineWidth = 0.8;
  for (let y = 0; y < size; y += 6) {
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(size, y + 0.5);
    g.stroke();
  }
  for (let x = 24; x < size; x += 64) {
    g.strokeStyle = 'rgba(128, 102, 70, 0.05)';
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, size);
    g.stroke();
  }

  cachedPaperTile = c;
  return c;
}

function drawWobblyLine(ctx, x1, y1, x2, y2, seed, amp = 1.2, steps = 10) {
  const rng = createRng(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const envelope = Math.sin(u * Math.PI);
    const jitter = (rng() - 0.5) * 2 * amp * (0.35 + 0.65 * envelope);
    const px = x1 + dx * u + nx * jitter;
    const py = y1 + dy * u + ny * jitter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawWobblyCircle(ctx, cx, cy, r, seed, amp = 1.1, segs = 28) {
  const rng = createRng(seed);
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const rr = r + (rng() - 0.5) * 2 * amp;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawDoublePencilLine(ctx, x1, y1, x2, y2, seed, width = 2.0, color = '#2c241b') {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  drawWobblyLine(ctx, x1, y1, x2, y2, seed, 0.95, 8);
  ctx.globalAlpha *= 0.42;
  ctx.lineWidth = width * 0.55;
  drawWobblyLine(ctx, x1 + 0.7, y1 - 0.6, x2 - 0.6, y2 + 0.8, seed + 97, 1.35, 9);
  ctx.restore();
}

function drawHatching(ctx, x, y, w, h, spacing, seed, color = 'rgba(58,46,34,0.22)', lw = 0.8) {
  const rng = createRng(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let d = -h; d < w + h; d += spacing) {
    const j = (rng() - 0.5) * 1.4;
    ctx.beginPath();
    ctx.moveTo(x + d + j, y + h + 4);
    ctx.lineTo(x + d + h * 0.78 - j, y - 4);
    ctx.stroke();
  }
  ctx.restore();
}

function resolveWheelPoints(pose) {
  const b = pose.bike;
  const pl = pose.pelican;
  return {
    rear: b.rearHub,
    front: b.frontHub,
    bb: b.bb,
    seatCluster: b.seatCluster,
    saddleRear: b.saddleRear,
    saddleMid: b.saddleMid,
    saddleFront: b.saddleFront,
    headTop: b.headTop,
    headBottom: b.headBottom,
    stemTop: b.stemTop,
    handleGrip: b.handlebarGrip,
    handleFar: b.handlebarFar,
    handleTip: b.handlebarTip,
    bell: b.bell,
    pedalL: b.pedalLeft,
    pedalR: b.pedalRight,
    pelvis: pl.pelvis,
    hipNear: pl.hipNear,
    hipFar: pl.hipFar,
    tailBase: pl.tailBase,
    tailFeathers: pl.tailFeathers,
    belly: pl.belly,
    back: pl.back,
    breast: pl.breast,
    shoulder: pl.shoulder,
    neckBase: pl.neckBase,
    neckMid: pl.neckMid,
    head: pl.head,
    crown: pl.crown,
    crestTips: pl.crestTips,
    eye: pl.eye,
    pupil: pl.pupil,
    beakBaseTop: pl.beakBaseTop,
    beakBaseBottom: pl.beakBaseBottom,
    beakMidTop: pl.beakMidTop,
    beakTip: pl.beakTip,
    beakNail: pl.beakNail,
    pouchBack: pl.pouchBack,
    pouchMid: pl.pouchMid,
    pouchFront: pl.pouchFront,
    wingRight: pl.wingRight,
    wingLeft: pl.wingLeft,
    legL: pl.legLeft,
    legR: pl.legRight,
    wheelR: pose.wheelR || WHEEL_R,
    wheelAngle: pose.wheelAngle || 0,
    crankAngle: pose.crankAngle || 0,
  };
}

/**
 * Hand-drawn vintage graphite & sepia study renderer driven directly by shared IK pose.
 */
function drawSketchPelicanBike(ctx, pose, opts = {}) {
  const {
    showConstruction = true,
    inkColor = '#282018',
    paperTone = '#f7f2e5',
    seed = 7701,
    alpha = 1,
    drawShadow = true,
  } = opts;

  const p = resolveWheelPoints(pose);
  const wheelR = p.wheelR;
  const gx = pose.groundY ?? GROUND_Y;

  ctx.save();
  ctx.globalAlpha *= alpha;

  // Ground cast shadow with diagonal pencil hatching
  if (drawShadow) {
    ctx.save();
    ctx.translate(0, gx + 4);
    ctx.beginPath();
    ctx.ellipse((p.rear.x + p.front.x) * 0.5, 0, 128, 9.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(72, 56, 38, 0.14)';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(54, 42, 30, 0.28)';
    ctx.lineWidth = 0.9;
    for (let x = p.rear.x - 90; x < p.front.x + 110; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x - 10, 12);
      ctx.lineTo(x + 12, -12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Optional drafting construction guides (compass arcs, plumb lines, angles)
  if (showConstruction) {
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 74, 52, 0.28)';
    ctx.lineWidth = 0.85;
    ctx.setLineDash([5, 4]);
    // Wheelbase line
    ctx.beginPath();
    ctx.moveTo(p.rear.x - 36, p.rear.y);
    ctx.lineTo(p.front.x + 36, p.front.y);
    ctx.stroke();
    // Vertical wheel center plumbs
    ctx.beginPath();
    ctx.moveTo(p.rear.x, p.rear.y - wheelR - 18);
    ctx.lineTo(p.rear.x, gx + 16);
    ctx.moveTo(p.front.x, p.front.y - wheelR - 18);
    ctx.lineTo(p.front.x, gx + 16);
    // Crank circle
    ctx.stroke();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(p.bb.x, p.bb.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    // Outer tangent line under head & beak
    ctx.strokeStyle = 'rgba(98, 80, 58, 0.22)';
    ctx.beginPath();
    ctx.moveTo(p.beakTip.x + 18, p.beakTip.y);
    ctx.lineTo(p.head.x - 34, p.head.y - 24);
    ctx.stroke();
    ctx.restore();
  }

  // Helper to draw a spoked graphite wheel
  const drawWheel = (center, wSeed) => {
    ctx.save();
    // Subtle paper fill behind tire inner rim
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 4.6;
    drawWobblyCircle(ctx, center.x, center.y, wheelR, wSeed, 0.85, 34);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(60, 48, 36, 0.72)';
    drawWobblyCircle(ctx, center.x, center.y, wheelR - 5.2, wSeed + 3, 0.55, 30);

    // 16 spokes rotating accurately at no-slip wheelAngle
    ctx.lineWidth = 0.95;
    ctx.strokeStyle = 'rgba(46, 36, 26, 0.62)';
    for (let i = 0; i < 16; i++) {
      const a = p.wheelAngle + (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(center.x + Math.cos(a) * 6, center.y + Math.sin(a) * 6);
      ctx.lineTo(center.x + Math.cos(a) * (wheelR - 5.5), center.y + Math.sin(a) * (wheelR - 5.5));
      ctx.stroke();
    }

    // Hub
    ctx.fillStyle = paperTone;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(center.x, center.y, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawWheel(p.rear, seed + 10);
  drawWheel(p.front, seed + 20);

  // Avian reverse-joint leg (hip -> backward intertarsal ankle -> pedal webbed foot)
  const drawLeg = (leg, shade, lw) => {
    ctx.save();
    ctx.strokeStyle = shade;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(leg.hip.x, leg.hip.y);
    ctx.lineTo(leg.ankle.x, leg.ankle.y);
    ctx.lineTo(leg.foot.x, leg.foot.y);
    ctx.stroke();
    // Ankle knob accent
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(leg.ankle.x, leg.ankle.y, lw * 0.62, 0, Math.PI * 2);
    ctx.fill();
    // Webbed foot resting on pedal
    ctx.lineWidth = lw * 0.72;
    ctx.beginPath();
    ctx.moveTo(leg.foot.x - 7, leg.foot.y + 1);
    ctx.lineTo(leg.foot.x + 12, leg.foot.y + 1.5);
    ctx.moveTo(leg.foot.x - 3, leg.foot.y + 1);
    ctx.lineTo(leg.foot.x + 9, leg.foot.y - 3.5);
    ctx.stroke();
    ctx.restore();
  };

  drawLeg(p.legL, 'rgba(78, 56, 38, 0.56)', 4.2);

  // Rear crank arm & pedal
  drawDoublePencilLine(ctx, p.bb.x, p.bb.y, p.pedalL.x, p.pedalL.y, seed + 30, 2.2, 'rgba(60,46,34,0.68)');

  // Bicycle diamond frame (double-line sepia graphite)
  drawDoublePencilLine(ctx, p.rear.x, p.rear.y, p.bb.x, p.bb.y, seed + 41, 3.0, inkColor); // chainstay
  drawDoublePencilLine(ctx, p.rear.x, p.rear.y, p.seatCluster.x, p.seatCluster.y, seed + 42, 2.8, inkColor); // seatstay
  drawDoublePencilLine(ctx, p.bb.x, p.bb.y, p.seatCluster.x, p.seatCluster.y, seed + 43, 3.4, inkColor); // seat tube
  drawDoublePencilLine(ctx, p.seatCluster.x, p.seatCluster.y, p.saddleMid.x, p.saddleMid.y, seed + 43.5, 2.4, inkColor); // seatpost
  drawDoublePencilLine(ctx, p.bb.x, p.bb.y, p.headBottom.x, p.headBottom.y, seed + 44, 3.5, inkColor); // down tube
  drawDoublePencilLine(ctx, p.seatCluster.x, p.seatCluster.y, p.headTop.x, p.headTop.y, seed + 45, 3.2, inkColor); // top tube
  drawDoublePencilLine(ctx, p.headTop.x, p.headTop.y, p.headBottom.x, p.headBottom.y, seed + 45.5, 3.4, inkColor); // head tube
  drawDoublePencilLine(ctx, p.headBottom.x, p.headBottom.y, p.front.x, p.front.y, seed + 46, 3.1, inkColor); // fork

  // Chain & chainring
  ctx.save();
  ctx.strokeStyle = 'rgba(46, 36, 26, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([2.5, 2]);
  ctx.beginPath();
  ctx.moveTo(p.bb.x, p.bb.y - 12);
  ctx.lineTo(p.rear.x, p.rear.y - 5);
  ctx.moveTo(p.bb.x, p.bb.y + 12);
  ctx.lineTo(p.rear.x, p.rear.y + 5);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = paperTone;
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.8;
  drawWobblyCircle(ctx, p.bb.x, p.bb.y, 13.5, seed + 48, 0.5, 20);
  ctx.fillStyle = 'rgba(54,42,30,0.08)';
  ctx.fill();
  ctx.restore();

  // Saddle & handlebar
  ctx.save();
  ctx.fillStyle = '#4e3f2f';
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(p.saddleRear.x, p.saddleRear.y);
  ctx.quadraticCurveTo(p.saddleMid.x, p.saddleMid.y - 6, p.saddleFront.x, p.saddleFront.y);
  ctx.quadraticCurveTo(p.saddleMid.x, p.saddleMid.y + 8, p.saddleRear.x + 2, p.saddleRear.y + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stem & swept handlebar
  drawDoublePencilLine(ctx, p.headTop.x, p.headTop.y, p.stemTop.x, p.stemTop.y, seed + 50, 2.8, inkColor);
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.stemTop.x, p.stemTop.y);
  ctx.quadraticCurveTo(p.stemTop.x - 10, p.stemTop.y - 6, p.handleGrip.x, p.handleGrip.y);
  ctx.lineTo(p.handleTip.x, p.handleTip.y);
  ctx.stroke();
  // Little brass-penciled bell
  ctx.fillStyle = '#d4b478';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(p.bell.x, p.bell.y - 3, 4.4, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pelican body (soft cream paper wash + fine sepia contour + pencil hatching underside)
  const drawBody = () => {
    ctx.save();
    // Dynamic tail feathers driven by pose.pelican.tailFeathers
    for (let i = 0; i < p.tailFeathers.length; i++) {
      const tip = p.tailFeathers[i];
      ctx.fillStyle = i < 2 ? paperTone : '#e6dac2';
      ctx.beginPath();
      ctx.moveTo(p.tailBase.x + 12, p.tailBase.y + (i - 1.5) * 4.5);
      ctx.quadraticCurveTo(
        (p.tailBase.x + tip.x) * 0.5,
        (p.tailBase.y + tip.y) * 0.5 - 4,
        tip.x,
        tip.y
      );
      ctx.quadraticCurveTo(
        (p.tailBase.x + tip.x) * 0.48,
        (p.tailBase.y + tip.y) * 0.48 + 6,
        p.tailBase.x + 8,
        p.tailBase.y + (i - 1.5) * 5 + 5
      );
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Main plump torso + S-curved neck + head driven directly by rig coordinates
    // Use Path2D so drawHatching()'s internal ctx.beginPath() never clobbers the outer contour!
    const bodyPath = new Path2D();
    bodyPath.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
    bodyPath.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
    bodyPath.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
    bodyPath.quadraticCurveTo(p.head.x + 8, p.crown.y - 2, p.beakBaseTop.x, p.beakBaseTop.y);
    bodyPath.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    bodyPath.bezierCurveTo(p.neckMid.x + 12, p.neckMid.y - 4, p.breast.x + 20, p.breast.y - 14, p.breast.x + 12, p.breast.y + 6);
    bodyPath.bezierCurveTo(p.breast.x + 4, p.belly.y + 16, p.pelvis.x + 6, p.belly.y + 18, p.tailBase.x + 2, p.tailBase.y + 4);
    bodyPath.closePath();

    ctx.fillStyle = '#fbf6ea';
    ctx.fill(bodyPath);

    // Subtle shaded underside hatching clipped to body
    ctx.save();
    ctx.clip(bodyPath);
    drawHatching(ctx, p.pelvis.x - 46, p.pelvis.y - 8, 118, 48, 5.2, seed + 61, 'rgba(62, 48, 34, 0.28)', 0.9);
    drawHatching(ctx, p.head.x - 26, p.head.y + 4, 44, 86, 6.0, seed + 62, 'rgba(78, 60, 40, 0.2)', 0.8);
    ctx.restore();

    // Outer charcoal-pencil ink contour (double-pass hand-drawn feel)
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.8;
    ctx.stroke(bodyPath);
    ctx.save();
    ctx.globalAlpha *= 0.32;
    ctx.translate(0.7, -0.5);
    ctx.lineWidth = 1.4;
    ctx.stroke(bodyPath);
    ctx.restore();

    // Near wing reaching forward to handlebar grip with feather hatching
    const wr = p.wingRight;
    const wingPath = new Path2D();
    wingPath.moveTo(wr.shoulder.x - 10, wr.shoulder.y - 4);
    wingPath.quadraticCurveTo(wr.elbow.x + 20, wr.elbow.y - 10, wr.wrist.x + 6, wr.wrist.y - 4);
    wingPath.lineTo(wr.hand.x, wr.hand.y);
    wingPath.quadraticCurveTo(wr.elbow.x - 10, wr.elbow.y + 16, p.tailBase.x + 14, p.tailBase.y + 2);
    wingPath.closePath();

    ctx.fillStyle = '#eae0c8';
    ctx.fill(wingPath);
    ctx.save();
    ctx.clip(wingPath);
    drawHatching(ctx, p.tailBase.x + 8, wr.shoulder.y - 14, 112, 68, 4.6, seed + 66, 'rgba(48,36,24,0.32)', 0.85);
    ctx.strokeStyle = 'rgba(44, 34, 24, 0.62)';
    ctx.lineWidth = 1.15;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(wr.shoulder.x + 2 - i * 8, wr.shoulder.y + 4 + i * 3);
      ctx.quadraticCurveTo(wr.elbow.x, wr.elbow.y + 2 + i * 4, p.tailBase.x + 22, p.tailBase.y + 2 + i * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.2;
    ctx.stroke(wingPath);

    // Crested crown feather tuft driven by pose.pelican.crestTips
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.7;
    for (const tip of p.crestTips) {
      ctx.beginPath();
      ctx.moveTo(p.crown.x - 4, p.crown.y + 5);
      ctx.quadraticCurveTo((p.crown.x + tip.x) * 0.5 - 3, tip.y - 4, tip.x, tip.y);
      ctx.stroke();
    }

    // Long pelican bill & iconic gular pouch with warm ochre wash
    const pouchPath = new Path2D();
    pouchPath.moveTo(p.pouchBack.x, p.pouchBack.y);
    pouchPath.quadraticCurveTo(p.pouchMid.x, p.pouchMid.y + 10, p.pouchFront.x, p.pouchFront.y);
    pouchPath.lineTo(p.beakTip.x - 2, p.beakTip.y);
    pouchPath.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    pouchPath.closePath();

    ctx.fillStyle = 'rgba(214, 152, 80, 0.42)';
    ctx.fill(pouchPath);
    ctx.save();
    ctx.clip(pouchPath);
    drawHatching(ctx, p.pouchBack.x - 4, p.beakBaseTop.y, 110, 74, 5.0, seed + 71, 'rgba(116, 70, 34, 0.3)', 0.8);
    ctx.restore();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.1;
    ctx.stroke(pouchPath);

    // Upper mandible with hooked nail tip
    const beakPath = new Path2D();
    beakPath.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    beakPath.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
    beakPath.lineTo(p.beakNail.x, p.beakNail.y);
    beakPath.quadraticCurveTo(p.beakTip.x - 4, p.beakTip.y + 6, p.beakBaseBottom.x, p.beakBaseBottom.y);
    beakPath.closePath();
    ctx.fillStyle = '#e5be7e';
    ctx.fill(beakPath);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.2;
    ctx.stroke(beakPath);

    // Expressive deadpan eye
    ctx.fillStyle = '#fbf6ea';
    ctx.beginPath();
    ctx.arc(p.eye.x, p.eye.y, 4.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(p.pupil.x, p.pupil.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.eye.x - 5.5, p.eye.y - 6);
    ctx.lineTo(p.eye.x + 5, p.eye.y - 4.5);
    ctx.stroke();

    ctx.restore();
  };

  drawBody();

  // Front leg & near crank arm (drawn clearly above frame)
  drawDoublePencilLine(ctx, p.bb.x, p.bb.y, p.pedalR.x, p.pedalR.y, seed + 80, 2.4, inkColor);
  drawLeg(p.legR, inkColor, 4.8);

  // Pedal caps
  ctx.fillStyle = inkColor;
  ctx.fillRect(p.pedalR.x - 8, p.pedalR.y - 2.5, 16, 5);
  ctx.fillStyle = 'rgba(54,42,30,0.65)';
  ctx.fillRect(p.pedalL.x - 7, p.pedalL.y - 2, 14, 4);

  ctx.restore();
}

function drawCornerStudyPlate(ctx, fadeIn) {
  const x = -296;
  const y = 132;
  const w = 508;
  const h = 550;

  ctx.save();
  ctx.globalAlpha = fadeIn;
  ctx.translate(x + w * 0.5, y + h * 0.5);
  ctx.rotate(-0.018);
  ctx.translate(-(x + w * 0.5), -(y + h * 0.5));

  // Soft plate drop shadow
  ctx.fillStyle = 'rgba(58, 42, 26, 0.19)';
  ctx.fillRect(x + 8, y + 11, w, h);

  // Plate card base
  ctx.fillStyle = '#f8f2e3';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(92, 74, 52, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);

  // Inner engraving double border
  ctx.strokeStyle = 'rgba(116, 94, 68, 0.45)';
  ctx.lineWidth = 1.0;
  ctx.strokeRect(x + 16, y + 16, w - 32, h - 86);
  ctx.strokeRect(x + 21, y + 21, w - 42, h - 96);

  // Subtle architectural grid inside plate
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 22, y + 22, w - 44, h - 98);
  ctx.clip();
  ctx.strokeStyle = 'rgba(148, 124, 92, 0.13)';
  ctx.lineWidth = 0.8;
  for (let gx = x + 46; gx < x + w - 22; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 22);
    ctx.lineTo(gx, y + h - 76);
    ctx.stroke();
  }
  for (let gy = y + 46; gy < y + h - 76; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(x + 22, gy);
    ctx.lineTo(x + w - 22, gy);
    ctx.stroke();
  }

  // Hand-drawn ground baseline inside plate
  const plateGroundY = y + h - 118;
  drawDoublePencilLine(
    ctx,
    x + 48,
    plateGroundY,
    x + w - 48,
    plateGroundY,
    401,
    1.5,
    'rgba(52, 40, 28, 0.68)'
  );

  // Static specimen pose rendered with the real shared rig!
  const specimenPose = computePose(1.38, {
    centerX: x + w * 0.47,
    groundY: plateGroundY,
    bodyScale: 0.94,
    wheelAngleOverride: 0.45,
    crankAngleOverride: 0.72,
  });
  drawSketchPelicanBike(ctx, specimenPose, {
    showConstruction: true,
    inkColor: '#2d231a',
    paperTone: '#f8f2e3',
    seed: 1901,
    alpha: 0.94,
    drawShadow: true,
  });

  // Anatomical callout labels inside plate
  ctx.strokeStyle = 'rgba(138, 60, 40, 0.6)';
  ctx.fillStyle = '#6c3224';
  ctx.lineWidth = 1.0;
  ctx.font = `14px ${FONT_SERIF}`;
  const callout = (ax, ay, bx, by, label) => {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + (bx > ax ? 16 : -16), by);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ax, ay, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = bx > ax ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + (bx > ax ? 20 : -20), by);
  };
  callout(x + 318, y + 195, x + 368, y + 150, '① 喉囊配重');
  callout(x + 224, y + 322, x + 130, y + 292, '② 反关节踝');
  callout(x + 178, y + 382, x + 122, y + 408, '③ 轮辐×16');

  // Plate Roman numeral corner tag
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(88, 68, 48, 0.65)';
  ctx.font = `13px ${FONT_SANS}`;
  ctx.fillText('PLATE I · FOLIO 04', x + 34, y + 42);
  ctx.textAlign = 'right';
  ctx.fillText('SCALE 1 : 12', x + w - 34, y + 42);

  ctx.restore();

  // Caption under plate frame
  ctx.fillStyle = '#2d231a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 22px ${FONT_TITLE}`;
  ctx.fillText('图一　鹈鹕骑行图（摹本）', x + w * 0.5, y + h - 46);
  ctx.fillStyle = '#6c5a44';
  ctx.font = `italic 13px Georgia, serif`;
  ctx.fillText('Fig. 1 — Pelican on Bicycle (Archival Study)', x + w * 0.5, y + h - 22);

  // Archival linen mounting corners / tape strips
  ctx.fillStyle = 'rgba(202, 182, 142, 0.58)';
  ctx.strokeStyle = 'rgba(130, 108, 76, 0.25)';
  ctx.lineWidth = 0.8;
  const tape = (tx, ty, ang) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(ang);
    ctx.fillRect(-34, -10, 68, 20);
    ctx.strokeRect(-34, -10, 68, 20);
    ctx.restore();
  };
  tape(x + 12, y + 8, -0.68);
  tape(x + w - 12, y + 8, 0.68);

  ctx.restore();
}

function drawVermilionSeal(ctx, cx, cy, size, text, alpha) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#a82f27';
  ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
  ctx.strokeStyle = '#efe5cf';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-size * 0.5 + 3, -size * 0.5 + 3, size - 6, size - 6);
  ctx.fillStyle = '#efe5cf';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(size * 0.34)}px ${FONT_TITLE}`;
  ctx.fillText(text.slice(0, 2), 0, -size * 0.19);
  ctx.fillText(text.slice(2, 4), 0, size * 0.2);
  ctx.restore();
}

function drawEditorialFrame(ctx) {
  const mL = LOGIC_MIN_X + 42;
  const mR = LOGIC_MAX_X - 42;
  const mT = 40;
  const mB = LOGIC_H - 42;

  ctx.save();
  ctx.strokeStyle = 'rgba(98, 78, 54, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mL, mT, mR - mL, mB - mT);
  ctx.strokeStyle = 'rgba(116, 94, 68, 0.3)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(mL + 8, mT + 8, mR - mL - 16, mB - mT - 16);

  // Corner L-flourishes
  const arm = 22;
  ctx.strokeStyle = 'rgba(84, 64, 42, 0.65)';
  ctx.lineWidth = 2.0;
  const corners = [
    [mL + 8, mT + 8, 1, 1],
    [mR - 8, mT + 8, -1, 1],
    [mL + 8, mB - 8, 1, -1],
    [mR - 8, mB - 8, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * arm);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * arm, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + sx * 10, cy + sy * 10, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(84, 64, 42, 0.55)';
    ctx.fill();
  }

  // Top monograph running header
  ctx.fillStyle = 'rgba(96, 76, 52, 0.72)';
  ctx.font = `15px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('序　章 · 档案导言', mL + 26, mT + 30);
  ctx.textAlign = 'right';
  ctx.fillText('PELICAN BENCHMARK ARCHIVES  ·  VOL. I', mR - 26, mT + 30);

  ctx.strokeStyle = 'rgba(116, 94, 68, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mL + 24, mT + 48);
  ctx.lineTo(mR - 24, mT + 48);
  ctx.stroke();
  ctx.restore();
}

export default {
  id: 'intro',
  index: 0,
  zh: '序幕 · 档案导言',
  en: 'Prologue',
  era: '公元前 — 当代',

  render(ctx, env) {
    const t = env.t;
    const dx = env.scrollDx || 0;
    const panelRightEdge = LOGIC_MAX_X;
    const tile = getArchivalPaperTile();

    // 1) World-space archival paper background (bleeds well past both sides)
    ctx.save();
    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
      ctx.fillStyle = pattern;
    } else {
      ctx.fillStyle = '#efe5cf';
    }
    ctx.fillRect(-1400, 0, 4200, LOGIC_H);

    // Subtle right-edge warm ochre foreshadow hint as Sahara approaches across frame
    const approachGrad = ctx.createLinearGradient(panelRightEdge - 360, 0, panelRightEdge, 0);
    approachGrad.addColorStop(0, 'rgba(196, 146, 86, 0)');
    approachGrad.addColorStop(1, 'rgba(176, 118, 62, 0.16)');
    ctx.fillStyle = approachGrad;
    ctx.fillRect(panelRightEdge - 360, 0, 360, LOGIC_H);

    // 2) Pin the documentary plate, editorial border & serif text to screen center
    //    so nothing drifts awkwardly before the crossing frame physically slices Intro!
    ctx.save();
    ctx.translate(-dx, 0);

    // Soft museum vignette around the visible canvas
    const vig = ctx.createRadialGradient(CENTER_X, 490, 420, CENTER_X, 500, 1180);
    vig.addColorStop(0, 'rgba(255, 248, 232, 0)');
    vig.addColorStop(0.75, 'rgba(108, 82, 52, 0.08)');
    vig.addColorStop(1, 'rgba(66, 48, 28, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(LOGIC_MIN_X - 40, 0, LOGIC_MAX_X - LOGIC_MIN_X + 80, LOGIC_H);

    // Monograph double-rule page border
    drawEditorialFrame(ctx);

    // Subtle faint drafting watermark compass ring in lower right background
    ctx.save();
    ctx.strokeStyle = 'rgba(128, 102, 70, 0.13)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(1060, 680, 134, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(1060, 680, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1060 + Math.cos(a) * 124, 680 + Math.sin(a) * 124);
      ctx.lineTo(1060 + Math.cos(a) * 134, 680 + Math.sin(a) * 134);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(106, 84, 58, 0.42)';
    ctx.font = `15px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('曲柄比例 1 : 2', 1060, 672);
    ctx.font = `13px Georgia, serif`;
    ctx.fillText('120 BPM · 2 beats / rev', 1060, 696);
    ctx.restore();

    // Corner framed study plate ("图一 鹈鹕骑行图（摹本）")
    const plateFade = smoothstep(0.0, 0.45, t);
    drawCornerStudyPlate(ctx, plateFade);

    // Editorial title & documentary serif subtitles
    const textX = 310;
    const textMaxW = 945;

    // Small archival eyebrow
    const eyeFade = smoothstep(0.05, 0.4, t);
    ctx.save();
    ctx.globalAlpha = eyeFade;
    ctx.fillStyle = '#7b5e3c';
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('《 鹈 鹕 测 试 》  ·  THE PELICAN TEST', textX, 162);

    // Decorative divider rule with tiny wheel icon
    ctx.strokeStyle = 'rgba(122, 92, 58, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(textX, 190);
    ctx.lineTo(textX + 265, 190);
    ctx.moveTo(textX + 297, 190);
    ctx.lineTo(textX + 640, 190);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(textX + 281, 190, 8, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const a = t * 1.4 + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(textX + 281 - Math.cos(a) * 8, 190 - Math.sin(a) * 8);
      ctx.lineTo(textX + 281 + Math.cos(a) * 8, 190 + Math.sin(a) * 8);
      ctx.stroke();
    }
    ctx.restore();

    // Subtitle 1: quick fade in (~0.3s)
    const sub1 = easeOutCubic(clamp((t - 0.18) / 0.36, 0, 1));
    ctx.save();
    ctx.globalAlpha = sub1;
    ctx.translate(0, (1 - sub1) * 14);
    ctx.fillStyle = '#241c14';
    ctx.font = `700 48px ${FONT_TITLE}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('人类自古以来就痴迷于', textX, 260, textMaxW);
    ctx.fillText('画鹈鹕骑自行车。', textX, 326, textMaxW);
    ctx.restore();

    // Subtitle 2: hits sharply on strong beat (t = 2.5s)
    const beatHit = t >= 2.5;
    if (beatHit) {
      const dt = t - 2.5;
      const slam = clamp(dt / 0.14, 0, 1);
      const scalePop = 1 + (1 - easeOutCubic(clamp(dt / 0.22, 0, 1))) * 0.055;
      ctx.save();
      ctx.globalAlpha = clamp(slam * 1.25, 0, 1);
      ctx.translate(textX, 412);
      ctx.scale(scalePop, scalePop);
      ctx.fillStyle = '#8f2c22';
      ctx.font = `700 46px ${FONT_TITLE}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('——早在自行车被发明之前。', 0, 0, textMaxW);
      ctx.restore();

      // Subtle citation & vermilion archival stamp
      const citeFade = smoothstep(2.62, 2.95, t);
      ctx.save();
      ctx.globalAlpha = citeFade;
      ctx.fillStyle = '#5e4c36';
      ctx.font = `italic 23px ${FONT_SERIF}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('——《鹈鹕骑行艺术通史》，卷一', textX + 240, 472);
      drawVermilionSeal(ctx, textX + 638, 470, 50, '馆藏审定', citeFade * 0.9);
      ctx.restore();
    }

    ctx.restore(); // End screen-pinned overlay

    // 3) True world-scrolling sketchbook baseline at GROUND_Y (1.0× no-slip speed!)
    const scrollPhase = (t * SCROLL_SPEED) % 80;
    const baseLeft = -1200;
    const baseRight = 2600;
    ctx.save();
    // Main double graphite drafting ground line
    ctx.strokeStyle = '#362a1e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(baseLeft, GROUND_Y + 2);
    ctx.lineTo(baseRight, GROUND_Y + 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(72, 56, 38, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(baseLeft, GROUND_Y + 26);
    ctx.lineTo(baseRight, GROUND_Y + 26);
    ctx.stroke();

    // Scrolling drafting tick marks & tiny sketch pebbles (strictly synced to t * SCROLL_SPEED)
    ctx.translate(-dx, 0);
    const startTick = Math.floor((LOGIC_MIN_X - 80) / 80) * 80 - scrollPhase;
    ctx.strokeStyle = 'rgba(66, 50, 34, 0.55)';
    ctx.fillStyle = 'rgba(84, 64, 42, 0.42)';
    ctx.font = `12px Georgia, serif`;
    ctx.textAlign = 'center';
    let idx = 0;
    for (let sx = startTick; sx < LOGIC_MAX_X + 120; sx += 20) {
      const worldIndex = Math.round((sx + t * SCROLL_SPEED) / 20);
      const isMajor = ((worldIndex % 4) + 4) % 4 === 0;
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y + 2);
      ctx.lineTo(sx, GROUND_Y + (isMajor ? 16 : 9));
      ctx.stroke();
      if (isMajor && ((worldIndex % 8) + 8) % 8 === 0) {
        const cmLabel = Math.max(0, Math.round(worldIndex * 0.5));
        ctx.fillText(`${cmLabel}m`, sx, GROUND_Y + 40);
      }
      // Occasional subtle ground pebble stroke
      if (((worldIndex * 37) & 7) === 3) {
        ctx.beginPath();
        ctx.ellipse(sx + 6, GROUND_Y + 8, 5, 2, 0.1, 0, Math.PI * 2);
        ctx.stroke();
      }
      idx++;
      if (idx > 240) break;
    }

    // Subtle wind/motion pencil lines behind rear tire
    ctx.strokeStyle = 'rgba(72, 56, 38, 0.25)';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const ly = GROUND_Y - 14 - k * 22;
      const offset = ((t * 420 + k * 57) % 120);
      ctx.beginPath();
      ctx.moveTo(355 - offset, ly);
      ctx.lineTo(315 - offset, ly);
      ctx.stroke();
    }
    ctx.restore();

    // 4) Centered riding pencil pelican (uses exact shared env.pose shifted by -scrollDx
    //    so Intro -> Scene 1 cross-frame clip at splitX = 500 aligns pixel-for-pixel!)
    const entryAlpha = smoothstep(0.0, 0.4, t);
    drawSketchPelicanBike(ctx, env.pose, {
      showConstruction: true,
      inkColor: '#241c14',
      paperTone: '#f4ecda',
      seed: 5103,
      alpha: entryAlpha,
      drawShadow: true,
    });

    // Subtle right-edge "进入画卷" folio mark pointing toward Scene 1
    if (t > 2.2) {
      ctx.save();
      ctx.globalAlpha = smoothstep(2.2, 2.9, t) * 0.72;
      ctx.fillStyle = '#6c4930';
      ctx.font = `17px ${FONT_SERIF}`;
      ctx.textAlign = 'right';
      ctx.fillText('第一幕 · 撒哈拉岩画 →', LOGIC_MAX_X - 72, GROUND_Y - 26);
      ctx.restore();
    }

    ctx.restore();
  },
};
