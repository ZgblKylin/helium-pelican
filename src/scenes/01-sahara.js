// 01 · 撒哈拉岩画 / Saharan Rock Art / 约前4000 (Tassili n'Ajjer sandstone shelter style)
// Pure deterministic Canvas 2D procedural illustration. Deterministic RNG only.

const ID = 'sahara';
const INDEX = 1;
const ZH = '撒哈拉岩画';
const EN = 'Saharan Rock Art';
const ERA = '约前4000';

// Tassili mineral pigment palette
const PAL = {
  wallBase: '#b67d4f',
  wallLight: '#d39f6c',
  wallShade: '#7d4b2b',
  wallDark: '#472718',
  charcoal: '#241b16',
  terracotta: '#b34226',
  redOchre: '#9a361e',
  yellowOchre: '#d59340',
  amber: '#bf7530',
  kaolin: '#efe0c1',
  kaolinShade: '#d5be96',
  dustTrail: '#8c4b2c',
  strataDark: '#5b2e1b',
  strataMid: '#7e4326',
  wood: '#6b3f22',
  woodDark: '#3f2213',
};

// Fixed-seed organic hand-drawn helpers (avoid flicker across frames)
function jitterSeg(ctx, x1, y1, x2, y2, seed, amp = 2.0, segLen = 14) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const steps = Math.max(2, Math.round(len / segLen));
  const nx = -dy / len;
  const ny = dx / len;
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const h = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    const r = (h - Math.floor(h)) * 2 - 1;
    ctx.lineTo(x1 + dx * t + nx * r * amp, y1 + dy * t + ny * r * amp);
  }
  ctx.lineTo(x2, y2);
}

function drawMineralStroke(ctx, x1, y1, x2, y2, width, color, seed, kit, amp = 1.9) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Uneven mineral pigment under-stroke
  ctx.strokeStyle = kit.rgba(color, 0.36);
  ctx.lineWidth = width * 1.48;
  ctx.beginPath();
  jitterSeg(ctx, x1, y1, x2, y2, seed + 3.1, amp * 1.15, 13);
  ctx.stroke();

  // Primary rough mineral stroke
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  jitterSeg(ctx, x1, y1, x2, y2, seed, amp, 12);
  ctx.stroke();

  // Stippled dry-brush speckles along stroke
  const len = Math.hypot(x2 - x1, y2 - y1);
  const count = Math.max(2, Math.floor(len / 14));
  ctx.fillStyle = kit.rgba(PAL.kaolin, 0.14);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const h = kit.seededRandom(seed * 31 + i * 17);
    const ox = (h - 0.5) * width * 0.9;
    const oy = (kit.seededRandom(seed * 19 + i * 29) - 0.5) * width * 0.9;
    ctx.fillRect(x1 + (x2 - x1) * u + ox, y1 + (y2 - y1) * u + oy, 1.8, 1.6);
  }
  ctx.restore();
}

function drawStippleCluster(ctx, cx, cy, rx, ry, count, color, seed, kit, rMin = 1.0, rMax = 2.6) {
  const rng = kit.rngFrom(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const a = rng.float(0, Math.PI * 2);
    const d = Math.sqrt(rng.next());
    const px = cx + Math.cos(a) * rx * d;
    const py = cy + Math.sin(a) * ry * d;
    const r = rng.float(rMin, rMax);
    ctx.globalAlpha = rng.float(0.32, 0.85);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Prehistoric sprayed-ochre handprint stencil (classic rock-shelter motif)
function drawHandStencil(ctx, x, y, scale, rot, pigment, alpha, kit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Soft sprayed mineral halo
  const halo = ctx.createRadialGradient(0, -10, 6, 0, -6, 38);
  halo.addColorStop(0, kit.rgba(pigment, alpha * 0.72));
  halo.addColorStop(0.65, kit.rgba(pigment, alpha * 0.25));
  halo.addColorStop(1, kit.rgba(pigment, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -8, 38, 0, Math.PI * 2);
  ctx.fill();

  // Palm & 5 spread fingers carved back in sandstone light
  ctx.fillStyle = kit.rgba(PAL.wallLight, alpha * 0.9);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const fingers = [
    [-13, -4, -22, -16, 4.4],
    [-8, -12, -14, -31, 4.2],
    [-1, -14, -2, -36, 4.5],
    [6, -12, 9, -31, 4.1],
    [11, -7, 19, -22, 3.6],
  ];
  ctx.strokeStyle = kit.rgba(PAL.wallLight, alpha * 0.9);
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2, lw] of fingers) {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

// Prehistoric solar totem & spiral glyphs painted on far rock wall
function drawSolarTotem(ctx, x, y, r, seed, kit) {
  const rng = kit.rngFrom(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.56;

  // Outer stippled terracotta halo
  const rays = rng.int(10, 16);
  ctx.strokeStyle = PAL.terracotta;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rng.range(-0.08, 0.08);
    const r0 = r * 0.78;
    const r1 = r * rng.float(1.18, 1.48);
    ctx.beginPath();
    jitterSeg(ctx, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, seed + i * 7, 1.4, 10);
    ctx.stroke();
  }

  // Concentric ochre/kaolin rings
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = PAL.kaolin;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.4;
  ctx.strokeStyle = PAL.redOchre;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  // Inner spiral symbol
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    const ang = u * Math.PI * 3.8;
    const sr = u * r * 0.36;
    const sx = Math.cos(ang) * sr;
    const sy = Math.sin(ang) * sr;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Totem dots below solar disc
  ctx.fillStyle = PAL.kaolin;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * r * 0.24, r * 1.62 + Math.abs(i) * 4, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Faint palimpsest giraffe/antelope silhouettes behind main herd (authentic Tassili layering)
function drawGhostGiraffe(ctx, x, y, scale, flip, kit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = PAL.kaolin;
  ctx.strokeStyle = kit.rgba(PAL.redOchre, 0.5);
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  ctx.moveTo(-48, -12);
  ctx.quadraticCurveTo(-18, -32, 18, -36);
  ctx.lineTo(44, -128);
  ctx.lineTo(54, -138);
  ctx.lineTo(68, -134);
  ctx.lineTo(64, -124);
  ctx.lineTo(49, -118);
  ctx.lineTo(28, -16);
  ctx.lineTo(30, 38);
  ctx.lineTo(22, 38);
  ctx.lineTo(18, -4);
  ctx.lineTo(-10, -2);
  ctx.lineTo(-14, 38);
  ctx.lineTo(-22, 38);
  ctx.lineTo(-22, 2);
  ctx.lineTo(-42, 38);
  ctx.lineTo(-50, 38);
  ctx.lineTo(-36, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Two stubby ossicones
  ctx.beginPath();
  ctx.moveTo(49, -134);
  ctx.lineTo(47, -149);
  ctx.moveTo(55, -135);
  ctx.lineTo(55, -149);
  ctx.stroke();
  ctx.restore();
}

function drawRockFissure(ctx, x, yTop, yBot, seed, kit) {
  const rng = kit.rngFrom(seed);
  const pts = [{ x, y: yTop }];
  const steps = rng.int(7, 11);
  let cx = x;
  for (let i = 1; i < steps; i++) {
    cx += rng.range(-18, 22);
    pts.push({ x: cx, y: kit.lerp(yTop, yBot, i / steps) });
  }
  pts.push({ x: cx + rng.range(-14, 14), y: yBot });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Warm lit edge
  ctx.strokeStyle = kit.rgba(PAL.wallLight, 0.24);
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(pts[0].x + 2.5, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + 2.5, pts[i].y);
  ctx.stroke();

  // Dark crevice
  ctx.strokeStyle = kit.rgba(PAL.wallDark, 0.62);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.restore();
}

// Prehistoric longhorn cattle (Tassili Bovidian period style) with head-turn astonishment reaction!
function drawTassiliCattle(ctx, spec, pelicanX, local, kit) {
  const { x, y, scale, facing, coat, seed } = spec;
  const dist = pelicanX - x;
  // Reaction rises when pelican approaches (-220) and peaks as it flies past (0..+480)
  const shockIn = kit.smoothstep(-230, -30, dist);
  const shockHold = 1 - kit.smoothstep(540, 820, dist);
  const shock = Math.max(0, Math.min(1, shockIn * shockHold));

  // If facing right, head looks forward until startled -> whips backward/up sharply toward bird!
  // If facing left, head already faces bird -> jerks back/up in disbelief!
  const headPivotAngle = facing > 0
    ? shock * -0.40 // snaps sharply upward & backward while staying attached to shoulder hump
    : shock * -0.28;
  const earPerk = shock * 0.45;
  const tailFlick = Math.sin(seed + local * 2.2) * (0.12 + shock * 0.25) - shock * 0.72;
  const baseCol = coat === 'piebald' ? PAL.kaolin : coat === 'dark' ? PAL.charcoal : PAL.terracotta;
  const patchCol = coat === 'piebald' ? PAL.terracotta : coat === 'dark' ? PAL.kaolin : PAL.kaolin;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Subtle dusty hoof skid ticks when stopping abruptly
  if (shock > 0.25) {
    ctx.save();
    ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.45 * shock);
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(46, -4);
    ctx.lineTo(60, -10);
    ctx.moveTo(52, -2);
    ctx.lineTo(66, -2);
    ctx.moveTo(-42, -3);
    ctx.lineTo(-56, -8);
    ctx.stroke();
    ctx.restore();
  }

  // Tail (stiffens & flicks up when startled)
  ctx.save();
  ctx.translate(-52, -56);
  ctx.rotate(tailFlick);
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-18, 18, -14, 44);
  ctx.stroke();
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.ellipse(-14, 46, 5, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Four legs (braced stiffly when stunned!)
  const brace = shock * 9;
  const legs = [
    [-38, -42, -46 - brace * 0.4, 0, true],
    [-26, -40, -28 + brace * 0.2, 0, false],
    [22, -40, 26 + brace * 0.5, 0, true],
    [34, -42, 42 + brace * 0.9, 0, false],
  ];
  for (let i = 0; i < legs.length; i++) {
    const [hx, hy, fx, fy, far] = legs[i];
    ctx.strokeStyle = far ? PAL.strataDark : baseCol;
    ctx.lineWidth = far ? 6.2 : 7.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    jitterSeg(ctx, hx, hy, (hx + fx) * 0.5 - 2, -20, seed + i * 11, 1.1, 12);
    jitterSeg(ctx, (hx + fx) * 0.5 - 2, -20, fx, fy - 2, seed + i * 13, 1.0, 12);
    ctx.stroke();
    // Tiny cloven hoof
    ctx.fillStyle = PAL.charcoal;
    ctx.beginPath();
    ctx.ellipse(fx + 2, fy - 2, 5.2, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted Tassili barrel torso with muscular shoulder hump
  ctx.fillStyle = baseCol;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-54, -52);
  ctx.bezierCurveTo(-50, -78, -22, -80, 6, -80);
  ctx.bezierCurveTo(22, -88, 42, -86, 52, -72);
  ctx.bezierCurveTo(56, -54, 48, -36, 30, -34);
  ctx.bezierCurveTo(4, -30, -26, -30, -48, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Piebald mineral patch markings
  ctx.save();
  ctx.clip();
  ctx.fillStyle = patchCol;
  ctx.beginPath();
  ctx.ellipse(-18, -58, 22, 18, -0.25, 0, Math.PI * 2);
  ctx.ellipse(24, -66, 15, 13, 0.35, 0, Math.PI * 2);
  ctx.fill();
  drawStippleCluster(ctx, 0, -54, 42, 22, 18, kit.rgba(PAL.wallLight, 0.28), seed + 99, kit, 1.1, 2.2);
  ctx.restore();

  // Neck + head group (pivots sharply back/up when pelican zooms past!)
  ctx.save();
  ctx.translate(44, -68);
  ctx.rotate(headPivotAngle);

  // If startled & facing away, flip head silhouette back over shoulder to stare directly at pelican!
  const lookBack = facing > 0 && dist > 30 && shock > 0.45;
  if (lookBack) {
    ctx.scale(-0.92, 1);
  }

  // Muscular curved neck
  ctx.fillStyle = baseCol;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -14);
  ctx.quadraticCurveTo(10, -26, 26, -18);
  ctx.lineTo(24, 6);
  ctx.quadraticCurveTo(4, 16, -12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Triangular head & snout
  ctx.beginPath();
  ctx.moveTo(18, -22);
  ctx.lineTo(44, -6 + shock * 2);
  ctx.quadraticCurveTo(48, 2, 41, 6);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic Tassili sweeping lyre horns!
  ctx.strokeStyle = PAL.kaolin;
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, -19);
  ctx.bezierCurveTo(10, -40, 12, -56, 26, -64);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -17);
  ctx.bezierCurveTo(36, -38, 44, -54, 34, -66);
  ctx.stroke();

  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(22, -19);
  ctx.bezierCurveTo(10, -40, 12, -56, 26, -64);
  ctx.moveTo(26, -17);
  ctx.bezierCurveTo(36, -38, 44, -54, 34, -66);
  ctx.stroke();

  // Perked ear
  ctx.fillStyle = baseCol;
  ctx.beginPath();
  ctx.ellipse(16, -14 - earPerk * 6, 6, 3.2, -0.5 - earPerk * 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Astonished dot-eye!
  const eyeR = 2.2 + shock * 3.4;
  ctx.fillStyle = PAL.kaolin;
  ctx.beginPath();
  ctx.arc(28, -11, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = PAL.charcoal;
  ctx.beginPath();
  ctx.arc(28.8, -11, 1.4 + shock * 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Prehistoric shock ticks radiating above horns
  if (shock > 0.35) {
    ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.92 * shock);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(22, -74);
    ctx.lineTo(16, -88);
    ctx.moveTo(31, -76);
    ctx.lineTo(31, -93);
    ctx.moveTo(41, -72);
    ctx.lineTo(48, -86);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// Tassili herdsman silhouette (broad shoulders, plumed hair, spear & bow) lowering spear in disbelief!
function drawTassiliHerdsman(ctx, spec, pelicanX, local, kit) {
  const { x, y, scale, facing, pigment, seed, hasBow, isHero } = spec;
  const dist = pelicanX - x;
  const shockIn = kit.smoothstep(-250, -35, dist);
  const shockHold = 1 - kit.smoothstep(580, 880, dist);
  const shock = Math.max(0, Math.min(1, shockIn * shockHold));

  // Turn head to track cyclist as pelican zips past
  const trackLook = facing > 0 && dist > 20 && shock > 0.4 ? -1 : 1;
  // Spear lowers dramatically from high heroic angle (-0.65 rad) down to stunned slack (+0.62 rad)!
  const spearTilt = kit.lerp(-0.62, 0.58, shock);
  // Free arm drops open in disbelief or scratches head
  const backArmLift = kit.lerp(-0.4, -1.65, shock);
  const stride = shock > 0.25 ? 0.55 : 1.0 + Math.sin(local * 4 + seed) * 0.14;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Legs (halt abruptly with wide stunned stance)
  ctx.strokeStyle = pigment;
  ctx.lineWidth = 8.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  // Rear leg
  ctx.moveTo(-4, -64);
  ctx.lineTo(-20 * stride, -34);
  ctx.lineTo(-28 * stride - shock * 6, -2);
  // Front leg
  ctx.moveTo(4, -64);
  ctx.lineTo(18 * stride, -33);
  ctx.lineTo(24 * stride + shock * 8, -2);
  ctx.stroke();

  // Feet
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-28 * stride - shock * 6, -2);
  ctx.lineTo(-18 * stride - shock * 6, -2);
  ctx.moveTo(24 * stride + shock * 8, -2);
  ctx.lineTo(35 * stride + shock * 8, -2);
  ctx.stroke();

  // Loincloth / belt sash painted in kaolin cream
  ctx.fillStyle = PAL.kaolin;
  ctx.beginPath();
  ctx.moveTo(-11, -67);
  ctx.lineTo(11, -67);
  ctx.lineTo(15, -52);
  ctx.lineTo(3, -58);
  ctx.lineTo(-13, -49);
  ctx.closePath();
  ctx.fill();

  // Broad-shouldered sculpted Tassili torso
  ctx.fillStyle = pigment;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -64);
  ctx.quadraticCurveTo(-11, -86, -21, -108);
  ctx.quadraticCurveTo(0, -116, 21, -108);
  ctx.quadraticCurveTo(11, -86, 10, -64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Kaolin ceremonial chest stripes
  ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.72);
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-11, -100);
  ctx.lineTo(11, -100);
  ctx.moveTo(-8, -91);
  ctx.lineTo(8, -91);
  ctx.stroke();

  // Rear arm (drops open / scratches head in confusion!)
  ctx.save();
  ctx.translate(-17, -104);
  ctx.rotate(backArmLift);
  ctx.strokeStyle = pigment;
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-20, 12);
  ctx.lineTo(-28 + shock * 10, 26 - shock * 16);
  ctx.stroke();
  // Little bow held in rear hand
  if (hasBow) {
    ctx.strokeStyle = PAL.wood;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-28, 20, 26, -1.1, 1.1, true);
    ctx.stroke();
    ctx.strokeStyle = PAL.kaolin;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-16, -3);
    ctx.lineTo(-16, 43);
    ctx.stroke();
  }
  ctx.restore();

  // Front arm holding long flint-tipped spear (lowers in stunned awe!)
  ctx.save();
  ctx.translate(16, -104);
  ctx.rotate(shock * 0.65);
  ctx.strokeStyle = pigment;
  ctx.lineWidth = 6.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, 6);
  ctx.lineTo(36, -2 + shock * 14);
  ctx.stroke();

  // Spear shaft & knapped stone tip
  ctx.save();
  ctx.translate(34, shock * 14);
  ctx.rotate(spearTilt);
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  jitterSeg(ctx, -46, 0, 74, 0, seed + 51, 1.0, 18);
  ctx.stroke();
  // Pale flint leaf tip
  ctx.fillStyle = PAL.kaolin;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(72, 0);
  ctx.lineTo(66, -5);
  ctx.lineTo(88, 0);
  ctx.lineTo(66, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Head + plumed Tassili headdress (snaps around to stare at the pelican!)
  ctx.save();
  ctx.translate(0, -124);
  ctx.scale(trackLook, 1);
  ctx.rotate(-0.18 * shock);

  ctx.fillStyle = pigment;
  ctx.beginPath();
  ctx.ellipse(2, 0, 10.5, 11.8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Plumed hair tufts
  ctx.strokeStyle = PAL.kaolin;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-4, -10);
  ctx.quadraticCurveTo(-16, -22, -22, -16);
  ctx.moveTo(0, -11);
  ctx.quadraticCurveTo(-6, -28, -14, -27);
  ctx.stroke();

  // Astonished wide dot-eye & tiny 'o' mouth!
  ctx.fillStyle = PAL.kaolin;
  ctx.beginPath();
  ctx.arc(6.5, -2, 2.0 + shock * 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.charcoal;
  ctx.beginPath();
  ctx.arc(7.3, -2, 1.0 + shock * 0.8, 0, Math.PI * 2);
  ctx.fill();

  if (shock > 0.38) {
    ctx.fillStyle = PAL.kaolin;
    ctx.beginPath();
    ctx.ellipse(8, 6, 2.2, 3.0 * shock, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Astonishment rock-scratched exclamation ticks & primitive "?! " glyph on hero watcher
  if (shock > 0.35) {
    ctx.save();
    ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.92 * shock);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -150);
    ctx.lineTo(-22, -166);
    ctx.moveTo(2, -156);
    ctx.lineTo(2, -174);
    ctx.moveTo(18, -148);
    ctx.lineTo(26, -164);
    ctx.stroke();

    if (isHero && shock > 0.55) {
      // Hand-drawn scratched primitive exclamation bar + dot floating above hero
      const pop = kit.easeOutBack(kit.clamp((shock - 0.55) / 0.35, 0, 1));
      ctx.translate(22, -196);
      ctx.scale(pop, pop);
      ctx.strokeStyle = PAL.charcoal;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      jitterSeg(ctx, 0, -24, 0, -2, seed + 77, 1.0, 9);
      ctx.stroke();
      ctx.strokeStyle = PAL.kaolin;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      jitterSeg(ctx, 0, -24, 0, -2, seed + 77, 1.0, 9);
      ctx.stroke();
      ctx.fillStyle = PAL.kaolin;
      ctx.strokeStyle = PAL.charcoal;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 7, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// Wooden spoked prehistoric wheel (rough hide tire, lashed sapling spokes)
function drawPrimitiveWheel(ctx, hub, r, angle, seed, kit) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer charcoal-hide rim (double uneven stroke)
  ctx.strokeStyle = kit.rgba(PAL.terracotta, 0.35);
  ctx.lineWidth = 12.5;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const wob = Math.sin(a * 7 + seed) * 1.6 + Math.cos(a * 5 + seed * 1.7) * 1.2;
    const px = Math.cos(a) * (r - 4.5 + wob);
    const py = Math.sin(a) * (r - 4.5 + wob);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Inner carved wood wheel ring
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 6.8;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const wob = Math.sin(a * 6 + seed * 0.8) * 1.1;
    const px = Math.cos(a) * (r - 5.2 + wob);
    const py = Math.sin(a) * (r - 5.2 + wob);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Dark charcoal outer hand-drawn outline
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const wob = Math.sin(a * 9 + seed * 1.2) * 1.3;
    const px = Math.cos(a) * (r - 2.0 + wob);
    const py = Math.sin(a) * (r - 2.0 + wob);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Rotating chunky lashed wooden spokes (8 unmistakable rotating spokes + bright notch)
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sx = Math.cos(a) * 9;
    const sy = Math.sin(a) * 9;
    const ex = Math.cos(a) * (r - 8);
    const ey = Math.sin(a) * (r - 8);
    drawMineralStroke(ctx, sx, sy, ex, ey, i === 0 ? 4.4 : 3.2, i === 0 ? PAL.kaolin : PAL.yellowOchre, seed + i * 19, kit, 1.1);
    drawMineralStroke(ctx, sx, sy, ex, ey, 1.3, PAL.charcoal, seed + i * 23, kit, 0.9);
  }
  // Kaolin hide-lashing wrap mark on spoke 0 for unmistakable rolling cue
  ctx.fillStyle = PAL.terracotta;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(r - 14, 0, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Chunky wooden hub with rawhide cross-lashing
  ctx.fillStyle = PAL.woodDark;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.kaolin;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLashing(ctx, pt, r, kit) {
  ctx.save();
  ctx.strokeStyle = PAL.kaolin;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pt.x - r, pt.y - r * 0.7);
  ctx.lineTo(pt.x + r, pt.y + r * 0.7);
  ctx.moveTo(pt.x + r, pt.y - r * 0.7);
  ctx.lineTo(pt.x - r, pt.y + r * 0.7);
  ctx.stroke();
  ctx.restore();
}

function drawPrimitivePedal(ctx, bb, pedal, isFar, s, seed, kit) {
  ctx.save();
  drawMineralStroke(ctx, bb.x, bb.y, pedal.x, pedal.y, 5.2 * s, isFar ? PAL.woodDark : PAL.amber, seed, kit, 0.9);
  drawMineralStroke(ctx, bb.x, bb.y, pedal.x, pedal.y, 1.5 * s, PAL.charcoal, seed + 5, kit, 0.7);
  ctx.fillStyle = isFar ? PAL.charcoal : PAL.woodDark;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.rect(pedal.x - 11 * s, pedal.y - 3 * s, 22 * s, 6.5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Avian reverse-joint legs locked strictly to pedals
function drawPrimitiveBirdLeg(ctx, leg, isFar, s, seed, kit) {
  const legCol = isFar ? PAL.amber : PAL.terracotta;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Feathered upper thigh tuck
  ctx.fillStyle = isFar ? PAL.kaolinShade : PAL.kaolin;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * s, leg.hip.y - 2 * s);
  ctx.quadraticCurveTo(leg.hip.x - 2 * s, leg.hip.y + 18 * s, kit.lerp(leg.hip.x, leg.ankle.x, 0.36), kit.lerp(leg.hip.y, leg.ankle.y, 0.36));
  ctx.quadraticCurveTo(leg.hip.x + 12 * s, leg.hip.y + 10 * s, leg.hip.x + 8 * s, leg.hip.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hip -> backward intertarsal ankle
  drawMineralStroke(ctx, leg.hip.x, leg.hip.y + 6 * s, leg.ankle.x, leg.ankle.y, 9.5 * s, PAL.charcoal, seed + 1, kit, 1.1);
  drawMineralStroke(ctx, leg.hip.x, leg.hip.y + 6 * s, leg.ankle.x, leg.ankle.y, 6.2 * s, legCol, seed + 2, kit, 0.9);

  // Backward ankle -> foot strictly locked to pedal
  drawMineralStroke(ctx, leg.ankle.x, leg.ankle.y, leg.foot.x, leg.foot.y - 1 * s, 7.8 * s, PAL.charcoal, seed + 3, kit, 1.0);
  drawMineralStroke(ctx, leg.ankle.x, leg.ankle.y, leg.foot.x, leg.foot.y - 1 * s, 4.8 * s, legCol, seed + 4, kit, 0.8);

  // Knobby ankle joint
  ctx.fillStyle = legCol;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.9 * s;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Splayed webbed foot
  ctx.fillStyle = legCol;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 1.9 * s;
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x - 1 * s, leg.foot.y - 7 * s, leg.foot.x + 13 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x + 2 * s, leg.foot.y + 5 * s, leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSaharaPelicanBike(ctx, pose, kit) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Smeared charcoal mineral ground shadow under bicycle
  ctx.save();
  const shY = Math.max(pose.rearGroundY, pose.frontGroundY);
  ctx.fillStyle = kit.rgba(PAL.wallDark, 0.34);
  ctx.beginPath();
  ctx.ellipse((b.rearContact.x + b.frontContact.x) * 0.5, shY + 4 * s, 102 * s, 9 * s, pose.slopeAngle, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far pedal & far reverse-joint leg
  drawPrimitivePedal(ctx, b.bb, b.pedalLeft, true, s, 401, kit);
  drawPrimitiveBirdLeg(ctx, p.legLeft, true, s, 411, kit);

  // Far wing gripping far handlebar
  ctx.save();
  ctx.fillStyle = PAL.kaolinShade;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Chunky wooden spoked wheels
  drawPrimitiveWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, 101, kit);
  drawPrimitiveWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, 202, kit);

  // Rope-drive chain loop & wooden chainring disc
  ctx.save();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.8 * s;
  ctx.setLineDash([5.5 * s, 3.5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = PAL.amber;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.wallDark;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sapling & rawhide bicycle diamond frame
  const drawPole = (a, c, w, seed) => {
    drawMineralStroke(ctx, a.x, a.y, c.x, c.y, (w + 3.2) * s, PAL.charcoal, seed + 1, kit, 1.3);
    drawMineralStroke(ctx, a.x, a.y, c.x, c.y, w * s, PAL.wood, seed, kit, 1.0);
    drawMineralStroke(ctx, a.x, a.y, c.x, c.y, w * 0.4 * s, PAL.yellowOchre, seed + 2, kit, 0.8);
  };
  drawPole(b.rearHub, b.bb, 5.2, 501);
  drawPole(b.rearHub, b.seatCluster, 4.6, 511);
  drawPole(b.bb, b.seatCluster, 5.8, 521);
  drawPole(b.seatCluster, b.headTop, 5.2, 531);
  drawPole(b.bb, b.headBottom, 6.0, 541);
  drawPole(b.headTop, b.headBottom, 6.2, 551);
  drawPole(b.headBottom, b.frontHub, 5.2, 561);

  // Rawhide joint lashings
  drawLashing(ctx, b.bb, 7.5 * s, kit);
  drawLashing(ctx, b.seatCluster, 6.2 * s, kit);
  drawLashing(ctx, b.headTop, 6.0 * s, kit);
  drawLashing(ctx, b.headBottom, 6.0 * s, kit);

  // Seatpost, curved horn/branch handlebar & leather hide saddle
  drawPole(b.seatCluster, b.seatPostTop, 4.4, 571);
  drawPole(b.headTop, b.stemTop, 4.6, 581);
  drawMineralStroke(ctx, b.stemTop.x, b.stemTop.y, b.handlebarGrip.x, b.handlebarGrip.y, 7.0 * s, PAL.charcoal, 591, kit, 1.2);
  drawMineralStroke(ctx, b.stemTop.x, b.stemTop.y, b.handlebarGrip.x, b.handlebarGrip.y, 4.2 * s, PAL.kaolin, 592, kit, 1.0);
  drawMineralStroke(ctx, b.handlebarGrip.x, b.handlebarGrip.y, b.handlebarTip.x, b.handlebarTip.y, 6.2 * s, PAL.terracotta, 593, kit, 0.9);

  // Hide saddle
  ctx.fillStyle = PAL.redOchre;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tail feathers (mineral kaolin/ochre/charcoal strokes)
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.fillStyle = i % 2 === 0 ? PAL.kaolin : PAL.yellowOchre;
    ctx.strokeStyle = PAL.charcoal;
    ctx.lineWidth = 2.1 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(kit.lerp(p.tailBase.x, tip.x, 0.5), kit.lerp(p.tailBase.y, tip.y, 0.5) - 5 * s, tip.x, tip.y);
    ctx.quadraticCurveTo(kit.lerp(p.tailBase.x, tip.x, 0.45), kit.lerp(p.tailBase.y, tip.y, 0.45) + 7 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Pelican body, S-neck & head in stippled kaolin & ochre mineral pigment
  ctx.save();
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

  ctx.fillStyle = PAL.kaolin;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Ochre pigment belly shading & mineral dot stippling
  ctx.fillStyle = kit.rgba(PAL.yellowOchre, 0.42);
  ctx.beginPath();
  ctx.ellipse(p.belly.x - 10 * s, p.belly.y + 14 * s, 46 * s, 26 * s, -0.15, 0, Math.PI * 2);
  ctx.fill();
  drawStippleCluster(ctx, p.belly.x, p.belly.y - 4 * s, 44 * s, 26 * s, 32, PAL.terracotta, 601, kit, 1.0, 2.3);
  drawStippleCluster(ctx, p.neckMid.x - 2 * s, p.neckMid.y, 18 * s, 26 * s, 16, PAL.amber, 602, kit, 0.9, 2.0);
  // Primitive painted chest band stripe
  ctx.strokeStyle = PAL.terracotta;
  ctx.lineWidth = 3.6 * s;
  ctx.beginPath();
  ctx.moveTo(p.neckBase.x - 18 * s, p.neckBase.y + 10 * s);
  ctx.quadraticCurveTo(p.breast.x - 6 * s, p.breast.y, p.breast.x + 14 * s, p.breast.y - 4 * s);
  ctx.stroke();
  ctx.restore();

  // Rough uneven primitive charcoal outer stroke
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 3.6 * s;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = kit.rgba(PAL.redOchre, 0.42);
  ctx.lineWidth = 6.2 * s;
  ctx.stroke();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.8 * s;
  ctx.stroke();
  ctx.restore();

  // Pouch & hooked bill (terracotta + yellow ochre mineral washes)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s, p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PAL.terracotta;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawStippleCluster(ctx, p.pouchMid.x, p.pouchMid.y - 8 * s, 28 * s, 14 * s, 18, PAL.yellowOchre, 610, kit, 1.0, 2.2);
  ctx.restore();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.7 * s;
  ctx.stroke();

  // Upper hooked mandible
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PAL.yellowOchre;
  ctx.fill();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.8 * s;
  ctx.stroke();
  ctx.restore();

  // Bold primitive alert dot-eye
  ctx.fillStyle = PAL.kaolin;
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 5.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.charcoal;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Near folded wing with charcoal primary feathers & ochre stipple
  ctx.save();
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = PAL.kaolin;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Bold terracotta shoulder mark & charcoal wingtip
  ctx.fillStyle = PAL.charcoal;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22 * s, w.shoulder.y + 14 * s);
  ctx.quadraticCurveTo(w.elbow.x - 10 * s, w.elbow.y + 4 * s, w.elbow.x + 2 * s, w.elbow.y + 3 * s);
  ctx.lineTo(w.shoulder.x - 32 * s, w.shoulder.y + 28 * s);
  ctx.closePath();
  ctx.fill();
  drawStippleCluster(ctx, w.elbow.x - 4 * s, w.elbow.y - 4 * s, 18 * s, 10 * s, 12, PAL.terracotta, 620, kit, 1.0, 2.2);
  ctx.restore();
  ctx.strokeStyle = PAL.charcoal;
  ctx.lineWidth = 2.8 * s;
  ctx.stroke();
  ctx.restore();

  // Near avian reverse-joint leg & pedal
  drawPrimitiveBirdLeg(ctx, p.legRight, false, s, 421, kit);
  drawPrimitivePedal(ctx, b.bb, b.pedalRight, false, s, 431, kit);

  ctx.restore();
}

// Etched stone-tablet title card pinned safely at top-left
function drawStoneTabletTitle(ctx, env, kit) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const x = env.minX + 42;
  const y = 36;
  const w = 312;
  const h = 114;

  // Chiseled outer shadow
  ctx.fillStyle = kit.rgba(PAL.wallDark, 0.42);
  kit.wobbleClosedPoly(ctx, [
    { x: x + 6, y: y + 7 },
    { x: x + w + 5, y: y + 9 },
    { x: x + w + 3, y: y + h + 6 },
    { x: x + 4, y: y + h + 8 },
  ], { amp: 2.8, segLen: 24, seed: 801, fill: true, stroke: false });

  // Carved sandstone tablet slab
  ctx.fillStyle = 'rgba(54, 30, 18, 0.84)';
  ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.72);
  ctx.lineWidth = 2.6;
  kit.wobbleClosedPoly(ctx, [
    { x: x + 3, y: y + 2 },
    { x: x + w - 2, y: y + 4 },
    { x: x + w - 4, y: y + h - 2 },
    { x: x + 1, y: y + h - 3 },
  ], { amp: 2.2, segLen: 26, seed: 802, fill: true, stroke: true });

  // Inner etched terracotta border
  ctx.strokeStyle = kit.rgba(PAL.terracotta, 0.85);
  ctx.lineWidth = 1.6;
  kit.wobbleClosedPoly(ctx, [
    { x: x + 11, y: y + 10 },
    { x: x + w - 10, y: y + 11 },
    { x: x + w - 12, y: y + h - 10 },
    { x: x + 10, y: y + h - 11 },
  ], { amp: 1.2, segLen: 24, seed: 803, fill: false, stroke: true });

  // Tiny etched solar dot accent bar
  ctx.fillStyle = PAL.yellowOchre;
  ctx.beginPath();
  ctx.arc(x + 28, y + 32, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.terracotta;
  ctx.beginPath();
  ctx.arc(x + 28, y + 32, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PAL.yellowOchre;
  ctx.font = '700 16px Georgia, "Microsoft YaHei", serif';
  ctx.fillText(`01 · ${ERA}`, x + 44, y + 23);

  ctx.fillStyle = PAL.kaolin;
  ctx.font = '700 32px "Microsoft YaHei", "SimSun", serif';
  ctx.fillText(ZH, x + 24, y + 46);

  ctx.fillStyle = kit.rgba(PAL.kaolin, 0.82);
  ctx.font = '500 16px Georgia, "Segoe UI", serif';
  ctx.fillText(EN, x + 25, y + 84);

  ctx.restore();
}

// World-anchored deterministic rock shelter population
const HERD_SPEC = [
  // Far-left entry panel figures
  { kind: 'herdsman', x: -860, scale: 0.92, facing: 1, pigment: PAL.terracotta, seed: 11, hasBow: true },
  { kind: 'cattle', x: -640, scale: 0.95, facing: 1, coat: 'red', seed: 12 },
  { kind: 'cattle', x: -460, scale: 0.88, facing: -1, coat: 'piebald', seed: 13 },
  { kind: 'herdsman', x: -240, scale: 0.98, facing: 1, pigment: PAL.charcoal, seed: 14, hasBow: false },
  { kind: 'cattle', x: -40, scale: 0.96, facing: 1, coat: 'dark', seed: 15 },
  // Center hero bar-1 reaction tableau!
  { kind: 'cattle', x: 240, scale: 1.06, facing: 1, coat: 'piebald', seed: 21 },
  { kind: 'herdsman', x: 420, scale: 1.08, facing: 1, pigment: PAL.terracotta, seed: 22, hasBow: true, isHero: true },
  { kind: 'cattle', x: 640, scale: 1.02, facing: -1, coat: 'red', seed: 23 },
  { kind: 'herdsman', x: 820, scale: 1.04, facing: -1, pigment: PAL.charcoal, seed: 24, hasBow: false, isHero: true },
  { kind: 'cattle', x: 1020, scale: 0.96, facing: 1, coat: 'piebald', seed: 25 },
  // Right exit panel figures
  { kind: 'herdsman', x: 1260, scale: 0.96, facing: -1, pigment: PAL.redOchre, seed: 31, hasBow: true },
  { kind: 'cattle', x: 1460, scale: 0.94, facing: 1, coat: 'dark', seed: 32 },
  { kind: 'cattle', x: 1680, scale: 0.98, facing: -1, coat: 'red', seed: 33 },
  { kind: 'herdsman', x: 1920, scale: 0.94, facing: -1, pigment: PAL.charcoal, seed: 34, hasBow: false },
];

export const scene = {
  id: ID,
  index: INDEX,
  zh: ZH,
  en: EN,
  era: ERA,

  render(ctx, env) {
    const { kit, pose, local, groundY } = env;
    const pelicanX = pose.centerX;

    // Guaranteed full-bleed base sandstone coat (prevents any seam on overhang)
    ctx.fillStyle = PAL.wallBase;
    ctx.fillRect(-1800, -40, 4600, 1080);

    // 1. FAR PARALLAX (0.38x) — weathered ochre sandstone cave wall, solar totems, cracks, handprints
    kit.drawParallaxLayer(ctx, env, 0.38, (pCtx, b) => {
      const rockTex = kit.createRockWallTexture(512, 512, {
        seed: 1011,
        baseColor: PAL.wallBase,
        cracks: 10,
      });
      kit.tileTexture(pCtx, rockTex, b.minX, -20, b.width, 1040, 1.0, 0, 0);

      // Subtle warm sunlit wash sweeping diagonally across cave wall
      const sunGrad = pCtx.createLinearGradient(b.minX, 0, b.maxX, 760);
      sunGrad.addColorStop(0, kit.rgba(PAL.wallDark, 0.28));
      sunGrad.addColorStop(0.32, kit.rgba(PAL.wallLight, 0.22));
      sunGrad.addColorStop(0.64, kit.rgba(PAL.wallShade, 0.14));
      sunGrad.addColorStop(1, kit.rgba(PAL.wallDark, 0.32));
      pCtx.fillStyle = sunGrad;
      pCtx.fillRect(b.minX, -20, b.width, 1040);

      // Faint prehistoric ghost layer (palimpsest giraffes & wavy river lines)
      for (let gx = -900; gx <= 1900; gx += 520) {
        drawGhostGiraffe(pCtx, gx + 120, 560, 1.15, gx % 1040 === 0, kit);
      }

      // Wavy mineral river/serpent bands across mid-wall
      pCtx.save();
      pCtx.strokeStyle = kit.rgba(PAL.kaolin, 0.18);
      pCtx.lineWidth = 6;
      pCtx.lineCap = 'round';
      for (let row = 0; row < 2; row++) {
        pCtx.beginPath();
        const ry = 350 + row * 120;
        for (let wx = b.minX; wx <= b.maxX; wx += 42) {
          const wy = ry + Math.sin(wx * 0.014 + row * 2.1) * 18;
          if (wx === b.minX) pCtx.moveTo(wx, wy);
          else pCtx.lineTo(wx, wy);
        }
        pCtx.stroke();
      }
      pCtx.restore();

      // Faded solar totems across the rock wall
      const totems = [
        [-680, 290, 56, 701],
        [-110, 250, 66, 702],
        [520, 240, 74, 703],
        [1140, 275, 62, 704],
        [1680, 255, 58, 705],
      ];
      for (const [tx, ty, tr, tseed] of totems) {
        drawSolarTotem(pCtx, tx, ty, tr, tseed, kit);
      }

      // Ancient handprint stencils near the rock shelter dado
      const hands = [
        [-420, 420, 0.85, -0.25, PAL.terracotta],
        [190, 390, 0.92, 0.18, PAL.redOchre],
        [285, 445, 0.78, -0.1, PAL.terracotta],
        [835, 360, 0.9, 0.22, PAL.redOchre],
        [1360, 430, 0.88, -0.18, PAL.terracotta],
      ];
      for (const [hx, hy, hs, hr, hc] of hands) {
        drawHandStencil(pCtx, hx, hy, hs, hr, hc, 0.56, kit);
      }

      // Vertical desert-varnish mineral rain streaks
      const streakRng = kit.rngFrom(909);
      for (let sx = Math.floor(b.minX / 120) * 120; sx < b.maxX; sx += 120) {
        const px = sx + streakRng.range(-25, 25);
        const sh = streakRng.float(240, 560);
        const g = pCtx.createLinearGradient(0, 0, 0, sh);
        g.addColorStop(0, kit.rgba(PAL.wallDark, streakRng.float(0.14, 0.3)));
        g.addColorStop(1, kit.rgba(PAL.wallDark, 0));
        pCtx.fillStyle = g;
        pCtx.fillRect(px, 0, streakRng.float(10, 32), sh);
      }

      // Large concave sandstone fissure cracks
      for (let cx = -840; cx <= 1880; cx += 450) {
        drawRockFissure(pCtx, cx, 0, 760, 1200 + cx, kit);
      }

      // Concave overhanging rock-shelter ceiling shadow
      const roofGrad = pCtx.createLinearGradient(0, 0, 0, 210);
      roofGrad.addColorStop(0, kit.rgba(PAL.wallDark, 0.66));
      roofGrad.addColorStop(0.55, kit.rgba(PAL.wallDark, 0.18));
      roofGrad.addColorStop(1, kit.rgba(PAL.wallDark, 0));
      pCtx.fillStyle = roofGrad;
      pCtx.fillRect(b.minX, -20, b.width, 230);
    }, { bleed: 440 });

    // 2. MIDGROUND ROCK RIDGE & HERDSMEN / CATTLE (1.0x world-locked, full bleed)
    ctx.save();
    // Distant rock ledge silhouette behind figures
    ctx.fillStyle = kit.rgba(PAL.wallShade, 0.38);
    ctx.beginPath();
    ctx.moveTo(-1650, groundY + 10);
    for (let x = -1650; x <= 2550; x += 90) {
      const hy = 695 + Math.sin(x * 0.0042) * 34 + Math.cos(x * 0.011) * 14;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(2550, groundY + 10);
    ctx.closePath();
    ctx.fill();

    // Soft rock strata line along ridge top
    ctx.strokeStyle = kit.rgba(PAL.kaolin, 0.2);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = -1650; x <= 2550; x += 90) {
      const hy = 695 + Math.sin(x * 0.0042) * 34 + Math.cos(x * 0.011) * 14;
      if (x === -1650) ctx.moveTo(x, hy);
      else ctx.lineTo(x, hy);
    }
    ctx.stroke();
    ctx.restore();

    // Draw prehistoric herdsmen & horned cattle (reacting with stunned disbelief as pelican passes!)
    const standY = groundY - 42;
    for (let i = 0; i < HERD_SPEC.length; i++) {
      const spec = HERD_SPEC[i];
      if (spec.kind === 'cattle') {
        drawTassiliCattle(ctx, { ...spec, y: standY }, pelicanX, local, kit);
      } else {
        drawTassiliHerdsman(ctx, { ...spec, y: standY }, pelicanX, local, kit);
      }
    }

    // 3. GROUND — undulating reddish-brown rock strata & smeared mineral-pigment trail (GROUND_Y = 842)
    ctx.save();
    // Main reddish-brown trail shelf extending down past canvas bottom
    ctx.fillStyle = PAL.dustTrail;
    ctx.beginPath();
    ctx.moveTo(-1650, groundY - 4);
    for (let x = -1650; x <= 2550; x += 64) {
      const wave = Math.sin(x * 0.012) * 2.2 + Math.cos(x * 0.031) * 1.4;
      ctx.lineTo(x, groundY + wave - 2);
    }
    ctx.lineTo(2550, 1040);
    ctx.lineTo(-1650, 1040);
    ctx.closePath();
    ctx.fill();

    // Smeared ochre-pigment geological strata layers
    const strataBands = [
      { dy: 16, h: 28, col: PAL.strataMid, amp: 5 },
      { dy: 50, h: 36, col: PAL.strataDark, amp: 8 },
      { dy: 96, h: 64, col: PAL.wallDark, amp: 10 },
    ];
    for (let s = 0; s < strataBands.length; s++) {
      const band = strataBands[s];
      ctx.fillStyle = band.col;
      ctx.beginPath();
      ctx.moveTo(-1650, groundY + band.dy);
      for (let x = -1650; x <= 2550; x += 80) {
        const yOff = Math.sin(x * 0.009 + s * 1.9) * band.amp + Math.cos(x * 0.023 + s) * (band.amp * 0.45);
        ctx.lineTo(x, groundY + band.dy + yOff);
      }
      ctx.lineTo(2550, 1040);
      ctx.lineTo(-1650, 1040);
      ctx.closePath();
      ctx.fill();
    }

    // Contact pigment line directly at GROUND_Y so wheels ground clearly
    ctx.strokeStyle = PAL.charcoal;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    jitterSeg(ctx, -1650, groundY + 1, 2550, groundY + 1, 901, 1.5, 42);
    ctx.stroke();

    // Tactile dusty speckles, ochre smudges, and rounded sandstone pebbles (1.0x world-locked!)
    const pebbleRng = kit.rngFrom(4044);
    for (let x = -1600; x <= 2500; x += 28) {
      const px = x + pebbleRng.range(-10, 10);
      const py = groundY + pebbleRng.float(4, 48);
      const rx = pebbleRng.float(2.4, 7.8);
      const ry = pebbleRng.float(1.6, 4.2);
      ctx.fillStyle = pebbleRng.pick([PAL.kaolinShade, PAL.amber, PAL.charcoal, PAL.wallLight]);
      ctx.globalAlpha = pebbleRng.float(0.32, 0.72);
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, pebbleRng.range(-0.3, 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Fine gritty stipple band along wheel rolling track
    for (let x = -1550; x <= 2450; x += 120) {
      drawStippleCluster(ctx, x, groundY + 14, 56, 12, 16, kit.rgba(PAL.kaolin, 0.25), 5000 + x, kit, 0.9, 2.0);
    }
    ctx.restore();

    // Small ochre dust puffs kicked behind the rear wheel
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const phase = (((local * 4.5 + i * 0.17) % 1) + 1) % 1;
      const dx = -phase * 92;
      const dy = -phase * 28 - Math.sin(phase * Math.PI) * 14;
      ctx.fillStyle = kit.rgba(PAL.kaolin, (1 - phase) * 0.42);
      ctx.beginPath();
      ctx.arc(pose.bike.rearContact.x + dx - 10, groundY - 4 + dy, Math.max(0.1, 4 + phase * 11), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. HERO PELICAN & WOODEN BICYCLE (Tassili mineral pigment redraw!)
    drawSaharaPelicanBike(ctx, pose, kit);

    // Subtle rock-dust patina overlay across the entire world scene (unifies pelican onto rock!)
    ctx.save();
    for (let sx = Math.floor((pelicanX - 180) / 140) * 140; sx <= pelicanX + 200; sx += 140) {
      drawStippleCluster(ctx, sx, groundY - 120, 90, 120, 12, kit.rgba(PAL.wallBase, 0.12), 7777 + sx, kit, 0.8, 1.8);
    }
    ctx.restore();

    // 5. Crisp etched stone-tablet title card
    drawStoneTabletTitle(ctx, env, kit);
  },
};

export default scene;
