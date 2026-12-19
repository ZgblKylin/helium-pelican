// Scene 06: 清明上河图 / Along the River During the Qingming Festival / 约1100
// Homage to Zhang Zeduan's Song handscroll featuring the woven-timber Rainbow Bridge (虹桥)
// in meticulous ruler-drawn jiehua (界画) linework & light mineral washes.
// Enlarged real-world architecture scale, exact boundary-fixed scrolling,
// and exact dual-wheel ground sampling hugging the curved bridge deck.
// Pure deterministic rendering (seeded PRNG only, no nondeterministic RNG).

import {
  CENTER_X,
  GROUND_Y,
  getScrollDx,
} from '../beat.js';
import { WHEEL_BASE } from '../rig.js';
import {
  clamp,
  lerp,
  smoothstep,
  rngFrom,
} from '../kit/seeded.js';
import {
  createSilkTexture,
  tileTexture,
} from '../kit/texture.js';
import {
  jieHuaLine,
  taperedBrushStroke,
  inkWashBlob,
  drawStampSeal,
} from '../kit/ink.js';
import {
  rgba,
  drawParallaxLayer,
  drawTitleCard,
} from '../kit/draw.js';

// ---------- Exact Rainbow Bridge (虹桥) Elevation Curve ----------
export const BRIDGE_CENTER_X = 500;
export const BRIDGE_HALF_SPAN = 590; // spans worldX [-90, 1090]; flat beyond both ends
export const BRIDGE_PEAK_HEIGHT = 136; // apex road Y = 842 - 136 = 706

/**
 * Continuous C1-smooth road & Rainbow Bridge elevation in world coordinates.
 * Flat GROUND_Y=842 for x <= -90 and x >= 1090 (covers local <= 0.7 and local >= 5.3).
 */
export function sampleGroundY(worldX) {
  const d = (worldX - BRIDGE_CENTER_X) / BRIDGE_HALF_SPAN;
  if (Math.abs(d) >= 1) return GROUND_Y;
  const arch = 0.5 + 0.5 * Math.cos(Math.PI * d);
  return GROUND_Y - BRIDGE_PEAK_HEIGHT * arch;
}

/**
 * Slope tangent angle (Canvas Y-down: negative = nose-up climb, positive = nose-down descent).
 */
export function sampleGroundSlope(worldX) {
  const eps = 2;
  return Math.atan2(
    sampleGroundY(worldX + eps) - sampleGroundY(worldX - eps),
    eps * 2
  );
}

const PAL = {
  silkLight: '#ead9b0',
  silkBase: '#ddc593',
  silkDeep: '#c7aa74',
  ink: '#261e16',
  inkSoft: '#4c3c2c',
  inkMist: '#7c6a52',
  ochreLight: '#d4b07e',
  ochre: '#b48250',
  ochreDark: '#7c502b',
  indigoLight: '#7b939e',
  indigo: '#456476',
  indigoDark: '#2a414f',
  gambogeLight: '#ebd07e',
  gamboge: '#d2a23d',
  gambogeDark: '#9e7222',
  vermilion: '#a8422c',
  vermilionSoft: '#c56b50',
  tileSlate: '#535f61',
  tileLight: '#768282',
  tileDark: '#363e40',
  waterBase: '#98aba4',
  waterDeep: '#6c8480',
  timberLight: '#b98d59',
  timberMid: '#8f6338',
  timberDark: '#5b3c20',
  willow: '#6d7f55',
  willowDark: '#475939',
  pelicanCream: '#f6edd4',
  pelicanShade: '#d5ceb5',
  pouchPeach: '#dfb086',
  sealRed: '#b03424',
};

function getPoseOpts(t, local, _env) {
  const dx = getScrollDx(local);
  const worldCenterX = CENTER_X - dx;
  const halfBase = WHEEL_BASE * 0.5;
  const rearWorldX = worldCenterX - halfBase;
  const frontWorldX = worldCenterX + halfBase;
  return {
    groundY: GROUND_Y,
    rearWheelGroundY: sampleGroundY(rearWorldX),
    frontWheelGroundY: sampleGroundY(frontWorldX),
    pitchAngle: 0,
  };
}

// ---------- Substrate & Far Parallax Bianjing Horizon (0.42x) ----------

function drawSilkSubstrate(ctx, env) {
  // Generous horizontal bleed locked 1:1 to world scroll so handscroll weave moves with the scene
  const minX = -1800;
  const maxX = 2800;
  const w = maxX - minX;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 1000);
  skyGrad.addColorStop(0, '#e9d8af');
  skyGrad.addColorStop(0.45, '#e2cd9d');
  skyGrad.addColorStop(0.75, '#d7be89');
  skyGrad.addColorStop(1, '#caa972');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(minX, 0, w, 1000);

  // Authentic aged golden-yellow Song silk warp/weft texture
  const silk = createSilkTexture(512, 512, { seed: 606, baseColor: '#dcc391' });
  tileTexture(ctx, silk, minX, 0, w, 1000, 0.45, 0, 0);

  // Subtle historical handscroll vertical panel seams & gentle foxing blooms
  ctx.strokeStyle = rgba(PAL.ochreDark, 0.12);
  ctx.lineWidth = 1.5;
  for (let x = -1200; x <= 2400; x += 760) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1000);
    ctx.stroke();
  }
  const rng = rngFrom(612);
  for (let i = 0; i < 12; i++) {
    inkWashBlob(
      ctx,
      lerp(-1400, 2400, i / 11),
      rng.float(120, 820),
      rng.float(90, 220),
      rng.float(60, 160),
      { color: PAL.ochre, alpha: 0.055, layers: 2, seed: 620 + i * 7, wetEdge: false }
    );
  }
  void env;
}

function drawWeepingWillow(ctx, x, y, scale, seed, windT) {
  const rng = rngFrom(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Leaning gnarled trunk
  taperedBrushStroke(ctx, [
    { x: 0, y: 0 },
    { x: -16, y: -70 },
    { x: 10, y: -150 },
    { x: -4, y: -215 },
  ], {
    width: 16,
    widthStart: 20,
    widthEnd: 5,
    color: PAL.inkSoft,
    alpha: 0.72,
    seed: seed + 1,
  });

  // Sweeping curtain of willow fronds gently swaying in Bianhe breeze
  const frondCount = 15;
  for (let i = 0; i < frondCount; i++) {
    const u = (i / (frondCount - 1)) - 0.5;
    const fx = u * 165;
    const topY = -195 + Math.abs(u) * 65 + rng.range(-12, 12);
    const len = rng.float(95, 165);
    const sway = Math.sin(windT * 1.45 + i * 0.7 + seed) * 10;

    ctx.strokeStyle = i % 2 === 0 ? rgba(PAL.willow, 0.58) : rgba(PAL.willowDark, 0.5);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(fx * 0.55, topY);
    ctx.quadraticCurveTo(fx + sway * 0.6, topY + len * 0.45, fx + sway * 1.2, topY + len);
    ctx.stroke();

    // Fine dotted willow leaves
    ctx.fillStyle = rgba(PAL.willow, 0.45);
    for (let l = 1; l <= 6; l++) {
      const k = l / 6.5;
      const lx = lerp(fx * 0.55, fx + sway * 1.1, k) + Math.sin(k * Math.PI) * 6;
      const ly = topY + len * k;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 2.2, 5.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCanalBarge(ctx, x, y, scale, bobT, seed) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobT * 1.4 + seed) * 2.5);
  ctx.scale(scale, scale);

  // Soft water wake ripple
  ctx.strokeStyle = rgba(PAL.silkLight, 0.52);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-135, 18);
  ctx.quadraticCurveTo(-50, 24, 55, 22);
  ctx.quadraticCurveTo(105, 20, 142, 14);
  ctx.stroke();

  // Timber hull curved up at bow & stern
  ctx.beginPath();
  ctx.moveTo(-125, -4);
  ctx.quadraticCurveTo(-95, 20, -45, 22);
  ctx.lineTo(55, 22);
  ctx.quadraticCurveTo(102, 18, 132, -8);
  ctx.lineTo(118, -12);
  ctx.quadraticCurveTo(85, 8, 45, 9);
  ctx.lineTo(-42, 9);
  ctx.quadraticCurveTo(-84, 7, -112, -8);
  ctx.closePath();
  ctx.fillStyle = PAL.timberMid;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Horizontal hull plank ruling (jiehua)
  jieHuaLine(ctx, -98, 4, 102, 4, { width: 1.0, color: PAL.inkSoft, alpha: 0.72, seed: seed + 2 });

  // Woven bamboo barrel-vault cargo cabin
  ctx.beginPath();
  ctx.moveTo(-58, 8);
  ctx.quadraticCurveTo(-58, -32, -12, -32);
  ctx.lineTo(36, -32);
  ctx.quadraticCurveTo(72, -32, 72, 8);
  ctx.closePath();
  ctx.fillStyle = PAL.ochreLight;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Arched bamboo mat ribs
  for (let rx = -42; rx <= 56; rx += 18) {
    jieHuaLine(ctx, rx, -31, rx, 7, { width: 1.0, color: PAL.ochreDark, alpha: 0.65, seed: seed + rx });
  }

  // Lowered river mast ready to pass beneath Rainbow Bridge!
  jieHuaLine(ctx, -92, -6, 98, -42, { width: 3.0, color: PAL.timberDark, alpha: 0.9, seed: seed + 19 });

  // Rudder & stern boatman silhouette
  jieHuaLine(ctx, -118, -2, -148, 22, { width: 2.8, color: PAL.timberDark, alpha: 0.85, seed: seed + 21 });
  ctx.fillStyle = PAL.indigoDark;
  ctx.beginPath();
  ctx.arc(-88, -19, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-94, -13, 12, 18);

  // Foreground bamboo poling boatman leaning forward
  ctx.fillStyle = PAL.ochreDark;
  ctx.beginPath();
  ctx.arc(92, -16, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(87, -11, 10, 17);
  jieHuaLine(ctx, 94, -6, 134, 24, { width: 1.8, color: PAL.ink, alpha: 0.8, seed: seed + 33 });

  ctx.restore();
}

function drawFarBianjing(ctx, bounds, env) {
  // Misty Bianjing atmospheric horizon gradient fading into warm silk
  const hazGrad = ctx.createLinearGradient(0, 220, 0, 740);
  hazGrad.addColorStop(0, 'rgba(234, 217, 176, 0)');
  hazGrad.addColorStop(0.55, rgba(PAL.silkLight, 0.34));
  hazGrad.addColorStop(1, rgba(PAL.waterBase, 0.32));
  ctx.fillStyle = hazGrad;
  ctx.fillRect(bounds.minX, 220, bounds.width, 520);

  // Distant Song Bianjing city wall & gabled market roof silhouettes
  ctx.save();
  ctx.globalAlpha = 0.42;
  let bx = bounds.minX - 60;
  let idx = 0;
  while (bx < bounds.maxX + 120) {
    const rng = rngFrom(700 + idx * 17);
    const bw = rng.float(110, 210);
    const bh = rng.float(85, 195);
    const isGate = idx % 7 === 3;
    const baseY = 580;

    // Wall facade
    ctx.fillStyle = isGate ? '#b89f74' : '#c6b084';
    ctx.fillRect(bx, baseY - bh, bw, bh);
    ctx.strokeStyle = PAL.inkMist;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, baseY - bh, bw, bh);

    // Sweeping tiled Song eaves
    const roofH = isGate ? 64 : 42;
    ctx.beginPath();
    ctx.moveTo(bx - 18, baseY - bh + 8);
    ctx.quadraticCurveTo(bx + bw * 0.18, baseY - bh - roofH * 0.3, bx + bw * 0.25, baseY - bh - roofH);
    ctx.lineTo(bx + bw * 0.75, baseY - bh - roofH);
    ctx.quadraticCurveTo(bx + bw * 0.82, baseY - bh - roofH * 0.3, bx + bw + 18, baseY - bh + 8);
    ctx.closePath();
    ctx.fillStyle = isGate ? PAL.indigo : PAL.tileLight;
    ctx.fill();
    ctx.strokeStyle = PAL.inkMist;
    ctx.stroke();

    // Waving tiny far tavern banner
    if (idx % 4 === 1) {
      const fx = bx + bw * 0.86;
      const fy = baseY - bh - 10;
      const sway = Math.sin(env.t * 3.1 + idx) * 6;
      ctx.strokeStyle = PAL.inkMist;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx, fy - 76);
      ctx.stroke();
      ctx.fillStyle = rgba(PAL.indigo, 0.7);
      ctx.beginPath();
      ctx.moveTo(fx, fy - 72);
      ctx.lineTo(fx + 28 + sway, fy - 66);
      ctx.lineTo(fx + 24 + sway * 1.2, fy - 24);
      ctx.lineTo(fx, fy - 30);
      ctx.closePath();
      ctx.fill();
    }

    bx += bw + rng.float(22, 74);
    idx++;
  }
  ctx.restore();

  // Distant Bianhe river strip behind the market & embankment
  const rGrad = ctx.createLinearGradient(0, 580, 0, 790);
  rGrad.addColorStop(0, rgba(PAL.waterBase, 0.45));
  rGrad.addColorStop(1, rgba(PAL.waterDeep, 0.28));
  ctx.fillStyle = rGrad;
  ctx.fillRect(bounds.minX, 580, bounds.width, 230);

  // Far canal barges drifting peacefully
  drawCanalBarge(ctx, 180 + Math.sin(env.t * 0.25) * 28, 635, 0.72, env.t, 11);
  drawCanalBarge(ctx, 960 - (env.t * 14) % 90, 650, 0.62, env.t, 22);
  drawCanalBarge(ctx, -480 + Math.cos(env.t * 0.22) * 22, 642, 0.66, env.t, 33);

  // Far riverbank willow trees
  for (let wx = Math.floor(bounds.minX / 360) * 360; wx <= bounds.maxX + 200; wx += 360) {
    drawWeepingWillow(ctx, wx + 90, 610, 0.85, 740 + wx, env.t);
  }
}

// ---------- Enlarged Real-World Song Architecture (1.0x world-locked!) ----------

function drawWineBanner(ctx, x, y, text, color, swayT, seed) {
  const sway = Math.sin(swayT * 2.8 + seed) * 12;
  ctx.save();
  // Diagonal banner pole
  jieHuaLine(ctx, x, y, x + 78, y - 42, { width: 4.5, color: PAL.timberDark, seed });

  // Fluttering cloth pennant
  ctx.beginPath();
  ctx.moveTo(x + 28, y - 16);
  ctx.lineTo(x + 76, y - 40);
  ctx.quadraticCurveTo(x + 86 + sway * 0.6, y + 36, x + 72 + sway, y + 112);
  ctx.lineTo(x + 26 + sway * 0.85, y + 104);
  ctx.quadraticCurveTo(x + 34 + sway * 0.4, y + 38, x + 28, y - 16);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Horizontal decorative white cloth bands
  ctx.strokeStyle = PAL.silkLight;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(x + 29, y + 4);
  ctx.lineTo(x + 76, y - 14);
  ctx.moveTo(x + 27 + sway * 0.72, y + 88);
  ctx.lineTo(x + 72 + sway * 0.88, y + 94);
  ctx.stroke();

  // Crisp calligraphic shop character(s) stacked vertically in traditional banner style
  ctx.fillStyle = PAL.silkLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = Array.from(String(text));
  if (chars.length === 1) {
    ctx.font = '700 32px "KaiTi", "FangSong", "SimSun", serif';
    ctx.fillText(chars[0], x + 52 + sway * 0.4, y + 44);
  } else {
    ctx.font = '700 24px "KaiTi", "FangSong", "SimSun", serif';
    for (let i = 0; i < chars.length; i++) {
      const u = (i + 0.5) / chars.length;
      ctx.fillText(chars[i], x + 52 + sway * (0.25 + u * 0.45), y + 18 + u * 62);
    }
  }
  ctx.restore();
}

function drawCurvedTiledRoof(ctx, x, y, w, h, seed, tint = PAL.tileSlate) {
  ctx.save();
  // Main sweeping curved Song hip-and-gable tile roof
  ctx.beginPath();
  ctx.moveTo(x - 42, y);
  ctx.quadraticCurveTo(x + w * 0.08, y - h * 0.25, x + w * 0.14, y - h);
  ctx.lineTo(x + w * 0.86, y - h);
  ctx.quadraticCurveTo(x + w * 0.92, y - h * 0.25, x + w + 42, y);
  ctx.quadraticCurveTo(x + w * 0.5, y + 12, x - 42, y);
  ctx.closePath();
  const rGrad = ctx.createLinearGradient(0, y - h, 0, y + 10);
  rGrad.addColorStop(0, PAL.tileDark);
  rGrad.addColorStop(0.55, tint);
  rGrad.addColorStop(1, PAL.tileLight);
  ctx.fillStyle = rGrad;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Fine ruler-drawn ceramic tile ridge ribs (界画瓦垄)
  ctx.save();
  ctx.clip();
  const cols = Math.max(10, Math.round(w / 18));
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const rxTop = lerp(x + w * 0.14, x + w * 0.86, u);
    const rxBot = lerp(x - 36, x + w + 36, u);
    jieHuaLine(ctx, rxTop, y - h, rxBot, y + 6, {
      width: 1.1,
      color: PAL.tileDark,
      alpha: 0.72,
      pressEnds: false,
      seed: seed + i,
    });
  }
  ctx.restore();

  // Ornate central ridge beam & upturned chiwen finials
  ctx.fillStyle = PAL.tileDark;
  ctx.fillRect(x + w * 0.13, y - h - 9, w * 0.74, 12);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + w * 0.13, y - h - 9, w * 0.74, 12);

  // Subtle upward finial curls
  ctx.beginPath();
  ctx.moveTo(x + w * 0.13, y - h - 9);
  ctx.quadraticCurveTo(x + w * 0.08, y - h - 28, x + w * 0.16, y - h - 24);
  ctx.moveTo(x + w * 0.87, y - h - 9);
  ctx.quadraticCurveTo(x + w * 0.92, y - h - 28, x + w * 0.84, y - h - 24);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Eaves under-shadow beam
  ctx.fillStyle = rgba(PAL.ink, 0.34);
  ctx.fillRect(x - 24, y, w + 48, 12);

  ctx.restore();
}

function drawDouGongBracketRow(ctx, x, y, w) {
  const count = Math.max(4, Math.floor(w / 62));
  ctx.save();
  for (let i = 0; i <= count; i++) {
    const bx = lerp(x + 18, x + w - 18, i / count);
    ctx.fillStyle = PAL.timberDark;
    ctx.fillRect(bx - 12, y - 4, 24, 10);
    ctx.fillStyle = PAL.ochre;
    ctx.fillRect(bx - 18, y + 6, 36, 9);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 18, y + 6, 36, 9);
  }
  ctx.restore();
}

function drawSongTavern(ctx, x, baseY, w, opts, env, pelicanWorldX) {
  const {
    stories = 2,
    signText = '清风楼',
    bannerText = '酒',
    bannerSide = 'right',
    bannerCol = PAL.indigo,
    roofTint = PAL.tileSlate,
    seed = 801,
    hasUpperOnlookers = true,
  } = opts;

  const h1 = 310; // Realistic monumental ground-story height (~1.2x taller than pelican!)
  const hUpper = 240; // Each upper story pushes roofs way taller than pelican & cropped naturally at top
  const totalWallH = h1 + (stories - 1) * hUpper;
  const topY = baseY - totalWallH;

  ctx.save();

  // Masonry plinth & street foundation
  ctx.fillStyle = '#9e9278';
  ctx.fillRect(x - 8, baseY - 26, w + 16, 30);
  jieHuaLine(ctx, x - 8, baseY - 26, x + w + 8, baseY - 26, { width: 2.0, color: PAL.ink, seed });

  // Main timber-framed plastered wall
  const wGrad = ctx.createLinearGradient(x, topY, x + w, baseY);
  wGrad.addColorStop(0, '#dfd0ab');
  wGrad.addColorStop(0.55, '#d4c094');
  wGrad.addColorStop(1, '#c3ac7f');
  ctx.fillStyle = wGrad;
  ctx.fillRect(x, topY, w, totalWallH - 26);

  // Structural corner & bay timber pillars (jiehua)
  const bays = Math.max(3, Math.round(w / 145));
  for (let i = 0; i <= bays; i++) {
    const px = lerp(x + 8, x + w - 8, i / bays);
    ctx.fillStyle = PAL.timberDark;
    ctx.fillRect(px - 10, topY, 20, totalWallH - 26);
    jieHuaLine(ctx, px - 10, topY, px - 10, baseY - 26, { width: 1.5, color: PAL.ink, pressEnds: false, seed: seed + i });
    jieHuaLine(ctx, px + 10, topY, px + 10, baseY - 26, { width: 1.5, color: PAL.ink, pressEnds: false, seed: seed + 50 + i });
  }

  // Ground-story arched shopfront doorway & timber awning
  const doorW = Math.min(180, w * 0.42);
  const doorX = x + (w - doorW) * 0.5;
  ctx.fillStyle = '#2d231a';
  ctx.fillRect(doorX, baseY - 220, doorW, 194);
  ctx.strokeStyle = PAL.timberMid;
  ctx.lineWidth = 4;
  ctx.strokeRect(doorX, baseY - 220, doorW, 194);
  // Warm interior lantern glow
  const glow = ctx.createRadialGradient(doorX + doorW * 0.5, baseY - 120, 12, doorX + doorW * 0.5, baseY - 120, 120);
  glow.addColorStop(0, rgba(PAL.gambogeLight, 0.36));
  glow.addColorStop(1, 'rgba(235, 208, 126, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(doorX, baseY - 220, doorW, 194);

  // Side lattice shop windows with delicate jiehua crossbars
  for (let i = 0; i < bays; i++) {
    const bx0 = lerp(x + 18, x + w - 18, i / bays);
    const bx1 = lerp(x + 18, x + w - 18, (i + 1) / bays);
    const cx = (bx0 + bx1) * 0.5;
    if (Math.abs(cx - (x + w * 0.5)) < doorW * 0.52) continue;
    const winW = (bx1 - bx0) - 24;
    const winX = bx0 + 12;
    const winY = baseY - 196;
    ctx.fillStyle = '#5a432b';
    ctx.fillRect(winX, winY, winW, 122);
    ctx.strokeStyle = PAL.ochreLight;
    ctx.lineWidth = 1.6;
    for (let gx = winX + 18; gx < winX + winW; gx += 18) {
      jieHuaLine(ctx, gx, winY, gx, winY + 122, { width: 1.0, color: PAL.ochreLight, alpha: 0.72, pressEnds: false, seed: seed + gx });
    }
    for (let gy = winY + 24; gy < winY + 122; gy += 24) {
      jieHuaLine(ctx, winX, gy, winX + winW, gy, { width: 1.0, color: PAL.ochreLight, alpha: 0.72, pressEnds: false, seed: seed + gy });
    }
  }

  // Hanging red-vermilion Song shopfront lanterns (gently swaying!)
  for (let l = 0; l < 2; l++) {
    const lx = l === 0 ? doorX + 18 : doorX + doorW - 18;
    const ly = baseY - 236;
    const sway = Math.sin(env.t * 2.1 + seed + l * 1.6) * 4;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 24);
    ctx.lineTo(lx + sway * 0.4, ly);
    ctx.stroke();
    ctx.fillStyle = PAL.vermilionSoft;
    ctx.beginPath();
    ctx.ellipse(lx + sway * 0.6, ly + 18, 14, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.gamboge;
    ctx.fillRect(lx + sway * 0.6 - 7, ly - 2, 14, 4);
    ctx.fillRect(lx + sway * 0.6 - 7, ly + 34, 14, 4);
  }

  // Horizontal golden-framed plaque signboard (匾额) above doorway
  const signW = 190;
  const signH = 54;
  const signX = x + (w - signW) * 0.5;
  const signY = baseY - h1 + 26;
  ctx.fillStyle = PAL.indigoDark;
  ctx.fillRect(signX, signY, signW, signH);
  ctx.strokeStyle = PAL.gamboge;
  ctx.lineWidth = 3.0;
  ctx.strokeRect(signX + 3, signY + 3, signW - 6, signH - 6);
  ctx.fillStyle = PAL.gambogeLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 30px "KaiTi", "FangSong", "SimSun", serif';
  ctx.fillText(signText, signX + signW * 0.5, signY + signH * 0.5 + 2);

  // Lower pent eaves separating ground story from upper gallery
  drawDouGongBracketRow(ctx, x, baseY - h1, w);
  drawCurvedTiledRoof(ctx, x + 6, baseY - h1 - 4, w - 12, 74, seed + 100, roofTint);

  // Upper stories (balustrade galleries, open windows, scholars peeking down at pelican!)
  for (let s = 1; s < stories; s++) {
    const floorBot = baseY - h1 - (s - 1) * hUpper;
    const floorTop = floorBot - hUpper;

    // Balcony railing across full width
    const railY = floorBot - 92;
    ctx.fillStyle = PAL.vermilion;
    ctx.fillRect(x - 10, railY, w + 20, 10);
    ctx.fillStyle = PAL.timberDark;
    ctx.fillRect(x - 10, floorBot - 22, w + 20, 14);
    for (let rx = x; rx <= x + w; rx += 26) {
      jieHuaLine(ctx, rx, railY + 10, rx, floorBot - 22, { width: 2.0, color: PAL.vermilion, pressEnds: false, seed: seed + rx });
    }

    // Open upper lattice tavern windows
    for (let i = 0; i < bays; i++) {
      const wx = lerp(x + 28, x + w - 28, i / bays);
      const ww = (w - 56) / bays - 28;
      if (ww < 30) continue;
      ctx.fillStyle = '#3a2d20';
      ctx.fillRect(wx + 14, floorTop + 56, ww, floorBot - floorTop - 148);
      ctx.strokeStyle = PAL.timberLight;
      ctx.lineWidth = 2.0;
      ctx.strokeRect(wx + 14, floorTop + 56, ww, floorBot - floorTop - 148);

      // Upper-story onlookers leaning out watching the pelican ride past!
      if (hasUpperOnlookers && i === Math.floor(bays * 0.5)) {
        const ox = wx + 14 + ww * 0.5;
        const oy = railY - 12;
        const lookDir = clamp((pelicanWorldX - ox) / 360, -1, 1);
        ctx.fillStyle = PAL.indigo;
        ctx.beginPath();
        ctx.ellipse(ox, oy + 12, 16, 20, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#e8c499';
        ctx.beginPath();
        ctx.arc(ox + lookDir * 5, oy - 16, 13, 0, Math.PI * 2);
        ctx.fill();
        // Song scholar black winged gauze cap (展脚幞头)
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(ox + lookDir * 5 - 12, oy - 29, 24, 9);
        ctx.fillRect(ox + lookDir * 5 - 24, oy - 27, 48, 3);
        // Tiny pointing arm looking straight down!
        if (Math.abs(pelicanWorldX - ox) < 620) {
          ctx.strokeStyle = PAL.indigo;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ox + lookDir * 8, oy + 4);
          ctx.lineTo(ox + lookDir * 28, oy + 18);
          ctx.stroke();
        }
      }
    }

    drawDouGongBracketRow(ctx, x, floorTop, w);
    if (s === stories - 1) {
      drawCurvedTiledRoof(ctx, x, floorTop - 6, w, 138, seed + 220 + s, roofTint);
    } else {
      drawCurvedTiledRoof(ctx, x + 6, floorTop - 4, w - 12, 68, seed + 220 + s, roofTint);
    }
  }

  // Towering waving wine banner (酒旗) projecting into the street!
  if (bannerText) {
    const bx = bannerSide === 'right' ? x + w - 26 : x + 26;
    ctx.save();
    if (bannerSide === 'left') {
      ctx.translate(bx, 0);
      ctx.scale(-1, 1);
      drawWineBanner(ctx, 0, baseY - h1 - 58, bannerText, bannerCol, env.t, seed);
    } else {
      drawWineBanner(ctx, bx, baseY - h1 - 58, bannerText, bannerCol, env.t, seed);
    }
    ctx.restore();
  }

  ctx.restore();
}

// ---------- Monumental Woven-Timber Rainbow Bridge (虹桥) ----------

function drawVendorParasol(ctx, x, y, color, seed) {
  ctx.save();
  ctx.translate(x, y);
  // Bamboo pole anchored behind deck rail
  jieHuaLine(ctx, 0, 0, 0, -162, { width: 4.5, color: PAL.timberDark, seed });
  // Broad oiled-paper market umbrella canopy
  ctx.beginPath();
  ctx.moveTo(-76, -138);
  ctx.quadraticCurveTo(0, -196, 76, -138);
  ctx.quadraticCurveTo(0, -148, -76, -138);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Radial umbrella bamboo ribs
  for (let i = -3; i <= 3; i++) {
    jieHuaLine(ctx, 0, -168, i * 21, -139, { width: 0.9, color: PAL.inkSoft, alpha: 0.65, pressEnds: false, seed: seed + i });
  }
  ctx.restore();
}

function drawRainbowBridgeAndCanal(ctx, env) {
  const startX = BRIDGE_CENTER_X - BRIDGE_HALF_SPAN; // -90
  const endX = BRIDGE_CENTER_X + BRIDGE_HALF_SPAN;   // 1090

  // 1. Wide Bianhe Canal water surface filling beneath the bridge arch
  ctx.save();
  const wGrad = ctx.createLinearGradient(0, 740, 0, 1000);
  wGrad.addColorStop(0, '#8ba19b');
  wGrad.addColorStop(0.5, '#738d89');
  wGrad.addColorStop(1, '#58716f');
  ctx.fillStyle = wGrad;
  ctx.fillRect(startX - 420, 780, endX - startX + 840, 220);

  // Flowing fine Song ink canal wave lines
  const waveOff = (env.t * 42) % 120;
  ctx.strokeStyle = rgba(PAL.silkLight, 0.34);
  ctx.lineWidth = 1.4;
  for (let wy = 805; wy <= 985; wy += 24) {
    for (let wx = startX - 240 - waveOff; wx <= endX + 260; wx += 120) {
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 28, wy - 4, wx + 56, wy);
      ctx.stroke();
    }
  }

  // Hero canal barge gliding right beneath the Rainbow Bridge arch!
  drawCanalBarge(ctx, 490 + Math.sin(env.t * 0.45) * 32, 922, 1.38, env.t, 99);
  ctx.restore();

  // 2. Massive masonry river embankments & stone abutments cradling both ends of the bridge
  const drawAbutment = (ax, side) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax, GROUND_Y - 6);
    ctx.lineTo(ax + side * 140, GROUND_Y - 6);
    ctx.lineTo(ax + side * 165, 1000);
    ctx.lineTo(ax - side * 42, 1000);
    ctx.closePath();
    ctx.fillStyle = '#9c8f73';
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Ruled stone courses
    for (let sy = GROUND_Y + 18; sy < 1000; sy += 24) {
      jieHuaLine(ctx, ax - side * 24, sy, ax + side * 145, sy, {
        width: 1.1, color: PAL.inkSoft, alpha: 0.72, pressEnds: false, seed: sy + ax,
      });
    }
    ctx.restore();
  };
  drawAbutment(startX - 8, -1);
  drawAbutment(endX + 8, 1);

  // 3. Far-side market parasols & ornate Rainbow Bridge wooden balustrade (BEHIND the pelican!)
  const parasols = [
    { x: 180, col: '#cfb37d', seed: 910 },
    { x: 400, col: '#c87255', seed: 911 },
    { x: 640, col: '#5c7c8f', seed: 912 },
    { x: 850, col: '#d4b26f', seed: 913 },
  ];
  for (const ps of parasols) {
    drawVendorParasol(ctx, ps.x, sampleGroundY(ps.x) - 8, ps.col, ps.seed);
  }

  // Far balustrade top rail & vertical vermilion posts hugging exact arch curve
  const postStep = 44;
  ctx.save();
  // Translucent wooden panel apron between deck & handrail
  ctx.beginPath();
  ctx.moveTo(startX, sampleGroundY(startX) - 72);
  for (let x = startX; x <= endX; x += 16) {
    ctx.lineTo(x, sampleGroundY(x) - 72);
  }
  for (let x = endX; x >= startX; x -= 16) {
    ctx.lineTo(x, sampleGroundY(x) - 10);
  }
  ctx.closePath();
  ctx.fillStyle = rgba(PAL.timberDark, 0.22);
  ctx.fill();

  // Horizontal upper & mid rail beams (jiehua double-ruled)
  for (let x = startX; x < endX; x += 24) {
    const x2 = Math.min(endX, x + 24);
    const y1 = sampleGroundY(x);
    const y2 = sampleGroundY(x2);
    jieHuaLine(ctx, x, y1 - 74, x2, y2 - 74, { width: 8.5, color: PAL.vermilion, pressEnds: false, seed: 920 + x });
    jieHuaLine(ctx, x, y1 - 78, x2, y2 - 78, { width: 1.5, color: PAL.ink, pressEnds: false, seed: 921 + x });
    jieHuaLine(ctx, x, y1 - 42, x2, y2 - 42, { width: 4.5, color: PAL.timberMid, pressEnds: false, seed: 922 + x });
  }

  // Vertical balustrade posts with lotus-bud finials (望柱)
  for (let x = startX; x <= endX; x += postStep) {
    const y = sampleGroundY(x);
    const isMajor = Math.abs(x - startX) % (postStep * 3) < 2;
    ctx.fillStyle = isMajor ? PAL.vermilion : PAL.timberDark;
    ctx.fillRect(x - (isMajor ? 6 : 3.5), y - (isMajor ? 88 : 74), isMajor ? 12 : 7, isMajor ? 82 : 66);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - (isMajor ? 6 : 3.5), y - (isMajor ? 88 : 74), isMajor ? 12 : 7, isMajor ? 82 : 66);
    if (isMajor) {
      // Decorative wooden finial ball
      ctx.beginPath();
      ctx.arc(x, y - 94, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = PAL.gamboge;
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // 4. Iconic interlocking woven-timber Rainbow Arch underside (虹桥无柱木拱!)
  ctx.save();
  // Deep shadow underside curve
  ctx.beginPath();
  ctx.moveTo(startX, sampleGroundY(startX));
  for (let x = startX; x <= endX; x += 16) ctx.lineTo(x, sampleGroundY(x));
  for (let x = endX; x >= startX; x -= 16) {
    const d = (x - BRIDGE_CENTER_X) / BRIDGE_HALF_SPAN;
    const thick = 34 + (1 - d * d) * 32;
    ctx.lineTo(x, sampleGroundY(x) + thick);
  }
  ctx.closePath();
  const timberGrad = ctx.createLinearGradient(0, 706, 0, 880);
  timberGrad.addColorStop(0, PAL.timberLight);
  timberGrad.addColorStop(0.55, PAL.timberMid);
  timberGrad.addColorStop(1, PAL.timberDark);
  ctx.fillStyle = timberGrad;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Interlocking cantilevered timber cross-beams (编木拱结构)
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    const u0 = i / 6;
    const u1 = (i + 1) / 6;
    const x0 = lerp(startX, endX, u0);
    const x1 = lerp(startX, endX, u1);
    const xm = lerp(startX, endX, (u0 + u1) * 0.5);
    jieHuaLine(ctx, x0, sampleGroundY(x0) + 52, x1, sampleGroundY(x1) + 14, {
      width: 11, color: PAL.timberDark, alpha: 0.72, seed: 940 + i,
    });
    jieHuaLine(ctx, xm - 16, sampleGroundY(xm) + 8, xm + 16, sampleGroundY(xm) + 64, {
      width: 6, color: PAL.ochreDark, alpha: 0.7, seed: 950 + i,
    });
  }
  ctx.restore();

  // Exposed dark timber end-caps (横檩端头) dotting the Rainbow Bridge fascia
  for (let x = startX + 26; x <= endX - 26; x += 36) {
    const y = sampleGroundY(x);
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(x, y + 22, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.ochreLight;
    ctx.beginPath();
    ctx.arc(x, y + 22, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Exact top bridge timber deck edge & plank joints (tires touch THIS exact line!)
  for (let x = startX; x < endX; x += 18) {
    const x2 = Math.min(endX, x + 18);
    const y1 = sampleGroundY(x);
    const y2 = sampleGroundY(x2);
    ctx.fillStyle = (Math.floor(x / 18) % 2 === 0) ? '#c8a675' : '#ba9666';
    ctx.beginPath();
    ctx.moveTo(x, y1 - 2);
    ctx.lineTo(x2, y2 - 2);
    ctx.lineTo(x2, y2 + 12);
    ctx.lineTo(x, y1 + 12);
    ctx.closePath();
    ctx.fill();
    jieHuaLine(ctx, x, y1, x, y1 + 12, { width: 1.0, color: PAL.inkSoft, pressEnds: false, seed: 960 + x });
  }
  // Sharp ruled deck road surface line matching sampleGroundY(x)
  ctx.beginPath();
  ctx.moveTo(startX, sampleGroundY(startX));
  for (let x = startX; x <= endX; x += 12) ctx.lineTo(x, sampleGroundY(x));
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.restore();
}

function drawFlatMarketStreets(ctx) {
  const drawStreetSide = (minX, maxX, seedBase) => {
    const w = maxX - minX;
    // Packed warm loess roadbed continuing smoothly at GROUND_Y=842
    const roadGrad = ctx.createLinearGradient(0, GROUND_Y - 12, 0, 1000);
    roadGrad.addColorStop(0, '#c8b080');
    roadGrad.addColorStop(0.2, '#b99d6b');
    roadGrad.addColorStop(1, '#9d8254');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(minX, GROUND_Y, w, 1000 - GROUND_Y);

    // Fine ruled bluestone street curb band
    ctx.fillStyle = '#a89f87';
    ctx.fillRect(minX, GROUND_Y - 4, w, 16);
    for (let x = minX; x < maxX; x += 72) {
      jieHuaLine(ctx, x, GROUND_Y - 4, x, GROUND_Y + 12, { width: 1.2, color: PAL.inkSoft, pressEnds: false, seed: seedBase + x });
    }
    jieHuaLine(ctx, minX, GROUND_Y, maxX, GROUND_Y, { width: 2.4, color: PAL.ink, pressEnds: false, seed: seedBase + 1 });

    // Subtle wheel-rut & paving lines for brisk scrolling speed perception
    const rng = rngFrom(seedBase + 9);
    for (let i = 0; i < 42; i++) {
      const sx = rng.float(minX, maxX);
      const sy = rng.float(GROUND_Y + 26, 985);
      const len = rng.float(24, 96);
      ctx.strokeStyle = i % 2 === 0 ? rgba(PAL.inkSoft, 0.24) : rgba(PAL.silkLight, 0.3);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy);
      ctx.stroke();
    }
  };

  drawStreetSide(-1800, BRIDGE_CENTER_X - BRIDGE_HALF_SPAN + 2, 1010);
  drawStreetSide(BRIDGE_CENTER_X + BRIDGE_HALF_SPAN - 2, 2800, 1020);
}

// ---------- Deadpan Bustling Song Townsfolk Reacting to the Pelican ----------

function drawTownsfolk(ctx, person, pelicanWorldX, pelicanHeadY, env) {
  const { x, role, robeCol, hatCol, scale = 1, seed } = person;
  const groundY = sampleGroundY(x) - 8; // Standing behind the deck center on the far lane
  const dist = pelicanWorldX - x;
  const absDist = Math.abs(dist);
  const react = 1 - smoothstep(140, 420, absDist);
  const lookSign = dist >= 0 ? 1 : -1;
  const pointUp = smoothstep(0.15, 0.72, react);

  const h = (role === 'child' ? 108 : 158) * scale;
  const headY = -h + 18 * scale;
  const walkBob = react < 0.2 ? Math.abs(Math.sin(env.t * 4.5 + seed)) * 2.5 : 0;

  ctx.save();
  ctx.translate(x, groundY - walkBob);

  // Soft ground ink shadow
  ctx.fillStyle = rgba(PAL.ink, 0.18);
  ctx.beginPath();
  ctx.ellipse(0, 4, 20 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing Song robes
  ctx.beginPath();
  ctx.moveTo(-14 * scale, headY + 26 * scale);
  ctx.lineTo(-22 * scale, -4);
  ctx.lineTo(22 * scale, -4);
  ctx.lineTo(14 * scale, headY + 26 * scale);
  ctx.closePath();
  ctx.fillStyle = robeCol;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Waist sash
  ctx.fillStyle = role === 'scholar' ? PAL.gamboge : PAL.inkSoft;
  ctx.fillRect(-16 * scale, headY + 62 * scale, 32 * scale, 7 * scale);

  // Porter's carrying pole & twin bamboo baskets (扁担)
  if (role === 'porter') {
    ctx.save();
    ctx.rotate(react * -0.06 * lookSign);
    jieHuaLine(ctx, -64 * scale, headY + 34 * scale, 64 * scale, headY + 34 * scale, {
      width: 4.5 * scale, color: PAL.timberDark, seed: seed + 1,
    });
    for (const side of [-1, 1]) {
      const bx = side * 52 * scale;
      ctx.strokeStyle = PAL.inkSoft;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(bx, headY + 34 * scale);
      ctx.lineTo(bx - 12 * scale, headY + 72 * scale);
      ctx.moveTo(bx, headY + 34 * scale);
      ctx.lineTo(bx + 12 * scale, headY + 72 * scale);
      ctx.stroke();
      ctx.fillStyle = PAL.ochreLight;
      ctx.fillRect(bx - 15 * scale, headY + 72 * scale, 30 * scale, 22 * scale);
      ctx.strokeRect(bx - 15 * scale, headY + 72 * scale, 30 * scale, 22 * scale);
    }
    ctx.restore();
  }

  // Head turning dynamically to stare in deadpan astonishment at the pelican!
  const hx = lookSign * react * 5 * scale;
  const hy = headY + (pelicanHeadY < groundY - h ? -2 : 0) * react;
  ctx.fillStyle = '#e7c79d';
  ctx.beginPath();
  ctx.arc(hx, hy, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Period Song headwear
  if (role === 'scholar') {
    // Winged Song official/scholar cap (幞头)
    ctx.fillStyle = hatCol;
    ctx.fillRect(hx - 12 * scale, hy - 16 * scale, 24 * scale, 9 * scale);
    ctx.fillRect(hx - 27 * scale, hy - 14 * scale, 54 * scale, 3.2 * scale);
  } else if (role === 'vendor' || role === 'porter') {
    // Conical woven bamboo hat (斗笠)
    ctx.beginPath();
    ctx.moveTo(hx - 25 * scale, hy - 6 * scale);
    ctx.lineTo(hx, hy - 22 * scale);
    ctx.lineTo(hx + 25 * scale, hy - 6 * scale);
    ctx.closePath();
    ctx.fillStyle = PAL.ochreLight;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (role === 'child') {
    // Cute twin hair buns
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(hx - 10 * scale, hy - 11 * scale, 4.5 * scale, 0, Math.PI * 2);
    ctx.arc(hx + 10 * scale, hy - 11 * scale, 4.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cloth headscarf / bun
    ctx.fillStyle = hatCol;
    ctx.beginPath();
    ctx.arc(hx, hy - 6 * scale, 13 * scale, Math.PI, 0);
    ctx.fill();
  }

  // Tiny amazed eyes tracking toward the bird
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(hx + lookSign * 4.5 * scale, hy - 1 * scale, 1.8 * scale, 0, Math.PI * 2);
  ctx.arc(hx + lookSign * 9 * scale, hy - 1 * scale, 1.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Amazed pointing arm / raised folding fan!
  if (pointUp > 0.05) {
    const shX = lookSign * 10 * scale;
    const shY = headY + 34 * scale;
    const targetAng = Math.atan2(pelicanHeadY - (groundY + shY), pelicanWorldX - (x + shX));
    const armLen = 38 * scale * pointUp + 14 * scale;
    const handX = shX + Math.cos(targetAng) * armLen;
    const handY = shY + Math.sin(targetAng) * armLen;
    ctx.strokeStyle = robeCol;
    ctx.lineWidth = 7 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Scholar raises folding paper fan mid-gasp
    if (role === 'scholar') {
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(targetAng - 0.3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 22 * scale, -0.5, 0.5);
      ctx.closePath();
      ctx.fillStyle = PAL.silkLight;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Subtle deadpan Song brush surprise ticks near head when passing right beside!
    if (react > 0.55) {
      ctx.save();
      ctx.globalAlpha = (react - 0.55) * 1.9;
      ctx.strokeStyle = PAL.vermilion;
      ctx.lineWidth = 1.8;
      for (let t = -1; t <= 1; t++) {
        const a = -Math.PI * 0.5 + t * 0.48 + lookSign * 0.25;
        ctx.beginPath();
        ctx.moveTo(hx + Math.cos(a) * 24 * scale, hy + Math.sin(a) * 24 * scale);
        ctx.lineTo(hx + Math.cos(a) * 34 * scale, hy + Math.sin(a) * 34 * scale);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

// ---------- Delicate Jiehua (界画) Pelican & Bicycle ----------

function drawJiehuaWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer fine ink-ruled tire rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.6, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 6.4;
  ctx.stroke();

  // Light ochre inner tire wash (浅绛)
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.6, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.ochreDark;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Indigo-tinted delicate inner rim band (花青)
  ctx.beginPath();
  ctx.arc(0, 0, r - 8.4, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.indigo;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Ultra-fine hair-thin 16 jiehua spokes
  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = rgba(PAL.inkSoft, 0.72);
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const tang = (i % 2 === 0 ? 1 : -1) * 0.18;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a + tang) * 5.5, Math.sin(a + tang) * 5.5);
    ctx.lineTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
    ctx.stroke();
  }
  // Gamboge brass valve stem for crystal-clear rolling rotation cue
  ctx.strokeStyle = PAL.gamboge;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(r - 9, 0);
  ctx.lineTo(r - 16.5, 0);
  ctx.stroke();
  ctx.restore();

  // Fine-ruled hub flange
  ctx.beginPath();
  ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
  ctx.fillStyle = PAL.gambogeLight;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ink;
  ctx.fill();

  ctx.restore();
}

function drawJiehuaLeg(ctx, leg, isFar) {
  const fillCol = isFar ? PAL.gambogeDark : PAL.gamboge;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Feathered thigh tuck
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 9, leg.hip.y - 2);
  ctx.quadraticCurveTo(leg.hip.x - 2, leg.hip.y + 17, lerp(leg.hip.x, leg.ankle.x, 0.34), lerp(leg.hip.y, leg.ankle.y, 0.34));
  ctx.quadraticCurveTo(leg.hip.x + 11, leg.hip.y + 11, leg.hip.x + 8, leg.hip.y - 3);
  ctx.closePath();
  ctx.fillStyle = isFar ? PAL.pelicanShade : PAL.pelicanCream;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Crisp fine-lined avian segments
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 8.0;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 7);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.stroke();
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 5.4;
  ctx.stroke();

  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 6.6;
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2);
  ctx.stroke();
  ctx.strokeStyle = isFar ? PAL.ochre : PAL.gambogeLight;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Intertarsal ankle
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.0, 0, Math.PI * 2);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Webbed foot
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x - 1, leg.foot.y - 6.5, leg.foot.x + 12, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x + 2, leg.foot.y + 5, leg.foot.x - 10, leg.foot.y + 1);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawQingmingPelicanBike(ctx, pose, env) {
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Ground contact shadow pitched strictly along bridge deck / flat street!
  ctx.save();
  const shX = (pose.rearContact.x + pose.frontContact.x) * 0.5;
  const shY = (pose.rearContact.y + pose.frontContact.y) * 0.5 + 3;
  ctx.translate(shX, shY);
  ctx.rotate(pose.slopeAngle);
  ctx.fillStyle = rgba(PAL.ink, 0.22);
  ctx.beginPath();
  ctx.ellipse(0, 0, 94, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far crank & leg
  jieHuaLine(ctx, b.bb.x, b.bb.y, b.pedalLeft.x, b.pedalLeft.y, { width: 3.6, color: PAL.inkSoft, seed: 201 });
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(b.pedalLeft.x - 10, b.pedalLeft.y - 2.5, 20, 5.2);
  drawJiehuaLeg(ctx, p.legLeft, true);

  // Far wing
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8, p.wingLeft.elbow.y - 6, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4, p.wingLeft.elbow.y + 8, p.wingLeft.shoulder.x - 8, p.wingLeft.shoulder.y + 12);
  ctx.closePath();
  ctx.fillStyle = PAL.pelicanShade;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Hair-thin spoked jiehua wheels
  drawJiehuaWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawJiehuaWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Fine chain & chainring
  ctx.save();
  ctx.strokeStyle = PAL.inkSoft;
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 2.5]);
  ctx.lineDashOffset = -(pose.crankAngle * 14);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 5.5);
  ctx.lineTo(b.bb.x, b.bb.y - 13);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 5.5);
  ctx.lineTo(b.bb.x, b.bb.y + 13);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ochreLight;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7, 0, Math.PI * 2);
  ctx.fillStyle = PAL.indigoDark;
  ctx.fill();
  ctx.restore();

  // Ruler-drawn double-edged jiehua bicycle frame (浅绛 & 花青 washes!)
  const drawFrameTube = (a, c, w, seed) => {
    jieHuaLine(ctx, a.x, a.y, c.x, c.y, {
      width: w + 1.8, color: PAL.ink, double: false, seed,
    });
    jieHuaLine(ctx, a.x, a.y, c.x, c.y, {
      width: w, color: PAL.indigo, doubleGap: 0, pressEnds: false, seed: seed + 10,
    });
    jieHuaLine(ctx, a.x, a.y, c.x, c.y, {
      width: 0.9, color: PAL.silkLight, alpha: 0.55, pressEnds: false, seed: seed + 20,
    });
  };
  drawFrameTube(b.rearHub, b.bb, 4.0, 301);
  drawFrameTube(b.rearHub, b.seatCluster, 3.6, 302);
  drawFrameTube(b.bb, b.seatCluster, 4.8, 303);
  drawFrameTube(b.seatCluster, b.headTop, 4.4, 304);
  drawFrameTube(b.bb, b.headBottom, 5.0, 305);
  drawFrameTube(b.headTop, b.headBottom, 5.4, 306);
  drawFrameTube(b.headBottom, b.frontHub, 4.4, 307);

  // Seatpost, stem & ruled handlebar
  jieHuaLine(ctx, b.seatCluster.x, b.seatCluster.y, b.seatPostTop.x, b.seatPostTop.y, { width: 3.6, color: PAL.ink, seed: 311 });
  jieHuaLine(ctx, b.headTop.x, b.headTop.y, b.stemTop.x, b.stemTop.y, { width: 3.6, color: PAL.ink, seed: 312 });

  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10, b.stemTop.y - 6, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 5.4;
  ctx.stroke();
  ctx.strokeStyle = PAL.ochreLight;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Tiny trailing silk vermilion tassel charm off handlebar tip (subtle Song touch!)
  const tasselSway = Math.sin(env.t * 8.2) * 3.5;
  ctx.strokeStyle = PAL.vermilion;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(b.handlebarTip.x, b.handlebarTip.y + 1);
  ctx.quadraticCurveTo(b.handlebarTip.x - 12, b.handlebarTip.y + 8 + tasselSway, b.handlebarTip.x - 22, b.handlebarTip.y + 14 + tasselSway * 1.4);
  ctx.stroke();

  // Gamboge bell & ochre leather saddle
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3, 4.6, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = PAL.gamboge;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8, b.saddleRear.x + 4, b.saddleRear.y + 5);
  ctx.closePath();
  ctx.fillStyle = PAL.ochreDark;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Layered tail feathers (fine gongbi linework)
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12, p.tailBase.y + (i - 1.5) * 4.5);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5, p.tailBase.x + 8, p.tailBase.y + (i - 1.5) * 5.2 + 6);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? PAL.pelicanCream : PAL.pelicanShade;
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    // Delicate feather shaft quill
    jieHuaLine(ctx, p.tailBase.x + 10, p.tailBase.y + (i - 1.5) * 4.5, tip.x, tip.y, {
      width: 0.65, color: PAL.inkSoft, alpha: 0.55, pressEnds: false, seed: 400 + i,
    });
  }

  // Plump white pelican body with light ochre & indigo shadow tints
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
  ctx.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
  ctx.quadraticCurveTo(p.head.x + 8, p.crown.y - 2, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(p.neckMid.x + 12, p.neckMid.y - 4, p.breast.x + 20, p.breast.y - 14, p.breast.x + 12, p.breast.y + 6);
  ctx.bezierCurveTo(p.breast.x + 4, p.belly.y + 16, p.pelvis.x + 6, p.belly.y + 18, p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(p.crown.x, p.crown.y, p.belly.x, p.belly.y + 18);
  bodyGrad.addColorStop(0, PAL.pelicanCream);
  bodyGrad.addColorStop(0.7, '#ece2c3');
  bodyGrad.addColorStop(1, PAL.pelicanShade);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Delicate crest feathers
  for (let i = 0; i < p.crestTips.length; i++) {
    const tip = p.crestTips[i];
    ctx.beginPath();
    ctx.moveTo(p.crown.x - 2, p.crown.y + 5 + i * 3);
    ctx.quadraticCurveTo(lerp(p.crown.x, tip.x, 0.55), lerp(p.crown.y, tip.y, 0.55) - 2, tip.x, tip.y);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Gular pouch in delicate translucent peach-ochre
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 8, p.pouchMid.x, p.pouchMid.y);
  ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 6, p.beakTip.x - 2, p.beakTip.y + 1);
  ctx.lineTo(p.beakBaseBottom.x + 6, p.beakBaseBottom.y - 2);
  ctx.closePath();
  ctx.fillStyle = PAL.pouchPeach;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.45;
  ctx.stroke();

  // Upper beak in gamboge wash (藤黄) with crisp culmen line
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.lineTo(p.beakNail.x, p.beakNail.y);
  ctx.quadraticCurveTo(p.beakTip.x - 6, p.beakTip.y + 4, p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fillStyle = PAL.gamboge;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = rgba(PAL.ochreDark, 0.65);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 2, p.beakBaseTop.y + 3);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y + 3.5, p.beakTip.x - 2, p.beakTip.y + 1);
  ctx.stroke();

  // Crisp attentive eye
  ctx.beginPath();
  ctx.arc(p.eye.x, p.eye.y, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = PAL.silkLight;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = PAL.ink;
  ctx.fill();

  // Near wing with meticulously layered gongbi primary & covert feathers
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.wingRight.shoulder.x - 10, p.wingRight.shoulder.y - 4);
  ctx.quadraticCurveTo(p.wingRight.elbow.x + 14, p.wingRight.elbow.y - 16, p.wingRight.hand.x + 2, p.wingRight.hand.y - 3);
  ctx.quadraticCurveTo(p.wingRight.wrist.x - 4, p.wingRight.wrist.y + 10, p.wingRight.elbow.x - 10, p.wingRight.elbow.y + 16);
  ctx.quadraticCurveTo(p.shoulder.x - 28, p.back.y + 14, p.wingRight.shoulder.x - 10, p.wingRight.shoulder.y - 4);
  ctx.closePath();
  const wingGrad = ctx.createLinearGradient(p.wingRight.shoulder.x, p.wingRight.shoulder.y, p.wingRight.elbow.x, p.wingRight.elbow.y + 16);
  wingGrad.addColorStop(0, PAL.pelicanCream);
  wingGrad.addColorStop(0.62, '#dcd6bd');
  wingGrad.addColorStop(1, '#3d4548');
  ctx.fillStyle = wingGrad;
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Fine layered feather vane lines
  for (let i = 0; i < 4; i++) {
    const k = 0.16 + i * 0.18;
    ctx.strokeStyle = rgba(PAL.inkSoft, 0.56);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(lerp(p.wingRight.shoulder.x - 8, p.wingRight.elbow.x, k), lerp(p.wingRight.shoulder.y, p.wingRight.elbow.y, k));
    ctx.quadraticCurveTo(
      lerp(p.wingRight.elbow.x, p.wingRight.hand.x, k * 0.55) - 2,
      lerp(p.wingRight.elbow.y, p.wingRight.hand.y, k * 0.55) + 6,
      lerp(p.wingRight.elbow.x - 6, p.wingRight.hand.x, k * 0.72),
      lerp(p.wingRight.elbow.y + 10, p.wingRight.hand.y, k * 0.6)
    );
    ctx.stroke();
  }
  ctx.restore();

  // Near crank & leg
  jieHuaLine(ctx, b.bb.x, b.bb.y, b.pedalRight.x, b.pedalRight.y, { width: 4.4, color: PAL.ink, seed: 205 });
  jieHuaLine(ctx, b.bb.x, b.bb.y, b.pedalRight.x, b.pedalRight.y, { width: 1.8, color: PAL.gambogeLight, pressEnds: false, seed: 206 });
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(b.pedalRight.x - 11, b.pedalRight.y - 2.5, 22, 6);
  drawJiehuaLeg(ctx, p.legRight, false);

  ctx.restore();
}

function drawQingmingTitleCartouche(ctx, env) {
  drawTitleCard(ctx, {
    env,
    index: 6,
    zh: '清明上河图',
    en: 'Along the River',
    era: '约1100',
    style: 'ink',
    position: 'top-left',
    bg: rgba('#efe3c2', 0.92),
    border: PAL.indigo,
    accent: PAL.vermilion,
    titleColor: '#251c14',
    subColor: '#4a5a60',
    eraColor: PAL.vermilion,
    fontZh: '"KaiTi", "FangSong", "SimSun", "Microsoft YaHei", serif',
    fontEn: 'Georgia, "Segoe UI", serif',
    marginX: 44,
    marginY: 38,
  });

  // Measure title card snugly so Bianjing vermilion seal sits cleanly beside it
  ctx.save();
  ctx.translate(-env.scrollDx, 0);
  ctx.font = '700 30px "KaiTi", "FangSong", "SimSun", "Microsoft YaHei", serif';
  const zhW = ctx.measureText('清明上河图').width;
  const cardW = Math.ceil(Math.max(zhW, 180) + 48);
  drawStampSeal(ctx, env.minX + 44 + cardW + 28, 86, 36, '汴京', {
    style: 'zhuwen',
    color: PAL.sealRed,
    paperColor: '#efe3c2',
    fillBg: true,
    seed: 6001,
  });
  ctx.restore();
}

// Deterministic Song townsfolk cast positioned along both street approaches & Rainbow Bridge
const TOWNSFOLK_CAST = [
  { x: -340, role: 'scholar', robeCol: '#597485', hatCol: '#241e18', scale: 1.02, seed: 610 },
  { x: -175, role: 'porter', robeCol: '#9b7b56', hatCol: '#c49d64', scale: 0.98, seed: 611 },
  { x: 90, role: 'vendor', robeCol: '#8a5d42', hatCol: '#c8a56d', scale: 0.96, seed: 612 },
  { x: 240, role: 'citizen', robeCol: '#697a63', hatCol: '#383028', scale: 1.0, seed: 613 },
  { x: 350, role: 'child', robeCol: '#c2694f', hatCol: '#281e18', scale: 0.94, seed: 614 },
  { x: 500, role: 'scholar', robeCol: '#7b6374', hatCol: '#241e18', scale: 1.04, seed: 615 },
  { x: 645, role: 'citizen', robeCol: '#4f6d7d', hatCol: '#383028', scale: 0.98, seed: 616 },
  { x: 785, role: 'porter', robeCol: '#8f7250', hatCol: '#c8a56d', scale: 0.99, seed: 617 },
  { x: 935, role: 'scholar', robeCol: '#5c7c66', hatCol: '#241e18', scale: 1.01, seed: 618 },
  { x: 1185, role: 'child', robeCol: '#d19843', hatCol: '#281e18', scale: 0.96, seed: 619 },
  { x: 1360, role: 'vendor', robeCol: '#94624c', hatCol: '#c8a56d', scale: 1.0, seed: 620 },
  { x: 1580, role: 'citizen', robeCol: '#4c6678', hatCol: '#383028', scale: 1.02, seed: 621 },
];

export default {
  id: 'qingming',
  index: 6,
  zh: '清明上河图',
  en: 'Along the River',
  era: '约1100',
  getPoseOpts,
  render(ctx, env) {
    const pelicanWorldX = env.centerX - env.scrollDx;
    const pelicanHeadY = env.pose.pelican.head.y;

    // 1. Aged golden-yellow Song handscroll silk substrate (1.0x world-locked)
    drawSilkSubstrate(ctx, env);

    // 2. Far parallax Bianjing market quarters, willow banks & canal barges (0.42x, wide bleed)
    drawParallaxLayer(ctx, env, 0.42, (pCtx, bounds) => {
      drawFarBianjing(pCtx, bounds, env);
    }, { bleed: 320 });

    // 3. Enlarged real-world Song timber architecture (1.0x world-locked, WAY taller than pelican!)
    //    Upper roofs extend gracefully past y=0 and crop naturally — never squished!
    drawSongTavern(ctx, -1180, GROUND_Y, 540, {
      stories: 3,
      signText: '清风正店',
      bannerText: '酒',
      bannerSide: 'right',
      bannerCol: PAL.indigo,
      roofTint: PAL.tileSlate,
      seed: 801,
      hasUpperOnlookers: true,
    }, env, pelicanWorldX);

    drawSongTavern(ctx, -610, GROUND_Y, 440, {
      stories: 2,
      signText: '汴河茶坊',
      bannerText: '茶',
      bannerSide: 'right',
      bannerCol: PAL.vermilion,
      roofTint: '#4b5958',
      seed: 802,
      hasUpperOnlookers: true,
    }, env, pelicanWorldX);

    drawSongTavern(ctx, 1140, GROUND_Y, 540, {
      stories: 3,
      signText: '东水酒楼',
      bannerText: '新酒',
      bannerSide: 'left',
      bannerCol: PAL.indigoDark,
      roofTint: PAL.tileSlate,
      seed: 803,
      hasUpperOnlookers: true,
    }, env, pelicanWorldX);

    drawSongTavern(ctx, 1715, GROUND_Y, 470, {
      stories: 2,
      signText: '锦绣书肆',
      bannerText: '书',
      bannerSide: 'left',
      bannerCol: PAL.ochreDark,
      roofTint: '#56605c',
      seed: 804,
      hasUpperOnlookers: false,
    }, env, pelicanWorldX);

    // Street-side weeping willows flanking both ends of the Rainbow Bridge
    drawWeepingWillow(ctx, -115, GROUND_Y - 12, 1.48, 861, env.t);
    drawWeepingWillow(ctx, 1085, GROUND_Y - 12, 1.42, 862, env.t);

    // 4. Flat market street baselines aligned strictly to GROUND_Y=842 at both scene boundaries
    drawFlatMarketStreets(ctx);

    // 5. Woven-timber Rainbow Bridge (虹桥), canal water, barge & far-side parasols/balustrade
    drawRainbowBridgeAndCanal(ctx, env);

    // 6. Bustling Song townsfolk turning, pausing, and pointing at the pelican!
    for (const person of TOWNSFOLK_CAST) {
      drawTownsfolk(ctx, person, pelicanWorldX, pelicanHeadY, env);
    }

    // 7. Delicate jiehua pelican & bicycle riding faithfully over the curved bridge planks
    drawQingmingPelicanBike(ctx, env.pose, env);

    // 8. Song handscroll title cartouche (pinned safely in top-left corner)
    drawQingmingTitleCartouche(ctx, env);
  },
};
