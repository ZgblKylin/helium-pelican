// Scene 18: 早期聊天窗口 / Early Chat Window / 2000s
// Fictional Y2K desktop + "PeliChat 2004" instant messenger (zero real MSN/QQ/ICQ/Windows logos).
// Half-pinned two-stage scroll (pinnedMode: 'half'):
//   - local < 3.0 : world scroll-in so the chat window & GIF bubble glide into viewport center
//   - local >= 3.0: immediately pin entire desktop, window, messages, shake & GIF pelican in place
//     (ctx.translate(-env.scrollDx, 0) + env.rawPose); zero jump at local = 3.0 where scrollDx = 0.
// Animated 256-color Bayer-dithered retro GIF bubble at 10fps (env.animLocal).
// Window nudge shake synced to audio/engine.js nudges at local = 1.0, 2.0, 3.0, 4.0, 5.0.
// Zero Math.random().

import {
  GROUND_Y,
  LOGIC_H,
  LOGIC_MAX_X,
  LOGIC_MIN_X,
  SCROLL_SPEED,
  WHEEL_R,
} from '../beat.js';
import {
  clamp,
  createOrderedDitherPattern,
  drawTitleCard,
  safeRoundRect,
} from '../kit/index.js';

const FONT_UI = '"Tahoma", "Microsoft YaHei", "Segoe UI", "SimSun", sans-serif';
const FONT_MONO = '"Consolas", "Courier New", monospace';

// Nudge SFX timestamps matching audio/engine.js lines 863-866.
const NUDGE_TIMES = [1.0, 2.0, 3.0, 4.0, 5.0];

// Messenger window geometry in centered (dx = 0) logical coordinates.
const WIN_X = -250;
const WIN_Y = 132;
const WIN_W = 1500;
const WIN_H = 816; // bottom 948, clear above taskbar 958..1000

const SIDEBAR_X = 978;
const SIDEBAR_W = 256;

const CHAT_X = -232;
const CHAT_Y = 252;
const CHAT_W = 1196;
const CHAT_H = 626; // bottom 878

// Shared animated GIF frame inside the chat message bubble (centered cleanly at x = 500!).
const GIF_X = 40;
const GIF_Y = 458;
const GIF_W = 920;
const GIF_H = 408; // ground 842 sits 24px above bottom; crown 577 sits 119px below top
const GIF_BUF_SCALE = 0.5; // crisp 2x chunky early-web GIF pixels (460x204)
const GIF_BUF_W = Math.round(GIF_W * GIF_BUF_SCALE);
const GIF_BUF_H = Math.round(GIF_H * GIF_BUF_SCALE);

const SPRITE_W = 156;
const SPRITE_H = 152;
const SPRITE_ANCHOR_X = 78;
const SPRITE_ANCHOR_Y = 138;

let cachedGif = null;
let cachedSprite = null;
let cachedPatterns = null;

function makeOffscreen(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
}

function getGifBuffer() {
  if (!cachedGif) {
    const c = makeOffscreen(GIF_BUF_W, GIF_BUF_H);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    cachedGif = { canvas: c, ctx: g };
  }
  return cachedGif;
}

function getSpriteBuffer() {
  if (!cachedSprite) {
    const c = makeOffscreen(SPRITE_W, SPRITE_H);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    cachedSprite = { canvas: c, ctx: g };
  }
  return cachedSprite;
}

function getDitherPatterns(ctx) {
  if (!cachedPatterns) {
    const skyD1 = createOrderedDitherPattern({ level: 0.35, scale: 1, color: '#4d7ed0' });
    const skyD2 = createOrderedDitherPattern({ level: 0.5, scale: 1, color: '#78ace8' });
    const skyD3 = createOrderedDitherPattern({ level: 0.35, scale: 1, color: '#aad4f6' });
    const skyD4 = createOrderedDitherPattern({ level: 0.45, scale: 1, color: '#f6d4b8' });
    const hillD = createOrderedDitherPattern({ level: 0.3, scale: 1, color: '#2b6a38' });
    const roadD = createOrderedDitherPattern({ level: 0.25, scale: 1, color: '#606878' });
    cachedPatterns = {
      skyD1: ctx.createPattern(skyD1, 'repeat'),
      skyD2: ctx.createPattern(skyD2, 'repeat'),
      skyD3: ctx.createPattern(skyD3, 'repeat'),
      skyD4: ctx.createPattern(skyD4, 'repeat'),
      hillD: ctx.createPattern(hillD, 'repeat'),
      roadD: ctx.createPattern(roadD, 'repeat'),
    };
  }
  return cachedPatterns;
}

/**
 * Decayed sinusoidal IM "Nudge!" shake synced to audio/engine.js.
 * Equals EXACTLY (0, 0) at each nudge onset dt = 0 (including local = 3.0!).
 */
function getNudgeShake(local) {
  let sx = 0;
  let sy = 0;
  let flash = 0;
  for (let i = 0; i < NUDGE_TIMES.length; i++) {
    const nt = NUDGE_TIMES[i];
    const dt = local - nt;
    if (dt >= 0 && dt < 0.44) {
      const env = Math.exp(-dt * 8.2);
      sx += Math.sin(dt * 62) * env * 15;
      sy += Math.sin(dt * 48) * Math.exp(-dt * 9.5) * 7.5;
      flash = Math.max(flash, env);
    }
  }
  return { x: sx, y: sy, flash };
}

function drawBevelRect(ctx, x, y, w, h, light = '#f2f7fc', dark = '#4f688c', fill = null, lineW = 1.5) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  ctx.lineWidth = lineW;
  ctx.strokeStyle = light;
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();

  ctx.strokeStyle = dark;
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.stroke();
}

// ---------- Y2K Desktop Wallpaper, Icons & Taskbar (generous bleed) ----------

function drawDesktopWallpaper(ctx, animLocal) {
  const bx0 = LOGIC_MIN_X - 720;
  const bw = LOGIC_MAX_X - LOGIC_MIN_X + 1440;

  // Classic Y2K sunlit azure sky gradient
  const sky = ctx.createLinearGradient(0, -60, 0, 680);
  sky.addColorStop(0, '#1e5aa8');
  sky.addColorStop(0.32, '#428cd6');
  sky.addColorStop(0.68, '#88c2f0');
  sky.addColorStop(1, '#d8ecfc');
  ctx.fillStyle = sky;
  ctx.fillRect(bx0, -60, bw, 760);

  // Soft puffy cirrus clouds drifting mildly
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  const cShift = animLocal * 12;
  const clouds = [
    { x: -340, y: 140, rx: 190, ry: 44 },
    { x: 240, y: 82, rx: 240, ry: 52 },
    { x: 980, y: 160, rx: 210, ry: 46 },
    { x: 1520, y: 112, rx: 180, ry: 38 },
  ];
  for (const c of clouds) {
    ctx.beginPath();
    ctx.ellipse(c.x - cShift, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(c.x - cShift + c.rx * 0.4, c.y + 12, c.rx * 0.6, c.ry * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling serene Y2K meadow hills (original curves)
  const backHill = ctx.createLinearGradient(0, 560, 0, 960);
  backHill.addColorStop(0, '#7cc048');
  backHill.addColorStop(1, '#3b7e28');
  ctx.fillStyle = backHill;
  ctx.beginPath();
  ctx.moveTo(bx0, 1080);
  ctx.lineTo(bx0, 620);
  ctx.bezierCurveTo(-180, 520, 420, 700, 980, 570);
  ctx.bezierCurveTo(1380, 490, 1780, 630, bx0 + bw, 610);
  ctx.lineTo(bx0 + bw, 1080);
  ctx.closePath();
  ctx.fill();

  const frontHill = ctx.createLinearGradient(0, 660, 0, 1020);
  frontHill.addColorStop(0, '#62aa36');
  frontHill.addColorStop(0.5, '#3b7e22');
  frontHill.addColorStop(1, '#265616');
  ctx.fillStyle = frontHill;
  ctx.beginPath();
  ctx.moveTo(bx0, 1080);
  ctx.lineTo(bx0, 740);
  ctx.bezierCurveTo(40, 650, 540, 760, 1180, 680);
  ctx.bezierCurveTo(1560, 635, 1840, 720, bx0 + bw, 700);
  ctx.lineTo(bx0 + bw, 1080);
  ctx.closePath();
  ctx.fill();

  // Fictional desktop shortcut icons on far left & far right edges
  drawDesktopIcon(ctx, -334, 178, 'folder', '我的文档');
  drawDesktopIcon(ctx, -334, 290, 'globe', '拨号网络');
  drawDesktopIcon(ctx, -334, 402, 'image', 'pelican.gif');
  drawDesktopIcon(ctx, -334, 514, 'bin', '回收站');

  drawDesktopIcon(ctx, 1300, 178, 'chat', 'PeliChat');
  drawDesktopIcon(ctx, 1300, 290, 'music', 'MIDI铃声');
}

function drawDesktopIcon(ctx, cx, cy, kind, label) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'folder') {
    ctx.fillStyle = '#e8c058';
    ctx.strokeStyle = '#785614';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-19, -12, 38, 28);
    ctx.strokeRect(-19, -12, 38, 28);
    ctx.fillStyle = '#f8dc80';
    ctx.fillRect(-19, -17, 16, 7);
    ctx.strokeRect(-19, -17, 16, 7);
  } else if (kind === 'globe') {
    const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, 18);
    g.addColorStop(0, '#9cf0ff');
    g.addColorStop(1, '#1e68b4');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#103c70';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 17, 0, 0, Math.PI * 2);
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();
  } else if (kind === 'image') {
    ctx.fillStyle = '#f4f8fc';
    ctx.strokeStyle = '#486080';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-17, -19, 34, 38);
    ctx.strokeRect(-17, -19, 34, 38);
    ctx.fillStyle = '#6ea8e8';
    ctx.fillRect(-12, -13, 24, 18);
    ctx.fillStyle = '#4a9840';
    ctx.fillRect(-12, -1, 24, 6);
    ctx.fillStyle = '#f8dc68';
    ctx.beginPath();
    ctx.arc(5, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'bin') {
    ctx.fillStyle = '#c8d6e6';
    ctx.strokeStyle = '#485c74';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.lineTo(13, -12);
    ctx.lineTo(10, 16);
    ctx.lineTo(-10, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8f0f8';
    ctx.fillRect(-15, -16, 30, 5);
    ctx.strokeRect(-15, -16, 30, 5);
  } else if (kind === 'chat') {
    ctx.fillStyle = '#f4f9ff';
    ctx.strokeStyle = '#285ca8';
    ctx.lineWidth = 2;
    safeRoundRect(ctx, -18, -14, 36, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3c88e0';
    ctx.fillRect(-10, -5, 20, 3);
    ctx.fillRect(-10, 1, 12, 3);
  } else {
    ctx.fillStyle = '#5090e0';
    ctx.strokeStyle = '#204478';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-6, 8, 6, 0, Math.PI * 2);
    ctx.arc(8, 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -13, 4, 21);
    ctx.fillRect(10, -16, 4, 21);
    ctx.fillRect(-2, -15, 16, 5);
  }

  ctx.font = `600 13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fillText(label, 1, 25);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, 0, 24);
  ctx.restore();
}

function drawTaskbar(ctx, animLocal, nudgeFlash) {
  const bx0 = LOGIC_MIN_X - 720;
  const bw = LOGIC_MAX_X - LOGIC_MIN_X + 1440;
  const y = 958;
  const h = LOGIC_H - y;

  const bar = ctx.createLinearGradient(0, y, 0, LOGIC_H);
  bar.addColorStop(0, '#5a94e4');
  bar.addColorStop(0.12, '#2d6ac8');
  bar.addColorStop(0.88, '#1e50a6');
  bar.addColorStop(1, '#14387c');
  ctx.fillStyle = bar;
  ctx.fillRect(bx0, y, bw, h);

  // Glossy top rim
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(bx0, y, bw, 2);

  // Fictional rounded Start pill (simple 4-dot geometric emblem, zero OS trademarks!)
  const startX = LOGIC_MIN_X;
  const startGrad = ctx.createLinearGradient(0, y, 0, LOGIC_H);
  startGrad.addColorStop(0, '#5bc45c');
  startGrad.addColorStop(0.5, '#349c36');
  startGrad.addColorStop(1, '#1e6e20');
  ctx.fillStyle = startGrad;
  safeRoundRect(ctx, startX - 10, y, 134, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#184c1a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Simple 4-circle geometric brand dot cluster
  const dotColors = ['#fff6a0', '#a8f8ff', '#ffd2b8', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = dotColors[i];
    ctx.beginPath();
    ctx.arc(startX + 18 + (i % 2) * 8, y + 17 + Math.floor(i / 2) * 8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `italic 700 18px ${FONT_UI}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('开始', startX + 36, y + h * 0.5 + 1);

  // Active taskbar button for PeliChat 2004 (flashes warm amber during window nudge!)
  const btnX = startX + 148;
  ctx.fillStyle = nudgeFlash > 0.2 ? '#e69828' : '#1b4790';
  safeRoundRect(ctx, btnX, y + 6, 260, h - 12, 4);
  ctx.fill();
  ctx.strokeStyle = nudgeFlash > 0.2 ? '#ffe6a8' : '#6aa4f0';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#f2f7ff';
  ctx.font = `600 14px ${FONT_UI}`;
  ctx.fillText('PeliChat - 小鹈 (正在输入)', btnX + 14, y + h * 0.5 + 1);

  // System tray (right)
  const trayW = 160;
  const trayX = LOGIC_MAX_X - trayW;
  const trayGrad = ctx.createLinearGradient(0, y, 0, LOGIC_H);
  trayGrad.addColorStop(0, '#1798e6');
  trayGrad.addColorStop(1, '#0e66b4');
  ctx.fillStyle = trayGrad;
  ctx.fillRect(trayX, y, trayW + 720, h);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(trayX, y, 2, h);

  // Tiny fictional network blink LED
  const blink = Math.floor(animLocal * 4) % 2 === 0;
  ctx.fillStyle = blink ? '#58ff70' : '#1d6c34';
  ctx.fillRect(trayX + 16, y + 16, 10, 10);
  ctx.strokeStyle = '#0c3048';
  ctx.strokeRect(trayX + 16, y + 16, 10, 10);

  // Speaker triangle glyph
  ctx.fillStyle = '#d8e8f8';
  ctx.beginPath();
  ctx.moveTo(trayX + 38, y + 18);
  ctx.lineTo(trayX + 43, y + 18);
  ctx.lineTo(trayX + 49, y + 13);
  ctx.lineTo(trayX + 49, y + 29);
  ctx.lineTo(trayX + 43, y + 24);
  ctx.lineTo(trayX + 38, y + 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `600 15px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText('20:14', LOGIC_MAX_X - 24, y + h * 0.5 + 1);
}

// ---------- 256-Color Bayer-Dithered Animated Retro GIF ----------

function drawGifPelicanSprite(destCtx, pose, destCenterX, destGroundY, outScale = 1, outlineAlpha = 1) {
  const { canvas: sCanvas, ctx: sCtx } = getSpriteBuffer();
  sCtx.clearRect(0, 0, SPRITE_W, SPRITE_H);

  const originX = pose.centerX;
  const originY = pose.groundY + pose.jumpY;
  const sx = (wx) => SPRITE_ANCHOR_X + (wx - originX) * GIF_BUF_SCALE;
  const sy = (wy) => SPRITE_ANCHOR_Y + (wy - originY) * GIF_BUF_SCALE;

  const b = pose.bike;
  const p = pose.pelican;
  const wr = pose.wheelR * GIF_BUF_SCALE;

  // Helper jagged retro stroke
  const line = (x0, y0, x1, y1, col, w) => {
    sCtx.strokeStyle = col;
    sCtx.lineWidth = w;
    sCtx.lineCap = 'butt';
    sCtx.beginPath();
    sCtx.moveTo(Math.round(x0), Math.round(y0));
    sCtx.lineTo(Math.round(x1), Math.round(y1));
    sCtx.stroke();
  };

  // 1. Far pedal & leg
  line(sx(b.bb.x), sy(b.bb.y), sx(b.pedalLeft.x), sy(b.pedalLeft.y), '#5c6678', 2);
  line(sx(p.legLeft.hip.x), sy(p.legLeft.hip.y), sx(p.legLeft.ankle.x), sy(p.legLeft.ankle.y), '#a66224', 3);
  line(sx(p.legLeft.ankle.x), sy(p.legLeft.ankle.y), sx(p.legLeft.foot.x), sy(p.legLeft.foot.y), '#a66224', 2.5);

  // 2. Far wing
  sCtx.fillStyle = '#bcc8d8';
  sCtx.beginPath();
  sCtx.moveTo(sx(p.wingLeft.shoulder.x), sy(p.wingLeft.shoulder.y));
  sCtx.lineTo(sx(p.wingLeft.elbow.x), sy(p.wingLeft.elbow.y));
  sCtx.lineTo(sx(p.wingLeft.hand.x), sy(p.wingLeft.hand.y));
  sCtx.lineTo(sx(p.wingLeft.shoulder.x - 10), sy(p.wingLeft.shoulder.y + 18));
  sCtx.closePath();
  sCtx.fill();

  // 3. Wheels (12 spokes for crisp 2000s web GIF read)
  for (const hub of [b.rearHub, b.frontHub]) {
    const cx = sx(hub.x);
    const cy = sy(hub.y);
    sCtx.strokeStyle = '#202634';
    sCtx.lineWidth = 4;
    sCtx.beginPath();
    sCtx.arc(cx, cy, wr - 1.5, 0, Math.PI * 2);
    sCtx.stroke();
    sCtx.strokeStyle = '#c4d0dc';
    sCtx.lineWidth = 1.5;
    sCtx.beginPath();
    sCtx.arc(cx, cy, wr - 3.5, 0, Math.PI * 2);
    sCtx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = pose.wheelAngle + (i / 12) * Math.PI * 2;
      line(cx, cy, cx + Math.cos(a) * (wr - 4), cy + Math.sin(a) * (wr - 4), i % 3 === 0 ? '#78889c' : '#b8c4d4', 1);
    }
    sCtx.fillStyle = '#f0b838';
    sCtx.fillRect(Math.round(cx + Math.cos(pose.wheelAngle) * (wr - 5) - 1), Math.round(cy + Math.sin(pose.wheelAngle) * (wr - 5) - 1), 3, 3);
    sCtx.fillStyle = '#283040';
    sCtx.beginPath();
    sCtx.arc(cx, cy, 3, 0, Math.PI * 2);
    sCtx.fill();
  }

  // 4. Chain & classic Y2K cobalt-teal bicycle frame
  line(sx(b.rearHub.x), sy(b.rearHub.y + 6), sx(b.bb.x), sy(b.bb.y + 11), '#303846', 1.4);
  line(sx(b.rearHub.x), sy(b.rearHub.y - 6), sx(b.bb.x), sy(b.bb.y - 11), '#303846', 1.4);
  sCtx.fillStyle = '#b4c0d0';
  sCtx.beginPath();
  sCtx.arc(sx(b.bb.x), sy(b.bb.y), 5.5, 0, Math.PI * 2);
  sCtx.fill();

  const frame = '#2872b8';
  const hi = '#78b8f4';
  line(sx(b.rearHub.x), sy(b.rearHub.y), sx(b.bb.x), sy(b.bb.y), frame, 3);
  line(sx(b.rearHub.x), sy(b.rearHub.y), sx(b.seatCluster.x), sy(b.seatCluster.y), frame, 2.5);
  line(sx(b.bb.x), sy(b.bb.y), sx(b.seatCluster.x), sy(b.seatCluster.y), frame, 3);
  line(sx(b.seatCluster.x), sy(b.seatCluster.y), sx(b.headTop.x), sy(b.headTop.y), frame, 3);
  line(sx(b.seatCluster.x), sy(b.seatCluster.y) - 1, sx(b.headTop.x), sy(b.headTop.y) - 1, hi, 1);
  line(sx(b.bb.x), sy(b.bb.y), sx(b.headBottom.x), sy(b.headBottom.y), frame, 3);
  line(sx(b.headTop.x), sy(b.headTop.y), sx(b.headBottom.x), sy(b.headBottom.y), frame, 3.5);
  line(sx(b.headBottom.x), sy(b.headBottom.y), sx(b.frontHub.x), sy(b.frontHub.y), frame, 2.8);

  line(sx(b.seatCluster.x), sy(b.seatCluster.y), sx(b.seatPostTop.x), sy(b.seatPostTop.y), '#c8d4e0', 2);
  line(sx(b.saddleRear.x), sy(b.saddleRear.y), sx(b.saddleFront.x), sy(b.saddleFront.y), '#5c3c24', 4);
  line(sx(b.headTop.x), sy(b.headTop.y), sx(b.stemTop.x), sy(b.stemTop.y), '#c8d4e0', 2);
  line(sx(b.stemTop.x), sy(b.stemTop.y), sx(b.handlebarGrip.x), sy(b.handlebarGrip.y), '#c8d4e0', 2.4);
  line(sx(b.handlebarGrip.x), sy(b.handlebarGrip.y), sx(b.handlebarTip.x), sy(b.handlebarTip.y), '#5c3c24', 3);

  // 5. Tail feathers
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    line(sx(p.tailBase.x + 10), sy(p.tailBase.y + (i - 1.5) * 4), sx(tip.x), sy(tip.y), i < 2 ? '#f4f6fa' : '#c0ccd8', 3.5);
  }

  // 6. Pelican body, S-neck & head with Bayer dither shading
  const traceBody = () => {
    sCtx.beginPath();
    sCtx.moveTo(sx(p.tailBase.x + 2), sy(p.tailBase.y + 4));
    sCtx.bezierCurveTo(sx(p.back.x - 10), sy(p.back.y - 4), sx(p.shoulder.x - 8), sy(p.shoulder.y - 8), sx(p.neckBase.x - 8), sy(p.neckBase.y - 6));
    sCtx.bezierCurveTo(sx(p.neckMid.x - 22), sy(p.neckMid.y + 12), sx(p.head.x - 22), sy(p.head.y + 2), sx(p.crown.x - 4), sy(p.crown.y + 2));
    sCtx.lineTo(sx(p.crestTips[0].x), sy(p.crestTips[0].y));
    sCtx.lineTo(sx(p.crown.x + 2), sy(p.crown.y + 3));
    sCtx.quadraticCurveTo(sx(p.head.x + 6), sy(p.head.y - 14), sx(p.beakBaseTop.x), sy(p.beakBaseTop.y));
    sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
    sCtx.bezierCurveTo(sx(p.neckMid.x + 14), sy(p.neckMid.y + 4), sx(p.breast.x + 18), sy(p.breast.y - 18), sx(p.breast.x + 8), sy(p.breast.y + 10));
    sCtx.bezierCurveTo(sx(p.belly.x + 20), sy(p.belly.y + 24), sx(p.pelvis.x - 10), sy(p.pelvis.y + 18), sx(p.tailBase.x + 4), sy(p.tailBase.y + 14));
    sCtx.closePath();
  };
  traceBody();
  sCtx.fillStyle = '#f8f8f4';
  sCtx.fill();

  sCtx.save();
  traceBody();
  sCtx.clip();
  // Classic checkerboard 256-color GIF shadow dither on lower belly
  sCtx.fillStyle = '#c4d0dc';
  sCtx.fillRect(0, Math.round(sy(p.belly.y - 2)), SPRITE_W, SPRITE_H);
  sCtx.restore();

  // 7. Pouch & hooked yellow bill
  sCtx.beginPath();
  sCtx.moveTo(sx(p.pouchBack.x), sy(p.pouchBack.y));
  sCtx.bezierCurveTo(sx(p.pouchBack.x + 8), sy(p.pouchMid.y + 4), sx(p.pouchMid.x + 16), sy(p.pouchMid.y + 2), sx(p.pouchFront.x), sy(p.pouchFront.y));
  sCtx.lineTo(sx(p.beakTip.x - 2), sy(p.beakTip.y));
  sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
  sCtx.closePath();
  sCtx.fillStyle = '#f0a490';
  sCtx.fill();

  sCtx.beginPath();
  sCtx.moveTo(sx(p.beakBaseTop.x), sy(p.beakBaseTop.y));
  sCtx.quadraticCurveTo(sx(p.beakMidTop.x), sy(p.beakMidTop.y), sx(p.beakTip.x), sy(p.beakTip.y));
  sCtx.lineTo(sx(p.beakNail.x), sy(p.beakNail.y));
  sCtx.lineTo(sx(p.beakBaseBottom.x), sy(p.beakBaseBottom.y));
  sCtx.closePath();
  sCtx.fillStyle = '#ecac38';
  sCtx.fill();
  line(sx(p.beakBaseTop.x + 4), sy(p.beakBaseTop.y + 2), sx(p.beakTip.x - 8), sy(p.beakTip.y), '#fff0a0', 1.5);

  // 8. Eye
  sCtx.fillStyle = '#f0c048';
  sCtx.beginPath();
  sCtx.arc(sx(p.eye.x), sy(p.eye.y), 3, 0, Math.PI * 2);
  sCtx.fill();
  sCtx.fillStyle = '#ffffff';
  sCtx.fillRect(Math.round(sx(p.eye.x) - 1), Math.round(sy(p.eye.y) - 2), 3, 3);
  sCtx.fillStyle = '#181c28';
  sCtx.fillRect(Math.round(sx(p.eye.x)), Math.round(sy(p.eye.y) - 1), 2, 2);

  // 9. Near folded wing
  const w = p.wingRight;
  sCtx.beginPath();
  sCtx.moveTo(sx(w.shoulder.x - 18), sy(w.shoulder.y + 10));
  sCtx.quadraticCurveTo(sx(w.shoulder.x + 2), sy(w.shoulder.y - 8), sx(w.elbow.x + 12), sy(w.elbow.y - 10));
  sCtx.lineTo(sx(w.hand.x + 2), sy(w.hand.y));
  sCtx.quadraticCurveTo(sx(w.elbow.x - 8), sy(w.elbow.y + 14), sx(w.shoulder.x - 28), sy(w.shoulder.y + 24));
  sCtx.closePath();
  sCtx.fillStyle = '#f8f8f4';
  sCtx.fill();
  line(sx(w.shoulder.x - 24), sy(w.shoulder.y + 22), sx(w.elbow.x - 6), sy(w.elbow.y + 8), '#2c3040', 4);

  // 10. Near avian leg & pedal
  line(sx(p.legRight.hip.x), sy(p.legRight.hip.y), sx(p.legRight.ankle.x), sy(p.legRight.ankle.y), '#e08a30', 3.4);
  line(sx(p.legRight.ankle.x), sy(p.legRight.ankle.y), sx(p.legRight.foot.x), sy(p.legRight.foot.y), '#e08a30', 2.8);
  sCtx.fillStyle = '#e08a30';
  sCtx.fillRect(Math.round(sx(p.legRight.foot.x) - 5), Math.round(sy(p.legRight.foot.y) - 1), 10, 3);
  line(sx(b.bb.x), sy(b.bb.y), sx(b.pedalRight.x), sy(b.pedalRight.y), '#b8c4d4', 2);
  sCtx.fillStyle = '#202634';
  sCtx.fillRect(Math.round(sx(b.pedalRight.x) - 5), Math.round(sy(b.pedalRight.y) - 1), 10, 3);

  // Quantize sprite into crisp jagged early-web 256-color GIF aesthetic + Bayer shadow specks + 1px outline
  const img = sCtx.getImageData(0, 0, SPRITE_W, SPRITE_H);
  const d = img.data;
  const solid = new Uint8Array(SPRITE_W * SPRITE_H);
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      const i = y * SPRITE_W + x;
      const p4 = i * 4;
      if (d[p4 + 3] >= 120) {
        solid[i] = 1;
        d[p4 + 3] = 255;
        // Ordered 6-level RGB web-safe-ish quantization with 4x4 Bayer dither!
        const thr = (bayer[y & 3][x & 3] / 16 - 0.5) * 32;
        d[p4] = clamp(Math.round((d[p4] + thr) / 51) * 51, 0, 255);
        d[p4 + 1] = clamp(Math.round((d[p4 + 1] + thr) / 51) * 51, 0, 255);
        d[p4 + 2] = clamp(Math.round((d[p4 + 2] + thr) / 51) * 51, 0, 255);
      } else {
        d[p4 + 3] = 0;
      }
    }
  }
  for (let y = 0; y < SPRITE_H; y++) {
    for (let x = 0; x < SPRITE_W; x++) {
      const i = y * SPRITE_W + x;
      if (solid[i]) continue;
      const hit =
        (x > 0 && solid[i - 1]) ||
        (x < SPRITE_W - 1 && solid[i + 1]) ||
        (y > 0 && solid[i - SPRITE_W]) ||
        (y < SPRITE_H - 1 && solid[i + SPRITE_W]);
      if (hit) {
        const p4 = i * 4;
        d[p4] = 24;
        d[p4 + 1] = 28;
        d[p4 + 2] = 44;
        d[p4 + 3] = Math.round(255 * outlineAlpha);
      }
    }
  }
  sCtx.putImageData(img, 0, 0);

  destCtx.save();
  destCtx.imageSmoothingEnabled = false;
  const dw = SPRITE_W * outScale;
  const dh = SPRITE_H * outScale;
  destCtx.drawImage(
    sCanvas,
    Math.round(destCenterX - SPRITE_ANCHOR_X * outScale),
    Math.round(destGroundY - SPRITE_ANCHOR_Y * outScale),
    dw,
    dh
  );
  destCtx.restore();
}

function drawRetroGifBackdrop(mainCtx, gifX, gifY, animLocal, isPinned) {
  const { canvas: gCanvas, ctx: gCtx } = getGifBuffer();
  const pats = getDitherPatterns(gCtx);
  const w = GIF_BUF_W;
  const h = GIF_BUF_H;
  const groundBy = Math.round((GROUND_Y - gifY) * GIF_BUF_SCALE); // 192 inside 204h buffer

  gCtx.imageSmoothingEnabled = false;

  // 256-color stepped & Bayer-dithered retro sunset-blue sky bands (seamless solid base + seam dither!).
  gCtx.clearRect(0, 0, w, h);
  gCtx.fillStyle = '#2d5ab8';
  gCtx.fillRect(0, 0, w, 40);
  gCtx.fillStyle = '#4d7ed0';
  gCtx.fillRect(0, 40, w, 34);
  gCtx.fillStyle = '#78ace8';
  gCtx.fillRect(0, 74, w, 34);
  gCtx.fillStyle = '#aad4f6';
  gCtx.fillRect(0, 108, w, 30);
  gCtx.fillStyle = '#f6d4b8';
  gCtx.fillRect(0, 138, w, groundBy - 138);

  // Ordered 4x4 Bayer dither transition strips straddling each band seam!
  if (pats.skyD1) { gCtx.fillStyle = pats.skyD1; gCtx.fillRect(0, 32, w, 12); }
  if (pats.skyD2) { gCtx.fillStyle = pats.skyD2; gCtx.fillRect(0, 66, w, 12); }
  if (pats.skyD3) { gCtx.fillStyle = pats.skyD3; gCtx.fillRect(0, 100, w, 12); }
  if (pats.skyD4) { gCtx.fillStyle = pats.skyD4; gCtx.fillRect(0, 130, w, 12); }

  // Simple pixelated sun disc on upper-right horizon
  const sunX = 368;
  const sunY = 128;
  gCtx.fillStyle = '#ffe898';
  gCtx.beginPath();
  gCtx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  gCtx.fill();
  gCtx.fillStyle = '#fff8cc';
  gCtx.beginPath();
  gCtx.arc(sunX - 4, sunY - 4, 13, 0, Math.PI * 2);
  gCtx.fill();

  // Looping 10fps clouds inside GIF
  const cloudDrift = (animLocal * 22) % (w + 90);
  const cloudCoords = [
    { x: 64, y: 40, rw: 58 },
    { x: 248, y: 58, rw: 70 },
    { x: 430, y: 34, rw: 50 },
  ];
  for (const cl of cloudCoords) {
    let cx = ((cl.x - cloudDrift) % (w + 110) + (w + 110)) % (w + 110) - 55;
    cx = Math.round(cx);
    gCtx.fillStyle = '#ffffff';
    gCtx.fillRect(cx, cl.y, cl.rw, 10);
    gCtx.fillRect(cx + 10, cl.y - 8, cl.rw - 20, 8);
    gCtx.fillStyle = '#d4e4f8';
    gCtx.fillRect(cx + 2, cl.y + 8, cl.rw - 4, 3);
  }

  // Looping Bayer-dithered green horizon hills (keeps GIF visibly alive at 10fps even when pinned!)
  const hillShift = animLocal * 42;
  gCtx.fillStyle = '#489850';
  gCtx.beginPath();
  gCtx.moveTo(0, groundBy);
  for (let x = 0; x <= w; x += 6) {
    const wx = x + hillShift;
    const hy = 152 - Math.round(Math.abs(Math.sin(wx * 0.011)) * 22 + Math.cos(wx * 0.023) * 8);
    gCtx.lineTo(x, hy);
  }
  gCtx.lineTo(w, groundBy);
  gCtx.closePath();
  gCtx.fill();
  if (pats.hillD) {
    gCtx.save();
    gCtx.clip();
    gCtx.fillStyle = pats.hillD;
    gCtx.fillRect(0, 148, w, groundBy - 148);
    gCtx.restore();
  }

  // Simple looping asphalt road strip at bottom of GIF
  const roadTop = groundBy - 14;
  gCtx.fillStyle = '#788496';
  gCtx.fillRect(0, roadTop, w, h - roadTop);
  if (pats.roadD) {
    gCtx.fillStyle = pats.roadD;
    gCtx.fillRect(0, groundBy - 2, w, h - groundBy + 2);
  }
  gCtx.fillStyle = '#2d4c28';
  gCtx.fillRect(0, roadTop - 2, w, 3);
  // Crisp dashed center stripes synced to 10fps scrolling loop
  const dashRate = isPinned ? 148 : SCROLL_SPEED * GIF_BUF_SCALE;
  const dashOffset = ((animLocal * dashRate) % 36 + 36) % 36;
  gCtx.fillStyle = '#f8f8c0';
  for (let dx = -36; dx < w + 36; dx += 36) {
    gCtx.fillRect(Math.round(dx - dashOffset), groundBy - 6, 18, 2);
  }

  // Ground shadow directly below pelican once inside frame
  if (isPinned) {
    const shX = Math.round(w * 0.5);
    gCtx.fillStyle = 'rgba(20, 24, 38, 0.36)';
    gCtx.fillRect(shX - 42, groundBy - 1, 84, 3);
  }

  // Subtle corner "GIF" badge stamp
  gCtx.fillStyle = 'rgba(20, 32, 64, 0.72)';
  gCtx.fillRect(w - 38, 6, 32, 13);
  gCtx.fillStyle = '#e8f4ff';
  gCtx.font = `bold 9px ${FONT_MONO}`;
  gCtx.textAlign = 'center';
  gCtx.textBaseline = 'middle';
  gCtx.fillText('GIF', w - 22, 13);

  mainCtx.save();
  mainCtx.imageSmoothingEnabled = false;
  mainCtx.drawImage(gCanvas, gifX, gifY, GIF_W, GIF_H);
  mainCtx.restore();
}

// ---------- PeliChat 2004 Messenger Window ----------

function drawMessengerWindow(ctx, env, shake, isPinned, usePose) {
  const { local, animLocal } = env;
  const typingDots = '.'.repeat((((Math.floor(animLocal * 3) % 3) + 3) % 3) + 1);
  const nudgeCount = NUDGE_TIMES.filter((nt) => local >= nt).length;
  const draftFull = '这动图帧率好高哈哈哈 2333';
  const typedChars = Math.min(draftFull.length, Math.max(0, Math.floor((local - 0.6) * 4.5)));
  const draftText = draftFull.slice(0, typedChars);

  ctx.save();
  ctx.translate(shake.x, shake.y);

  // Soft drop shadow on desktop behind messenger window
  ctx.fillStyle = 'rgba(8, 22, 48, 0.28)';
  safeRoundRect(ctx, WIN_X + 7, WIN_Y + 8, WIN_W, WIN_H, 10);
  ctx.fill();

  // Outer Y2K silver-blue metallic bevel frame
  const frameGrad = ctx.createLinearGradient(WIN_X, WIN_Y, WIN_X, WIN_Y + WIN_H);
  frameGrad.addColorStop(0, '#dae8f8');
  frameGrad.addColorStop(0.5, '#b4cae6');
  frameGrad.addColorStop(1, '#8eaad0');
  ctx.fillStyle = frameGrad;
  safeRoundRect(ctx, WIN_X, WIN_Y, WIN_W, WIN_H, 10);
  ctx.fill();
  ctx.strokeStyle = '#36588e';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Glossy title bar
  const titleH = 42;
  const tbGrad = ctx.createLinearGradient(WIN_X, WIN_Y, WIN_X, WIN_Y + titleH);
  tbGrad.addColorStop(0, '#5a9be6');
  tbGrad.addColorStop(0.35, '#3472c8');
  tbGrad.addColorStop(1, '#1e4e9c');
  ctx.fillStyle = tbGrad;
  safeRoundRect(ctx, WIN_X + 2, WIN_Y + 2, WIN_W - 4, titleH, 8);
  ctx.fill();

  // Original geometric speech-bubble badge (zero real IM logos!)
  const iconX = WIN_X + 24;
  const iconY = WIN_Y + 22;
  ctx.fillStyle = '#e8f6ff';
  safeRoundRect(ctx, iconX - 11, iconY - 9, 22, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#2d76c4';
  ctx.beginPath();
  ctx.arc(iconX - 4, iconY - 1, 2, 0, Math.PI * 2);
  ctx.arc(iconX + 4, iconY - 1, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `700 17px ${FONT_UI}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PeliChat 2004  —  与 小鹈 (在线) 聊天中', WIN_X + 46, WIN_Y + 23);

  // Classic _ □ × glossy window buttons
  const btns = [
    { label: '_', bg: '#3e7bd0' },
    { label: '□', bg: '#3e7bd0' },
    { label: '×', bg: '#d44838' },
  ];
  btns.forEach((b, i) => {
    const bx = WIN_X + WIN_W - 38 - (2 - i) * 32;
    const by = WIN_Y + 10;
    ctx.fillStyle = b.bg;
    safeRoundRect(ctx, bx, by, 26, 24, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 14px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(b.label, bx + 13, by + 13);
  });

  // Menu & toolbar strip
  const toolY = WIN_Y + 46;
  ctx.fillStyle = '#e6effa';
  ctx.fillRect(WIN_X + 12, toolY, WIN_W - 24, 34);
  drawBevelRect(ctx, WIN_X + 12, toolY, WIN_W - 24, 34, '#ffffff', '#8aa2c0', null, 1);

  ctx.font = `500 14px ${FONT_UI}`;
  ctx.fillStyle = '#20324c';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('文件(F)     编辑(E)     查看(V)     发送文件     表情', WIN_X + 28, toolY + 17);

  // Highlighted "窗口抖动(N)" toolbar button that pulses warm gold on every strong-beat nudge!
  const nbX = WIN_X + 412;
  ctx.fillStyle = shake.flash > 0.15 ? '#ffca54' : '#d2e2f6';
  safeRoundRect(ctx, nbX, toolY + 4, 134, 26, 4);
  ctx.fill();
  ctx.strokeStyle = shake.flash > 0.15 ? '#a85810' : '#6c8ab4';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = shake.flash > 0.15 ? '#5c2800' : '#183868';
  ctx.font = `700 13px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('窗口抖动 (N)!', nbX + 67, toolY + 18);

  // Status bar: "对方正在输入…"
  const statusY = WIN_Y + 84;
  const stGrad = ctx.createLinearGradient(0, statusY, 0, statusY + 32);
  stGrad.addColorStop(0, '#eef5fd');
  stGrad.addColorStop(1, '#cfe0f4');
  ctx.fillStyle = stGrad;
  ctx.fillRect(WIN_X + 18, statusY, WIN_W - 36, 32);
  drawBevelRect(ctx, WIN_X + 18, statusY, WIN_W - 36, 32, '#8aa4c8', '#ffffff', null, 1);

  ctx.fillStyle = '#2b9e38';
  ctx.beginPath();
  ctx.arc(WIN_X + 38, statusY + 16, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `700 15px ${FONT_UI}`;
  ctx.fillStyle = '#1d4478';
  ctx.textAlign = 'left';
  ctx.fillText(`对方正在输入${typingDots}`, WIN_X + 52, statusY + 17);
  ctx.font = `500 13px ${FONT_UI}`;
  ctx.fillStyle = '#4e6c94';
  ctx.textAlign = 'right';
  ctx.fillText('签名：骑车测试中，勿催 (56K 拨号连接)', WIN_X + WIN_W - 34, statusY + 17);

  // Main white chat message area (sunken 3D inset border)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(CHAT_X, CHAT_Y, CHAT_W, CHAT_H);
  drawBevelRect(ctx, CHAT_X, CHAT_Y, CHAT_W, CHAT_H, '#5b7699', '#eef4fc', null, 2);

  // Chat log lines above the GIF bubble
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.fillStyle = '#245aa8';
  ctx.fillText('画框管理员  20:13:58', CHAT_X + 22, CHAT_Y + 14);
  ctx.font = `500 16px ${FONT_UI}`;
  ctx.fillStyle = '#1e2430';
  ctx.fillText('欢迎进入 2004 年宽带时代，请确认测试对象已上线。', CHAT_X + 36, CHAT_Y + 34);

  ctx.font = `700 14px ${FONT_UI}`;
  ctx.fillStyle = '#c4521c';
  ctx.fillText('小鹈  20:14:05', CHAT_X + 22, CHAT_Y + 64);
  ctx.font = `500 16px ${FONT_UI}`;
  ctx.fillStyle = '#1e2430';
  ctx.fillText('发了一张动图：pelican_bike_v2.gif (128 KB)  [已接收 100%]', CHAT_X + 36, CHAT_Y + 84);

  // Nudge system banner appearing dynamically right on the strong beats!
  if (nudgeCount > 0) {
    const alertY = CHAT_Y + 114;
    ctx.fillStyle = shake.flash > 0.2 ? '#fff0b8' : '#f4f8fc';
    ctx.fillRect(CHAT_X + 22, alertY, CHAT_W - 44, 30);
    ctx.strokeStyle = shake.flash > 0.2 ? '#d88c1c' : '#c0d2e8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(CHAT_X + 22, alertY, CHAT_W - 44, 30);
    ctx.fillStyle = shake.flash > 0.2 ? '#984800' : '#4a607c';
    ctx.font = `700 14px ${FONT_UI}`;
    ctx.fillText(
      `[系统提示] 小鹈 发送了一个窗口抖动！  (窗口抖动已发送 ×${nudgeCount})`,
      CHAT_X + 34,
      alertY + 7
    );
  } else {
    ctx.fillStyle = '#6c7c92';
    ctx.font = `500 13px ${FONT_UI}`;
    ctx.fillText('[系统提示] 正在等待对方发送动画...', CHAT_X + 28, CHAT_Y + 122);
  }

  // White chat bubble framing header directly above the retro GIF attachment
  const bubbleX = GIF_X - 10;
  const bubbleY = GIF_Y - 34;
  const bubbleW = GIF_W + 20;
  const bubbleH = GIF_H + 44;
  ctx.fillStyle = '#eef5fd';
  safeRoundRect(ctx, bubbleX, bubbleY, bubbleW, bubbleH, 8);
  ctx.fill();
  ctx.strokeStyle = '#9bb8dc';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = `700 13px ${FONT_UI}`;
  ctx.fillStyle = '#284c7c';
  ctx.textBaseline = 'middle';
  ctx.fillText('pelican_bike_v2.gif   ·   GIF89a · 256色有损抖动 · 10fps', GIF_X + 4, bubbleY + 17);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4f78a8';
  ctx.fillText('查看原图  |  另存为', GIF_X + GIF_W - 4, bubbleY + 17);

  // GIF animated backdrop inside [GIF_X, GIF_Y, GIF_W, GIF_H]
  drawRetroGifBackdrop(ctx, GIF_X, GIF_Y, animLocal, isPinned);
  ctx.strokeStyle = '#5c789c';
  ctx.lineWidth = 2;
  ctx.strokeRect(GIF_X, GIF_Y, GIF_W, GIF_H);

  // Draw the animated GIF pelican!
  // Phase 2 (local >= 3.0): strictly clipped inside the GIF frame, fixed on screen.
  // Phase 1 (local < 3.0): rides seamlessly across the Y2K window border straight into the GIF frame!
  if (isPinned) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(GIF_X + 1, GIF_Y + 1, GIF_W - 2, GIF_H - 2);
    ctx.clip();
    drawGifPelicanSprite(ctx, usePose, usePose.centerX, usePose.groundY + usePose.jumpY, 1 / GIF_BUF_SCALE, 1);
    ctx.restore();
  } else {
    // Draw subtle GIF-sprite bounding dashed hint while gliding across the frame edge (< 2.1s)
    const entryFade = clamp(1 - (local - 1.5) / 0.8, 0, 1);
    drawGifPelicanSprite(ctx, usePose, usePose.centerX, usePose.groundY + usePose.jumpY, 1 / GIF_BUF_SCALE, 1);
    if (entryFade > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(60, 130, 224, ${(entryFade * 0.48).toFixed(3)})`;
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(usePose.centerX - 134, usePose.groundY - 266, 268, 272);
      ctx.restore();
    }
  }

  // Contact Sidebar (right side of PeliChat window)
  const sbY = CHAT_Y;
  const sbH = WIN_Y + WIN_H - sbY - 12;
  ctx.fillStyle = '#edf3fc';
  ctx.fillRect(SIDEBAR_X, sbY, SIDEBAR_W, sbH);
  drawBevelRect(ctx, SIDEBAR_X, sbY, SIDEBAR_W, sbH, '#5b7699', '#ffffff', null, 1.8);

  const hdrGrad = ctx.createLinearGradient(0, sbY, 0, sbY + 34);
  hdrGrad.addColorStop(0, '#5a94e0');
  hdrGrad.addColorStop(1, '#2d62b2');
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(SIDEBAR_X + 2, sbY + 2, SIDEBAR_W - 4, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('联系人 (3/5 在线)', SIDEBAR_X + 14, sbY + 18);

  const contacts = [
    { name: '小鹈', status: '在线 · 骑行测试', active: true, dot: '#32b840' },
    { name: '策展人', status: '在线 · 别撞画框', active: false, dot: '#32b840' },
    { name: '调音师', status: '在线 · MIDI铃声', active: false, dot: '#32b840' },
    { name: '阿明', status: '离开 · 下载GIF中', active: false, dot: '#e8a828' },
    { name: '1998网管', status: '离线', active: false, dot: '#98a4b4' },
  ];
  contacts.forEach((ct, i) => {
    const cy = sbY + 42 + i * 54;
    if (ct.active) {
      ctx.fillStyle = '#cfe2fa';
      ctx.fillRect(SIDEBAR_X + 8, cy, SIDEBAR_W - 16, 48);
      ctx.strokeStyle = '#6c9cd8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(SIDEBAR_X + 8, cy, SIDEBAR_W - 16, 48);
    }
    // Simple geometric bust avatar (zero trademark icons!)
    ctx.fillStyle = ct.active ? '#f8fcff' : '#dbe6f4';
    ctx.fillRect(SIDEBAR_X + 16, cy + 8, 32, 32);
    ctx.strokeStyle = '#6884aa';
    ctx.strokeRect(SIDEBAR_X + 16, cy + 8, 32, 32);
    ctx.fillStyle = ct.active ? '#3c78c8' : '#7892b4';
    ctx.beginPath();
    ctx.arc(SIDEBAR_X + 32, cy + 19, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(SIDEBAR_X + 32, cy + 34, 10, 6, 0, Math.PI, 0, false);
    ctx.fill();
    // Status dot
    ctx.fillStyle = ct.dot;
    ctx.beginPath();
    ctx.arc(SIDEBAR_X + 46, cy + 36, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ct.active ? '#103468' : '#2a3c56';
    ctx.font = `${ct.active ? 700 : 600} 14px ${FONT_UI}`;
    ctx.fillText(ct.name, SIDEBAR_X + 58, cy + 18);
    ctx.fillStyle = '#5c7290';
    ctx.font = `500 11.5px ${FONT_UI}`;
    ctx.fillText(ct.status, SIDEBAR_X + 58, cy + 35);
  });

  // Two cute retro display picture frames at bottom of contact sidebar
  const drawDpCard = (x, y, label, col) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 224, 126);
    drawBevelRect(ctx, x, y, 224, 126, '#8ea6c4', '#ffffff', null, 1.5);
    const bg = ctx.createLinearGradient(x, y, x, y + 98);
    bg.addColorStop(0, col);
    bg.addColorStop(1, '#dce8f8');
    ctx.fillStyle = bg;
    ctx.fillRect(x + 8, y + 8, 208, 92);
    ctx.fillStyle = '#244878';
    ctx.font = `700 13px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 112, y + 113);
  };
  drawDpCard(SIDEBAR_X + 16, sbY + 342, '小鹈 的头像', '#6aa4e8');
  // Mini geometric stylized pelican silhouette inside avatar card with eye & crest!
  ctx.fillStyle = '#fbfbf4';
  ctx.beginPath();
  ctx.ellipse(SIDEBAR_X + 118, sbY + 410, 32, 22, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(SIDEBAR_X + 136, sbY + 378, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(SIDEBAR_X + 126, sbY + 370);
  ctx.lineTo(SIDEBAR_X + 118, sbY + 365);
  ctx.lineTo(SIDEBAR_X + 128, sbY + 376);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0b034';
  ctx.beginPath();
  ctx.moveTo(SIDEBAR_X + 144, sbY + 374);
  ctx.lineTo(SIDEBAR_X + 190, sbY + 382);
  ctx.lineTo(SIDEBAR_X + 144, sbY + 388);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f09e86';
  ctx.beginPath();
  ctx.moveTo(SIDEBAR_X + 144, sbY + 386);
  ctx.quadraticCurveTo(SIDEBAR_X + 166, sbY + 402, SIDEBAR_X + 186, sbY + 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c048';
  ctx.beginPath();
  ctx.arc(SIDEBAR_X + 140, sbY + 376, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#182234';
  ctx.beginPath();
  ctx.arc(SIDEBAR_X + 141, sbY + 376, 1.8, 0, Math.PI * 2);
  ctx.fill();

  drawDpCard(SIDEBAR_X + 16, sbY + 492, '我 (在线)', '#7cc068');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(SIDEBAR_X + 128, sbY + 536, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(SIDEBAR_X + 128, sbY + 584, 34, 24, 0, Math.PI, 0, false);
  ctx.fill();

  // Text input box & beveled Send button below chat area
  const inY = CHAT_Y + CHAT_H + 10;
  const inH = 50;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(CHAT_X, inY, CHAT_W - 134, inH);
  drawBevelRect(ctx, CHAT_X, inY, CHAT_W - 134, inH, '#5b7699', '#eef4fc', null, 1.8);

  const showCaret = Math.floor(animLocal * 2.5) % 2 === 0;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `500 17px ${FONT_UI}`;
  ctx.fillStyle = '#182234';
  ctx.fillText(draftText + (showCaret ? '|' : ''), CHAT_X + 16, inY + inH * 0.5);

  // Send button
  const sendX = CHAT_X + CHAT_W - 122;
  const sendGrad = ctx.createLinearGradient(0, inY, 0, inY + inH);
  sendGrad.addColorStop(0, '#eef5fd');
  sendGrad.addColorStop(1, '#c0d4ee');
  ctx.fillStyle = sendGrad;
  safeRoundRect(ctx, sendX, inY, 122, inH, 6);
  ctx.fill();
  ctx.strokeStyle = '#4f6e9a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#143462';
  ctx.font = `700 16px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText('发送 (S)', sendX + 61, inY + inH * 0.5 + 1);

  ctx.restore();
}

export default {
  id: 'chat',
  index: 18,
  zh: '早期聊天窗口',
  en: 'Early Chat Window',
  era: '2000s',

  getPoseOpts(t, local, env) {
    const animLocal = env?.animLocal ?? local;
    const sceneT0 = t - local;
    const animT = sceneT0 + animLocal;
    return {
      wheelAngleOverride: animT * (SCROLL_SPEED / WHEEL_R),
      crankAngleOverride: animT * (Math.PI * 2),
      pouchJiggleMul: 1.0,
    };
  },

  render(ctx, env) {
    const { local, animLocal, scrollDx } = env;
    const isPinned = local >= 3.0;
    const shake = getNudgeShake(local);

    // Exact two-stage half-pinned transform:
    //   - Phase 1 (local < 3.0): let stage scrollDx translate desktop & window into center; use env.pose.
    //   - Phase 2 (local >= 3.0): cancel scrollDx immediately & keep exact 10fps pose centered at (500, 842)
    //     so there is zero wheel/crank snap across local = 3.0 where scrollDx === 0.
    const sceneT0 = env.t - local;
    const animT = sceneT0 + animLocal;
    const usePose = isPinned
      ? env.rig.computePose(env.t, {
          centerX: env.centerX,
          groundY: env.groundY,
          wheelAngleOverride: animT * (SCROLL_SPEED / WHEEL_R),
          crankAngleOverride: animT * (Math.PI * 2),
          pouchJiggleMul: 1.0,
        })
      : env.pose;

    ctx.save();
    if (isPinned) {
      ctx.translate(-scrollDx, 0);
    }

    // 1. Wide-bleed Y2K desktop wallpaper & icons
    drawDesktopWallpaper(ctx, animLocal);

    // 2. PeliChat 2004 instant messenger window + animated 256-color dithered GIF + Nudge shake
    drawMessengerWindow(ctx, env, shake, isPinned, usePose);

    // 3. Y2K beveled bottom taskbar
    drawTaskbar(ctx, animLocal, shake.flash);

    ctx.restore();

    // 4. Crisp Y2K badge title card (top-left safe zone, above messenger window)
    drawTitleCard(ctx, {
      env,
      index: 18,
      zh: '早期聊天窗口',
      en: 'Early Chat Window',
      era: '2000s',
      style: 'plaque',
      position: 'top-left',
      marginX: 38,
      marginY: 18,
      bg: 'rgba(22, 62, 128, 0.90)',
      border: '#a4ccf8',
      accent: '#68d464',
      titleColor: '#ffffff',
      subColor: '#d4e8ff',
      eraColor: '#ffe078',
      fontZh: FONT_UI,
      fontEn: FONT_UI,
      zhSize: 27,
      enSize: 15,
      eraSize: 14,
      padX: 16,
      padY: 10,
      pinned: isPinned,
      x: isPinned ? undefined : LOGIC_MIN_X + 38,
    });
  },
};
