// Scene 16: 示波器矢量图 / Oscilloscope Vector / 1950s
// Full-pinned analog lab CRT oscilloscope chassis (fictional PEL-511 VECTOR SCOPE).
//
// Core geometry & transition guarantees:
// - Cancels stage translation immediately: ctx.translate(-env.scrollDx, 0)
// - Renders strictly from env.rawPose centered at screen (500, 842)
// - Dark brushed-metal chassis bleeds seamlessly across [-440, 1440] (wider than
//   1920x1080 logical viewport [-388.89, 1388.89] even under crossing punch zoom).
// - Monochrome P31 green phosphor (#39FF14 + #0c3b0e, #1a8c12, #d8ffd2 cores),
//   additive bloom, 3 decaying phosphor afterimage echo traces, dwell dots,
//   curved glass reflection arcs, and vibrating scanline baseline at GROUND_Y = 842
//   with scrolling ticks/phase markers so bike wheels still read as racing forward.
// - Bar 2 gag (local ~2.0..3.6s, synced to audio/engine.js FM pitch warp):
//   a silhouette hand slides in from the right bezel, twists the X-Y PHASE / FREQ
//   bakelite knob, morphing actual pelican+bike beam vertices into a swirling
//   high-speed Lissajous figure, then snaps back cleanly to 0 before local = 3.8!

import {
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  LOGIC_H,
  CENTER_X,
  GROUND_Y,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import { clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutBack } from '../kit/seeded.js';
import { safeRoundRect } from '../kit/draw.js';

// ---------- Pinned Instrument Layout Constants (Screen-Logical Space) ----------

const CHASSIS_MIN_X = -440;
const CHASSIS_MAX_X = 1440;
const CHASSIS_W = CHASSIS_MAX_X - CHASSIS_MIN_X; // 1880 (full bleed incl. zoom!)

// Giant classic round CRT glass tube framing pelican (370..630, 577..842) cleanly
const CRT_CX = CENTER_X;   // 500
const CRT_CY = 565;        // top edge 170, bottom edge 960
const CRT_R = 395;         // wide chord at y=842: 562px (ample room around wheels!)
const BEAM_CENTER_Y = 706; // Lissajous orbit center (right over pelican mid-body!)

// Hero bakelite knob position (kept close to CRT bezel so it remains 100% visible
// before the 16->17 divider crosses x=1196 around local=3.65!)
const HERO_KNOB_X = 1068;
const HERO_KNOB_Y = 562;
const HERO_KNOB_R = 58;

// ---------- P31 Phosphor Color Palette ----------

const PHOS = {
  tubeDeep: '#010502',
  tubeMid: '#030d05',
  tubeCenter: '#061c09',
  gridDark: '#0c3b0e',
  gridMid: '#135715',
  greenDim: '#1a8c12',
  greenBright: '#39ff14',
  coreHot: '#d8ffd2',
};

// ---------- Bar 2 Hand / Knob / Lissajous Timing (Synced to audio/engine.js) ----------

/**
 * Pure deterministic Lissajous morph weight in [0, 1].
 * - 0.0 for local <= 1.98
 * - Smoothly climbs 0 -> 1 during 2.00..2.28 (audio FM warp begins at 2.0s)
 * - Peaks across 2.28..3.45
 * - Snaps cleanly back to 0 during 3.45..3.72 (guaranteed 0 well before 4.0!)
 */
export function getLissajousMorph(local) {
  if (!Number.isFinite(local) || local <= 1.98 || local >= 3.72) return 0;
  if (local < 2.28) {
    return easeOutCubic((local - 1.98) / 0.30);
  }
  if (local <= 3.44) {
    return 1.0;
  }
  return 1.0 - easeInOutCubic((local - 3.44) / 0.28);
}

/**
 * Hand intrusion slide-in/out factor (0 = off-screen right, 1 = gripping knob).
 */
export function getHandPresence(local) {
  if (!Number.isFinite(local) || local <= 1.66 || local >= 4.08) return 0;
  if (local < 2.0) return easeOutCubic((local - 1.66) / 0.34);
  if (local <= 3.66) return 1.0;
  return 1.0 - easeInOutCubic((local - 3.66) / 0.42);
}

/**
 * Hero knob twist angle (radians) synced tightly to morph & audio FM warp wobble.
 */
function getHeroKnobAngle(local) {
  const morph = getLissajousMorph(local);
  if (morph <= 0.0001) return -0.55; // crisp default resting detent
  const wobble =
    local >= 2.25 && local <= 3.45
      ? Math.sin((local - 2.25) * 14.5) * 0.48 + Math.cos((local - 2.25) * 23.0) * 0.16
      : 0;
  const snapBack =
    local > 3.44 && local < 3.75
      ? (easeOutBack((local - 3.44) / 0.28, 1.35) - 1) * 0.18
      : 0;
  return -0.55 + morph * 2.45 + wobble + snapBack;
}

// ---------- Continuous Single-Beam Vector Sampling (Pelican + Bicycle) ----------

function sampleLine(out, a, b, steps) {
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    out.push({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });
  }
}

function sampleCircle(out, cx, cy, r, startAng, endAng, steps) {
  for (let i = 0; i <= steps; i++) {
    const a = lerp(startAng, endAng, i / steps);
    out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
}

function sampleQuad(out, p0, p1, p2, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const m = 1 - t;
    out.push({
      x: m * m * p0.x + 2 * m * t * p1.x + t * t * p2.x,
      y: m * m * p0.y + 2 * m * t * p1.y + t * t * p2.y,
    });
  }
}

function sampleCubic(out, p0, p1, p2, p3, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const m = 1 - t;
    out.push({
      x: m * m * m * p0.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * p3.x,
      y: m * m * m * p0.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * p3.y,
    });
  }
}

/**
 * Convert a pose into an array of continuous beam strokes (polylines) so
 * there are NO flat filled cartoon shapes and EVERY point can smoothly morph
 * into a swirling Lissajous attractor.
 */
function buildPelicanVectorStrokes(pose) {
  const b = pose.bike;
  const p = pose.pelican;
  const r = pose.wheelR ?? WHEEL_R;
  const wA = pose.wheelAngle ?? 0;
  const strokes = [];

  // 1. Rear & front wheels (outer tire, inner rim, rotating spokes)
  for (const hub of [b.rearHub, b.frontHub]) {
    const tire = [];
    sampleCircle(tire, hub.x, hub.y, r - 2.5, 0, Math.PI * 2, 36);
    strokes.push(tire);

    const rim = [];
    sampleCircle(rim, hub.x, hub.y, r - 9, 0, Math.PI * 2, 28);
    strokes.push(rim);

    // 8 crisp vector spokes (continuous star retrace across hub)
    for (let i = 0; i < 4; i++) {
      const a = wA + (i / 4) * Math.PI;
      const spoke = [];
      sampleLine(
        spoke,
        { x: hub.x - Math.cos(a) * (r - 9), y: hub.y - Math.sin(a) * (r - 9) },
        { x: hub.x + Math.cos(a) * (r - 9), y: hub.y + Math.sin(a) * (r - 9) },
        6
      );
      strokes.push(spoke);
    }
  }

  // 2. Diamond bicycle frame & drivetrain
  const frameSegs = [
    [b.rearHub, b.bb],
    [b.bb, b.headBottom],
    [b.headBottom, b.headTop],
    [b.headTop, b.seatCluster],
    [b.seatCluster, b.rearHub],
    [b.bb, b.seatCluster],
    [b.headBottom, b.frontHub],
    [b.seatCluster, b.seatPostTop],
    [b.headTop, b.stemTop],
    [b.stemTop, b.handlebarGrip],
    [b.handlebarGrip, b.handlebarTip],
    [b.bb, b.pedalLeft],
    [b.bb, b.pedalRight],
    [{ x: b.rearHub.x, y: b.rearHub.y - 6 }, { x: b.bb.x, y: b.bb.y - 12 }],
    [{ x: b.rearHub.x, y: b.rearHub.y + 6 }, { x: b.bb.x, y: b.bb.y + 12 }],
  ];
  for (const [a, c] of frameSegs) {
    const seg = [];
    sampleLine(seg, a, c, 6);
    strokes.push(seg);
  }

  // Chainring circle & saddle contour
  const ring = [];
  sampleCircle(ring, b.bb.x, b.bb.y, 13, 0, Math.PI * 2, 16);
  strokes.push(ring);

  const saddle = [];
  sampleQuad(saddle, b.saddleRear, { x: b.saddleMid.x, y: b.saddleMid.y - 5 }, b.saddleFront, 8);
  strokes.push(saddle);

  // 3. Reverse-joint avian legs (hip -> backward ankle -> pedal foot)
  for (const leg of [p.legLeft, p.legRight]) {
    const l1 = [];
    sampleLine(l1, leg.hip, leg.ankle, 7);
    sampleLine(l1, leg.ankle, leg.foot, 7);
    strokes.push(l1);
  }

  // 4. Continuous pelican silhouette contour (body + S-neck + crest + long bill + pouch)
  const body = [];
  sampleCubic(
    body,
    { x: p.tailBase.x + 2, y: p.tailBase.y + 4 },
    { x: p.back.x - 10, y: p.back.y - 4 },
    { x: p.shoulder.x - 8, y: p.shoulder.y - 8 },
    { x: p.neckBase.x - 8, y: p.neckBase.y - 6 },
    10
  );
  sampleCubic(
    body,
    { x: p.neckBase.x - 8, y: p.neckBase.y - 6 },
    { x: p.neckMid.x - 22, y: p.neckMid.y + 12 },
    { x: p.head.x - 22, y: p.head.y + 2 },
    { x: p.crown.x - 4, y: p.crown.y + 2 },
    10
  );
  sampleLine(body, { x: p.crown.x - 4, y: p.crown.y + 2 }, p.crestTips[0], 3);
  sampleLine(body, p.crestTips[0], { x: p.crown.x + 2, y: p.crown.y + 2 }, 3);
  sampleQuad(body, { x: p.crown.x + 2, y: p.crown.y + 2 }, { x: p.head.x + 8, y: p.crown.y - 2 }, p.beakBaseTop, 5);
  sampleQuad(body, p.beakBaseTop, p.beakMidTop, p.beakTip, 10);
  sampleLine(body, p.beakTip, p.beakNail, 2);
  sampleQuad(body, p.beakNail, p.pouchFront, { x: p.pouchMid.x, y: p.pouchMid.y + 6 }, 8);
  sampleQuad(body, { x: p.pouchMid.x, y: p.pouchMid.y + 6 }, { x: p.pouchBack.x, y: p.pouchBack.y + 6 }, p.beakBaseBottom, 8);
  sampleCubic(
    body,
    p.beakBaseBottom,
    { x: p.neckMid.x + 12, y: p.neckMid.y - 2 },
    { x: p.breast.x + 18, y: p.breast.y - 14 },
    { x: p.breast.x + 10, y: p.breast.y + 8 },
    10
  );
  sampleCubic(
    body,
    { x: p.breast.x + 10, y: p.breast.y + 8 },
    { x: p.belly.x + 16, y: p.belly.y + 20 },
    { x: p.pelvis.x - 4, y: p.belly.y + 18 },
    { x: p.tailBase.x + 2, y: p.tailBase.y + 4 },
    10
  );
  strokes.push(body);

  // Bill divide line & gular rib traces
  const billLine = [];
  sampleLine(billLine, p.beakBaseBottom, p.beakTip, 7);
  strokes.push(billLine);

  // Tail feathers
  for (const tip of p.tailFeathers) {
    const tf = [];
    sampleLine(tf, { x: p.tailBase.x + 8, y: p.tailBase.y }, tip, 4);
    strokes.push(tf);
  }

  // Wing contour gripping handlebar
  const w = p.wingRight;
  const wing = [];
  sampleQuad(wing, { x: w.shoulder.x - 16, y: w.shoulder.y + 8 }, { x: w.elbow.x + 8, y: w.elbow.y - 10 }, w.hand, 9);
  sampleQuad(wing, w.hand, { x: w.elbow.x - 8, y: w.elbow.y + 14 }, { x: w.shoulder.x - 24, y: w.shoulder.y + 22 }, 9);
  strokes.push(wing);

  // Far wing subtle line
  const wl = p.wingLeft;
  const wingFar = [];
  sampleLine(wingFar, wl.shoulder, wl.elbow, 4);
  sampleLine(wingFar, wl.elbow, wl.hand, 4);
  strokes.push(wingFar);

  // Eye vector reticle ring
  const eyeRing = [];
  sampleCircle(eyeRing, p.eye.x, p.eye.y, 4.5, 0, Math.PI * 2, 12);
  strokes.push(eyeRing);

  return strokes;
}

/**
 * Morph every actual pelican+bike vertex smoothly toward a swirling high-speed
 * multi-harmonic Lissajous figure!
 */
function morphStrokesToLissajous(strokes, morph, t, local, jitterAmp) {
  let totalPts = 0;
  for (let s = 0; s < strokes.length; s++) totalPts += strokes[s].length;

  // Dynamic integer harmonic frequency ratio shifts as the knob twists
  const wobbleT = Math.max(0, local - 2.0);
  const aFreq = 3 + Math.sin(wobbleT * 2.2) * 0.45;
  const bFreq = 4 + Math.cos(wobbleT * 1.9) * 0.55;
  const delta = t * 11.2 + Math.sin(wobbleT * 5.8) * 1.8;
  const rx = 205;
  const ry = 152;
  const out = [];
  let cursor = 0;

  for (let s = 0; s < strokes.length; s++) {
    const src = strokes[s];
    const dst = new Array(src.length);
    for (let i = 0; i < src.length; i++) {
      const pt = src[i];
      let x = pt.x;
      let y = pt.y;

      if (morph > 0.0001) {
        // Parametrize along continuous electron sweep phase across all pelican vertices
        const u = (cursor / Math.max(1, totalPts)) * Math.PI * 2 * 3.0;
        const lx =
          CRT_CX +
          Math.sin(aFreq * u + delta) * rx * (0.86 + 0.14 * Math.cos(t * 9.0 + u * 0.5)) +
          Math.sin(7.0 * u - t * 6.5) * 26 * morph;
        const ly =
          BEAM_CENTER_Y +
          Math.sin(bFreq * u + Math.sin(t * 4.3) * 0.4) * ry +
          Math.cos(5.0 * u + delta * 0.7) * 18 * morph;
        x = lerp(x, lx, morph);
        y = lerp(y, ly, morph);
      }

      // Deterministic analog CRT electron-beam micro-jitter
      if (jitterAmp > 0) {
        const jSeed = t * 57.0 + cursor * 1.37;
        x += Math.sin(jSeed * 1.7 + s) * jitterAmp;
        y += Math.cos(jSeed * 2.3 + i * 0.9) * jitterAmp;
      }

      dst[i] = { x, y };
      cursor++;
    }
    out.push(dst);
  }
  return out;
}

function traceStrokes(ctx, strokes) {
  ctx.beginPath();
  for (let s = 0; s < strokes.length; s++) {
    const pts = strokes[s];
    if (pts.length < 2) continue;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
  }
  ctx.stroke();
}

function drawPhosphorPelican(ctx, env, morph) {
  const { t, local, rawPose, rig } = env;

  // Clip strictly inside the round black glass CRT tube
  ctx.save();
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R - 6, 0, Math.PI * 2);
  ctx.clip();

  // 1. Background faint green sinusoidal carrier reference traces (go wild during Bar 2!)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const refAmp = 24 + morph * 64;
  const refFreq = 0.018 + morph * 0.052;
  const scrollPhase = env.local * SCROLL_SPEED * 0.032;
  for (const [cy, a, lw, mul] of [
    [352, 0.24, 1.8, 1.0],
    [455, 0.16, 1.4, 1.6],
    [548, 0.13, 1.2, 0.72],
  ]) {
    ctx.strokeStyle = morph > 0.1 ? PHOS.greenBright : PHOS.greenDim;
    ctx.globalAlpha = a * (1 + morph * 0.8);
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let x = CRT_CX - CRT_R; x <= CRT_CX + CRT_R; x += 6) {
      const y =
        cy +
        Math.sin(x * refFreq * mul + scrollPhase * 1.4 + t * (2.5 + morph * 16)) * refAmp *
        (0.55 + 0.45 * Math.sin(x * 0.008 - t * 3.2));
      if (x === CRT_CX - CRT_R) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // 2. Glowing horizontal scanline baseline at GROUND_Y = 842 with scrolling ticks/phase markers!
  //    Makes bike wheels unmistakably read as speeding rapidly forward while chassis stays pinned.
  const halfChord = Math.sqrt(Math.max(0, CRT_R * CRT_R - (GROUND_Y - CRT_CY) ** 2));
  const scanL = CRT_CX - halfChord + 8;
  const scanR = CRT_CX + halfChord - 8;
  const tickScroll = ((local * SCROLL_SPEED) % 56 + 56) % 56;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const buildScanPath = () => {
    ctx.beginPath();
    for (let x = scanL; x <= scanR; x += 5) {
      const distCenter = Math.abs(x - CRT_CX);
      const underWheel = distCenter < 138 ? 0.12 : 1.0; // flat under tires!
      const jitter =
        (Math.sin(x * 0.19 + t * 48) * 1.4 + Math.cos(x * 0.37 - t * 31) * 0.9) *
        underWheel *
        (1 + morph * 4.5);
      // Small travelling oscilloscope spike pips every 56px scrolling leftward
      const phaseX = (x + tickScroll) % 56;
      const pip = phaseX > 25 && phaseX < 31 ? -Math.sin(((phaseX - 25) / 6) * Math.PI) * 5.2 : 0;
      const y = GROUND_Y + jitter + pip;
      if (x === scanL) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };
  buildScanPath();
  ctx.strokeStyle = PHOS.greenDim;
  ctx.lineWidth = 7.5;
  ctx.globalAlpha = 0.28;
  ctx.stroke();

  buildScanPath();
  ctx.strokeStyle = PHOS.greenBright;
  ctx.lineWidth = 2.4;
  ctx.shadowColor = PHOS.greenBright;
  ctx.shadowBlur = 10;
  ctx.globalAlpha = 0.9;
  ctx.stroke();

  buildScanPath();
  ctx.strokeStyle = PHOS.coreHot;
  ctx.lineWidth = 1.0;
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.92;
  ctx.stroke();

  // Scrolling ground tick pips underneath baseline
  ctx.strokeStyle = PHOS.greenBright;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  for (let x = scanL + (56 - tickScroll); x <= scanR; x += 56) {
    ctx.moveTo(x, GROUND_Y + 4);
    ctx.lineTo(x, GROUND_Y + 13);
  }
  ctx.stroke();
  ctx.restore();

  // 3. Decaying Phosphor Afterimage Echo Traces (3 deterministic earlier computePose ghosts!)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const echoes = [
    { dt: 0.14, alpha: 0.11, lw: 4.8, blur: 14, col: PHOS.greenDim },
    { dt: 0.085, alpha: 0.22, lw: 3.6, blur: 10, col: PHOS.greenDim },
    { dt: 0.04, alpha: 0.36, lw: 2.8, blur: 8, col: PHOS.greenBright },
  ];
  for (const e of echoes) {
    const ePose = rig.computePose(t - e.dt, { centerX: CENTER_X, groundY: GROUND_Y });
    const eMorph = getLissajousMorph(local - e.dt);
    const eStrokes = morphStrokesToLissajous(
      buildPelicanVectorStrokes(ePose),
      eMorph,
      t - e.dt,
      local - e.dt,
      0.55 + eMorph * 1.4
    );
    ctx.strokeStyle = e.col;
    ctx.shadowColor = PHOS.greenBright;
    ctx.shadowBlur = e.blur;
    ctx.lineWidth = e.lw;
    ctx.globalAlpha = e.alpha * (1 + morph * 0.35);
    traceStrokes(ctx, eStrokes);
  }

  // 4. Primary Luminous Vector Beam (strictly using env.rawPose!)
  const liveStrokes = morphStrokesToLissajous(
    buildPelicanVectorStrokes(rawPose),
    morph,
    t,
    local,
    0.45 + morph * 1.15
  );

  // Outer wide phosphor bloom halo
  ctx.strokeStyle = PHOS.greenDim;
  ctx.shadowColor = PHOS.greenBright;
  ctx.shadowBlur = 22;
  ctx.lineWidth = 9.0;
  ctx.globalAlpha = 0.24;
  traceStrokes(ctx, liveStrokes);

  // Primary P31 bright phosphor trace
  ctx.strokeStyle = PHOS.greenBright;
  ctx.shadowColor = PHOS.greenBright;
  ctx.shadowBlur = 12;
  ctx.lineWidth = 2.9;
  ctx.globalAlpha = 0.94;
  traceStrokes(ctx, liveStrokes);

  // White-hot electron beam core
  ctx.strokeStyle = PHOS.coreHot;
  ctx.shadowBlur = 3;
  ctx.lineWidth = 1.25;
  ctx.globalAlpha = 0.96;
  traceStrokes(ctx, liveStrokes);

  // 5. Electron beam dot-dwell bright hotspots at mechanical joints & vertices
  const dwellPts = [
    rawPose.bike.rearHub,
    rawPose.bike.frontHub,
    rawPose.bike.bb,
    rawPose.bike.pedalRight,
    rawPose.bike.pedalLeft,
    rawPose.bike.seatCluster,
    rawPose.bike.handlebarGrip,
    rawPose.pelican.legRight.ankle,
    rawPose.pelican.legLeft.ankle,
    rawPose.pelican.eye,
    rawPose.pelican.beakTip,
  ];
  const dwellAlpha = clamp(1 - morph * 0.85, 0.15, 1);
  for (let i = 0; i < dwellPts.length; i++) {
    const dp = dwellPts[i];
    if (!dp) continue;
    const dx = morph > 0.01 ? lerp(dp.x, CRT_CX + Math.sin(t * 11 + i * 1.1) * 180, morph) : dp.x;
    const dy = morph > 0.01 ? lerp(dp.y, BEAM_CENTER_Y + Math.cos(t * 9.5 + i * 1.3) * 130, morph) : dp.y;
    const g = ctx.createRadialGradient(dx, dy, 0.5, dx, dy, 10.5);
    g.addColorStop(0, `rgba(216, 255, 210, ${(0.9 * dwellAlpha).toFixed(3)})`);
    g.addColorStop(0.35, `rgba(57, 255, 20, ${(0.55 * dwellAlpha).toFixed(3)})`);
    g.addColorStop(1, 'rgba(57, 255, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy, 10.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Faint CRT horizontal raster readout & dynamic X-Y telemetry inside top curve of screen
  ctx.font = '600 16px "Courier New", Consolas, monospace';
  ctx.fillStyle = PHOS.greenBright;
  ctx.shadowColor = PHOS.greenBright;
  ctx.shadowBlur = 6;
  ctx.textAlign = 'center';
  ctx.globalAlpha = morph > 0.2 ? 0.92 : 0.62;
  const readout =
    morph > 0.15
      ? `X-Y LOCK LOST · LISSAJOUS  fX:fY = ${(3 + Math.sin(local * 4.2) * 0.5).toFixed(2)}:${(4 + Math.cos(local * 3.8) * 0.5).toFixed(2)}`
      : `SWEEP: 2.0 ms/DIV   CH1: ${(1.2 + Math.sin(t * 3) * 0.04).toFixed(2)} Vpp   TRIG: AUTO`;
  ctx.fillText(readout, CRT_CX, 252);

  // Subtle corner scale crosshair index ticks
  ctx.font = '500 13px "Courier New", Consolas, monospace';
  ctx.globalAlpha = 0.5;
  ctx.fillText('+5V', CRT_CX - 34, 292);
  ctx.fillText('-5V', CRT_CX - 34, 882);

  ctx.restore();
  ctx.restore();
}

// ---------- Round Black CRT Glass Tube & Phosphor Graticule ----------

function drawCRTTubeAndGraticule(ctx, t, morph) {
  // Heavy cast aluminum outer bezel ring framing the round CRT glass
  const ringGrad = ctx.createRadialGradient(CRT_CX - 110, CRT_CY - 120, CRT_R - 20, CRT_CX, CRT_CY, CRT_R + 48);
  ringGrad.addColorStop(0, '#444b48');
  ringGrad.addColorStop(0.32, '#232826');
  ringGrad.addColorStop(0.65, '#121514');
  ringGrad.addColorStop(0.85, '#2e3431');
  ringGrad.addColorStop(1, '#090b0a');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R + 42, 0, Math.PI * 2);
  ctx.fill();

  // Inner chamfered dark hood collar
  ctx.strokeStyle = '#070908';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R + 4, 0, Math.PI * 2);
  ctx.stroke();

  // 8 recessed bezel mounting hex screws
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const sx = CRT_CX + Math.cos(a) * (CRT_R + 24);
    const sy = CRT_CY + Math.sin(a) * (CRT_R + 24);
    ctx.fillStyle = '#0c0e0d';
    ctx.beginPath();
    ctx.arc(sx, sy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e5652';
    ctx.beginPath();
    ctx.arc(sx - 0.8, sy - 0.8, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181c1a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx - 3.5, sy - 2);
    ctx.lineTo(sx + 3.5, sy + 2);
    ctx.stroke();
  }

  // Round black phosphor glass tube fill
  ctx.save();
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R, 0, Math.PI * 2);
  ctx.clip();

  const tubeGrad = ctx.createRadialGradient(CRT_CX, BEAM_CENTER_Y - 30, 30, CRT_CX, CRT_CY, CRT_R);
  tubeGrad.addColorStop(0, morph > 0.15 ? '#09280d' : PHOS.tubeCenter);
  tubeGrad.addColorStop(0.55, PHOS.tubeMid);
  tubeGrad.addColorStop(1, PHOS.tubeDeep);
  ctx.fillStyle = tubeGrad;
  ctx.fillRect(CRT_CX - CRT_R, CRT_CY - CRT_R, CRT_R * 2, CRT_R * 2);

  // Subtle green etched phosphor graticule grid (50px major spacing)
  const step = 50;
  ctx.strokeStyle = PHOS.gridDark;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let x = CRT_CX % step; x <= CRT_CX + CRT_R; x += step) {
    ctx.moveTo(x, CRT_CY - CRT_R);
    ctx.lineTo(x, CRT_CY + CRT_R);
  }
  for (let y = BEAM_CENTER_Y % step; y <= CRT_CY + CRT_R; y += step) {
    ctx.moveTo(CRT_CX - CRT_R, y);
    ctx.lineTo(CRT_CX + CRT_R, y);
  }
  ctx.stroke();

  // Slightly brighter central X & Y axis crosshairs with 10px subdivision ticks
  ctx.strokeStyle = PHOS.gridMid;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(CRT_CX - CRT_R, BEAM_CENTER_Y);
  ctx.lineTo(CRT_CX + CRT_R, BEAM_CENTER_Y);
  ctx.moveTo(CRT_CX, CRT_CY - CRT_R);
  ctx.lineTo(CRT_CX, CRT_CY + CRT_R);
  // Subdivisions along X axis
  for (let x = CRT_CX - CRT_R; x <= CRT_CX + CRT_R; x += 10) {
    ctx.moveTo(x, BEAM_CENTER_Y - 4);
    ctx.lineTo(x, BEAM_CENTER_Y + 4);
  }
  // Subdivisions along Y axis
  for (let y = CRT_CY - CRT_R; y <= CRT_CY + CRT_R; y += 10) {
    ctx.moveTo(CRT_CX - 4, y);
    ctx.lineTo(CRT_CX + 4, y);
  }
  ctx.stroke();

  // Subtle internal cathode rim shadow
  const innerVig = ctx.createRadialGradient(CRT_CX, CRT_CY, CRT_R * 0.68, CRT_CX, CRT_CY, CRT_R);
  innerVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  innerVig.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
  ctx.fillStyle = innerVig;
  ctx.fillRect(CRT_CX - CRT_R, CRT_CY - CRT_R, CRT_R * 2, CRT_R * 2);

  // Subtle horizontal phosphor scanlines across glass
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let y = CRT_CY - CRT_R; y <= CRT_CY + CRT_R; y += 4) {
    ctx.fillRect(CRT_CX - CRT_R, y, CRT_R * 2, 1.5);
  }

  ctx.restore();
}

function drawCRTGlassReflections(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R - 2, 0, Math.PI * 2);
  ctx.clip();

  // Curved upper-left laboratory overhead light reflection arc
  ctx.strokeStyle = 'rgba(204, 240, 206, 0.08)';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R - 36, Math.PI * 1.12, Math.PI * 1.42);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(220, 255, 224, 0.11)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R - 26, Math.PI * 1.16, Math.PI * 1.36);
  ctx.stroke();

  // Faint lower-right glass dome bounce arc
  ctx.strokeStyle = 'rgba(130, 220, 140, 0.05)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(CRT_CX, CRT_CY, CRT_R - 34, Math.PI * 0.14, Math.PI * 0.34);
  ctx.stroke();

  ctx.restore();
}

// ---------- Brushed Dark-Metal Oscilloscope Chassis & Controls ----------

function drawBakeliteKnob(ctx, x, y, r, angle, label, sublabel, isHero) {
  // Engraved circular scale ticks around dial skirt
  const tickCount = isHero ? 15 : 11;
  ctx.save();
  ctx.translate(x, y);

  for (let i = 0; i < tickCount; i++) {
    const a = lerp(-Math.PI * 1.25, Math.PI * 0.25, i / (tickCount - 1));
    const major = i % 2 === 0;
    const r0 = r + 10;
    const r1 = r + (major ? 22 : 16);
    ctx.strokeStyle = isHero && major ? '#d8e8d6' : 'rgba(198, 210, 198, 0.65)';
    ctx.lineWidth = major ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // Drop shadow on dark metal faceplate
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.arc(4, 7, r + 4, 0, Math.PI * 2);
  ctx.fill();

  // Molded skirt ring with subtle anodized sheen
  const skirt = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r);
  skirt.addColorStop(0, '#3a403d');
  skirt.addColorStop(0.65, '#191d1b');
  skirt.addColorStop(1, '#0b0d0c');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Fluted bakelite knurling around rim
  ctx.save();
  ctx.rotate(angle);
  const flutes = isHero ? 20 : 14;
  for (let i = 0; i < flutes; i++) {
    const a = (i / flutes) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#2b302e' : '#0f1210';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r * 0.86), Math.sin(a) * (r * 0.86), r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Raised machined aluminum center cap
  const cap = ctx.createLinearGradient(-r * 0.5, -r * 0.5, r * 0.5, r * 0.5);
  cap.addColorStop(0, '#5a625e');
  cap.addColorStop(0.5, '#2b302d');
  cap.addColorStop(1, '#121514');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6f7872';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Crisp ivory/phosphor pointer line indicating exact twist angle!
  ctx.strokeStyle = isHero ? PHOS.greenBright : '#ebe6d8';
  if (isHero) {
    ctx.shadowColor = PHOS.greenBright;
    ctx.shadowBlur = 8;
  }
  ctx.lineWidth = isHero ? 4.5 : 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.18);
  ctx.lineTo(0, -r * 0.92);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();

  // Engraved dial label
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = isHero ? '#e4eee0' : '#bcc4ba';
  ctx.font = `700 ${isHero ? 17 : 14}px "Courier New", Consolas, monospace`;
  ctx.fillText(label, 0, r + 28);
  if (sublabel) {
    ctx.fillStyle = isHero ? '#78b874' : '#7b847e';
    ctx.font = `600 ${isHero ? 13 : 11}px "Courier New", Consolas, monospace`;
    ctx.fillText(sublabel, 0, r + 48);
  }
  ctx.restore();
}

function drawVentLouvers(ctx, x, y, w, h, rows) {
  const rowH = h / rows;
  for (let i = 0; i < rows; i++) {
    const ry = y + i * rowH;
    ctx.fillStyle = '#080a09';
    safeRoundRect(ctx, x, ry, w, Math.max(6, rowH * 0.44), 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(130, 142, 134, 0.22)';
    ctx.fillRect(x + 2, ry + Math.max(6, rowH * 0.44), w - 4, 2);
  }
}

function drawOscilloscopeChassis(ctx, env, morph, knobAngle) {
  const { t } = env;

  // 1. Full-bleed dark brushed anodized metal faceplate (covers [-440, 1440] seamlessly!)
  const faceGrad = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
  faceGrad.addColorStop(0, '#282e2b');
  faceGrad.addColorStop(0.16, '#1f2522');
  faceGrad.addColorStop(0.55, '#191e1c');
  faceGrad.addColorStop(1, '#111413');
  ctx.fillStyle = faceGrad;
  ctx.fillRect(CHASSIS_MIN_X, 0, CHASSIS_W, LOGIC_H);

  // Subtle horizontal brushed-aluminum micro-striations
  ctx.fillStyle = 'rgba(220, 232, 222, 0.025)';
  for (let y = 0; y < LOGIC_H; y += 6) {
    ctx.fillRect(CHASSIS_MIN_X, y, CHASSIS_W, 1.5);
  }

  // Heavy recessed outer panel border seams & rack-mount divider lines
  ctx.strokeStyle = '#090b0a';
  ctx.lineWidth = 4;
  ctx.strokeRect(-376, 18, 1752, 964);
  ctx.beginPath();
  ctx.moveTo(42, 18);
  ctx.lineTo(42, 982);
  ctx.moveTo(958, 18);
  ctx.lineTo(958, 982);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 162, 152, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(45, 20);
  ctx.lineTo(45, 980);
  ctx.moveTo(961, 20);
  ctx.lineTo(961, 980);
  ctx.stroke();

  // ---- LEFT CONTROL PANEL (-376 .. 42) ----

  // Top-left recessed ventilation louvers
  drawVentLouvers(ctx, -330, 220, 250, 128, 7);

  // Vintage illuminated phosphor/amber pilot jewel lamps
  const drawJewelLamp = (lx, ly, col, glow, label, lit) => {
    ctx.fillStyle = '#0c0e0d';
    ctx.beginPath();
    ctx.arc(lx, ly, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4f5752';
    ctx.beginPath();
    ctx.arc(lx, ly, 11.5, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.save();
      ctx.shadowColor = glow;
      ctx.shadowBlur = 18;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, ly, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#2d1c12';
      ctx.beginPath();
      ctx.arc(lx, ly, 8.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.font = '700 12px "Courier New", Consolas, monospace';
    ctx.fillStyle = '#a8b2a8';
    ctx.fillText(label, lx, ly + 22);
  };

  drawJewelLamp(-270, 412, '#39ff14', '#39ff14', 'POWER', true);
  drawJewelLamp(-170, 412, morph > 0.2 ? '#ff5f30' : '#ffb830', morph > 0.2 ? '#ff4418' : '#ffb830', morph > 0.2 ? 'OVERLOAD' : 'SYNC', true);
  // Subtle metallic toggle switch next to power lamp
  ctx.fillStyle = '#0d0f0e';
  safeRoundRect(ctx, -96, 396, 30, 38, 6);
  ctx.fill();
  ctx.fillStyle = '#6f7772';
  ctx.beginPath();
  ctx.moveTo(-81, 415);
  ctx.lineTo(-76, 386);
  ctx.lineTo(-86, 386);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8d0cb';
  ctx.beginPath();
  ctx.arc(-81, 386, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Left control bakelite rotary knobs
  drawBakeliteKnob(ctx, -225, 575, 48, 0.35 + Math.sin(t * 0.4) * 0.01, 'TIME / DIV', '2.0 ms', false);
  drawBakeliteKnob(ctx, -78, 575, 38, -0.4, 'INTENSITY', 'P31 HIGH', false);
  drawBakeliteKnob(ctx, -225, 765, 36, 0.85, 'FOCUS', 'SHARP', false);
  drawBakeliteKnob(ctx, -78, 765, 36, 0.12, 'SCALE ILLUM', 'GRATICULE', false);

  // Small vintage engraved brass calibration plate
  ctx.fillStyle = '#151917';
  safeRoundRect(ctx, -330, 868, 310, 62, 4);
  ctx.fill();
  ctx.strokeStyle = '#5c665f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 13px "Courier New", Consolas, monospace';
  ctx.fillStyle = '#a9b5a6';
  ctx.fillText('PEL-511 VECTOR OSCILLOSCOPE', -312, 882);
  ctx.font = '500 12px "Courier New", Consolas, monospace';
  ctx.fillStyle = '#6e7c6d';
  ctx.fillText('MOD. 1954 · CAL. 120 BPM · SER.016', -312, 903);

  // ---- RIGHT CONTROL PANEL (958 .. 1376) ----

  // Top-right recessed vent louvers
  drawVentLouvers(ctx, 1020, 92, 290, 128, 7);

  // Vintage analog signal warning window badge
  ctx.fillStyle = '#090d0a';
  safeRoundRect(ctx, 990, 266, 268, 84, 5);
  ctx.fill();
  ctx.strokeStyle = morph > 0.15 ? '#39ff14' : '#3a463c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 16px "Courier New", Consolas, monospace';
  ctx.fillStyle = morph > 0.15 ? PHOS.greenBright : '#2f7a2c';
  if (morph > 0.15) {
    ctx.shadowColor = PHOS.greenBright;
    ctx.shadowBlur = 10;
  }
  ctx.fillText(morph > 0.15 ? '!! X-Y PHASE WARP !!' : 'NOMINAL VECTOR LOCK', 1124, 298);
  ctx.shadowBlur = 0;
  ctx.font = '600 13px "Courier New", Consolas, monospace';
  ctx.fillStyle = morph > 0.15 ? '#c6ffba' : '#255a23';
  ctx.fillText(
    morph > 0.15 ? 'DETUNE: +480 Hz FM' : 'STATUS: 100% COHERENT',
    1124,
    325
  );

  // Hero Bar-2 twist knob: X-Y PHASE / FREQ
  drawBakeliteKnob(
    ctx,
    HERO_KNOB_X,
    HERO_KNOB_Y,
    HERO_KNOB_R,
    knobAngle,
    'X-Y PHASE / FREQ',
    morph > 0.1 ? 'LISSAJOUS DRIFT' : 'LOCKED DETENT',
    true
  );

  // Small calibration trim knob right of hero knob for authentic rack density
  drawBakeliteKnob(ctx, 1236, 562, 32, 0.25 + morph * 0.4, 'CAL', '1 kHz', false);

  // Secondary right-panel knobs
  drawBakeliteKnob(ctx, 1044, 766, 36, -0.82, 'VERT GAIN', 'V/CM', false);
  drawBakeliteKnob(ctx, 1196, 766, 36, 0.65, 'HORIZ GAIN', 'X-POS', false);

  // Vintage banana-jack test terminals + subtle braided probe leads
  for (const [tx, col, lbl] of [
    [1036, '#b83c2a', 'CH1 IN'],
    [1146, '#1b1d1c', 'GND'],
    [1256, '#347a38', 'EXT Z'],
  ]) {
    ctx.fillStyle = '#0a0c0b';
    ctx.beginPath();
    ctx.arc(tx, 904, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(tx, 904, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#050606';
    ctx.beginPath();
    ctx.arc(tx, 904, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = '700 11px "Courier New", Consolas, monospace';
    ctx.fillStyle = '#9aa69b';
    ctx.fillText(lbl, tx, 930);
  }

  // Drooping rubber test probe cables plugged into CH1 IN & GND
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0d100e';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(1036, 904);
  ctx.bezierCurveTo(1020, 956, 1076, 978, 1110, 1018);
  ctx.moveTo(1146, 904);
  ctx.bezierCurveTo(1142, 952, 1218, 970, 1264, 1018);
  ctx.stroke();
  ctx.strokeStyle = '#5a2219';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(1036, 904);
  ctx.bezierCurveTo(1020, 956, 1076, 978, 1110, 1018);
  ctx.stroke();
  ctx.strokeStyle = '#2e3431';
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.moveTo(1146, 904);
  ctx.bezierCurveTo(1142, 952, 1218, 970, 1264, 1018);
  ctx.stroke();
  ctx.restore();

  // ---- TOP ENGRAVED LEGEND / TITLE CARD (Top-Left Safe Zone) ----
  const tx = LOGIC_MIN_X + 44;
  const ty = 34;
  const tw = 368;
  const th = 110;

  ctx.fillStyle = 'rgba(10, 14, 11, 0.92)';
  safeRoundRect(ctx, tx, ty, tw, th, 4);
  ctx.fill();
  ctx.strokeStyle = '#39ff14';
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(148, 178, 148, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(tx + 6, ty + 6, tw - 12, th - 12);

  // Accent phosphor bar
  ctx.fillStyle = PHOS.greenBright;
  ctx.fillRect(tx + 14, ty + 18, 4, th - 36);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 14px "Courier New", Consolas, monospace';
  ctx.fillStyle = '#7dff66';
  ctx.fillText('16 · 1950s · MODEL PEL-511', tx + 28, ty + 16);

  ctx.font = '700 28px "Microsoft YaHei", "SimHei", sans-serif';
  ctx.fillStyle = '#e5ffdf';
  ctx.fillText('示波器矢量图', tx + 28, ty + 38);

  ctx.font = '600 16px "Courier New", Consolas, monospace';
  ctx.fillStyle = '#8ad682';
  ctx.fillText('Oscilloscope Vector · P31 CRT', tx + 28, ty + 76);

  // Subtle corner rack-handle steel bars far left & far right
  for (const hx of [-362, 1344]) {
    ctx.fillStyle = '#3c423f';
    safeRoundRect(ctx, hx, 320, 18, 360, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 232, 224, 0.2)';
    ctx.fillRect(hx + 4, 336, 4, 328);
  }
}

// ---------- Bar 2 Silhouette Human Hand Sliding In To Twist Knob ----------

function drawSilhouetteHand(ctx, local, handPresence, knobAngle) {
  if (handPresence <= 0.001) return;

  // Hand slides smoothly from right edge (x = 1480) directly onto the hero knob!
  const reachX = lerp(1520, HERO_KNOB_X + 26, handPresence);
  const reachY = lerp(HERO_KNOB_Y + 60, HERO_KNOB_Y + 12, handPresence);
  const gripTwist = (knobAngle + 0.55) * 0.42;

  ctx.save();
  ctx.translate(reachX, reachY);
  ctx.rotate(gripTwist);

  // Soft cast shadow onto dark metal panel
  ctx.save();
  ctx.translate(8, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
  ctx.beginPath();
  ctx.moveTo(420, -28);
  ctx.lineTo(118, -32);
  ctx.quadraticCurveTo(38, -56, -24, -44);
  ctx.quadraticCurveTo(-56, -30, -34, -4);
  ctx.quadraticCurveTo(-60, 18, -22, 42);
  ctx.quadraticCurveTo(36, 62, 118, 42);
  ctx.lineTo(420, 48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp lab-coat cuff + sleeve edge silhouetted on far forearm
  ctx.fillStyle = '#0c100d';
  ctx.beginPath();
  ctx.moveTo(430, -38);
  ctx.lineTo(120, -38);
  ctx.quadraticCurveTo(44, -64, -18, -48);
  ctx.quadraticCurveTo(-58, -36, -36, -8);
  ctx.quadraticCurveTo(-66, 12, -32, 40);
  ctx.quadraticCurveTo(18, 62, 120, 44);
  ctx.lineTo(430, 52);
  ctx.closePath();
  ctx.fill();

  // Subtle green CRT phosphor rim-light highlighting the fingers facing the tube!
  ctx.strokeStyle = 'rgba(57, 255, 20, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(118, -36);
  ctx.quadraticCurveTo(44, -62, -18, -47);
  ctx.quadraticCurveTo(-56, -34, -36, -8);
  ctx.quadraticCurveTo(-62, 12, -30, 38);
  ctx.quadraticCurveTo(18, 56, 108, 42);
  ctx.stroke();

  // Subtle thumb & index finger curling firmly around the fluted bakelite knob
  ctx.strokeStyle = 'rgba(130, 255, 112, 0.34)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(6, -36);
  ctx.quadraticCurveTo(-22, -24, -22, -8);
  ctx.moveTo(8, 22);
  ctx.quadraticCurveTo(-18, 16, -24, 2);
  ctx.stroke();

  // White lab-coat shirt cuff edge peeking on the far right forearm
  ctx.fillStyle = '#29382a';
  ctx.fillRect(218, -42, 26, 94);
  ctx.fillStyle = '#39ff14';
  ctx.globalAlpha = 0.25;
  ctx.fillRect(216, -42, 3, 94);
  ctx.globalAlpha = 1;

  // Deadpan tiny callout tag flashing right as the wrong knob is turned
  if (local >= 2.02 && local <= 3.68) {
    ctx.rotate(-gripTwist);
    ctx.fillStyle = 'rgba(8, 20, 10, 0.92)';
    safeRoundRect(ctx, -106, -126, 156, 34, 4);
    ctx.fill();
    ctx.strokeStyle = PHOS.greenBright;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = '700 14px "Courier New", Consolas, monospace';
    ctx.fillStyle = PHOS.greenBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OOPS! WRONG KNOB', -28, -109);
  }

  ctx.restore();
}

// ---------- Scene Module Export ----------

export default {
  id: 'oscilloscope',
  index: 16,
  zh: '示波器矢量图',
  en: 'Oscilloscope Vector',
  era: '1950s',

  render(ctx, env) {
    // Full-pinned instrument: IMMEDIATELY cancel stage scrollDx and use env.rawPose!
    ctx.save();
    ctx.translate(-env.scrollDx, 0);

    const { local } = env;
    const morph = getLissajousMorph(local);
    const handPresence = getHandPresence(local);
    const knobAngle = getHeroKnobAngle(local);

    // 1. Dark brushed-metal oscilloscope instrument chassis across [-440, 1440]
    drawOscilloscopeChassis(ctx, env, morph, knobAngle);

    // 2. Round black CRT glass tube, recessed bezel, screws & etched phosphor graticule
    drawCRTTubeAndGraticule(ctx, env.t, morph);

    // 3. Single-beam glowing green vector pelican + bike, persistence echoes & Lissajous morph!
    drawPhosphorPelican(ctx, env, morph);

    // 4. Curved CRT glass specular reflections
    drawCRTGlassReflections(ctx);

    // 5. Bar 2 silhouette hand sliding in to twist the X-Y PHASE / FREQ bakelite knob!
    drawSilhouetteHand(ctx, local, handPresence, knobAngle);

    ctx.restore();
  },
};
