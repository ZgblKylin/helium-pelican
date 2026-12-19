import {
  GROUND_Y,
  CENTER_X,
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  LOGIC_H,
  PANEL_WIDTH,
  SCALE,
  SCENE_DUR,
  SCROLL_SPEED,
  WHEEL_R,
  SCENES,
  getQuantizedLocal,
  getTimelineState,
} from '../beat.js';
import { computePose, drawCanonicalPelicanBike } from '../rig.js';

const FONT_TITLE =
  '"SimSun", "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
const FONT_SERIF =
  '"FangSong", "STFangsong", "SimSun", "Songti SC", "Noto Serif CJK SC", Georgia, serif';
const FONT_SANS =
  '"Microsoft YaHei", "PingFang SC", "Segoe UI", system-ui, sans-serif';

// 6x4 exhibition grid: rows 0..2 have 6 cells, row 3 has 4 cells centered (22 cells total).
const GRID_COLS = 6;
const GRID_ROWS = 4;
const GAP_X = 18;
const GAP_Y = 20;
const WALL_W = 1596; // ~90% of PANEL_WIDTH (1777.78)
const CELL_W = (WALL_W - (GRID_COLS - 1) * GAP_X) / GRID_COLS; // 251
const CELL_H = 172;
const THUMB_PAD = 8;
const THUMB_W = CELL_W - THUMB_PAD * 2; // 235
const THUMB_H = Math.round(THUMB_W * (9 / 16)); // 132
const GRID_LEFT = CENTER_X - WALL_W * 0.5; // -298
const GRID_TOP = 76;

const THUMB_CANVAS_W = 480;
const THUMB_CANVAS_H = 270;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(x) {
  const t = clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(x) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function getCellRect(cellIndex1Based) {
  const i = cellIndex1Based - 1;
  if (i < 18) {
    const row = Math.floor(i / 6);
    const col = i % 6;
    return {
      x: GRID_LEFT + col * (CELL_W + GAP_X),
      y: GRID_TOP + row * (CELL_H + GAP_Y),
      w: CELL_W,
      h: CELL_H,
    };
  }
  const col = i - 18; // 0..3 centered
  const row4W = 4 * CELL_W + 3 * GAP_X;
  const row4Left = CENTER_X - row4W * 0.5;
  return {
    x: row4Left + col * (CELL_W + GAP_X),
    y: GRID_TOP + 3 * (CELL_H + GAP_Y),
    w: CELL_W,
    h: CELL_H,
  };
}

// Deterministic offscreen thumbnail cache (pure function of scene module at local = 3.0).
const thumbCache = new Map();
let registeredScenes = [];

function getSceneThumbnail(sceneMeta, sceneMod, kit, rig) {
  const idx = sceneMeta.index;
  if (thumbCache.has(idx)) return thumbCache.get(idx);

  const canvas = document.createElement('canvas');
  canvas.width = THUMB_CANVAS_W;
  canvas.height = THUMB_CANVAS_H;
  const g = canvas.getContext('2d');

  // Map logical viewport [LOGIC_MIN_X..LOGIC_MAX_X] x [0..LOGIC_H] onto 480x270
  const s = THUMB_CANVAS_H / LOGIC_H;
  g.save();
  g.fillStyle = '#14171d';
  g.fillRect(0, 0, THUMB_CANVAS_W, THUMB_CANVAS_H);
  g.scale(s, s);
  g.translate(-LOGIC_MIN_X, 0);

  if (sceneMod && typeof sceneMod.render === 'function') {
    const local = 3.0;
    const t = sceneMeta.t0 + local;
    const beatInfo = getTimelineState(t);
    const rawPose = computePose(t, { centerX: CENTER_X, groundY: GROUND_Y });
    const poseOpts =
      typeof sceneMod.getPoseOpts === 'function'
        ? sceneMod.getPoseOpts(t, local, {
            t,
            local,
            sceneDuration: SCENE_DUR,
            scrollDx: 0,
            centerX: CENTER_X,
            groundY: GROUND_Y,
            inThumb: true,
          }) || {}
        : {};
    const pose = computePose(t, {
      centerX: CENTER_X,
      groundY: GROUND_Y,
      ...poseOpts,
    });
    const animLocal = sceneMeta.quantizedFps
      ? getQuantizedLocal(local, sceneMeta.quantizedFps)
      : local;
    const thumbEnv = {
      t,
      local,
      animLocal,
      sceneDuration: SCENE_DUR,
      bar: beatInfo.bar,
      beat: beatInfo.beat,
      beatPhase: beatInfo.beatPhase,
      barPhase: beatInfo.barPhase,
      scrollDx: 0,
      scrollSpeed: SCROLL_SPEED,
      panelWidth: PANEL_WIDTH,
      minX: LOGIC_MIN_X,
      maxX: LOGIC_MAX_X,
      logicH: LOGIC_H,
      centerX: CENTER_X,
      groundY: GROUND_Y,
      scale: SCALE,
      pose,
      rawPose,
      splitXLeft: LOGIC_MIN_X,
      splitXRight: LOGIC_MAX_X,
      screenSplitX: LOGIC_MAX_X,
      inThumb: true,
      kit,
      rig,
      beatInfo,
      scene: sceneMeta,
    };

    try {
      g.save();
      g.beginPath();
      g.rect(LOGIC_MIN_X, 0, PANEL_WIDTH, LOGIC_H);
      g.clip();
      sceneMod.render(g, thumbEnv);
      g.restore();
    } catch (err) {
      console.error(`[outro] thumbnail render failed for scene ${idx}:`, err);
      g.fillStyle = '#252932';
      g.fillRect(LOGIC_MIN_X, 0, PANEL_WIDTH, LOGIC_H);
      g.fillStyle = '#d8cbb2';
      g.font = `600 68px ${FONT_TITLE}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${String(idx).padStart(2, '0')} ${sceneMeta.zh}`, CENTER_X, 500);
    }
  } else {
    g.fillStyle = '#1e222b';
    g.fillRect(LOGIC_MIN_X, 0, PANEL_WIDTH, LOGIC_H);
    g.fillStyle = '#cbbda2';
    g.font = `600 60px ${FONT_TITLE}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(sceneMeta.zh, CENTER_X, 470);
    g.font = `36px Georgia, serif`;
    g.fillStyle = '#8d96a6';
    g.fillText(sceneMeta.en, CENTER_X, 545);
  }

  g.restore();
  thumbCache.set(idx, canvas);
  return canvas;
}

// Reusable offscreen silhouette canvas for crisp press-backdrop cast shadow
let shadowBuffer = null;
function getSilhouetteCanvas() {
  if (!shadowBuffer) {
    shadowBuffer = document.createElement('canvas');
    shadowBuffer.width = 360;
    shadowBuffer.height = 300;
  }
  return shadowBuffer;
}

/**
 * Draw the empty press conference seat (Cell 22) in normalized local units
 * centered inside rect { x, y, w, h } so it stays razor-sharp at 4.5x zoom!
 */
function drawPressSeatCell(ctx, rect, local, flashIntensity) {
  const vx = rect.x + THUMB_PAD;
  const vy = rect.y + THUMB_PAD;
  const vw = THUMB_W;
  const vh = THUMB_H;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();

  // Work in crisp virtual press-room space: 480 x 270
  ctx.translate(vx, vy);
  const s = vw / 480;
  ctx.scale(s, s);

  const W = 480;
  const H = 270;

  // 1) Pleated muted slate-navy backdrop curtain
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#141e30');
  bgGrad.addColorStop(0.65, '#1d2b44');
  bgGrad.addColorStop(1, '#101827');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle vertical curtain pleats
  for (let px = 0; px < W; px += 20) {
    const pGrad = ctx.createLinearGradient(px, 0, px + 20, 0);
    pGrad.addColorStop(0, 'rgba(6, 10, 18, 0.34)');
    pGrad.addColorStop(0.45, 'rgba(130, 155, 195, 0.08)');
    pGrad.addColorStop(0.85, 'rgba(6, 10, 18, 0.25)');
    pGrad.addColorStop(1, 'rgba(6, 10, 18, 0.34)');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, 0, 20, H);
  }

  // Subtle repeating fictional backdrop step-and-repeat monogram (zero real logos!)
  ctx.save();
  ctx.fillStyle = 'rgba(218, 202, 168, 0.085)';
  ctx.font = `600 10px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const mx = 46 + col * 96 + (row % 2) * 32;
      const my = 24 + row * 38;
      ctx.fillText('PELICAN · 21', mx, my);
    }
  }
  ctx.restore();

  // Warm overhead press spotlight cone
  const spot = ctx.createRadialGradient(W * 0.5, 18, 12, W * 0.5, 128, 210);
  spot.addColorStop(0, `rgba(255, 240, 208, ${(0.22 + flashIntensity * 0.36).toFixed(3)})`);
  spot.addColorStop(0.55, `rgba(255, 232, 188, ${(0.07 + flashIntensity * 0.2).toFixed(3)})`);
  spot.addColorStop(1, 'rgba(20, 30, 48, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // 2) Final-bar gag (local 10.55..11.42): Pelican blasts across BEHIND the press seat!
  //    Never looks back — crisp cast shadow on backdrop curtain!
  const dashStart = 10.58;
  const dashEnd = 11.42;
  if (local >= dashStart && local <= dashEnd) {
    const u = (local - dashStart) / (dashEnd - dashStart);
    const px = lerp(-125, W + 135, u);
    const py = 186;
    const rushT = 131 + local * 1.45;
    const dashPose = computePose(rushT, {
      centerX: 0,
      groundY: 0,
      bodyScale: 0.9,
      wheelAngleOverride: (px / WHEEL_R) * 1.45,
      crankAngleOverride: rushT * Math.PI * 2 * 2.1,
    });

    // Dramatic cast shadow on backdrop curtain behind the seat (via offscreen source-in tint)
    const shBuf = getSilhouetteCanvas();
    const sg = shBuf.getContext('2d');
    sg.save();
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.clearRect(0, 0, shBuf.width, shBuf.height);
    sg.translate(180, 248);
    drawCanonicalPelicanBike(sg, dashPose, { mode: 'full', showShadow: false });
    sg.globalCompositeOperation = 'source-in';
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.fillStyle = '#050811';
    sg.fillRect(0, 0, shBuf.width, shBuf.height);
    sg.restore();

    ctx.save();
    ctx.globalAlpha = 0.44;
    ctx.drawImage(shBuf, px - 180 * 0.62 - 22, py - 248 * 0.62 - 8, shBuf.width * 0.62, shBuf.height * 0.62);
    ctx.restore();

    // Passing pelican speed streaks
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 248, 226, 0.34)';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 5; k++) {
      const sy = 100 + k * 14;
      const sx = px - 70 - (k % 3) * 18;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 46 - (k % 2) * 18, sy);
      ctx.stroke();
    }
    ctx.restore();

    // Canonical brightly-lit pelican riding briskly across behind the table!
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(0.52, 0.52);
    drawCanonicalPelicanBike(ctx, dashPose, { mode: 'full', showShadow: false });
    ctx.restore();
  }

  // 3) Empty executive leather chair (drawn IN FRONT of the passing pelican!)
  const chairCx = W * 0.5;
  const chairTop = 76;
  ctx.save();
  // Chair shadow on curtain
  ctx.fillStyle = 'rgba(4, 7, 14, 0.38)';
  ctx.beginPath();
  ctx.ellipse(chairCx + 4, 152, 48, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chair outer frame & backrest
  const leatherGrad = ctx.createLinearGradient(chairCx - 42, chairTop, chairCx + 42, 180);
  leatherGrad.addColorStop(0, '#3a2b24');
  leatherGrad.addColorStop(0.45, '#251a15');
  leatherGrad.addColorStop(1, '#18110e');
  ctx.fillStyle = leatherGrad;
  ctx.strokeStyle = '#5c463b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(chairCx - 35, 178);
  ctx.lineTo(chairCx - 39, chairTop + 26);
  ctx.quadraticCurveTo(chairCx - 39, chairTop, chairCx, chairTop);
  ctx.quadraticCurveTo(chairCx + 39, chairTop, chairCx + 39, chairTop + 26);
  ctx.lineTo(chairCx + 35, 178);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner backrest cushion & diamond tufting highlights
  ctx.strokeStyle = 'rgba(130, 102, 84, 0.32)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(chairCx - 26, 170);
  ctx.lineTo(chairCx - 28, chairTop + 28);
  ctx.quadraticCurveTo(chairCx - 28, chairTop + 12, chairCx, chairTop + 12);
  ctx.quadraticCurveTo(chairCx + 28, chairTop + 12, chairCx + 28, chairTop + 28);
  ctx.lineTo(chairCx + 26, 170);
  ctx.stroke();

  // Subtle top leather sheen amplified by camera flash!
  const sheenGrad = ctx.createLinearGradient(chairCx - 34, chairTop, chairCx + 34, chairTop + 40);
  sheenGrad.addColorStop(0, `rgba(255, 240, 210, ${(0.04 + flashIntensity * 0.25).toFixed(3)})`);
  sheenGrad.addColorStop(0.5, `rgba(255, 245, 224, ${(0.18 + flashIntensity * 0.45).toFixed(3)})`);
  sheenGrad.addColorStop(1, `rgba(255, 240, 210, ${(0.02 + flashIntensity * 0.15).toFixed(3)})`);
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.ellipse(chairCx, chairTop + 22, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tuft buttons
  ctx.fillStyle = '#140d0a';
  for (const [bx, by] of [
    [-12, 112],
    [12, 112],
    [0, 128],
    [-14, 144],
    [14, 144],
  ]) {
    ctx.beginPath();
    ctx.arc(chairCx + bx, by, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Empty armrests
  ctx.strokeStyle = '#6c7380';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(chairCx - 44, 176);
  ctx.lineTo(chairCx - 44, 152);
  ctx.lineTo(chairCx - 30, 152);
  ctx.moveTo(chairCx + 44, 176);
  ctx.lineTo(chairCx + 44, 152);
  ctx.lineTo(chairCx + 30, 152);
  ctx.stroke();
  ctx.restore();

  // 4) Press conference table draped in navy cloth with crisp brass edge trim
  const tableY = 176;
  const clothGrad = ctx.createLinearGradient(0, tableY, 0, H);
  clothGrad.addColorStop(0, '#243a63');
  clothGrad.addColorStop(0.14, '#1b2d4e');
  clothGrad.addColorStop(0.75, '#111f38');
  clothGrad.addColorStop(1, '#0b1426');
  ctx.fillStyle = clothGrad;
  ctx.fillRect(0, tableY, W, H - tableY);

  // Tabletop perspective strip
  const topGrad = ctx.createLinearGradient(0, tableY - 11, 0, tableY + 2);
  topGrad.addColorStop(0, '#2f4978');
  topGrad.addColorStop(1, '#1e3257');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(14, tableY - 11);
  ctx.lineTo(W - 14, tableY - 11);
  ctx.lineTo(W, tableY + 2);
  ctx.lineTo(0, tableY + 2);
  ctx.closePath();
  ctx.fill();

  // Thin gold piping along table front edge
  ctx.strokeStyle = 'rgba(214, 180, 108, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, tableY + 2);
  ctx.lineTo(W, tableY + 2);
  ctx.stroke();

  // Subtle vertical cloth folds
  for (let fx = 28; fx < W; fx += 44) {
    ctx.strokeStyle = 'rgba(7, 13, 25, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, tableY + 4);
    ctx.lineTo(fx + (fx < W * 0.5 ? -3 : 3), H);
    ctx.stroke();
  }

  // 5) Row of 5 generic fictional microphones (zero real media logos!)
  const micSpecs = [
    { x: 108, h: 42, flag: '#b04842' },
    { x: 152, h: 46, flag: '#4c7ba3' },
    { x: 240, h: 40, flag: null },
    { x: 328, h: 46, flag: '#c9933a' },
    { x: 372, h: 42, flag: '#4a856b' },
  ];
  for (const m of micSpecs) {
    const baseY = tableY - 4;
    // Weighted base stand
    ctx.fillStyle = '#14171f';
    ctx.beginPath();
    ctx.ellipse(m.x, baseY, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a5264';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Gooseneck curved stem
    ctx.strokeStyle = '#2c3340';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(m.x, baseY);
    ctx.quadraticCurveTo(m.x + (m.x < W * 0.5 ? -6 : 6), baseY - m.h * 0.6, m.x, baseY - m.h);
    ctx.stroke();

    // Generic plain color cube mic flag (no text / no real logo)
    if (m.flag) {
      ctx.fillStyle = m.flag;
      ctx.fillRect(m.x - 6, baseY - m.h + 12, 12, 9);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 0.7;
      ctx.strokeRect(m.x - 6, baseY - m.h + 12, 12, 9);
    }

    // Foam windscreen cap
    ctx.fillStyle = '#181c24';
    ctx.beginPath();
    ctx.ellipse(m.x, baseY - m.h - 2, 5.5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(200, 210, 230, 0.22)';
    ctx.beginPath();
    ctx.ellipse(m.x - 1.5, baseY - m.h - 4, 1.8, 3.6, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6) Crisp brass-framed tent nameplate: 「鹈鹕（本人）」
  const npW = 148;
  const npH = 44;
  const npX = W * 0.5 - npW * 0.5;
  const npY = tableY + 26;
  ctx.fillStyle = 'rgba(6, 10, 20, 0.45)';
  ctx.fillRect(npX + 3, npY + 5, npW, npH);
  // Gold brass stand frame
  ctx.fillStyle = '#bfa05e';
  ctx.fillRect(npX - 3, npY - 3, npW + 6, npH + 6);
  // Matte ivory placard
  const cardGrad = ctx.createLinearGradient(npX, npY, npX, npY + npH);
  cardGrad.addColorStop(0, '#fcfaf3');
  cardGrad.addColorStop(1, '#e8e0cc');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(npX, npY, npW, npH);
  ctx.strokeStyle = 'rgba(84, 66, 38, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(npX + 3, npY + 3, npW - 6, npH - 6);

  ctx.fillStyle = '#1b1d22';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 20px ${FONT_TITLE}`;
  ctx.fillText('鹈鹕（本人）', W * 0.5, npY + npH * 0.5 + 1);

  // Small subtle acoustic bell ring pulse right after the pelican vanishes!
  if (local >= 11.35) {
    const bt = clamp((local - 11.35) / 0.65, 0, 1);
    ctx.save();
    ctx.globalAlpha = (1 - bt) * 0.9;
    ctx.strokeStyle = '#f5dc93';
    ctx.lineWidth = 2.0;
    const rx = W - 44;
    const ry = 104;
    ctx.beginPath();
    ctx.arc(rx, ry, 10 + bt * 38, -Math.PI * 0.85, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, 5 + bt * 24, -Math.PI * 0.75, Math.PI * 0.75);
    ctx.stroke();
    ctx.fillStyle = '#f7e4ad';
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText('叮！', rx - 14 - bt * 8, ry - 18 - bt * 6);
    ctx.restore();
  }

  // Camera flash burst bloom over Cell 22
  if (flashIntensity > 0.001) {
    ctx.fillStyle = `rgba(255, 253, 245, ${(flashIntensity * 0.62).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

function drawFrameAndPlaque(ctx, rect, numberLabel, titleZh, isPressSeat, labelAlpha = 1) {
  // Wall drop shadow behind frame
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(rect.x + 5, rect.y + 7, rect.w, rect.h);

  // Outer museum frame molding (burnished dark walnut/brass; special gold trim for Cell 22)
  const frameGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  if (isPressSeat) {
    frameGrad.addColorStop(0, '#c8a65e');
    frameGrad.addColorStop(0.5, '#8c6d36');
    frameGrad.addColorStop(1, '#d1b06a');
  } else {
    frameGrad.addColorStop(0, '#50463b');
    frameGrad.addColorStop(0.5, '#2b2621');
    frameGrad.addColorStop(1, '#443b31');
  }
  ctx.fillStyle = frameGrad;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  // Crisp inner dark mat
  ctx.fillStyle = '#12151a';
  ctx.fillRect(rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8);

  // Inner brass hairline around image window
  ctx.strokeStyle = isPressSeat ? 'rgba(224, 188, 108, 0.85)' : 'rgba(196, 174, 134, 0.4)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(rect.x + THUMB_PAD - 1, rect.y + THUMB_PAD - 1, THUMB_W + 2, THUMB_H + 2);

  // Plaque label strip below thumbnail (faded out during the push-in so it never collides with captions)
  if (labelAlpha <= 0.004) return;
  const py = rect.y + THUMB_PAD + THUMB_H + 16;
  ctx.save();
  ctx.globalAlpha *= labelAlpha;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isPressSeat ? '#e3c478' : '#a89674';
  ctx.font = `600 11px ${FONT_SANS}`;
  ctx.fillText(numberLabel, rect.x + THUMB_PAD + 2, py);

  ctx.textAlign = 'right';
  ctx.fillStyle = isPressSeat ? '#f6ebd0' : '#d5ccb9';
  ctx.font = `600 11.5px ${FONT_TITLE}`;
  const clippedTitle = titleZh.length > 9 ? `${titleZh.slice(0, 9)}…` : titleZh;
  ctx.fillText(clippedTitle, rect.x + rect.w - THUMB_PAD - 2, py);
  ctx.restore();
}

function getFlashIntensity(local) {
  // Crisp camera flash pops on strong beats during push-in into Cell 22
  const flashes = [5.0, 6.0, 6.5, 7.0, 7.5];
  let total = 0;
  for (const ft of flashes) {
    const dt = local - ft;
    if (dt >= 0 && dt < 0.28) {
      total += Math.exp(-dt * 18.0) * (ft === 7.0 ? 1.0 : 0.8);
    }
  }
  return clamp(total, 0, 1);
}

function drawPinnedCaption(ctx, text, alpha, subtext = null, subAlpha = 1) {
  if (alpha <= 0.004) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // Soft cinematic bottom scrim so text reads sharply over both gallery wall & press zoom
  const scrim = ctx.createLinearGradient(0, 815, 0, LOGIC_H);
  scrim.addColorStop(0, 'rgba(10, 12, 16, 0)');
  scrim.addColorStop(0.55, 'rgba(10, 12, 16, 0.72)');
  scrim.addColorStop(1, 'rgba(10, 12, 16, 0.92)');
  ctx.fillStyle = scrim;
  ctx.fillRect(LOGIC_MIN_X - 40, 815, PANEL_WIDTH + 80, LOGIC_H - 815);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5ecd9';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 12;
  ctx.font = `600 36px ${FONT_TITLE}`;
  ctx.fillText(text, CENTER_X, subtext && subAlpha > 0.01 ? 888 : 902);
  if (subtext && subAlpha > 0.01) {
    ctx.globalAlpha = alpha * subAlpha;
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#e5cfa0';
    ctx.font = `600 22px ${FONT_TITLE}`;
    ctx.fillText(subtext, CENTER_X, 942);
  }
  ctx.restore();
}

export default {
  id: 'outro',
  index: 22,
  zh: '尾声 · 新闻发布会',
  en: 'Press Conference',
  era: '尾声',

  setScenes(scenesList) {
    registeredScenes = Array.isArray(scenesList) ? scenesList : [];
    thumbCache.clear();
  },

  clearThumbCache() {
    thumbCache.clear();
  },

  render(ctx, env) {
    const local = env.local; // [-3..0) entering from 21, [0..12] inside Outro
    const dx = env.scrollDx || 0;
    const scenesList = env.scenesList || registeredScenes;
    const flashIntensity = getFlashIntensity(local);

    // Camera zoom curve:
    // - [-3..3]: gallery wall slides cleanly in at scale 1.0 (pulling back gently from 1.08->1.0)
    // - [0..4]: panorama hold (scale = 1.0)
    // - [4..8]: smooth push-in directly into Cell 22!
    // - [8..12]: hold tightly on Cell 22 for the silent stare & pelican dash-by!
    const cell22 = getCellRect(22);
    const targetCx = cell22.x + THUMB_PAD + THUMB_W * 0.5;
    const targetCy = cell22.y + THUMB_PAD + THUMB_H * 0.5;
    const maxZoom = Math.min((PANEL_WIDTH * 0.72) / THUMB_W, (LOGIC_H * 0.72) / THUMB_H);

    let camZoom = 1.0;
    let camX = CENTER_X;
    let camY = 500;

    if (local < 0) {
      camZoom = 1.06;
    } else if (local < 2.2) {
      const u = easeOutCubic(local / 2.2);
      camZoom = lerp(1.06, 1.0, u);
    } else if (local >= 4.0) {
      const pushU = easeInOutCubic(clamp((local - 4.0) / 3.4, 0, 1));
      const holdDrift = local > 7.4 ? Math.sin((local - 7.4) * 0.6) * 0.015 : 0;
      camZoom = lerp(1.0, maxZoom, pushU) + holdDrift;
      camX = lerp(CENTER_X, targetCx, pushU);
      camY = lerp(500, targetCy + 6, pushU);
    }

    // 1) Base gallery wall background (full bleed covering both sides)
    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
    wallGrad.addColorStop(0, '#14171e');
    wallGrad.addColorStop(0.55, '#1d212a');
    wallGrad.addColorStop(0.84, '#161920');
    wallGrad.addColorStop(1, '#0d0f14');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-1600, 0, 4800, LOGIC_H);

    // Subtle overhead museum gallery track-light washes
    for (let lx = -120; lx <= 1120; lx += 310) {
      const lg = ctx.createRadialGradient(lx, 0, 18, lx, 220, 420);
      lg.addColorStop(0, 'rgba(245, 228, 192, 0.11)');
      lg.addColorStop(1, 'rgba(245, 228, 192, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 420, 0, 840, 760);
    }

    // Gallery wainscot & continuous floor line aligned with Scene 21's cyan baseline at GROUND_Y = 842
    ctx.fillStyle = '#12151b';
    ctx.fillRect(-1600, GROUND_Y, 4800, LOGIC_H - GROUND_Y);

    // Cyan-to-warm-brass continuous baseline during 21 -> Outro handoff
    const floorAlpha = local < 3.0 ? clamp(1 - smoothstep(0.6, 2.8, local), 0.18, 1) : 0.18;
    ctx.strokeStyle = `rgba(74, 216, 232, ${(floorAlpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-1600, GROUND_Y);
    ctx.lineTo(3200, GROUND_Y);
    ctx.stroke();

    // Museum floor subtle brass trim under grid
    ctx.strokeStyle = 'rgba(186, 162, 114, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(GRID_LEFT - 24, GROUND_Y - 6);
    ctx.lineTo(GRID_LEFT + WALL_W + 24, GROUND_Y - 6);
    ctx.stroke();

    // 2) Transformed 6x4 Exhibition Wall (21 cached scene thumbnails + live Cell 22)
    ctx.save();
    ctx.translate(CENTER_X, 500);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camX, -camY);

    // Subtle gallery wall panel backing behind the 22 cells
    ctx.fillStyle = 'rgba(10, 12, 16, 0.35)';
    ctx.fillRect(GRID_LEFT - 24, GRID_TOP - 22, WALL_W + 48, GRID_ROWS * CELL_H + (GRID_ROWS - 1) * GAP_Y + 44);
    ctx.strokeStyle = 'rgba(196, 174, 134, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(GRID_LEFT - 24, GRID_TOP - 22, WALL_W + 48, GRID_ROWS * CELL_H + (GRID_ROWS - 1) * GAP_Y + 44);

    // Subtle gallery title inscription above grid
    ctx.fillStyle = 'rgba(218, 200, 162, 0.72)';
    ctx.font = `600 18px ${FONT_TITLE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('《 鹈 鹕 测 试 》 历 代 答 卷 总 览  ·  EXHIBITION RETROSPECTIVE', CENTER_X, GRID_TOP - 38);

    // Plaque labels fade out as the camera pushes into Cell 22 (zero overlap with bottom captions)
    const labelAlpha = 1 - smoothstep(4.3, 5.6, local);

    // Render cells 1..21
    for (let i = 1; i <= 21; i++) {
      const rect = getCellRect(i);
      const sceneMeta = SCENES[i - 1];
      const sceneMod = scenesList[i - 1] || null;
      const numLabel = String(i).padStart(2, '0');
      drawFrameAndPlaque(ctx, rect, numLabel, sceneMeta ? sceneMeta.zh : `版块 ${i}`, false, labelAlpha);

      // Draw cached deterministic thumbnail (only skip when deep inside Cell 22 zoom)
      if (camZoom < maxZoom * 0.9 || i >= 18) {
        const thumb = sceneMeta ? getSceneThumbnail(sceneMeta, sceneMod, env.kit, env.rig) : null;
        if (thumb) {
          ctx.drawImage(thumb, rect.x + THUMB_PAD, rect.y + THUMB_PAD, THUMB_W, THUMB_H);
        }
      }

      // Soft warm picture-light vignette on each frame
      const fg = ctx.createRadialGradient(
        rect.x + rect.w * 0.5,
        rect.y + 8,
        12,
        rect.x + rect.w * 0.5,
        rect.y + THUMB_H * 0.55,
        rect.w * 0.75
      );
      fg.addColorStop(0, 'rgba(255, 244, 214, 0.08)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
      ctx.fillStyle = fg;
      ctx.fillRect(rect.x + THUMB_PAD, rect.y + THUMB_PAD, THUMB_W, THUMB_H);
    }

    // Render Cell 22 (Press Conference Seat — live vector, razor sharp at zoom!)
    drawFrameAndPlaque(ctx, cell22, '22', '新闻发布会 · 空席', true, labelAlpha);
    drawPressSeatCell(ctx, cell22, local, flashIntensity);

    // Subtle brass "PRESS" spotlight accent right above Cell 22
    const pGlow = ctx.createRadialGradient(targetCx, cell22.y - 12, 8, targetCx, cell22.y + 40, 180);
    pGlow.addColorStop(0, `rgba(255, 236, 188, ${(0.18 + flashIntensity * 0.4).toFixed(3)})`);
    pGlow.addColorStop(1, 'rgba(255, 236, 188, 0)');
    ctx.fillStyle = pGlow;
    ctx.fillRect(cell22.x - 40, cell22.y - 40, cell22.w + 80, cell22.h + 80);

    ctx.restore(); // End wall camera transform

    // 3) Seamless crossing pelican entering from Scene 21 (local -3 .. +0.9)
    //    Uses env.pose directly (already shifted by -scrollDx!) so splitX = 500 aligns pixel-for-pixel!
    if (local < 0.95) {
      const fadeOut = 1 - smoothstep(0.32, 0.92, local);
      ctx.save();
      ctx.globalAlpha = fadeOut;
      drawCanonicalPelicanBike(ctx, env.pose, {
        mode: 'full',
        frameColor: '#1f7a8c',
        strokeColor: '#11161c',
        showShadow: true,
      });
      ctx.restore();
    }

    // 4) Screen-pinned gallery flash flare & documentary captions
    ctx.save();
    ctx.translate(-dx, 0);

    if (flashIntensity > 0.01) {
      const ff = ctx.createRadialGradient(CENTER_X, 460, 40, CENTER_X, 480, 1180);
      ff.addColorStop(0, `rgba(255, 255, 250, ${(flashIntensity * 0.42).toFixed(3)})`);
      ff.addColorStop(1, `rgba(255, 255, 245, ${(flashIntensity * 0.1).toFixed(3)})`);
      ctx.fillStyle = ff;
      ctx.fillRect(LOGIC_MIN_X - 40, 0, PANEL_WIDTH + 80, LOGIC_H);
    }

    // Caption 1: Full panorama (Bars 0-1)
    const cap1In = smoothstep(1.25, 1.85, local);
    const cap1Out = 1 - smoothstep(3.85, 4.35, local);
    drawPinnedCaption(ctx, '截至目前，人类共提交了 21 份答卷。', cap1In * cap1Out);

    // Caption 2: Empty press seat hold (Bar 4 through ending) + crisp end-title card after bell
    const cap2In = smoothstep(7.95, 8.45, local);
    const sub2Alpha = smoothstep(11.35, 11.68, local);
    drawPinnedCaption(ctx, '鹈鹕本人对此尚未发表评论。', cap2In, '——《鹈鹕测试》全片终', sub2Alpha);

    ctx.restore();
    ctx.restore();
  },
};
