// Scene 13: Edvard Munch — The Scream (1893)
// Writhing blood-red/orange/sulfur Expressionist sky ribbons, undulating dark fjord & sailboats,
// strongly angled wooden perspective bridge railings & ochre-sienna planks, ominous top-hat figures,
// anxious long-arc pastel/oil pelican & bike with subtle speed-anxiety vibration, and bar-1 gag:
// the startled bridge passerby slams hands to cheeks in a deadpan silent scream with radiating arcs!
// Pure deterministic rendering.

import { GROUND_Y } from '../beat.js';
import { SPOKES } from '../rig.js';
import {
  rngFrom,
  clamp,
  lerp,
  easeOutCubic,
  easeInCubic,
} from '../kit/seeded.js';
import {
  rgba,
  drawParallaxLayer,
} from '../kit/draw.js';

const PALETTE = {
  crimson: '#8f1719',
  bloodRed: '#bd271d',
  vermilion: '#e04a1e',
  orange: '#f07424',
  amber: '#f29f2d',
  sulfur: '#f3cb46',
  sulfurPale: '#f7e68b',
  plumDark: '#2c1724',
  fjordDeep: '#0d1924',
  fjordNavy: '#132738',
  fjordTeal: '#1a3f4a',
  fjordSlate: '#264f5a',
  headland: '#1c2b35',
  railShadow: '#151114',
  railUmber: '#4d2716',
  railSienna: '#7d4423',
  railOchre: '#c67e36',
  plankBase: '#9e622f',
  plankLight: '#c98740',
  plankDark: '#3f2213',
  inkBlack: '#0d121d',
  navyInk: '#162033',
  creamBone: '#e9e2c8',
  sicklyPale: '#cbd0b3',
  ghostGreen: '#99ab92',
};

// ---------- Precomputed Expressionist pastel stroke arrays ----------

function buildSkyRibbons() {
  const rng = rngFrom(189301);
  const ribbons = [];
  const specs = [
    { y: 28, h: 52, col: PALETTE.crimson, hi: PALETTE.bloodRed, amp: 24, freq: 0.0028, phase: 0.2 },
    { y: 68, h: 48, col: PALETTE.bloodRed, hi: PALETTE.vermilion, amp: 32, freq: 0.0034, phase: 1.4 },
    { y: 112, h: 46, col: PALETTE.vermilion, hi: PALETTE.orange, amp: 38, freq: 0.0030, phase: 2.3 },
    { y: 158, h: 42, col: PALETTE.orange, hi: PALETTE.sulfur, amp: 34, freq: 0.0038, phase: 0.9 },
    { y: 196, h: 36, col: PALETTE.bloodRed, hi: PALETTE.vermilion, amp: 40, freq: 0.0026, phase: 3.1 },
    { y: 238, h: 40, col: PALETTE.amber, hi: PALETTE.sulfurPale, amp: 36, freq: 0.0033, phase: 1.8 },
    { y: 278, h: 42, col: PALETTE.vermilion, hi: PALETTE.crimson, amp: 30, freq: 0.0041, phase: 0.5 },
    { y: 318, h: 38, col: PALETTE.orange, hi: PALETTE.amber, amp: 28, freq: 0.0031, phase: 2.7 },
    { y: 356, h: 34, col: PALETTE.sulfur, hi: PALETTE.sulfurPale, amp: 24, freq: 0.0036, phase: 1.1 },
    { y: 392, h: 34, col: PALETTE.bloodRed, hi: PALETTE.orange, amp: 20, freq: 0.0029, phase: 2.2 },
    { y: 428, h: 30, col: PALETTE.fjordSlate, hi: PALETTE.amber, amp: 16, freq: 0.0034, phase: 0.7 },
  ];
  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const streaks = [];
    for (let x = -1380; x <= 2380; x += rng.float(95, 165)) {
      streaks.push({
        x,
        dy: rng.range(-sp.h * 0.34, sp.h * 0.34),
        len: rng.float(110, 230),
        lw: rng.float(5, 11),
        col: rng.chance(0.42) ? sp.hi : (rng.chance(0.18) ? PALETTE.plumDark : sp.col),
        alpha: rng.float(0.28, 0.62),
      });
    }
    ribbons.push({ ...sp, streaks, seed: 189310 + i });
  }
  return ribbons;
}

const SKY_RIBBONS = buildSkyRibbons();

// Ghostly distant sailboat silhouettes on the fjord
const SAILBOATS = [
  { x: -740, y: 540, s: 0.85 },
  { x: 185, y: 558, s: 1.05 },
  { x: 510, y: 526, s: 0.72 },
  { x: 1210, y: 552, s: 0.95 },
  { x: 1860, y: 534, s: 0.8 },
];

// Ominous shadowy top-hat figures standing along the bridge (world X, 1.0x)
const TOPHAT_FIGURES = [
  { x: -840, h: 196, lean: 0.05 },
  { x: -782, h: 184, lean: -0.02 },
  { x: -195, h: 204, lean: 0.04 },
  { x: -126, h: 188, lean: -0.01 },
  { x: 1410, h: 198, lean: 0.03 },
  { x: 1472, h: 186, lean: -0.03 },
];

// Iconic startled passerby triggering the Bar 1 screech gag (world X = 735)
const SCREAMER_X = 735;

// Bridge plank seams & timber knots across [-1350, 2350]
function buildPlankData() {
  const rng = rngFrom(189388);
  const planks = [];
  for (let x = -1420; x <= 2460; x += 48) {
    planks.push({
      x,
      col: rng.chance(0.45) ? PALETTE.plankLight : (rng.chance(0.35) ? PALETTE.plankBase : '#864e24'),
      streak: rng.range(-12, 12),
      alpha: rng.float(0.62, 0.94),
    });
  }
  return planks;
}

const BRIDGE_PLANKS = buildPlankData();

// ---------- Helpers ----------

function getShockAmount(local) {
  if (local < 2.02 || local > 3.92) return 0;
  if (local < 2.22) return easeOutCubic((local - 2.02) / 0.2);
  if (local <= 3.30) return 1;
  return 1 - easeInCubic((local - 3.30) / 0.62);
}

function drawPastelStroke(ctx, x1, y1, x2, y2, lw, col, alpha = 1) {
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5 - (x2 - x1) * 0.03;
  const prevAlpha = ctx.globalAlpha;
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.globalAlpha = prevAlpha * alpha;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  ctx.globalAlpha = prevAlpha;
}

function warpPt(pt, t, amp) {
  if (amp <= 0.01) return pt;
  return {
    x: pt.x + Math.sin(pt.y * 0.09 + t * 14.5) * amp,
    y: pt.y + Math.cos(pt.x * 0.08 + t * 12.0) * amp * 0.65,
  };
}

// ---------- Far Parallax: Writhing Sky & Dark Fjord ----------

function drawExpressionistSkyAndFjord(ctx, b, t, shock) {
  // Base fiery sky gradient
  const sg = ctx.createLinearGradient(0, 0, 0, 470);
  sg.addColorStop(0, PALETTE.crimson);
  sg.addColorStop(0.28, PALETTE.bloodRed);
  sg.addColorStop(0.58, PALETTE.orange);
  sg.addColorStop(0.84, PALETTE.sulfur);
  sg.addColorStop(1, '#cf5d27');
  ctx.fillStyle = sg;
  ctx.fillRect(b.minX, -20, b.width, 520);

  // Writhing Expressionist ribbon bands
  const boilSpeed = 1.6 + shock * 2.8;
  const boilAmp = 1 + shock * 0.45;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < SKY_RIBBONS.length; i++) {
    const r = SKY_RIBBONS[i];
    const sampleY = (x) =>
      r.y +
      Math.sin(x * r.freq + r.phase + t * boilSpeed * 0.35) * r.amp * boilAmp +
      Math.cos(x * r.freq * 2.1 - r.phase + t * boilSpeed * 0.55) * (r.amp * 0.35);

    ctx.beginPath();
    for (let x = b.minX; x <= b.maxX + 36; x += 36) {
      const y = sampleY(x) - r.h * 0.5;
      if (x === b.minX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = b.maxX + 36; x >= b.minX; x -= 36) {
      const y = sampleY(x) + r.h * 0.58;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = r.col;
    ctx.fill();

    // Bold long-arc pastel strokes sliding inside each ribbon
    for (let s = 0; s < r.streaks.length; s++) {
      const st = r.streaks[s];
      if (st.x + st.len < b.minX - 60 || st.x > b.maxX + 60) continue;
      const y1 = sampleY(st.x) + st.dy;
      const y2 = sampleY(st.x + st.len) + st.dy;
      drawPastelStroke(ctx, st.x, y1, st.x + st.len, y2, st.lw, st.col, st.alpha);
    }
  }
  ctx.restore();

  // Dark undulating Christiania fjord water & distant hills
  const sampleHorizon = (x) =>
    462 + Math.sin(x * 0.0029 + 0.6) * 28 + Math.cos(x * 0.0068) * 14;

  const fg = ctx.createLinearGradient(0, 440, 0, 860);
  fg.addColorStop(0, PALETTE.fjordSlate);
  fg.addColorStop(0.28, PALETTE.fjordTeal);
  fg.addColorStop(0.65, PALETTE.fjordNavy);
  fg.addColorStop(1, PALETTE.fjordDeep);

  ctx.beginPath();
  ctx.moveTo(b.minX, 900);
  for (let x = b.minX; x <= b.maxX + 30; x += 30) {
    ctx.lineTo(x, sampleHorizon(x));
  }
  ctx.lineTo(b.maxX + 30, 900);
  ctx.closePath();
  ctx.fillStyle = fg;
  ctx.fill();

  // Rolling distant Norwegian headland ridge
  ctx.beginPath();
  ctx.moveTo(b.minX, 550);
  for (let x = b.minX; x <= b.maxX + 28; x += 28) {
    const ridgeY = 478 + Math.sin(x * 0.0034 + 1.8) * 34 + Math.sin(x * 0.009) * 10;
    ctx.lineTo(x, Math.max(sampleHorizon(x) - 10, ridgeY));
  }
  ctx.lineTo(b.maxX + 28, 560);
  ctx.closePath();
  ctx.fillStyle = '#182430';
  ctx.fill();

  // Swirling fjord water pastel currents & fiery sky reflections
  ctx.save();
  ctx.lineCap = 'round';
  for (let row = 0; row < 10; row++) {
    const baseY = 515 + row * 28;
    for (let x = b.minX; x <= b.maxX; x += 118) {
      const wave = Math.sin(x * 0.006 + row * 1.1 + t * 0.8) * 10;
      const isSunsetRefl = (row < 4) && ((Math.round(x / 118) + row) % 3 === 0);
      const col = isSunsetRefl
        ? (row < 2 ? PALETTE.amber : PALETTE.vermilion)
        : (row % 2 === 0 ? PALETTE.fjordTeal : PALETTE.fjordDeep);
      drawPastelStroke(
        ctx,
        x,
        baseY + wave,
        x + 96,
        baseY - wave * 0.65,
        isSunsetRefl ? 6.0 : 8.5,
        col,
        isSunsetRefl ? 0.36 : 0.62
      );
    }
  }
  ctx.restore();

  // Tiny ghostly sailboats drifting silently across the dark fjord
  for (let i = 0; i < SAILBOATS.length; i++) {
    const boat = SAILBOATS[i];
    if (boat.x < b.minX - 60 || boat.x > b.maxX + 60) continue;
    const bob = Math.sin(t * 1.3 + i * 2.1) * 2.8;
    ctx.save();
    ctx.translate(boat.x, boat.y + bob);
    ctx.scale(boat.s, boat.s);
    // Faint pale reflection on water
    ctx.fillStyle = rgba(PALETTE.sulfurPale, 0.16);
    ctx.fillRect(-10, 4, 20, 14);
    // Dark hull
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(12, 7);
    ctx.lineTo(-12, 7);
    ctx.closePath();
    ctx.fill();
    // Pale ghostly twin sails
    ctx.fillStyle = rgba(PALETTE.creamBone, 0.65);
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-2, -32);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1, -1);
    ctx.lineTo(1, -26);
    ctx.lineTo(13, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Thin electric pale-orange shriek line along horizon crest
  ctx.save();
  ctx.strokeStyle = rgba(PALETTE.sulfurPale, 0.38);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let x = b.minX; x <= b.maxX + 36; x += 36) {
    const hy = sampleHorizon(x);
    if (x === b.minX) ctx.moveTo(x, hy);
    else ctx.lineTo(x, hy);
  }
  ctx.stroke();
  ctx.restore();
}

// ---------- Midground (1.0x): Angled Bridge Railings, Top-Hat Figures & Screamer Gag ----------

function drawTopHatFigure(ctx, fig, t) {
  const sway = Math.sin(t * 2.1 + fig.x * 0.01) * 0.025;
  ctx.save();
  ctx.translate(fig.x, 788);
  ctx.rotate(fig.lean + sway);

  const h = fig.h;
  // Long dark Prussian overcoat silhouette
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-17, -h * 0.62);
  ctx.quadraticCurveTo(-20, -h * 0.72, -10, -h * 0.76);
  ctx.lineTo(10, -h * 0.76);
  ctx.quadraticCurveTo(20, -h * 0.72, 17, -h * 0.62);
  ctx.lineTo(24, 0);
  ctx.closePath();
  ctx.fill();

  // Thin ominous vermilion sky-rim stroke along back edge
  ctx.strokeStyle = rgba(PALETTE.orange, 0.55);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(11, -h * 0.76);
  ctx.lineTo(22, -4);
  ctx.stroke();

  // Pale ghostly earless head oval
  ctx.fillStyle = PALETTE.sicklyPale;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.82, 11.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shadowed eye hollows
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.arc(-3.5, -h * 0.83, 1.9, 0, Math.PI * 2);
  ctx.arc(3.5, -h * 0.83, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Tall Expressionist top hat
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.fillRect(-20, -h * 0.90, 40, 5.5);
  ctx.beginPath();
  ctx.moveTo(-13, -h * 0.90);
  ctx.lineTo(-11, -h * 1.07);
  ctx.lineTo(11, -h * 1.07);
  ctx.lineTo(13, -h * 0.90);
  ctx.closePath();
  ctx.fill();
  // Subtle crimson hatband
  ctx.fillStyle = PALETTE.bloodRed;
  ctx.fillRect(-12, -h * 0.935, 24, 3.8);
  ctx.restore();
}

function drawStartledPasserby(ctx, x, t, shock) {
  const tremble = shock > 0.01 ? Math.sin(t * 42) * 3.8 * shock : Math.sin(t * 2.4) * 1.2;
  const ripple = shock * Math.sin(t * 26) * 5.2;
  const headY = -194 - shock * 10;

  ctx.save();
  ctx.translate(x + tremble, 790);

  // Radiating anxious soundwave arcs when startled by the hurtling pelican!
  if (shock > 0.02) {
    ctx.save();
    ctx.lineCap = 'round';
    const arcCenterY = headY;
    const rings = 6;
    for (let i = 0; i < rings; i++) {
      const phase = ((t * 2.8 + i / rings) % 1);
      const r = 34 + phase * 185 * (0.65 + shock * 0.45);
      const alpha = (1 - phase) * shock * 0.85;
      ctx.strokeStyle = i % 2 === 0 ? rgba(PALETTE.sulfurPale, alpha) : rgba(PALETTE.vermilion, alpha);
      ctx.lineWidth = (4.8 - phase * 2.8) * (0.6 + shock * 0.5);
      ctx.beginPath();
      for (let a = -Math.PI * 0.92; a <= Math.PI * 0.92; a += 0.14) {
        const wob = Math.sin(a * 6 + t * 20 + i) * 7.5 * shock;
        const px = Math.cos(a) * (r + wob);
        const py = arcCenterY + Math.sin(a) * (r * 0.86 + wob);
        if (a === -Math.PI * 0.92) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Elongated undulating Expressionist dark body (homage to Scream silhouette)
  ctx.fillStyle = PALETTE.navyInk;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.bezierCurveTo(-30 + ripple, -65, -28 - ripple, -125, -18, -162);
  ctx.quadraticCurveTo(0, -172, 18, -162);
  ctx.bezierCurveTo(28 + ripple, -125, 30 - ripple, -65, 24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fiery orange contour rim slash along side
  ctx.strokeStyle = rgba(PALETTE.orange, 0.5 + shock * 0.4);
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-24, -40);
  ctx.bezierCurveTo(-28 + ripple, -95, -24 - ripple, -135, -16, -160);
  ctx.stroke();

  // Arms: calm at sides -> violently slammed to cheeks!
  const drawArm = (side) => {
    const shX = side * 18;
    const shY = -152;
    const elbowX = lerp(side * 25, side * 44, shock) + ripple * 0.5;
    const elbowY = lerp(-102, -148, shock);
    const handX = lerp(side * 20, side * 19, shock);
    const handY = lerp(-56, headY + 4, shock);

    ctx.strokeStyle = PALETTE.inkBlack;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.navyInk;
    ctx.lineWidth = 9.5;
    ctx.stroke();

    // Pale wavy shocked hands clamping cheeks
    ctx.fillStyle = PALETTE.sicklyPale;
    ctx.strokeStyle = PALETTE.inkBlack;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(handX, handY, lerp(5.5, 7.5, shock), lerp(7.5, 16, shock), side * lerp(0, -0.22, shock), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawArm(-1);
  drawArm(1);

  // Iconic elongated skull-like head squeezing narrower during shock
  const headRx = lerp(17, 15.5, shock);
  const headRy = lerp(22, 28, shock);
  ctx.fillStyle = PALETTE.sicklyPale;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-headRx, headY - 6);
  ctx.bezierCurveTo(-headRx - 2, headY - headRy, headRx + 2, headY - headRy, headRx, headY - 6);
  ctx.bezierCurveTo(headRx - 2, headY + 12, headRx * 0.55, headY + headRy, 0, headY + headRy);
  ctx.bezierCurveTo(-headRx * 0.55, headY + headRy, -headRx + 2, headY + 12, -headRx, headY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sickly green-ochre Expressionist cheek shading strokes
  ctx.strokeStyle = rgba(PALETTE.ghostGreen, 0.72);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-8, headY - 12);
  ctx.lineTo(-9, headY + 8);
  ctx.moveTo(8, headY - 12);
  ctx.lineTo(9, headY + 8);
  ctx.stroke();

  // Eyes: wide deadpan shock circles with tiny pin pupils!
  for (const side of [-1, 1]) {
    ctx.fillStyle = shock > 0.2 ? PALETTE.creamBone : PALETTE.inkBlack;
    ctx.beginPath();
    ctx.ellipse(side * 6.5, headY - 8, lerp(2.2, 4.4, shock), lerp(2.6, 5.2, shock), 0, 0, Math.PI * 2);
    ctx.fill();
    if (shock > 0.2) {
      ctx.strokeStyle = PALETTE.inkBlack;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = PALETTE.inkBlack;
      ctx.beginPath();
      ctx.arc(side * 6.5, headY - 8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mouth: small flat line -> huge elongated dropping dark oval scream!
  const mouthRx = lerp(3.5, 7.6, shock);
  const mouthRy = lerp(1.6, 15.5, shock);
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.ellipse(0, headY + lerp(10, 12, shock), mouthRx, mouthRy, 0, 0, Math.PI * 2);
  ctx.fill();
  if (shock > 0.45) {
    ctx.strokeStyle = PALETTE.bloodRed;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.restore();
}

function drawPerspectiveBridge(ctx, t, shock) {
  // Subtle dramatic angled bridge railing surging continuously across [-1360, 2360]
  // Posts & stacked undulating heavy timber rails behind the deck (y = 638..795)
  const railLevels = [650, 694, 738, 774];

  // Vertical slanted perspective timber posts
  for (let x = -1320; x <= 2320; x += 196) {
    const lean = -16;
    // Shadow side
    ctx.fillStyle = PALETTE.railShadow;
    ctx.beginPath();
    ctx.moveTo(x - 10, 800);
    ctx.lineTo(x + 12, 800);
    ctx.lineTo(x + 12 + lean, 636);
    ctx.lineTo(x - 10 + lean, 636);
    ctx.closePath();
    ctx.fill();

    // Ochre sunlit front edge
    ctx.fillStyle = PALETTE.railSienna;
    ctx.beginPath();
    ctx.moveTo(x - 8, 800);
    ctx.lineTo(x + 2, 800);
    ctx.lineTo(x + 2 + lean, 636);
    ctx.lineTo(x - 8 + lean, 636);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.railOchre;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x - 8, 796);
    ctx.lineTo(x - 8 + lean, 638);
    ctx.stroke();
  }

  // Stacked surging wooden handrails with slight Munch perspective angle undulation
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < railLevels.length; i++) {
    const baseY = railLevels[i];
    const h = i === 0 ? 15 : 10;
    const drawRailEdge = (yOff, col, lw) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let x = -1360; x <= 2360; x += 48) {
        // Gentle perspective dip + subtle anxious shiver during scream!
        const ry = baseY + yOff + Math.sin(x * 0.0014 + 0.4) * 6 + Math.sin(x * 0.015 + t * 18) * shock * 1.4;
        if (x === -1360) ctx.moveTo(x, ry);
        else ctx.lineTo(x, ry);
      }
      ctx.stroke();
    };
    drawRailEdge(2.5, PALETTE.railShadow, h + 4);
    drawRailEdge(0, i === 0 ? PALETTE.railUmber : '#5d321c', h);
    drawRailEdge(-h * 0.28, i === 0 ? PALETTE.railOchre : PALETTE.railSienna, i === 0 ? 4.4 : 2.8);
  }
  ctx.restore();

  // Sharp ochre-sienna diagonal wooden bridge deck (GROUND_Y = 842 sits smoothly on plank surface!)
  ctx.fillStyle = PALETTE.plankBase;
  ctx.fillRect(-1360, 792, 3720, 225);

  // Perspective-skewed diagonal wooden planks scrolling at 1.0x
  for (let i = 0; i < BRIDGE_PLANKS.length; i++) {
    const pl = BRIDGE_PLANKS[i];
    ctx.save();
    ctx.globalAlpha = pl.alpha;
    ctx.fillStyle = pl.col;
    ctx.beginPath();
    ctx.moveTo(pl.x, 792);
    ctx.lineTo(pl.x + 44, 792);
    ctx.lineTo(pl.x + 44 - 92, 1020);
    ctx.lineTo(pl.x - 92, 1020);
    ctx.closePath();
    ctx.fill();

    // Strong dark espresso plank joint line
    ctx.strokeStyle = PALETTE.plankDark;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(pl.x, 792);
    ctx.lineTo(pl.x - 92, 1020);
    ctx.stroke();

    // Long woodgrain pastel highlight streak
    ctx.strokeStyle = rgba(PALETTE.sulfurPale, 0.16);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(pl.x + 22, 800);
    ctx.lineTo(pl.x + 22 - 74 + pl.streak, 980);
    ctx.stroke();
    ctx.restore();
  }

  // Dark curb rail dividing deck & railing
  ctx.fillStyle = PALETTE.railShadow;
  ctx.fillRect(-1360, 786, 3720, 12);
  ctx.fillStyle = PALETTE.vermilion;
  ctx.globalAlpha = 0.42;
  ctx.fillRect(-1360, 795, 3720, 3);
  ctx.globalAlpha = 1;

  // Dramatic lower foreground diagonal rail beam across very bottom edge
  ctx.strokeStyle = PALETTE.railShadow;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-1360, 962);
  ctx.lineTo(2360, 954);
  ctx.stroke();
}

// ---------- Expressionist Pelican & Bike with Anxiety Flow-Warp ----------

function drawMunchWheel(ctx, hub, r, angle, t, warp) {
  ctx.save();
  ctx.translate(hub.x, hub.y);
  ctx.lineCap = 'round';

  // Stark blazing vermilion-orange motion ring halo behind tire
  ctx.strokeStyle = rgba(PALETTE.vermilion, 0.52);
  ctx.lineWidth = 11.5;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const wob = Math.sin(a * 5 + t * 13) * warp * 1.6;
    const px = Math.cos(a) * (r - 2 + wob);
    const py = Math.sin(a) * (r - 2 + wob);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Heavy navy-black uneven charcoal-oil tire
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 8.4;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const wob = Math.cos(a * 4 - t * 11) * warp * 1.3;
    const px = Math.cos(a) * (r - 3.6 + wob);
    const py = Math.sin(a) * (r - 3.6 + wob);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Fiery sulfur rim accent
  ctx.strokeStyle = PALETTE.sulfur;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9.2, 0, Math.PI * 2);
  ctx.stroke();

  // 16 rotating nervous expressionist spokes
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const isMarker = i === 0;
    ctx.strokeStyle = isMarker ? PALETTE.vermilion : (i % 2 === 0 ? PALETTE.creamBone : PALETTE.navyInk);
    ctx.lineWidth = isMarker ? 3.4 : 1.7;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.08) * (r * 0.46),
      Math.sin(a + 0.08) * (r * 0.46),
      Math.cos(a) * (r - 9.5),
      Math.sin(a) * (r - 9.5)
    );
    ctx.stroke();
  }
  ctx.restore();

  // Hub
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.orange;
  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMunchLeg(ctx, leg, isFar, s, t, warp) {
  const hip = warpPt(leg.hip, t, warp * 0.4);
  const ankle = warpPt(leg.ankle, t, warp * 0.6);
  const foot = leg.foot; // Keep strictly locked on pedal!

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stark dark ink contour
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 10.2 * s;
  ctx.beginPath();
  ctx.moveTo(hip.x, hip.y + 6 * s);
  ctx.lineTo(ankle.x, ankle.y);
  ctx.lineTo(foot.x, foot.y - 1 * s);
  ctx.stroke();

  // Blazing vermilion-orange inner stroke
  ctx.strokeStyle = isFar ? '#b5461b' : PALETTE.vermilion;
  ctx.lineWidth = 5.6 * s;
  ctx.stroke();

  // Ankle knot
  ctx.fillStyle = PALETTE.sulfur;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(ankle.x, ankle.y, 4.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Webbed foot
  ctx.fillStyle = isFar ? '#b5461b' : PALETTE.vermilion;
  ctx.beginPath();
  ctx.moveTo(foot.x - 10 * s, foot.y + 1 * s);
  ctx.quadraticCurveTo(foot.x, foot.y - 7 * s, foot.x + 13 * s, foot.y + 1 * s);
  ctx.quadraticCurveTo(foot.x + 2 * s, foot.y + 5 * s, foot.x - 10 * s, foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMunchPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 6.2 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();
  ctx.strokeStyle = isFar ? PALETTE.fjordSlate : PALETTE.orange;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.fillRect(pedal.x - 11 * s, pedal.y - 2.5 * s, 22 * s, 6 * s);
  ctx.restore();
}

function drawMunchPelicanBike(ctx, pose, t, shock) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;
  const warp = 1.6 + shock * 2.4; // Subtle undulating speed-anxiety flow-warp!
  const wp = (pt, mul = 1) => warpPt(pt, t, warp * mul);

  ctx.save();

  // Ground contact shadow smeared diagonally along wooden bridge planks
  ctx.fillStyle = rgba(PALETTE.inkBlack, 0.36);
  const shY = Math.max(pose.rearGroundY, pose.frontGroundY) + 3 * s;
  ctx.beginPath();
  ctx.ellipse((pose.rearContact.x + pose.frontContact.x) * 0.5 - 12 * s, shY, 102 * s, 9 * s, pose.slopeAngle, 0, Math.PI * 2);
  ctx.fill();

  // Anxious speed-lines slashing behind rider in blazing orange & ink
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const lx = b.rearHub.x - (75 + i * 24) * s;
    const ly = b.rearHub.y - (20 + (i % 3) * 52) * s + Math.sin(t * 16 + i * 1.9) * 8 * s;
    drawPastelStroke(
      ctx,
      lx - 68 * s,
      ly + 6 * s,
      lx,
      ly,
      i % 2 === 0 ? 3.8 * s : 2.6 * s,
      i % 2 === 0 ? PALETTE.vermilion : PALETTE.inkBlack,
      0.42 + shock * 0.32
    );
  }
  ctx.restore();

  // 1. Far leg & pedal
  drawMunchPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawMunchLeg(ctx, p.legLeft, true, s, t, warp);

  // 2. Far wing
  ctx.fillStyle = PALETTE.navyInk;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Wheels
  drawMunchWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, t, warp);
  drawMunchWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, t, warp);

  // 4. Chain & chainring
  ctx.save();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 3.0 * s;
  ctx.setLineDash([5 * s, 3 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.orange;
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();
  ctx.restore();

  // 5. Stark navy-black bicycle frame slashed with blazing vermilion highlights
  const drawTube = (a, c, w) => {
    const wa = wp(a, 0.35);
    const wc = wp(c, 0.35);
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.inkBlack;
    ctx.lineWidth = (w + 3.0) * s;
    ctx.beginPath();
    ctx.moveTo(wa.x, wa.y);
    ctx.lineTo(wc.x, wc.y);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.navyInk;
    ctx.lineWidth = w * s;
    ctx.stroke();

    ctx.strokeStyle = PALETTE.vermilion;
    ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    ctx.moveTo(wa.x, wa.y - 1.8 * s);
    ctx.lineTo(wc.x, wc.y - 1.8 * s);
    ctx.stroke();
  };
  drawTube(b.rearHub, b.bb, 4.8);
  drawTube(b.rearHub, b.seatCluster, 4.2);
  drawTube(b.bb, b.seatCluster, 5.6);
  drawTube(b.seatCluster, b.headTop, 5.2);
  drawTube(b.bb, b.headBottom, 5.8);
  drawTube(b.headTop, b.headBottom, 6.2);
  drawTube(b.headBottom, b.frontHub, 5.0);

  // Seatpost, handlebar & bell
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 4.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.lineTo(b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.orange;
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  // Saddle
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fill();

  // 6. Tail feathers with long anxious pastel strokes
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = wp(p.tailFeathers[i], 1.25);
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 5 * s, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 7 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? PALETTE.creamBone : PALETTE.navyInk;
    ctx.fill();
    ctx.strokeStyle = PALETTE.inkBlack;
    ctx.lineWidth = 2.0 * s;
    ctx.stroke();
  }

  // 7. Pelican body + S-neck + head with blazing vermilion rim contrast against stark navy-black
  const tb = wp(p.tailBase, 0.7);
  const bk = wp(p.back, 0.8);
  const sh = wp(p.shoulder, 0.7);
  const nb = wp(p.neckBase, 0.7);
  const nm = wp(p.neckMid, 0.9);
  const hd = wp(p.head, 0.75);
  const cr = wp(p.crown, 0.8);
  const br = wp(p.breast, 0.75);
  const bl = wp(p.belly, 0.7);
  const pv = wp(p.pelvis, 0.6);

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(tb.x + 2 * s, tb.y + 4 * s);
    ctx.bezierCurveTo(bk.x - 10 * s, bk.y - 4 * s, sh.x - 8 * s, sh.y - 8 * s, nb.x - 8 * s, nb.y - 6 * s);
    ctx.bezierCurveTo(nm.x - 22 * s, nm.y + 12 * s, hd.x - 22 * s, hd.y + 2 * s, cr.x - 4 * s, cr.y + 2 * s);
    ctx.lineTo(wp(p.crestTips[0], 1.2).x, wp(p.crestTips[0], 1.2).y);
    ctx.lineTo(cr.x + 2 * s, cr.y + 3 * s);
    ctx.quadraticCurveTo(hd.x + 6 * s, hd.y - 14 * s, p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    ctx.bezierCurveTo(nm.x + 14 * s, nm.y + 4 * s, br.x + 18 * s, br.y - 18 * s, br.x + 8 * s, br.y + 10 * s);
    ctx.bezierCurveTo(bl.x + 20 * s, bl.y + 24 * s, pv.x - 10 * s, pv.y + 18 * s, tb.x + 4 * s, tb.y + 14 * s);
    ctx.closePath();
  };

  traceBody();
  ctx.fillStyle = PALETTE.creamBone;
  ctx.fill();

  // Long sweeping anxious pastel shading arcs clipped inside body
  ctx.save();
  traceBody();
  ctx.clip();
  ctx.lineCap = 'round';
  drawPastelStroke(ctx, tb.x - 8 * s, bl.y + 8 * s, br.x + 16 * s, bl.y + 16 * s, 18 * s, PALETTE.fjordTeal, 0.42);
  drawPastelStroke(ctx, tb.x + 6 * s, bk.y + 10 * s, br.x, br.y - 6 * s, 12 * s, PALETTE.sicklyPale, 0.6);
  drawPastelStroke(ctx, nb.x - 8 * s, nb.y, hd.x - 12 * s, hd.y - 2 * s, 10 * s, PALETTE.orange, 0.55);
  drawPastelStroke(ctx, nb.x + 8 * s, nb.y + 8 * s, hd.x + 10 * s, hd.y + 8 * s, 9 * s, PALETTE.fjordSlate, 0.48);
  ctx.restore();

  traceBody();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();

  // Electric blazing vermilion rim slash tracing top curve
  ctx.strokeStyle = PALETTE.sulfurPale;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(bk.x - 4 * s, bk.y - 2 * s);
  ctx.quadraticCurveTo(sh.x - 2 * s, sh.y - 6 * s, nb.x - 6 * s, nb.y - 6 * s);
  ctx.stroke();

  // 8. Blazing vermilion-orange gular pouch & beak
  const pm = wp(p.pouchMid, 1.15);
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8 * s, pm.y + 5 * s, pm.x + 16 * s, pm.y + 3 * s, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PALETTE.bloodRed;
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
  drawPastelStroke(ctx, p.beakBaseBottom.x + 10 * s, p.beakBaseBottom.y + 5 * s, pm.x + 10 * s, pm.y - 4 * s, 3.8 * s, PALETTE.orange, 0.85);

  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
  drawPastelStroke(ctx, p.beakBaseTop.x + 4 * s, p.beakBaseTop.y + 3 * s, p.beakTip.x - 6 * s, p.beakTip.y + 1 * s, 3.0 * s, PALETTE.sulfurPale, 0.9);

  // 9. Wide panicked Expressionist eye
  ctx.fillStyle = PALETTE.sulfurPale;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(hd.x + (p.eye.x - p.head.x), hd.y + (p.eye.y - p.head.y), (6.6 + shock * 1.4) * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.beginPath();
  ctx.arc(hd.x + (p.pupil.x - p.head.x), hd.y + (p.pupil.y - p.head.y), (2.2 + (1 - shock) * 0.6) * s, 0, Math.PI * 2);
  ctx.fill();

  // 10. Near wing gripping handlebar (bold navy-black primary slash)
  const w = p.wingRight;
  const el = wp(w.elbow, 0.7);
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, el.x + 12 * s, el.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(el.x - 8 * s, el.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.creamBone;
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2.8 * s;
  ctx.stroke();

  // Stark navy-black primary flight feather tip
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22 * s, w.shoulder.y + 16 * s);
  ctx.quadraticCurveTo(el.x - 12 * s, el.y + 6 * s, el.x - 2 * s, el.y + 4 * s);
  ctx.quadraticCurveTo(el.x - 8 * s, el.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.fill();

  // Long anxious wing feather strokes
  drawPastelStroke(ctx, w.shoulder.x - 10 * s, w.shoulder.y + 7 * s, el.x + 4 * s, el.y - 2 * s, 2.8 * s, PALETTE.vermilion, 0.85);

  // 11. Near avian leg & pedal
  drawMunchLeg(ctx, p.legRight, false, s, t, warp);
  drawMunchPedal(ctx, b.bb, b.pedalRight, false, s);

  ctx.restore();
}

// ---------- Distressed Expressionist Title Card ----------

function drawMunchTitleCard(ctx, env) {
  const x = env.minX + 44;
  const y = 36;
  const w = 342;
  const h = 114;

  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  // Ragged charcoal-navy backing with slightly uneven hand-torn corners
  ctx.fillStyle = rgba(PALETTE.inkBlack, 0.90);
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 2);
  ctx.lineTo(x + w + 2, y - 3);
  ctx.lineTo(x + w - 2, y + h + 3);
  ctx.lineTo(x + 3, y + h - 2);
  ctx.closePath();
  ctx.fill();

  // Distressed vermilion & sulfur pastel slashing borders
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 2);
  ctx.quadraticCurveTo(x + w * 0.5, y - 6, x + w + 4, y - 1);
  ctx.lineTo(x + w + 1, y + h + 4);
  ctx.quadraticCurveTo(x + w * 0.45, y + h + 6, x - 3, y + h);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = rgba(PALETTE.sulfur, 0.72);
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);

  // Vertical blazing accent slash
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(x + 16, y + 18, 5, h - 36);

  const tx = x + 36;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.font = '700 15px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.sulfur;
  ctx.fillText('13 · 1893 · KRISTIANIA', tx, y + 16);

  ctx.font = '700 32px "Microsoft YaHei", "SimSun", serif';
  ctx.fillStyle = PALETTE.creamBone;
  ctx.fillText('蒙克《呐喊》', tx, y + 36);

  ctx.font = 'italic 600 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.orange;
  ctx.fillText('The Scream', tx, y + 79);

  ctx.restore();
}

// ---------- Scene Export ----------

export default {
  id: 'munch',
  index: 13,
  zh: '蒙克《呐喊》',
  en: 'The Scream',
  era: '1893',

  render(ctx, env) {
    const shock = getShockAmount(env.local);

    // 1. Far parallax (0.36x): writhing blood-red/orange/sulfur sky ribbons, dark fjord & sailboats
    drawParallaxLayer(
      ctx,
      env,
      0.36,
      (pCtx, b) => {
        drawExpressionistSkyAndFjord(pCtx, b, env.t, shock);
      },
      { bleed: 540 }
    );

    // 2. Shadowy top-hat figures standing behind the angled perspective railing (1.0x world-locked)
    for (let i = 0; i < TOPHAT_FIGURES.length; i++) {
      drawTopHatFigure(ctx, TOPHAT_FIGURES[i], env.t);
    }

    // 3. Bar 1 gag passerby (startles & screams at local ~ 2.0..3.6s!)
    drawStartledPasserby(ctx, SCREAMER_X, env.t, shock);

    // 4. Midground & ground (1.0x world-locked): angled perspective bridge railing & ochre-sienna planks
    drawPerspectiveBridge(ctx, env.t, shock);

    // 5. Anxious Expressionist pelican & bike with subtle flow-warp vibration
    drawMunchPelicanBike(ctx, env.pose, env.t, shock);

    // 6. Distressed Expressionist title card
    drawMunchTitleCard(ctx, env);
  },
};
