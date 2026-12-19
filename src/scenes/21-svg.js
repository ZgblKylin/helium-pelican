// Scene 21: 现代极简 SVG 矢量与代码线框 / Minimalist SVG & Wireframe / 2020s
// Crowning finale masterpiece of 《鹈鹕测试》.
// Dark sleek IDE canvas with world-scrolling coordinate grid, rulers, cyan baseline at GROUND_Y=842,
// live-typed syntax-highlighted SVG code echoing exact rig coordinates, and a luminous vertical
// scanline sweeping left-to-right to reveal ultra-refined minimalist editorial vector art!
// Aligns seamlessly with Outro's #1f7a8c road-bike crossing & cyan baseline at GROUND_Y=842.
// Zero Math.random(), zero real brand logos/icons.

import {
  GROUND_Y,
  LOGIC_H,
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  SCENE_DUR,
} from '../beat.js';
import {
  clamp,
  lerp,
  wrap,
  smoothstep,
  smootherstep,
  safeRoundRect,
  withClip,
  drawTitleCard,
} from '../kit/index.js';

const FONT_ZH = '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
const FONT_MONO = 'Consolas, "Cascadia Code", "SF Mono", "Courier New", monospace';

// World-space bleed bounds covering full scroll travel, Outro overhang (local 6..9), & punch zoom
const BLEED_MIN_X = -1600;
const BLEED_MAX_X = 3200;
const BLEED_W = BLEED_MAX_X - BLEED_MIN_X;

// Cyan palette matched cleanly to Outro's baseline rgba(74, 216, 232, ...)
const CYAN_LINE = '#4ad8e8';
const CYAN_BRIGHT = '#38e8ff';
const CORAL_NODE = '#ff6b81';

function r1(n) {
  return Math.round(n * 10) / 10;
}

function r0(n) {
  return Math.round(n);
}

function deg(rad) {
  return Math.round(wrap((rad * 180) / Math.PI, 360));
}

function sampleCubic(p0, p1, p2, p3, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push({
      x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
      y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
    });
  }
  return pts;
}

function sampleQuad(p0, p1, p2, steps = 14) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push({
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    });
  }
  return pts;
}

function strokePartialPolyline(ctx, pts, progress, showNib = true) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.002 || pts.length < 2) return;
  const maxIdx = (pts.length - 1) * p;
  const full = Math.floor(maxIdx);
  const frac = maxIdx - full;

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i <= full; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  let tipX = pts[full].x;
  let tipY = pts[full].y;
  if (full < pts.length - 1 && frac > 0.001) {
    tipX = lerp(pts[full].x, pts[full + 1].x, frac);
    tipY = lerp(pts[full].y, pts[full + 1].y, frac);
    ctx.lineTo(tipX, tipY);
  }
  ctx.stroke();

  if (showNib && p < 0.995) {
    ctx.save();
    ctx.fillStyle = '#e6fbff';
    ctx.shadowColor = CYAN_BRIGHT;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function strokePartialLine(ctx, a, b, progress, showNib = false) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.002) return;
  const tx = lerp(a.x, b.x, p);
  const ty = lerp(a.y, b.y, p);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  if (showNib && p < 0.995) {
    ctx.save();
    ctx.fillStyle = '#e6fbff';
    ctx.beginPath();
    ctx.arc(tx, ty, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function computeJointAngleDeg(hip, ankle, foot) {
  const v1x = hip.x - ankle.x;
  const v1y = hip.y - ankle.y;
  const v2x = foot.x - ankle.x;
  const v2y = foot.y - ankle.y;
  const m = (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y)) || 1;
  const cosA = clamp((v1x * v2x + v1y * v2y) / m, -1, 1);
  return Math.round((Math.acos(cosA) * 180) / Math.PI);
}

// ---------- Layer 1-3: Dark IDE Canvas, World Grid, Rulers & Cyan Baseline ----------

function drawWorldCanvasAndGrid(ctx, pose, safeLocal, dx) {
  // Visible world range snapped generously outside screen + punch zoom
  const visMinX = Math.max(BLEED_MIN_X, LOGIC_MIN_X - dx - 160);
  const visMaxX = Math.min(BLEED_MAX_X, LOGIC_MAX_X - dx + 160);
  const snapDown = (v, step) => Math.floor(v / step) * step;
  const snapUp = (v, step) => Math.ceil(v / step) * step;

  // 1. Sleek dark IDE canvas above GROUND_Y = 842 (harmonizes smoothly into Outro's #14171e..#1d212a)
  const bg = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  bg.addColorStop(0, '#0b1117');
  bg.addColorStop(0.42, '#0e1722');
  bg.addColorStop(0.84, '#101923');
  bg.addColorStop(1, '#121c27');
  ctx.fillStyle = bg;
  ctx.fillRect(BLEED_MIN_X, -40, BLEED_W, GROUND_Y + 40);

  // Subtle dark floor below GROUND_Y = 842 (aligned cleanly with Outro wainscot #12151b)
  const floorBg = ctx.createLinearGradient(0, GROUND_Y, 0, LOGIC_H + 40);
  floorBg.addColorStop(0, '#0e141c');
  floorBg.addColorStop(1, '#090e14');
  ctx.fillStyle = floorBg;
  ctx.fillRect(BLEED_MIN_X, GROUND_Y, BLEED_W, LOGIC_H - GROUND_Y + 40);

  // Soft studio radial backlight following centered pelican hero
  const aura = ctx.createRadialGradient(pose.centerX, GROUND_Y - 165, 24, pose.centerX, GROUND_Y - 150, 460);
  aura.addColorStop(0, 'rgba(56, 232, 255, 0.11)');
  aura.addColorStop(0.42, 'rgba(28, 128, 162, 0.055)');
  aura.addColorStop(1, 'rgba(11, 17, 23, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(pose.centerX - 480, 120, 960, 740);

  // 2. Crisp fine world-space coordinate gridlines (1.0x scroll!)
  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.055)';
  ctx.beginPath();
  for (let x = snapDown(visMinX, 80); x <= snapUp(visMaxX, 80); x += 80) {
    ctx.moveTo(x, 60);
    ctx.lineTo(x, GROUND_Y);
  }
  for (let y = 80; y < GROUND_Y; y += 80) {
    ctx.moveTo(visMinX, y);
    ctx.lineTo(visMaxX, y);
  }
  ctx.stroke();

  // Major blueprint architectural lines every 240px
  ctx.strokeStyle = 'rgba(56, 232, 255, 0.11)';
  ctx.beginPath();
  for (let x = snapDown(visMinX, 240); x <= snapUp(visMaxX, 240); x += 240) {
    ctx.moveTo(x, 60);
    ctx.lineTo(x, GROUND_Y);
  }
  for (let y = 160; y < GROUND_Y; y += 240) {
    ctx.moveTo(visMinX, y);
    ctx.lineTo(visMaxX, y);
  }
  ctx.stroke();

  // Subtle cyan coordinate dot matrix (every 40px)
  ctx.fillStyle = 'rgba(92, 224, 248, 0.16)';
  for (let x = snapDown(visMinX, 40); x <= snapUp(visMaxX, 40); x += 40) {
    for (let y = 80; y < GROUND_Y; y += 40) {
      ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    }
  }

  // Tiny '+' crosshairs at major intersections
  ctx.strokeStyle = 'rgba(84, 232, 255, 0.25)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  for (let x = snapDown(visMinX, 240); x <= snapUp(visMaxX, 240); x += 240) {
    for (let y = 160; y < GROUND_Y; y += 240) {
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
    }
  }
  ctx.stroke();

  // Subtle dashed axle guide line at hub height (y = GROUND_Y - 56 = 786)
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.12)';
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN_X, GROUND_Y - 56);
  ctx.lineTo(BLEED_MAX_X, GROUND_Y - 56);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle perspective drafting marks below GROUND_Y = 842
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.08)';
  ctx.beginPath();
  for (let x = snapDown(visMinX, 40); x <= snapUp(visMaxX, 40); x += 40) {
    const major = x % 200 === 0;
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x, GROUND_Y + (major ? 14 : 7));
  }
  ctx.stroke();
  ctx.restore();

  // 3. Top world-space horizontal ruler track (ticks scroll smoothly at 1.0x!)
  ctx.save();
  ctx.fillStyle = 'rgba(9, 14, 20, 0.88)';
  ctx.fillRect(BLEED_MIN_X, 36, BLEED_W, 24);
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN_X, 60);
  ctx.lineTo(BLEED_MAX_X, 60);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 198, 224, 0.34)';
  ctx.fillStyle = 'rgba(150, 212, 235, 0.62)';
  ctx.font = `500 10.5px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (let x = snapDown(visMinX, 20); x <= snapUp(visMaxX, 20); x += 20) {
    const isMajor = x % 200 === 0;
    const isMid = x % 100 === 0;
    const tickTop = isMajor ? 40 : isMid ? 47 : 53;
    ctx.beginPath();
    ctx.moveTo(x, tickTop);
    ctx.lineTo(x, 60);
    ctx.stroke();
    if (isMajor) {
      ctx.fillText(`${x}`, x + 4, 39);
    }
  }
  ctx.restore();

  // 4. Glowing cyan vector horizontal baseline at GROUND_Y = 842 (EXACT 2.6px match to Outro!)
  const settleMix = smoothstep(4.6, 5.9, safeLocal);
  ctx.save();
  // Soft atmospheric underglow fades slightly near crossing to settle seamlessly into Outro
  ctx.strokeStyle = `rgba(56, 232, 255, ${(lerp(0.24, 0.12, settleMix)).toFixed(3)})`;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN_X, GROUND_Y);
  ctx.lineTo(BLEED_MAX_X, GROUND_Y);
  ctx.stroke();

  // Primary crisp cyan baseline vector (exact 2.6px stroke matching Outro!)
  ctx.strokeStyle = `rgba(74, 216, 232, ${(lerp(0.95, 0.85, settleMix)).toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(BLEED_MIN_X, GROUND_Y);
  ctx.lineTo(BLEED_MAX_X, GROUND_Y);
  ctx.stroke();

  // World-space anchor square nodes every 200px along GROUND_Y
  const nodeAlpha = lerp(0.92, 0.45, settleMix);
  ctx.globalAlpha = nodeAlpha;
  ctx.font = `500 10.5px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let x = snapDown(visMinX, 200); x <= snapUp(visMaxX, 200); x += 200) {
    ctx.fillStyle = '#0b1117';
    ctx.strokeStyle = CYAN_LINE;
    ctx.lineWidth = 1.6;
    ctx.fillRect(x - 3.5, GROUND_Y - 3.5, 7, 7);
    ctx.strokeRect(x - 3.5, GROUND_Y - 3.5, 7, 7);
    ctx.fillStyle = 'rgba(116, 222, 240, 0.72)';
    ctx.fillText(`x:${x} · y:842`, x, GROUND_Y + 18);
  }
  ctx.restore();
}

// ---------- Layer 4: Exquisite Minimalist Editorial Vector Pelican & Bike ----------

function drawEditorialWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Subtle rim outer ambient reflection
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Matte obsidian tire
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.4, 0, Math.PI * 2);
  ctx.strokeStyle = '#151b23';
  ctx.lineWidth = 7.4;
  ctx.stroke();

  // Satin edge tire highlight
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = 'rgba(220, 238, 252, 0.28)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Brushed metallic slate-silver rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 8.6, 0, Math.PI * 2);
  ctx.strokeStyle = '#9db0c2';
  ctx.lineWidth = 3.0;
  ctx.stroke();

  // Crisp precision cyan inner anodized pinstripe
  ctx.beginPath();
  ctx.arc(0, 0, r - 10.6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.65)';
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // 16 precision crossed metallic spokes + brass valve stem
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(214, 228, 240, 0.78)';
  ctx.lineWidth = 1.05;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.22;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 6.2, Math.sin(a + tang) * 6.2);
    ctx.lineTo(Math.cos(a) * (r - 10.5), Math.sin(a) * (r - 10.5));
    ctx.stroke();
  }
  // Warm brass valve stem rotation cue
  ctx.strokeStyle = '#e8bd62';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(r - 10.5, 0);
  ctx.lineTo(r - 17.5, 0);
  ctx.stroke();
  ctx.restore();

  // Precision machined hub flange & brass cap
  ctx.beginPath();
  ctx.arc(0, 0, 6.6, 0, Math.PI * 2);
  ctx.fillStyle = '#25313e';
  ctx.fill();
  ctx.strokeStyle = '#b9cbd9';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#e8bd62';
  ctx.fill();

  ctx.restore();
}

function drawEditorialLeg(ctx, leg, isFar) {
  const strokeDark = '#11161c';
  const fillCol = isFar ? '#b56e28' : '#e0913d';
  const hiCol = '#f7be72';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Sculpted thigh feather tuck
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10, leg.hip.y - 2);
  ctx.quadraticCurveTo(leg.hip.x - 3, leg.hip.y + 18, lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34));
  ctx.quadraticCurveTo(leg.hip.x + 12, leg.hip.y + 12, leg.hip.x + 8, leg.hip.y - 4);
  ctx.closePath();
  ctx.fillStyle = isFar ? '#c4ccd6' : '#f7f3ea';
  ctx.fill();
  ctx.strokeStyle = strokeDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Tibiotarsus -> backward avian ankle -> tarsometatarsus -> webbed foot
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 8);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.strokeStyle = strokeDark;
  ctx.lineWidth = 9.4;
  ctx.stroke();
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 6.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2);
  ctx.strokeStyle = strokeDark;
  ctx.lineWidth = 7.6;
  ctx.stroke();
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  if (!isFar) {
    ctx.strokeStyle = hiCol;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(leg.hip.x + 1.4, leg.hip.y + 9);
    ctx.lineTo(leg.ankle.x + 1.4, leg.ankle.y);
    ctx.stroke();
  }

  // Intertarsal ankle knuckle
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.3, 0, Math.PI * 2);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = strokeDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Crisp webbed foot gripping pedal
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x - 1, leg.foot.y - 7, leg.foot.x + 12, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x + 2, leg.foot.y + 5, leg.foot.x - 10, leg.foot.y + 1);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = strokeDark;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.restore();
}

function drawEditorialPedal(ctx, bb, pedal, isFar) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.strokeStyle = isFar ? '#495462' : '#96a5b5';
  ctx.lineWidth = 4.8;
  ctx.stroke();
  if (!isFar) {
    ctx.strokeStyle = '#dde6f0';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.fillStyle = isFar ? '#1e252e' : '#2a333e';
  safeRoundRect(ctx, pedal.x - 11, pedal.y - 2.6, 22, 5.6, 2.0);
  ctx.fill();
  ctx.strokeStyle = '#11161c';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawEditorialVectorPelican(ctx, pose) {
  const b = pose.bike;
  const p = pose.pelican;
  const ink = '#11161c';

  ctx.save();

  // Ground contact shadow + subtle glossy baseline reflection
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(pose.centerX, GROUND_Y + 3, 98, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const refl = ctx.createRadialGradient(pose.centerX, GROUND_Y + 6, 12, pose.centerX, GROUND_Y + 12, 110);
  refl.addColorStop(0, 'rgba(74, 216, 232, 0.14)');
  refl.addColorStop(1, 'rgba(74, 216, 232, 0)');
  ctx.fillStyle = refl;
  ctx.fillRect(pose.centerX - 115, GROUND_Y + 1, 230, 24);
  ctx.restore();

  // Far pedal & leg
  drawEditorialPedal(ctx, b.bb, b.pedalLeft, true);
  drawEditorialLeg(ctx, p.legLeft, true);

  // Far wing
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8, p.wingLeft.elbow.y - 6, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4, p.wingLeft.elbow.y + 8, p.wingLeft.shoulder.x - 8, p.wingLeft.shoulder.y + 12);
  ctx.closePath();
  ctx.fillStyle = '#c9d1dc';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Precision spoked metallic wheels
  drawEditorialWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawEditorialWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Chain & machined chainring
  ctx.save();
  ctx.strokeStyle = '#607080';
  ctx.lineWidth = 2.4;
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
  ctx.fillStyle = '#9aa9b8';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.4, 0, Math.PI * 2);
  ctx.fillStyle = '#202933';
  ctx.fill();
  ctx.restore();

  // Metallic teal-petrol road bike diamond frame (harmonized EXACTLY with Outro's #1f7a8c!)
  const frameGrad = ctx.createLinearGradient(b.rearHub.x, b.seatCluster.y, b.headTop.x, b.bb.y);
  frameGrad.addColorStop(0, '#145566');
  frameGrad.addColorStop(0.52, '#1f7a8c');
  frameGrad.addColorStop(1, '#319eb0');

  const drawFrameTube = (a, c, w) => {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.strokeStyle = ink;
    ctx.lineWidth = w + 2.5;
    ctx.stroke();
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(136, 232, 246, 0.56)';
    ctx.lineWidth = Math.max(0.9, w * 0.24);
    ctx.stroke();
  };

  drawFrameTube(b.rearHub, b.bb, 4.3);
  drawFrameTube(b.rearHub, b.seatCluster, 3.9);
  drawFrameTube(b.bb, b.seatCluster, 5.4);
  drawFrameTube(b.seatCluster, b.headTop, 4.8);
  drawFrameTube(b.bb, b.headBottom, 5.6);
  drawFrameTube(b.headTop, b.headBottom, 6.0);
  drawFrameTube(b.headBottom, b.frontHub, 4.8);

  // Brushed titanium seatpost & stem
  ctx.strokeStyle = '#c9d5e2';
  ctx.lineWidth = 4.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.stroke();

  // Sleek road handlebar & dark stitched leather bar tape
  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10, b.stemTop.y - 6, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = '#c8d4e0';
  ctx.lineWidth = 3.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(b.handlebarGrip.x + 2, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = '#5e3c24';
  ctx.lineWidth = 5.4;
  ctx.stroke();

  // Crisp brass bicycle bell
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3, 4.9, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#e7be58';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Sculpted saddle
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4.5, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 7.5, b.saddleRear.x + 4, b.saddleRear.y + 4.8);
  ctx.closePath();
  ctx.fillStyle = '#593620';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Tail feathers (layered matte ivory + cool slate shadow)
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12, p.tailBase.y + (i - 1.5) * 4.5);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5, p.tailBase.x + 8, p.tailBase.y + (i - 1.5) * 5.2 + 6);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? '#fbf7ef' : '#cdd5e0';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.35;
    ctx.stroke();
  }

  // Hero pelican silhouette (matte warm ivory + crisp editorial cool-slate cel shadow!)
  const traceBody = (c) => {
    c.beginPath();
    c.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
    c.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
    c.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
    c.lineTo(p.crestTips[0].x, p.crestTips[0].y);
    c.lineTo(p.crown.x + 2, p.crown.y + 3);
    c.quadraticCurveTo(p.head.x + 6, p.head.y - 14, p.beakBaseTop.x, p.beakBaseTop.y);
    c.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    c.bezierCurveTo(p.neckMid.x + 14, p.neckMid.y + 4, p.breast.x + 18, p.breast.y - 18, p.breast.x + 8, p.breast.y + 10);
    c.bezierCurveTo(p.belly.x + 20, p.belly.y + 24, p.pelvis.x - 10, p.pelvis.y + 18, p.tailBase.x + 4, p.tailBase.y + 14);
    c.closePath();
  };

  traceBody(ctx);
  const bodyGrad = ctx.createLinearGradient(p.head.x, p.head.y - 12, p.belly.x, p.belly.y + 22);
  bodyGrad.addColorStop(0, '#fffdf9');
  bodyGrad.addColorStop(0.66, '#f6f0e4');
  bodyGrad.addColorStop(1, '#dce0e6');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Crisp editorial cool-slate underside shadow plane clipped strictly inside body
  withClip(ctx, traceBody, (c) => {
    c.fillStyle = 'rgba(130, 148, 172, 0.28)';
    c.beginPath();
    c.moveTo(p.tailBase.x - 6, p.tailBase.y + 2);
    c.quadraticCurveTo(p.pelvis.x + 8, p.belly.y + 2, p.breast.x + 4, p.breast.y + 2);
    c.quadraticCurveTo(p.neckMid.x + 8, p.neckMid.y + 14, p.beakBaseBottom.x + 6, p.beakBaseBottom.y + 4);
    c.lineTo(p.beakBaseBottom.x + 28, p.belly.y + 42);
    c.lineTo(p.tailBase.x - 16, p.belly.y + 42);
    c.closePath();
    c.fill();

    // Subtle crisp cyan studio rim highlight along spine & back of neck
    c.strokeStyle = 'rgba(170, 240, 255, 0.58)';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(p.tailBase.x + 4, p.tailBase.y + 2);
    c.bezierCurveTo(p.back.x - 8, p.back.y - 2, p.shoulder.x - 6, p.shoulder.y - 6, p.neckBase.x - 6, p.neckBase.y - 4);
    c.bezierCurveTo(p.neckMid.x - 20, p.neckMid.y + 12, p.head.x - 20, p.head.y + 2, p.crown.x - 3, p.crown.y + 3);
    c.stroke();
  });

  // Razor-sharp outer editorial contour
  traceBody(ctx);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Supple matte coral-vermilion gular pouch
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8, p.pouchMid.y + 4, p.pouchMid.x + 16, p.pouchMid.y + 2, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const pouchGrad = ctx.createLinearGradient(p.pouchBack.x, p.beakBaseBottom.y, p.pouchMid.x, p.pouchMid.y);
  pouchGrad.addColorStop(0, '#f7bfa8');
  pouchGrad.addColorStop(0.55, '#f0927c');
  pouchGrad.addColorStop(1, '#d66d5a');
  ctx.fillStyle = pouchGrad;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Delicate editorial pouch rib curves
  ctx.strokeStyle = 'rgba(148, 66, 52, 0.34)';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 12, p.beakBaseBottom.y + 2);
  ctx.quadraticCurveTo(p.pouchMid.x - 10, p.pouchMid.y - 6, p.pouchMid.x + 6, p.pouchMid.y - 12);
  ctx.moveTo(p.beakBaseBottom.x + 26, p.beakBaseBottom.y + 1);
  ctx.quadraticCurveTo(p.pouchMid.x + 6, p.pouchMid.y - 10, p.pouchFront.x - 8, p.pouchFront.y - 2);
  ctx.stroke();

  // Sunlit ochre-gold upper mandible with razor highlight ridge
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6, p.beakTip.y + 3);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const billGrad = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakBaseBottom.x, p.beakBaseBottom.y + 12);
  billGrad.addColorStop(0, '#f0b646');
  billGrad.addColorStop(1, '#c97b28');
  ctx.fillStyle = billGrad;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.stroke();

  // Vermilion accent nail tip & highlight ridge
  ctx.beginPath();
  ctx.moveTo(p.beakTip.x - 7, p.beakTip.y - 0.5);
  ctx.quadraticCurveTo(p.beakTip.x + 2, p.beakTip.y + 1, p.beakNail.x, p.beakNail.y);
  ctx.quadraticCurveTo(p.beakTip.x - 1, p.beakTip.y + 4, p.beakTip.x - 7, p.beakTip.y + 2);
  ctx.closePath();
  ctx.fillStyle = '#d45a3e';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 4, p.beakBaseTop.y + 3.5);
  ctx.lineTo(p.beakTip.x - 8, p.beakTip.y + 1);
  ctx.strokeStyle = 'rgba(255, 246, 214, 0.78)';
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Dignified calm eye with golden orbital ring
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c14e';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.1, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#14171c';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.pupil.x - 0.8, p.pupil.y - 0.9, 0.95, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Near sculpted wing with deep charcoal-slate primary feather tips
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18, w.shoulder.y + 10);
  ctx.quadraticCurveTo(w.shoulder.x + 2, w.shoulder.y - 8, w.elbow.x + 12, w.elbow.y - 10);
  ctx.quadraticCurveTo(w.wrist.x + 6, w.wrist.y - 4, w.hand.x + 3, w.hand.y + 1);
  ctx.quadraticCurveTo(w.elbow.x - 8, w.elbow.y + 14, w.shoulder.x - 28, w.shoulder.y + 24);
  ctx.closePath();
  ctx.fillStyle = '#fbf7ee';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22, w.shoulder.y + 16);
  ctx.quadraticCurveTo(w.elbow.x - 12, w.elbow.y + 6, w.elbow.x - 2, w.elbow.y + 4);
  ctx.quadraticCurveTo(w.elbow.x - 8, w.elbow.y + 14, w.shoulder.x - 28, w.shoulder.y + 24);
  ctx.closePath();
  ctx.fillStyle = '#232c38';
  ctx.fill();

  ctx.strokeStyle = 'rgba(130, 146, 166, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 8, w.shoulder.y + 8);
  ctx.quadraticCurveTo(w.elbow.x - 4, w.elbow.y - 2, w.wrist.x - 4, w.wrist.y);
  ctx.moveTo(w.shoulder.x - 14, w.shoulder.y + 14);
  ctx.quadraticCurveTo(w.elbow.x - 6, w.elbow.y + 4, w.wrist.x - 8, w.wrist.y + 4);
  ctx.stroke();

  // Near leg & pedal
  drawEditorialLeg(ctx, p.legRight, false);
  drawEditorialPedal(ctx, b.bb, b.pedalRight, false);

  ctx.restore();
}

// ---------- Layer 5: Glowing Cyan Bezier Wireframe, Tangent Handles & IK Annotations ----------

function drawAnchorSquare(ctx, pt, color = CYAN_BRIGHT, size = 5.4) {
  ctx.fillStyle = '#0b1117';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.fillRect(pt.x - size * 0.5, pt.y - size * 0.5, size, size);
  ctx.strokeRect(pt.x - size * 0.5, pt.y - size * 0.5, size, size);
}

function drawTangentHandle(ctx, anchor, ctrl, progress, color = CORAL_NODE) {
  const u = clamp(progress, 0, 1);
  if (u <= 0.01) return;
  const cx = lerp(anchor.x, ctrl.x, u);
  const cy = lerp(anchor.y, ctrl.y, u);
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 118, 142, 0.62)';
  ctx.lineWidth = 1.0;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(cx, cy, 2.7, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPelicanWireframe(ctx, pose, safeLocal, alpha = 1.0, showLabels = true) {
  if (alpha <= 0.01) return;
  const b = pose.bike;
  const p = pose.pelican;

  // Bar 0 staggered construction progress (1.0 cleanly across Bar 1+)
  const wheelP = clamp(safeLocal / 0.55, 0, 1);
  const frameP = clamp((safeLocal - 0.18) / 0.58, 0, 1);
  const bodyP = clamp((safeLocal - 0.42) / 0.72, 0, 1);
  const ikP = clamp((safeLocal - 0.72) / 0.58, 0, 1);
  const handleP = clamp((safeLocal - 1.02) / 0.68, 0, 1);

  ctx.save();
  ctx.globalAlpha = alpha;

  // 1. Wheel vector circles & rotating radius spokes
  ctx.strokeStyle = CYAN_BRIGHT;
  ctx.lineWidth = 1.65;
  ctx.shadowColor = CYAN_BRIGHT;
  ctx.shadowBlur = 7;

  if (wheelP > 0.005) {
    const endA = Math.PI * 2 * wheelP;
    for (const hub of [b.rearHub, b.frontHub]) {
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, pose.wheelR - 3.4, -Math.PI * 0.5, -Math.PI * 0.5 + endA);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, pose.wheelR - 8.6, 0, endA);
      ctx.stroke();
      // Rotating spoke vector rays
      ctx.save();
      ctx.globalAlpha = alpha * 0.46;
      ctx.lineWidth = 0.9;
      ctx.shadowBlur = 0;
      for (let i = 0; i < 8; i++) {
        const a = pose.wheelAngle + (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(hub.x + Math.cos(a) * (pose.wheelR - 8.6), hub.y + Math.sin(a) * (pose.wheelR - 8.6));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. Diamond bike frame skeleton vectors
  ctx.shadowBlur = 6;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = CYAN_BRIGHT;
  const tubes = [
    [b.rearHub, b.bb],
    [b.rearHub, b.seatCluster],
    [b.bb, b.seatCluster],
    [b.seatCluster, b.headTop],
    [b.bb, b.headBottom],
    [b.headTop, b.headBottom],
    [b.headBottom, b.frontHub],
    [b.seatCluster, b.seatPostTop],
    [b.headTop, b.stemTop],
    [b.stemTop, b.handlebarGrip],
    [b.handlebarGrip, b.handlebarTip],
    [b.saddleRear, b.saddleFront],
  ];
  for (let i = 0; i < tubes.length; i++) {
    const segP = clamp(frameP * 1.45 - i * 0.04, 0, 1);
    strokePartialLine(ctx, tubes[i][0], tubes[i][1], segP, i < 6 && frameP < 0.95);
  }

  // Crank orbit dashed circle (r = 24px)
  if (frameP > 0.2) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(74, 216, 232, 0.5)';
    ctx.lineWidth = 1.0;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(b.bb.x, b.bb.y, pose.crankR, 0, Math.PI * 2 * clamp((frameP - 0.2) / 0.8, 0, 1));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    strokePartialLine(ctx, b.bb, b.pedalLeft, frameP, false);
    strokePartialLine(ctx, b.bb, b.pedalRight, frameP, false);
  }

  // 3. Pelican Bezier contour curves (progressively drawn in Bar 0!)
  const backSeg = sampleCubic(
    { x: p.tailBase.x + 2, y: p.tailBase.y + 4 },
    { x: p.back.x - 10, y: p.back.y - 4 },
    { x: p.shoulder.x - 8, y: p.shoulder.y - 8 },
    { x: p.neckBase.x - 8, y: p.neckBase.y - 6 }
  );
  const neckBackSeg = sampleCubic(
    { x: p.neckBase.x - 8, y: p.neckBase.y - 6 },
    { x: p.neckMid.x - 22, y: p.neckMid.y + 12 },
    { x: p.head.x - 22, y: p.head.y + 2 },
    { x: p.crown.x - 4, y: p.crown.y + 2 }
  );
  const beakTopSeg = sampleQuad(p.beakBaseTop, p.beakMidTop, p.beakTip, 16);
  const pouchSeg = sampleCubic(
    p.pouchBack,
    { x: p.pouchBack.x + 8, y: p.pouchMid.y + 4 },
    { x: p.pouchMid.x + 16, y: p.pouchMid.y + 2 },
    p.pouchFront
  );
  const frontSeg = sampleCubic(
    p.beakBaseBottom,
    { x: p.neckMid.x + 14, y: p.neckMid.y + 4 },
    { x: p.breast.x + 18, y: p.breast.y - 18 },
    { x: p.breast.x + 8, y: p.breast.y + 10 }
  );
  const bellySeg = sampleCubic(
    { x: p.breast.x + 8, y: p.breast.y + 10 },
    { x: p.belly.x + 20, y: p.belly.y + 24 },
    { x: p.pelvis.x - 10, y: p.pelvis.y + 18 },
    { x: p.tailBase.x + 4, y: p.tailBase.y + 14 }
  );
  const wingSeg = sampleQuad(
    { x: p.wingRight.shoulder.x - 18, y: p.wingRight.shoulder.y + 10 },
    { x: p.wingRight.elbow.x + 12, y: p.wingRight.elbow.y - 10 },
    { x: p.wingRight.hand.x + 3, y: p.wingRight.hand.y + 1 },
    16
  );

  ctx.strokeStyle = CYAN_BRIGHT;
  ctx.lineWidth = 1.65;
  ctx.shadowBlur = 8;
  strokePartialPolyline(ctx, backSeg, bodyP * 1.4, true);
  strokePartialPolyline(ctx, neckBackSeg, bodyP * 1.4 - 0.14, true);
  strokePartialPolyline(ctx, beakTopSeg, bodyP * 1.4 - 0.28, true);
  strokePartialPolyline(ctx, pouchSeg, bodyP * 1.4 - 0.34, true);
  strokePartialPolyline(ctx, frontSeg, bodyP * 1.4 - 0.2, true);
  strokePartialPolyline(ctx, bellySeg, bodyP * 1.4 - 0.3, true);
  strokePartialPolyline(ctx, wingSeg, bodyP * 1.4 - 0.38, true);

  // Tail feather vector rays
  for (let i = 0; i < p.tailFeathers.length; i++) {
    strokePartialLine(ctx, p.tailBase, p.tailFeathers[i], bodyP * 1.5 - 0.2 - i * 0.05, false);
  }
  // Eye reticle circle
  if (bodyP > 0.65) {
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(p.eye.x, p.eye.y, 6.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.pupil.x, p.pupil.y, 2.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4. Avian 2-bone IK constraint skeleton & reverse-joint angle arc!
  if (ikP > 0.01) {
    ctx.save();
    ctx.shadowBlur = 0;
    for (const [leg, isNear] of [[p.legLeft, false], [p.legRight, true]]) {
      ctx.strokeStyle = isNear ? '#ffbe4f' : 'rgba(255, 190, 79, 0.45)';
      ctx.lineWidth = isNear ? 1.9 : 1.3;
      strokePartialLine(ctx, leg.hip, leg.ankle, ikP, false);
      strokePartialLine(ctx, leg.ankle, leg.foot, ikP * 1.2 - 0.15, false);

      if (isNear && ikP > 0.55) {
        // Angle constraint arc around backward-bending ankle joint!
        const a1 = Math.atan2(leg.hip.y - leg.ankle.y, leg.hip.x - leg.ankle.x);
        const a2 = Math.atan2(leg.foot.y - leg.ankle.y, leg.foot.x - leg.ankle.x);
        ctx.strokeStyle = '#ffbe4f';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(leg.ankle.x, leg.ankle.y, 17, a1, a2, false);
        ctx.stroke();

        // Joint pins
        for (const jt of [leg.hip, leg.ankle, leg.foot]) {
          ctx.beginPath();
          ctx.arc(jt.x, jt.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#0b1117';
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // 5. Crisp Bezier control tangent handles (dashed pink-coral lines + dot knobs!)
  if (handleP > 0.01) {
    ctx.save();
    ctx.shadowBlur = 0;
    drawTangentHandle(ctx, { x: p.tailBase.x + 2, y: p.tailBase.y + 4 }, { x: p.back.x - 10, y: p.back.y - 4 }, handleP);
    drawTangentHandle(ctx, { x: p.neckBase.x - 8, y: p.neckBase.y - 6 }, { x: p.shoulder.x - 8, y: p.shoulder.y - 8 }, handleP);
    drawTangentHandle(ctx, { x: p.neckBase.x - 8, y: p.neckBase.y - 6 }, { x: p.neckMid.x - 22, y: p.neckMid.y + 12 }, handleP);
    drawTangentHandle(ctx, { x: p.crown.x - 4, y: p.crown.y + 2 }, { x: p.head.x - 22, y: p.head.y + 2 }, handleP);
    drawTangentHandle(ctx, p.beakBaseTop, p.beakMidTop, handleP);
    drawTangentHandle(ctx, p.beakTip, p.beakMidTop, handleP);
    drawTangentHandle(ctx, p.pouchBack, { x: p.pouchBack.x + 8, y: p.pouchMid.y + 4 }, handleP);
    drawTangentHandle(ctx, p.pouchFront, { x: p.pouchMid.x + 16, y: p.pouchMid.y + 2 }, handleP);
    drawTangentHandle(ctx, { x: p.breast.x + 8, y: p.breast.y + 10 }, { x: p.breast.x + 18, y: p.breast.y - 18 }, handleP);

    // Anchor knot squares
    const knots = [
      p.tailBase,
      p.back,
      p.neckBase,
      p.crown,
      p.beakBaseTop,
      p.beakTip,
      p.pouchBack,
      p.pouchFront,
      p.breast,
      b.rearHub,
      b.frontHub,
      b.bb,
      b.seatCluster,
      b.headTop,
      b.handlebarGrip,
    ];
    for (const k of knots) {
      drawAnchorSquare(ctx, k, CYAN_BRIGHT, 5.2);
    }
    ctx.restore();
  }

  // 6. Live parametric engineering callout tags outside the silhouette
  if (showLabels && safeLocal > 0.35) {
    ctx.save();
    ctx.shadowBlur = 0;
    const calloutFade = smoothstep(0.35, 1.0, safeLocal);
    ctx.globalAlpha = alpha * calloutFade;

    const ankleDeg = computeJointAngleDeg(p.legRight.hip, p.legRight.ankle, p.legRight.foot);
    const crankDeg = deg(pose.crankAngle);

    const drawTag = (tx, ty, anchorPt, text, align = 'left', col = CYAN_LINE) => {
      ctx.strokeStyle = col;
      ctx.globalAlpha = alpha * calloutFade * 0.52;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(anchorPt.x, anchorPt.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.globalAlpha = alpha * calloutFade;
      ctx.font = `600 11px ${FONT_MONO}`;
      const w = ctx.measureText(text).width + 12;
      const bx = align === 'right' ? tx - w : tx;
      ctx.fillStyle = 'rgba(11, 17, 23, 0.86)';
      safeRoundRect(ctx, bx, ty - 10, w, 20, 3);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.fillStyle = '#e8fbff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + 6, ty + 0.5);
    };

    drawTag(pose.centerX - 188, GROUND_Y - 266, p.crown, `p.crown (${r0(p.crown.x)}, ${r0(p.crown.y)})`, 'right', CYAN_LINE);
    drawTag(pose.centerX + 144, GROUND_Y - 246, p.beakTip, `beak.tip (${r0(p.beakTip.x)}, ${r0(p.beakTip.y)})`, 'left', CORAL_NODE);
    drawTag(pose.centerX - 186, GROUND_Y - 122, p.legRight.ankle, `ankle IK: ${ankleDeg}°`, 'right', '#ffbe4f');
    drawTag(pose.centerX + 146, GROUND_Y - 134, b.bb, `crank: ${String(crankDeg).padStart(3, '0')}°`, 'left', '#7ee7d9');
    drawTag(pose.centerX - 172, GROUND_Y - 40, b.rearHub, `wheel.r: 56px`, 'right', CYAN_LINE);
    drawTag(pose.centerX + 136, GROUND_Y - 36, b.frontContact, `err: 0.00px`, 'left', '#4ef5a8');

    ctx.restore();
  }

  ctx.restore();
}

// ---------- Layer 6: Screen-Pinned Live-Typed SVG Code Panel, Left Inspector & IDE Header ----------

function drawLiveCodePanel(ctx, rawPose, local, safeLocal, scanPct) {
  const px = 804;
  const py = 100;
  const pw = 540;
  const ph = 684;

  // Live rounded rig coordinates matching actual screen-centered rawPose!
  const b = rawPose.bike;
  const p = rawPose.pelican;
  const cDeg = deg(rawPose.crankAngle);
  const wDeg = deg(rawPose.wheelAngle);
  const jiggle = r1(rawPose.pouchJiggle || 0);

  // Each line is an array of [text, color] syntax-highlighted tokens
  const C_TAG = '#ff7b93';
  const C_ATT = '#79c0ff';
  const C_VAL = '#7ee7d9';
  const C_NUM = '#f8c568';
  const C_PUN = '#8ca1b8';
  const C_COM = '#597088';

  const lines = [
    [['<!-- 《鹈鹕测试》 live procedural export -->', C_COM]],
    [['<svg', C_TAG], [' viewBox=', C_ATT], ['"0 0 1778 1000"', C_VAL], [' xmlns=', C_ATT], ['"...svg"', C_VAL], ['>', C_PUN]],
    [['  <defs>', C_TAG]],
    [['    <linearGradient', C_TAG], [' id=', C_ATT], ['"aero-frame"', C_VAL], ['>', C_PUN]],
    [['      <stop', C_TAG], [' offset=', C_ATT], ['"0%"', C_VAL], [' stop-color=', C_ATT], ['"#145566"', C_VAL], ['/>', C_PUN]],
    [['      <stop', C_TAG], [' offset=', C_ATT], ['"100%"', C_VAL], [' stop-color=', C_ATT], ['"#319eb0"', C_VAL], ['/>', C_PUN]],
    [['    </linearGradient>', C_TAG]],
    [['  </defs>', C_TAG]],
    [['', C_PUN]],
    [['  <g', C_TAG], [' id=', C_ATT], ['"pelican-rig"', C_VAL], [' data-bpm=', C_ATT], ['"120"', C_NUM], ['>', C_PUN]],
    [['    <!-- ground contact & wheel kinematics -->', C_COM]],
    [['    <line', C_TAG], [' x1=', C_ATT], ['"-1600"', C_NUM], [' y1=', C_ATT], ['"842"', C_NUM], [' x2=', C_ATT], ['"3200"', C_NUM], [' y2=', C_ATT], ['"842"', C_NUM], ['/>', C_PUN]],
    [['    <circle', C_TAG], [' id=', C_ATT], ['"rear-wheel"', C_VAL], [' cx=', C_ATT], [`"${r0(b.rearHub.x)}"`, C_NUM], [' cy=', C_ATT], [`"${r0(b.rearHub.y)}"`, C_NUM], [' r=', C_ATT], ['"56"', C_NUM], ['/>', C_PUN]],
    [['    <circle', C_TAG], [' id=', C_ATT], ['"front-wheel"', C_VAL], [' cx=', C_ATT], [`"${r0(b.frontHub.x)}"`, C_NUM], [' cy=', C_ATT], [`"${r0(b.frontHub.y)}"`, C_NUM], [' r=', C_ATT], ['"56"', C_NUM], ['/>', C_PUN]],
    [['    <g', C_TAG], [' id=', C_ATT], ['"spokes"', C_VAL], [' transform=', C_ATT], [`"rotate(${wDeg})"`, C_VAL], ['/>', C_PUN]],
    [['    <circle', C_TAG], [' id=', C_ATT], ['"crank"', C_VAL], [' cx=', C_ATT], [`"${r0(b.bb.x)}"`, C_NUM], [' cy=', C_ATT], [`"${r0(b.bb.y)}"`, C_NUM], [' r=', C_ATT], ['"24"', C_NUM], ['/>', C_PUN]],
    [['    <!-- 2-bone avian reverse-joint IK -->', C_COM]],
    [['    <path', C_TAG], [' id=', C_ATT], ['"leg-r"', C_VAL], [' d=', C_ATT], [`"M${r0(p.legRight.hip.x)} ${r0(p.legRight.hip.y)} L${r0(p.legRight.ankle.x)} ${r0(p.legRight.ankle.y)} L${r0(p.legRight.foot.x)} ${r0(p.legRight.foot.y)}"`, C_VAL], ['/>', C_PUN]],
    [['    <path', C_TAG], [' id=', C_ATT], ['"leg-l"', C_VAL], [' d=', C_ATT], [`"M${r0(p.legLeft.hip.x)} ${r0(p.legLeft.hip.y)} L${r0(p.legLeft.ankle.x)} ${r0(p.legLeft.ankle.y)} L${r0(p.legLeft.foot.x)} ${r0(p.legLeft.foot.y)}"`, C_VAL], ['/>', C_PUN]],
    [['    <!-- cubic Bezier plumage & bill -->', C_COM]],
    [['    <path', C_TAG], [' id=', C_ATT], ['"body"', C_VAL], [' d=', C_ATT], [`"M${r0(p.tailBase.x)} ${r0(p.tailBase.y)} C${r0(p.back.x)} ${r0(p.back.y)}, ${r0(p.crown.x)} ${r0(p.crown.y)}"`, C_VAL], ['/>', C_PUN]],
    [['    <path', C_TAG], [' id=', C_ATT], ['"beak"', C_VAL], [' d=', C_ATT], [`"M${r0(p.beakBaseTop.x)} ${r0(p.beakBaseTop.y)} Q${r0(p.beakMidTop.x)} ${r0(p.beakMidTop.y)} ${r0(p.beakTip.x)} ${r0(p.beakTip.y)}"`, C_VAL], ['/>', C_PUN]],
    [['    <path', C_TAG], [' id=', C_ATT], ['"pouch"', C_VAL], [' fill=', C_ATT], ['"#f0927c"', C_VAL], [' data-dy=', C_ATT], [`"${jiggle}"`, C_NUM], ['/>', C_PUN]],
    [['    <circle', C_TAG], [' id=', C_ATT], ['"eye"', C_VAL], [' cx=', C_ATT], [`"${r0(p.eye.x)}"`, C_NUM], [' cy=', C_ATT], [`"${r0(p.eye.y)}"`, C_NUM], [' r=', C_ATT], ['"6.2"', C_NUM], ['/>', C_PUN]],
    [['  </g>', C_TAG]],
    [['  <!-- status: crank=', C_COM], [`${cDeg}°`, C_NUM], ['  err=0.00px  scan=', C_COM], [`${Math.round(scanPct * 100)}%`, C_VAL], [' -->', C_COM]],
    [['</svg>', C_TAG]],
  ];

  ctx.save();
  // Translucent dark-slate IDE glass pane (tasteful opacity so pelican stays unmistakable hero!)
  ctx.fillStyle = 'rgba(10, 16, 24, 0.72)';
  safeRoundRect(ctx, px, py, pw, ph, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Mini editor pane header strip
  ctx.fillStyle = 'rgba(18, 28, 40, 0.85)';
  safeRoundRect(ctx, px, py, pw, 30, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(18, 28, 40, 0.85)';
  ctx.fillRect(px, py + 16, pw, 14);
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.16)';
  ctx.beginPath();
  ctx.moveTo(px, py + 30);
  ctx.lineTo(px + pw, py + 30);
  ctx.stroke();

  ctx.font = `600 11.5px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CYAN_LINE;
  ctx.fillText('pelican-rig.svg  ·  LIVE', px + 14, py + 15);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4ef5a8';
  ctx.fillText('● valid  err:0.00px', px + pw - 14, py + 15);

  // Live line-by-line typing reveal across local [0..3.6s]
  const totalLines = lines.length;
  const typedLinesF = lerp(5, totalLines, clamp(safeLocal / 3.4, 0, 1));
  const fullLines = Math.floor(typedLinesF);
  const lastLineFrac = typedLinesF - fullLines;

  const lineH = 22.8;
  const startY = py + 48;
  const gutterW = 36;
  const codeX = px + gutterW + 10;

  // Clip text safely inside editor box
  withClip(
    ctx,
    (c) => {
      c.rect(px + 2, py + 32, pw - 4, ph - 36);
    },
    (c) => {
      // Subtle gutter divider
      c.strokeStyle = 'rgba(74, 216, 232, 0.12)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(px + gutterW, py + 32);
      c.lineTo(px + gutterW, py + ph);
      c.stroke();

      c.font = `500 12.2px ${FONT_MONO}`;
      c.textBaseline = 'middle';

      for (let i = 0; i < totalLines; i++) {
        if (i > fullLines) break;
        const ly = startY + i * lineH;
        const isTyping = i === fullLines && fullLines < totalLines;

        // Highlight active line softly
        if (isTyping || (fullLines >= totalLines && i === 17)) {
          c.fillStyle = 'rgba(56, 232, 255, 0.08)';
          c.fillRect(px + 2, ly - lineH * 0.5, pw - 4, lineH);
        }

        // Line number
        c.textAlign = 'right';
        c.fillStyle = 'rgba(104, 130, 156, 0.56)';
        c.fillText(String(i + 1).padStart(2, '0'), px + gutterW - 8, ly);

        // Tokens with live character cutoff on typing line
        c.textAlign = 'left';
        const tokens = lines[i];
        let totalChars = 0;
        for (const [txt] of tokens) totalChars += txt.length;
        const maxChars = isTyping ? Math.max(1, Math.floor(totalChars * lastLineFrac)) : totalChars;
        let drawn = 0;
        let cx = codeX;

        for (const [txt, col] of tokens) {
          if (drawn >= maxChars) break;
          const take = Math.min(txt.length, maxChars - drawn);
          const slice = txt.slice(0, take);
          c.fillStyle = col;
          c.globalAlpha = 0.86;
          c.fillText(slice, cx, ly);
          cx += c.measureText(slice).width;
          drawn += take;
        }

        // Blinking cyan caret cursor on the currently active line
        const blink = Math.floor(local * 3.5) % 2 === 0;
        if (blink && (isTyping || (fullLines >= totalLines && i === totalLines - 1))) {
          c.globalAlpha = 0.92;
          c.fillStyle = CYAN_BRIGHT;
          c.fillRect(cx + 2, ly - 7, 6.5, 14);
        }
        c.globalAlpha = 1;
      }
    }
  );
  ctx.restore();
}

function drawLeftInspectorCard(ctx, rawPose, safeLocal, scanPct) {
  const x = LOGIC_MIN_X + 44; // -344.89
  const y = 216;
  const w = 296;
  const h = 326;

  const crankDeg = deg(rawPose.crankAngle);
  const wheelDeg = deg(rawPose.wheelAngle);
  const ankleDeg = computeJointAngleDeg(
    rawPose.pelican.legRight.hip,
    rawPose.pelican.legRight.ankle,
    rawPose.pelican.legRight.foot
  );

  ctx.save();
  ctx.fillStyle = 'rgba(10, 16, 24, 0.68)';
  safeRoundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `600 11px ${FONT_MONO}`;
  ctx.fillStyle = CYAN_LINE;
  ctx.fillText('LAYERS & CONSTRAINTS', x + 16, y + 22);

  ctx.strokeStyle = 'rgba(74, 216, 232, 0.14)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 36);
  ctx.lineTo(x + w - 12, y + 36);
  ctx.stroke();

  const layers = [
    { name: 'pelican-vector.fill', state: scanPct > 0.05 ? 'VISIBLE' : 'QUEUED', col: scanPct > 0.05 ? '#4ef5a8' : '#7b8fa3' },
    { name: 'bezier-wireframe.path', state: safeLocal < 4.5 ? 'ACTIVE' : 'FADED', col: safeLocal < 4.5 ? CYAN_BRIGHT : '#6d8296' },
    { name: 'ik-avian-legs.solver', state: `${ankleDeg}°`, col: '#ffbe4f' },
    { name: 'wheel-rear.r56', state: `${wheelDeg}°`, col: '#7ee7d9' },
    { name: 'crank-arm.r24', state: `${crankDeg}°`, col: '#7ee7d9' },
    { name: 'baseline-contact.y842', state: 'LOCKED', col: '#4ef5a8' },
  ];

  ctx.font = `500 11.5px ${FONT_MONO}`;
  for (let i = 0; i < layers.length; i++) {
    const ly = y + 60 + i * 31;
    const item = layers[i];
    ctx.fillStyle = item.col;
    ctx.beginPath();
    ctx.arc(x + 22, ly, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(222, 234, 246, 0.84)';
    ctx.fillText(item.name, x + 34, ly);
    ctx.textAlign = 'right';
    ctx.fillStyle = item.col;
    ctx.fillText(item.state, x + w - 16, ly);
  }

  // Mini render progress meter synced to Bar 1 scan reveal!
  const barY = y + 266;
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.14)';
  ctx.beginPath();
  ctx.moveTo(x + 12, barY - 14);
  ctx.lineTo(x + w - 12, barY - 14);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `600 10.5px ${FONT_MONO}`;
  ctx.fillStyle = 'rgba(166, 212, 232, 0.78)';
  ctx.fillText('RASTERIZE / REVEAL PASS', x + 16, barY);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4ef5a8';
  ctx.fillText(`${Math.round(scanPct * 100)}%`, x + w - 16, barY);

  const trackW = w - 32;
  ctx.fillStyle = 'rgba(74, 216, 232, 0.14)';
  safeRoundRect(ctx, x + 16, barY + 14, trackW, 6, 3);
  ctx.fill();
  ctx.fillStyle = CYAN_BRIGHT;
  if (scanPct > 0.005) {
    safeRoundRect(ctx, x + 16, barY + 14, trackW * scanPct, 6, 3);
    ctx.fill();
  }

  ctx.textAlign = 'left';
  ctx.font = `500 10.5px ${FONT_MONO}`;
  ctx.fillStyle = 'rgba(130, 166, 192, 0.74)';
  ctx.fillText('paths: 24   anchors: 48   err: 0.00px', x + 16, barY + 38);
  ctx.restore();
}

function drawIdeChrome(ctx, safeLocal) {
  const minX = LOGIC_MIN_X - 40;
  const maxX = LOGIC_MAX_X + 40;
  const w = maxX - minX;

  ctx.save();
  // Sleek IDE top tab bar (y: 0..36)
  ctx.fillStyle = '#070b10';
  ctx.fillRect(minX, 0, w, 36);
  ctx.strokeStyle = 'rgba(74, 216, 232, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(minX, 36);
  ctx.lineTo(maxX, 36);
  ctx.stroke();

  // Three generic muted window dots
  const dots = ['#ff5f56', '#ffbd2e', '#27c93f'];
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(LOGIC_MIN_X + 26 + i * 18, 18, 4.6, 0, Math.PI * 2);
    ctx.fillStyle = dots[i];
    ctx.globalAlpha = 0.72;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Active editor tab
  const tabX = LOGIC_MIN_X + 96;
  ctx.fillStyle = '#0e1722';
  ctx.fillRect(tabX, 0, 224, 36);
  ctx.fillStyle = CYAN_BRIGHT;
  ctx.fillRect(tabX, 0, 224, 2.5);
  ctx.font = `600 12px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e5f5ff';
  ctx.fillText('<>  pelican-final.svg', tabX + 18, 19);

  // Subtle right status strip inside header
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(148, 196, 222, 0.75)';
  ctx.font = `500 11.5px ${FONT_MONO}`;
  const modeLabel = safeLocal < 2.0 ? 'WIREFRAME' : safeLocal < 4.0 ? 'SCANNING' : 'VECTOR FINAL';
  ctx.fillText(`MODE: ${modeLabel}   ·   120 BPM   ·   1920×1080   ·   ERR: 0.00px`, LOGIC_MAX_X - 28, 19);

  // Subtle bottom-right technical status bar chip (well clear of ground & bottom film UI)
  ctx.fillStyle = 'rgba(140, 184, 210, 0.56)';
  ctx.font = `500 11px ${FONT_MONO}`;
  ctx.fillText('SVG 1.1   ·   UTF-8   ·   2-BONE IK   ·   GROUND_Y=842.0   ·   FINAL BUILD', LOGIC_MAX_X - 28, 968);

  // Subtle left-margin caption echoing 6,000 years finale
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(140, 184, 210, 0.52)';
  ctx.font = `500 12px ${FONT_ZH}`;
  ctx.fillText('终章 · 从岩画到代码，同一只骑车鹈鹕', LOGIC_MIN_X + 44, 968);

  ctx.restore();
}

export default {
  id: 'svg',
  index: 21,
  zh: '现代极简 SVG 矢量与代码线框',
  en: 'Minimalist SVG & Wireframe',
  era: '2020s',
  pinnedMode: 'none',

  render(ctx, env) {
    const local = Number.isFinite(env.local) ? env.local : 0;
    const dur = env.sceneDuration || SCENE_DUR;
    const safeLocal = clamp(local, 0, dur);
    const dx = Number.isFinite(env.scrollDx) ? env.scrollDx : 0;
    const pose = env.pose;
    const rawPose = env.rawPose || env.pose;

    // Bar-choreographed scanning window reveal:
    //   Bar 0 (0.0..2.0): Cyan Bezier wireframe & IK rig draws stroke-by-stroke
    //   Bar 1 (2.0..4.0): Vertical cyan scanline sweeps left->right revealing vector masterpiece
    //   Bar 2 (4.0..6.0): Wireframe fades cleanly to whisper-fine annotations for Outro handoff
    const scanPct = smootherstep(2.0, 3.85, safeLocal);
    const boxL = pose.centerX - 148;
    const boxR = pose.centerX + 148;
    const boxT = GROUND_Y - 288;
    const boxB = GROUND_Y + 12;
    const scanX = lerp(boxL - 22, boxR + 22, scanPct);

    // Wireframe fades gracefully on Bar 2 so the pure editorial vector shines into Outro!
    const wireAlpha = safeLocal < 4.0
      ? 1.0
      : lerp(1.0, 0.08, smoothstep(4.0, 5.6, safeLocal));
    const labelsAlpha = safeLocal < 3.9
      ? 1.0
      : lerp(1.0, 0.0, smoothstep(3.9, 5.2, safeLocal));

    // 1. World-space IDE background, grid, scrolling rulers & cyan GROUND_Y=842 baseline
    drawWorldCanvasAndGrid(ctx, pose, safeLocal, dx);

    // 2. Screen-pinned subtle background IDE chrome & live-typed SVG code panel
    ctx.save();
    ctx.translate(-dx, 0);
    drawLiveCodePanel(ctx, rawPose, local, safeLocal, scanPct);
    drawLeftInspectorCard(ctx, rawPose, safeLocal, scanPct);
    drawIdeChrome(ctx, safeLocal);
    ctx.restore();

    // 3. Artboard construction bounding box tracking the centered pelican (fades subtly in Bar 2)
    const boxAlpha = safeLocal < 4.2 ? 0.65 : lerp(0.65, 0.0, smoothstep(4.2, 5.4, safeLocal));
    if (boxAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = boxAlpha;
      ctx.strokeStyle = 'rgba(74, 216, 232, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(boxL, boxT, boxR - boxL, boxB - boxT);
      ctx.setLineDash([]);
      // 4 crisp corner resize handles
      for (const [cx, cy] of [
        [boxL, boxT],
        [boxR, boxT],
        [boxL, boxB],
        [boxR, boxB],
      ]) {
        drawAnchorSquare(ctx, { x: cx, y: cy }, CYAN_LINE, 6.2);
      }
      // Dimension badge above artboard box
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(130, 228, 246, 0.85)';
      ctx.fillText(`<g id="pelican-rig">  296×300px`, boxL + 2, boxT - 6);
      ctx.restore();
    }

    // 4. Centered contact tangent markers on GROUND_Y=842 (zero wheel slip verification!)
    const contactFade = 1 - smoothstep(4.6, 5.8, safeLocal);
    if (contactFade > 0.02) {
      ctx.save();
      ctx.globalAlpha = contactFade * 0.9;
      for (const pt of [pose.bike.rearContact, pose.bike.frontContact]) {
        ctx.fillStyle = '#0b1117';
        ctx.strokeStyle = '#4ef5a8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt.x, GROUND_Y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Scanning reveal window!
    //    LEFT of scanX  -> Exquisite minimalist editorial vector masterpiece!
    //    RIGHT of scanX -> Glowing cyan Bezier wireframe, handles & IK solver!
    if (scanPct > 0.002) {
      withClip(
        ctx,
        (c) => {
          c.rect(BLEED_MIN_X, 0, Math.max(0, scanX - BLEED_MIN_X), LOGIC_H);
        },
        (c) => {
          drawEditorialVectorPelican(c, pose);
        }
      );
    }

    // Wireframe overlays full pelican during Bar 0, right of scanX during Bar 1,
    // and ultra-faint architectural ghost during Bar 2
    if (scanPct < 0.999) {
      withClip(
        ctx,
        (c) => {
          c.rect(scanX, 0, BLEED_MAX_X - scanX, LOGIC_H);
        },
        (c) => {
          drawPelicanWireframe(c, pose, safeLocal, wireAlpha, labelsAlpha > 0.1);
        }
      );
    } else if (wireAlpha > 0.02) {
      drawPelicanWireframe(ctx, pose, safeLocal, wireAlpha, labelsAlpha > 0.05);
    }

    // 6. Luminous vertical cyan scanning beam during Bar 1 sweep (2.0..4.0s)
    const beamAlpha = smoothstep(1.9, 2.15, safeLocal) * (1 - smoothstep(3.85, 4.35, safeLocal));
    if (beamAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = beamAlpha;

      // Trailing luminous cyan wash to the left of scanline
      const wash = ctx.createLinearGradient(scanX - 68, 0, scanX, 0);
      wash.addColorStop(0, 'rgba(56, 232, 255, 0)');
      wash.addColorStop(0.75, 'rgba(56, 232, 255, 0.14)');
      wash.addColorStop(1, 'rgba(130, 246, 255, 0.34)');
      ctx.fillStyle = wash;
      ctx.fillRect(scanX - 68, boxT - 18, 68, boxB - boxT + 34);

      // Outer glowing cyan beam line
      ctx.strokeStyle = CYAN_BRIGHT;
      ctx.shadowColor = CYAN_BRIGHT;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(scanX, boxT - 26);
      ctx.lineTo(scanX, boxB + 14);
      ctx.stroke();

      // Razor white-hot scan core
      ctx.strokeStyle = '#e8fdff';
      ctx.shadowBlur = 6;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(scanX, boxT - 26);
      ctx.lineTo(scanX, boxB + 14);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Tiny scan badge pill floating cleanly above beam top
      const badgeTxt = `RENDER ${Math.round(scanPct * 100)}%`;
      ctx.font = `700 10.5px ${FONT_MONO}`;
      const bw = ctx.measureText(badgeTxt).width + 14;
      ctx.fillStyle = '#0e1d2b';
      safeRoundRect(ctx, scanX - bw * 0.5, boxT - 50, bw, 20, 4);
      ctx.fill();
      ctx.strokeStyle = CYAN_BRIGHT;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#e8fdff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, scanX, boxT - 40);
      ctx.restore();
    }

    // 7. Clean minimal floating badge title card (safe top-left clear of header, ruler, inspector & bird!)
    drawTitleCard(ctx, {
      env,
      index: 21,
      zh: '现代极简 SVG 矢量与代码线框',
      en: 'Minimalist SVG & Wireframe',
      era: '2020s',
      style: 'minimal',
      position: 'top-left',
      pinned: true,
      marginX: 44,
      marginY: 76,
      padX: 18,
      padY: 11,
      zhSize: 24,
      enSize: 13.5,
      eraSize: 12.5,
      fontZh: FONT_ZH,
      fontEn: FONT_MONO,
      bg: 'rgba(11, 18, 28, 0.84)',
      border: 'rgba(74, 216, 232, 0.55)',
      accent: '#00e5ff',
      titleColor: '#f2f8ff',
      subColor: 'rgba(182, 224, 240, 0.88)',
      eraColor: '#4ad8e8',
    });
  },
};
