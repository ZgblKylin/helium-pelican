// Parametric white pelican + modern bicycle 2D IK rig for 《鹈鹕测试》.
// Pure deterministic functions of time t. Zero Math.random().
// Facing RIGHT (+X forward, +Y down). Bird legs use true avian backward-bending ankle IK.

import {
  CENTER_X,
  GROUND_Y,
  WHEEL_R as BEAT_WHEEL_R,
  SCROLL_SPEED,
  CRANK_PERIOD,
} from './beat.js';
import { clamp, lerp } from './kit/seeded.js';

export const WHEEL_R = BEAT_WHEEL_R; // 56
export const WHEEL_BASE = 148;
export const CRANK_R = 24;
export const SPOKES = 16;
export const LEG_UPPER_LEN = 68;
export const LEG_LOWER_LEN = 68;

/**
 * Exact 2-bone inverse kinematics for an avian reverse-joint leg.
 * bendSign = -1 bends the visible intertarsal ankle BACKWARD (-X when facing right).
 */
function solveAvianIK(hip, foot, L1 = LEG_UPPER_LEN, L2 = LEG_LOWER_LEN, bendBack = true) {
  const dx = foot.x - hip.x;
  const dy = foot.y - hip.y;
  const rawD = Math.hypot(dx, dy) || 0.0001;
  const minReach = Math.abs(L1 - L2) + 0.5;
  const maxReach = L1 + L2 - 0.5;
  const d = clamp(rawD, minReach, maxReach);

  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));

  const ux = dx / rawD;
  const uy = dy / rawD;
  // In Canvas Y-down coords, facing +X with dy > 0, (-uy, ux) points BACKWARD (-X).
  const px = bendBack ? -uy : uy;
  const py = bendBack ? ux : -ux;

  const midX = hip.x + ux * a;
  const midY = hip.y + uy * a;

  return {
    x: midX + px * h,
    y: midY + py * h,
  };
}

function makeTransform(originX, originY, angle, scale) {
  const c = Math.cos(angle) * scale;
  const s = Math.sin(angle) * scale;
  return (lx, ly) => ({
    x: originX + lx * c - ly * s,
    y: originY + lx * s + ly * c,
  });
}

/**
 * Compute full deterministic pose at global time t.
 * Supported opts:
 *   centerX, groundY, bodyScale, pitchAngle,
 *   wheelGroundSampler(x) -> y, rearWheelGroundY, frontWheelGroundY,
 *   wheelAngleOverride, crankAngleOverride,
 *   headTurn (-1..1), pauseFactor (0..1), jumpY (negative = up),
 *   pouchJiggleMul, tailSwayMul
 */
export function computePose(t, opts = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const centerX = opts.centerX ?? CENTER_X;
  const baseGroundY = opts.groundY ?? GROUND_Y;
  const bodyScale = opts.bodyScale ?? 1.0;
  const extraPitch = opts.pitchAngle ?? 0;
  const headTurn = clamp(opts.headTurn ?? 0, -1, 1);
  const pauseFactor = clamp(opts.pauseFactor ?? 0, 0, 1);
  const jumpY = opts.jumpY ?? 0;
  const pouchJiggleMul = opts.pouchJiggleMul ?? 1.0;
  const tailSwayMul = opts.tailSwayMul ?? 1.0;

  const halfBase = (WHEEL_BASE * 0.5) * bodyScale;
  const wheelR = WHEEL_R * bodyScale;
  const crankR = CRANK_R * bodyScale;

  // Ground contact heights under rear & front wheels
  let rearGroundY = opts.rearWheelGroundY;
  let frontGroundY = opts.frontWheelGroundY;
  if (typeof opts.wheelGroundSampler === 'function') {
    if (rearGroundY == null) rearGroundY = opts.wheelGroundSampler(centerX - halfBase);
    if (frontGroundY == null) frontGroundY = opts.wheelGroundSampler(centerX + halfBase);
  }
  if (rearGroundY == null) rearGroundY = baseGroundY;
  if (frontGroundY == null) frontGroundY = baseGroundY;

  const slopeAngle = Math.atan2(frontGroundY - rearGroundY, WHEEL_BASE * bodyScale);
  const pitch = slopeAngle + extraPitch;

  // Midpoint along ground surface + jumpY offset, then offset upward along surface normal by wheelR
  const midGroundX = centerX;
  const midGroundY = (rearGroundY + frontGroundY) * 0.5 + jumpY;
  const nx = Math.sin(pitch);
  const ny = -Math.cos(pitch);
  const hubMidX = midGroundX + nx * wheelR;
  const hubMidY = midGroundY + ny * wheelR;

  const toWorld = makeTransform(hubMidX, hubMidY, pitch, bodyScale);

  // Rolling & crank angles (no-slip default: omega = SCROLL_SPEED / WHEEL_R; crank: 2 beats = 1 rev)
  const wheelAngle = opts.wheelAngleOverride != null
    ? opts.wheelAngleOverride
    : safeT * (SCROLL_SPEED / WHEEL_R);
  const crankAngle = opts.crankAngleOverride != null
    ? opts.crankAngleOverride
    : safeT * ((Math.PI * 2) / CRANK_PERIOD);

  // Motion damping when paused/posing (e.g. Egypt bar 2 hold)
  const motion = 1 - pauseFactor;

  // Bicycle skeleton (hub-line origin: rearHub (-74,0), frontHub (+74,0), ground at y=+56)
  const rearHub = toWorld(-WHEEL_BASE * 0.5, 0);
  const frontHub = toWorld(WHEEL_BASE * 0.5, 0);
  const rearContact = { x: centerX - halfBase, y: rearGroundY + jumpY };
  const frontContact = { x: centerX + halfBase, y: frontGroundY + jumpY };

  const bb = toWorld(-10, 8);
  const seatCluster = toWorld(-32, -58);
  const seatPostTop = toWorld(-35, -73);
  const saddleRear = toWorld(-57, -76);
  const saddleMid = toWorld(-35, -75);
  const saddleFront = toWorld(-12, -74);

  const headTop = toWorld(46, -64);
  const headBottom = toWorld(54, -42);
  const forkCrown = toWorld(55, -39);
  const stemTop = toWorld(41, -82);
  const handlebarFar = toWorld(28, -89);
  const handlebarGrip = toWorld(21, -85);
  const handlebarTip = toWorld(14, -84);
  const bell = toWorld(34, -88);

  // Pedals on crank circle in bike's local plane
  const pedalRight = toWorld(
    -10 + Math.cos(crankAngle) * CRANK_R,
    8 + Math.sin(crankAngle) * CRANK_R
  );
  const pedalLeft = toWorld(
    -10 - Math.cos(crankAngle) * CRANK_R,
    8 - Math.sin(crankAngle) * CRANK_R
  );

  // Subtle body bob synced to pedal power stroke (2x per crank revolution)
  const bob = Math.sin(crankAngle * 2 - 0.55) * 3.8 * motion;
  const breath = Math.sin(safeT * Math.PI * 2 * 0.5) * 1.8 * motion;
  const pouchJiggle = (
    Math.sin(crankAngle * 2 - 1.2) * 5.2 +
    Math.cos(crankAngle * 4 - 0.4) * 1.6
  ) * motion * pouchJiggleMul;
  const wingSway = Math.sin(crankAngle - 0.4) * 2.6 * motion;
  const tailSway = Math.sin(crankAngle * 2 + 0.6) * 4.5 * motion * tailSwayMul;
  const headBob = Math.sin(crankAngle * 2 - 1.05) * 2.6 * motion;
  const headPitch = Math.sin(crankAngle * 2 - 0.9) * 0.03 * motion + headTurn * 0.08;

  // Pelican body points
  const pelvis = toWorld(-34, -92 + bob * 0.85);
  const hipNear = toWorld(-32, -91 + bob * 0.85);
  const hipFar = toWorld(-37, -93 + bob * 0.85);

  // Avian 2-bone reverse-joint leg IK strictly locked to pedalRight & pedalLeft
  const legLen1 = LEG_UPPER_LEN * bodyScale;
  const legLen2 = LEG_LOWER_LEN * bodyScale;
  const ankleRight = solveAvianIK(hipNear, pedalRight, legLen1, legLen2, true);
  const ankleLeft = solveAvianIK(hipFar, pedalLeft, legLen1, legLen2, true);
  // Anatomical femur knee tucked high & forward inside belly plumage
  const trueKneeRight = toWorld(-20, -76 + bob * 0.7);
  const trueKneeLeft = toWorld(-25, -78 + bob * 0.7);

  const belly = toWorld(-16, -96 + bob);
  const back = toWorld(-36, -132 + bob * 0.95);
  const breast = toWorld(9 + breath * 0.6, -121 + bob + breath * 0.25);
  const shoulder = toWorld(-8, -136 + bob);
  const neckBase = toWorld(2, -139 + bob);
  const neckMid = toWorld(14 + headTurn * 2, -169 + bob * 0.75 + headBob * 0.5);

  const head = toWorld(23 + headTurn * 3, -197 + headBob + bob * 0.45);
  const crown = toWorld(15 + headTurn * 2, -209 + headBob + bob * 0.45);
  const crestTips = [
    toWorld(4 - tailSway * 0.15, -206 + headBob),
    toWorld(0 - tailSway * 0.2, -199 + headBob),
    toWorld(5, -194 + headBob),
  ];

  // Beak pivots gently around head with headPitch & headTurn compression
  const beakLenScale = 1 - Math.abs(headTurn) * 0.14;
  const bp = (lx, ly) => {
    const dx = lx * beakLenScale;
    const dy = ly;
    const c = Math.cos(headPitch);
    const s = Math.sin(headPitch);
    return toWorld(
      23 + headTurn * 3 + dx * c - dy * s,
      -197 + headBob + bob * 0.45 + dx * s + dy * c
    );
  };

  const eye = bp(9 + headTurn * 1.5, -1);
  const pupil = bp(10.5 + headTurn * 3.0, -1 + (headTurn < 0 ? 0.5 : 0));
  const beakBaseTop = bp(13, -5);
  const beakBaseBottom = bp(11, 8);
  const beakMidTop = bp(52, -2);
  const beakTip = bp(83, 10);
  const beakNail = bp(85, 16);
  const pouchBack = bp(10, 12);
  const pouchMid = bp(42, 37 + pouchJiggle);
  const pouchFront = bp(70, 14 + pouchJiggle * 0.25);

  // Expressive tail base and feathered array derived dynamically from tailBase
  const tailBase = toWorld(-66, -108 + bob * 0.9);
  const tailFeathers = [
    toWorld(-100, -124 + bob * 0.8 + tailSway * 0.7),
    toWorld(-106, -114 + bob * 0.8 + tailSway * 0.95),
    toWorld(-100, -104 + bob * 0.8 + tailSway * 1.1),
    toWorld(-90, -96 + bob * 0.8 + tailSway * 0.85),
  ];

  // Wings gripping handlebar (near wing reaches right to handlebarGrip)
  const wingRightShoulder = toWorld(-14, -132 + bob * 0.95);
  const wingRightElbow = toWorld(-2 + wingSway * 0.5, -106 + bob * 0.65 + wingSway * 0.5);
  const wingRight = {
    shoulder: wingRightShoulder,
    elbow: wingRightElbow,
    hand: handlebarGrip,
    wrist: toWorld(14, -89 + bob * 0.2),
  };

  const wingLeftShoulder = toWorld(-4, -134 + bob * 0.95);
  const wingLeftElbow = toWorld(12 - wingSway * 0.4, -110 + bob * 0.6 - wingSway * 0.3);
  const wingLeft = {
    shoulder: wingLeftShoulder,
    elbow: wingLeftElbow,
    hand: handlebarFar,
    wrist: toWorld(22, -93 + bob * 0.2),
  };

  const legRight = {
    hip: hipNear,
    trueKnee: trueKneeRight,
    ankle: ankleRight,
    foot: pedalRight, // shared reference with bike.pedalRight
  };

  const legLeft = {
    hip: hipFar,
    trueKnee: trueKneeLeft,
    ankle: ankleLeft,
    foot: pedalLeft, // shared reference with bike.pedalLeft
  };

  const centerPt = { x: centerX, y: midGroundY };

  const bike = {
    rearHub,
    frontHub,
    rearContact,
    frontContact,
    bb,
    chainringCenter: bb,
    seatCluster,
    seatPostTop,
    saddleRear,
    saddleMid,
    saddleFront,
    headTop,
    headBottom,
    forkCrown,
    stemTop,
    handlebarGrip,
    handlebarFar,
    handlebarTip,
    bell,
    pedalRight,
    pedalLeft,
    crankRightTip: pedalRight,
    crankLeftTip: pedalLeft,
  };

  const pelican = {
    pelvis,
    hipNear,
    hipFar,
    tailBase,
    tailFeathers,
    belly,
    back,
    breast,
    shoulder,
    neckBase,
    neckMid,
    head,
    crown,
    crestTips,
    eye,
    pupil,
    beakBaseTop,
    beakBaseBottom,
    beakMidTop,
    beakTip,
    beakNail,
    pouchBack,
    pouchMid,
    pouchFront,
    wingRight,
    wingLeft,
    legRight,
    legLeft,
  };

  return {
    t: safeT,
    centerX,
    shiftX: 0,
    groundY: baseGroundY,
    rearGroundY: rearGroundY + jumpY,
    frontGroundY: frontGroundY + jumpY,
    jumpY,
    bodyScale,
    wheelR,
    wheelBase: WHEEL_BASE * bodyScale,
    crankR,
    spokes: SPOKES,
    pitch,
    slopeAngle,
    wheelAngle,
    crankAngle,
    headTurn,
    pauseFactor,
    bob: bob * bodyScale,
    pouchJiggle: pouchJiggle * bodyScale,
    tailSway: tailSway * bodyScale,
    center: centerPt,
    rearContact,
    frontContact,
    bike,
    pelican,
    // Convenience shared-ref shortcuts (WeakSet deduplication ensures each point shifts once)
    rearHub,
    frontHub,
    bb,
    saddle: saddleMid,
    handlebar: handlebarGrip,
    pedalRight,
    pedalLeft,
    legRight,
    legLeft,
    wingRight,
    wingLeft,
    tailBase,
    tail: tailFeathers,
    head,
    eye,
    beakTip,
    pouchMid,
  };
}

/**
 * Shift every {x, y} point inside a pose horizontally by dx.
 * Uses a WeakSet so shared object references (e.g. pedalRight === legRight.foot)
 * are shifted STRICTLY ONCE.
 */
export function setPoseShiftX(pose, dx) {
  if (!pose || !Number.isFinite(dx) || dx === 0) return pose;
  const visited = new WeakSet();

  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walk(node[i]);
      return;
    }

    if (typeof node.x === 'number' && typeof node.y === 'number') {
      node.x += dx;
    }
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const val = node[keys[i]];
      if (val && typeof val === 'object') walk(val);
    }
  };

  walk(pose);
  if (typeof pose.centerX === 'number') pose.centerX += dx;
  if (typeof pose.shiftX === 'number') pose.shiftX += dx;
  return pose;
}

/**
 * Deep clone a pose while preserving shared point identity via WeakMap.
 */
export function clonePose(pose) {
  const map = new WeakMap();
  const copy = (node) => {
    if (!node || typeof node !== 'object') return node;
    if (map.has(node)) return map.get(node);
    if (Array.isArray(node)) {
      const arr = new Array(node.length);
      map.set(node, arr);
      for (let i = 0; i < node.length; i++) arr[i] = copy(node[i]);
      return arr;
    }
    const out = {};
    map.set(node, out);
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      out[k] = copy(node[k]);
    }
    return out;
  };
  return copy(pose);
}

// ---------- Canonical high-craft illustration (used by Intro / reference / tests) ----------

function drawSpokedWheel(ctx, hub, r, angle, sketch, strokeCol, rimCol, tireCol) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer rubber tire
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.strokeStyle = tireCol;
  ctx.lineWidth = sketch ? 5.2 : 7.5;
  ctx.stroke();

  if (!sketch) {
    // Subtle outer tread sheen
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 8.5, 0, Math.PI * 2);
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = sketch ? 1.8 : 2.8;
  ctx.stroke();

  // 16 rotating spokes (paired slight crossing offset for realism)
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = sketch ? 'rgba(42,36,30,0.48)' : 'rgba(220,224,228,0.82)';
  ctx.lineWidth = sketch ? 0.9 : 1.15;
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const tangent = (i % 2 === 0 ? 1 : -1) * 0.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tangent) * 6, Math.sin(a + tangent) * 6);
    ctx.lineTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
    ctx.stroke();
  }
  // Brass valve stem for unmistakable visual rotation cue!
  ctx.strokeStyle = sketch ? strokeCol : '#d4a64a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(r - 9, 0);
  ctx.lineTo(r - 16, 0);
  ctx.stroke();
  ctx.restore();

  // Hub flange
  ctx.beginPath();
  ctx.arc(0, 0, sketch ? 5.2 : 6.4, 0, Math.PI * 2);
  ctx.fillStyle = sketch ? '#e9dec8' : '#3a4046';
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = sketch ? strokeCol : '#d6b26a';
  ctx.fill();

  ctx.restore();
}

function drawBirdLeg(ctx, leg, isFar, scale, sketch, strokeCol) {
  const legCol = sketch
    ? (isFar ? '#9d907b' : '#b7a991')
    : (isFar ? '#b56e28' : '#df9038');
  const legDark = sketch ? strokeCol : '#6c3e16';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Feathered upper thigh tuck into hip
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * scale, leg.hip.y - 2 * scale);
  ctx.quadraticCurveTo(leg.hip.x - 2 * scale, leg.hip.y + 18 * scale, lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34));
  ctx.quadraticCurveTo(leg.hip.x + 12 * scale, leg.hip.y + 12 * scale, leg.hip.x + 8 * scale, leg.hip.y - 4 * scale);
  ctx.closePath();
  ctx.fillStyle = sketch ? '#dfd3bc' : (isFar ? '#cfc8ba' : '#f4efe2');
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.4 * scale;
  ctx.stroke();

  // Tibiotarsus (hip -> backward ankle)
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 8 * scale);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.strokeStyle = legDark;
  ctx.lineWidth = 9.2 * scale;
  ctx.stroke();
  ctx.strokeStyle = legCol;
  ctx.lineWidth = 6.2 * scale;
  ctx.stroke();

  // Tarsometatarsus (backward ankle -> foot on pedal)
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2 * scale);
  ctx.strokeStyle = legDark;
  ctx.lineWidth = 7.4 * scale;
  ctx.stroke();
  ctx.strokeStyle = legCol;
  ctx.lineWidth = 4.6 * scale;
  ctx.stroke();

  // Knobby intertarsal avian ankle joint
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.3 * scale, 0, Math.PI * 2);
  ctx.fillStyle = legCol;
  ctx.fill();
  ctx.strokeStyle = legDark;
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  // Webbed pelican foot gripping pedal
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * scale, leg.foot.y + 1 * scale);
  ctx.quadraticCurveTo(leg.foot.x - 1 * scale, leg.foot.y - 7 * scale, leg.foot.x + 12 * scale, leg.foot.y + 1 * scale);
  ctx.quadraticCurveTo(leg.foot.x + 2 * scale, leg.foot.y + 5 * scale, leg.foot.x - 10 * scale, leg.foot.y + 1 * scale);
  ctx.closePath();
  ctx.fillStyle = legCol;
  ctx.fill();
  ctx.strokeStyle = legDark;
  ctx.lineWidth = 1.4 * scale;
  ctx.stroke();

  ctx.restore();
}

function drawPedal(ctx, bb, pedal, isFar, scale, sketch, strokeCol) {
  ctx.save();
  ctx.strokeStyle = sketch ? strokeCol : (isFar ? '#4f555c' : '#969da5');
  ctx.lineWidth = 4.8 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();

  if (!sketch) {
    ctx.strokeStyle = isFar ? '#2b2f34' : '#d8dde2';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(bb.x, bb.y);
    ctx.lineTo(pedal.x, pedal.y);
    ctx.stroke();
  }

  // Pedal block
  ctx.fillStyle = sketch ? '#3c332b' : (isFar ? '#202428' : '#2a2e33');
  ctx.fillRect(pedal.x - 11 * scale, pedal.y - 2.5 * scale, 22 * scale, 6 * scale);
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.2 * scale;
  ctx.strokeRect(pedal.x - 11 * scale, pedal.y - 2.5 * scale, 22 * scale, 6 * scale);
  ctx.restore();
}

/**
 * Draw detailed, charming canonical white pelican + modern vintage-styled bicycle.
 * opts: { mode: 'full' | 'sketch', showShadow: true, frameColor, bodyColor, strokeColor }
 */
export function drawCanonicalPelicanBike(ctx, pose, opts = {}) {
  const sketch = opts.mode === 'sketch';
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  const strokeCol = opts.strokeColor ?? (sketch ? '#342b23' : '#23201c');
  const frameCol = opts.frameColor ?? (sketch ? '#5b4e40' : '#1f5e5b');
  const frameHi = sketch ? '#8d7d69' : '#4a9e98';
  const rimCol = sketch ? '#463b30' : '#c9d0d6';
  const tireCol = sketch ? '#3a3128' : '#222428';
  const bodyLight = opts.bodyColor ?? (sketch ? '#f2ead8' : '#fbf7ee');
  const bodyShade = sketch ? '#d9ccb4' : '#d9d1c2';
  const wingTipCol = sketch ? '#4c4237' : '#2e3136';
  const beakTopCol = sketch ? '#dfd2b8' : '#e6a83c';
  const beakShade = sketch ? '#c4b496' : '#c97b28';
  const pouchCol = sketch ? '#e6d8be' : '#f1a68c';

  ctx.save();

  // 1. Ground contact shadow
  if (opts.showShadow !== false) {
    ctx.save();
    ctx.fillStyle = sketch ? 'rgba(62, 48, 34, 0.14)' : 'rgba(20, 16, 12, 0.22)';
    const shY = Math.max(pose.rearGroundY, pose.frontGroundY) - (pose.jumpY < 0 ? 0 : 0);
    const liftFade = pose.jumpY < 0 ? clamp(1 + pose.jumpY / 260, 0.25, 1) : 1;
    ctx.globalAlpha *= liftFade;
    const rearShX = pose.rearContact.x;
    const frontShX = pose.frontContact.x;
    ctx.beginPath();
    ctx.ellipse((rearShX + frontShX) * 0.5, shY + 3 * s, 96 * s * liftFade, 8 * s * liftFade, pose.slopeAngle, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Far leg & far pedal
  drawPedal(ctx, b.bb, b.pedalLeft, true, s, sketch, strokeCol);
  drawBirdLeg(ctx, p.legLeft, true, s, sketch, strokeCol);

  // 3. Far wing reaching far handlebar grip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fillStyle = bodyShade;
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();
  ctx.restore();

  // 4. Wheels (rear & front)
  drawSpokedWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, sketch, strokeCol, rimCol, tireCol);
  drawSpokedWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, sketch, strokeCol, rimCol, tireCol);

  // 5. Chain & rear cassette + chainring
  ctx.save();
  const chainCol = sketch ? '#52463a' : '#3a3d42';
  ctx.strokeStyle = chainCol;
  ctx.lineWidth = 2.4 * s;
  ctx.setLineDash([4.5 * s, 2.5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  // Chainring disc
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fillStyle = sketch ? '#dfd3bc' : '#b7bec4';
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.5 * s, 0, Math.PI * 2);
  ctx.fillStyle = sketch ? '#ede2cb' : '#343a40';
  ctx.fill();
  ctx.restore();

  // 6. Diamond bicycle frame tubes
  const drawTube = (a, c, w) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineCap = 'round';
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = (w + 2.4) * s;
    ctx.stroke();
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = w * s;
    ctx.stroke();
    if (!sketch) {
      ctx.strokeStyle = frameHi;
      ctx.lineWidth = Math.max(0.8, w * 0.28) * s;
      ctx.stroke();
    }
  };

  drawTube(b.rearHub, b.bb, 4.2);
  drawTube(b.rearHub, b.seatCluster, 3.8);
  drawTube(b.bb, b.seatCluster, 5.2);
  drawTube(b.seatCluster, b.headTop, 4.6);
  drawTube(b.bb, b.headBottom, 5.4);
  drawTube(b.headTop, b.headBottom, 5.8);
  drawTube(b.headBottom, b.frontHub, 4.6);

  // Seatpost & stem
  ctx.strokeStyle = sketch ? strokeCol : '#c8d0d6';
  ctx.lineWidth = 4.0 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.stroke();

  // Handlebar swept curve & leather grip
  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 6.2 * s;
  ctx.stroke();
  ctx.strokeStyle = sketch ? '#c8bda8' : '#c8d0d6';
  ctx.lineWidth = 3.6 * s;
  ctx.stroke();

  // Leather grip tape
  ctx.beginPath();
  ctx.moveTo(b.handlebarGrip.x + 2 * s, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = sketch ? '#3d3025' : '#6e4425';
  ctx.lineWidth = 5.4 * s;
  ctx.stroke();

  // Tiny brass bicycle bell!
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 4.8 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = sketch ? '#ccb88f' : '#e0b64f';
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.3 * s;
  ctx.stroke();

  // Vintage leather saddle
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fillStyle = sketch ? '#594433' : '#693d20';
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();

  // 7. Pelican tail feathers
  ctx.save();
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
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
      p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s
    );
    ctx.closePath();
    ctx.fillStyle = i < 2 ? bodyLight : bodyShade;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.3 * s;
    ctx.stroke();
  }
  ctx.restore();

  // 8. Pelican plump body + S-curved neck + head
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
  ctx.bezierCurveTo(
    p.back.x - 10 * s, p.back.y - 4 * s,
    p.shoulder.x - 8 * s, p.shoulder.y - 8 * s,
    p.neckBase.x - 8 * s, p.neckBase.y - 6 * s
  );
  // Back of graceful S-neck
  ctx.bezierCurveTo(
    p.neckMid.x - 22 * s, p.neckMid.y + 12 * s,
    p.head.x - 22 * s, p.head.y + 2 * s,
    p.crown.x - 4 * s, p.crown.y + 2 * s
  );
  // Crown & subtle head crest
  ctx.lineTo(p.crestTips[0].x, p.crestTips[0].y);
  ctx.lineTo(p.crown.x + 2 * s, p.crown.y + 3 * s);
  ctx.quadraticCurveTo(p.head.x + 6 * s, p.head.y - 14 * s, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  // Front of throat & chest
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

  if (sketch) {
    ctx.fillStyle = bodyLight;
    ctx.fill();
  } else {
    const grad = ctx.createLinearGradient(p.head.x, p.head.y - 10 * s, p.belly.x, p.belly.y + 20 * s);
    grad.addColorStop(0, '#fffdf7');
    grad.addColorStop(0.62, bodyLight);
    grad.addColorStop(1, bodyShade);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();

  // Subtle contour hatching in sketch mode
  if (sketch) {
    ctx.save();
    ctx.strokeStyle = 'rgba(54, 42, 30, 0.25)';
    ctx.lineWidth = 0.9 * s;
    for (let i = 0; i < 6; i++) {
      const hy = p.belly.y - 6 * s + i * 3.8 * s;
      ctx.beginPath();
      ctx.moveTo(p.pelvis.x - 4 * s + i * 3 * s, hy);
      ctx.lineTo(p.pelvis.x + 18 * s + i * 2 * s, hy - 3 * s);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // 9. Supple gular pouch + long hooked pelican bill
  ctx.save();
  // Pouch under beak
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

  if (sketch) {
    ctx.fillStyle = pouchCol;
    ctx.fill();
  } else {
    const pg = ctx.createLinearGradient(p.pouchBack.x, p.beakBaseBottom.y, p.pouchMid.x, p.pouchMid.y);
    pg.addColorStop(0, '#f4bca4');
    pg.addColorStop(0.55, pouchCol);
    pg.addColorStop(1, '#d87d65');
    ctx.fillStyle = pg;
    ctx.fill();
  }
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.7 * s;
  ctx.stroke();

  // Delicate pouch rib lines
  ctx.strokeStyle = sketch ? 'rgba(60,46,34,0.28)' : 'rgba(168,84,66,0.34)';
  ctx.lineWidth = 1.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 12 * s, p.beakBaseBottom.y + 2 * s);
  ctx.quadraticCurveTo(p.pouchMid.x - 10 * s, p.pouchMid.y - 6 * s, p.pouchMid.x + 6 * s, p.pouchMid.y - 12 * s);
  ctx.moveTo(p.beakBaseBottom.x + 26 * s, p.beakBaseBottom.y + 1 * s);
  ctx.quadraticCurveTo(p.pouchMid.x + 6 * s, p.pouchMid.y - 10 * s, p.pouchFront.x - 8 * s, p.pouchFront.y - 2 * s);
  ctx.stroke();

  // Upper mandible
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();

  const bg = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakBaseBottom.x, p.beakBaseBottom.y + 12 * s);
  bg.addColorStop(0, beakTopCol);
  bg.addColorStop(1, beakShade);
  ctx.fillStyle = sketch ? beakTopCol : bg;
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  // Ridge highlight line along bill
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 4 * s, p.beakBaseTop.y + 3.5 * s);
  ctx.lineTo(p.beakTip.x - 8 * s, p.beakTip.y + 1 * s);
  ctx.strokeStyle = sketch ? 'rgba(54,42,30,0.3)' : 'rgba(255,244,210,0.68)';
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();
  ctx.restore();

  // 10. Alert eye with golden orbital ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 6.2 * s, 0, Math.PI * 2);
  ctx.fillStyle = sketch ? '#e6dbc2' : '#f2c14e';
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.1 * s;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.1 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.4 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1816';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(p.pupil.x - 0.8 * s, p.pupil.y - 0.9 * s, 0.9 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // 11. Near folded wing reaching handlebar grip with dark primary tips
  ctx.save();
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = bodyLight;
  ctx.fill();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  // Layered wingtip flight feathers (dark charcoal accent characteristic of white pelicans)
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22 * s, w.shoulder.y + 16 * s);
  ctx.quadraticCurveTo(w.elbow.x - 12 * s, w.elbow.y + 6 * s, w.elbow.x - 2 * s, w.elbow.y + 4 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = wingTipCol;
  ctx.fill();

  // Subtle feather scallop lines inside wing
  ctx.strokeStyle = sketch ? 'rgba(54,42,30,0.4)' : 'rgba(130,118,104,0.48)';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 8 * s, w.shoulder.y + 8 * s);
  ctx.quadraticCurveTo(w.elbow.x - 4 * s, w.elbow.y - 2 * s, w.wrist.x - 4 * s, w.wrist.y);
  ctx.moveTo(w.shoulder.x - 14 * s, w.shoulder.y + 14 * s);
  ctx.quadraticCurveTo(w.elbow.x - 6 * s, w.elbow.y + 4 * s, w.wrist.x - 8 * s, w.wrist.y + 4 * s);
  ctx.stroke();
  ctx.restore();

  // 12. Near avian leg & near pedal gripping foreground
  drawBirdLeg(ctx, p.legRight, false, s, sketch, strokeCol);
  drawPedal(ctx, b.bb, b.pedalRight, false, s, sketch, strokeCol);

  ctx.restore();
}
