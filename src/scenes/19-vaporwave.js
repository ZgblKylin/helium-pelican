// Scene 19: 蒸汽波 / Vaporwave / 2010s
// Pink-magenta, sunset-orange, deep violet & electric cyan gradient sky, CRT scanlines,
// 0.36x parallax sliced sunset orb + neon wireframe mountains, world-locked low-poly palms,
// floating checkerboard slabs, classical white marble Greco-Roman bust statue on fluted pedestal,
// zero-slip perspective neon grid ground, chrome-neon pelican & bike redraw.
// Bar 1 gag synced EXACTLY to audio/engine.js half-beat tape stutter: local [2.25..3.00) repeats
// slice [2.00..2.25) 4x total with VHS tracking noise bar, RGB split burst, and VCR OSD badge!
// Zero Math.random(). Zero copyrighted logos.

import {
  CENTER_X,
  GROUND_Y,
  LOGIC_H,
  LOGIC_MAX_X,
  LOGIC_MIN_X,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import {
  clamp,
  drawParallaxLayer,
  drawTitleCard,
  hashInts,
  lerp,
  safeRoundRect,
} from '../kit/index.js';

const HORIZON_Y = 612;
const FONT_DISPLAY = '"Segoe UI", "Trebuchet MS", "Arial Black", sans-serif';
const FONT_MONO = '"Consolas", "Courier New", monospace';
const FONT_ZH = '"Microsoft YaHei", "PingFang SC", "SimHei", sans-serif';

// Exact tape stutter timing matched to audio/engine.js lines 209-258.
const STUTTER_SLICE_START = 2.0;
const STUTTER_SLICE_LEN = 0.25;
const STUTTER_BEGIN = 2.25;
const STUTTER_END = 3.0;

function getStutterInfo(local) {
  if (local >= STUTTER_BEGIN && local < STUTTER_END) {
    const rel = local - STUTTER_SLICE_START;
    const idx = Math.floor(rel / STUTTER_SLICE_LEN); // 1, 2, 3
    const phase = (rel % STUTTER_SLICE_LEN) / STUTTER_SLICE_LEN; // [0..1)
    const stutterLocal = STUTTER_SLICE_START + (rel % STUTTER_SLICE_LEN);
    // Sharp VHS glitch spike right at each loop wrap seam
    const seamBurst = Math.exp(-phase * 5.2);
    return {
      active: true,
      idx,
      phase,
      seamBurst,
      stutterLocal,
    };
  }
  return {
    active: false,
    idx: 0,
    phase: 0,
    seamBurst: 0,
    stutterLocal: local,
  };
}

// ---------- Sky & Far Parallax (0.36x) ----------

function drawVaporSky(ctx, minX, maxX, t, beatPhase) {
  const w = maxX - minX;
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 20);
  sky.addColorStop(0.0, '#0d0221');
  sky.addColorStop(0.24, '#24074c');
  sky.addColorStop(0.50, '#5e1078');
  sky.addColorStop(0.72, '#b8248e');
  sky.addColorStop(0.88, '#ff5498');
  sky.addColorStop(0.96, '#ff9868');
  sky.addColorStop(1.0, '#ffd882');
  ctx.fillStyle = sky;
  ctx.fillRect(minX, -20, w, HORIZON_Y + 40);

  // Twinkling retro diamond & pixel stars in upper twilight band
  const starCount = 72;
  for (let i = 0; i < starCount; i++) {
    const hx = hashInts(1901, i);
    const hy = hashInts(1902, i);
    const sx = minX + (hx / 4294967295) * w;
    const sy = 16 + (hy / 4294967295) * (HORIZON_Y * 0.56);
    const twinkle = 0.45 + 0.55 * Math.sin(t * 3.1 + i * 1.7 + beatPhase * Math.PI * 2 * 0.1);
    const r = (i % 7 === 0) ? 3.2 : (i % 3 === 0 ? 1.9 : 1.2);
    ctx.fillStyle = i % 5 === 0
      ? `rgba(120, 250, 255, ${(twinkle * 0.9).toFixed(3)})`
      : `rgba(255, 224, 248, ${(twinkle * 0.85).toFixed(3)})`;
    if (i % 7 === 0) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 2);
      ctx.lineTo(sx + r * 0.65, sy - r * 0.65);
      ctx.lineTo(sx + r * 2, sy);
      ctx.lineTo(sx + r * 0.65, sy + r * 0.65);
      ctx.lineTo(sx, sy + r * 2);
      ctx.lineTo(sx - r * 0.65, sy + r * 0.65);
      ctx.lineTo(sx - r * 2, sy);
      ctx.lineTo(sx - r * 0.65, sy - r * 0.65);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r);
    }
  }
}

function drawSlicedSunsetOrb(ctx, cx, cy, r, stutterLocal) {
  ctx.save();
  // Soft atmospheric synth halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.85);
  halo.addColorStop(0, 'rgba(255, 118, 168, 0.46)');
  halo.addColorStop(0.5, 'rgba(200, 40, 148, 0.22)');
  halo.addColorStop(1, 'rgba(94, 16, 120, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Clip orb circle & punch unmistakable iconic widening horizontal vaporwave sunset slices!
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  // Exclude lower horizontal bars using even-odd fill rule so sunset sky glows cleanly through!
  const slices = 7;
  const wobble = Math.sin(stutterLocal * 1.8) * 1.5;
  for (let i = 0; i < slices; i++) {
    const sy = cy - 18 + i * 26 + wobble * (i % 2 === 0 ? 1 : -0.5);
    const barH = 3.5 + i * 3.1;
    ctx.rect(cx - r - 8, sy, r * 2 + 16, barH);
  }
  const sunGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.85);
  sunGrad.addColorStop(0.0, '#fff6a8');
  sunGrad.addColorStop(0.28, '#ffc250');
  sunGrad.addColorStop(0.55, '#ff5c98');
  sunGrad.addColorStop(0.84, '#d01e98');
  sunGrad.addColorStop(1.0, '#720e78');
  ctx.fillStyle = sunGrad;
  ctx.fill('evenodd');

  ctx.restore();
}

function drawWireframeMountains(ctx, minX, maxX) {
  // Repeating wide ridge chain of faceted indigo low-poly peaks + glowing cyan/magenta wireframes
  const step = 190;
  const k0 = Math.floor(minX / step) - 1;
  const k1 = Math.ceil(maxX / step) + 1;

  for (let k = k0; k <= k1; k++) {
    const h1 = hashInts(1910, k + 800);
    const h2 = hashInts(1911, k + 800);
    const px = k * step + (h1 % 60) - 30;
    // Keep peaks slightly lower right in front of the center sun orb so slices shine through
    const distFromSun = Math.abs(px - 500);
    const sunDip = distFromSun < 260 ? lerp(0.45, 1.0, distFromSun / 260) : 1.0;
    const peakH = (110 + (h2 % 145)) * sunDip;
    const baseL = px - 140 - (h1 % 50);
    const baseR = px + 140 + ((h1 >>> 4) % 50);
    const ridgeX = px + ((h2 % 40) - 20) * 0.6;
    const midY = HORIZON_Y - peakH * 0.44;
    const py = HORIZON_Y - peakH;

    // Dark violet-indigo solid mountain body
    ctx.fillStyle = '#180736';
    ctx.beginPath();
    ctx.moveTo(baseL, HORIZON_Y + 2);
    ctx.lineTo(px, py);
    ctx.lineTo(baseR, HORIZON_Y + 2);
    ctx.closePath();
    ctx.fill();

    // Right sunlit magenta facet tint
    ctx.fillStyle = '#2d0c4d';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ridgeX, midY);
    ctx.lineTo(baseR, HORIZON_Y + 2);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan/magenta low-poly wireframe grid across faces
    ctx.save();
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(0, 245, 255, 0.72)' : 'rgba(255, 79, 200, 0.68)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(baseL, HORIZON_Y);
    ctx.lineTo(px, py);
    ctx.lineTo(baseR, HORIZON_Y);
    // Internal ridge facets
    ctx.moveTo(px, py);
    ctx.lineTo(ridgeX, midY);
    ctx.lineTo(lerp(baseL, baseR, 0.48), HORIZON_Y);
    ctx.moveTo(baseL, HORIZON_Y);
    ctx.lineTo(ridgeX, midY);
    ctx.lineTo(baseR, HORIZON_Y);
    // Horizontal altitude contour wire
    const lMidX = lerp(baseL, px, 0.45);
    const lMidY = lerp(HORIZON_Y, py, 0.45);
    const rMidX = lerp(baseR, px, 0.45);
    const rMidY = lerp(HORIZON_Y, py, 0.45);
    ctx.moveTo(lMidX, lMidY);
    ctx.lineTo(ridgeX, midY);
    ctx.lineTo(rMidX, rMidY);
    ctx.stroke();

    // Subtle neon ridge peak highlight
    ctx.strokeStyle = 'rgba(180, 255, 255, 0.45)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lerp(baseL, px, 0.65), lerp(HORIZON_Y, py, 0.65));
    ctx.lineTo(px, py);
    ctx.lineTo(lerp(baseR, px, 0.65), lerp(HORIZON_Y, py, 0.65));
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- Infinite-Horizon Neon Perspective Grid Ground (zero wheel slip!) ----------

function drawNeonPerspectiveGrid(ctx, env, pose) {
  const { scrollDx } = env;
  const worldLeft = LOGIC_MIN_X - scrollDx - 480;
  const worldRight = LOGIC_MAX_X - scrollDx + 480;
  const w = worldRight - worldLeft;

  // Deep synth-purple floor plane fading from blazing horizon glow
  const floor = ctx.createLinearGradient(0, HORIZON_Y, 0, LOGIC_H);
  floor.addColorStop(0.0, '#6a1280');
  floor.addColorStop(0.08, '#2c0848');
  floor.addColorStop(0.45, '#16042c');
  floor.addColorStop(1.0, '#0a021a');
  ctx.fillStyle = floor;
  ctx.fillRect(worldLeft, HORIZON_Y, w, LOGIC_H - HORIZON_Y + 20);

  // Hot horizon neon beam strip
  const glow = ctx.createLinearGradient(0, HORIZON_Y - 12, 0, HORIZON_Y + 34);
  glow.addColorStop(0, 'rgba(255, 96, 184, 0)');
  glow.addColorStop(0.35, 'rgba(255, 118, 224, 0.85)');
  glow.addColorStop(0.48, 'rgba(180, 255, 255, 0.92)');
  glow.addColorStop(1, 'rgba(255, 48, 176, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(worldLeft, HORIZON_Y - 12, w, 46);

  // Vanishing point centered horizontally on screen (in world coords: CENTER_X - scrollDx).
  const vpX = CENTER_X - scrollDx;

  // Longitudinal perspective rays locked to world X at GROUND_Y = 842 (exact 1.0x SCROLL_SPEED!).
  const GRID_STEP = 112;
  const k0 = Math.floor((worldLeft - 420) / GRID_STEP);
  const k1 = Math.ceil((worldRight + 420) / GRID_STEP);

  ctx.save();
  ctx.beginPath();
  ctx.rect(worldLeft, HORIZON_Y, w, LOGIC_H - HORIZON_Y + 20);
  ctx.clip();

  // Pass 1: soft glow magenta rays
  ctx.strokeStyle = 'rgba(255, 42, 186, 0.34)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  for (let k = k0; k <= k1; k++) {
    const gx = k * GRID_STEP;
    const slope = (gx - vpX) / (GROUND_Y - HORIZON_Y);
    const botX = vpX + slope * (LOGIC_H - HORIZON_Y);
    ctx.moveTo(vpX, HORIZON_Y);
    ctx.lineTo(botX, LOGIC_H);
  }
  ctx.stroke();

  // Pass 2: razor-sharp bright neon magenta cores
  ctx.strokeStyle = '#ff4cd8';
  ctx.lineWidth = 1.65;
  ctx.stroke();

  // Horizontal perspective depth lines foreshortened from horizon to bottom of frame.
  const hCount = 13;
  for (let i = 1; i <= hCount; i++) {
    const u = i / hCount;
    const y = HORIZON_Y + Math.pow(u, 2.2) * (LOGIC_H - HORIZON_Y);
    const isNearGround = Math.abs(y - GROUND_Y) < 12;
    if (isNearGround) continue;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(0, 245, 255, 0.52)' : 'rgba(255, 76, 216, 0.48)';
    ctx.lineWidth = 0.9 + u * 1.4;
    ctx.beginPath();
    ctx.moveTo(worldLeft, y);
    ctx.lineTo(worldRight, y);
    ctx.stroke();
  }

  // Dedicated high-contrast glowing cyan/white riding rail right at GROUND_Y = 842!
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.45)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(worldLeft, GROUND_Y);
  ctx.lineTo(worldRight, GROUND_Y);
  ctx.stroke();
  ctx.strokeStyle = '#8efcff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Subtle tick chevrons embedded along GROUND_Y rail locked to GRID_STEP (unmistakable no-slip roll cue!)
  for (let k = k0; k <= k1; k++) {
    const gx = k * GRID_STEP;
    ctx.fillStyle = '#00f5ff';
    ctx.fillRect(gx - 3, GROUND_Y - 2, 6, 4);
  }

  // Neon cyan/magenta wheel contact reflection pools on the glossy grid surface
  for (const contact of [pose.rearContact, pose.frontContact]) {
    const g = ctx.createRadialGradient(contact.x, GROUND_Y + 4, 2, contact.x, GROUND_Y + 4, 54);
    g.addColorStop(0, 'rgba(0, 245, 255, 0.55)');
    g.addColorStop(0.5, 'rgba(255, 76, 216, 0.22)');
    g.addColorStop(1, 'rgba(255, 76, 216, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(contact.x, GROUND_Y + 4, 54, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---------- Midground World-Locked Props (1.0x) ----------

function drawLowPolyPalm(ctx, baseX, baseY, scale, lean, sway) {
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  const topX = lean * 72 + sway * 7;
  const topY = -285;
  const midX = lean * 24 + sway * 2.5;
  const midY = -140;

  // Curved segmented low-poly trunk
  const segs = 9;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs;
    const u1 = (i + 1) / segs;
    const x0 = (1 - u0) * (1 - u0) * 0 + 2 * (1 - u0) * u0 * midX + u0 * u0 * topX;
    const y0 = (1 - u0) * (1 - u0) * 0 + 2 * (1 - u0) * u0 * midY + u0 * u0 * topY;
    const x1 = (1 - u1) * (1 - u1) * 0 + 2 * (1 - u1) * u1 * midX + u1 * u1 * topX;
    const y1 = (1 - u1) * (1 - u1) * 0 + 2 * (1 - u1) * u1 * midY + u1 * u1 * topY;
    const w0 = lerp(19, 7, u0);
    const w1 = lerp(19, 7, u1);

    ctx.fillStyle = i % 2 === 0 ? '#14052b' : '#210a42';
    ctx.beginPath();
    ctx.moveTo(x0 - w0, y0);
    ctx.lineTo(x1 - w1, y1);
    ctx.lineTo(x1 + w1, y1);
    ctx.lineTo(x0 + w0, y0);
    ctx.closePath();
    ctx.fill();

    // Hot sunset rim highlights on both trunk edges
    ctx.strokeStyle = '#ff4cd8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0 + w0, y0);
    ctx.lineTo(x1 + w1, y1);
    ctx.stroke();

    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x0 - w0, y0);
    ctx.lineTo(x1 - w1, y1);
    ctx.stroke();
  }

  // Graceful curved low-poly palm fronds radiating from crown
  const fronds = [
    { ang: -2.85, len: 146, droop: 68 },
    { ang: -2.35, len: 158, droop: 48 },
    { ang: -1.78, len: 122, droop: 26 },
    { ang: -1.10, len: 132, droop: 32 },
    { ang: -0.58, len: 162, droop: 52 },
    { ang: -0.10, len: 144, droop: 72 },
    { ang: 3.12, len: 112, droop: 66 },
  ];
  for (let i = 0; i < fronds.length; i++) {
    const f = fronds[i];
    const ang = f.ang + sway * 0.04;
    const tipX = topX + Math.cos(ang) * f.len;
    const tipY = topY + Math.sin(ang) * f.len * 0.56 + f.droop;
    const ctrlX = topX + Math.cos(ang) * f.len * 0.52;
    const ctrlY = topY + Math.sin(ang) * f.len * 0.62 - 22;

    // Curved tapered frond with subtle notched palm leaflet underside
    ctx.fillStyle = i % 2 === 0 ? '#110326' : '#1b0738';
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.lineTo(lerp(ctrlX, tipX, 0.72), lerp(ctrlY, tipY, 0.72) + 8);
    ctx.lineTo(lerp(ctrlX, tipX, 0.56), lerp(ctrlY, tipY, 0.56) + 20);
    ctx.lineTo(lerp(ctrlX, tipX, 0.36), lerp(ctrlY, tipY, 0.36) + 12);
    ctx.lineTo(ctrlX, ctrlY + 26);
    ctx.lineTo(lerp(topX, ctrlX, 0.56), lerp(topY, ctrlY, 0.56) + 18);
    ctx.closePath();
    ctx.fill();

    // Glowing pink/cyan spine trim
    ctx.strokeStyle = i % 2 === 0 ? '#ff58c8' : '#00f5ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFloatingCheckerSlab(ctx, cx, cy, w, h, bob, tilt) {
  ctx.save();
  ctx.translate(cx, cy + bob);

  // Soft neon underside glow
  const glow = ctx.createRadialGradient(0, h * 0.7, 6, 0, h * 0.7, w * 0.65);
  glow.addColorStop(0, 'rgba(0, 245, 255, 0.34)');
  glow.addColorStop(1, 'rgba(0, 245, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-w * 0.75, -h, w * 1.5, h * 2.5);

  // 3D extruded neon slab underside thickness
  const thick = 16;
  ctx.fillStyle = '#2d0b5a';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(w * 0.5, tilt);
  ctx.lineTo(w * 0.5, tilt + thick);
  ctx.lineTo(-w * 0.5, thick);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff4cd8';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Isometric perspective checkerboard top surface
  const cols = 6;
  const rows = 3;
  const topDepth = h;
  const skew = 26;
  for (let r = 0; r < rows; r++) {
    const v0 = r / rows;
    const v1 = (r + 1) / rows;
    for (let c = 0; c < cols; c++) {
      const u0 = c / cols;
      const u1 = (c + 1) / cols;
      const pt = (u, v) => ({
        x: lerp(-w * 0.5 + skew * (1 - v), w * 0.5 - skew * (1 - v), u),
        y: lerp(-topDepth, 0, v) + tilt * u,
      });
      const p0 = pt(u0, v0);
      const p1 = pt(u1, v0);
      const p2 = pt(u1, v1);
      const p3 = pt(u0, v1);
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f8f2ff' : '#120526';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5 + skew, -topDepth);
  ctx.lineTo(w * 0.5 - skew, -topDepth + tilt);
  ctx.lineTo(w * 0.5, tilt);
  ctx.lineTo(-w * 0.5, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

function drawWireframePolyhedron(ctx, cx, cy, r, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  const top = { x: 0, y: -r * 1.15 };
  const bot = { x: 0, y: r * 1.15 };
  const ring = [];
  for (let i = 0; i < 6; i++) {
    const a = angle + (i / 6) * Math.PI * 2;
    ring.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.34 });
  }
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.32)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const p = ring[i];
    const next = ring[(i + 1) % 6];
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(p.x, p.y);
    ctx.moveTo(bot.x, bot.y);
    ctx.lineTo(p.x, p.y);
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(next.x, next.y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#b4ffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/**
 * Serious classical white marble Greco-Roman bust statue on a fluted Doric pedestal,
 * serenely observing the passing neon pelican!
 */
function drawClassicalBustStatue(ctx, baseX, baseY, poseCenterX) {
  ctx.save();
  ctx.translate(baseX, baseY);

  // Subtle marble bounce glow & grounded neon cast shadow
  const sh = ctx.createRadialGradient(-20, 4, 12, -20, 4, 118);
  sh.addColorStop(0, 'rgba(8, 2, 24, 0.72)');
  sh.addColorStop(1, 'rgba(8, 2, 24, 0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(-20, 4, 118, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle pastel-cyan floating Greek-key halo ring behind bust
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.48)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -346, 98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 79, 200, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, -346, 112, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // --- Fluted Doric Marble Pedestal ---
  const pedGrad = ctx.createLinearGradient(-56, 0, 56, 0);
  pedGrad.addColorStop(0.0, '#787e9e');
  pedGrad.addColorStop(0.28, '#e6e8f6');
  pedGrad.addColorStop(0.55, '#fbf9ff');
  pedGrad.addColorStop(0.84, '#b8a8ce');
  pedGrad.addColorStop(1.0, '#7c5686');

  // Stepped plinth base
  ctx.fillStyle = pedGrad;
  ctx.fillRect(-74, -22, 148, 22);
  ctx.fillRect(-62, -38, 124, 16);
  // Column shaft
  ctx.fillRect(-50, -214, 100, 176);
  // Capital molding
  ctx.fillRect(-62, -230, 124, 16);
  ctx.fillRect(-68, -242, 136, 12);

  // Carved flutes down shaft
  for (let fx = -40; fx <= 40; fx += 16) {
    ctx.fillStyle = 'rgba(72, 54, 104, 0.24)';
    ctx.fillRect(fx - 4, -210, 8, 168);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(fx - 4, -210, 2, 168);
  }
  // Neon cyan left / magenta right bounce rims on pedestal
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-68, -242);
  ctx.lineTo(-68, -230);
  ctx.moveTo(-50, -214);
  ctx.lineTo(-50, -38);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 76, 210, 0.75)';
  ctx.beginPath();
  ctx.moveTo(68, -242);
  ctx.lineTo(68, -230);
  ctx.moveTo(50, -214);
  ctx.lineTo(50, -38);
  ctx.stroke();

  // --- Sculpted Greco-Roman White Marble Bust ---
  // Small circular socle foot
  ctx.fillStyle = pedGrad;
  ctx.fillRect(-34, -260, 68, 18);
  ctx.beginPath();
  ctx.ellipse(0, -260, 38, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Broad classical shoulders & draped toga folds
  const marbleGrad = ctx.createLinearGradient(-74, -410, 74, -255);
  marbleGrad.addColorStop(0.0, '#d8f4ff'); // cool cyan rim light
  marbleGrad.addColorStop(0.28, '#f6f5fc');
  marbleGrad.addColorStop(0.62, '#dcd8ea');
  marbleGrad.addColorStop(1.0, '#b086b8'); // warm magenta bounce shadow

  ctx.fillStyle = marbleGrad;
  ctx.beginPath();
  ctx.moveTo(-68, -262);
  ctx.quadraticCurveTo(-76, -296, -34, -308);
  ctx.lineTo(-22, -318);
  ctx.lineTo(22, -318);
  ctx.lineTo(36, -308);
  ctx.quadraticCurveTo(76, -296, 68, -262);
  ctx.quadraticCurveTo(0, -248, -68, -262);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6c5a88';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Classical diagonal toga drape ridges across chest
  ctx.strokeStyle = 'rgba(116, 98, 148, 0.45)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-48, -298);
  ctx.quadraticCurveTo(-8, -276, 46, -266);
  ctx.moveTo(-36, -306);
  ctx.quadraticCurveTo(2, -286, 52, -276);
  ctx.moveTo(-24, -312);
  ctx.quadraticCurveTo(8, -294, 48, -286);
  ctx.stroke();

  // Muscular classical neck column
  ctx.fillStyle = marbleGrad;
  ctx.fillRect(-19, -346, 38, 34);
  ctx.fillStyle = 'rgba(92, 70, 128, 0.24)';
  ctx.beginPath();
  ctx.moveTo(-19, -338);
  ctx.quadraticCurveTo(0, -322, 19, -338);
  ctx.lineTo(19, -346);
  ctx.lineTo(-19, -346);
  ctx.closePath();
  ctx.fill();

  // Refined classical sculpted Greco-Roman marble head (3/4 stern turn toward passing pelican!)
  const faceGrad = ctx.createLinearGradient(-34, -400, 38, -340);
  faceGrad.addColorStop(0.0, '#eaf9ff'); // crisp cool cyan rim light
  faceGrad.addColorStop(0.28, '#fcfbff');
  faceGrad.addColorStop(0.62, '#d8d2ea');
  faceGrad.addColorStop(1.0, '#8d72a6'); // dramatic chiaroscuro magenta/violet shadow

  // Noble sculpted neck & sternocleidomastoid shadows
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-21, -354);
  ctx.lineTo(-22, -316);
  ctx.lineTo(20, -316);
  ctx.lineTo(19, -354);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(72, 54, 108, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-20, -348);
  ctx.quadraticCurveTo(-2, -326, 20, -340);
  ctx.lineTo(19, -354);
  ctx.lineTo(-21, -354);
  ctx.closePath();
  ctx.fill();

  // Sculpted angular jaw, cheekbones & cranial contour
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -392);
  ctx.bezierCurveTo(-36, -420, -18, -440, 6, -440);
  ctx.bezierCurveTo(32, -440, 42, -412, 36, -384);
  ctx.lineTo(31, -366);
  ctx.quadraticCurveTo(22, -344, 6, -334);
  ctx.lineTo(-6, -333);
  ctx.quadraticCurveTo(-22, -342, -29, -360);
  ctx.lineTo(-33, -374);
  ctx.closePath();
  ctx.fill();

  // Subtle carved cheekbone & temple shadow planes
  ctx.fillStyle = 'rgba(98, 76, 134, 0.24)';
  ctx.beginPath();
  ctx.moveTo(10, -408);
  ctx.lineTo(36, -398);
  ctx.lineTo(30, -364);
  ctx.lineTo(10, -350);
  ctx.quadraticCurveTo(18, -378, 10, -408);
  ctx.closePath();
  ctx.fill();

  // Cohesive sculpted Greco-Roman wavy hair mass (layered locks, NOT bubble circles!)
  const hairBase = ctx.createLinearGradient(-38, -448, 42, -386);
  hairBase.addColorStop(0.0, '#d8e8f8');
  hairBase.addColorStop(0.38, '#eeecfa');
  hairBase.addColorStop(0.75, '#a89ac4');
  hairBase.addColorStop(1.0, '#6a528a');
  ctx.fillStyle = hairBase;
  ctx.beginPath();
  ctx.moveTo(-35, -390);
  ctx.bezierCurveTo(-46, -406, -44, -432, -26, -444);
  ctx.bezierCurveTo(-12, -456, 16, -456, 30, -442);
  ctx.bezierCurveTo(48, -428, 48, -394, 35, -368);
  ctx.lineTo(28, -376);
  ctx.bezierCurveTo(32, -396, 26, -418, 12, -422);
  ctx.quadraticCurveTo(-6, -426, -24, -412);
  ctx.quadraticCurveTo(-30, -402, -30, -388);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92, 70, 126, 0.45)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Chiseled sweeping S-curve marble hair lock ridges
  const locks = [
    [-26, -436, -6, -442, 14, -430],
    [-34, -420, -16, -428, 4, -420],
    [-12, -448, 12, -448, 28, -432],
    [8, -432, 26, -422, 34, -398],
    [16, -414, 34, -406, 36, -384],
    [-38, -408, -28, -416, -22, -400],
  ];
  for (let i = 0; i < locks.length; i++) {
    const [x0, y0, cx1, cy1, x1, y1] = locks[i];
    ctx.strokeStyle = 'rgba(84, 62, 118, 0.5)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx1, cy1, x1, y1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0 - 1.5, y0 - 2.2);
    ctx.quadraticCurveTo(cx1 - 1.5, cy1 - 2.2, x1 - 1.5, y1 - 2.2);
    ctx.stroke();
  }

  // Sculpted classical ear tucked behind hair
  ctx.fillStyle = '#c8bedc';
  ctx.beginPath();
  ctx.ellipse(30, -384, 5.5, 11, 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Deeply shadowed classical brow sockets & noble knitted brow
  ctx.fillStyle = 'rgba(92, 72, 128, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-18, -390, 10, 5.2, 0.06, 0, Math.PI * 2);
  ctx.ellipse(6, -390, 10.5, 5.2, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#625082';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-29, -397);
  ctx.quadraticCurveTo(-18, -400, -7, -395);
  ctx.moveTo(-3, -395);
  ctx.quadraticCurveTo(7, -400, 19, -395);
  ctx.stroke();

  // Deadpan sculpted marble eyes subtly tracking horizontal position of the pelican
  const lookShift = clamp((poseCenterX - baseX) / 480, -1, 1) * 2.1;
  for (const ex of [-18, 6]) {
    ctx.fillStyle = '#f8f6ff';
    ctx.beginPath();
    ctx.ellipse(ex, -389, 6.2, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 68, 116, 0.65)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.fillStyle = 'rgba(84, 70, 118, 0.46)';
    ctx.beginPath();
    ctx.arc(ex + lookShift, -389, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Straight noble Greek nose bridge + soft nostril shadow plane
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-5, -396);
  ctx.lineTo(-10, -369);
  ctx.lineTo(-2, -367);
  ctx.lineTo(0, -394);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(92, 72, 128, 0.46)';
  ctx.beginPath();
  ctx.moveTo(-10, -369);
  ctx.lineTo(-2, -367);
  ctx.lineTo(2, -365);
  ctx.lineTo(-6, -364);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(92, 72, 128, 0.52)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, -396);
  ctx.lineTo(-10, -369);
  ctx.lineTo(0, -366);
  ctx.stroke();

  // Stern sculpted classical cupid-bow lips & subtle chin cleft
  ctx.fillStyle = 'rgba(130, 108, 162, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-14, -354);
  ctx.quadraticCurveTo(-8, -358, -5, -355);
  ctx.quadraticCurveTo(-1, -358, 4, -354);
  ctx.quadraticCurveTo(-5, -351, -14, -354);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#625082';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14, -353.5);
  ctx.quadraticCurveTo(-5, -355.5, 4, -353.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-5, -349, 6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(104, 84, 136, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-9, -340);
  ctx.quadraticCurveTo(-4, -337, 1, -340);
  ctx.stroke();

  // Crisp cyan neon rim highlight down left profile
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-34, -392);
  ctx.lineTo(-33, -374);
  ctx.lineTo(-29, -360);
  ctx.quadraticCurveTo(-22, -342, -8, -334);
  ctx.stroke();

  ctx.restore();
}

// ---------- Chrome-Neon Vaporwave Pelican & Bicycle Redraw ----------

function drawNeonWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Soft outer cyan bloom ring
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.35)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Dark tire core + crisp electric cyan outer tread
  ctx.strokeStyle = '#180838';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Hot-magenta chrome rim
  ctx.strokeStyle = '#ff4cd8';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r - 8.5, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating chrome-cyan spokes
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(180, 255, 255, 0.85)' : 'rgba(255, 130, 224, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
    ctx.stroke();
  }
  // Glowing valve stem cue for exact roll visibility
  ctx.strokeStyle = '#fff080';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r - 9, 0);
  ctx.lineTo(r - 19, 0);
  ctx.stroke();
  ctx.restore();

  // Glowing hub core
  ctx.fillStyle = '#180838';
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawNeonLeg(ctx, leg, isFar, s) {
  const grad = ctx.createLinearGradient(leg.hip.x, leg.hip.y, leg.foot.x, leg.foot.y);
  if (isFar) {
    grad.addColorStop(0, '#88289c');
    grad.addColorStop(1, '#c848a8');
  } else {
    grad.addColorStop(0, '#ff9860');
    grad.addColorStop(0.5, '#ff48b0');
    grad.addColorStop(1, '#00f5ff');
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#14042e';
  ctx.lineWidth = 9.5 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 6 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 1 * s);
  ctx.stroke();

  ctx.strokeStyle = grad;
  ctx.lineWidth = 5.4 * s;
  ctx.stroke();

  // Glowing ankle node
  ctx.fillStyle = isFar ? '#c870d8' : '#b4ffff';
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Sleek webbed foot on pedal
  ctx.fillStyle = isFar ? '#9c36a8' : '#ff58b8';
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x, leg.foot.y - 7 * s, leg.foot.x + 12 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8efcff';
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();
  ctx.restore();
}

function drawVaporPelicanBike(ctx, pose) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // 1. Far pedal & leg
  ctx.strokeStyle = '#70348c';
  ctx.lineWidth = 4.2 * s;
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.stroke();
  drawNeonLeg(ctx, p.legLeft, true, s);

  // 2. Far wing behind bike frame
  ctx.fillStyle = '#4c1878';
  ctx.strokeStyle = '#ff4cd8';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Wheels
  drawNeonWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawNeonWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // 4. Chain & chrome-iridescent diamond frame tubes
  ctx.strokeStyle = '#00f5ff';
  ctx.lineWidth = 2 * s;
  ctx.setLineDash([5 * s, 3 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  const frameGrad = ctx.createLinearGradient(b.rearHub.x, b.seatCluster.y, b.frontHub.x, b.bb.y);
  frameGrad.addColorStop(0.0, '#00f5ff');
  frameGrad.addColorStop(0.45, '#ffffff');
  frameGrad.addColorStop(0.75, '#ff4cd8');
  frameGrad.addColorStop(1.0, '#7828e8');

  const drawNeonTube = (a, c, w) => {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.strokeStyle = 'rgba(255, 76, 216, 0.36)';
    ctx.lineWidth = (w + 7) * s;
    ctx.stroke();
    ctx.strokeStyle = '#180638';
    ctx.lineWidth = (w + 2.4) * s;
    ctx.stroke();
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = w * s;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1, w * 0.28) * s;
    ctx.stroke();
  };

  drawNeonTube(b.rearHub, b.bb, 4.4);
  drawNeonTube(b.rearHub, b.seatCluster, 4.0);
  drawNeonTube(b.bb, b.seatCluster, 5.2);
  drawNeonTube(b.seatCluster, b.headTop, 4.8);
  drawNeonTube(b.bb, b.headBottom, 5.4);
  drawNeonTube(b.headTop, b.headBottom, 5.8);
  drawNeonTube(b.headBottom, b.frontHub, 4.6);

  // Chainring disc
  const crGrad = ctx.createRadialGradient(b.bb.x - 3, b.bb.y - 3, 2, b.bb.x, b.bb.y, 14 * s);
  crGrad.addColorStop(0, '#ffffff');
  crGrad.addColorStop(0.55, '#00f5ff');
  crGrad.addColorStop(1, '#581298');
  ctx.fillStyle = crGrad;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#180638';
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 6.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Seatpost, saddle, stem, handlebars & neon bell
  ctx.strokeStyle = '#e8f8ff';
  ctx.lineWidth = 3.8 * s;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();

  ctx.fillStyle = '#ff4cd8';
  ctx.strokeStyle = '#8efcff';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#00f5ff';
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // 5. Tail feathers with glowing cyan/pink tips
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    const tg = ctx.createLinearGradient(p.tailBase.x, p.tailBase.y, tip.x, tip.y);
    tg.addColorStop(0, '#f4eaff');
    tg.addColorStop(1, i % 2 === 0 ? '#00f5ff' : '#ff4cd8');
    ctx.fillStyle = tg;
    ctx.strokeStyle = '#180638';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4 * s, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 6. Sculptural chrome-pearl-to-synth-lilac pelican body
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

  const bodyGrad = ctx.createLinearGradient(p.head.x, p.crown.y, p.belly.x, p.belly.y + 24 * s);
  bodyGrad.addColorStop(0.0, '#ffffff');
  bodyGrad.addColorStop(0.35, '#d8f4ff');
  bodyGrad.addColorStop(0.68, '#f0d8ff');
  bodyGrad.addColorStop(1.0, '#9a48d8');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Glowing dual outer rim strokes (cyan + magenta)
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.55)';
  ctx.lineWidth = 4.6 * s;
  ctx.stroke();
  ctx.strokeStyle = '#ff68e0';
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();

  // 7. Chrome sunset bill & luminous gular pouch
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s, p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const pouchGrad = ctx.createLinearGradient(p.pouchBack.x, p.beakBaseBottom.y, p.pouchMid.x, p.pouchMid.y);
  pouchGrad.addColorStop(0, '#ff88d0');
  pouchGrad.addColorStop(0.55, '#ff48a4');
  pouchGrad.addColorStop(1, '#781888');
  ctx.fillStyle = pouchGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffb8f0';
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const beakGrad = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakTip.x, p.beakTip.y + 10 * s);
  beakGrad.addColorStop(0.0, '#fff29c');
  beakGrad.addColorStop(0.42, '#ff8868');
  beakGrad.addColorStop(0.76, '#ff38b8');
  beakGrad.addColorStop(1.0, '#481888');
  ctx.fillStyle = beakGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4 * s;
  ctx.stroke();

  // Chrome metallic specular ridge along bill
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 5 * s, p.beakBaseTop.y + 3 * s);
  ctx.lineTo(p.beakTip.x - 10 * s, p.beakTip.y + 1 * s);
  ctx.stroke();

  // 8. Sleek retro-futurist glowing eye with synth horizon glint
  ctx.fillStyle = '#00f5ff';
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#180434';
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff68e0';
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.pupil.x - 1 * s, p.pupil.y - 1 * s, 1.0 * s, 0, Math.PI * 2);
  ctx.fill();

  // 9. Near folded chrome-feather wing with electric cyan & magenta primaries
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  const wg = ctx.createLinearGradient(w.shoulder.x - 28 * s, w.shoulder.y, w.hand.x, w.hand.y);
  wg.addColorStop(0.0, '#18d8ff');
  wg.addColorStop(0.45, '#e8f4ff');
  wg.addColorStop(1.0, '#ff68e0');
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();

  // 10. Near avian reverse-joint leg & glowing pedal block
  drawNeonLeg(ctx, p.legRight, false, s);
  ctx.strokeStyle = '#e8f8ff';
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);
  ctx.stroke();
  ctx.fillStyle = '#00f5ff';
  ctx.fillRect(b.pedalRight.x - 11 * s, b.pedalRight.y - 2.5 * s, 22 * s, 5.5 * s);

  ctx.restore();
}

// ---------- CRT Scanlines, RGB Split & VHS Stutter OSD ----------

function drawVhsOverlay(ctx, env, stutter) {
  const { local, scrollDx, beatPhase } = env;
  ctx.save();
  ctx.translate(-scrollDx, 0);

  // Subtle horizontal CRT scanlines spanning exact viewport
  ctx.fillStyle = 'rgba(10, 0, 26, 0.14)';
  for (let y = 0; y < LOGIC_H; y += 4) {
    ctx.fillRect(LOGIC_MIN_X, y, LOGIC_MAX_X - LOGIC_MIN_X, 1.4);
  }

  // Soft purple-pink VHS vignette framing
  const vig = ctx.createRadialGradient(
    CENTER_X,
    LOGIC_H * 0.48,
    LOGIC_H * 0.34,
    CENTER_X,
    LOGIC_H * 0.5,
    (LOGIC_MAX_X - LOGIC_MIN_X) * 0.62
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(18, 2, 38, 0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(LOGIC_MIN_X, 0, LOGIC_MAX_X - LOGIC_MIN_X, LOGIC_H);

  // Delicate RGB chromatic aberration side accent on strong beats + intense burst during tape stutter!
  const splitAmp = stutter.active ? 7 + stutter.seamBurst * 16 : (beatPhase < 0.15 ? 2.2 : 0.8);
  if (splitAmp > 1.0) {
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255, 36, 128, ${(stutter.active ? 0.11 : 0.03).toFixed(3)})`;
    ctx.fillRect(LOGIC_MIN_X + splitAmp, 0, LOGIC_MAX_X - LOGIC_MIN_X, LOGIC_H);
    ctx.fillStyle = `rgba(0, 245, 255, ${(stutter.active ? 0.11 : 0.03).toFixed(3)})`;
    ctx.fillRect(LOGIC_MIN_X - splitAmp, 0, LOGIC_MAX_X - LOGIC_MIN_X, LOGIC_H);
    ctx.globalCompositeOperation = 'source-over';
  }

  // VHS horizontal tracking noise bar during the half-beat tape stutter loop [2.25..3.00)
  if (stutter.active) {
    const bandY = 120 + ((stutter.phase * 640 + stutter.idx * 185) % 720);
    const bandH = 18 + stutter.seamBurst * 26;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(LOGIC_MIN_X, bandY, LOGIC_MAX_X - LOGIC_MIN_X, bandH);

    // Deterministic static snow flecks inside tracking bar
    const seed = Math.floor(local * 24) * 199 + stutter.idx * 37;
    for (let i = 0; i < 64; i++) {
      const hx = hashInts(seed, i);
      const hy = hashInts(seed + 7, i);
      const sx = LOGIC_MIN_X + (hx / 4294967295) * (LOGIC_MAX_X - LOGIC_MIN_X);
      const sy = bandY + (hy / 4294967295) * bandH;
      const sw = 12 + (hx % 48);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(0, 245, 255, 0.65)' : i % 3 === 1 ? 'rgba(255, 76, 216, 0.62)' : 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(sx, sy, sw, 2.2);
    }

    // Crisp horizontal RGB tear lines above/below tracking bar
    ctx.fillStyle = 'rgba(0, 245, 255, 0.45)';
    ctx.fillRect(LOGIC_MIN_X, bandY - 3, LOGIC_MAX_X - LOGIC_MIN_X, 2);
    ctx.fillStyle = 'rgba(255, 40, 180, 0.48)';
    ctx.fillRect(LOGIC_MIN_X, bandY + bandH + 1, LOGIC_MAX_X - LOGIC_MIN_X, 2);
  }

  // VCR On-Screen Display (top-right safe corner)
  const osdX = LOGIC_MAX_X - 46;
  const osdY = 44;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.font = `700 28px ${FONT_MONO}`;
  const isSlowEntry = local >= 0 && local < 0.38;
  const isFastExit = local > 5.6;
  const osdLabel = stutter.active
    ? (stutter.phase < 0.48 ? '◀◀ REW' : 'STUTTER ×' + (stutter.idx + 1))
    : isSlowEntry
      ? 'SLOW ▸'
      : isFastExit
        ? 'FF ▸▸'
        : 'PLAY ▸';
  const osdColor = stutter.active ? '#ff58c8' : '#70ff88';
  // Classic VHS OSD black drop shadow + slight cyan/red split during stutter
  if (stutter.active) {
    ctx.fillStyle = 'rgba(0, 245, 255, 0.85)';
    ctx.fillText(osdLabel, osdX - 3, osdY);
    ctx.fillStyle = 'rgba(255, 40, 120, 0.85)';
    ctx.fillText(osdLabel, osdX + 3, osdY);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillText(osdLabel, osdX + 2.5, osdY + 2.5);
  ctx.fillStyle = osdColor;
  ctx.fillText(osdLabel, osdX, osdY);

  ctx.font = `600 18px ${FONT_MONO}`;
  const safeSec = Math.max(0, Math.min(59, Math.floor(local)));
  const subOsd = stutter.active
    ? 'TRACKING  ---||---'
    : `SP   00:${String(safeSec).padStart(2, '0')}   HI-FI`;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fillText(subOsd, osdX + 2, osdY + 37);
  ctx.fillStyle = '#e0f8ff';
  ctx.fillText(subOsd, osdX, osdY + 35);

  ctx.restore();
}

export default {
  id: 'vaporwave',
  index: 19,
  zh: '蒸汽波',
  en: 'Vaporwave',
  era: '2010s',

  getPoseOpts(t, local) {
    const stutter = getStutterInfo(local);
    if (!stutter.active) {
      return { pouchJiggleMul: 1.05 };
    }
    // Sync wheel rotation, crank, and subtle tape-skip bob to the exact 0.25s audio stutter slice!
    const sceneT0 = t - local;
    const stutterT = sceneT0 + stutter.stutterLocal;
    return {
      wheelAngleOverride: stutterT * (SCROLL_SPEED / WHEEL_R),
      crankAngleOverride: stutterT * (Math.PI * 2),
      pitchAngle: (stutter.seamBurst * 0.045) * (stutter.idx % 2 === 0 ? 1 : -1),
      pouchJiggleMul: 1.35,
    };
  },

  render(ctx, env) {
    const { local, scrollDx, pose, beatPhase, t } = env;
    const stutter = getStutterInfo(local);
    const visLocal = stutter.stutterLocal;
    const wideMinX = LOGIC_MIN_X - 780;
    const wideMaxX = LOGIC_MAX_X + 780;

    // 1. Vibrant pink-magenta, sunset-orange, deep violet & electric cyan sky
    drawVaporSky(ctx, wideMinX, wideMaxX, t, beatPhase);

    // 2. Far parallax (0.36x): giant horizontal-sliced glowing sunset orb + wireframe mountains
    drawParallaxLayer(ctx, env, 0.36, (pCtx, b) => {
      drawSlicedSunsetOrb(pCtx, 500, 442, 206, visLocal);
      drawWireframeMountains(pCtx, b.minX, b.maxX);
    });

    // 3. Infinite-horizon glowing neon magenta/cyan perspective grid ground (zero wheel slip!)
    drawNeonPerspectiveGrid(ctx, env, pose);

    // 4. Midground world-locked (1.0x): floating checkerboard slabs, wireframe gem, palms & marble bust!
    const beatBob = Math.sin(visLocal * Math.PI * 2 * 0.5) * 9;
    drawFloatingCheckerSlab(ctx, -210, 428, 178, 42, beatBob, 12);
    drawFloatingCheckerSlab(ctx, 132, 276, 132, 32, -beatBob * 0.7, -8);
    drawFloatingCheckerSlab(ctx, 1185, 396, 196, 46, beatBob * 0.85, -14);
    drawWireframePolyhedron(ctx, 270, 326 + beatBob * 0.6, 36, visLocal * 1.4);

    // Low-poly silhouette palm trees bleeding generously past both sides
    const sway = Math.sin(visLocal * 2.2);
    drawLowPolyPalm(ctx, -460, HORIZON_Y + 34, 0.92, -0.35, sway);
    drawLowPolyPalm(ctx, -110, HORIZON_Y + 62, 1.18, 0.32, sway * 0.85);
    drawLowPolyPalm(ctx, 1088, HORIZON_Y + 54, 1.15, -0.28, -sway * 0.9);
    drawLowPolyPalm(ctx, 1490, HORIZON_Y + 42, 0.95, 0.3, sway);

    // Classical white marble Greco-Roman bust statue on fluted pedestal serenely watching!
    drawClassicalBustStatue(ctx, 868, GROUND_Y - 12, pose.centerX);

    // Minimal floating vaporwave subtitle ribbon tucked cleanly under right checker slab
    ctx.save();
    ctx.fillStyle = 'rgba(26, 8, 54, 0.62)';
    safeRoundRect(ctx, 1084, 466 + beatBob * 0.85, 208, 32, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = `italic 700 16px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#ff98e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A E S T H E T I C', 1188, 483 + beatBob * 0.85);
    ctx.restore();

    // 5. Chrome-neon retro-futurist pelican & bicycle (with subtle stutter slice offset on seams)
    if (stutter.active && stutter.seamBurst > 0.35) {
      ctx.save();
      ctx.translate((stutter.idx % 2 === 0 ? 1 : -1) * stutter.seamBurst * 8, 0);
      ctx.globalAlpha = 0.28;
      drawVaporPelicanBike(ctx, pose);
      ctx.restore();
    }
    drawVaporPelicanBike(ctx, pose);

    // 6. Subtle CRT scanlines, vignette, RGB chromatic aberration & VHS stutter tracking bar + OSD
    drawVhsOverlay(ctx, env, stutter);

    // 7. Crisp retro neon-chrome title card (top-left safe zone)
    drawTitleCard(ctx, {
      env,
      index: 19,
      zh: '蒸汽波',
      en: 'Vaporwave',
      era: '2010s',
      style: 'neon',
      position: 'top-left',
      marginX: 42,
      marginY: 32,
      bg: 'rgba(20, 6, 44, 0.84)',
      border: '#00f5ff',
      accent: '#ff4fb8',
      titleColor: '#fff6ff',
      subColor: '#98faff',
      eraColor: '#ff70cc',
      fontZh: FONT_ZH,
      fontEn: FONT_DISPLAY,
    });
  },
};
