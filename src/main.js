import {
  VIEW_W,
  VIEW_H,
  LOGIC_H,
  SCALE,
  PANEL_WIDTH,
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  CENTER_X,
  GROUND_Y,
  INTRO_DUR,
  SCENE_DUR,
  OUTRO_DUR,
  SCENE_COUNT,
  TOTAL_DUR,
  SCROLL_SPEED,
  SCENES,
  getCrossingTimes,
  getQuantizedLocal,
  getTimelineState,
} from './beat.js';
import * as rig from './rig.js';
import * as kit from './kit/index.js';
import { SCENES_LIST, introScene, outroScene } from './scenes/index.js';
import { createAudioEngine, renderOfflineAudio } from '../audio/engine.js';

// Wire the 21 scenes into Outro without introducing a circular module import.
if (typeof outroScene.setScenes === 'function') {
  outroScene.setScenes(SCENES_LIST);
}

const CROSSING_TIMES = getCrossingTimes();
const params = new URLSearchParams(window.location.search);
const IS_HEADLESS = params.has('headless') && params.get('headless') !== '0';

const canvas =
  document.getElementById('stage') ||
  document.getElementById('pelican-canvas') ||
  document.querySelector('canvas');

if (!canvas) {
  throw new Error('[PELICAN] Missing <canvas> element in index.html');
}

canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d', { alpha: false });

let currentTime = clamp(parseFloat(params.get('t') || '0') || 0, 0, TOTAL_DUR);
let isPlaying = false;
let isRecording = false;
let playStartPerf = 0;
let playStartTime = 0;
let rafId = null;
let audioEngine = null;
let mediaRecorder = null;
let recordingChunks = [];
let recordStopTimer = null;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function getCameraPunchZoom(t) {
  const halfWin = 0.22;
  let maxZoom = 1.0;
  for (let i = 0; i < CROSSING_TIMES.length; i++) {
    const dt = Math.abs(t - CROSSING_TIMES[i]);
    if (dt < halfWin) {
      const u = 1 - dt / halfWin;
      const pulse = 0.5 - 0.5 * Math.cos(Math.PI * u);
      const z = 1 + 0.028 * pulse;
      if (z > maxZoom) maxZoom = z;
    }
  }
  return maxZoom;
}

function makeBeatInfo(t) {
  return getTimelineState(t);
}

/**
 * Draw an ornate vertical museum/gallery picture frame pillar at screen-logical X = splitX.
 */
function drawFrameDivider(ctx, splitX, t, opts = {}) {
  if (splitX < LOGIC_MIN_X - 40 || splitX > LOGIC_MAX_X + 40) return;

  const { isElectric = false, electricStrength = 0 } = opts;
  const nearCenter = clamp(1 - Math.abs(splitX - CENTER_X) / 140, 0, 1);
  const halfW = isElectric ? 11 : 15; // crisp ~30px total architectural frame pillar

  ctx.save();
  ctx.translate(splitX, 0);

  // Subtle side cast shadows falling onto left & right paintings
  const leftShadow = ctx.createLinearGradient(-halfW - 22, 0, -halfW, 0);
  leftShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
  leftShadow.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = leftShadow;
  ctx.fillRect(-halfW - 22, 0, 22, LOGIC_H);

  const rightShadow = ctx.createLinearGradient(halfW, 0, halfW + 22, 0);
  rightShadow.addColorStop(0, isElectric ? 'rgba(57, 255, 20, 0.28)' : 'rgba(0, 0, 0, 0.42)');
  rightShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rightShadow;
  ctx.fillRect(halfW, 0, 22, LOGIC_H);

  if (isElectric) {
    // Left half stays pure silent-film obsidian charcoal; right edge sparks CRT green!
    const lGrad = ctx.createLinearGradient(-halfW, 0, 0, 0);
    lGrad.addColorStop(0, '#141416');
    lGrad.addColorStop(0.55, '#26262a');
    lGrad.addColorStop(1, '#0d0d0f');
    ctx.fillStyle = lGrad;
    ctx.fillRect(-halfW, 0, halfW, LOGIC_H);

    const rGrad = ctx.createLinearGradient(0, 0, halfW, 0);
    rGrad.addColorStop(0, '#0a160c');
    rGrad.addColorStop(0.65, '#19351d');
    rGrad.addColorStop(1, '#39ff14');
    ctx.fillStyle = rGrad;
    ctx.fillRect(0, 0, halfW, LOGIC_H);

    // Thin electrified seam strictly on right side (>= 0)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, halfW + 42, LOGIC_H);
    ctx.clip();
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 2.2 + electricStrength * 1.4;
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 12 + electricStrength * 10;
    ctx.beginPath();
    ctx.moveTo(halfW - 1, 0);
    ctx.lineTo(halfW - 1, LOGIC_H);
    ctx.stroke();
    ctx.restore();
  } else {
    // Classic dark walnut/ebony museum frame molding with burnished gold bevels
    const bodyGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
    bodyGrad.addColorStop(0, '#17120e');
    bodyGrad.addColorStop(0.14, '#3e3022');
    bodyGrad.addColorStop(0.28, '#9b7b43');
    bodyGrad.addColorStop(0.36, '#5c4628');
    bodyGrad.addColorStop(0.5, '#1e1812');
    bodyGrad.addColorStop(0.64, '#5c4628');
    bodyGrad.addColorStop(0.72, '#b99654');
    bodyGrad.addColorStop(0.86, '#3b2e21');
    bodyGrad.addColorStop(1, '#120e0a');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(-halfW, 0, halfW * 2, LOGIC_H);

    // Crisp inner burnished gold highlight hairlines
    ctx.strokeStyle = `rgba(244, 214, 140, ${(0.42 + nearCenter * 0.42).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-halfW + 4.5, 0);
    ctx.lineTo(-halfW + 4.5, LOGIC_H);
    ctx.moveTo(halfW - 4.5, 0);
    ctx.lineTo(halfW - 4.5, LOGIC_H);
    ctx.stroke();

    // Subtle dark outer edges so frame pops cleanly against bright paper/sky scenes
    ctx.strokeStyle = 'rgba(10, 8, 6, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(-halfW, LOGIC_H);
    ctx.moveTo(halfW, 0);
    ctx.lineTo(halfW, LOGIC_H);
    ctx.stroke();

    // Minimalist architectural corner brass studs / moldings
    const drawRosette = (ry) => {
      ctx.fillStyle = '#c8a65e';
      ctx.strokeStyle = '#382a18';
      ctx.lineWidth = 1;
      ctx.fillRect(-halfW + 3, ry - 9, halfW * 2 - 6, 18);
      ctx.strokeRect(-halfW + 3, ry - 9, halfW * 2 - 6, 18);
      ctx.fillStyle = '#f3d893';
      ctx.beginPath();
      ctx.arc(0, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRosette(36);
    drawRosette(LOGIC_H - 36);

    // Subtle crossing-beat sheen gliding smoothly down the gold center strip
    if (nearCenter > 0.05) {
      const shimmerY = LOGIC_H * (0.5 + 0.35 * Math.sin(t * 9.0));
      const g = ctx.createLinearGradient(0, shimmerY - 160, 0, shimmerY + 160);
      g.addColorStop(0, 'rgba(255, 240, 190, 0)');
      g.addColorStop(0.5, `rgba(255, 244, 204, ${(nearCenter * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 240, 190, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(-halfW + 3, shimmerY - 160, halfW * 2 - 6, 320);
    }
  }

  ctx.restore();
}

/**
 * Draw an electric green (#39FF14) glowing oscilloscope outline of the pelican + bicycle,
 * used strictly on the RIGHT clipped side of splitX during the 15 -> 16 transition!
 */
function tracePelicanWireframe(ctx, pose) {
  const b = pose.bike;
  const p = pose.pelican;
  const wheelR = pose.wheelR || 56;
  const rear = b.rearHub;
  const front = b.frontHub;
  const bb = b.bb;

  ctx.beginPath();
  // Rear wheel & front wheel
  ctx.moveTo(rear.x + wheelR, rear.y);
  ctx.arc(rear.x, rear.y, wheelR, 0, Math.PI * 2);
  ctx.moveTo(front.x + wheelR, front.y);
  ctx.arc(front.x, front.y, wheelR, 0, Math.PI * 2);

  // Sparse glowing spokes (8 for electric clarity)
  const wA = pose.wheelAngle || 0;
  for (let i = 0; i < 8; i++) {
    const a = wA + (i * Math.PI) / 4;
    ctx.moveTo(rear.x, rear.y);
    ctx.lineTo(rear.x + Math.cos(a) * wheelR, rear.y + Math.sin(a) * wheelR);
    ctx.moveTo(front.x, front.y);
    ctx.lineTo(front.x + Math.cos(a) * wheelR, front.y + Math.sin(a) * wheelR);
  }

  // Bike diamond frame
  ctx.moveTo(rear.x, rear.y);
  ctx.lineTo(bb.x, bb.y);
  ctx.lineTo(b.headBottom.x, b.headBottom.y);
  ctx.lineTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.seatCluster.x, b.seatCluster.y);
  ctx.closePath();
  ctx.moveTo(rear.x, rear.y);
  ctx.lineTo(b.seatCluster.x, b.seatCluster.y);
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(b.seatCluster.x, b.seatCluster.y);
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.saddleMid.x, b.saddleMid.y);
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.lineTo(b.saddleFront.x, b.saddleFront.y);
  ctx.moveTo(b.headBottom.x, b.headBottom.y);
  ctx.lineTo(front.x, front.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.lineTo(b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);

  // Avian reverse-joint legs (hip -> backward ankle -> pedal foot)
  ctx.moveTo(p.legLeft.hip.x, p.legLeft.hip.y);
  ctx.lineTo(p.legLeft.ankle.x, p.legLeft.ankle.y);
  ctx.lineTo(p.legLeft.foot.x, p.legLeft.foot.y);
  ctx.moveTo(p.legRight.hip.x, p.legRight.hip.y);
  ctx.lineTo(p.legRight.ankle.x, p.legRight.ankle.y);
  ctx.lineTo(p.legRight.foot.x, p.legRight.foot.y);

  // Pelican silhouette outline
  ctx.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
  ctx.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
  ctx.quadraticCurveTo(p.head.x + 8, p.crown.y - 2, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.lineTo(p.beakNail.x, p.beakNail.y);
  ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y, p.pouchMid.x, p.pouchMid.y + 8);
  ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 6, p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(p.neckMid.x + 12, p.neckMid.y - 4, p.breast.x + 20, p.breast.y - 14, p.breast.x + 12, p.breast.y + 6);
  ctx.bezierCurveTo(p.breast.x + 4, p.belly.y + 16, p.pelvis.x + 6, p.belly.y + 18, p.tailBase.x + 2, p.tailBase.y + 4);

  // Tail feathers & wing vector strokes
  for (const tip of p.tailFeathers) {
    ctx.moveTo(p.tailBase.x + 8, p.tailBase.y);
    ctx.lineTo(tip.x, tip.y);
  }
  ctx.moveTo(p.wingRight.shoulder.x, p.wingRight.shoulder.y);
  ctx.lineTo(p.wingRight.elbow.x, p.wingRight.elbow.y);
  ctx.lineTo(p.wingRight.hand.x, p.wingRight.hand.y);
  ctx.stroke();
}

function drawElectricTransitionOverlay(ctx, t, splitX) {
  const crossingT = SCENES[15]?.t0 ?? 95.0; // Exact 15 (Nosferatu) -> 16 (Oscilloscope) boundary
  const dist = Math.abs(t - crossingT);
  if (dist > 1.2) return;

  const strength = clamp(1 - dist / 1.2, 0, 1);
  const pulse = strength * (0.72 + 0.28 * Math.sin((t - crossingT) * 28));

  ctx.save();
  // STRICT RIGHT-SIDE CLIP: NEVER bleed green onto the left Nosferatu side!
  ctx.beginPath();
  ctx.rect(splitX, 0, LOGIC_MAX_X - splitX + 4, LOGIC_H);
  ctx.clip();

  // Subtle green CRT phosphor wash right behind the divider
  const edgeWash = ctx.createLinearGradient(splitX, 0, splitX + 180, 0);
  edgeWash.addColorStop(0, `rgba(57, 255, 20, ${(0.24 * strength).toFixed(3)})`);
  edgeWash.addColorStop(0.35, `rgba(57, 255, 20, ${(0.08 * strength).toFixed(3)})`);
  edgeWash.addColorStop(1, 'rgba(57, 255, 20, 0)');
  ctx.fillStyle = edgeWash;
  ctx.fillRect(splitX, 0, 180, LOGIC_H);

  // Phosphor persistence echo trails slightly trailing in time
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const echoes = [
    { dt: -0.11, ox: -14, alpha: 0.14, lw: 4.5, blur: 16 },
    { dt: -0.06, ox: -7, alpha: 0.28, lw: 3.4, blur: 12 },
    { dt: 0, ox: 0, alpha: 0.85, lw: 2.8, blur: 18 },
  ];
  for (const e of echoes) {
    const ePose = rig.computePose(t + e.dt, { centerX: CENTER_X + e.ox, groundY: GROUND_Y });
    ctx.strokeStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = e.blur;
    ctx.lineWidth = e.lw;
    ctx.globalAlpha = e.alpha * pulse;
    tracePelicanWireframe(ctx, ePose);
  }
  // White-hot CRT beam core pass
  const corePose = rig.computePose(t, { centerX: CENTER_X, groundY: GROUND_Y });
  ctx.strokeStyle = '#c8ffb8';
  ctx.shadowColor = '#39ff14';
  ctx.shadowBlur = 6;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.9 * pulse;
  tracePelicanWireframe(ctx, corePose);

  // Deterministic scanline sparks along the energized right edge of splitX
  ctx.strokeStyle = '#a8ff98';
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.72 * strength;
  for (let i = 0; i < 18; i++) {
    const h = Math.sin(t * 23 + i * 1.97) * 0.5 + 0.5;
    const y = (i / 18) * LOGIC_H + Math.sin(t * 17 + i * 3.1) * 18;
    const len = 8 + h * 34 * strength;
    ctx.beginPath();
    ctx.moveTo(splitX + 2, y);
    ctx.lineTo(splitX + 2 + len, y + (i % 2 === 0 ? -3 : 3));
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function buildPanelEnv(panel, t, local, dx, splitXLeft, splitXRight, screenSplitX, inThumb = false) {
  const meta = panel.meta;
  const mod = panel.mod;
  const beatInfo = makeBeatInfo(t);
  const animLocal =
    meta && meta.quantizedFps
      ? getQuantizedLocal(local, meta.quantizedFps, 0.45)
      : local;

  const rawPose = rig.computePose(t, { centerX: CENTER_X, groundY: GROUND_Y });
  let poseOpts = {};
  if (mod && typeof mod.getPoseOpts === 'function') {
    const res = mod.getPoseOpts(t, local, {
      t,
      local,
      animLocal,
      sceneDuration: SCENE_DUR,
      bar: beatInfo.bar,
      beat: beatInfo.beat,
      beatPhase: beatInfo.beatPhase,
      barPhase: beatInfo.barPhase,
      scrollDx: dx,
      scrollSpeed: SCROLL_SPEED,
      panelWidth: PANEL_WIDTH,
      minX: LOGIC_MIN_X,
      maxX: LOGIC_MAX_X,
      logicH: LOGIC_H,
      centerX: CENTER_X,
      groundY: GROUND_Y,
      scale: SCALE,
      rawPose,
      inThumb,
      kit,
      rig,
      beatInfo,
    });
    if (res && typeof res === 'object') poseOpts = res;
  }

  const pose = rig.computePose(t, {
    centerX: CENTER_X,
    groundY: GROUND_Y,
    ...poseOpts,
  });
  // Compensate stage ctx.translate(dx, 0) so the pelican stays centered at (500, 842)!
  rig.setPoseShiftX(pose, -dx);

  return {
    t,
    local,
    animLocal,
    sceneDuration: SCENE_DUR,
    bar: beatInfo.bar,
    beat: beatInfo.beat,
    beatPhase: beatInfo.beatPhase,
    barPhase: beatInfo.barPhase,
    scrollDx: dx,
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
    splitXLeft,
    splitXRight,
    screenSplitX,
    inThumb,
    kit,
    rig,
    beatInfo,
    scene: meta,
    scenesList: SCENES_LIST,
  };
}

function renderPanelClipped(ctx, panel, t, local, dx, clipLeft, clipRight, screenSplitX) {
  if (clipRight <= clipLeft) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(clipLeft, 0, clipRight - clipLeft, LOGIC_H);
  ctx.clip();

  // Reset transient drawing state before calling each independent scene
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.setLineDash([]);

  ctx.translate(dx, 0);
  const env = buildPanelEnv(
    panel,
    t,
    local,
    dx,
    LOGIC_MIN_X,
    LOGIC_MAX_X,
    screenSplitX,
    false
  );
  try {
    panel.mod.render(ctx, env);
  } catch (err) {
    console.error(`[PELICAN] render error in ${panel.id} @ t=${t.toFixed(3)}:`, err);
    ctx.fillStyle = '#241818';
    ctx.fillRect(LOGIC_MIN_X, 0, PANEL_WIDTH, LOGIC_H);
    ctx.fillStyle = '#f2c8c8';
    ctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Render error: ${panel.id}`, CENTER_X, 500);
  }
  ctx.restore();
}

function makePanelRef(index0Based) {
  if (index0Based < 0) {
    return { id: 'intro', meta: { id: 'intro', index: 0, zh: introScene.zh, en: introScene.en, era: introScene.era }, mod: introScene };
  }
  if (index0Based >= SCENE_COUNT) {
    return { id: 'outro', meta: { id: 'outro', index: 22, zh: outroScene.zh, en: outroScene.en, era: outroScene.era }, mod: outroScene };
  }
  const meta = SCENES[index0Based];
  const mod = SCENES_LIST[index0Based];
  return { id: meta.id, meta, mod };
}

function getActiveInfo(t) {
  if (t < INTRO_DUR) {
    return { kind: 'intro', index: 0, zh: introScene.zh, en: introScene.en, era: introScene.era };
  }
  const scenesEnd = INTRO_DUR + SCENE_COUNT * SCENE_DUR;
  if (t >= scenesEnd) {
    return { kind: 'outro', index: 22, zh: outroScene.zh, en: outroScene.en, era: outroScene.era };
  }
  const idx = Math.floor((t - INTRO_DUR) / SCENE_DUR);
  const meta = SCENES[clamp(idx, 0, SCENE_COUNT - 1)];
  return { kind: 'scene', index: meta.index, zh: meta.zh, en: meta.en, era: meta.era };
}

/**
 * Pure deterministic render at timestamp t (seconds, clamped 0..TOTAL_DUR).
 */
export function renderAt(rawT) {
  const t = clamp(Number.isFinite(rawT) ? rawT : 0, 0, TOTAL_DUR);
  currentTime = t;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Map logical 1777.78 x 1000 space onto physical 1920 x 1080 canvas
  ctx.scale(SCALE, SCALE);
  ctx.translate(-LOGIC_MIN_X, 0);

  // Subtle camera punch zoom on frame crossing strong beats
  const zoom = getCameraPunchZoom(t);
  if (zoom !== 1.0) {
    ctx.translate(CENTER_X, 500);
    ctx.scale(zoom, zoom);
    ctx.translate(-CENTER_X, -500);
  }

  const scenesEnd = INTRO_DUR + SCENE_COUNT * SCENE_DUR;
  let activeSplitX = null;
  let leftId = null;
  let rightId = null;

  if (t < INTRO_DUR) {
    // Intro: full frame 0..2s; Scene 1 slides in from right across 2..5s!
    const introPanel = makePanelRef(-1);
    if (t < 2.0) {
      renderPanelClipped(ctx, introPanel, t, t, 0, LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_MAX_X);
    } else {
      const splitX = CENTER_X + SCROLL_SPEED * (INTRO_DUR - t);
      const dxIntro = SCROLL_SPEED * (2.0 - t);
      const dx1 = SCROLL_SPEED * (INTRO_DUR + 3.0 - t);
      const scene1Panel = makePanelRef(0);
      renderPanelClipped(ctx, introPanel, t, t, dxIntro, LOGIC_MIN_X, splitX, splitX);
      renderPanelClipped(ctx, scene1Panel, t, t - INTRO_DUR, dx1, splitX, LOGIC_MAX_X, splitX);
      activeSplitX = splitX;
      leftId = introPanel.id;
      rightId = scene1Panel.id;
    }
  } else if (t < scenesEnd) {
    const idx = Math.floor((t - INTRO_DUR) / SCENE_DUR);
    const sceneMeta = SCENES[idx];
    const local = t - sceneMeta.t0; // [0, 6)
    const dx = SCROLL_SPEED * (3.0 - local);
    const currPanel = makePanelRef(idx);

    if (local < 3.0) {
      // Left neighbor is prev (or Intro for Scene 1)
      const splitX = LOGIC_MIN_X + dx;
      const prevPanel = makePanelRef(idx - 1);
      const dxPrev = dx - PANEL_WIDTH;
      const localPrev = idx === 0 ? INTRO_DUR + local : local + SCENE_DUR;
      renderPanelClipped(ctx, prevPanel, t, localPrev, dxPrev, LOGIC_MIN_X, splitX, splitX);
      renderPanelClipped(ctx, currPanel, t, local, dx, splitX, LOGIC_MAX_X, splitX);
      activeSplitX = splitX;
      leftId = prevPanel.id;
      rightId = currPanel.id;
    } else {
      // Right neighbor is next (or Outro for Scene 21)
      const splitX = LOGIC_MAX_X + dx;
      const nextPanel = makePanelRef(idx + 1);
      const dxNext = dx + PANEL_WIDTH;
      const localNext = local - SCENE_DUR;
      renderPanelClipped(ctx, currPanel, t, local, dx, LOGIC_MIN_X, splitX, splitX);
      renderPanelClipped(ctx, nextPanel, t, localNext, dxNext, splitX, LOGIC_MAX_X, splitX);
      activeSplitX = splitX;
      leftId = currPanel.id;
      rightId = nextPanel.id;
    }
  } else {
    // Outro (131..143s): Scene 21 exits left across 131..134s; full gallery wall 134..143s
    const local = t - scenesEnd; // [0, 12]
    const outroPanel = makePanelRef(SCENE_COUNT);
    if (local < 3.0) {
      const dxOutro = SCROLL_SPEED * (3.0 - local);
      const splitX = CENTER_X - SCROLL_SPEED * local;
      const scene21Panel = makePanelRef(SCENE_COUNT - 1);
      const dx21 = dxOutro - PANEL_WIDTH;
      renderPanelClipped(ctx, scene21Panel, t, SCENE_DUR + local, dx21, LOGIC_MIN_X, splitX, splitX);
      renderPanelClipped(ctx, outroPanel, t, local, dxOutro, splitX, LOGIC_MAX_X, splitX);
      activeSplitX = splitX;
      leftId = scene21Panel.id;
      rightId = outroPanel.id;
    } else {
      renderPanelClipped(ctx, outroPanel, t, local, 0, LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_MIN_X);
    }
  }

  // Special 15 -> 16 (Nosferatu -> Oscilloscope) electric green silhouette overlay,
  // strictly clipped to the RIGHT side of splitX!
  const isElectricCrossing = leftId === 'nosferatu' && rightId === 'oscilloscope';
  if (activeSplitX !== null) {
    if (isElectricCrossing) {
      drawElectricTransitionOverlay(ctx, t, activeSplitX);
    }
    const crossingT = SCENES[15]?.t0 ?? 95.0;
    const electricStrength = isElectricCrossing ? clamp(1 - Math.abs(t - crossingT) / 1.0, 0, 1) : 0;
    drawFrameDivider(ctx, activeSplitX, t, {
      isElectric: isElectricCrossing,
      electricStrength,
    });
  }

  ctx.restore();
  syncUI(t);
}

/**
 * Render an isolated scene directly for inspection tools (zero crossing divider).
 */
export function renderScenePreview(index1Based, local = 3.0) {
  const idx = clamp(Math.floor(index1Based) - 1, 0, SCENE_COUNT - 1);
  const meta = SCENES[idx];
  const panel = makePanelRef(idx);
  const clampedLocal = clamp(local, 0, SCENE_DUR);
  const t = meta.t0 + clampedLocal;
  const dx = 0;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0f14';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.scale(SCALE, SCALE);
  ctx.translate(-LOGIC_MIN_X, 0);
  renderPanelClipped(ctx, panel, t, clampedLocal, dx, LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_MAX_X);
  ctx.restore();
  return { index: meta.index, id: meta.id, t, local: clampedLocal };
}

// ---------- UI Control Bar & Audio ----------

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getEl(...ids) {
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) return el;
  }
  return null;
}

const ui = {
  bar: getEl('controls', 'control-bar'),
  playBtn: getEl('btn-play', 'play-btn', 'playBtn'),
  scrubber: getEl('scrubber', 'timeline', 'seek-bar'),
  eraLabel: getEl('era-label', 'eraLabel', 'scene-label'),
  eraSub: getEl('era-sub', 'eraSub'),
  timeLabel: getEl('timecode', 'time-label', 'timeLabel'),
  muteBtn: getEl('btn-mute', 'mute-btn', 'muteBtn'),
  recordBtn: getEl('btn-record', 'record-btn', 'recordBtn', 'export-btn'),
  recordLabel: getEl('record-label', 'recordLabel'),
  recordStatus: getEl('record-status', 'recordStatus', 'export-status'),
};

function syncUI(t) {
  if (IS_HEADLESS) return;
  if (ui.scrubber && document.activeElement !== ui.scrubber) {
    ui.scrubber.max = String(TOTAL_DUR);
    ui.scrubber.step = '0.01';
    ui.scrubber.value = String(t);
  }
  if (ui.timeLabel) {
    ui.timeLabel.textContent = `${formatTime(t)} / ${formatTime(TOTAL_DUR)}`;
  }
  if (ui.eraLabel) {
    const info = getActiveInfo(t);
    if (info.kind === 'scene') {
      const num = String(info.index).padStart(2, '0');
      ui.eraLabel.textContent = `${num} · ${info.zh}`;
      if (ui.eraSub) ui.eraSub.textContent = `${info.en} · ${info.era}`;
    } else {
      ui.eraLabel.textContent = info.zh;
      if (ui.eraSub) ui.eraSub.textContent = `${info.en} · ${info.era}`;
    }
  }
  if (ui.playBtn) {
    ui.playBtn.classList.toggle('playing', isPlaying);
    ui.playBtn.setAttribute('aria-pressed', String(isPlaying));
  }
  if (ui.muteBtn && audioEngine) {
    const muted = audioEngine.isMuted();
    ui.muteBtn.classList.toggle('muted', muted);
    ui.muteBtn.setAttribute('aria-pressed', String(muted));
  }
  if (ui.recordBtn) {
    ui.recordBtn.classList.toggle('recording', isRecording);
  }
  if (isRecording && ui.recordStatus) {
    const pct = Math.round((t / TOTAL_DUR) * 100);
    ui.recordStatus.textContent = `录制中 ${pct}% · ${formatTime(t)} / ${formatTime(TOTAL_DUR)}`;
  }
}

function ensureAudio() {
  if (IS_HEADLESS) return null;
  if (!audioEngine) {
    audioEngine = createAudioEngine();
  }
  return audioEngine;
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function tick(now) {
  if (!isPlaying) return;
  const elapsed = (now - playStartPerf) / 1000;
  const nextT = playStartTime + elapsed;
  if (nextT >= TOTAL_DUR) {
    renderAt(TOTAL_DUR);
    pause();
    if (isRecording) stopRecording();
    return;
  }
  renderAt(nextT);
  rafId = requestAnimationFrame(tick);
}

async function play(fromT = currentTime) {
  const startT = clamp(fromT >= TOTAL_DUR - 0.05 ? 0 : fromT, 0, TOTAL_DUR);
  const eng = ensureAudio();
  if (eng) {
    try {
      await eng.resume();
      eng.start(startT);
    } catch (err) {
      console.warn('[PELICAN] audio start warning:', err);
    }
  }
  playStartTime = startT;
  playStartPerf = performance.now();
  isPlaying = true;
  renderAt(startT);
  stopLoop();
  rafId = requestAnimationFrame(tick);
}

function pause() {
  isPlaying = false;
  stopLoop();
  if (audioEngine) audioEngine.pause();
  syncUI(currentTime);
}

function setTime(t) {
  const nextT = clamp(t, 0, TOTAL_DUR);
  if (isPlaying) {
    playStartTime = nextT;
    playStartPerf = performance.now();
    if (audioEngine) audioEngine.seek(nextT);
  }
  renderAt(nextT);
}

function toggleMute() {
  const eng = ensureAudio();
  if (!eng) return;
  eng.setMuted(!eng.isMuted());
  syncUI(currentTime);
}

function pickRecorderMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

function stopRecording() {
  if (recordStopTimer) {
    clearTimeout(recordStopTimer);
    recordStopTimer = null;
  }
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

async function toggleRecording() {
  if (isRecording) {
    pause();
    stopRecording();
    return;
  }

  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    if (ui.recordStatus) ui.recordStatus.textContent = '当前浏览器不支持 WebM 录制';
    return;
  }

  const eng = ensureAudio();
  if (eng) {
    try {
      await eng.resume();
    } catch (err) {
      console.warn('[PELICAN] audio resume warning before record:', err);
    }
  }

  const recFps = Number(params.get('recfps')) === 60 ? 60 : 30;
  const videoStream = canvas.captureStream(recFps);
  const tracks = [...videoStream.getVideoTracks()];
  if (eng && typeof eng.getMediaStream === 'function') {
    const audioStream = eng.getMediaStream();
    if (audioStream) {
      tracks.push(...audioStream.getAudioTracks());
    }
  }
  const combinedStream = new MediaStream(tracks);
  const mimeType = pickRecorderMimeType();
  const options = mimeType
    ? { mimeType, videoBitsPerSecond: 12_000_000, audioBitsPerSecond: 192_000 }
    : { videoBitsPerSecond: 12_000_000 };

  recordingChunks = [];
  mediaRecorder = new MediaRecorder(combinedStream, options);

  mediaRecorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) recordingChunks.push(ev.data);
  };

  mediaRecorder.onstop = () => {
    isRecording = false;
    const blob = new Blob(recordingChunks, { type: mimeType || 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pelican-test.webm';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    if (ui.recordLabel) ui.recordLabel.textContent = '录制并导出 WebM';
    else if (ui.recordBtn) ui.recordBtn.textContent = '录制并导出 WebM';
    if (ui.recordBtn) ui.recordBtn.classList.remove('recording');
    if (ui.recordStatus) ui.recordStatus.textContent = '已导出 pelican-test.webm';
  };

  isRecording = true;
  if (ui.recordLabel) ui.recordLabel.textContent = '停止并保存';
  else if (ui.recordBtn) ui.recordBtn.textContent = '停止并保存';
  if (ui.recordBtn) ui.recordBtn.classList.add('recording');
  if (ui.recordStatus) ui.recordStatus.textContent = '准备录制…';

  mediaRecorder.start(250);
  await play(0);

  // Hard safety stop slightly past TOTAL_DUR in case tab throttling skips final rAF
  recordStopTimer = setTimeout(() => {
    if (isRecording) {
      pause();
      stopRecording();
    }
  }, (TOTAL_DUR + 1.0) * 1000);
}

if (IS_HEADLESS) {
  document.documentElement.classList.add('headless');
  document.body.classList.add('headless');
  if (ui.bar) ui.bar.style.display = 'none';
} else {
  if (ui.playBtn) {
    ui.playBtn.addEventListener('click', () => {
      if (isPlaying) pause();
      else play(currentTime);
    });
  }
  if (ui.scrubber) {
    ui.scrubber.max = String(TOTAL_DUR);
    ui.scrubber.step = '0.01';
    ui.scrubber.addEventListener('input', (e) => {
      setTime(parseFloat(e.target.value) || 0);
    });
  }
  if (ui.muteBtn) {
    ui.muteBtn.addEventListener('click', toggleMute);
  }
  if (ui.recordBtn) {
    ui.recordBtn.addEventListener('click', toggleRecording);
  }

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying) pause();
      else play(currentTime);
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      setTime(currentTime + (e.shiftKey ? 0.5 : 2.0));
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      setTime(currentTime - (e.shiftKey ? 0.5 : 2.0));
    } else if (e.code === 'KeyM') {
      toggleMute();
    }
  });
}

// Public deterministic hooks for tools/shot.mjs, tools/sheet.mjs & tools/render-mp4.mjs
window.renderAt = renderAt;
window.PELICAN_STAGE = {
  renderAt,
  renderScenePreview,
  setTime,
  getCurrentTime: () => currentTime,
  getCrossingTimes: () => [...CROSSING_TIMES],
  getMeta: () => ({
    title: '《鹈鹕测试》',
    width: VIEW_W,
    height: VIEW_H,
    logicH: LOGIC_H,
    scale: SCALE,
    panelWidth: PANEL_WIDTH,
    logicMinX: LOGIC_MIN_X,
    logicMaxX: LOGIC_MAX_X,
    centerX: CENTER_X,
    groundY: GROUND_Y,
    introDur: INTRO_DUR,
    sceneDur: SCENE_DUR,
    outroDur: OUTRO_DUR,
    sceneCount: SCENE_COUNT,
    totalDur: TOTAL_DUR,
    scrollSpeed: SCROLL_SPEED,
    scenes: SCENES,
    crossingTimes: [...CROSSING_TIMES],
  }),
};
window.PELICAN_AUDIO = Object.assign(window.PELICAN_AUDIO || {}, {
  createAudioEngine,
  renderOfflineAudio,
});

// Initial deterministic frame draw
renderAt(currentTime);
