// Scene 15: 《诺斯费拉图》 / Nosferatu / 1922
// German Expressionist silent-film chiaroscuro cast-shadow spectacle.
// Pure deterministic render(ctx, env). Zero unseeded randomness, zero green tint.
//
// Core geometry guarantees:
// - Flat stone landing at local = 0..0.95 (both wheels locked at GROUND_Y = 842).
// - Diagonal stair ascent across local = 0.95..4.85: stairs & castle walls
//   descend smoothly under the wheels while the camera zooms gradually
//   (1.0 -> 1.50) so the cast shadow remains vertically & horizontally centered
//   and arrives naturally framed inside the towering Gothic exit archway.
// - Smooth fillet onto the upper flat stone landing across local = 4.85..6.0:
//   both wheels rest cleanly at GROUND_Y = 842 with zero drop-off, locked at
//   1.0x world scroll speed on both the 14->15 and 15->16 frame crossings.
// - STRICT 15->16 separation: zero green (#39FF14) anywhere in this module.

import {
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  LOGIC_H,
  CENTER_X,
  GROUND_Y,
  SCENE_DUR,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import { WHEEL_BASE } from '../rig.js';
import { clamp, lerp, smoothstep, smootherstep, rngFrom, hashInts } from '../kit/seeded.js';
import { createFilmGrainTexture, tileTexture } from '../kit/texture.js';
import { drawParallaxLayer, safeRoundRect } from '../kit/draw.js';

// ---------- Camera Zoom & Staircase Geometry Constants ----------

const Z_START = 1.0;
const Z_END = 1.5;
const ZOOM_T0 = 0.95;
const ZOOM_T1 = 5.05;

const STAIR_SLOPE = 0.255; // ~14.3 deg eerie Gothic diagonal climb (rise / run)
const STEP_W = 54;         // unscaled stone tread width (rise = ~13.77 px)
const STEP_H = STEP_W * STAIR_SLOPE;
const FILLET_W = 108;      // smooth transition zone at stair foot and top landing

// Deterministic trapezoid integration table mapping local [0, SCENE_DUR] -> unscaled camX
const CAM_SAMPLES = 240;
const CAM_X_TABLE = new Float64Array(CAM_SAMPLES + 1);

export function getBgZoom(local) {
  if (local <= ZOOM_T0) return Z_START;
  if (local >= ZOOM_T1) return Z_END;
  return lerp(Z_START, Z_END, smootherstep(ZOOM_T0, ZOOM_T1, local));
}

(function buildCamTable() {
  CAM_X_TABLE[0] = LOGIC_MIN_X;
  const dt = SCENE_DUR / CAM_SAMPLES;
  for (let i = 1; i <= CAM_SAMPLES; i++) {
    const u0 = (i - 1) * dt;
    const u1 = i * dt;
    const z0 = getBgZoom(u0);
    const z1 = getBgZoom(u1);
    const zm = getBgZoom((u0 + u1) * 0.5);
    // Simpson integration of SCROLL_SPEED / z(u) guarantees screen scroll == 1.0 * SCROLL_SPEED!
    const dCam = (SCROLL_SPEED * dt / 6) * (1 / z0 + 4 / zm + 1 / z1);
    CAM_X_TABLE[i] = CAM_X_TABLE[i - 1] + dCam;
  }
})();

export function getCamX(local) {
  if (local <= 0) {
    return LOGIC_MIN_X + local * (SCROLL_SPEED / Z_START);
  }
  if (local >= SCENE_DUR) {
    return CAM_X_TABLE[CAM_SAMPLES] + (local - SCENE_DUR) * (SCROLL_SPEED / Z_END);
  }
  const f = (local / SCENE_DUR) * CAM_SAMPLES;
  const idx = Math.floor(f);
  const frac = f - idx;
  if (idx >= CAM_SAMPLES) return CAM_X_TABLE[CAM_SAMPLES];
  return CAM_X_TABLE[idx] + (CAM_X_TABLE[idx + 1] - CAM_X_TABLE[idx]) * frac;
}

const BX_ENTRY_ARCH = getCamX(0.0);     // LOGIC_MIN_X (-388.89)
const BX_STAIR_START = getCamX(1.0);    // flat entry landing ends here
const BX_STAIR_END = getCamX(4.65);     // upper landing begins here
const BX_EXIT_ARCH = getCamX(6.0);      // centered precisely on 15->16 crossing!
const STAIR_RUN = BX_STAIR_END - BX_STAIR_START;
const CLIMB_HEIGHT = STAIR_RUN * STAIR_SLOPE;

// Smooth C1 ramp integral of slope profile from 0 -> STAIR_SLOPE -> 0
function getStairSlopeRaw(bx) {
  if (bx <= BX_STAIR_START - FILLET_W * 0.5) return 0;
  if (bx >= BX_STAIR_END + FILLET_W * 0.5) return 0;
  const inRamp = smoothstep(BX_STAIR_START - FILLET_W * 0.5, BX_STAIR_START + FILLET_W * 0.5, bx);
  const outRamp = 1 - smoothstep(BX_STAIR_END - FILLET_W * 0.5, BX_STAIR_END + FILLET_W * 0.5, bx);
  return -STAIR_SLOPE * inRamp * outRamp; // negative in Y-down = rising upward right
}

// Precomputed height lookup over [BX_STAIR_START - 200, BX_STAIR_END + 200]
const H_MIN_BX = BX_STAIR_START - 200;
const H_MAX_BX = BX_STAIR_END + 200;
const H_SAMPLES = 400;
const H_TABLE = new Float64Array(H_SAMPLES + 1);

(function buildHeightTable() {
  H_TABLE[0] = 0;
  const dx = (H_MAX_BX - H_MIN_BX) / H_SAMPLES;
  for (let i = 1; i <= H_SAMPLES; i++) {
    const x0 = H_MIN_BX + (i - 1) * dx;
    const x1 = x0 + dx;
    const xm = (x0 + x1) * 0.5;
    const avgSlope = (getStairSlopeRaw(x0) + 4 * getStairSlopeRaw(xm) + getStairSlopeRaw(x1)) / 6;
    H_TABLE[i] = H_TABLE[i - 1] + avgSlope * dx;
  }
})();

const TOP_LANDING_BY = H_TABLE[H_SAMPLES];

/**
 * Unscaled castle surface elevation (Y-down: 0 at entry landing, TOP_LANDING_BY < 0 at upper landing).
 */
export function getStairHeight(bx) {
  if (bx <= H_MIN_BX) return 0;
  if (bx >= H_MAX_BX) return TOP_LANDING_BY;
  const f = ((bx - H_MIN_BX) / (H_MAX_BX - H_MIN_BX)) * H_SAMPLES;
  const idx = Math.floor(f);
  const frac = f - idx;
  if (idx >= H_SAMPLES) return TOP_LANDING_BY;
  return H_TABLE[idx] + (H_TABLE[idx + 1] - H_TABLE[idx]) * frac;
}

export function getCameraState(local) {
  const safeLocal = Number.isFinite(local) ? local : 0;
  const z = getBgZoom(safeLocal);
  const camX = getCamX(safeLocal);
  // Sample wheel ground points in unscaled castle coords
  const halfBaseBx = (WHEEL_BASE * 0.5) / z;
  const hRear = getStairHeight(camX - halfBaseBx);
  const hFront = getStairHeight(camX + halfBaseBx);
  // Keep vertical midpoint locked tightly to GROUND_Y = 842 (zero floating, zero drop-off!)
  const camY = (hRear + hFront) * 0.5;
  const rearWheelGroundY = GROUND_Y + (hRear - camY) * z;
  const frontWheelGroundY = GROUND_Y + (hFront - camY) * z;
  const slopeAngle = Math.atan2(frontWheelGroundY - rearWheelGroundY, WHEEL_BASE);
  return {
    zoom: z,
    camX,
    camY,
    hRear,
    hFront,
    rearWheelGroundY,
    frontWheelGroundY,
    slopeAngle,
    topLandingY: TOP_LANDING_BY,
  };
}

// ---------- Monochrome Silent-Film Silver-Nitrate Palette (ZERO GREEN!) ----------

const PAL = {
  pitchBlack: '#050608',
  shadowDeep: '#0d0f13',
  shadowWall: '#181b21',
  stoneDark: '#262930',
  stoneMid: '#3b3e44',
  stoneLight: '#5a5c60',
  stoneEdge: '#80807d',
  shaftPale: '#ccc8bc',
  shaftBright: '#e8e2d3',
  silverHighlight: '#f2ede0',
  cyanTintShadow: '#161b22', // classic silent-film tinted blue-slate darks
  sepiaWash: '#2d2822',      // subtle warm aged nitrate print highlights
};

// ---------- Gothic Architecture Drawing Helpers ----------

function traceLancetArchPath(ctx, cx, baseY, halfW, height) {
  const springY = baseY - height * 0.56;
  const apexY = baseY - height;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, springY);
  ctx.quadraticCurveTo(cx - halfW, apexY + height * 0.14, cx, apexY);
  ctx.quadraticCurveTo(cx + halfW, apexY + height * 0.14, cx + halfW, springY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

function drawAshlarWallCourses(ctx, xMin, xMax, yMin, yMax, seedBase) {
  const rowH = 38;
  const startRow = Math.floor(yMin / rowH) - 1;
  const endRow = Math.ceil(yMax / rowH) + 1;

  for (let r = startRow; r <= endRow; r++) {
    const ry = r * rowH;
    const offset = (Math.abs(r) % 2) * 44;
    const blockW = 88;
    const startCol = Math.floor((xMin - offset) / blockW) - 1;
    const endCol = Math.ceil((xMax - offset) / blockW) + 1;

    for (let c = startCol; c <= endCol; c++) {
      const bx = c * blockW + offset;
      const rng = rngFrom(hashInts(seedBase, r, c));
      const shade = rng.float(0, 1);
      // Varied moody stone masonry blocks
      if (shade < 0.25) ctx.fillStyle = PAL.shadowWall;
      else if (shade < 0.58) ctx.fillStyle = PAL.stoneDark;
      else if (shade < 0.86) ctx.fillStyle = '#2d3037';
      else ctx.fillStyle = '#363940';

      ctx.fillRect(bx + 1.5, ry + 1.5, blockW - 3, rowH - 3);

      // Subtle bevel highlight on top mortar edge
      ctx.fillStyle = shade > 0.5 ? 'rgba(196, 192, 180, 0.08)' : 'rgba(155, 160, 168, 0.04)';
      ctx.fillRect(bx + 2, ry + 2, blockW - 4, 2.2);

      // Chiseled dark mortar hairline crack on occasional blocks
      if (rng.chance(0.22)) {
        const cx = bx + rng.float(14, blockW - 14);
        const cy = ry + rng.float(4, rowH - 12);
        ctx.strokeStyle = 'rgba(6, 7, 10, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + rng.range(-10, 10), cy + rng.float(5, 14));
        ctx.stroke();
      }
    }
  }
}

function drawLancetWindowAndShaft(ctx, wx, floorY, halfW, height, t, flicker, index) {
  const sillY = floorY - 125;
  const shaftAlpha = 0.24 * flicker;

  // Razor-sharp diagonal volumetric chiaroscuro light shaft across the stone wall!
  ctx.save();
  const dxShaft = 290;
  const dyShaft = 340;
  const shaftGrad = ctx.createLinearGradient(wx, sillY - height, wx + dxShaft, sillY + dyShaft);
  shaftGrad.addColorStop(0, `rgba(238, 232, 214, ${(shaftAlpha * 1.45).toFixed(3)})`);
  shaftGrad.addColorStop(0.5, `rgba(202, 198, 186, ${(shaftAlpha * 0.85).toFixed(3)})`);
  shaftGrad.addColorStop(1, 'rgba(160, 160, 155, 0)');

  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.moveTo(wx - halfW * 0.86, sillY - height * 0.58);
  ctx.lineTo(wx, sillY - height);
  ctx.lineTo(wx + halfW * 0.86, sillY - height * 0.58);
  ctx.lineTo(wx + halfW * 0.88 + dxShaft * 1.12, sillY + dyShaft);
  ctx.lineTo(wx - halfW * 0.92 + dxShaft * 0.62, sillY + dyShaft);
  ctx.lineTo(wx - halfW * 0.88, sillY);
  ctx.closePath();
  ctx.fill();

  // Sharp leaded-glass muntin shadow stripes cutting across the light shaft
  ctx.strokeStyle = 'rgba(12, 14, 18, 0.26)';
  ctx.lineWidth = 5;
  for (let m = -1; m <= 1; m++) {
    const mx = wx + m * halfW * 0.44;
    ctx.beginPath();
    ctx.moveTo(mx, sillY - height * (m === 0 ? 0.92 : 0.68));
    ctx.lineTo(mx + dxShaft * (0.85 + m * 0.08), sillY + dyShaft);
    ctx.stroke();
  }
  ctx.restore();

  // Recessed outer Gothic voussoir frame
  traceLancetArchPath(ctx, wx, sillY + 6, halfW + 18, height + 24);
  ctx.fillStyle = PAL.shadowDeep;
  ctx.fill();

  // Alternating pale/dark stone arch ribs (Expressionist angular contrast)
  ctx.save();
  traceLancetArchPath(ctx, wx, sillY + 6, halfW + 14, height + 20);
  ctx.strokeStyle = PAL.stoneLight;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // Window sky interior (cold silvery moonlight behind leaded tracery)
  ctx.save();
  traceLancetArchPath(ctx, wx, sillY, halfW, height);
  ctx.clip();

  const moonSky = ctx.createLinearGradient(wx, sillY - height, wx, sillY);
  moonSky.addColorStop(0, '#c8c6be');
  moonSky.addColorStop(0.55, '#9ea09e');
  moonSky.addColorStop(1, '#585c62');
  ctx.fillStyle = moonSky;
  ctx.fillRect(wx - halfW, sillY - height, halfW * 2, height);

  // Distant twisted Gothic spire & dead cypress silhouette visible outside odd windows
  if (index % 2 === 1) {
    ctx.fillStyle = '#20242b';
    ctx.beginPath();
    ctx.moveTo(wx - halfW, sillY);
    ctx.lineTo(wx - halfW * 0.35, sillY - height * 0.36);
    ctx.lineTo(wx - halfW * 0.12, sillY - height * 0.68);
    ctx.lineTo(wx + halfW * 0.04, sillY - height * 0.32);
    ctx.lineTo(wx + halfW * 0.4, sillY - height * 0.54);
    ctx.lineTo(wx + halfW * 0.62, sillY - height * 0.16);
    ctx.lineTo(wx + halfW, sillY);
    ctx.closePath();
    ctx.fill();
  }

  // Eerie silent bat silhouette gliding past window #2 during Bar 2 (local ~2.0..4.0)
  if (index === 2) {
    const flap = Math.sin(t * 19.5) * 9;
    const bxOff = Math.sin(t * 1.4) * halfW * 0.55;
    const byOff = sillY - height * 0.58 + Math.cos(t * 2.1) * 14;
    ctx.fillStyle = PAL.pitchBlack;
    ctx.beginPath();
    ctx.moveTo(wx + bxOff, byOff);
    ctx.quadraticCurveTo(wx + bxOff - 14, byOff - 12 + flap, wx + bxOff - 28, byOff - 3 + flap * 1.3);
    ctx.quadraticCurveTo(wx + bxOff - 16, byOff + 4 + flap * 0.4, wx + bxOff - 6, byOff + 5);
    ctx.lineTo(wx + bxOff, byOff + 9);
    ctx.lineTo(wx + bxOff + 6, byOff + 5);
    ctx.quadraticCurveTo(wx + bxOff + 16, byOff + 4 + flap * 0.4, wx + bxOff + 28, byOff - 3 + flap * 1.3);
    ctx.quadraticCurveTo(wx + bxOff + 14, byOff - 12 + flap, wx + bxOff, byOff);
    ctx.closePath();
    ctx.fill();
  }

  // Heavy Gothic trefoil & diamond leaded tracery mullions
  ctx.strokeStyle = PAL.pitchBlack;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(wx, sillY - height);
  ctx.lineTo(wx, sillY);
  ctx.moveTo(wx - halfW * 0.48, sillY - height * 0.65);
  ctx.lineTo(wx - halfW * 0.48, sillY);
  ctx.moveTo(wx + halfW * 0.48, sillY - height * 0.65);
  ctx.lineTo(wx + halfW * 0.48, sillY);
  ctx.stroke();

  ctx.lineWidth = 2.0;
  for (let y = sillY - 24; y > sillY - height + 10; y -= 28) {
    ctx.beginPath();
    ctx.moveTo(wx - halfW, y);
    ctx.lineTo(wx + halfW, y);
    ctx.stroke();
  }
  ctx.lineWidth = 1.4;
  for (let y = sillY; y > sillY - height - halfW; y -= 34) {
    ctx.beginPath();
    ctx.moveTo(wx - halfW, y);
    ctx.lineTo(wx + halfW, y - halfW * 1.4);
    ctx.moveTo(wx + halfW, y);
    ctx.lineTo(wx - halfW, y - halfW * 1.4);
    ctx.stroke();
  }

  // Glowing rose-lancet oculus ring inside arch apex
  ctx.strokeStyle = PAL.pitchBlack;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(wx, sillY - height * 0.72, halfW * 0.28, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Sharp sunlit stone sill ledge
  ctx.fillStyle = PAL.stoneEdge;
  ctx.fillRect(wx - halfW - 18, sillY, (halfW + 18) * 2, 10);
  ctx.fillStyle = PAL.shadowDeep;
  ctx.fillRect(wx - halfW - 16, sillY + 10, (halfW + 16) * 2, 16);

  // Subtle floating dust motes strictly inside light shaft
  ctx.fillStyle = 'rgba(242, 237, 224, 0.42)';
  for (let d = 0; d < 10; d++) {
    const rng = rngFrom(hashInts(1922, index, d));
    const u = (((rng.next() + t * rng.float(0.03, 0.08)) % 1) + 1) % 1;
    const v = rng.next();
    const mx = wx - halfW * 0.6 + u * (dxShaft + halfW * 1.2);
    const my = sillY - height * 0.5 + u * (dyShaft + height * 0.35) + Math.sin(t * 1.8 + d) * 14 + (v - 0.5) * 60;
    const mr = rng.float(0.9, 2.2);
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGothicArchwayDoor(ctx, archX, floorY, innerHalfW, innerH, isExit, flicker) {
  const outerHalfW = innerHalfW + 52;
  const outerH = innerH + 62;

  // Heavy recessed Gothic stone pilaster buttresses flanking the doorway
  ctx.fillStyle = PAL.shadowDeep;
  ctx.fillRect(archX - outerHalfW - 36, floorY - outerH - 220, 42, outerH + 240);
  ctx.fillRect(archX + outerHalfW - 6, floorY - outerH - 220, 42, outerH + 240);
  ctx.fillStyle = PAL.stoneEdge;
  ctx.fillRect(archX - outerHalfW - 36, floorY - outerH - 220, 4, outerH + 240);
  ctx.fillRect(archX + outerHalfW + 32, floorY - outerH - 220, 4, outerH + 240);

  // Outer stone surround wall arch
  traceLancetArchPath(ctx, archX, floorY + 2, outerHalfW, outerH);
  ctx.fillStyle = PAL.stoneDark;
  ctx.fill();
  ctx.strokeStyle = PAL.stoneEdge;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Alternating Expressionist voussoir wedges around the pointed arch
  ctx.save();
  traceLancetArchPath(ctx, archX, floorY + 2, innerHalfW + 26, innerH + 34);
  ctx.strokeStyle = PAL.stoneLight;
  ctx.lineWidth = 22;
  ctx.setLineDash([18, 12]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Deep doorway recess: exit arch is eerily backlit by cold moonlit courtyard fog
  // so the jet-black pelican shadow reads starkly all the way up to the 15->16 seam!
  traceLancetArchPath(ctx, archX, floorY + 2, innerHalfW, innerH);
  ctx.fillStyle = isExit ? '#707274' : '#101218';
  ctx.fill();

  if (isExit) {
    ctx.save();
    traceLancetArchPath(ctx, archX, floorY + 2, innerHalfW, innerH);
    ctx.clip();

    // Pale moonlit silver-ivory fog glow (zero green!) centered right behind the shadow
    const fogGrad = ctx.createRadialGradient(
      archX - innerHalfW * 0.08,
      floorY - innerH * 0.42,
      12,
      archX,
      floorY - innerH * 0.36,
      innerH * 0.92
    );
    fogGrad.addColorStop(0, `rgba(228, 224, 212, ${(0.92 * flicker).toFixed(3)})`);
    fogGrad.addColorStop(0.5, `rgba(182, 180, 172, ${(0.84 * flicker).toFixed(3)})`);
    fogGrad.addColorStop(0.84, `rgba(116, 118, 120, ${(0.76 * flicker).toFixed(3)})`);
    fogGrad.addColorStop(1, 'rgba(66, 69, 74, 0.88)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(archX - innerHalfW, floorY - innerH - 4, innerHalfW * 2, innerH + 8);

    // Subtle rising courtyard mist bands across the lower doorway behind the wheels
    const mistGrad = ctx.createLinearGradient(0, floorY - 96, 0, floorY + 2);
    mistGrad.addColorStop(0, 'rgba(220, 216, 206, 0)');
    mistGrad.addColorStop(0.58, `rgba(214, 210, 198, ${(0.34 * flicker).toFixed(3)})`);
    mistGrad.addColorStop(1, `rgba(168, 166, 158, ${(0.48 * flicker).toFixed(3)})`);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(archX - innerHalfW, floorY - 96, innerHalfW * 2, 100);

    // Heavy iron-studded oak door panel swung wide against the left jamb (keeps center open!)
    ctx.fillStyle = '#181a1f';
    ctx.beginPath();
    ctx.moveTo(archX - innerHalfW, floorY);
    ctx.lineTo(archX - innerHalfW + 18, floorY - 8);
    ctx.lineTo(archX - innerHalfW + 18, floorY - innerH * 0.72);
    ctx.lineTo(archX - innerHalfW, floorY - innerH * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.stoneLight;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Wrought-iron hinge straps & rivets
    ctx.strokeStyle = '#3b3e44';
    ctx.lineWidth = 3.0;
    for (const hy of [floorY - 48, floorY - 122]) {
      ctx.beginPath();
      ctx.moveTo(archX - innerHalfW, hy);
      ctx.lineTo(archX - innerHalfW + 16, hy - 2);
      ctx.stroke();
    }

    // Crisp dark arch-thickness vignette right around the inner stone rim
    ctx.strokeStyle = 'rgba(10, 12, 16, 0.55)';
    ctx.lineWidth = 10;
    traceLancetArchPath(ctx, archX, floorY + 2, innerHalfW + 2, innerH + 2);
    ctx.stroke();
    ctx.restore();
  }

  // Sharp keystone at apex of the pointed arch
  ctx.fillStyle = PAL.stoneEdge;
  ctx.beginPath();
  ctx.moveTo(archX - 16, floorY - outerH + 4);
  ctx.lineTo(archX + 16, floorY - outerH + 4);
  ctx.lineTo(archX + 10, floorY - innerH + 6);
  ctx.lineTo(archX - 10, floorY - innerH + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.pitchBlack;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sharp bright threshold rim marking exact stone doorway floor line
  ctx.fillStyle = PAL.silverHighlight;
  ctx.globalAlpha = 0.25 * flicker;
  ctx.fillRect(archX - outerHalfW, floorY - 2, outerHalfW * 2, 3);
  ctx.globalAlpha = 1;
}

function drawWallSconceTorch(ctx, x, y, t, flicker, idx) {
  // Wrought-iron bracket
  ctx.fillStyle = PAL.pitchBlack;
  ctx.fillRect(x - 4, y, 8, 38);
  ctx.fillRect(x - 10, y - 4, 20, 7);
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 4);
  ctx.lineTo(x + 12, y - 4);
  ctx.lineTo(x + 8, y - 18);
  ctx.lineTo(x - 8, y - 18);
  ctx.closePath();
  ctx.fill();

  // Subtle Expressionist radial chiaroscuro halo on stone wall (warm silver-ivory tint, zero green!)
  const sway = Math.sin(t * 14.5 + idx * 2.3) * 3.5;
  const r = 110 + flicker * 42;
  const g = ctx.createRadialGradient(x + sway * 0.4, y - 28, 4, x, y - 24, r);
  g.addColorStop(0, `rgba(244, 234, 206, ${(0.34 * flicker).toFixed(3)})`);
  g.addColorStop(0.42, `rgba(186, 174, 148, ${(0.12 * flicker).toFixed(3)})`);
  g.addColorStop(1, 'rgba(24, 26, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - 24, r, 0, Math.PI * 2);
  ctx.fill();

  // Flickering tongue flame
  ctx.fillStyle = '#eee6cf';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 17);
  ctx.quadraticCurveTo(x - 4 + sway * 0.5, y - 34, x + sway, y - 46 - flicker * 8);
  ctx.quadraticCurveTo(x + 6 + sway * 0.5, y - 32, x + 6, y - 17);
  ctx.closePath();
  ctx.fill();
}

function drawStaircaseAndBalustrade(ctx, bxMin, bxMax) {
  // 1. Background stone balustrade shadow projected onto the stair wall behind the rider
  ctx.save();
  ctx.fillStyle = 'rgba(6, 7, 10, 0.48)';
  const postStep = 64;
  const p0 = Math.floor(bxMin / postStep) * postStep;
  // Diagonal shadow handrail sweeping sharply across wall
  ctx.beginPath();
  let first = true;
  for (let x = bxMin - 80; x <= bxMax + 80; x += 24) {
    const sy = getStairHeight(x) - 108;
    if (first) { ctx.moveTo(x, sy); first = false; }
    else ctx.lineTo(x, sy);
  }
  for (let x = bxMax + 80; x >= bxMin - 80; x -= 24) {
    const sy = getStairHeight(x) - 96;
    ctx.lineTo(x, sy);
  }
  ctx.closePath();
  ctx.fill();

  for (let x = p0; x <= bxMax + postStep; x += postStep) {
    const yBase = getStairHeight(x);
    // Pointed Expressionist shadow baluster fin
    ctx.fillRect(x - 4, yBase - 104, 8, 106);
    ctx.beginPath();
    ctx.moveTo(x - 10, yBase - 58);
    ctx.lineTo(x, yBase - 78);
    ctx.lineTo(x + 10, yBase - 58);
    ctx.lineTo(x, yBase - 38);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Massive solid dark stone wall/skirt below the floor & stair nosing line
  ctx.beginPath();
  ctx.moveTo(bxMin - 120, 620);
  ctx.lineTo(bxMin - 120, getStairHeight(bxMin - 120));
  for (let x = bxMin - 100; x <= bxMax + 120; x += 18) {
    ctx.lineTo(x, getStairHeight(x));
  }
  ctx.lineTo(bxMax + 120, 620);
  ctx.closePath();
  const skirtGrad = ctx.createLinearGradient(0, TOP_LANDING_BY, 0, 260);
  skirtGrad.addColorStop(0, PAL.stoneDark);
  skirtGrad.addColorStop(0.45, PAL.shadowWall);
  skirtGrad.addColorStop(1, PAL.pitchBlack);
  ctx.fillStyle = skirtGrad;
  ctx.fill();

  // 3. Crisp individual stone treads & risers along the stair section (sitting strictly <= nosing line!)
  const startStepX = Math.floor((BX_STAIR_START - FILLET_W * 0.5) / STEP_W) * STEP_W;
  const endStepX = Math.ceil((BX_STAIR_END + FILLET_W * 0.5) / STEP_W) * STEP_W;
  for (let sx = startStepX; sx <= endStepX; sx += STEP_W) {
    if (sx < bxMin - STEP_W || sx > bxMax + STEP_W) continue;
    const xL = sx;
    const xR = sx + STEP_W;
    const yL = getStairHeight(xL);
    const yR = getStairHeight(xR);
    // Keep tread top strictly <= slope line (yL > yR as stairs climb right!)
    const rise = yL - yR;
    if (rise > 1.0) {
      // Recessed vertical riser & horizontal tread face cleanly below the nosing ramp
      ctx.fillStyle = '#090b0f';
      ctx.beginPath();
      ctx.moveTo(xL, yL);
      ctx.lineTo(xR, yL);
      ctx.lineTo(xR, yR);
      ctx.closePath();
      ctx.fill();

      // Secondary lower masonry riser block directly beneath each step tread
      ctx.fillStyle = '#14171d';
      ctx.beginPath();
      ctx.moveTo(xL, yL);
      ctx.lineTo(xR, yL);
      ctx.lineTo(xR, yL + 16);
      ctx.lineTo(xL, yL + 16);
      ctx.closePath();
      ctx.fill();

      // Highlighted vertical stone corner catching moonlight on the riser edge
      ctx.strokeStyle = 'rgba(208, 204, 192, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xR - 1, yR + 2);
      ctx.lineTo(xR - 1, yL);
      ctx.stroke();

      // Thick stone nosing lip overhang along the exact wheel slope line
      ctx.fillStyle = PAL.stoneEdge;
      ctx.beginPath();
      ctx.moveTo(xL - 2, yL);
      ctx.lineTo(xR + 1, yR);
      ctx.lineTo(xR + 1, yR + 5.2);
      ctx.lineTo(xL - 2, yL + 5.2);
      ctx.closePath();
      ctx.fill();

      // Crisp pale nosing rim highlight catching the lancet moonlight
      ctx.strokeStyle = PAL.shaftBright;
      ctx.globalAlpha = 0.56;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xL - 2, yL + 0.5);
      ctx.lineTo(xR + 1, yR + 0.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // 4. Flat flagstone slabs on BOTH entry landing and upper exit landing
  const drawFlagstones = (xFrom, xTo, yLevel) => {
    const slabW = 74;
    const s0 = Math.floor(Math.max(xFrom, bxMin - slabW) / slabW) * slabW;
    const s1 = Math.min(xTo, bxMax + slabW);
    for (let x = s0; x < s1; x += slabW) {
      const rng = rngFrom(hashInts(1515, Math.round(x)));
      const shade = rng.float(0, 1);
      ctx.fillStyle = shade > 0.5 ? '#2f3239' : '#24272d';
      ctx.fillRect(x + 1, yLevel, slabW - 2, 24);
      ctx.fillStyle = shade > 0.4 ? 'rgba(218, 214, 202, 0.24)' : 'rgba(182, 182, 178, 0.13)';
      ctx.fillRect(x + 1, yLevel, slabW - 2, 3.2);
      ctx.fillStyle = PAL.pitchBlack;
      ctx.fillRect(x, yLevel, 1.8, 26);
    }
  };
  drawFlagstones(-2400, BX_STAIR_START + 24, 0);
  drawFlagstones(BX_STAIR_END - 24, 3400, TOP_LANDING_BY);

  // 5. Continuous razor-sharp moonlit contact bevel along the EXACT wheel slope line
  ctx.strokeStyle = 'rgba(232, 226, 211, 0.42)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(bxMin - 120, getStairHeight(bxMin - 120));
  for (let x = bxMin - 100; x <= bxMax + 120; x += 14) {
    ctx.lineTo(x, getStairHeight(x));
  }
  ctx.stroke();

  // Dark foreground stone course band directly underneath contact line for strong contrast
  ctx.strokeStyle = PAL.pitchBlack;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(bxMin - 120, getStairHeight(bxMin - 120) + 28);
  for (let x = bxMin - 100; x <= bxMax + 120; x += 18) {
    ctx.lineTo(x, getStairHeight(x) + 28);
  }
  ctx.stroke();
}

// ---------- Shadow-Only Elongated Nosferatu Pelican + Bicycle ----------

function drawShadowPelicanBike(ctx, pose, env, flicker) {
  const local = env.local;
  const b = pose.bike;
  const p = pose.pelican;
  const s = pose.bodyScale ?? 1;
  const r = pose.wheelR ?? WHEEL_R;

  // Bar 2 deadpan horror lantern swell: shadow stretches taller & leans eerily,
  // smoothly returning to neutral (skew=0, stretch=1) at BOTH crossing boundaries (0 and 6)!
  const gagWindow = smoothstep(1.3, 2.1, local) * (1 - smoothstep(4.2, 5.2, local));
  const swell = gagWindow * (0.5 + 0.5 * Math.sin((local - 1.9) * Math.PI * 0.9));
  const exitAlign = 1 - smoothstep(5.1, 5.85, local);
  const entryAlign = smoothstep(0.15, 0.85, local);
  const exprStrength = entryAlign * exitAlign;

  // Subtle Expressionist shadow distortion strictly in the slope-aligned contact plane
  // so BOTH shadow wheels stay 0.000px glued to the stone floor/stair line!
  const midX = (pose.rearContact.x + pose.frontContact.x) * 0.5;
  const midY = (pose.rearContact.y + pose.frontContact.y) * 0.5;
  const stretchY = 1.0 + exprStrength * (0.14 + swell * 0.14);
  const skewX = exprStrength * (-0.11 - swell * 0.13);
  const beakExtra = exprStrength * (12 + swell * 22);

  // Build shadow geometry in world space, rendered twice: soft penumbra + razor-sharp jet-black core!
  const paintSilhouette = (isPenumbra) => {
    const col = isPenumbra
      ? `rgba(10, 12, 16, ${(0.28 * flicker).toFixed(3)})`
      : 'rgba(6, 7, 10, 0.93)';

    ctx.save();
    ctx.fillStyle = col;
    ctx.strokeStyle = col;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Transform anchored at slope midpoint so y' === 0 (ground contact) never drifts!
    ctx.translate(midX + (isPenumbra ? -7 : 0), midY + (isPenumbra ? -4 : 0));
    ctx.rotate(pose.slopeAngle);
    ctx.transform(1, 0, skewX, stretchY, 0, 0);
    ctx.rotate(-pose.slopeAngle);
    ctx.translate(-midX, -midY);

    const wGrow = isPenumbra ? 5.5 : 0;

    // 1. Hollow spoked shadow wheels (stone texture & light shafts shine right through spokes!)
    for (const hub of [b.rearHub, b.frontHub]) {
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, r - 3.5, 0, Math.PI * 2);
      ctx.lineWidth = 8.2 * s + wGrow;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hub.x, hub.y, r - 10, 0, Math.PI * 2);
      ctx.lineWidth = 2.0 * s + wGrow * 0.4;
      ctx.stroke();

      // Rotating thin shadow spokes
      ctx.lineWidth = 1.45 * s + (isPenumbra ? 0.9 : 0);
      for (let i = 0; i < 16; i++) {
        const ang = pose.wheelAngle + (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(hub.x + Math.cos(ang) * (r - 4), hub.y + Math.sin(ang) * (r - 4));
        ctx.stroke();
      }
      // Hub shadow disc
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, 6.2 * s + wGrow * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Diamond bicycle frame, chain, crank, handlebars & saddle
    const line = (a, c, lw) => {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineWidth = lw * s + wGrow;
      ctx.stroke();
    };
    line(b.rearHub, b.bb, 4.8);
    line(b.rearHub, b.seatCluster, 4.2);
    line(b.bb, b.seatCluster, 5.8);
    line(b.seatCluster, b.headTop, 5.0);
    line(b.bb, b.headBottom, 6.0);
    line(b.headTop, b.headBottom, 6.4);
    line(b.headBottom, b.frontHub, 5.0);
    line(b.seatCluster, b.seatPostTop, 4.2);
    line(b.headTop, b.stemTop, 4.4);
    line(b.stemTop, b.handlebarGrip, 4.8);
    line(b.handlebarGrip, b.handlebarTip, 5.4);
    line(b.bb, b.pedalLeft, 4.6);
    line(b.bb, b.pedalRight, 4.6);

    // Chainring shadow disc & taut chains
    ctx.beginPath();
    ctx.arc(b.bb.x, b.bb.y, 13.5 * s + wGrow * 0.4, 0, Math.PI * 2);
    ctx.fill();
    line({ x: b.rearHub.x, y: b.rearHub.y - 6 }, { x: b.bb.x, y: b.bb.y - 12 }, 2.2);
    line({ x: b.rearHub.x, y: b.rearHub.y + 6 }, { x: b.bb.x, y: b.bb.y + 12 }, 2.2);

    // Sharp vintage saddle silhouette
    ctx.beginPath();
    ctx.moveTo(b.saddleRear.x - 3, b.saddleRear.y);
    ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 6, b.saddleFront.x + 2, b.saddleFront.y);
    ctx.lineTo(b.saddleMid.x, b.saddleMid.y + 8);
    ctx.closePath();
    ctx.fill();

    // 3. Spindly reverse-joint avian shadow legs pedaling
    for (const leg of [p.legLeft, p.legRight]) {
      line(leg.hip, leg.ankle, 8.6);
      line(leg.ankle, leg.foot, 6.8);
      // Creepy splayed Nosferatu webbed shadow toes gripping pedals
      ctx.beginPath();
      ctx.moveTo(leg.foot.x - 12 * s, leg.foot.y + 1);
      ctx.lineTo(leg.foot.x + 15 * s, leg.foot.y + 1);
      ctx.lineTo(leg.foot.x + 9 * s, leg.foot.y - 6 * s);
      ctx.lineTo(leg.foot.x - 6 * s, leg.foot.y - 5 * s);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Jagged Gothic cape-like tail feathers
    for (let i = 0; i < p.tailFeathers.length; i++) {
      const tip = p.tailFeathers[i];
      ctx.beginPath();
      ctx.moveTo(p.tailBase.x + 10, p.tailBase.y - 4 + i * 3);
      ctx.lineTo(tip.x - exprStrength * (6 + i * 3), tip.y - exprStrength * (5 - i * 2));
      ctx.lineTo(p.tailBase.x + 8, p.tailBase.y + 8 + i * 3.5);
      ctx.closePath();
      ctx.fill();
    }

    // 5. Eerie pure-black Nosferatu pelican torso + arched S-neck + pointed skull + razor beak!
    const beakTipX = p.beakTip.x + beakExtra;
    const beakTipY = p.beakTip.y + beakExtra * 0.14;
    const beakNailX = p.beakNail.x + beakExtra + 2;
    const beakNailY = p.beakNail.y + beakExtra * 0.28 + 3;

    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
    ctx.bezierCurveTo(p.back.x - 12, p.back.y - 6, p.shoulder.x - 10, p.shoulder.y - 10, p.neckBase.x - 9, p.neckBase.y - 7);
    ctx.bezierCurveTo(p.neckMid.x - 24, p.neckMid.y + 10, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 1);
    // Spiky tufted Expressionist crown silhouette (evokes Gothic silhouette dread!)
    ctx.lineTo(p.crestTips[0].x - exprStrength * 10, p.crestTips[0].y - exprStrength * 9);
    ctx.lineTo(p.crestTips[1].x - exprStrength * 14, p.crestTips[1].y - exprStrength * 4);
    ctx.lineTo(p.crown.x + 2, p.crown.y + 2);
    ctx.quadraticCurveTo(p.head.x + 6, p.head.y - 15, p.beakBaseTop.x, p.beakBaseTop.y);
    // Long menacingly sharpened upper mandible & hook
    ctx.quadraticCurveTo(p.beakMidTop.x + beakExtra * 0.45, p.beakMidTop.y - exprStrength * 3, beakTipX, beakTipY);
    ctx.quadraticCurveTo(beakNailX, beakNailY, beakTipX - 8, beakTipY + 4);
    // Deep angular gular pouch silhouette
    ctx.quadraticCurveTo(p.pouchFront.x + beakExtra * 0.4, p.pouchFront.y + 2, p.pouchMid.x + beakExtra * 0.2, p.pouchMid.y + 10 + swell * 8);
    ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 8, p.beakBaseBottom.x, p.beakBaseBottom.y);
    ctx.bezierCurveTo(p.neckMid.x + 14, p.neckMid.y + 2, p.breast.x + 18, p.breast.y - 14, p.breast.x + 10, p.breast.y + 10);
    ctx.bezierCurveTo(p.belly.x + 20, p.belly.y + 24, p.pelvis.x - 10, p.belly.y + 18, p.tailBase.x + 4, p.tailBase.y + 14);
    ctx.closePath();
    ctx.fill();

    // 6. Skeletal outstretched wing-arms & spindly talons clamping handlebars
    for (const wing of [p.wingLeft, p.wingRight]) {
      ctx.beginPath();
      ctx.moveTo(wing.shoulder.x - 10, wing.shoulder.y - 4);
      ctx.quadraticCurveTo(wing.elbow.x + 6, wing.elbow.y - 12, wing.hand.x + 2, wing.hand.y);
      ctx.lineTo(wing.hand.x - 4, wing.hand.y + 4);
      ctx.quadraticCurveTo(wing.elbow.x - 10, wing.elbow.y + 14, wing.shoulder.x - 24, wing.shoulder.y + 22);
      ctx.closePath();
      ctx.fill();

      // Long eerie Nosferatu shadow talon-feathers curling around the handlebar grip!
      ctx.lineWidth = 1.8 + (isPenumbra ? 1.5 : 0);
      for (let f = -1; f <= 1; f++) {
        ctx.beginPath();
        ctx.moveTo(wing.hand.x, wing.hand.y);
        ctx.quadraticCurveTo(
          wing.hand.x + 9 + exprStrength * 5,
          wing.hand.y + f * 5 - 3,
          wing.hand.x + 4 + exprStrength * 8,
          wing.hand.y + f * 7 + 8
        );
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  // Soft outer penumbra first (cast-wall realism), then razor-sharp core silhouette
  paintSilhouette(true);
  paintSilhouette(false);
}

// ---------- Silent-Film Ornate 1922 Intertitle Card ----------

function drawIntertitleCard(ctx, env) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const x = LOGIC_MIN_X + 44;
  const y = 36;
  const w = 368;
  const h = 112;

  // Deep obsidian nitrate placard with slight warm vignette sheen
  ctx.fillStyle = 'rgba(8, 9, 12, 0.90)';
  safeRoundRect(ctx, x, y, w, h, 3);
  ctx.fill();

  // Ornate Weimar Deco double-rule frame in aged ivory
  ctx.strokeStyle = '#d8d2c2';
  ctx.lineWidth = 2.0;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.strokeStyle = 'rgba(216, 210, 194, 0.56)';
  ctx.lineWidth = 1.0;
  ctx.strokeRect(x + 11, y + 11, w - 22, h - 22);

  // Corner Art Deco diamond flourishes
  ctx.fillStyle = '#e5dfcf';
  for (const [cx, cy] of [
    [x + 11, y + 11],
    [x + w - 11, y + 11],
    [x + 11, y + h - 11],
    [x + w - 11, y + h - 11],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const midX = x + w * 0.5;

  // Crisp serif intertitle lettering
  ctx.font = '600 14px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#b4afa2';
  ctx.fillText('15 · ANNO DOMINI 1922', midX, y + 20);

  ctx.font = '700 28px "SimSun", "FangSong", Georgia, serif';
  ctx.fillStyle = '#f0eadb';
  ctx.fillText('《诺斯费拉图》', midX, y + 41);

  ctx.font = 'italic 500 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#d2ccbe';
  ctx.fillText('Nosferatu · Eine Symphonie des Grauens', midX, y + 77);

  ctx.restore();
}

// ---------- Silent-Film Emulsion Grain, Scratches, Flicker & Circular Iris ----------

function drawFilmOverlays(ctx, env, flicker) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const vx = LOGIC_MIN_X;
  const vw = LOGIC_MAX_X - LOGIC_MIN_X;

  // 1. Subtle classic tinted silent-film nitrate print cast (cool cyan-slate shadows, warm amber highlights)
  ctx.fillStyle = 'rgba(18, 24, 34, 0.14)';
  ctx.fillRect(vx, 0, vw, LOGIC_H);

  // 2. Projector gate flicker pulse
  if (flicker < 0.99) {
    ctx.fillStyle = `rgba(6, 7, 10, ${((1 - flicker) * 0.42).toFixed(3)})`;
    ctx.fillRect(vx, 0, vw, LOGIC_H);
  }

  // 3. Deterministic film grain texture tiled cleanly (8-frame LRU loop -> zero thrash)
  const frameBucket = Math.floor(env.t * 16) % 8;
  const grainTex = createFilmGrainTexture(320, 180, {
    seed: 1922 + frameBucket * 13,
    alpha: 42,
    dust: 16,
    scratches: 2,
  });
  tileTexture(ctx, grainTex, vx, 0, vw, LOGIC_H, 0.52, frameBucket * 37, frameBucket * 23);

  // 4. Deterministic moving vertical emulsion scratches
  const scratchCount = 4;
  for (let i = 0; i < scratchCount; i++) {
    const rng = rngFrom(hashInts(192202, i, Math.floor(env.t * 6) % 24));
    if (rng.chance(0.45)) continue;
    const sx = vx + rng.float(80, vw - 80) + Math.sin(env.t * 3.1 + i * 2.4) * 18;
    const bright = rng.chance(0.5);
    ctx.strokeStyle = bright ? 'rgba(240, 234, 218, 0.24)' : 'rgba(8, 9, 12, 0.34)';
    ctx.lineWidth = rng.float(0.8, 1.8);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + rng.range(-3, 3), LOGIC_H);
    ctx.stroke();
  }

  // 5. Occasional faint nitrate dust flecks
  for (let i = 0; i < 6; i++) {
    const rng = rngFrom(hashInts(192209, i, Math.floor(env.t * 12) % 36));
    const dx = vx + rng.float(40, vw - 40);
    const dy = rng.float(40, LOGIC_H - 40);
    ctx.fillStyle = rng.chance(0.65) ? 'rgba(8, 9, 12, 0.42)' : 'rgba(244, 238, 224, 0.36)';
    ctx.beginPath();
    ctx.arc(dx, dy, rng.float(1.0, 2.6), 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Heavy circular silent-film iris vignette (keeps center crisp and moody)
  const vg = ctx.createRadialGradient(CENTER_X, 540, 320, CENTER_X, 520, 1080);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(0.62, 'rgba(6, 7, 10, 0.24)');
  vg.addColorStop(1, 'rgba(4, 5, 8, 0.78)');
  ctx.fillStyle = vg;
  ctx.fillRect(vx, 0, vw, LOGIC_H);

  ctx.restore();
}

// ---------- Scene Module Export ----------

export default {
  id: 'nosferatu',
  index: 15,
  zh: '《诺斯费拉图》',
  en: 'Nosferatu',
  era: '1922',

  getPoseOpts(t, local) {
    const cam = getCameraState(local);
    return {
      groundY: GROUND_Y,
      rearWheelGroundY: cam.rearWheelGroundY,
      frontWheelGroundY: cam.frontWheelGroundY,
      // Subtle deadpan backward glance during mid-climb, zero at crossing boundaries
      headTurn:
        smoothstep(2.0, 2.5, local) * (1 - smoothstep(3.2, 3.8, local)) * -0.45 || 0,
      pouchJiggleMul: 0.7,
      tailSwayMul: 1.15,
    };
  },

  render(ctx, env) {
    const { t, local } = env;
    const cam = getCameraState(local);
    const z = cam.zoom;
    const qx = CENTER_X - env.scrollDx; // exact world X of screen CENTER_X (500)

    // Deterministic silent-film projector gate flicker (~18 fps organic sway)
    const flicker =
      0.93 +
      0.045 * Math.sin(t * 23.4) +
      0.025 * Math.cos(t * 41.7 + 1.3);

    // 1. Deep full-bleed stone backdrop (prevents ANY blank edges during zoom or overhang!)
    ctx.fillStyle = PAL.shadowDeep;
    ctx.fillRect(qx - 1800, -100, 3600, LOGIC_H + 200);

    // 2. Slow distant Gothic cathedral nave parallax layer (0.4x scroll speed)
    drawParallaxLayer(ctx, env, 0.4, (pCtx, b) => {
      const skyGrad = pCtx.createLinearGradient(0, 0, 0, LOGIC_H);
      skyGrad.addColorStop(0, '#090b0f');
      skyGrad.addColorStop(0.5, '#171a20');
      skyGrad.addColorStop(1, '#08090c');
      pCtx.fillStyle = skyGrad;
      pCtx.fillRect(b.minX, 0, b.width, LOGIC_H);

      // Subtle towering ribbed vaulting arches in far background
      pCtx.strokeStyle = 'rgba(130, 130, 126, 0.14)';
      pCtx.lineWidth = 4;
      const archSpan = 340;
      const a0 = Math.floor(b.minX / archSpan) * archSpan;
      for (let ax = a0; ax <= b.maxX + archSpan; ax += archSpan) {
        traceLancetArchPath(pCtx, ax, 860, 150, 740);
        pCtx.stroke();
      }
    });

    // 3. Zoomed & Stair-Tracked Gothic Castle World Layer
    // Transform maps (cam.camX, cam.camY) -> (qx, GROUND_Y) with exact uniform scale `z`.
    // Because scale is uniform, stair slope dy/dx is invariant and wheels stay 0.0px grounded!
    const visHalfBx = 1480 / z;
    const bxMin = cam.camX - visHalfBx;
    const bxMax = cam.camX + visHalfBx;
    const byMin = cam.camY - 980 / z;
    const byMax = cam.camY + 340 / z;

    ctx.save();
    ctx.translate(qx, GROUND_Y);
    ctx.scale(z, z);
    ctx.translate(-cam.camX, -cam.camY);

    // Background stone wall filling full bounded castle envelope
    ctx.fillStyle = PAL.shadowWall;
    ctx.fillRect(Math.min(bxMin, -2400), byMin - 120, Math.max(bxMax - bxMin, 5800), byMax - byMin + 340);

    // Weathered Gothic ashlar stone courses across visible region
    drawAshlarWallCourses(ctx, bxMin, bxMax, byMin, byMax, 1922);

    // Tall vertical Expressionist masonry pilasters framing bays
    const bayW = 310;
    const bStart = Math.floor(bxMin / bayW) * bayW;
    for (let px = bStart; px <= bxMax + bayW; px += bayW) {
      const pyFloor = getStairHeight(px);
      ctx.fillStyle = PAL.shadowDeep;
      ctx.fillRect(px - 18, pyFloor - 820, 36, 860);
      ctx.fillStyle = 'rgba(202, 198, 188, 0.14)';
      ctx.fillRect(px - 18, pyFloor - 820, 5, 860);
    }

    // Subtle Expressionist jagged wall shadow ceiling vaults above
    ctx.fillStyle = PAL.pitchBlack;
    ctx.globalAlpha = 0.56;
    ctx.beginPath();
    ctx.moveTo(bxMin - 120, byMin - 120);
    for (let x = bxMin - 120; x <= bxMax + 120; x += 155) {
      const yCeil = getStairHeight(x) - 520 + ((Math.round(x / 155) & 1) ? 55 : -20);
      ctx.lineTo(x, yCeil);
    }
    ctx.lineTo(bxMax + 120, byMin - 120);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Towering pointed lancet arch windows casting chiaroscuro shafts across the wall
    const windows = [
      { x: BX_STAIR_START - 120, hw: 46, h: 310, idx: 0 },
      { x: BX_STAIR_START + STAIR_RUN * 0.28, hw: 48, h: 330, idx: 1 },
      { x: BX_STAIR_START + STAIR_RUN * 0.62, hw: 52, h: 345, idx: 2 },
      { x: BX_STAIR_END + 135, hw: 46, h: 300, idx: 3 },
    ];
    for (const w of windows) {
      if (w.x < bxMin - 360 || w.x > bxMax + 360) continue;
      drawLancetWindowAndShaft(ctx, w.x, getStairHeight(w.x), w.hw, w.h, t, flicker, w.idx);
    }

    // Entry Gothic arch doorway anchored cleanly at 14->15 seam (BX_ENTRY_ARCH)
    drawGothicArchwayDoor(ctx, BX_ENTRY_ARCH, 0, 128, 305, false, flicker);

    // Towering Exit Gothic archway doorway anchored cleanly at 15->16 seam (BX_EXIT_ARCH)!
    // Scaled by Z_END = 1.50 -> ~345px tall opening framing the ~285px shadow cleanly!
    drawGothicArchwayDoor(ctx, BX_EXIT_ARCH, TOP_LANDING_BY, 112, 232, true, flicker);

    // Secondary flickering iron wall sconces for Expressionist depth
    drawWallSconceTorch(ctx, BX_STAIR_START + STAIR_RUN * 0.12, getStairHeight(BX_STAIR_START + STAIR_RUN * 0.12) - 210, t, flicker, 0);
    drawWallSconceTorch(ctx, BX_STAIR_START + STAIR_RUN * 0.45, getStairHeight(BX_STAIR_START + STAIR_RUN * 0.45) - 220, t, flicker, 1);
    drawWallSconceTorch(ctx, BX_STAIR_START + STAIR_RUN * 0.82, getStairHeight(BX_STAIR_START + STAIR_RUN * 0.82) - 205, t, flicker, 2);

    // Climbing diagonal stone staircase, risers, moonlit nosing bevel & balustrade shadows
    drawStaircaseAndBalustrade(ctx, bxMin, bxMax);

    ctx.restore();

    // 4. Diagonal low-angle chiaroscuro shadow sweep across the floor directly behind the shadow rider
    //    (purely B&W silver-nitrate atmosphere, keeps wheel contact razor-sharp)
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 226, 211, 0.24)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(env.pose.rearContact.x - 45, env.pose.rearContact.y + (env.pose.rearContact.y - env.pose.frontContact.y) * (45 / WHEEL_BASE));
    ctx.lineTo(env.pose.frontContact.x + 45, env.pose.frontContact.y - (env.pose.rearContact.y - env.pose.frontContact.y) * (45 / WHEEL_BASE));
    ctx.stroke();
    ctx.restore();

    // 5. SHADOW-ONLY NOSFERATU PELICAN & BICYCLE cast onto the staircase wall!
    drawShadowPelicanBike(ctx, env.pose, env, flicker);

    // 6. Silent-film grain, scratches, flicker & circular iris vignette (screen-pinned)
    drawFilmOverlays(ctx, env, flicker);

    // 7. Ornate 1922 silent-film intertitle card (screen-pinned, top-left safe zone)
    drawIntertitleCard(ctx, env);
  },
};
