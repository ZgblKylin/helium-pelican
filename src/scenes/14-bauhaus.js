// Scene 14: Bauhaus Geometric Modernism (1919–1920s)
// Strict offset-print palette ONLY: Red (#d63329), Yellow (#eab308), Blue (#1e56a0),
// Black (#161616), Paper White (#f8f6f0) on warm paper (#f2ede2). ZERO gradients!
// Bar 1 gag (local ~ 2.0..3.8s): "形式追随功能" — the pelican & bike cleanly explode
// into a neatly ordered Bauhaus drafting grid array of pure circles, triangles, and rectangles,
// hold cleanly with caliper callout lines, then snap magnet-tight back together on the downbeat!
// Pure deterministic rendering.

import { GROUND_Y } from '../beat.js';
import { SPOKES } from '../rig.js';
import {
  rngFrom,
  lerp,
  easeOutCubic,
  easeInCubic,
} from '../kit/seeded.js';
import {
  rgba,
  drawParallaxLayer,
} from '../kit/draw.js';

const PAPER_BG = '#f2ede2';
const RED = '#d63329';
const YELLOW = '#eab308';
const BLUE = '#1e56a0';
const BLACK = '#161616';
const WHITE = '#f8f6f0';

// ---------- Subtle cached offset-print paper grain (strictly black/white micro-dots) ----------

let cachedGrain = null;
let grainAttempted = false;

function getOffsetGrainTile() {
  if (grainAttempted) return cachedGrain;
  grainAttempted = true;
  let canvas = null;
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
  } else if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(256, 256);
  }
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const rng = rngFrom(191901);
  for (let i = 0; i < 1600; i++) {
    const x = rng.float(0, 256);
    const y = rng.float(0, 256);
    const r = rng.float(0.6, 1.4);
    ctx.fillStyle = rng.chance(0.55) ? rgba(BLACK, 0.045) : rgba(WHITE, 0.09);
    ctx.fillRect(x, y, r, r);
  }
  cachedGrain = canvas;
  return cachedGrain;
}

// ---------- Far Parallax Constructivist Bauhaus Architecture (0.40x) ----------

const FACADE_BLOCKS = [
  { x: -1240, w: 220, h: 360, fill: BLUE, accent: YELLOW, type: 'grid' },
  { x: -960, w: 170, h: 520, fill: WHITE, accent: RED, type: 'tower' },
  { x: -720, w: 260, h: 280, fill: YELLOW, accent: BLACK, type: 'diag' },
  { x: -380, w: 240, h: 430, fill: WHITE, accent: BLUE, type: 'arch' },
  { x: -90, w: 140, h: 310, fill: RED, accent: WHITE, type: 'stripes' },
  { x: 110, w: 300, h: 250, fill: WHITE, accent: YELLOW, type: 'grid' },
  { x: 470, w: 165, h: 440, fill: BLUE, accent: WHITE, type: 'tower' },
  { x: 695, w: 270, h: 340, fill: WHITE, accent: RED, type: 'diag' },
  { x: 1020, w: 195, h: 540, fill: YELLOW, accent: BLUE, type: 'arch' },
  { x: 1280, w: 260, h: 300, fill: RED, accent: BLACK, type: 'grid' },
  { x: 1610, w: 190, h: 470, fill: WHITE, accent: BLUE, type: 'tower' },
  { x: 1875, w: 280, h: 350, fill: BLUE, accent: RED, type: 'diag' },
  { x: 2210, w: 180, h: 420, fill: WHITE, accent: YELLOW, type: 'stripes' },
];

function drawBauhausArchitecture(ctx, b) {
  // Subtle warm off-white offset-printed paper ground
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(b.minX, -20, b.width, 1040);

  // Fine drafting grid lines (strict carbon black at hairline alpha)
  ctx.save();
  ctx.strokeStyle = rgba(BLACK, 0.08);
  ctx.lineWidth = 1;
  const gStart = Math.floor(b.minX / 40) * 40;
  ctx.beginPath();
  for (let x = gStart; x <= b.maxX; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
  }
  for (let y = 0; y <= GROUND_Y; y += 40) {
    ctx.moveTo(b.minX, y);
    ctx.lineTo(b.maxX, y);
  }
  ctx.stroke();

  ctx.strokeStyle = rgba(BLACK, 0.14);
  ctx.beginPath();
  const mStart = Math.floor(b.minX / 160) * 160;
  for (let x = mStart; x <= b.maxX; x += 160) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
  }
  for (let y = 160; y <= GROUND_Y; y += 160) {
    ctx.moveTo(b.minX, y);
    ctx.lineTo(b.maxX, y);
  }
  ctx.stroke();
  ctx.restore();

  // Giant geometric solar discs & constructivist triangles floating in upper plane
  const suns = [
    { x: -640, y: 210, r: 86, col: RED },
    { x: 350, y: 185, r: 72, col: YELLOW },
    { x: 1180, y: 170, r: 92, col: RED },
    { x: 1940, y: 215, r: 78, col: YELLOW },
  ];
  for (let i = 0; i < suns.length; i++) {
    const s = suns[i];
    if (s.x + s.r < b.minX || s.x - s.r > b.maxX) continue;
    ctx.fillStyle = s.col;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    // Crisp half-cut black geometric chord
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(s.x - s.r * 1.25, s.y);
    ctx.lineTo(s.x + s.r * 1.25, s.y);
    ctx.stroke();
  }

  // Asymmetric Constructivist architectural facades
  for (let i = 0; i < FACADE_BLOCKS.length; i++) {
    const f = FACADE_BLOCKS[i];
    if (f.x + f.w < b.minX - 60 || f.x > b.maxX + 60) continue;
    const topY = GROUND_Y - f.h;

    // Main block
    ctx.fillStyle = f.fill;
    ctx.fillRect(f.x, topY, f.w, f.h);
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(f.x, topY, f.w, f.h);

    if (f.type === 'grid') {
      // Iconic Dessau curtain-wall square window matrix
      const cols = Math.max(3, Math.floor((f.w - 32) / 36));
      const rows = Math.max(3, Math.floor((f.h - 48) / 38));
      const cw = (f.w - 32) / cols;
      const ch = 26;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 7 === 0 ? f.accent : ((r * cols + c) % 2 === 0 ? BLACK : WHITE);
          ctx.fillRect(f.x + 16 + c * cw + 3, topY + 24 + r * 36, cw - 6, ch);
        }
      }
      // Horizontal cantilevered accent beam
      ctx.fillStyle = f.accent;
      ctx.fillRect(f.x - 18, topY - 12, f.w + 36, 12);
    } else if (f.type === 'tower') {
      // Tall modernist stair tower with stacked vertical strip & circle clock
      ctx.fillStyle = f.accent;
      ctx.fillRect(f.x + f.w * 0.2, topY + 22, 18, f.h - 40);
      ctx.fillStyle = BLACK;
      ctx.beginPath();
      ctx.arc(f.x + f.w * 0.65, topY + 62, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = YELLOW;
      ctx.beginPath();
      ctx.arc(f.x + f.w * 0.65, topY + 62, 11, 0, Math.PI * 2);
      ctx.fill();
      // Horizontal roof bar
      ctx.fillStyle = BLACK;
      ctx.fillRect(f.x - 10, topY, f.w + 46, 14);
    } else if (f.type === 'diag') {
      // Diagonal primary right triangle overlay
      ctx.fillStyle = f.accent;
      ctx.beginPath();
      ctx.moveTo(f.x, topY + f.h);
      ctx.lineTo(f.x + f.w, topY + f.h);
      ctx.lineTo(f.x + f.w, topY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (f.type === 'arch') {
      // Quarter-circle Bauhaus corner & nested disc
      ctx.fillStyle = f.accent;
      ctx.beginPath();
      ctx.moveTo(f.x, topY);
      ctx.arc(f.x, topY, Math.min(f.w, f.h) * 0.52, 0, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = BLACK;
      ctx.fillRect(f.x + 28, topY + f.h - 130, 32, 130);
      ctx.fillRect(f.x + 74, topY + f.h - 130, 32, 130);
    } else {
      // Bold constructivist horizontal stripes
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = s % 2 === 0 ? f.accent : BLACK;
        ctx.fillRect(f.x, topY + 26 + s * 44, f.w, 16);
      }
    }
  }
}

// ---------- Midground (1.0x): Compass Arcs, Typographic Ornaments & Drafting Marks ----------

const TYPO_MARKS = [
  { x: -1020, y: 742, text: '1919', col: RED, size: 54, vertical: false },
  { x: -580, y: 690, text: 'FORM', col: BLACK, size: 42, vertical: false },
  { x: -240, y: 760, text: 'BAUHAUS', col: BLUE, size: 30, vertical: true },
  { x: 165, y: 730, text: 'FUNKTION', col: BLACK, size: 34, vertical: false },
  { x: 880, y: 744, text: '1919', col: YELLOW, size: 62, vertical: false },
  { x: 1215, y: 702, text: 'FORM', col: RED, size: 48, vertical: false },
  { x: 1590, y: 738, text: 'DESSAU', col: BLUE, size: 36, vertical: false },
  { x: 1960, y: 720, text: 'FUNKTION', col: BLACK, size: 38, vertical: false },
];

function drawMidgroundDrafting(ctx) {
  // Repeating precision compass arcs & diagonal construction rules across [-1320, 2320]
  ctx.save();
  for (let cx = -1120; cx <= 2120; cx += 540) {
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, GROUND_Y, 175, Math.PI, Math.PI * 1.48);
    ctx.stroke();

    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(cx + 120, GROUND_Y, 240, Math.PI * 1.05, Math.PI * 1.62);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small right-angle crosshair registration dot
    ctx.strokeStyle = RED;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, GROUND_Y - 175);
    ctx.lineTo(cx + 12, GROUND_Y - 175);
    ctx.moveTo(cx, GROUND_Y - 187);
    ctx.lineTo(cx, GROUND_Y - 163);
    ctx.stroke();

    // Geometric roadside pylon (pure primary triangle + black post)
    ctx.fillStyle = BLACK;
    ctx.fillRect(cx - 2, GROUND_Y - 72, 4, 72);
    ctx.fillStyle = cx % 1080 === 0 ? RED : YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y - 102);
    ctx.lineTo(cx + 18, GROUND_Y - 70);
    ctx.lineTo(cx - 18, GROUND_Y - 70);
    ctx.closePath();
    ctx.fill();
  }

  // Minimalist bold sans-serif typographic ornaments
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  for (let i = 0; i < TYPO_MARKS.length; i++) {
    const m = TYPO_MARKS[i];
    ctx.save();
    ctx.translate(m.x, m.y);
    if (m.vertical) ctx.rotate(-Math.PI * 0.5);
    ctx.font = `900 ${m.size}px "Futura", "Helvetica Neue", "Arial Black", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = m.col;
    ctx.fillText(m.text, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Ground Baseline (1.0x solid black geometric ruler) ----------

function drawBauhausBaseline(ctx) {
  // Subtle lower paper band below baseline
  ctx.fillStyle = WHITE;
  ctx.fillRect(-1360, GROUND_Y, 3720, 180);

  // Rhythmic flat primary color-block bar directly beneath black baseline
  const blockW = 240;
  const cols = [RED, YELLOW, BLUE, BLACK];
  for (let x = -1440; x <= 2400; x += blockW) {
    const idx = ((Math.round(x / blockW) % cols.length) + cols.length) % cols.length;
    ctx.fillStyle = cols[idx];
    ctx.fillRect(x, GROUND_Y + 8, blockW, 12);
  }

  // Crisp uniform-width solid black geometric baseline at GROUND_Y = 842
  ctx.fillStyle = BLACK;
  ctx.fillRect(-1360, GROUND_Y - 1, 3720, 9);

  // Precision drafting scale ruler ticks & tabular coordinates scrolling at 1.0x
  ctx.strokeStyle = BLACK;
  ctx.fillStyle = BLACK;
  ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.beginPath();
  for (let x = -1320; x <= 2320; x += 20) {
    const major = x % 120 === 0;
    const med = x % 60 === 0;
    const th = major ? 26 : med ? 16 : 9;
    ctx.moveTo(x, GROUND_Y + 20);
    ctx.lineTo(x, GROUND_Y + 20 + th);
  }
  ctx.stroke();

  for (let x = -1200; x <= 2160; x += 120) {
    ctx.fillText(String(x), x, GROUND_Y + 50);
  }
}

// ---------- Exploded Diagram Morph Helpers (Bar 1 Gag: "形式追随功能") ----------

function getExplodeFactor(local) {
  if (local < 1.95 || local > 3.70) return 0;
  if (local < 2.38) return easeOutCubic((local - 1.95) / 0.43);
  if (local <= 3.30) return 1.0;
  return 1 - easeInCubic((local - 3.30) / 0.40);
}

function getSnapLockFlash(local) {
  if (local < 3.66 || local > 3.96) return 0;
  return 1 - (local - 3.66) / 0.30;
}

function drawPureWheel(ctx, cx, cy, r, angle, rimAccent, hubColor) {
  ctx.save();
  ctx.translate(cx, cy);

  // Crisp inner white disc backing
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
  ctx.fill();

  // Outer pure black uniform tire circle
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
  ctx.stroke();

  // Inner primary accent ring
  ctx.strokeStyle = rimAccent;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 10, 0, Math.PI * 2);
  ctx.stroke();

  // 16 exact straight radii spokes
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    ctx.strokeStyle = i === 0 ? YELLOW : BLACK;
    ctx.lineWidth = i === 0 ? 3.5 : 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
    ctx.stroke();
  }
  // Tiny primary square valve marker
  ctx.fillStyle = RED;
  ctx.fillRect(r - 18, -3.5, 7, 7);
  ctx.restore();

  // Hub disc
  ctx.fillStyle = hubColor;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLinePart(ctx, ax, ay, bx, by, tx, ty, rot, f, color, width) {
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const len = Math.hypot(bx - ax, by - ay);
  const ang = Math.atan2(by - ay, bx - ax);
  const px = lerp(mx, tx, f);
  const py = lerp(my, ty, f);
  const pa = lerp(ang, rot, f);

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(pa);
  ctx.fillStyle = color;
  ctx.fillRect(-len * 0.5, -width * 0.5, len, width);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-len * 0.5, -width * 0.5, len, width);
  ctx.restore();
}

function drawBlueprintBackdrop(ctx, anchorX, anchorY, alpha) {
  const x = anchorX - 332;
  const y = anchorY - 220;
  const w = 664;
  const h = 440;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Crisp flat offset-print plate behind exploded diagram
  ctx.fillStyle = WHITE;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  // Header strip strictly in Bauhaus black + red square marker
  ctx.fillStyle = BLACK;
  ctx.fillRect(x, y, w, 38);
  ctx.fillStyle = RED;
  ctx.fillRect(x, y, 38, 38);
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(x + 19, y + 19, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = WHITE;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '800 18px "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('形式追随功能  ·  FORM FOLLOWS FUNCTION  (1919)', x + 52, y + 20);

  // 3x5 precision modular drafting grid lines
  ctx.strokeStyle = rgba(BLACK, 0.22);
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  for (let c = 1; c < 4; c++) {
    const gx = x + (w / 4) * c;
    ctx.beginPath();
    ctx.moveTo(gx, y + 50);
    ctx.lineTo(gx, y + h - 24);
    ctx.stroke();
  }
  for (let r = 1; r < 3; r++) {
    const gy = y + 50 + ((h - 74) / 3) * r;
    ctx.beginPath();
    ctx.moveTo(x + 20, gy);
    ctx.lineTo(x + w - 20, gy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Proportional caliper dimension bar along bottom edge
  const cy = y + h - 18;
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 24, cy);
  ctx.lineTo(x + w - 24, cy);
  ctx.moveTo(x + 24, cy - 7);
  ctx.lineTo(x + 24, cy + 7);
  ctx.moveTo(x + w - 24, cy - 7);
  ctx.lineTo(x + w - 24, cy + 7);
  ctx.stroke();

  // Micro spec labels inside grid cells
  const labels = [
    [0, 0, 'A · 尾翼 △'],
    [1, 0, 'B · 躯干 ○'],
    [2, 0, 'C · 头部 ○'],
    [3, 0, 'D · 喙部 △'],
    [0, 1, 'E · 翼片 △'],
    [1, 1, 'F · 喉囊 ◡'],
    [2, 1, 'G · 车架 ┼'],
    [3, 1, 'H · 车鞍 ▬'],
    [0, 2, 'I · 后轮 Ø112'],
    [1, 2, 'J · 曲柄 ○'],
    [2, 2, 'K · 鸟足 ∠'],
    [3, 2, 'L · 前轮 Ø112'],
  ];
  ctx.font = '700 12px "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = BLACK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (let i = 0; i < labels.length; i++) {
    const [col, row, text] = labels[i];
    const lx = x + col * (w / 4) + 12;
    const ly = y + 54 + row * ((h - 74) / 3);
    ctx.fillText(text, lx, ly);
  }

  ctx.restore();
}

function drawBauhausPelicanBike(ctx, pose, f, snapFlash) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  // Grid anchor centered neatly above baseline inside viewport
  const ax = pose.centerX;
  const ay = GROUND_Y - 392;
  const gx = (col) => ax - 332 + (col + 0.5) * (664 / 4);
  const gy = (row) => ay - 220 + 50 + (row + 0.58) * ((440 - 74) / 3);

  // Blueprint plate fades in cleanly while exploding
  if (f > 0.01) {
    drawBlueprintBackdrop(ctx, ax, ay, f);
  }

  // Flat solid black ground shadow bar (zero blur!) fading cleanly while exploded
  if (f < 0.99) {
    ctx.save();
    ctx.globalAlpha = 1 - f;
    ctx.fillStyle = BLACK;
    ctx.fillRect((pose.rearContact.x + pose.frontContact.x) * 0.5 - 98 * s, GROUND_Y - 1, 196 * s, 9);
    ctx.restore();
  }

  // --- 1. Wheels (Row 2, Col 0 & Col 3) ---
  drawPureWheel(
    ctx,
    lerp(b.rearHub.x, gx(0), f),
    lerp(b.rearHub.y, gy(2), f),
    lerp(pose.wheelR, 38, f),
    pose.wheelAngle,
    BLUE,
    RED
  );
  drawPureWheel(
    ctx,
    lerp(b.frontHub.x, gx(3), f),
    lerp(b.frontHub.y, gy(2), f),
    lerp(pose.wheelR, 38, f),
    pose.wheelAngle,
    RED,
    BLUE
  );

  // --- 2. Pure geometric frame tubes (collected into Cell G when exploded!) ---
  const fx = gx(2);
  const fy = gy(1);
  drawLinePart(ctx, b.rearHub.x, b.rearHub.y, b.bb.x, b.bb.y, fx - 12, fy + 24, 0, f, BLACK, 6.2 * s);
  drawLinePart(ctx, b.rearHub.x, b.rearHub.y, b.seatCluster.x, b.seatCluster.y, fx - 24, fy + 6, 0, f, BLACK, 5.4 * s);
  drawLinePart(ctx, b.bb.x, b.bb.y, b.seatCluster.x, b.seatCluster.y, fx + 4, fy + 10, Math.PI * 0.5, f, BLUE, 7.2 * s);
  drawLinePart(ctx, b.seatCluster.x, b.seatCluster.y, b.headTop.x, b.headTop.y, fx + 10, fy - 18, 0, f, RED, 7.0 * s);
  drawLinePart(ctx, b.bb.x, b.bb.y, b.headBottom.x, b.headBottom.y, fx + 4, fy - 4, 0, f, RED, 7.2 * s);
  drawLinePart(ctx, b.headTop.x, b.headTop.y, b.headBottom.x, b.headBottom.y, fx + 40, fy + 6, Math.PI * 0.5, f, BLUE, 7.6 * s);
  drawLinePart(ctx, b.headBottom.x, b.headBottom.y, b.frontHub.x, b.frontHub.y, fx + 26, fy + 8, Math.PI * 0.5, f, BLUE, 6.2 * s);

  // Handlebar straight geometric bar & seatpost
  drawLinePart(ctx, b.seatCluster.x, b.seatCluster.y, b.seatPostTop.x, b.seatPostTop.y, gx(3) - 18, gy(1) + 18, Math.PI * 0.5, f, BLACK, 5 * s);
  drawLinePart(ctx, b.headTop.x, b.headTop.y, b.stemTop.x, b.stemTop.y, gx(3) + 2, gy(1) + 18, Math.PI * 0.5, f, BLACK, 5 * s);
  drawLinePart(ctx, b.stemTop.x, b.stemTop.y, b.handlebarTip.x, b.handlebarTip.y, gx(3) + 18, gy(1) + 16, 0, f, BLACK, 5.4 * s);

  // Saddle bar + bell disc (Cell H)
  ctx.save();
  ctx.translate(lerp(b.saddleMid.x, gx(3), f), lerp(b.saddleMid.y, gy(1) - 12, f));
  ctx.fillStyle = BLACK;
  ctx.fillRect(-23 * s, -5 * s, 46 * s, 10 * s);
  ctx.restore();
  ctx.save();
  ctx.translate(lerp(b.bell.x, gx(3) + 34, f), lerp(b.bell.y - 3 * s, gy(1) - 12, f));
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(0, 0, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- 3. Chainring & Crank Arms (Cell J) ---
  const crX = lerp(b.bb.x, gx(1), f);
  const crY = lerp(b.bb.y, gy(2), f);
  // Geometric crank arms connecting bottom bracket to pedals
  drawLinePart(ctx, b.bb.x, b.bb.y, b.pedalLeft.x, b.pedalLeft.y, crX - 20, gy(2) + 26, 0, f, BLUE, 5.2 * s);
  drawLinePart(ctx, b.bb.x, b.bb.y, b.pedalRight.x, b.pedalRight.y, crX + 20, gy(2) + 26, 0, f, BLACK, 5.6 * s);
  ctx.save();
  ctx.translate(crX, crY);
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(0, 0, lerp(14.5 * s, 23, f), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.arc(0, 0, lerp(6.2 * s, 9, f), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Pure flat rectangular pedal blocks
  const drawPedalBlock = (pt, tx, ty, col) => {
    ctx.save();
    ctx.translate(lerp(pt.x, tx, f), lerp(pt.y, ty, f));
    ctx.fillStyle = col;
    ctx.fillRect(-10 * s, -2.5 * s, 20 * s, 5.5 * s);
    ctx.restore();
  };
  drawPedalBlock(b.pedalLeft, crX - 22, gy(2) + 36, BLUE);
  drawPedalBlock(b.pedalRight, crX + 22, gy(2) + 36, BLACK);

  // --- 4. Pure geometric Avian Legs & Pedals (Cell K when exploded) ---
  const drawGeoLeg = (leg, isFar, colOff) => {
    const legColUpper = isFar ? BLUE : YELLOW;
    drawLinePart(
      ctx,
      leg.hip.x,
      leg.hip.y + 6 * s,
      leg.ankle.x,
      leg.ankle.y,
      gx(2) - 18 + colOff,
      gy(2) - 8,
      Math.PI * 0.35,
      f,
      legColUpper,
      7.2 * s
    );
    drawLinePart(
      ctx,
      leg.ankle.x,
      leg.ankle.y,
      leg.foot.x,
      leg.foot.y,
      gx(2) + 8 + colOff,
      gy(2) + 8,
      -Math.PI * 0.35,
      f,
      BLACK,
      6.0 * s
    );
    // Circular backward-bending ankle pivot dot
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(
      lerp(leg.ankle.x, gx(2) + colOff, f),
      lerp(leg.ankle.y, gy(2) - 2, f),
      5.2 * s,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Right-triangle webbed foot gripping pedal
    const fxP = lerp(leg.foot.x, gx(2) + colOff + 8, f);
    const fyP = lerp(leg.foot.y, gy(2) + 28, f);
    ctx.fillStyle = BLACK;
    ctx.beginPath();
    ctx.moveTo(fxP - 11 * s, fyP + 3 * s);
    ctx.lineTo(fxP + 13 * s, fyP + 3 * s);
    ctx.lineTo(fxP + 2 * s, fyP - 7 * s);
    ctx.closePath();
    ctx.fill();
  };
  drawGeoLeg(p.legLeft, true, -24);

  // --- 5. Tail Red Sharp Triangle Fan (Cell A) ---
  ctx.save();
  ctx.translate(lerp(p.tailBase.x + 8 * s, gx(0) + 12, f), lerp(p.tailBase.y + 4 * s, gy(0) + 6, f));
  ctx.fillStyle = RED;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(6 * s, -12 * s);
  ctx.lineTo(-42 * s, -22 * s);
  ctx.lineTo(-28 * s, 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.moveTo(4 * s, 0);
  ctx.lineTo(-34 * s, 12 * s);
  ctx.lineTo(-10 * s, 18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- 6. Torso Circle + Breast Blue Quarter-Circle + Vertical Neck Rect (Cell B) ---
  const bodyX = lerp(p.belly.x - 10 * s, gx(1), f);
  const bodyY = lerp(p.belly.y - 16 * s, gy(0) + 8, f);
  ctx.save();
  ctx.translate(bodyX, bodyY);
  // Crisp paper-white main circle torso
  ctx.fillStyle = WHITE;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 34 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Interlocking Bauhaus blue quarter-circle breast wedge
  ctx.fillStyle = BLUE;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 34 * s, -Math.PI * 0.45, Math.PI * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp vertical rectangular neck column joining torso to head
  drawLinePart(
    ctx,
    p.neckBase.x,
    p.neckBase.y,
    p.head.x - 2 * s,
    p.head.y + 8 * s,
    gx(1) + 46,
    gy(0) + 6,
    Math.PI * 0.5,
    f,
    WHITE,
    18 * s
  );

  // --- 7. Head Circle + Dot Eye + Geometric Crest Triangle (Cell C) ---
  const headX = lerp(p.head.x, gx(2), f);
  const headY = lerp(p.head.y, gy(0) + 6, f);
  ctx.save();
  ctx.translate(headX, headY);
  // Crest triangle behind crown
  ctx.fillStyle = YELLOW;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-10 * s, -12 * s);
  ctx.lineTo(-28 * s, -20 * s);
  ctx.lineTo(-16 * s, 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pure circle head
  ctx.fillStyle = WHITE;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 17 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stark Bauhaus black dot eye
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.arc(7 * s, -2 * s, 4.4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // --- 8. Sharp Yellow Triangle Long Beak (Cell D) ---
  const beakAx = lerp(p.beakBaseTop.x, gx(3) - 34, f);
  const beakAy = lerp(p.beakBaseTop.y, gy(0) - 4, f);
  const beakDx = p.beakTip.x - p.beakBaseTop.x;
  const beakDy = p.beakTip.y - p.beakBaseTop.y;
  const bkRot = lerp(0, -Math.atan2(beakDy, beakDx), f);
  ctx.save();
  ctx.translate(beakAx, beakAy);
  ctx.rotate(bkRot);
  ctx.fillStyle = YELLOW;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(beakDx, beakDy);
  ctx.lineTo(-2 * s, 14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Red sharp beak nail tip triangle
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(beakDx - 12 * s, beakDy - 2 * s);
  ctx.lineTo(beakDx + 3 * s, beakDy + 1 * s);
  ctx.lineTo(beakDx - 6 * s, beakDy + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- 9. Blue/Yellow Semicircle Gular Pouch (Cell F) ---
  const pouchX = lerp((p.pouchBack.x + p.pouchFront.x) * 0.5, gx(1), f);
  const pouchY = lerp(p.beakBaseBottom.y + 2 * s, gy(1) - 10, f);
  const pouchR = clampRadius(Math.hypot(p.pouchFront.x - p.pouchBack.x, p.pouchFront.y - p.pouchBack.y) * 0.5, 22 * s, 32 * s);
  ctx.save();
  ctx.translate(pouchX, pouchY);
  ctx.fillStyle = BLUE;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, pouchR, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Concentric yellow inner semicircle accent
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(0, 0, pouchR * 0.58, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- 10. Interlocking Color-Block Wing Triangles & Circles (Cell E) ---
  // Geometric forearm bar linking wing elbow to handlebar grip
  drawLinePart(ctx, p.wingRight.elbow.x, p.wingRight.elbow.y, p.wingRight.hand.x, p.wingRight.hand.y, gx(0) + 30, gy(1) + 28, 0, f, RED, 7.0 * s);
  const wx = lerp(p.wingRight.elbow.x - 4 * s, gx(0), f);
  const wy = lerp(p.wingRight.elbow.y - 6 * s, gy(1) + 4, f);
  ctx.save();
  ctx.translate(wx, wy);
  // Blue primary wing triangle
  ctx.fillStyle = BLUE;
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-26 * s, -16 * s);
  ctx.lineTo(28 * s, 12 * s);
  ctx.lineTo(-18 * s, 26 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Black acute wing tip wedge
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.moveTo(-36 * s, 18 * s);
  ctx.lineTo(-18 * s, 26 * s);
  ctx.lineTo(-26 * s, -4 * s);
  ctx.closePath();
  ctx.fill();
  // Red shoulder pivot circle
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(-14 * s, -12 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- 11. Near Avian Leg & Pedal ---
  drawGeoLeg(p.legRight, false, 20);

  // Magnetic snap-lock registration crosshair burst right on the downbeat (local ~ 3.66..3.96s)
  if (snapFlash > 0.01) {
    ctx.save();
    ctx.globalAlpha = snapFlash;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 2.8;
    const rad = 82 + (1 - snapFlash) * 46;
    ctx.beginPath();
    ctx.arc(pose.centerX, GROUND_Y - 120, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pose.centerX - rad - 18, GROUND_Y - 120);
    ctx.lineTo(pose.centerX + rad + 18, GROUND_Y - 120);
    ctx.moveTo(pose.centerX, GROUND_Y - 120 - rad - 18);
    ctx.lineTo(pose.centerX, GROUND_Y - 120 + rad + 18);
    ctx.stroke();
    ctx.restore();
  }
}

function clampRadius(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ---------- Asymmetric Bauhaus Grid Title Card ----------

function drawBauhausTitleCard(ctx, env) {
  const x = env.minX + 44;
  const y = 34;
  const w = 386;
  const h = 118;

  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  // Main offset-printed paper card (zero rounded corners, zero drop shadow blur)
  ctx.fillStyle = WHITE;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  // Left vertical tri-primary Bauhaus bar
  const bw = 20;
  ctx.fillStyle = RED;
  ctx.fillRect(x, y, bw, h * 0.42);
  ctx.fillStyle = YELLOW;
  ctx.fillRect(x, y + h * 0.42, bw, h * 0.28);
  ctx.fillStyle = BLUE;
  ctx.fillRect(x, y + h * 0.70, bw, h * 0.30);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + bw, y);
  ctx.lineTo(x + bw, y + h);
  ctx.stroke();

  // Top solid carbon-black header band
  ctx.fillStyle = BLACK;
  ctx.fillRect(x + bw, y, w - bw, 30);

  // Pure Bauhaus corner micro-glyph (circle + triangle + square)
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(x + w - 58, y + 15, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.moveTo(x + w - 42, y + 22);
  ctx.lineTo(x + w - 34, y + 8);
  ctx.lineTo(x + w - 26, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = BLUE;
  ctx.fillRect(x + w - 20, y + 9, 12, 12);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '800 14px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = WHITE;
  ctx.fillText('14  /  1919–1920s', x + bw + 14, y + 15);

  ctx.textBaseline = 'top';
  ctx.font = '900 30px "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = BLACK;
  ctx.fillText('包豪斯几何现代主义', x + bw + 14, y + 40);

  ctx.font = '800 15px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = BLUE;
  ctx.fillText('BAUHAUS MODERNISM', x + bw + 14, y + 84);

  ctx.restore();
}

// ---------- Scene Export ----------

export default {
  id: 'bauhaus',
  index: 14,
  zh: '包豪斯几何现代主义',
  en: 'Bauhaus Modernism',
  era: '1919–1920s',

  render(ctx, env) {
    // 1. Far parallax (0.40x): paper ground, drafting grid & asymmetric Constructivist facades
    drawParallaxLayer(
      ctx,
      env,
      0.40,
      (pCtx, b) => {
        drawBauhausArchitecture(pCtx, b);
      },
      { bleed: 540 }
    );

    // Subtle offset-printed paper micro-grain overlay (strictly black/white tiny specks)
    const grain = getOffsetGrainTile();
    if (grain) {
      ctx.save();
      const tw = grain.width;
      const th = grain.height;
      for (let y = 0; y < 1000; y += th) {
        for (let x = -1280; x < 2280; x += tw) {
          ctx.drawImage(grain, x, y);
        }
      }
      ctx.restore();
    }

    // 2. Midground (1.0x world-locked): compass arcs, pylons & minimalist typographic ornaments
    drawMidgroundDrafting(ctx);

    // 3. Solid black uniform-width geometric baseline with precision scale ticks
    drawBauhausBaseline(ctx);

    // 4. Pure geometric primitive pelican & bike + Bar 1 "形式追随功能" exploded diagram gag
    const explodeFactor = getExplodeFactor(env.local);
    const snapFlash = getSnapLockFlash(env.local);
    drawBauhausPelicanBike(ctx, env.pose, explodeFactor, snapFlash);

    // 5. Crisp asymmetric Bauhaus grid title card
    drawBauhausTitleCard(ctx, env);
  },
};
