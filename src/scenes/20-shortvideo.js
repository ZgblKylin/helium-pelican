// Scene 20: 竖屏短视频 / Vertical Short Video / 2020s
// Full-pinned 9:16 vertical phone viewport centered at screen X=500.
// Cancels stage scrollDx and uses env.rawPose so the phone frame stays locked while
// the frame divider slides cleanly across it for entry (19->20) and exit (20->21).
// Zero Math.random(), zero real brand logos/icons.

import {
  CENTER_X,
  GROUND_Y,
  LOGIC_H,
  LOGIC_MIN_X,
  LOGIC_MAX_X,
  SCENE_DUR,
  SCROLL_SPEED,
} from '../beat.js';
import {
  clamp,
  lerp,
  wrap,
  smoothstep,
  easeOutBack,
  safeRoundRect,
  withClip,
  rgba,
} from '../kit/index.js';

const FONT_ZH = '"Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif';
const FONT_EN = '"Segoe UI", "Helvetica Neue", "PingFang SC", Arial, sans-serif';
const FONT_MONO = 'Consolas, "SF Mono", "Courier New", monospace';

// Exact 9:16 vertical viewport locked inside logical height [0, 1000]
const PHONE_H = LOGIC_H; // 1000
const PHONE_W = (PHONE_H * 9) / 16; // 562.5
const PHONE_X = CENTER_X - PHONE_W * 0.5; // 218.75
const PHONE_RIGHT = PHONE_X + PHONE_W; // 781.25

// Fictional scrolling danmaku comments (deadpan meta humor, zero brand references)
const DANMAKU_ITEMS = [
  { text: '这车怎么买', y: 158, speed: 94, offset: 0.25, color: '#ff5c8a', badge: '阿' },
  { text: '它真的在蹬', y: 204, speed: 112, offset: 1.1, color: '#36d6a8', badge: 'K' },
  { text: '6000年老网红', y: 252, speed: 86, offset: 2.05, color: '#ffb84d', badge: '木' },
  { text: '大鹅震怒', y: 300, speed: 122, offset: 3.1, color: '#6cb8ff', badge: '鹅' },
  { text: '刹车到底在哪', y: 348, speed: 100, offset: 4.05, color: '#b78bff', badge: '7' },
  { text: '画得比我稳多了', y: 226, speed: 90, offset: 4.9, color: '#ff7b54', badge: '栗' },
];

// Deterministic upward-drifting likes stream along right action rail
const HEART_STREAM = Array.from({ length: 16 }, (_, i) => ({
  seed: i * 1.37 + 0.4,
  phase: (i * 0.63) % 1.0,
  speed: 0.42 + (i % 5) * 0.085,
  driftAmp: 12 + (i % 4) * 7,
  driftFreq: 3.2 + (i % 3) * 0.85,
  size: 9 + (i % 4) * 2.8,
  baseX: PHONE_RIGHT - 48 + ((i % 5) - 2) * 8,
  color: ['#ff3366', '#ff6b57', '#ffbe3b', '#38d9b8', '#ff70a6', '#ff8c42'][i % 6],
}));

// Modern city skyline tile definition (loops seamlessly every 960px at 0.40x parallax)
const SKYLINE_PERIOD = 960;
const SKYLINE_TOWERS = [
  { x: 18, w: 68, h: 310, top: 'flat', c1: '#8fc5eb', c2: '#b6dcf5', rim: '#fff5df' },
  { x: 96, w: 54, h: 255, top: 'slant', c1: '#7eb6e0', c2: '#a4d0ee', rim: '#fff2d8' },
  { x: 160, w: 86, h: 385, top: 'spire', c1: '#6ea8d8', c2: '#9ecbef', rim: '#fff6e3' },
  { x: 256, w: 62, h: 230, top: 'step', c1: '#95c9ed', c2: '#c0e1f7', rim: '#ffffff' },
  { x: 332, w: 94, h: 342, top: 'arch', c1: '#76b0de', c2: '#a9d5f3', rim: '#fff4dd' },
  { x: 438, w: 58, h: 280, top: 'flat', c1: '#88c1e8', c2: '#b3dbf5', rim: '#fff8ea' },
  { x: 506, w: 78, h: 418, top: 'taper', c1: '#639fd1', c2: '#92c4ea', rim: '#fff2d6' },
  { x: 598, w: 70, h: 268, top: 'slant', c1: '#85bde6', c2: '#b1d8f3', rim: '#ffffff' },
  { x: 682, w: 92, h: 330, top: 'step', c1: '#72addb', c2: '#a5d1ef', rim: '#fff5e0' },
  { x: 788, w: 64, h: 245, top: 'flat', c1: '#96cbee', c2: '#c4e3f8', rim: '#ffffff' },
  { x: 866, w: 76, h: 358, top: 'spire', c1: '#6ca5d5', c2: '#9ecaea', rim: '#fff4de' },
];

// Midground street block elements (loops cleanly every 1120px at 1.0x world speed)
const STREET_PERIOD = 1120;
const MID_TREES = [
  { x: 70, r: 44, trunkH: 98, hue: '#23a476', hi: '#5fdba2', shade: '#167956' },
  { x: 330, r: 52, trunkH: 112, hue: '#2cb37d', hi: '#78e7ad', shade: '#1b855b' },
  { x: 640, r: 46, trunkH: 102, hue: '#209b70', hi: '#5ad49d', shade: '#147251' },
  { x: 930, r: 50, trunkH: 108, hue: '#2eb882', hi: '#82ebb6', shade: '#1c885f' },
];
const MID_CAFES = [
  { x: 148, w: 150, h: 196, wall: '#fff7ec', awningA: '#ff5c6c', awningB: '#ffffff', sign: 'CAFE' },
  { x: 432, w: 168, h: 220, wall: '#f2f8ff', awningA: '#16a387', awningB: '#f4fffb', sign: 'BREW' },
  { x: 742, w: 156, h: 184, wall: '#fffaf0', awningA: '#ff9642', awningB: '#fffef9', sign: 'BAKE' },
];
const MID_LAMPS = [42, 396, 706, 1024];
const MID_BOLLARDS = [24, 198, 376, 560, 744, 926];

function drawHeartPath(ctx, cx, cy, size) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.62);
  ctx.bezierCurveTo(cx - s * 1.1, cy + s * 0.02, cx - s * 0.95, cy - s * 0.88, cx, cy - s * 0.34);
  ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.88, cx + s * 1.1, cy + s * 0.02, cx, cy + s * 0.62);
  ctx.closePath();
}

function drawSkyAndParallax(ctx, worldScroll, t, beatPulse) {
  // 1. Bright sunlit daytime gradient
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#2c9af5');
  sky.addColorStop(0.32, '#64c6fc');
  sky.addColorStop(0.66, '#bfeaff');
  sky.addColorStop(0.92, '#eefaff');
  sky.addColorStop(1, '#fff3dc');
  ctx.fillStyle = sky;
  ctx.fillRect(PHONE_X, 0, PHONE_W, GROUND_Y);

  // Soft warm upper-left sun glow & subtle sunlit lens bloom
  const sunX = PHONE_X + 112;
  const sunY = 128;
  const sunBloom = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 270);
  sunBloom.addColorStop(0, 'rgba(255, 253, 232, 0.92)');
  sunBloom.addColorStop(0.16, 'rgba(255, 244, 196, 0.45)');
  sunBloom.addColorStop(0.55, 'rgba(255, 236, 178, 0.14)');
  sunBloom.addColorStop(1, 'rgba(255, 236, 178, 0)');
  ctx.fillStyle = sunBloom;
  ctx.fillRect(PHONE_X, 0, PHONE_W, 430);

  ctx.beginPath();
  ctx.arc(sunX, sunY, 31 + beatPulse * 1.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 252, 230, 0.96)';
  ctx.fill();

  // Gentle diagonal sunlight shafts
  ctx.save();
  ctx.globalAlpha = 0.08 + beatPulse * 0.02;
  ctx.fillStyle = '#fff9df';
  for (let i = 0; i < 3; i++) {
    const sx = PHONE_X + 40 + i * 165;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 68, 0);
    ctx.lineTo(sx + 250, 560);
    ctx.lineTo(sx + 158, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Pastel sunlit flat-vector clouds (0.18x drift)
  const cloudPeriod = 840;
  const cloudShift = wrap(worldScroll * 0.18 + t * 4, cloudPeriod);
  const clouds = [
    { x: 60, y: 122, s: 1.0 },
    { x: 310, y: 86, s: 0.78 },
    { x: 520, y: 176, s: 1.12 },
    { x: 710, y: 118, s: 0.86 },
  ];
  for (let rep = -1; rep <= 1; rep++) {
    for (const c of clouds) {
      const cx = PHONE_X + c.x - cloudShift + rep * cloudPeriod;
      if (cx < PHONE_X - 180 || cx > PHONE_RIGHT + 180) continue;
      const cy = c.y;
      const s = c.s;
      ctx.save();
      // Soft sky-blue base puff
      ctx.fillStyle = 'rgba(198, 232, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(cx - 28 * s, cy + 6 * s, 20 * s, 0, Math.PI * 2);
      ctx.arc(cx + 2 * s, cy - 2 * s, 28 * s, 0, Math.PI * 2);
      ctx.arc(cx + 34 * s, cy + 6 * s, 21 * s, 0, Math.PI * 2);
      ctx.fill();
      // Crisp sunlit white upper rim
      ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
      ctx.beginPath();
      ctx.arc(cx - 26 * s, cy + 2 * s, 19 * s, 0, Math.PI * 2);
      ctx.arc(cx + 2 * s, cy - 7 * s, 27 * s, 0, Math.PI * 2);
      ctx.arc(cx + 32 * s, cy + 2 * s, 19 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 3. Far haze rolling hills behind city skyline (0.28x)
  const hillShift = wrap(worldScroll * 0.28, 720);
  ctx.fillStyle = 'rgba(143, 207, 236, 0.55)';
  ctx.beginPath();
  ctx.moveTo(PHONE_X - 20, 740);
  for (let x = PHONE_X - 20; x <= PHONE_RIGHT + 20; x += 24) {
    const wx = x - PHONE_X + hillShift;
    const hy = 615 + Math.sin(wx * 0.0088) * 32 + Math.cos(wx * 0.017) * 14;
    ctx.lineTo(x, hy);
  }
  ctx.lineTo(PHONE_RIGHT + 20, 820);
  ctx.lineTo(PHONE_X - 20, 820);
  ctx.closePath();
  ctx.fill();

  // 4. Modern sunlit city skyline towers (0.40x parallax!)
  const skyBaseY = 746;
  const skyShift = wrap(worldScroll * 0.4, SKYLINE_PERIOD);
  for (let rep = -1; rep <= 1; rep++) {
    for (const tw of SKYLINE_TOWERS) {
      const tx = PHONE_X + tw.x - skyShift + rep * SKYLINE_PERIOD;
      if (tx + tw.w < PHONE_X - 40 || tx > PHONE_RIGHT + 40) continue;
      const ty = skyBaseY - tw.h;

      // Tower silhouette gradient
      const tg = ctx.createLinearGradient(tx, ty, tx + tw.w, skyBaseY);
      tg.addColorStop(0, tw.c1);
      tg.addColorStop(1, tw.c2);
      ctx.fillStyle = tg;

      ctx.beginPath();
      if (tw.top === 'slant') {
        ctx.moveTo(tx, skyBaseY);
        ctx.lineTo(tx, ty + 28);
        ctx.lineTo(tx + tw.w, ty);
        ctx.lineTo(tx + tw.w, skyBaseY);
      } else if (tw.top === 'step') {
        ctx.moveTo(tx, skyBaseY);
        ctx.lineTo(tx, ty + 28);
        ctx.lineTo(tx + tw.w * 0.2, ty + 28);
        ctx.lineTo(tx + tw.w * 0.2, ty);
        ctx.lineTo(tx + tw.w * 0.8, ty);
        ctx.lineTo(tx + tw.w * 0.8, ty + 28);
        ctx.lineTo(tx + tw.w, ty + 28);
        ctx.lineTo(tx + tw.w, skyBaseY);
      } else if (tw.top === 'arch') {
        ctx.moveTo(tx, skyBaseY);
        ctx.lineTo(tx, ty + 24);
        ctx.quadraticCurveTo(tx + tw.w * 0.5, ty - 14, tx + tw.w, ty + 24);
        ctx.lineTo(tx + tw.w, skyBaseY);
      } else if (tw.top === 'taper') {
        ctx.moveTo(tx, skyBaseY);
        ctx.lineTo(tx + tw.w * 0.12, ty + 26);
        ctx.lineTo(tx + tw.w * 0.36, ty);
        ctx.lineTo(tx + tw.w * 0.64, ty);
        ctx.lineTo(tx + tw.w * 0.88, ty + 26);
        ctx.lineTo(tx + tw.w, skyBaseY);
      } else {
        ctx.moveTo(tx, skyBaseY);
        ctx.lineTo(tx, ty);
        ctx.lineTo(tx + tw.w, ty);
        ctx.lineTo(tx + tw.w, skyBaseY);
      }
      ctx.closePath();
      ctx.fill();

      // Spire antenna
      if (tw.top === 'spire') {
        ctx.strokeStyle = '#6b9fca';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(tx + tw.w * 0.5, ty);
        ctx.lineTo(tx + tw.w * 0.5, ty - 46);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx + tw.w * 0.5, ty - 46, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6d89';
        ctx.fill();
      }

      // Warm sunlit rim lighting along left wall face
      ctx.fillStyle = rgba(tw.rim, 0.5);
      ctx.fillRect(tx + 1, ty + (tw.top === 'slant' ? 28 : tw.top === 'flat' || tw.top === 'spire' ? 0 : 26), 4.5, tw.h - 26);

      // Subtle architectural glass window bands
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      const rows = Math.floor((tw.h - 46) / 22);
      for (let r = 0; r < rows; r++) {
        const wy = ty + 32 + r * 22;
        if (wy > skyBaseY - 26) break;
        if (r % 2 === 0) {
          ctx.fillRect(tx + 10, wy, tw.w - 20, 6);
        } else {
          ctx.fillRect(tx + 12, wy, (tw.w - 28) * 0.45, 5);
          ctx.fillRect(tx + 16 + (tw.w - 28) * 0.52, wy, (tw.w - 28) * 0.42, 5);
        }
      }
    }
  }

  // Soft warm atmospheric haze band separating far skyline from crisp midground street
  const haze = ctx.createLinearGradient(0, 610, 0, 770);
  haze.addColorStop(0, 'rgba(232, 248, 255, 0)');
  haze.addColorStop(1, 'rgba(255, 248, 232, 0.62)');
  ctx.fillStyle = haze;
  ctx.fillRect(PHONE_X, 610, PHONE_W, 160);
}

function drawMidgroundStreet(ctx, worldScroll) {
  const streetBaseY = 790;
  const shift = wrap(worldScroll, STREET_PERIOD);

  // Subtle background promenade wall behind shops & trees
  ctx.fillStyle = '#ddebf4';
  ctx.fillRect(PHONE_X, streetBaseY - 58, PHONE_W, 58);
  ctx.fillStyle = '#c5dae8';
  ctx.fillRect(PHONE_X, streetBaseY - 12, PHONE_W, 12);

  // 1. Minimalist modern coffee shops & striped awnings (1.0x world scroll, zero logos)
  for (let rep = -1; rep <= 1; rep++) {
    for (const shop of MID_CAFES) {
      const sx = PHONE_X + shop.x - shift + rep * STREET_PERIOD;
      if (sx + shop.w < PHONE_X - 30 || sx > PHONE_RIGHT + 30) continue;
      const sy = streetBaseY - shop.h;

      // Building body
      ctx.fillStyle = shop.wall;
      safeRoundRect(ctx, sx, sy, shop.w, shop.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30, 58, 86, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Sunlit roof parapet cap
      ctx.fillStyle = shop.awningA;
      safeRoundRect(ctx, sx - 3, sy, shop.w + 6, 12, 4);
      ctx.fill();

      // Upper minimalist window pair
      for (let w = 0; w < 2; w++) {
        const wx = sx + 18 + w * (shop.w * 0.44);
        const wy = sy + 28;
        const ww = shop.w * 0.34;
        const wh = 48;
        ctx.fillStyle = '#d3eefc';
        safeRoundRect(ctx, wx, wy, ww, wh, 5);
        ctx.fill();
        // Clean diagonal glass highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.moveTo(wx + 8, wy);
        ctx.lineTo(wx + 20, wy);
        ctx.lineTo(wx + 4, wy + wh);
        ctx.lineTo(wx, wy + wh);
        ctx.closePath();
        ctx.fill();
      }

      // Ground-floor wide cafe glass window
      const gwy = streetBaseY - 76;
      ctx.fillStyle = '#b9e3f7';
      ctx.fillRect(sx + 14, gwy, shop.w - 28, 70);
      ctx.fillStyle = 'rgba(255, 240, 212, 0.45)';
      ctx.fillRect(sx + 20, gwy + 10, shop.w - 40, 56);
      // Warm window frame bars
      ctx.strokeStyle = '#334457';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(sx + 14, gwy, shop.w - 28, 70);
      ctx.beginPath();
      ctx.moveTo(sx + shop.w * 0.5, gwy);
      ctx.lineTo(sx + shop.w * 0.5, gwy + 70);
      ctx.stroke();

      // Striped modern cafe awning
      const ay = gwy - 14;
      const stripes = 6;
      const sw = (shop.w + 10) / stripes;
      for (let i = 0; i < stripes; i++) {
        const ax = sx - 5 + i * sw;
        ctx.fillStyle = i % 2 === 0 ? shop.awningA : shop.awningB;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + sw, ay);
        ctx.lineTo(ax + sw, ay + 24);
        ctx.arc(ax + sw * 0.5, ay + 24, sw * 0.5, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(22, 42, 62, 0.14)';
      ctx.fillRect(sx - 2, ay + 30, shop.w + 4, 8);

      // Tiny clean generic wordless/short sign plaque above awning
      ctx.fillStyle = '#1e2c3d';
      safeRoundRect(ctx, sx + shop.w * 0.5 - 28, ay - 24, 56, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 10px ${FONT_EN}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shop.sign, sx + shop.w * 0.5, ay - 15);
    }
  }

  // 2. Crisp modern layered street trees (1.0x world scroll)
  for (let rep = -1; rep <= 1; rep++) {
    for (const tr of MID_TREES) {
      const tx = PHONE_X + tr.x - shift + rep * STREET_PERIOD;
      if (tx < PHONE_X - 80 || tx > PHONE_RIGHT + 80) continue;
      const crownY = streetBaseY - tr.trunkH - 8;

      // Slender modern planter base
      ctx.fillStyle = '#5f7388';
      safeRoundRect(ctx, tx - 16, streetBaseY - 12, 32, 12, 3);
      ctx.fill();

      // Trunk & subtle fork
      ctx.strokeStyle = '#6c4f41';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, streetBaseY - 8);
      ctx.lineTo(tx, crownY + 20);
      ctx.moveTo(tx, crownY + 34);
      ctx.lineTo(tx - 16, crownY + 14);
      ctx.moveTo(tx, crownY + 28);
      ctx.lineTo(tx + 15, crownY + 10);
      ctx.stroke();

      // Shaded lower canopy puffs
      ctx.fillStyle = tr.shade;
      ctx.beginPath();
      ctx.arc(tx - 18, crownY + 12, tr.r * 0.62, 0, Math.PI * 2);
      ctx.arc(tx + 20, crownY + 10, tr.r * 0.64, 0, Math.PI * 2);
      ctx.arc(tx, crownY + 4, tr.r * 0.78, 0, Math.PI * 2);
      ctx.fill();

      // Vibrant emerald middle foliage
      ctx.fillStyle = tr.hue;
      ctx.beginPath();
      ctx.arc(tx - 14, crownY + 2, tr.r * 0.6, 0, Math.PI * 2);
      ctx.arc(tx + 16, crownY + 2, tr.r * 0.58, 0, Math.PI * 2);
      ctx.arc(tx, crownY - 14, tr.r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Warm sunlit top crown highlight
      ctx.fillStyle = tr.hi;
      ctx.beginPath();
      ctx.arc(tx - 11, crownY - 16, tr.r * 0.42, 0, Math.PI * 2);
      ctx.arc(tx + 6, crownY - 24, tr.r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Sleek urban lamp posts (1.0x world scroll)
  for (let rep = -1; rep <= 1; rep++) {
    for (const lx0 of MID_LAMPS) {
      const lx = PHONE_X + lx0 - shift + rep * STREET_PERIOD;
      if (lx < PHONE_X - 50 || lx > PHONE_RIGHT + 50) continue;
      ctx.strokeStyle = '#334659';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, streetBaseY);
      ctx.lineTo(lx, 540);
      ctx.quadraticCurveTo(lx, 520, lx + 20, 520);
      ctx.lineTo(lx + 34, 520);
      ctx.stroke();

      // Lamp head & warm daylight reflection dot
      ctx.fillStyle = '#243444';
      safeRoundRect(ctx, lx + 24, 515, 22, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#fff3b8';
      ctx.beginPath();
      ctx.ellipse(lx + 35, 525, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Small base collar
      ctx.fillStyle = '#475c70';
      ctx.fillRect(lx - 6, streetBaseY - 18, 12, 18);
    }
  }

  // 4. Sidewalk & curb (1.0x paver joints)
  ctx.fillStyle = '#eef2f6';
  ctx.fillRect(PHONE_X, streetBaseY, PHONE_W, 24);
  ctx.strokeStyle = 'rgba(42, 62, 82, 0.16)';
  ctx.lineWidth = 1.5;
  const paverStep = 64;
  const paverShift = wrap(worldScroll, paverStep);
  for (let x = PHONE_X - paverShift; x <= PHONE_RIGHT + paverStep; x += paverStep) {
    ctx.beginPath();
    ctx.moveTo(x, streetBaseY);
    ctx.lineTo(x - 10, streetBaseY + 24);
    ctx.stroke();
  }
  ctx.fillStyle = '#cfd9e3';
  ctx.fillRect(PHONE_X, streetBaseY + 20, PHONE_W, 7);

  // 5. Crisp urban bike lane & dark asphalt foreground (GROUND_Y = 842!)
  const laneTop = 817;
  const laneBot = 892;
  const laneGrad = ctx.createLinearGradient(0, laneTop, 0, laneBot);
  laneGrad.addColorStop(0, '#13ad88');
  laneGrad.addColorStop(0.5, '#0f9676');
  laneGrad.addColorStop(1, '#0b7c62');
  ctx.fillStyle = laneGrad;
  ctx.fillRect(PHONE_X, laneTop, PHONE_W, laneBot - laneTop);

  // Subtle scrolling tree-canopy dappled shadows on emerald bike lane
  ctx.save();
  ctx.fillStyle = 'rgba(8, 56, 48, 0.16)';
  for (let rep = -1; rep <= 1; rep++) {
    for (const tr of MID_TREES) {
      const tx = PHONE_X + tr.x - shift + rep * STREET_PERIOD;
      if (tx < PHONE_X - 90 || tx > PHONE_RIGHT + 90) continue;
      ctx.beginPath();
      ctx.ellipse(tx + 12, 838, tr.r * 1.15, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Crisp solid white edge lines framing bike lane
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(PHONE_X, laneTop + 3, PHONE_W, 4);
  ctx.fillRect(PHONE_X, laneBot - 5, PHONE_W, 4.5);

  // Dashed white/mint lane centerline scrolling at EXACT 1.0x worldScroll (zero wheel slip!)
  const dashPeriod = 112;
  const dashShift = wrap(worldScroll, dashPeriod);
  ctx.fillStyle = 'rgba(244, 255, 250, 0.88)';
  for (let x = PHONE_X - dashShift - dashPeriod; x <= PHONE_RIGHT + dashPeriod; x += dashPeriod) {
    safeRoundRect(ctx, x, 853, 52, 5.5, 2.5);
    ctx.fill();
  }

  // Subtle cycling lane bollards standing along curb edge (1.0x world scroll)
  for (let rep = -1; rep <= 1; rep++) {
    for (const bx0 of MID_BOLLARDS) {
      const bx = PHONE_X + bx0 - shift + rep * STREET_PERIOD;
      if (bx < PHONE_X - 20 || bx > PHONE_RIGHT + 20) continue;
      // Bollard ground shadow
      ctx.fillStyle = 'rgba(6, 48, 38, 0.28)';
      ctx.beginPath();
      ctx.ellipse(bx + 8, laneTop + 2, 12, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sleek cylinder
      ctx.fillStyle = '#1f3042';
      safeRoundRect(ctx, bx - 4.5, laneTop - 32, 9, 34, 4);
      ctx.fill();
      // Reflective bright bands
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 4.5, laneTop - 24, 9, 4.5);
      ctx.fillStyle = '#4ff3c7';
      ctx.fillRect(bx - 4.5, laneTop - 16, 9, 3.2);
    }
  }

  // Crisp slate-asphalt lower deck below bike lane (high contrast for UI caption & progress bar)
  const asphalt = ctx.createLinearGradient(0, laneBot, 0, LOGIC_H);
  asphalt.addColorStop(0, '#2a3340');
  asphalt.addColorStop(0.45, '#1e2530');
  asphalt.addColorStop(1, '#141922');
  ctx.fillStyle = asphalt;
  ctx.fillRect(PHONE_X, laneBot, PHONE_W, LOGIC_H - laneBot);

  // Subtle scrolling asphalt grain hash lines (1.0x world scroll)
  const grainPeriod = 84;
  const grainShift = wrap(worldScroll, grainPeriod);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  for (let x = PHONE_X - grainShift; x <= PHONE_RIGHT + grainPeriod; x += grainPeriod) {
    ctx.fillRect(x, 906, 28, 2.5);
    ctx.fillRect(x + 40, 926, 22, 2);
    ctx.fillRect(x + 14, 948, 30, 2);
  }
}

function drawAeroWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer sleek road tire
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.2, 0, Math.PI * 2);
  ctx.strokeStyle = '#181e29';
  ctx.lineWidth = 6.8;
  ctx.stroke();

  // Subtle warm coral-gum sidewall pinstripe
  ctx.beginPath();
  ctx.arc(0, 0, r - 6.8, 0, Math.PI * 2);
  ctx.strokeStyle = '#ff8b78';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Deep-section modern carbon aero rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 12.2, 0, Math.PI * 2);
  ctx.strokeStyle = '#252e3f';
  ctx.lineWidth = 10.5;
  ctx.stroke();

  // Rotating rim accents & bladed spokes (unmistakable rolling motion cue)
  ctx.save();
  ctx.rotate(angle);
  for (let k = 0; k < 2; k++) {
    const a0 = k * Math.PI - 0.38;
    const a1 = k * Math.PI + 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, r - 12.2, a0, a1);
    ctx.strokeStyle = k === 0 ? '#ffffff' : '#ff4d72';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  // Bladed aero spokes (12 crisp radial pairs)
  ctx.strokeStyle = 'rgba(202, 214, 232, 0.78)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a) * (r - 17), Math.sin(a) * (r - 17));
    ctx.stroke();
  }

  // Bright gold/mint valve stem indicator
  ctx.strokeStyle = '#38f0c0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(r - 17, 0);
  ctx.lineTo(r - 24, 0);
  ctx.stroke();
  ctx.restore();

  // Center hub flange
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#1b2230';
  ctx.fill();
  ctx.strokeStyle = '#e5edf7';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = '#ff4d72';
  ctx.fill();

  ctx.restore();
}

function drawModernLeg(ctx, leg, isFar) {
  const fillCol = isFar ? '#e07a3d' : '#ff9a44';
  const hiCol = '#ffbe70';
  const outlineCol = '#1b2538';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft thigh plumage tuft
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10, leg.hip.y - 2);
  ctx.quadraticCurveTo(leg.hip.x - 4, leg.hip.y + 18, lerp(leg.hip.x, leg.ankle.x, 0.36), lerp(leg.hip.y, leg.ankle.y, 0.36));
  ctx.quadraticCurveTo(leg.hip.x + 12, leg.hip.y + 12, leg.hip.x + 8, leg.hip.y - 4);
  ctx.closePath();
  ctx.fillStyle = isFar ? '#d6e3f2' : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Upper & lower avian segments (backward-bending intertarsal ankle!)
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 8);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 10.6;
  ctx.stroke();
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 7.0;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2);
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 8.6;
  ctx.stroke();
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = 5.4;
  ctx.stroke();

  if (!isFar) {
    ctx.strokeStyle = hiCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(leg.hip.x + 1.5, leg.hip.y + 10);
    ctx.lineTo(leg.ankle.x + 1.5, leg.ankle.y);
    ctx.stroke();
  }

  // Intertarsal ankle knuckle
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Modern flat-vector webbed foot (styled crisp coral-orange sneaker-vibe highlight!)
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x - 1, leg.foot.y - 8, leg.foot.x + 13, leg.foot.y + 1);
  ctx.quadraticCurveTo(leg.foot.x + 3, leg.foot.y + 5.5, leg.foot.x - 10, leg.foot.y + 1);
  ctx.closePath();
  ctx.fillStyle = fillCol;
  ctx.fill();
  ctx.strokeStyle = outlineCol;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

function drawModernPedal(ctx, bb, pedal, isFar) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.strokeStyle = isFar ? '#2b3446' : '#1b2230';
  ctx.lineWidth = 6.2;
  ctx.stroke();
  if (!isFar) {
    ctx.strokeStyle = '#6c7c98';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.fillStyle = isFar ? '#161c28' : '#252f42';
  safeRoundRect(ctx, pedal.x - 11, pedal.y - 2.6, 22, 5.8, 2.5);
  ctx.fill();
  ctx.strokeStyle = '#ff4d72';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

function drawModernPelicanBike(ctx, pose, beatPulse) {
  const b = pose.bike;
  const p = pose.pelican;
  const ink = '#1a2436';

  ctx.save();

  // Subtle sunlit speed streaks trailing behind the bike
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const sy = 640 + i * 38;
    const len = 36 + (i % 2) * 28 + beatPulse * 14;
    const sx = 355 - (i % 3) * 18 - ((pose.t * 140 + i * 47) % 34);
    ctx.lineWidth = 2.6 - (i % 2) * 0.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - len, sy);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp grounded bike shadow right on emerald lane (GROUND_Y = 842)
  ctx.fillStyle = 'rgba(6, 52, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(CENTER_X, GROUND_Y + 3, 98, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Far pedal & leg
  drawModernPedal(ctx, b.bb, b.pedalLeft, true);
  drawModernLeg(ctx, p.legLeft, true);

  // Far wing gripping drop handlebar
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8, p.wingLeft.elbow.y - 6, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4, p.wingLeft.elbow.y + 8, p.wingLeft.shoulder.x - 8, p.wingLeft.shoulder.y + 12);
  ctx.closePath();
  ctx.fillStyle = '#cfddf0';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Deep-section aero wheels
  drawAeroWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawAeroWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Crisp aero drivetrain chain + chainring
  ctx.save();
  ctx.strokeStyle = '#1f2837';
  ctx.lineWidth = 2.6;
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
  ctx.arc(b.bb.x, b.bb.y, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#20293a';
  ctx.fill();
  ctx.strokeStyle = '#d8e3f2';
  ctx.lineWidth = 2.0;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 7.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ff4d72';
  ctx.fill();
  ctx.restore();

  // Modern electric coral-to-tangerine hydroformed aero road-bike frame
  const frameGrad = ctx.createLinearGradient(b.rearHub.x, b.seatCluster.y, b.headTop.x, b.bb.y);
  frameGrad.addColorStop(0, '#ff2e63');
  frameGrad.addColorStop(0.55, '#ff5364');
  frameGrad.addColorStop(1, '#ff7e47');

  const drawAeroTube = (a, c, w, col = frameGrad, hi = '#ffd1c2') => {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.strokeStyle = ink;
    ctx.lineWidth = w + 3.0;
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.stroke();
    if (hi) {
      ctx.strokeStyle = hi;
      ctx.lineWidth = Math.max(1, w * 0.24);
      ctx.stroke();
    }
  };

  drawAeroTube(b.rearHub, b.bb, 5.2);
  drawAeroTube(b.rearHub, b.seatCluster, 4.6);
  drawAeroTube(b.bb, b.seatCluster, 6.8);
  drawAeroTube(b.seatCluster, b.headTop, 5.8);
  drawAeroTube(b.bb, b.headBottom, 7.6);
  drawAeroTube(b.headTop, b.headBottom, 7.8);
  // Matte carbon aero fork
  drawAeroTube(b.headBottom, b.frontHub, 5.6, '#1f293b', '#6d82a3');

  // Crisp tiny white aero decal stripe on down tube
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(lerp(b.bb.x, b.headBottom.x, 0.28), lerp(b.bb.y, b.headBottom.y, 0.28));
  ctx.lineTo(lerp(b.bb.x, b.headBottom.x, 0.72), lerp(b.bb.y, b.headBottom.y, 0.72));
  ctx.stroke();

  // Seatpost, stem & sleek aero drop bar with mint grip tape
  ctx.strokeStyle = '#1f293b';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10, b.stemTop.y - 6, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7.4;
  ctx.stroke();
  ctx.strokeStyle = '#25f0bf';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Minimalist coral-accent road bell
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3, 5, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#ffcf48';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Sleek modern matte road saddle
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 7, b.saddleRear.x + 4, b.saddleRear.y + 4.5);
  ctx.closePath();
  ctx.fillStyle = '#1d2534';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Tail feathers
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12, p.tailBase.y + (i - 1.5) * 4.5);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.5), lerp(p.tailBase.y, tip.y, 0.5) - 4, tip.x, tip.y);
    ctx.quadraticCurveTo(lerp(p.tailBase.x, tip.x, 0.45), lerp(p.tailBase.y, tip.y, 0.45) + 6.5, p.tailBase.x + 8, p.tailBase.y + (i - 1.5) * 5.2 + 6);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? '#ffffff' : '#dce8f6';
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Pelican plump sculpted modern editorial body + graceful S-neck
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2, p.tailBase.y + 4);
  ctx.bezierCurveTo(p.back.x - 10, p.back.y - 4, p.shoulder.x - 8, p.shoulder.y - 8, p.neckBase.x - 8, p.neckBase.y - 6);
  ctx.bezierCurveTo(p.neckMid.x - 22, p.neckMid.y + 12, p.head.x - 22, p.head.y + 2, p.crown.x - 4, p.crown.y + 2);
  ctx.lineTo(p.crestTips[0].x, p.crestTips[0].y);
  ctx.lineTo(p.crown.x + 2, p.crown.y + 3);
  ctx.quadraticCurveTo(p.head.x + 6, p.head.y - 14, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(p.neckMid.x + 14, p.neckMid.y + 4, p.breast.x + 18, p.breast.y - 18, p.breast.x + 8, p.breast.y + 10);
  ctx.bezierCurveTo(p.belly.x + 20, p.belly.y + 24, p.pelvis.x - 10, p.pelvis.y + 18, p.tailBase.x + 4, p.tailBase.y + 14);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(p.head.x, p.head.y - 10, p.belly.x, p.belly.y + 22);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.68, '#f6f9ff');
  bodyGrad.addColorStop(1, '#d7e4f5');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.stroke();

  // Warm sunlit golden rim highlight along back & neck curve
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 240, 178, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 8, p.tailBase.y);
  ctx.bezierCurveTo(p.back.x - 8, p.back.y - 2, p.shoulder.x - 6, p.shoulder.y - 5, p.neckBase.x - 6, p.neckBase.y - 4);
  ctx.stroke();
  ctx.restore();

  // Juicy coral-peach gular pouch with soft facet highlight
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8, p.pouchMid.y + 4, p.pouchMid.x + 16, p.pouchMid.y + 2, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const pouchGrad = ctx.createLinearGradient(p.pouchBack.x, p.beakBaseBottom.y, p.pouchMid.x, p.pouchMid.y);
  pouchGrad.addColorStop(0, '#ffc0ae');
  pouchGrad.addColorStop(0.55, '#ff8e79');
  pouchGrad.addColorStop(1, '#e85d52');
  ctx.fillStyle = pouchGrad;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Subtle pouch rib curve
  ctx.strokeStyle = 'rgba(182, 54, 48, 0.3)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 14, p.beakBaseBottom.y + 2);
  ctx.quadraticCurveTo(p.pouchMid.x - 8, p.pouchMid.y - 7, p.pouchMid.x + 8, p.pouchMid.y - 12);
  ctx.stroke();

  // High-saturation sunny amber-gold upper bill
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6, p.beakTip.y + 3);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const beakGrad = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakBaseBottom.x, p.beakBaseBottom.y + 12);
  beakGrad.addColorStop(0, '#ffcb47');
  beakGrad.addColorStop(0.65, '#ff9f2e');
  beakGrad.addColorStop(1, '#e07222');
  ctx.fillStyle = beakGrad;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  // Glossy bill ridge streak
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 6, p.beakBaseTop.y + 3.5);
  ctx.lineTo(p.beakTip.x - 10, p.beakTip.y + 0.8);
  ctx.strokeStyle = 'rgba(255, 250, 224, 0.85)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Trendy aero cycling cap perched cleanly on p.crown!
  ctx.save();
  ctx.translate(p.crown.x + 2, p.crown.y + 5);
  ctx.rotate(pose.pitch * 0.6 - 0.08);
  // Crisp white/coral racing cap dome
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.quadraticCurveTo(-14, -18, 8, -16);
  ctx.quadraticCurveTo(18, -14, 20, 2);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.stroke();
  // Coral & mint center racing stripe
  ctx.beginPath();
  ctx.moveTo(-3, 3);
  ctx.quadraticCurveTo(-1, -15, 7, -15.5);
  ctx.lineTo(11, -14.5);
  ctx.quadraticCurveTo(7, -6, 6, 3);
  ctx.closePath();
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, 3);
  ctx.quadraticCurveTo(-5, -14, 2, -15.2);
  ctx.lineTo(4, -15.2);
  ctx.quadraticCurveTo(-1, -6, -1, 3);
  ctx.closePath();
  ctx.fillStyle = '#18d4aa';
  ctx.fill();
  // Snappy flipped-up visor brim
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.quadraticCurveTo(28, -9, 34, -4);
  ctx.quadraticCurveTo(27, 4, 15, 4);
  ctx.closePath();
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.restore();

  // Trendy reflective cycling visor sunglasses wrapping cleanly across p.eye!
  ctx.save();
  // Dark temple arm behind visor
  ctx.strokeStyle = '#182230';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 18, p.eye.y - 2);
  ctx.lineTo(p.eye.x - 2, p.eye.y - 2);
  ctx.stroke();

  // Sleek wraparound iridescent lens
  const lensGrad = ctx.createLinearGradient(p.eye.x - 4, p.eye.y - 7, p.eye.x + 12, p.eye.y + 7);
  lensGrad.addColorStop(0, '#00d9c0');
  lensGrad.addColorStop(0.52, '#3d72ff');
  lensGrad.addColorStop(1, '#ff3d8c');
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 6, p.eye.y - 6.5);
  ctx.quadraticCurveTo(p.eye.x + 7, p.eye.y - 8, p.eye.x + 13, p.eye.y - 2.5);
  ctx.quadraticCurveTo(p.eye.x + 10, p.eye.y + 6.5, p.eye.x + 2, p.eye.y + 6);
  ctx.quadraticCurveTo(p.eye.x - 5, p.eye.y + 5.5, p.eye.x - 6, p.eye.y - 6.5);
  ctx.closePath();
  ctx.fillStyle = lensGrad;
  ctx.fill();
  ctx.strokeStyle = '#182230';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Sharp white diagonal sunglasses glint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 1, p.eye.y - 5.5);
  ctx.lineTo(p.eye.x + 3.5, p.eye.y - 5.5);
  ctx.lineTo(p.eye.x - 0.5, p.eye.y + 4.5);
  ctx.lineTo(p.eye.x - 4, p.eye.y + 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Near folded wing with bold navy primary feather tips
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18, w.shoulder.y + 10);
  ctx.quadraticCurveTo(w.shoulder.x + 2, w.shoulder.y - 8, w.elbow.x + 12, w.elbow.y - 10);
  ctx.quadraticCurveTo(w.wrist.x + 6, w.wrist.y - 4, w.hand.x + 3, w.hand.y + 1);
  ctx.quadraticCurveTo(w.elbow.x - 8, w.elbow.y + 14, w.shoulder.x - 28, w.shoulder.y + 24);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Bold electric slate-navy flight feathers
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 22, w.shoulder.y + 16);
  ctx.quadraticCurveTo(w.elbow.x - 12, w.elbow.y + 6, w.elbow.x - 2, w.elbow.y + 4);
  ctx.quadraticCurveTo(w.elbow.x - 8, w.elbow.y + 14, w.shoulder.x - 28, w.shoulder.y + 24);
  ctx.closePath();
  ctx.fillStyle = '#202e47';
  ctx.fill();

  // Clean wing covert curve accent
  ctx.strokeStyle = 'rgba(130, 158, 198, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 8, w.shoulder.y + 8);
  ctx.quadraticCurveTo(w.elbow.x - 4, w.elbow.y - 2, w.wrist.x - 4, w.wrist.y);
  ctx.stroke();

  // Near leg & pedal
  drawModernLeg(ctx, p.legRight, false);
  drawModernPedal(ctx, b.bb, b.pedalRight, false);

  ctx.restore();
}

function drawDanmakuAndHearts(ctx, local, t, beatPulse, progress) {
  // 1. Deadpan scrolling danmaku pills drifting smoothly across open upper sky (y: 145..375)
  const travelW = PHONE_W + 280;
  for (let i = 0; i < DANMAKU_ITEMS.length; i++) {
    const d = DANMAKU_ITEMS[i];
    const age = local - d.offset * 0.42;
    const rawX = PHONE_RIGHT + 110 - wrap(age * d.speed + i * 95, travelW);
    const bobY = Math.sin(t * 2.4 + i * 1.3) * 3.5;
    const cy = d.y + bobY;

    if (rawX > PHONE_RIGHT + 120 || rawX < PHONE_X - 240) continue;

    ctx.save();
    ctx.font = `600 15px ${FONT_ZH}`;
    const textW = ctx.measureText(d.text).width;
    const pillW = textW + 42;
    const pillH = 29;
    const pillAlpha = clamp(
      smoothstep(PHONE_X - 180, PHONE_X + 20, rawX + pillW) *
      (1 - smoothstep(PHONE_RIGHT - 18, PHONE_RIGHT + 95, rawX)),
      0,
      1
    );
    if (pillAlpha <= 0.02) {
      ctx.restore();
      continue;
    }

    const scalePulse = 1 + beatPulse * 0.035;
    ctx.translate(rawX + pillW * 0.5, cy);
    ctx.scale(scalePulse, scalePulse);
    ctx.globalAlpha = 0.88 * pillAlpha;

    // Frosted translucent pill container
    ctx.fillStyle = 'rgba(18, 28, 44, 0.56)';
    safeRoundRect(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Fictional tiny avatar circle dot (zero brand/portrait photos)
    ctx.beginPath();
    ctx.arc(-pillW * 0.5 + 15, 0, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = d.color;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 10px ${FONT_ZH}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.badge, -pillW * 0.5 + 15, 0.5);

    // Comment text
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 14.5px ${FONT_ZH}`;
    ctx.textAlign = 'left';
    ctx.fillText(d.text, -pillW * 0.5 + 31, 0.5);
    ctx.restore();
  }

  // 2. Bar 2 viral hearts explosion + continuous floating hearts above the Like button
  const viralBoost = smoothstep(1.6, 2.4, local) * (1 - 0.35 * smoothstep(4.8, 6.0, local));
  const activeCount = Math.floor(8 + viralBoost * 8);
  for (let i = 0; i < activeCount; i++) {
    const h = HEART_STREAM[i];
    const u = wrap(local * h.speed + h.phase, 1.0);
    const y = lerp(522, 168, u);
    const x = h.baseX + Math.sin(u * Math.PI * h.driftFreq + h.seed) * h.driftAmp;
    const fade = smoothstep(0, 0.14, u) * (1 - smoothstep(0.66, 1.0, u));
    const pop = lerp(0.55, 1.15, smoothstep(0, 0.22, u)) + beatPulse * 0.14;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pop, pop);
    ctx.globalAlpha = fade * (0.72 + viralBoost * 0.25);
    drawHeartPath(ctx, 0, 0, h.size);
    ctx.fillStyle = h.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.restore();
  }

  // Subtle popping "+999" ring right above heart button on strong beats in bar 1/2
  const burstPhase = (local % 0.5) / 0.5;
  if (local >= 1.8 && local <= 5.6 && burstPhase < 0.72) {
    const bp = burstPhase / 0.72;
    ctx.save();
    ctx.globalAlpha = (1 - bp) * 0.92;
    ctx.fillStyle = '#fff5f7';
    ctx.font = `800 13px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 51, 102, 0.85)';
    ctx.shadowBlur = 8;
    ctx.fillText(progress > 0.55 ? '+1024' : '+999', PHONE_RIGHT - 48, 502 - bp * 32);
    ctx.restore();
  }
}

function drawAppUI(ctx, local, t, beatPulse, progress) {
  const safeLocal = clamp(local, 0, SCENE_DUR);

  // 1. Soft dark bottom vignette scrim for crystal-clear UI contrast
  const botScrim = ctx.createLinearGradient(0, 770, 0, LOGIC_H);
  botScrim.addColorStop(0, 'rgba(8, 12, 20, 0)');
  botScrim.addColorStop(0.55, 'rgba(8, 12, 20, 0.52)');
  botScrim.addColorStop(1, 'rgba(6, 9, 15, 0.88)');
  ctx.fillStyle = botScrim;
  ctx.fillRect(PHONE_X, 770, PHONE_W, LOGIC_H - 770);

  // 2. Tiny subtle fictional phone top status bar (no real brand mark)
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 30, 0.34)';
  safeRoundRect(ctx, CENTER_X - 42, 8, 84, 15, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `600 11.5px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('20:26', PHONE_X + 20, 16);
  // Minimal signal + battery outline
  const batX = PHONE_RIGHT - 44;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 1.2;
  safeRoundRect(ctx, batX, 11, 22, 10, 2.5);
  ctx.stroke();
  ctx.fillStyle = '#4ef5c5';
  ctx.fillRect(batX + 2, 13, 16, 6);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.fillRect(batX + 23, 13.5, 2, 5);
  ctx.restore();

  // 3. Clean modern pill title badge inside top of 9:16 safe area
  ctx.save();
  const badgeW = 398;
  const badgeH = 60;
  const badgeX = CENTER_X - badgeW * 0.5;
  const badgeY = 34;

  ctx.fillStyle = 'rgba(12, 20, 34, 0.62)';
  safeRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Vibrant coral live dot
  ctx.beginPath();
  ctx.arc(badgeX + 28, badgeY + 24, 5.5 + beatPulse * 1.1, 0, Math.PI * 2);
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(badgeX + 28, badgeY + 24, 9.5 + beatPulse * 2.0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 51, 102, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 23px ${FONT_ZH}`;
  ctx.fillText('20 · 竖屏短视频', badgeX + 46, badgeY + 24);

  ctx.fillStyle = 'rgba(220, 238, 255, 0.9)';
  ctx.font = `600 13px ${FONT_EN}`;
  ctx.fillText('Vertical Short Video · 2020s', badgeX + 46, badgeY + 46);

  // Subtle right tag pill
  ctx.fillStyle = 'rgba(255, 51, 102, 0.9)';
  safeRoundRect(ctx, badgeX + badgeW - 68, badgeY + 18, 52, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 11.5px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('9:16', badgeX + badgeW - 42, badgeY + 30.5);
  ctx.restore();

  // 4. Right vertical action stack (clear of pelican front wheel at x=630!)
  const rx = PHONE_RIGHT - 46; // 735.25

  // 4a. Fictional creator avatar circle + follow plus pill
  ctx.save();
  ctx.beginPath();
  ctx.arc(rx, 456, 25, 0, Math.PI * 2);
  const avGrad = ctx.createLinearGradient(rx - 22, 434, rx + 22, 478);
  avGrad.addColorStop(0, '#ff5f6d');
  avGrad.addColorStop(1, '#ffc371');
  ctx.fillStyle = avGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Tiny minimal pelican profile emblem inside avatar
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(rx - 4, 454, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9c2a';
  ctx.beginPath();
  ctx.moveTo(rx + 2, 450);
  ctx.lineTo(rx + 18, 455);
  ctx.lineTo(rx + 2, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#182436';
  ctx.beginPath();
  ctx.arc(rx - 1, 452, 2, 0, Math.PI * 2);
  ctx.fill();

  // Little coral '+' follow badge
  ctx.beginPath();
  ctx.arc(rx, 480, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx - 4.2, 480);
  ctx.lineTo(rx + 4.2, 480);
  ctx.moveTo(rx, 475.8);
  ctx.lineTo(rx, 484.2);
  ctx.stroke();
  ctx.restore();

  // Subtle dark icon drop-shadow helper
  const setUiShadow = () => {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
  };
  const clearUiShadow = () => {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  };

  // 4b. Heart / Like button + popping animated counter
  const heartCount = Math.floor(128400 + easeOutBack(clamp(safeLocal / SCENE_DUR, 0, 1)) * 18600);
  const likeLabel = `${(heartCount / 10000).toFixed(1)}w`;
  ctx.save();
  ctx.translate(rx, 540);
  const hScale = 1 + beatPulse * 0.16;
  ctx.scale(hScale, hScale);
  setUiShadow();
  drawHeartPath(ctx, 0, 0, 19);
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  clearUiShadow();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(likeLabel, rx, 560);

  // 4c. Comment bubble
  ctx.save();
  ctx.translate(rx, 624);
  setUiShadow();
  ctx.beginPath();
  ctx.arc(0, -1, 17.5, Math.PI * 0.72, Math.PI * 2.28);
  ctx.quadraticCurveTo(10, 14, -2, 16.5);
  ctx.lineTo(-10, 19);
  ctx.quadraticCurveTo(-8, 12, -13, 9);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  clearUiShadow();
  ctx.fillStyle = '#1b2636';
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.arc(dx, -1, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillText('6000', rx, 646);

  // 4d. Bookmark / Star icon
  ctx.save();
  ctx.translate(rx, 706);
  setUiShadow();
  ctx.beginPath();
  ctx.moveTo(-12, -15);
  ctx.lineTo(12, -15);
  ctx.lineTo(12, 15);
  ctx.lineTo(0, 6);
  ctx.lineTo(-12, 15);
  ctx.closePath();
  ctx.fillStyle = '#ffd152';
  ctx.fill();
  clearUiShadow();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillText('2.1w', rx, 728);

  // 4e. Share forward arrow icon (generic crisp curved arrow)
  ctx.save();
  ctx.translate(rx, 788);
  setUiShadow();
  ctx.beginPath();
  ctx.moveTo(-15, 11);
  ctx.quadraticCurveTo(-13, -7, 4, -7);
  ctx.lineTo(4, -15);
  ctx.lineTo(18, -1);
  ctx.lineTo(4, 13);
  ctx.lineTo(4, 5);
  ctx.quadraticCurveTo(-8, 5, -15, 11);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  clearUiShadow();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 13px ${FONT_MONO}`;
  ctx.fillText('9420', rx, 810);

  // 4f. Spinning generic vinyl disc icon + drifting notes
  ctx.save();
  ctx.translate(rx, 876);
  ctx.rotate(t * 2.2);
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, Math.PI * 2);
  ctx.fillStyle = '#151922';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(130, 148, 174, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0.2, 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 16, 3.3, 5.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ff3366';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#151922';
  ctx.fill();
  ctx.restore();

  // Tiny drifting geometric note glyphs rising off spinning vinyl
  for (let n = 0; n < 2; n++) {
    const nu = wrap(t * 0.72 + n * 0.5, 1.0);
    const nx = rx - 14 - nu * 20 + Math.sin(nu * 6 + n) * 4;
    const ny = 860 - nu * 36;
    const na = smoothstep(0, 0.2, nu) * (1 - smoothstep(0.65, 1, nu));
    ctx.save();
    ctx.globalAlpha = na * 0.9;
    ctx.fillStyle = n === 0 ? '#ffffff' : '#4ff3c7';
    ctx.font = `700 16px ${FONT_EN}`;
    ctx.textAlign = 'center';
    ctx.fillText(n === 0 ? '♪' : '♫', nx, ny);
    ctx.restore();
  }

  // 5. Bottom-left fictional handle, deadpan caption, hashtags & fictional soundtrack line
  const tx = PHONE_X + 22;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Fictional handle + small verified teal dot
  ctx.font = `700 19px ${FONT_EN}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('@pelican_daily', tx, 892);
  const hw = ctx.measureText('@pelican_daily').width;
  ctx.beginPath();
  ctx.arc(tx + hw + 13, 892, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#19d2b0';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tx + hw + 9.5, 892);
  ctx.lineTo(tx + hw + 12, 894.8);
  ctx.lineTo(tx + hw + 16.5, 889.5);
  ctx.stroke();

  // Caption line
  ctx.font = `600 18.5px ${FONT_ZH}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fillText('当人类连续画了6000年鹈鹕骑车', tx, 922);

  // Fictional hashtags
  ctx.font = `600 15.5px ${FONT_ZH}`;
  ctx.fillStyle = '#7bf5db';
  ctx.fillText('#鹈鹕测试   #文艺复兴骑行', tx, 948);

  // Fictional audio ticker
  ctx.font = `500 13px ${FONT_ZH}`;
  ctx.fillStyle = 'rgba(226, 236, 248, 0.86)';
  ctx.fillText('♪ 原声 — 120 BPM 车铃进行曲 · 全网热播', tx, 970);
  ctx.restore();

  // 6. Exact playback scrubber progress bar: 0% at local=0, EXACTLY 100% at local=6.0!
  const barX = PHONE_X + 12;
  const barW = PHONE_W - 24;
  const barY = 985;
  const barH = 4.5;

  // Tiny tabular timecode above right end of scrubber bar
  ctx.save();
  ctx.font = `600 11.5px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  const secTxt = safeLocal.toFixed(1).padStart(3, '0');
  ctx.fillText(`00:0${secTxt} / 00:06.0`, PHONE_RIGHT - 14, barY - 6);

  // Background rail
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  safeRoundRect(ctx, barX, barY, barW, barH, barH * 0.5);
  ctx.fill();

  // Filled progress bar strictly proportional to progress = clamp(local / 6.0, 0, 1)
  const fillW = barW * progress;
  if (fillW > 0.5) {
    const pg = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    pg.addColorStop(0, '#ff3366');
    pg.addColorStop(0.55, '#ff7b54');
    pg.addColorStop(1, '#ffffff');
    ctx.fillStyle = pg;
    safeRoundRect(ctx, barX, barY, fillW, barH, barH * 0.5);
    ctx.fill();
  }

  // Scrubber glowing thumb knob
  const knobX = barX + fillW;
  const knobY = barY + barH * 0.5;
  ctx.beginPath();
  ctx.arc(knobX, knobY, 6.2 + beatPulse * 1.1, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255, 51, 102, 0.85)';
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.restore();
}

export default {
  id: 'shortvideo',
  index: 20,
  zh: '竖屏短视频',
  en: 'Vertical Short Video',
  era: '2020s',
  pinnedMode: 'full',

  render(ctx, env) {
    const local = Number.isFinite(env.local) ? env.local : 0;
    const dur = env.sceneDuration || SCENE_DUR;
    const t = Number.isFinite(env.t) ? env.t : 119 + local;
    const scrollSpeed = env.scrollSpeed || SCROLL_SPEED;
    const dx = Number.isFinite(env.scrollDx) ? env.scrollDx : 0;

    // Exact progress sync: 0.0 at local=0, EXACTLY 1.0 at local=6.0
    const progress = clamp(local / dur, 0, 1);

    // Beat pulse helper (120 BPM => 0.5s beat)
    const beatPhase = Number.isFinite(env.beatPhase) ? env.beatPhase : (t % 0.5) / 0.5;
    const beatPulse = Math.exp(-beatPhase * 5.2);

    // World scroll inside the pinned 9:16 window (1.0x road speed, zero wheel slip!)
    const worldScroll = local * scrollSpeed;

    // CRITICAL: Full-pinned scene cancels stage scrollDx and renders with env.rawPose!
    ctx.save();
    ctx.translate(-dx, 0);

    // 1. Clean matte-black pillarbox bars filling generously beyond viewport & punch zoom
    ctx.fillStyle = '#06070a';
    ctx.fillRect(LOGIC_MIN_X - 240, -40, (LOGIC_MAX_X - LOGIC_MIN_X) + 480, LOGIC_H + 80);

    // Subtle ambient colored cinema glow leaking softly onto matte-black pillarboxes
    const leftGlow = ctx.createLinearGradient(PHONE_X - 150, 0, PHONE_X, 0);
    leftGlow.addColorStop(0, 'rgba(6, 7, 10, 0)');
    leftGlow.addColorStop(1, 'rgba(44, 154, 245, 0.14)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(PHONE_X - 150, 0, 150, LOGIC_H);

    const rightGlow = ctx.createLinearGradient(PHONE_RIGHT, 0, PHONE_RIGHT + 150, 0);
    rightGlow.addColorStop(0, 'rgba(255, 64, 112, 0.13)');
    rightGlow.addColorStop(1, 'rgba(6, 7, 10, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(PHONE_RIGHT, 0, 150, LOGIC_H);

    // 2. Clipped centered 9:16 vertical phone screen
    withClip(
      ctx,
      (c) => {
        c.rect(PHONE_X, 0, PHONE_W, PHONE_H);
      },
      (c) => {
        drawSkyAndParallax(c, worldScroll, t, beatPulse);
        drawMidgroundStreet(c, worldScroll);
        drawModernPelicanBike(c, env.rawPose, beatPulse);
        drawDanmakuAndHearts(c, local, t, beatPulse, progress);
        drawAppUI(c, local, t, beatPulse, progress);

        // Subtle glass bezel edge inner shadow along left/right edges of vertical screen
        const lEdge = c.createLinearGradient(PHONE_X, 0, PHONE_X + 16, 0);
        lEdge.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
        lEdge.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = lEdge;
        c.fillRect(PHONE_X, 0, 16, PHONE_H);

        const rEdge = c.createLinearGradient(PHONE_RIGHT - 16, 0, PHONE_RIGHT, 0);
        rEdge.addColorStop(0, 'rgba(0, 0, 0, 0)');
        rEdge.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
        c.fillStyle = rEdge;
        c.fillRect(PHONE_RIGHT - 16, 0, 16, PHONE_H);
      }
    );

    // 3. Crisp metallic hairline phone bezel borders flanking the 9:16 window
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(PHONE_X, 0);
    ctx.lineTo(PHONE_X, PHONE_H);
    ctx.moveTo(PHONE_RIGHT, 0);
    ctx.lineTo(PHONE_RIGHT, PHONE_H);
    ctx.stroke();

    ctx.restore();
  },
};
