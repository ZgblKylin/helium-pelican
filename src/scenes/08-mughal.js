// Scene 08: 莫卧儿细密画 / Mughal Miniature / 约1600
// Pure deterministic Canvas 2D renderer. Zero Math.random(). Zero external assets.
// Features jewel-tone gouache, burnished gold leaf, pietra dura marble inlay,
// symmetrical Charbagh pool, illuminated hashiya borders, and multi-viewpoint courtly perspective.

const WORLD_MIN_X = -1500;
const WORLD_MAX_X = 2500;
const WORLD_W = WORLD_MAX_X - WORLD_MIN_X;

const PALETTE = {
  ivory: '#f3e7cb',
  ivoryLight: '#fcf6e6',
  marble: '#f5efe0',
  marbleShade: '#d8cfb8',
  sandstone: '#b64f38',
  sandstoneDark: '#873322',
  lapis: '#19366a',
  lapisMid: '#244b8f',
  ultramarine: '#1a3d80',
  peacock: '#14795c',
  peacockBright: '#1e9a76',
  emerald: '#155c3e',
  cypress: '#143828',
  turquoise: '#1ea8a0',
  turquoiseLight: '#49d1c7',
  vermilion: '#c23626',
  ruby: '#9c1f28',
  saffron: '#e49a28',
  gold: '#d8a632',
  goldBright: '#f6dc84',
  goldDark: '#8f6517',
  ink: '#241811',
  pouch: '#e38d76',
  pouchShade: '#bf624d',
};

function drawCuspedArchPath(ctx, cx, bottomY, w, h, lobes = 5) {
  const hw = w * 0.5;
  const springY = bottomY - h * 0.52;
  const apexY = bottomY - h;
  ctx.beginPath();
  ctx.moveTo(cx - hw, bottomY);
  ctx.lineTo(cx - hw, springY);

  // Left multifoil side rising smoothly to apex
  for (let i = 0; i < lobes; i++) {
    const t0 = i / lobes;
    const t1 = (i + 1) / lobes;
    const tm = (t0 + t1) * 0.5;
    const x0 = cx - hw * (1 - t0 * t0 * 0.92 - t0 * 0.08);
    const y0 = springY + (apexY - springY) * Math.sin(t0 * Math.PI * 0.5);
    const x1 = cx - hw * (1 - t1 * t1 * 0.92 - t1 * 0.08);
    const y1 = springY + (apexY - springY) * Math.sin(t1 * Math.PI * 0.5);
    const xm = cx - hw * (1 - tm * tm * 0.92 - tm * 0.08) + 4.5;
    const ym = springY + (apexY - springY) * Math.sin(tm * Math.PI * 0.5) - 5.5;
    ctx.quadraticCurveTo(xm, ym, x1, y1);
    void x0;
    void y0;
  }
  // Right multifoil side descending back to spring
  for (let i = lobes - 1; i >= 0; i--) {
    const t0 = (i + 1) / lobes;
    const t1 = i / lobes;
    const tm = (t0 + t1) * 0.5;
    const x1 = cx + hw * (1 - t1 * t1 * 0.92 - t1 * 0.08);
    const y1 = springY + (apexY - springY) * Math.sin(t1 * Math.PI * 0.5);
    const xm = cx + hw * (1 - tm * tm * 0.92 - tm * 0.08) - 4.5;
    const ym = springY + (apexY - springY) * Math.sin(tm * Math.PI * 0.5) - 5.5;
    ctx.quadraticCurveTo(xm, ym, x1, y1);
    void t0;
  }
  ctx.lineTo(cx + hw, bottomY);
  ctx.closePath();
}

function drawOnionDome(ctx, cx, baseY, r, h, fillCol, shadeCol, finialH = 26) {
  ctx.save();
  // Bulbous marble dome
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.72, baseY);
  ctx.bezierCurveTo(
    cx - r * 1.18, baseY - h * 0.28,
    cx - r * 0.92, baseY - h * 0.78,
    cx, baseY - h
  );
  ctx.bezierCurveTo(
    cx + r * 0.92, baseY - h * 0.78,
    cx + r * 1.18, baseY - h * 0.28,
    cx + r * 0.72, baseY
  );
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - r, baseY, cx + r, baseY);
  g.addColorStop(0, shadeCol);
  g.addColorStop(0.32, fillCol);
  g.addColorStop(0.75, '#fff9ec');
  g.addColorStop(1, shadeCol);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Inverted lotus petal collar at top of dome
  ctx.beginPath();
  const ly = baseY - h + 6;
  ctx.moveTo(cx - r * 0.26, ly + 8);
  for (let i = -2; i <= 2; i++) {
    ctx.quadraticCurveTo(cx + i * r * 0.1, ly - 5, cx + (i + 0.5) * r * 0.11, ly + 8);
  }
  ctx.closePath();
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Gilded kalasha finial spire
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - h + 2);
  ctx.lineTo(cx, baseY - h - finialH);
  ctx.stroke();

  const beads = [0.22, 0.52, 0.78];
  for (let i = 0; i < beads.length; i++) {
    const br = (3 - i) * 1.6 + 1.2;
    ctx.beginPath();
    ctx.arc(cx, baseY - h - finialH * beads[i], br, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.goldBright;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCypressTree(ctx, cx, baseY, w, h, seed, kit) {
  const rng = kit.rngFrom(seed);
  ctx.save();
  // Short dark trunk
  ctx.fillStyle = '#4c321e';
  ctx.fillRect(cx - w * 0.1, baseY - h * 0.1, w * 0.2, h * 0.12);

  // Flame-like tapered silhouette
  ctx.beginPath();
  ctx.moveTo(cx, baseY - h);
  ctx.bezierCurveTo(
    cx + w * 0.34, baseY - h * 0.74,
    cx + w * 0.58, baseY - h * 0.3,
    cx + w * 0.36, baseY - h * 0.08
  );
  ctx.quadraticCurveTo(cx, baseY - h * 0.02, cx - w * 0.36, baseY - h * 0.08);
  ctx.bezierCurveTo(
    cx - w * 0.58, baseY - h * 0.3,
    cx - w * 0.34, baseY - h * 0.74,
    cx, baseY - h
  );
  ctx.closePath();
  ctx.fillStyle = PALETTE.cypress;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Meticulous miniature needle tufts in peacock-emerald and subtle gold tips
  const tufts = Math.round(h / 11);
  for (let i = 0; i < tufts; i++) {
    const u = i / Math.max(1, tufts - 1);
    const ty = baseY - h * (0.12 + u * 0.8);
    const maxSpan = Math.sin(u * Math.PI) * w * 0.36;
    const tx = cx + rng.range(-maxSpan, maxSpan);
    ctx.strokeStyle = rng.chance(0.2) ? PALETTE.gold : PALETTE.peacock;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 3);
    ctx.quadraticCurveTo(tx + rng.range(-3, 3), ty - 3, tx + rng.range(-5, 5), ty - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniatureCloud(ctx, cx, cy, scale, local, phase) {
  const drift = Math.sin(local * 0.35 + phase) * 8;
  ctx.save();
  ctx.translate(cx + drift, cy);
  ctx.scale(scale, scale);

  // Persian/Mughal ribbon cloud (tai-inspired curling scroll)
  ctx.beginPath();
  ctx.moveTo(-64, 6);
  ctx.bezierCurveTo(-50, -14, -22, -16, -6, -4);
  ctx.bezierCurveTo(4, -22, 34, -20, 44, -2);
  ctx.bezierCurveTo(58, -6, 70, 4, 58, 12);
  ctx.bezierCurveTo(42, 18, 22, 10, 8, 12);
  ctx.bezierCurveTo(-8, 18, -32, 12, -46, 16);
  ctx.bezierCurveTo(-60, 18, -72, 12, -64, 6);
  ctx.closePath();
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Inner spiral ink hairline
  ctx.strokeStyle = PALETTE.lapisMid;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(-18, 3, 7, 0.4, Math.PI * 1.75);
  ctx.moveTo(12, 2);
  ctx.arc(22, 2, 8, Math.PI, Math.PI * 2.55);
  ctx.stroke();
  ctx.restore();
}

function drawMughalFlowerRosette(ctx, cx, cy, r, petalCol, centerCol, goldCol) {
  ctx.save();
  ctx.translate(cx, cy);
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.34, -r * 0.56, 0, -r);
    ctx.quadraticCurveTo(-r * 0.34, -r * 0.56, 0, 0);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? petalCol : goldCol;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 0.65;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = centerCol;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}

function drawIlluminatedHashiyaBand(ctx, x0, x1, y, h, flip = false) {
  ctx.save();
  const w = x1 - x0;
  // Lapis lazuli outer base
  ctx.fillStyle = PALETTE.lapis;
  ctx.fillRect(x0, y, w, h);

  // Inner gold framed channel
  const pad = 8;
  ctx.fillStyle = PALETTE.emerald;
  ctx.fillRect(x0, y + pad, w, h - pad * 2);

  // Crisp gold leaf framing bands
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x0, y + pad - 3, w, 3);
  ctx.fillRect(x0, y + h - pad, w, 3);
  ctx.fillRect(x0, flip ? y : y + h - 3, w, 3);

  // Thin vermilion inner bead rule
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fillRect(x0, flip ? y + h - 5 : y + 2, w, 2.2);

  // Seamless repeating floral arabesque vine & rosettes
  const step = 96;
  const start = Math.floor(x0 / step) * step;
  const cy = y + h * 0.5;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let px = start; px < x1 + step; px += step) {
    ctx.moveTo(px, cy);
    ctx.bezierCurveTo(px + step * 0.25, cy - h * 0.34, px + step * 0.25, cy + h * 0.34, px + step * 0.5, cy);
    ctx.bezierCurveTo(px + step * 0.75, cy - h * 0.34, px + step * 0.75, cy + h * 0.34, px + step, cy);
  }
  ctx.stroke();

  for (let px = start; px < x1 + step; px += step) {
    drawMughalFlowerRosette(
      ctx,
      px + step * 0.5,
      cy,
      h * 0.3,
      PALETTE.vermilion,
      PALETTE.goldBright,
      PALETTE.gold
    );
    // Tiny lotus bud at junctions
    drawMughalFlowerRosette(
      ctx,
      px,
      cy,
      h * 0.2,
      PALETTE.turquoiseLight,
      PALETTE.ruby,
      PALETTE.goldBright
    );
    // Leaf teardrops
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.ellipse(px + step * 0.25, cy + sgn * h * 0.2, 6, 2.6, sgn * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(px + step * 0.75, cy - sgn * h * 0.2, 6, 2.6, -sgn * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate ivory pearl dots along lapis edge
    const edgeY = flip ? y + h - 4 : y + 4;
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = PALETTE.ivoryLight;
      ctx.beginPath();
      ctx.arc(px + k * (step / 4) + 12, edgeY, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawVerticalPageFolioBorder(ctx, x, yTop, yBottom, w) {
  ctx.save();
  ctx.fillStyle = PALETTE.lapis;
  ctx.fillRect(x, yTop, w, yBottom - yTop);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x + 3, yTop, 2.4, yBottom - yTop);
  ctx.fillRect(x + w - 5.4, yTop, 2.4, yBottom - yTop);
  ctx.fillStyle = PALETTE.emerald;
  ctx.fillRect(x + 6.5, yTop, w - 13, yBottom - yTop);

  const step = 64;
  for (let py = yTop + 32; py < yBottom - 16; py += step) {
    drawMughalFlowerRosette(
      ctx,
      x + w * 0.5,
      py,
      w * 0.28,
      PALETTE.vermilion,
      PALETTE.goldBright,
      PALETTE.gold
    );
  }
  // Ornate gilded corner medallions top & bottom
  for (const cy of [yTop + 2, yBottom - 2]) {
    ctx.beginPath();
    ctx.arc(x + w * 0.5, cy, w * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFarPalaceLayer(ctx, b, env) {
  const { kit, local } = env;
  const horizonY = 445;

  // Gold-leaf horizon sky band with faint hammered gold leaf square seams
  const skyGrad = ctx.createLinearGradient(0, 62, 0, horizonY);
  skyGrad.addColorStop(0, '#c8d6df');
  skyGrad.addColorStop(0.26, '#e2e1cf');
  skyGrad.addColorStop(0.58, '#efd999');
  skyGrad.addColorStop(1, '#e1b54f');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(b.minX - 200, 62, b.width + 400, horizonY - 62);

  // Subtle varaq gold leaf tile shimmer lines
  ctx.save();
  ctx.strokeStyle = 'rgba(182, 132, 34, 0.14)';
  ctx.lineWidth = 0.8;
  const leafSize = 84;
  const startLX = Math.floor((b.minX - 100) / leafSize) * leafSize;
  for (let gx = startLX; gx < b.maxX + 100; gx += leafSize) {
    ctx.beginPath();
    ctx.moveTo(gx, 62);
    ctx.lineTo(gx, horizonY);
    ctx.stroke();
  }
  for (let gy = 140; gy < horizonY; gy += leafSize) {
    ctx.beginPath();
    ctx.moveTo(b.minX - 100, gy);
    ctx.lineTo(b.maxX + 100, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Golden sun disc with hair-thin miniature sunburst rays
  const sunX = 760;
  const sunY = 176;
  ctx.save();
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 118);
  sunGlow.addColorStop(0, 'rgba(255, 244, 198, 0.92)');
  sunGlow.addColorStop(0.45, 'rgba(242, 198, 86, 0.34)');
  sunGlow.addColorStop(1, 'rgba(242, 198, 86, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(220, 166, 48, 0.5)';
  ctx.lineWidth = 1.05;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + local * 0.04;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 38, sunY + Math.sin(a) * 38);
    ctx.lineTo(sunX + Math.cos(a) * (i % 2 === 0 ? 64 : 52), sunY + Math.sin(a) * (i % 2 === 0 ? 64 : 52));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(sunX, sunY, 33, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Stylized drifting clouds across sky
  const cloudStep = 360;
  const startCX = Math.floor((b.minX - 180) / cloudStep) * cloudStep;
  for (let cx = startCX; cx < b.maxX + 180; cx += cloudStep) {
    const idx = Math.round(cx / cloudStep);
    const cy = 128 + ((idx * 37) & 3) * 28;
    const sc = 0.72 + (((idx * 17) & 3) * 0.14);
    drawMiniatureCloud(ctx, cx, cy, sc, local, idx * 1.13);
  }

  // Tiny flying cranes / parakeets across the gold horizon
  const birdStep = 210;
  const startBX = Math.floor((b.minX - 100) / birdStep) * birdStep;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.25;
  for (let bx = startBX; bx < b.maxX + 100; bx += birdStep) {
    const idx = Math.round(bx / birdStep);
    const fx = bx + Math.sin(local * 0.9 + idx) * 14;
    const fy = 185 + ((idx * 29) & 7) * 12 + Math.cos(local * 2.2 + idx) * 3;
    const flap = Math.sin(local * 6.5 + idx * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(fx - 10, fy - flap);
    ctx.quadraticCurveTo(fx - 4, fy - 4, fx, fy);
    ctx.quadraticCurveTo(fx + 4, fy - 4, fx + 10, fy - flap);
    ctx.stroke();
  }

  // Distant sage hills & garden horizon wall
  ctx.fillStyle = '#9aa88c';
  ctx.beginPath();
  ctx.moveTo(b.minX - 200, horizonY + 80);
  for (let hx = b.minX - 200; hx <= b.maxX + 200; hx += 120) {
    const hy = horizonY - 26 - Math.sin(hx * 0.004) * 18 - Math.cos(hx * 0.009) * 10;
    ctx.lineTo(hx, hy);
  }
  ctx.lineTo(b.maxX + 200, horizonY + 80);
  ctx.closePath();
  ctx.fill();

  // Repeating white marble domed Mughal palace skyline
  const bayW = 540;
  const startBay = Math.floor((b.minX - 200) / bayW) * bayW;
  for (let px = startBay; px < b.maxX + 200; px += bayW) {
    const cx = px + bayW * 0.5;
    const seed = 8000 + Math.round(px);

    // Tall marble flanking minarets
    for (const side of [-1, 1]) {
      const mx = cx + side * 204;
      ctx.fillStyle = PALETTE.marble;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.1;
      ctx.fillRect(mx - 10, horizonY - 148, 20, 158);
      ctx.strokeRect(mx - 10, horizonY - 148, 20, 158);
      // Red sandstone horizontal bands
      ctx.fillStyle = PALETTE.sandstone;
      ctx.fillRect(mx - 12, horizonY - 105, 24, 5);
      ctx.fillRect(mx - 12, horizonY - 62, 24, 5);
      // Balcony ring + chhatri dome
      ctx.fillStyle = PALETTE.marbleShade;
      ctx.fillRect(mx - 14, horizonY - 154, 28, 7);
      ctx.strokeRect(mx - 14, horizonY - 154, 28, 7);
      drawOnionDome(ctx, mx, horizonY - 166, 13, 18, PALETTE.marble, PALETTE.marbleShade, 12);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(mx - 8, horizonY - 166, 2, 12);
      ctx.fillRect(mx + 6, horizonY - 166, 2, 12);
    }

    // Flanking cypress trees behind palace wings
    drawCypressTree(ctx, cx - 154, horizonY + 8, 36, 138, seed + 1, kit);
    drawCypressTree(ctx, cx + 154, horizonY + 8, 36, 146, seed + 2, kit);
    drawCypressTree(ctx, cx - 238, horizonY + 12, 30, 110, seed + 3, kit);
    drawCypressTree(ctx, cx + 238, horizonY + 12, 30, 118, seed + 4, kit);

    // Central marble palace facade block
    ctx.fillStyle = PALETTE.marble;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.25;
    ctx.fillRect(cx - 128, horizonY - 82, 256, 98);
    ctx.strokeRect(cx - 128, horizonY - 82, 256, 98);

    // Red sandstone base dado & kangura crenellated frieze
    ctx.fillStyle = PALETTE.sandstone;
    ctx.fillRect(cx - 128, horizonY - 88, 256, 8);
    for (let kx = cx - 124; kx < cx + 124; kx += 12) {
      ctx.beginPath();
      ctx.moveTo(kx, horizonY - 88);
      ctx.lineTo(kx + 6, horizonY - 96);
      ctx.lineTo(kx + 12, horizonY - 88);
      ctx.fill();
    }

    // Central tall pishtaq portal arch
    ctx.fillStyle = PALETTE.marbleShade;
    ctx.fillRect(cx - 46, horizonY - 102, 92, 112);
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeRect(cx - 46, horizonY - 102, 92, 112);
    // Gold ornamental border around pishtaq
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - 41, horizonY - 97, 82, 102);

    drawCuspedArchPath(ctx, cx, horizonY + 10, 62, 88, 5);
    ctx.fillStyle = '#243c5e';
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Side double-story recessed arches
    for (const side of [-1, 1]) {
      const ax = cx + side * 88;
      drawCuspedArchPath(ctx, ax, horizonY - 36, 36, 34, 4);
      ctx.fillStyle = '#2e4e6e';
      ctx.fill();
      drawCuspedArchPath(ctx, ax, horizonY + 8, 36, 34, 4);
      ctx.fillStyle = '#1f3652';
      ctx.fill();
    }

    // Grand bulbous central dome + twin flanking chhatri domes
    drawOnionDome(ctx, cx - 84, horizonY - 88, 22, 34, PALETTE.marble, PALETTE.marbleShade, 16);
    drawOnionDome(ctx, cx + 84, horizonY - 88, 22, 34, PALETTE.marble, PALETTE.marbleShade, 16);
    drawOnionDome(ctx, cx, horizonY - 102, 54, 78, PALETTE.marble, PALETTE.marbleShade, 28);
  }
}

/**
 * Courtly miniature guest drawn in one of three authentic simultaneous viewpoints:
 *   view: 'profile' (ek-chashm side view) | 'frontal' (straight-on) | 'topdown' (overhead bird's-eye!)
 */
function drawCourtlyGuest(ctx, x, y, opts) {
  const {
    view = 'profile',
    robeCol = PALETTE.peacock,
    turbanCol = PALETTE.vermilion,
    sashCol = PALETTE.gold,
    facing = 1,
    gagPulse = 0,
    scale = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (view === 'topdown') {
    // Authentic overhead miniature perspective: seated cross-legged / fanning jama viewed straight down!
    ctx.save();
    ctx.rotate(facing * 0.12 + gagPulse * 0.35 * facing);
    // Persian carpet cushion underneath
    ctx.fillStyle = PALETTE.ruby;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-26, -24, 52, 48);
    ctx.strokeRect(-26, -24, 52, 48);
    ctx.strokeRect(-22, -20, 44, 40);

    // Circular flaring jama robe skirt seen from above
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = robeCol;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Gold shoulder pleats & splayed arms reaching forward toward the pool edge
    ctx.strokeStyle = sashCol;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 7);
      ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 16);
      ctx.stroke();
    }
    // Outstretched hands
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = '#c88c62';
      ctx.beginPath();
      ctx.arc(sgn * 17, 13 - gagPulse * 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    // Coiled turban spiral viewed directly from zenith
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = turbanCol;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0.2, Math.PI * 1.9);
    ctx.stroke();
    // Ruby sarpech jewel on top of turban
    ctx.fillStyle = PALETTE.ivoryLight;
    ctx.beginPath();
    ctx.arc(0, 5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (view === 'frontal') {
    // Straight-on symmetrical Mughal seated/standing courtier
    const nod = -gagPulse * 4;
    // Silk floor bolster
    ctx.fillStyle = PALETTE.saffron;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 8, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bell-shaped jama robe
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.lineTo(12, -32);
    ctx.lineTo(24, 10);
    ctx.lineTo(-24, 10);
    ctx.closePath();
    ctx.fillStyle = robeCol;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Vertical center gold trim + kamarband sash
    ctx.fillStyle = sashCol;
    ctx.fillRect(-15, -14, 30, 6);
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(0, 10);
    ctx.stroke();

    // Raised polite hands reacting on Bar 2
    for (const sgn of [-1, 1]) {
      ctx.strokeStyle = robeCol;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sgn * 13, -27);
      ctx.lineTo(sgn * (20 + gagPulse * 3), -16 - gagPulse * 10);
      ctx.stroke();
      ctx.fillStyle = '#c88c62';
      ctx.beginPath();
      ctx.arc(sgn * (20 + gagPulse * 3), -16 - gagPulse * 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Symmetrical face + twin eyes looking straight at the camera/pelican
    ctx.translate(0, nod);
    ctx.fillStyle = '#c88c62';
    ctx.beginPath();
    ctx.ellipse(0, -40, 8.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    // Both eyes forward (astonished deadpan stare!)
    ctx.fillStyle = PALETTE.ivoryLight;
    ctx.beginPath();
    ctx.arc(-3.5, -41, 2.1, 0, Math.PI * 2);
    ctx.arc(3.5, -41, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(-3.5, -41, 1.0, 0, Math.PI * 2);
    ctx.arc(3.5, -41, 1.0, 0, Math.PI * 2);
    ctx.fill();
    // Mustache
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -36);
    ctx.quadraticCurveTo(0, -37.5, 4, -36);
    ctx.stroke();

    // Large Mughal turban
    ctx.fillStyle = turbanCol;
    ctx.beginPath();
    ctx.ellipse(0, -50, 12.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-10, -48);
    ctx.quadraticCurveTo(0, -55, 10, -48);
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(0, -53, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Strict classic Mughal side-profile (ek-chashm) standing courtier
    ctx.scale(facing, 1);
    // Pointed embroidered slippers (juttis)
    ctx.fillStyle = PALETTE.gold;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(4, 2, 10, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flared ankle-length jama coat
    ctx.beginPath();
    ctx.moveTo(-7, -56);
    ctx.lineTo(7, -56);
    ctx.lineTo(15, 0);
    ctx.lineTo(-17, 0);
    ctx.closePath();
    ctx.fillStyle = robeCol;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Gold sash & hanging ends
    ctx.fillStyle = sashCol;
    ctx.fillRect(-10, -36, 20, 6);
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.lineTo(6, -11);
    ctx.lineTo(-2, -13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Arm holding delicate lotus fan / peacock whisk lifted during Bar 2 gag
    ctx.save();
    ctx.translate(4, -46);
    ctx.rotate(-0.18 - gagPulse * 0.45);
    ctx.strokeStyle = robeCol;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(15, 4);
    ctx.stroke();
    ctx.fillStyle = '#c88c62';
    ctx.beginPath();
    ctx.arc(16, 4, 3, 0, Math.PI * 2);
    ctx.fill();
    // Peacock feather fan / whisk
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(16, 4);
    ctx.lineTo(25, -14);
    ctx.stroke();
    ctx.fillStyle = PALETTE.peacockBright;
    ctx.beginPath();
    ctx.ellipse(27, -18, 6.5, 9, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.ellipse(27, -18, 3, 4.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.lapis;
    ctx.beginPath();
    ctx.arc(27, -18, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sharp profile head tilted subtly upward at passing bird
    ctx.save();
    ctx.translate(1, -63);
    ctx.rotate(-gagPulse * 0.14);
    ctx.fillStyle = '#c88c62';
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.lineTo(-7, -7);
    ctx.lineTo(6, -7);
    ctx.lineTo(10, -2); // sharp profile nose
    ctx.lineTo(7, 1);
    ctx.lineTo(8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
    // Single almond kohl eye (ek-chashm!)
    ctx.fillStyle = PALETTE.ivoryLight;
    ctx.beginPath();
    ctx.ellipse(3, -3.5, 2.5, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(3.8, -3.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Angled turban + pearl plume
    ctx.fillStyle = turbanCol;
    ctx.beginPath();
    ctx.ellipse(-1, -10, 11.5, 6.8, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, -9);
    ctx.quadraticCurveTo(0, -14, 9, -8);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ivoryLight;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, -14);
    ctx.quadraticCurveTo(8, -22, 13, -24);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawCharbaghBay(ctx, centerX, env, gagPulse, isHeroBay) {
  const { beatPhase, local, kit } = env;
  const wallTopY = 445;
  const poolTopY = 532;
  const poolBotY = 748;
  const poolHalfW = 285;

  // Red sandstone garden boundary wall behind pool
  ctx.fillStyle = PALETTE.sandstone;
  ctx.fillRect(centerX - 480, wallTopY - 8, 960, 96);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(centerX - 480, wallTopY - 8, 960, 3);
  ctx.fillRect(centerX - 480, wallTopY + 84, 960, 4);

  // Repeating ornamental recessed blind arches along red wall
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    const ax = centerX + i * 102;
    drawCuspedArchPath(ctx, ax, wallTopY + 78, 60, 62, 5);
    ctx.fillStyle = PALETTE.sandstoneDark;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ivory;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Lush emerald garden terrace floor framing the symmetrical Charbagh
  ctx.fillStyle = PALETTE.emerald;
  ctx.fillRect(centerX - 480, poolTopY - 4, 960, 240);

  // Raised inlaid sandstone & marble garden parterre walkways dividing pool into 4 quadrants
  ctx.fillStyle = '#e7dbc0';
  ctx.fillRect(centerX - 480, poolTopY - 4, 960, 14);
  ctx.fillRect(centerX - 480, poolBotY + 10, 960, 16);

  // Four lush flowerbeds flanking the main pool basin
  const beds = [
    { x: centerX - 455, y: poolTopY + 22, w: 146, h: 196 },
    { x: centerX + 309, y: poolTopY + 22, w: 146, h: 196 },
  ];
  for (let bIdx = 0; bIdx < beds.length; bIdx++) {
    const bed = beds[bIdx];
    const rng = kit.rngFrom(8200 + Math.round(centerX) + bIdx * 19);
    ctx.fillStyle = '#185e3c';
    ctx.fillRect(bed.x, bed.y, bed.w, bed.h);
    ctx.strokeStyle = PALETTE.marble;
    ctx.lineWidth = 3;
    ctx.strokeRect(bed.x, bed.y, bed.w, bed.h);

    // Formal crisscross garden path inside each parterre
    ctx.fillStyle = '#e4d5b6';
    ctx.fillRect(bed.x + bed.w * 0.5 - 5, bed.y, 10, bed.h);
    ctx.fillRect(bed.x, bed.y + bed.h * 0.5 - 5, bed.w, 10);

    // Dense miniature poppies, saffron marigolds, and jasmine stars
    for (let f = 0; f < 46; f++) {
      const fx = bed.x + rng.float(8, bed.w - 8);
      const fy = bed.y + rng.float(8, bed.h - 8);
      ctx.fillStyle = rng.pick([PALETTE.vermilion, PALETTE.saffron, PALETTE.ivoryLight, PALETTE.goldBright]);
      ctx.beginPath();
      ctx.arc(fx, fy, rng.float(2.2, 4.1), 0, Math.PI * 2);
      ctx.fill();
    }
    // Small symmetrically placed cypress/fruit tree flanking bed
    drawCypressTree(ctx, bed.x + 28, bed.y + 42, 24, 96, 8500 + Math.round(centerX) + bIdx, kit);
    drawCypressTree(ctx, bed.x + bed.w - 28, bed.y + 42, 24, 96, 8510 + Math.round(centerX) + bIdx, kit);
  }

  // Symmetrical four-part Charbagh turquoise fountain pool (viewed TOP-DOWN!)
  ctx.fillStyle = PALETTE.marble;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  ctx.fillRect(centerX - poolHalfW - 12, poolTopY - 2, (poolHalfW + 12) * 2, poolBotY - poolTopY + 14);
  ctx.strokeRect(centerX - poolHalfW - 12, poolTopY - 2, (poolHalfW + 12) * 2, poolBotY - poolTopY + 14);

  const poolGrad = ctx.createLinearGradient(0, poolTopY + 8, 0, poolBotY + 2);
  poolGrad.addColorStop(0, '#137c7a');
  poolGrad.addColorStop(0.5, PALETTE.turquoise);
  poolGrad.addColorStop(1, '#1a8b87');
  ctx.fillStyle = poolGrad;
  ctx.fillRect(centerX - poolHalfW, poolTopY + 8, poolHalfW * 2, poolBotY - poolTopY - 6);

  // Subtle reflected arches shimmering inside the turquoise water
  ctx.save();
  ctx.beginPath();
  ctx.rect(centerX - poolHalfW, poolTopY + 8, poolHalfW * 2, poolBotY - poolTopY - 6);
  ctx.clip();
  ctx.fillStyle = 'rgba(246, 238, 214, 0.2)';
  for (let i = -2; i <= 2; i++) {
    const rx = centerX + i * 110;
    const rippleShift = Math.sin(local * 3.2 + i) * 3;
    ctx.beginPath();
    ctx.ellipse(rx + rippleShift, poolTopY + 78, 32, 48, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cross-axis inlaid marble water channels inside the four-part pool
  ctx.fillStyle = 'rgba(255, 250, 230, 0.34)';
  ctx.fillRect(centerX - poolHalfW, (poolTopY + poolBotY) * 0.5 - 3, poolHalfW * 2, 6);
  ctx.fillRect(centerX - 3, poolTopY + 8, 6, poolBotY - poolTopY - 6);

  // Central octagonal marble fountain island with pulsing brass lotus jet
  const midY = (poolTopY + poolBotY) * 0.5;
  ctx.fillStyle = PALETTE.marble;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const ox = centerX + Math.cos(a) * 36;
    const oy = midY + Math.sin(a) * 28;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Concentric sparkling water ripples expanding on the beat
  const rPulse = ((beatPhase + 0.15) % 1);
  for (let ring = 0; ring < 3; ring++) {
    const u = (rPulse + ring * 0.33) % 1;
    ctx.strokeStyle = `rgba(252, 246, 224, ${((1 - u) * 0.65).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(centerX, midY, 38 + u * 64, 28 + u * 44, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Fountain arcs spraying upward (simultaneous side elevation jet over top-down pool!)
  ctx.strokeStyle = PALETTE.ivoryLight;
  ctx.lineWidth = 1.8;
  for (const sgn of [-1, 1]) {
    const hJet = 38 + Math.sin(local * 6 + sgn) * 6;
    ctx.beginPath();
    ctx.moveTo(centerX, midY - 6);
    ctx.quadraticCurveTo(centerX + sgn * 18, midY - hJet, centerX + sgn * 36, midY - 4);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(centerX, midY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Central Royal Pavilion with scalloped shamiana awning in front elevation
  const pavW = 286;
  const pavY = 432;
  ctx.fillStyle = PALETTE.marble;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.fillRect(centerX - pavW * 0.5, pavY, pavW, 102);
  ctx.strokeRect(centerX - pavW * 0.5, pavY, pavW, 102);

  // Inner vaulted lapis-gold pavilion chamber
  for (const ox of [-76, 0, 76]) {
    drawCuspedArchPath(ctx, centerX + ox, pavY + 102, ox === 0 ? 78 : 54, ox === 0 ? 76 : 62, 5);
    ctx.fillStyle = ox === 0 ? '#182b4a' : '#213a5e';
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Hanging miniature brass oil lamp in central arch
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(centerX, pavY + 26);
  ctx.lineTo(centerX, pavY + 46);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath();
  ctx.arc(centerX, pavY + 50, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Striped vermilion-and-gold shamiana pavilion awning canopy
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(centerX - pavW * 0.58, pavY + 16);
  ctx.lineTo(centerX - pavW * 0.44, pavY - 20);
  ctx.lineTo(centerX + pavW * 0.44, pavY - 20);
  ctx.lineTo(centerX + pavW * 0.58, pavY + 16);
  ctx.closePath();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = PALETTE.gold;
  for (let sx = centerX - pavW * 0.6; sx < centerX + pavW * 0.6; sx += 26) {
    ctx.beginPath();
    ctx.moveTo(sx, pavY - 22);
    ctx.lineTo(sx + 13, pavY - 22);
    ctx.lineTo(sx + 18, pavY + 18);
    ctx.lineTo(sx - 4, pavY + 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Scalloped golden fringe trim below awning
  ctx.fillStyle = PALETTE.goldBright;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX - pavW * 0.58, pavY + 16);
  const scallops = 14;
  const sw = (pavW * 1.16) / scallops;
  for (let i = 0; i < scallops; i++) {
    const sx = centerX - pavW * 0.58 + i * sw;
    ctx.quadraticCurveTo(sx + sw * 0.5, pavY + 28, sx + sw, pavY + 16);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Courtly guests simultaneously rendered in all 3 authentic miniature viewpoints!
  // 1) Top-down overhead guests peering down at the four corners of the pool
  drawCourtlyGuest(ctx, centerX - poolHalfW + 38, poolTopY + 46, {
    view: 'topdown',
    robeCol: PALETTE.peacock,
    turbanCol: PALETTE.vermilion,
    facing: 1,
    gagPulse,
    scale: 0.96,
  });
  drawCourtlyGuest(ctx, centerX + poolHalfW - 38, poolTopY + 46, {
    view: 'topdown',
    robeCol: PALETTE.saffron,
    turbanCol: PALETTE.lapis,
    facing: -1,
    gagPulse,
    scale: 0.96,
  });
  drawCourtlyGuest(ctx, centerX - poolHalfW + 52, poolBotY - 38, {
    view: 'topdown',
    robeCol: PALETTE.ruby,
    turbanCol: PALETTE.goldBright,
    facing: 1,
    gagPulse,
    scale: 1.0,
  });
  drawCourtlyGuest(ctx, centerX + poolHalfW - 52, poolBotY - 38, {
    view: 'topdown',
    robeCol: PALETTE.lapisMid,
    turbanCol: PALETTE.saffron,
    facing: -1,
    gagPulse,
    scale: 1.0,
  });

  // 2) Straight-on frontal courtier seated squarely inside the central pavilion arch
  drawCourtlyGuest(ctx, centerX, pavY + 90, {
    view: 'frontal',
    robeCol: PALETTE.saffron,
    turbanCol: PALETTE.ruby,
    sashCol: PALETTE.peacock,
    gagPulse,
    scale: 1.04,
  });

  // 3) Strict side-profile (ek-chashm) standing courtiers lining the garden walkway
  drawCourtlyGuest(ctx, centerX - 186, 766, {
    view: 'profile',
    robeCol: PALETTE.ultramarine,
    turbanCol: PALETTE.goldBright,
    facing: 1,
    gagPulse,
    scale: 1.08,
  });
  drawCourtlyGuest(ctx, centerX + 186, 766, {
    view: 'profile',
    robeCol: PALETTE.peacockBright,
    turbanCol: PALETTE.vermilion,
    facing: -1,
    gagPulse,
    scale: 1.08,
  });
  drawCourtlyGuest(ctx, centerX - 360, 766, {
    view: 'profile',
    robeCol: PALETTE.ruby,
    turbanCol: PALETTE.ivoryLight,
    facing: 1,
    gagPulse: gagPulse * 0.8,
    scale: 1.02,
  });
  drawCourtlyGuest(ctx, centerX + 360, 766, {
    view: 'profile',
    robeCol: PALETTE.saffron,
    turbanCol: PALETTE.lapis,
    facing: -1,
    gagPulse: gagPulse * 0.8,
    scale: 1.02,
  });

  // Bar 2 subtle deadpan miniature gag: golden multi-viewpoint sightlines converging on pelican!
  if (isHeroBay && gagPulse > 0.02) {
    const birdPt = { x: env.pose.pelican.head.x, y: env.pose.pelican.head.y + 42 };
    const observers = [
      { x: centerX - poolHalfW + 38, y: poolTopY + 46, tag: '俯' },
      { x: centerX, y: pavY + 46, tag: '正' },
      { x: centerX + 186, y: 696, tag: '侧' },
    ];
    ctx.save();
    ctx.globalAlpha = gagPulse * 0.72;
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 6]);
    for (const obs of observers) {
      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y);
      ctx.lineTo(birdPt.x, birdPt.y);
      ctx.stroke();

      // Tiny jeweled viewpoint seal dot
      ctx.setLineDash([]);
      ctx.fillStyle = PALETTE.lapis;
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y - 24, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldBright;
      ctx.font = 'bold 12px "Microsoft YaHei", "SimSun", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(obs.tag, obs.x, obs.y - 23.5);
      ctx.setLineDash([7, 6]);
    }
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function drawPietraDuraWalkway(ctx, x0, x1, topY, botY) {
  ctx.save();
  const h = botY - topY;
  // Base cream Makrana marble slab
  const bg = ctx.createLinearGradient(0, topY, 0, botY);
  bg.addColorStop(0, '#efe4cb');
  bg.addColorStop(0.5, '#e7d7b8');
  bg.addColorStop(1, '#d7c39c');
  ctx.fillStyle = bg;
  ctx.fillRect(x0, topY, x1 - x0, h);

  // Subtle top/bottom inlaid marble curb moldings
  ctx.fillStyle = PALETTE.sandstone;
  ctx.fillRect(x0, topY, x1 - x0, 8);
  ctx.fillRect(x0, botY - 8, x1 - x0, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x0, topY + 8, x1 - x0, 2.5);
  ctx.fillRect(x0, botY - 10.5, x1 - x0, 2.5);

  // Interlocking geometric 8-point pietra dura stars & diamonds scrolling smoothly at 1.0x
  const tileW = 128;
  const startX = Math.floor(x0 / tileW) * tileW;
  const midY = (topY + botY) * 0.5;
  ctx.beginPath();
  ctx.rect(x0, topY + 11, x1 - x0, h - 22);
  ctx.clip();

  for (let tx = startX; tx < x1 + tileW; tx += tileW) {
    const cx = tx + tileW * 0.5;

    // Alternating interlocking diamond frame connecting stars
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx, midY);
    ctx.lineTo(cx, topY + 16);
    ctx.lineTo(tx + tileW, midY);
    ctx.lineTo(cx, botY - 16);
    ctx.closePath();
    ctx.stroke();

    // Corner triangles inlaid in lapis & malachite
    ctx.fillStyle = PALETTE.lapis;
    ctx.beginPath();
    ctx.moveTo(tx + 4, topY + 14);
    ctx.lineTo(tx + 28, topY + 14);
    ctx.lineTo(tx + 4, midY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx + tileW - 4, botY - 14);
    ctx.lineTo(tx + tileW - 28, botY - 14);
    ctx.lineTo(tx + tileW - 4, midY + 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.peacock;
    ctx.beginPath();
    ctx.moveTo(tx + tileW - 4, topY + 14);
    ctx.lineTo(tx + tileW - 28, topY + 14);
    ctx.lineTo(tx + tileW - 4, midY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx + 4, botY - 14);
    ctx.lineTo(tx + 28, botY - 14);
    ctx.lineTo(tx + 4, midY + 10);
    ctx.closePath();
    ctx.fill();

    // 8-pointed inlaid star medallion (foreshortened gently vertically)
    ctx.beginPath();
    const rxO = 36;
    const ryO = 26;
    const rxI = 19;
    const ryI = 14;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rx = i % 2 === 0 ? rxO : rxI;
      const ry = i % 2 === 0 ? ryO : ryI;
      const px = cx + Math.cos(a) * rx;
      const py = midY + Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = (Math.round(tx / tileW) & 1) === 0 ? PALETTE.vermilion : PALETTE.ultramarine;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Inner carnelian-ochre star rosette
    ctx.beginPath();
    ctx.ellipse(cx, midY, 12, 8.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.fillStyle = PALETTE.ivoryLight;
    ctx.beginPath();
    ctx.ellipse(cx, midY, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMughalWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer burnished gold tire & scalloped lotus rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 9.2;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Inner turquoise lacquer rim ring
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.peacockBright;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // 16 rotating gilded filigree spokes + tiny pearl beads at midpoint
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
    ctx.stroke();

    ctx.strokeStyle = i % 2 === 0 ? PALETTE.goldBright : PALETTE.gold;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.lineTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
    ctx.stroke();

    if (i % 2 === 0) {
      ctx.fillStyle = PALETTE.ivoryLight;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r - 18), Math.sin(a) * (r - 18), 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Ruby-gold royal valve stem marker for crisp rolling cue
  ctx.fillStyle = PALETTE.vermilion;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(r - 14, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Lotus rosette inlaid hub
  drawMughalFlowerRosette(ctx, 0, 0, 11.5, PALETTE.ultramarine, PALETTE.ruby, PALETTE.goldBright);
  ctx.restore();
}

function drawFiligreeTube(ctx, a, c, width, bodyCol, vinePhase = 0) {
  const dx = c.x - a.x;
  const dy = c.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(c.x, c.y);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = width + 2.8;
  ctx.stroke();
  ctx.strokeStyle = bodyCol;
  ctx.lineWidth = width;
  ctx.stroke();

  // Wrapped courtly floral vine filigree along the tube!
  const loops = Math.max(2, Math.floor(len / 18));
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  for (let i = 1; i <= loops * 2; i++) {
    const u = i / (loops * 2);
    const side = ((i + vinePhase) % 2 === 0 ? 1 : -1) * (width * 0.62);
    ctx.quadraticCurveTo(
      a.x + dx * (u - 0.5 / (loops * 2)) + nx * side * 1.4,
      a.y + dy * (u - 0.5 / (loops * 2)) + ny * side * 1.4,
      a.x + dx * u,
      a.y + dy * u
    );
  }
  ctx.stroke();

  // Tiny crimson & ivory jasmine buds along vine
  for (let i = 1; i < loops; i++) {
    const u = i / loops;
    const sgn = i % 2 === 0 ? 1 : -1;
    const bx = a.x + dx * u + nx * sgn * (width * 0.45);
    const by = a.y + dy * u + ny * sgn * (width * 0.45);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.ivoryLight : PALETTE.vermilion;
    ctx.beginPath();
    ctx.arc(bx, by, 1.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMughalLeg(ctx, leg, isFar, scale) {
  const legCol = isFar ? '#b56c24' : '#dc8e2f';
  const hiCol = isFar ? '#d49448' : PALETTE.goldBright;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Feathered peacock-shaded thigh cuff
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * scale, leg.hip.y - 2 * scale);
  ctx.quadraticCurveTo(
    leg.hip.x - 2 * scale,
    leg.hip.y + 18 * scale,
    leg.hip.x * 0.66 + leg.ankle.x * 0.34,
    leg.hip.y * 0.66 + leg.ankle.y * 0.34
  );
  ctx.quadraticCurveTo(leg.hip.x + 12 * scale, leg.hip.y + 12 * scale, leg.hip.x + 8 * scale, leg.hip.y - 4 * scale);
  ctx.closePath();
  ctx.fillStyle = isFar ? '#d7ceb8' : PALETTE.ivoryLight;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Upper & lower avian bones (hip -> backward ankle -> foot)
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 9.0 * scale;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 8 * scale);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 2 * scale);
  ctx.stroke();

  ctx.strokeStyle = legCol;
  ctx.lineWidth = 6.0 * scale;
  ctx.stroke();

  ctx.strokeStyle = hiCol;
  ctx.lineWidth = 1.2 * scale;
  ctx.stroke();

  // Tiny gold anklet band (payal!)
  ctx.fillStyle = PALETTE.goldBright;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.6 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Webbed vermilion-gold foot gripping pedal
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * scale, leg.foot.y + 1 * scale);
  ctx.quadraticCurveTo(leg.foot.x - 1 * scale, leg.foot.y - 8 * scale, leg.foot.x + 13 * scale, leg.foot.y + 1 * scale);
  ctx.quadraticCurveTo(leg.foot.x + 2 * scale, leg.foot.y + 5 * scale, leg.foot.x - 10 * scale, leg.foot.y + 1 * scale);
  ctx.closePath();
  ctx.fillStyle = isFar ? '#c46a2c' : PALETTE.vermilion;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

function drawMughalPelicanBike(ctx, pose) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Contact shadow on inlaid marble walkway
  ctx.fillStyle = 'rgba(22, 42, 40, 0.24)';
  ctx.beginPath();
  ctx.ellipse(
    (pose.rearContact.x + pose.frontContact.x) * 0.5,
    Math.max(pose.rearGroundY, pose.frontGroundY) + 3 * s,
    98 * s,
    9 * s,
    pose.slopeAngle,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Far pedal & far avian leg
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldDark;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(b.pedalLeft.x - 11 * s, b.pedalLeft.y - 3 * s, 22 * s, 6 * s);
  drawMughalLeg(ctx, p.legLeft, true, s);

  // Far wing in shaded peacock & gold
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.peacock;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  // Jewel-inlaid Mughal carriage wheels
  drawMughalWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawMughalWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Gilded chain & sunburst rosette chainring
  ctx.save();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2.6 * s;
  ctx.setLineDash([4.5 * s, 2.5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);
  drawMughalFlowerRosette(ctx, b.bb.x, b.bb.y, 14.5 * s, PALETTE.vermilion, PALETTE.goldBright, PALETTE.peacockBright);
  ctx.restore();

  // Filigree-wrapped diamond bicycle frame (peacock green & ultramarine!)
  drawFiligreeTube(ctx, b.rearHub, b.bb, 5.2 * s, PALETTE.peacock, 0);
  drawFiligreeTube(ctx, b.rearHub, b.seatCluster, 4.8 * s, PALETTE.ultramarine, 1);
  drawFiligreeTube(ctx, b.bb, b.seatCluster, 6.2 * s, PALETTE.peacock, 0);
  drawFiligreeTube(ctx, b.seatCluster, b.headTop, 5.6 * s, PALETTE.ultramarine, 1);
  drawFiligreeTube(ctx, b.bb, b.headBottom, 6.2 * s, PALETTE.peacock, 0);
  drawFiligreeTube(ctx, b.headTop, b.headBottom, 6.6 * s, PALETTE.vermilion, 0);
  drawFiligreeTube(ctx, b.headBottom, b.frontHub, 5.4 * s, PALETTE.ultramarine, 1);

  // Gilded seatpost, stem, and handlebars
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();

  // Crimson velvet royal bell & tiny pearl tassel
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5.5 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  // Ruby velvet saddle with gold bullion fringe & swinging tassel
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 9 * s, b.saddleRear.x + 2 * s, b.saddleRear.y + 6 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.ruby;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();

  // Hanging gold tassel behind saddle
  const tSwing = Math.sin(pose.crankAngle * 2) * 3.5;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x + 2, b.saddleRear.y + 4);
  ctx.quadraticCurveTo(b.saddleRear.x - 4 + tSwing, b.saddleRear.y + 12, b.saddleRear.x - 2 + tSwing * 1.4, b.saddleRear.y + 20);
  ctx.stroke();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.arc(b.saddleRear.x - 2 + tSwing * 1.4, b.saddleRear.y + 21, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Jewel-toned tail feathers with gilded filaments
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(
      (p.tailBase.x + tip.x) * 0.5,
      (p.tailBase.y + tip.y) * 0.5 - 5 * s,
      tip.x,
      tip.y
    );
    ctx.quadraticCurveTo(
      (p.tailBase.x + tip.x) * 0.48,
      (p.tailBase.y + tip.y) * 0.48 + 7 * s,
      p.tailBase.x + 8 * s,
      p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s
    );
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? PALETTE.peacockBright : PALETTE.ultramarine;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    // Central hair-thin gilded quill filament
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 0.85 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 10 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
  }

  // Pelican plump ivory gouache torso, S-neck, and head
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
  ctx.bezierCurveTo(
    p.back.x - 10 * s, p.back.y - 4 * s,
    p.shoulder.x - 8 * s, p.shoulder.y - 8 * s,
    p.neckBase.x - 8 * s, p.neckBase.y - 6 * s
  );
  ctx.bezierCurveTo(
    p.neckMid.x - 22 * s, p.neckMid.y + 12 * s,
    p.head.x - 22 * s, p.head.y + 2 * s,
    p.crown.x - 4 * s, p.crown.y + 2 * s
  );
  ctx.quadraticCurveTo(p.head.x + 8 * s, p.crown.y - 2 * s, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(
    p.neckMid.x + 13 * s, p.neckMid.y - 4 * s,
    p.breast.x + 22 * s, p.breast.y - 12 * s,
    p.breast.x + 12 * s, p.breast.y + 8 * s
  );
  ctx.bezierCurveTo(
    p.breast.x + 4 * s, p.belly.y + 17 * s,
    p.pelvis.x + 6 * s, p.belly.y + 19 * s,
    p.tailBase.x + 2 * s, p.tailBase.y + 4 * s
  );
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(p.back.x, p.crown.y, p.belly.x, p.belly.y + 20);
  bodyGrad.addColorStop(0, PALETTE.ivoryLight);
  bodyGrad.addColorStop(0.55, '#f2e8cf');
  bodyGrad.addColorStop(1, '#c8d6cc');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.65 * s;
  ctx.stroke();

  // Meticulous gilded breast feather filaments & scalloped coverts
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 0.85 * s;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const fx = p.belly.x - 18 + col * 13 + row * 4;
      const fy = p.breast.y - 6 + row * 8;
      ctx.beginPath();
      ctx.arc(fx, fy, 6.5 * s, 0.2, Math.PI * 0.88);
      ctx.stroke();
    }
  }

  // Translucent coral-rose gular pouch with delicate gold lattice filaments
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.lineTo(p.beakTip.x - 4 * s, p.beakTip.y + 2 * s);
  ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 4 * s, p.pouchMid.x, p.pouchMid.y + 6 * s);
  ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 4 * s, p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const pouchGrad = ctx.createLinearGradient(p.beakBaseBottom.x, p.beakBaseBottom.y, p.pouchMid.x, p.pouchMid.y + 8);
  pouchGrad.addColorStop(0, '#f2a48c');
  pouchGrad.addColorStop(0.65, PALETTE.pouch);
  pouchGrad.addColorStop(1, PALETTE.pouchShade);
  ctx.fillStyle = pouchGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.45 * s;
  ctx.stroke();

  // Fine gold-leaf vein lines radiating inside pouch
  ctx.strokeStyle = 'rgba(246, 220, 132, 0.65)';
  ctx.lineWidth = 0.8 * s;
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    ctx.beginPath();
    ctx.moveTo(p.beakBaseBottom.x + (p.beakTip.x - p.beakBaseBottom.x) * u * 0.72, p.beakBaseBottom.y + 2);
    ctx.quadraticCurveTo(p.pouchMid.x - 10 + i * 8, p.pouchMid.y - 3, p.pouchMid.x - 4 + i * 6, p.pouchMid.y + 3);
    ctx.stroke();
  }

  // Vermilion-gold upper beak with royal ridge filigree
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.lineTo(p.beakNail.x, p.beakNail.y);
  ctx.quadraticCurveTo(p.beakTip.x - 6 * s, p.beakTip.y + 4 * s, p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  const beakGrad = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakTip.x, p.beakTip.y);
  beakGrad.addColorStop(0, PALETTE.saffron);
  beakGrad.addColorStop(0.55, '#ebaa3c');
  beakGrad.addColorStop(1, PALETTE.vermilion);
  ctx.fillStyle = beakGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.55 * s;
  ctx.stroke();

  // Hair-thin gilded ridge line along upper beak
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.15 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 2, p.beakBaseTop.y + 2);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y + 3, p.beakTip.x - 2, p.beakTip.y + 1);
  ctx.stroke();

  // Crest feathers & tiny royal Mughal sarpech jewel ornament on crown!
  for (let i = 0; i < p.crestTips.length; i++) {
    const ct = p.crestTips[i];
    ctx.strokeStyle = i === 0 ? PALETTE.goldBright : PALETTE.ink;
    ctx.lineWidth = i === 0 ? 1.8 * s : 1.3 * s;
    ctx.beginPath();
    ctx.moveTo(p.crown.x - 2, p.crown.y + 4);
    ctx.quadraticCurveTo(p.crown.x - 10, ct.y - 3, ct.x, ct.y);
    ctx.stroke();
  }
  // Tiny jeweled sarpech (gold clasp + ruby + white aigrette plume)
  ctx.fillStyle = PALETTE.goldBright;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(p.crown.x + 1, p.crown.y + 1, 5.2 * s, 3.6 * s, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ruby;
  ctx.beginPath();
  ctx.arc(p.crown.x + 1.5, p.crown.y + 1, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ivoryLight;
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(p.crown.x - 1, p.crown.y - 2);
  ctx.quadraticCurveTo(p.crown.x - 8, p.crown.y - 16, p.crown.x - 16, p.crown.y - 18);
  ctx.stroke();

  // Ek-chashm kohl-lined miniature eye (calm royal dignity)
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4 * s;
  ctx.beginPath();
  ctx.ellipse(p.eye.x, p.eye.y, 4.8 * s, 3.2 * s, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y, 2.0 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.beginPath();
  ctx.arc(p.pupil.x - 0.7, p.pupil.y - 0.7, 0.75 * s, 0, Math.PI * 2);
  ctx.fill();

  // Near wing in jewel-tone peacock green, ultramarine, and fine gold filament edging
  ctx.beginPath();
  ctx.moveTo(p.wingRight.shoulder.x - 16 * s, p.wingRight.shoulder.y + 2 * s);
  ctx.quadraticCurveTo(p.wingRight.elbow.x + 6 * s, p.wingRight.elbow.y - 10 * s, p.wingRight.hand.x + 2 * s, p.wingRight.hand.y);
  ctx.quadraticCurveTo(p.wingRight.elbow.x - 12 * s, p.wingRight.elbow.y + 16 * s, p.tailBase.x + 20 * s, p.tailBase.y + 4 * s);
  ctx.closePath();
  const wingGrad = ctx.createLinearGradient(p.wingRight.shoulder.x, p.wingRight.shoulder.y, p.wingRight.hand.x, p.wingRight.hand.y);
  wingGrad.addColorStop(0, PALETTE.ivoryLight);
  wingGrad.addColorStop(0.45, PALETTE.peacockBright);
  wingGrad.addColorStop(1, PALETTE.ultramarine);
  ctx.fillStyle = wingGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();

  // Hair-thin gilded feather filaments fanning down near wing
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.05 * s;
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    ctx.beginPath();
    ctx.moveTo(
      p.wingRight.shoulder.x - 10 * s + u * 20 * s,
      p.wingRight.shoulder.y + 4 * s + u * 6 * s
    );
    ctx.quadraticCurveTo(
      p.wingRight.elbow.x - 6 * s + u * 16 * s,
      p.wingRight.elbow.y + 2 * s,
      p.wingRight.hand.x - 24 * s + u * 24 * s,
      p.wingRight.hand.y + (1 - u) * 8 * s
    );
    ctx.stroke();
  }

  // Near crank, pedal, and avian leg
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.1;
  ctx.fillRect(b.pedalRight.x - 11 * s, b.pedalRight.y - 3 * s, 22 * s, 6 * s);
  ctx.strokeRect(b.pedalRight.x - 11 * s, b.pedalRight.y - 3 * s, 22 * s, 6 * s);

  drawMughalLeg(ctx, p.legRight, false, s);

  ctx.restore();
}

function drawMughalTitleCartouche(ctx, env) {
  ctx.save();
  // Pin title cartouche cleanly inside safe top-left zone while staying clipped at splitX
  ctx.translate(-env.scrollDx, 0);
  const x = env.minX + 46;
  const y = 78;
  const w = 318;
  const h = 104;

  // Soft gold shadow offset
  ctx.fillStyle = 'rgba(20, 14, 10, 0.28)';
  env.kit.safeRoundRect(ctx, x + 4, y + 5, w, h, 10);
  ctx.fill();

  // Jewel-toned lapis cartouche body
  const cg = ctx.createLinearGradient(x, y, x + w, y + h);
  cg.addColorStop(0, '#132d5e');
  cg.addColorStop(0.55, '#1b407a');
  cg.addColorStop(1, '#114d3d');
  ctx.fillStyle = cg;
  env.kit.safeRoundRect(ctx, x, y, w, h, 10);
  ctx.fill();

  // Double burnished gold illuminated border
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.1;
  env.kit.safeRoundRect(ctx, x + 6, y + 6, w - 12, h - 12, 7);
  ctx.stroke();

  // Lobed miniature unwan medallions at left and right ends
  for (const mx of [x, x + w]) {
    ctx.beginPath();
    ctx.arc(mx, y + h * 0.5, 9, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.vermilion;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.goldBright;
    ctx.beginPath();
    ctx.arc(mx, y + h * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp 1080p readable typography
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 15px "Segoe UI", Georgia, serif';
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fillText('08 · 约1600', x + 22, y + 16);

  ctx.font = '700 31px "Microsoft YaHei", "SimSun", "FangSong", serif';
  ctx.fillStyle = PALETTE.ivoryLight;
  ctx.fillText('莫卧儿细密画', x + 22, y + 36);

  ctx.font = '500 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#f2dfb0';
  ctx.fillText('Mughal Miniature', x + 22, y + 73);

  // Small ornamental gold rosette on right side of cartouche
  drawMughalFlowerRosette(ctx, x + w - 42, y + h * 0.5, 18, PALETTE.vermilion, PALETTE.goldBright, PALETTE.peacockBright);

  ctx.restore();
}

export default {
  id: 'mughal',
  index: 8,
  zh: '莫卧儿细密画',
  en: 'Mughal Miniature',
  era: '约1600',

  render(ctx, env) {
    const { kit, local, pose } = env;

    // 1. Fine ivory album paper base across full bleed [-1500, 2500]
    ctx.fillStyle = PALETTE.ivory;
    ctx.fillRect(WORLD_MIN_X, 0, WORLD_W, 1000);
    if (typeof document !== 'undefined' || typeof OffscreenCanvas !== 'undefined') {
      const paper = kit.createPaperTexture(512, 512, {
        seed: 808,
        baseColor: PALETTE.ivory,
        grain: 10,
        fibers: 380,
      });
      kit.tileTexture(ctx, paper, WORLD_MIN_X, 0, WORLD_W, 1000, 0.72, 0, 0);
    }

    // 2. Far parallax (0.38x): gold-leaf sky, clouds, flying birds, domed marble palaces & cypresses
    kit.drawParallaxLayer(
      ctx,
      env,
      0.38,
      (pCtx, b) => {
        drawFarPalaceLayer(pCtx, b, env);
      },
      { bleed: 260 }
    );

    // Bar 2 multi-viewpoint perspective gag envelope (peaks cleanly around local = 2.2..3.8)
    const gagIn = kit.smoothstep(1.85, 2.35, local);
    const gagOut = 1 - kit.smoothstep(3.65, 4.15, local);
    const gagPulse = gagIn * gagOut;

    // 3. Midground (1.0x world-locked): symmetrical repeating four-part Charbagh palace garden bays
    const bayStep = 980;
    const heroBayX = 500;
    for (let offset = -2; offset <= 2; offset++) {
      drawCharbaghBay(ctx, heroBayX + offset * bayStep, env, gagPulse, offset === 0);
    }

    // 4. Ground (GROUND_Y = 842): pietra dura geometric inlaid marble garden walkway
    drawPietraDuraWalkway(ctx, WORLD_MIN_X, WORLD_MAX_X, 768, 932);

    // 5. Hero pelican & filigree bicycle in jewel-tone gouache + burnished gold leaf
    drawMughalPelicanBike(ctx, pose);

    // 6. Opulent seamless illuminated hashiya borders (top & bottom full bleed + album folio edges)
    drawIlluminatedHashiyaBand(ctx, WORLD_MIN_X, WORLD_MAX_X, 0, 62, false);
    drawIlluminatedHashiyaBand(ctx, WORLD_MIN_X, WORLD_MAX_X, 928, 72, true);
    drawVerticalPageFolioBorder(ctx, env.minX, 62, 928, 22);
    drawVerticalPageFolioBorder(ctx, env.maxX - 22, 62, 928, 22);

    // 7. Jewel-toned illuminated title cartouche
    drawMughalTitleCartouche(ctx, env);
  },
};
