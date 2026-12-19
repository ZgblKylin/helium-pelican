// Scene 11: 日本浮世绘 / Ukiyo-e Woodblock / 1830s (Hiroshige Tokaido style)
// Pure deterministic Canvas 2D renderer. Zero Math.random(). Zero external assets.
// Features washi fiber texture, subtle 1.5px woodblock registration misregister,
// bokashi sky, Mount Fuji, gnarled coastal pines, Tokaido tea houses, diagonal rain,
// and a serene pelican in a woven kasa hat riding past astonished tiny travelers!

const WORLD_MIN_X = -1500;
const WORLD_MAX_X = 2500;
const WORLD_W = WORLD_MAX_X - WORLD_MIN_X;

const PALETTE = {
  washi: '#f1e4c6',
  washiLight: '#f8efd9',
  prussianDeep: '#163861',
  prussian: '#1f4e82',
  prussianMid: '#3a6ea3',
  skyPale: '#9ab6c6',
  horizonWarm: '#efd7ad',
  horizonRose: '#df997c',
  fujiSnow: '#f5ecda',
  waveDark: '#1b4776',
  waveMid: '#356a99',
  pineDark: '#26422c',
  pineMoss: '#4a6b40',
  bark: '#6b422a',
  barkDark: '#472919',
  roadLight: '#dec490',
  roadMid: '#c8a66e',
  roadBank: '#6f8248',
  roadBankDark: '#495b31',
  vermilion: '#c43e29',
  coral: '#da8c6b',
  ochre: '#e6be56',
  sumi: '#161719',
  slate: '#c6cfd6',
  wood: '#7a5838',
  woodDark: '#4f351e',
};

// Authentic slight cherrywood-block color misregistration offset
const REG_OX = 1.6;
const REG_OY = 1.0;

function fillMisregistered(ctx, fillStyle, pathFn, ox = REG_OX, oy = REG_OY) {
  ctx.save();
  ctx.translate(ox, oy);
  pathFn(ctx);
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

function drawWoodblockCloudRibbon(ctx, cx, cy, w, h, color = '#f4ead2') {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.45, cy - h * 0.5);
  ctx.lineTo(cx + w * 0.45, cy - h * 0.5);
  ctx.arc(cx + w * 0.45, cy, h * 0.5, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.lineTo(cx - w * 0.45, cy + h * 0.5);
  ctx.arc(cx - w * 0.45, cy, h * 0.5, Math.PI * 0.5, -Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawMountFuji(ctx, cx, baseY, w, h) {
  ctx.save();

  // Slightly misregistered Prussian blue bokashi volcano body
  fillMisregistered(
    ctx,
    PALETTE.prussian,
    (c) => {
      c.beginPath();
      c.moveTo(cx - w * 0.5, baseY);
      c.quadraticCurveTo(cx - w * 0.16, baseY - h * 0.34, cx - w * 0.085, baseY - h);
      c.lineTo(cx + w * 0.085, baseY - h);
      c.quadraticCurveTo(cx + w * 0.16, baseY - h * 0.34, cx + w * 0.5, baseY);
      c.closePath();
    },
    REG_OX * 1.1,
    REG_OY
  );

  // Subtle vertical bokashi wash rising toward peak
  const fg = ctx.createLinearGradient(0, baseY - h, 0, baseY);
  fg.addColorStop(0, PALETTE.prussianDeep);
  fg.addColorStop(0.55, PALETTE.prussian);
  fg.addColorStop(1, 'rgba(130, 162, 186, 0.35)');
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, baseY);
  ctx.quadraticCurveTo(cx - w * 0.16, baseY - h * 0.34, cx - w * 0.085, baseY - h);
  ctx.lineTo(cx + w * 0.085, baseY - h);
  ctx.quadraticCurveTo(cx + w * 0.16, baseY - h * 0.34, cx + w * 0.5, baseY);
  ctx.closePath();
  ctx.fillStyle = fg;
  ctx.fill();

  // Crisp sculpted cream-white snow cap with jagged woodblock tongues
  const drawSnowCap = (c) => {
    const sy = baseY - h * 0.58;
    c.beginPath();
    c.moveTo(cx - w * 0.085, baseY - h);
    c.lineTo(cx + w * 0.085, baseY - h);
    c.quadraticCurveTo(cx + w * 0.115, baseY - h * 0.78, cx + w * 0.19, sy);
    c.lineTo(cx + w * 0.11, sy - 26);
    c.lineTo(cx + w * 0.055, sy + 18);
    c.lineTo(cx + w * 0.01, sy - 18);
    c.lineTo(cx - w * 0.045, sy + 20);
    c.lineTo(cx - w * 0.105, sy - 24);
    c.lineTo(cx - w * 0.18, sy - 2);
    c.quadraticCurveTo(cx - w * 0.115, baseY - h * 0.78, cx - w * 0.085, baseY - h);
    c.closePath();
  };
  fillMisregistered(ctx, PALETTE.fujiSnow, drawSnowCap, -1.2, 1.0);

  // Sumi ink key-block mountain contour
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, baseY);
  ctx.quadraticCurveTo(cx - w * 0.16, baseY - h * 0.34, cx - w * 0.085, baseY - h);
  ctx.lineTo(cx + w * 0.085, baseY - h);
  ctx.quadraticCurveTo(cx + w * 0.16, baseY - h * 0.34, cx + w * 0.5, baseY);
  ctx.stroke();

  // Horizontal Edo suyari-gasumi mist bands cutting across base
  drawWoodblockCloudRibbon(ctx, cx - 180, baseY - 68, 220, 26, 'rgba(246, 236, 212, 0.88)');
  drawWoodblockCloudRibbon(ctx, cx + 165, baseY - 94, 190, 22, 'rgba(244, 218, 192, 0.8)');
  ctx.restore();
}

function drawWoodblockWaves(ctx, b, local) {
  const seaTop = 478;
  const seaBot = 626;
  const sg = ctx.createLinearGradient(0, seaTop, 0, seaBot);
  sg.addColorStop(0, PALETTE.waveMid);
  sg.addColorStop(1, PALETTE.waveDark);
  ctx.fillStyle = sg;
  ctx.fillRect(b.minX - 200, seaTop, b.width + 400, seaBot - seaTop);

  // Tiny distant fishing sailboats (wasen) bobbing gently on Suruga Bay
  const boatStep = 440;
  for (let bx = Math.floor((b.minX - 100) / boatStep) * boatStep; bx < b.maxX + 100; bx += boatStep) {
    const idx = Math.round(bx / boatStep);
    const bobY = Math.sin(local * 1.4 + idx) * 2;
    const by = seaTop + 34 + (idx & 1) * 18 + bobY;
    ctx.fillStyle = PALETTE.washiLight;
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.1;
    ctx.fillRect(bx - 5, by - 18, 10, 16);
    ctx.strokeRect(bx - 5, by - 18, 10, 16);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by);
    ctx.lineTo(bx + 12, by);
    ctx.lineTo(bx + 8, by + 4);
    ctx.lineTo(bx - 9, by + 4);
    ctx.closePath();
    ctx.fill();
  }

  // Stylized curling woodblock wave bands with foam claw crests
  for (let row = 0; row < 3; row++) {
    const ry = seaTop + 44 + row * 38;
    const step = 180;
    const drift = Math.sin(local * 1.2 + row * 1.4) * 12;
    const startX = Math.floor((b.minX - 220) / step) * step;

    ctx.beginPath();
    ctx.moveTo(startX, seaBot);
    for (let wx = startX; wx < b.maxX + 260; wx += step) {
      const px = wx + drift + row * 48;
      ctx.lineTo(px, ry);
      ctx.quadraticCurveTo(px + step * 0.34, ry - 22 - row * 4, px + step * 0.56, ry - 12);
      ctx.quadraticCurveTo(px + step * 0.72, ry - 2, px + step, ry);
    }
    ctx.lineTo(b.maxX + 260, seaBot);
    ctx.closePath();
    ctx.fillStyle = row === 2 ? PALETTE.prussianDeep : row === 1 ? PALETTE.waveDark : PALETTE.prussian;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Crisp ivory curling foam tips
    ctx.strokeStyle = PALETTE.washiLight;
    ctx.lineWidth = 2.4;
    for (let wx = startX; wx < b.maxX + 260; wx += step) {
      const px = wx + drift + row * 48;
      ctx.beginPath();
      ctx.moveTo(px + step * 0.32, ry - 16 - row * 3);
      ctx.quadraticCurveTo(px + step * 0.48, ry - 28 - row * 4, px + step * 0.62, ry - 16);
      ctx.stroke();
    }
  }
}

function drawGnarledCoastalPine(ctx, x, baseY, height, leanDir, seed, kit) {
  const rng = kit.rngFrom(seed);
  ctx.save();
  ctx.translate(x, baseY);

  // Winding twisted pine trunk
  const t1x = leanDir * 36;
  const t1y = -height * 0.36;
  const t2x = -leanDir * 24;
  const t2y = -height * 0.68;
  const topX = leanDir * 44;
  const topY = -height;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const traceTrunk = (c) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(t1x, t1y, t2x, t2y, topX, topY);
  };
  // Flat reddish-brown bark + slight registration offset
  ctx.save();
  ctx.translate(REG_OX, REG_OY);
  traceTrunk(ctx);
  ctx.strokeStyle = PALETTE.bark;
  ctx.lineWidth = 26;
  ctx.stroke();
  ctx.restore();

  traceTrunk(ctx);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 28;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.bark;
  ctx.lineWidth = 22;
  ctx.stroke();

  // Horizontal spreading branches
  const branches = [
    { bx: t1x * 0.85, by: t1y + 18, ex: leanDir * 124, ey: t1y - 16, pw: 112 },
    { bx: t2x * 0.8, by: t2y + 20, ex: -leanDir * 108, ey: t2y - 24, pw: 122 },
    { bx: topX * 0.55, by: -height * 0.84, ex: leanDir * 98, ey: -height * 0.92, pw: 98 },
    { bx: topX, by: topY, ex: topX - leanDir * 36, ey: topY - 22, pw: 124 },
  ];

  for (const br of branches) {
    ctx.beginPath();
    ctx.moveTo(br.bx, br.by);
    ctx.quadraticCurveTo((br.bx + br.ex) * 0.5, br.by + 16, br.ex, br.ey);
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.barkDark;
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Layered flat moss-green & deep pine needle cloud pads (slightly misregistered!)
    const drawPad = (c, ox, oy, rx, ry) => {
      c.beginPath();
      c.moveTo(br.ex + ox - rx, br.ey + oy);
      c.quadraticCurveTo(br.ex + ox - rx * 0.7, br.ey + oy - ry * 1.4, br.ex + ox - rx * 0.15, br.ey + oy - ry * 1.15);
      c.quadraticCurveTo(br.ex + ox + rx * 0.25, br.ey + oy - ry * 1.6, br.ex + ox + rx * 0.68, br.ey + oy - ry * 0.95);
      c.quadraticCurveTo(br.ex + ox + rx * 1.05, br.ey + oy - ry * 0.45, br.ex + ox + rx, br.ey + oy);
      c.closePath();
    };
    fillMisregistered(ctx, PALETTE.pineMoss, (c) => drawPad(c, 0, 2, br.pw * 0.58, 28), REG_OX, REG_OY);
    drawPad(ctx, 0, 4, br.pw * 0.52, 22);
    ctx.fillStyle = PALETTE.pineDark;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Rhythmic woodblock needle fan ink ticks
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.0;
    for (let k = -4; k <= 4; k++) {
      const nx = br.ex + k * (br.pw * 0.09);
      const ny = br.ey - 4 - rng.float(0, 12);
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx + k * 1.8, ny - 10);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTokaidoTeaHouse(ctx, x, baseY, local, labelChar, seed) {
  ctx.save();
  ctx.translate(x, baseY);
  const w = 264;
  const wallH = 122;
  const roofH = 74;

  // Flat cedar timber wall with misregistered ochre plaster fill
  fillMisregistered(ctx, '#e2cea0', (c) => {
    c.beginPath();
    c.rect(-w * 0.5, -wallH, w, wallH);
  });
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(-w * 0.5, -wallH, w, wallH);

  // Shoji sliding paper doors & warm interior lantern glow
  ctx.fillStyle = '#f5e2a8';
  ctx.fillRect(-w * 0.36, -92, w * 0.48, 86);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 1.4;
  for (let gx = -w * 0.36; gx <= w * 0.12; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, -92);
    ctx.lineTo(gx, -6);
    ctx.stroke();
  }
  for (let gy = -92; gy <= -6; gy += 21) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, gy);
    ctx.lineTo(w * 0.12, gy);
    ctx.stroke();
  }

  // Timber eaves pillars
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(-w * 0.5, -wallH, 12, wallH);
  ctx.fillRect(w * 0.5 - 12, -wallH, 12, wallH);
  ctx.fillRect(w * 0.12, -wallH, 10, wallH);

  // Wooden veranda bench with tiny teapot
  ctx.fillStyle = PALETTE.wood;
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-w * 0.44, -28, w * 0.54, 8);
  ctx.strokeRect(-w * 0.44, -28, w * 0.54, 8);
  ctx.fillRect(-w * 0.4, -20, 6, 20);
  ctx.fillRect(w * 0.04, -20, 6, 20);

  // Indigo noren split curtains swaying lightly in the breeze
  const sway = Math.sin(local * 2.8 + seed) * 3.5;
  for (let i = 0; i < 4; i++) {
    const nx = -w * 0.34 + i * 32;
    ctx.beginPath();
    ctx.moveTo(nx, -wallH + 14);
    ctx.lineTo(nx + 28, -wallH + 14);
    ctx.lineTo(nx + 28 + sway, -wallH + 58);
    ctx.lineTo(nx + sway, -wallH + 58);
    ctx.closePath();
    ctx.fillStyle = PALETTE.prussianDeep;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Simple geometric crest mark (white circle or single kanji)
    ctx.fillStyle = PALETTE.washiLight;
    if (i === 1) {
      ctx.font = 'bold 17px "SimSun", "FangSong", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelChar, nx + 14 + sway * 0.5, -wallH + 37);
    } else {
      ctx.beginPath();
      ctx.arc(nx + 14 + sway * 0.5, -wallH + 37, 5, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.washiLight;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  // Hanging red paper lantern (chochin) swaying under right eave
  const lx = w * 0.33;
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(lx, -wallH + 12);
  ctx.lineTo(lx + sway * 0.6, -wallH + 28);
  ctx.stroke();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.ellipse(lx + sway * 0.8, -wallH + 46, 12, 17, sway * 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ochre;
  ctx.fillRect(lx - 7 + sway * 0.8, -wallH + 30, 14, 3);
  ctx.fillRect(lx - 7 + sway * 0.8, -wallH + 60, 14, 3);

  // Sloped shingled/thatched gabled roof (kawara) with bold sumi eaves
  const drawRoof = (c) => {
    c.beginPath();
    c.moveTo(-w * 0.58, -wallH + 14);
    c.lineTo(-w * 0.38, -wallH - roofH);
    c.lineTo(w * 0.38, -wallH - roofH);
    c.lineTo(w * 0.58, -wallH + 14);
    c.closePath();
  };
  fillMisregistered(ctx, '#4f5d6b', drawRoof, REG_OX, REG_OY);
  drawRoof(ctx);
  ctx.fillStyle = 'rgba(28, 42, 58, 0.22)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Horizontal ridge tile bar
  ctx.fillStyle = PALETTE.sumi;
  ctx.fillRect(-w * 0.4, -wallH - roofH - 4, w * 0.8, 7);
  ctx.strokeStyle = 'rgba(22, 23, 25, 0.4)';
  ctx.lineWidth = 1.2;
  for (let rx = -w * 0.38; rx <= w * 0.38; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, -wallH - roofH);
    ctx.lineTo(rx + (rx / (w * 0.4)) * 32, -wallH + 14);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAstonishedTraveler(ctx, x, baseY, kimonoCol, facing, shockPulse, hasUmbrella = false) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(facing, 1);

  // Tiny jump/recoil reaction when serene pelican rides past!
  const hopY = -shockPulse * 6;
  ctx.translate(0, hopY);

  // Straw sandals / wooden geta
  ctx.fillStyle = PALETTE.ochre;
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-10, -5, 9, 5);
  ctx.fillRect(3, -5, 9, 5);

  // Flat-color traveler kimono with misregister offset
  const drawKimono = (c) => {
    c.beginPath();
    c.moveTo(-10, -58);
    c.lineTo(10, -58);
    c.lineTo(17, -4);
    c.lineTo(-17, -4);
    c.closePath();
  };
  fillMisregistered(ctx, kimonoCol, drawKimono, REG_OX * 0.8, REG_OY * 0.8);
  drawKimono(ctx);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Obi sash
  ctx.fillStyle = PALETTE.ochre;
  ctx.fillRect(-13, -34, 26, 7);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-13, -34, 26, 7);

  // Face peering up at passing bicycle
  ctx.fillStyle = PALETTE.washiLight;
  ctx.beginPath();
  ctx.arc(1, -67, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Astonished wide dot eye & tiny open "O" mouth
  ctx.fillStyle = PALETTE.sumi;
  ctx.beginPath();
  ctx.arc(4, -68, 1.5, 0, Math.PI * 2);
  ctx.fill();
  if (shockPulse > 0.15) {
    ctx.beginPath();
    ctx.ellipse(5, -62.5, 2.2, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Oiled-paper wagasa umbrella tilting backward in deadpan shock
  if (hasUmbrella) {
    ctx.save();
    ctx.translate(8, -52);
    ctx.rotate(-0.35 - shockPulse * 0.55);
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -40);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-36, -34);
    ctx.quadraticCurveTo(0, -56, 36, -34);
    ctx.closePath();
    ctx.fillStyle = PALETTE.vermilion;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.washiLight;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.quadraticCurveTo(0, -48, 26, -34);
    ctx.stroke();
    ctx.restore();
  }

  // Conical woven sedge hat popping up slightly in astonishment!
  const hatPop = -shockPulse * 11;
  ctx.save();
  ctx.translate(0, -73 + hatPop);
  ctx.rotate(-shockPulse * 0.34);
  ctx.beginPath();
  ctx.moveTo(-26, 2);
  ctx.lineTo(0, -14);
  ctx.lineTo(26, 2);
  ctx.closePath();
  ctx.fillStyle = PALETTE.ochre;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Crisp woodblock gasp/surprise ink ticks during Bar 2
  if (shockPulse > 0.2) {
    ctx.strokeStyle = PALETTE.vermilion;
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 3; i++) {
      const a = -1.2 + i * 0.45;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 20, -78 + Math.sin(a) * 16);
      ctx.lineTo(Math.cos(a) * 32, -78 + Math.sin(a) * 26);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTokaidoHighway(ctx, x0, x1, topY, botY) {
  ctx.save();
  // Mossy coastal embankment berm behind the road
  ctx.fillStyle = PALETTE.roadBank;
  ctx.fillRect(x0, topY - 46, x1 - x0, 50);
  ctx.fillStyle = PALETTE.roadBankDark;
  ctx.fillRect(x0, topY - 12, x1 - x0, 14);

  // Rhythmic bamboo-grass tufts (sasa) along berm
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.3;
  for (let gx = Math.floor(x0 / 68) * 68; gx < x1 + 68; gx += 68) {
    ctx.beginPath();
    ctx.moveTo(gx, topY - 10);
    ctx.quadraticCurveTo(gx - 6, topY - 26, gx - 12, topY - 30);
    ctx.moveTo(gx, topY - 10);
    ctx.quadraticCurveTo(gx + 5, topY - 28, gx + 10, topY - 32);
    ctx.stroke();
  }

  // Warm rice-ochre woodblock-grained Tokaido highway surface
  const rg = ctx.createLinearGradient(0, topY, 0, botY);
  rg.addColorStop(0, PALETTE.roadLight);
  rg.addColorStop(0.55, PALETTE.roadMid);
  rg.addColorStop(1, '#aa8751');
  ctx.fillStyle = rg;
  ctx.fillRect(x0, topY, x1 - x0, botY - topY);

  // Subtle horizontal woodgrain baren striations across road
  ctx.strokeStyle = 'rgba(110, 74, 34, 0.22)';
  ctx.lineWidth = 1.25;
  for (let sy = topY + 12; sy < botY; sy += 16) {
    ctx.beginPath();
    ctx.moveTo(x0, sy);
    for (let sx = x0; sx <= x1; sx += 140) {
      ctx.lineTo(sx, sy + Math.sin(sx * 0.014 + sy * 0.1) * 2.2);
    }
    ctx.stroke();
  }

  // Dark sumi horizon kerbs
  ctx.fillStyle = PALETTE.sumi;
  ctx.fillRect(x0, topY, x1 - x0, 2.2);

  // Wooden Tokaido milepost stones (ichirizuka markers) scrolling cleanly at 1.0x
  const postStep = 640;
  for (let px = Math.floor(x0 / postStep) * postStep; px < x1 + postStep; px += postStep) {
    ctx.fillStyle = '#d4ccb8';
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 2.0;
    ctx.fillRect(px - 10, topY - 46, 20, 56);
    ctx.strokeRect(px - 10, topY - 46, 20, 56);
    ctx.fillStyle = PALETTE.sumi;
    ctx.font = 'bold 12px "SimSun", "FangSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('一', px, topY - 34);
    ctx.fillText('里', px, topY - 19);
    ctx.fillText('塚', px, topY - 4);
  }

  // Foreground muted moss shoulder at bottom
  ctx.fillStyle = PALETTE.pineDark;
  ctx.fillRect(x0, 924, x1 - x0, 76);
  ctx.fillStyle = PALETTE.sumi;
  ctx.fillRect(x0, 924, x1 - x0, 2.5);
  ctx.restore();
}

function drawWoodblockRain(ctx, x0, x1, local) {
  ctx.save();
  // Hiroshige-signature delicate diagonal rain/wind drizzle lines sweeping across the print!
  const step = 36;
  const gust = Math.sin(local * 1.4) * 0.08;
  ctx.strokeStyle = `rgba(22, 32, 48, ${(0.18 + gust * 0.5).toFixed(3)})`;
  ctx.lineWidth = 1.05;
  const shift = (local * 380) % 180;

  ctx.beginPath();
  for (let rx = x0 - 200; rx < x1 + 400; rx += step) {
    const idx = Math.round(rx / step);
    const yStart = ((idx * 173 + shift) % 1000 + 1000) % 1000 - 160;
    const len = 140 + ((idx * 29) & 3) * 55;
    ctx.moveTo(rx, yStart);
    ctx.lineTo(rx - len * 0.44, yStart + len);
  }
  ctx.stroke();

  // Secondary pale highlight rain flecks
  ctx.strokeStyle = 'rgba(248, 240, 220, 0.22)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let rx = x0 - 160; rx < x1 + 360; rx += step * 2.2) {
    const idx = Math.round(rx / step);
    const yStart = ((idx * 227 + shift * 1.3) % 1000 + 1000) % 1000 - 140;
    const len = 110 + ((idx * 13) & 3) * 40;
    ctx.moveTo(rx, yStart);
    ctx.lineTo(rx - len * 0.44, yStart + len);
  }
  ctx.stroke();
  ctx.restore();
}

function drawUkiyoWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Misregistered ochre outer tire + Prussian blue rim
  ctx.save();
  ctx.translate(REG_OX * 0.8, REG_OY * 0.8);
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ochre;
  ctx.lineWidth = 7.4;
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 8.4;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ochre;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.prussian;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.save();
  ctx.rotate(angle);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9));
    ctx.stroke();
  }
  // Vermilion valve dot for crisp rotation clarity
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.arc(r - 14, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, 6.8, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

function drawUkiyoLeg(ctx, leg, isFar, s) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 9.5 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 6 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 1 * s);
  ctx.stroke();

  ctx.strokeStyle = isFar ? '#b57432' : PALETTE.ochre;
  ctx.lineWidth = 5.4 * s;
  ctx.stroke();

  // Flat webbed woodblock foot
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 2 * s);
  ctx.quadraticCurveTo(leg.foot.x, leg.foot.y - 7 * s, leg.foot.x + 13 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fillStyle = isFar ? '#a4432a' : PALETTE.vermilion;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.7 * s;
  ctx.stroke();
  ctx.restore();
}

function drawUkiyoPelicanBike(ctx, pose, local) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Ground sumi-washed contact shadow
  ctx.fillStyle = 'rgba(22, 23, 25, 0.24)';
  ctx.beginPath();
  ctx.ellipse(
    (pose.rearContact.x + pose.frontContact.x) * 0.5,
    Math.max(pose.rearGroundY, pose.frontGroundY) + 3 * s,
    94 * s,
    8 * s,
    pose.slopeAngle,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Far pedal & leg
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 5.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.stroke();
  drawUkiyoLeg(ctx, p.legLeft, true, s);

  // Far wing
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.slate;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();

  // Wheels
  drawUkiyoWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawUkiyoWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Chain & flat Prussian chainring
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.4 * s;
  ctx.setLineDash([4.5 * s, 2.5 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 6 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13 * s, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ochre;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();

  // Flat woodblock diamond bike frame (bold sumi outlines + slight vermilion/Prussian offset!)
  const drawTube = (a, c, w, col) => {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x + REG_OX * 0.7, a.y + REG_OY * 0.7);
    ctx.lineTo(c.x + REG_OX * 0.7, c.y + REG_OY * 0.7);
    ctx.strokeStyle = col;
    ctx.lineWidth = w * s;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = (w + 3.0) * s;
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = w * s;
    ctx.stroke();
  };

  drawTube(b.rearHub, b.bb, 4.4, PALETTE.vermilion);
  drawTube(b.rearHub, b.seatCluster, 4.0, PALETTE.prussian);
  drawTube(b.bb, b.seatCluster, 5.2, PALETTE.vermilion);
  drawTube(b.seatCluster, b.headTop, 4.8, PALETTE.prussian);
  drawTube(b.bb, b.headBottom, 5.4, PALETTE.vermilion);
  drawTube(b.headTop, b.headBottom, 5.8, PALETTE.prussian);
  drawTube(b.headBottom, b.frontHub, 4.6, PALETTE.vermilion);

  // Seatpost, stem, handlebar
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 5.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x, b.handlebarTip.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ochre;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Cheerful patterned furoshiki travel bundle slung from handlebar!
  const bobF = Math.sin(pose.crankAngle * 2) * 2.5;
  ctx.save();
  ctx.translate(b.stemTop.x + 14, b.stemTop.y + 18 + bobF);
  ctx.rotate(-0.08 + Math.sin(local * 3.5) * 0.05);
  // Cloth wrap body in Prussian blue & vermilion
  ctx.beginPath();
  ctx.ellipse(0, 8, 17, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.prussian;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0;
  ctx.stroke();
  // Diagonal vermilion band & white polka dots
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.ellipse(0, 8, 17, 5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.washiLight;
  ctx.beginPath();
  ctx.arc(-6, 4, 2.2, 0, Math.PI * 2);
  ctx.arc(6, 12, 2.2, 0, Math.PI * 2);
  ctx.arc(0, 14, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Knotted furoshiki cloth ears up on the handlebar
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.moveTo(-4, -5);
  ctx.lineTo(-14, -15);
  ctx.lineTo(-4, -13);
  ctx.closePath();
  ctx.moveTo(4, -5);
  ctx.lineTo(14, -14);
  ctx.lineTo(6, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Moss green woven saddle
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 4 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 5 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.pineMoss;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.0 * s;
  ctx.stroke();

  // Tail feathers
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo((p.tailBase.x + tip.x) * 0.5, (p.tailBase.y + tip.y) * 0.5 - 4 * s, tip.x, tip.y);
    ctx.quadraticCurveTo((p.tailBase.x + tip.x) * 0.46, (p.tailBase.y + tip.y) * 0.46 + 6 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s);
    ctx.closePath();
    ctx.fillStyle = i < 2 ? PALETTE.washiLight : PALETTE.slate;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sumi;
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();
  }

  // Pelican body flat color block (with subtle woodblock registration misregister!)
  const traceBody = (c) => {
    c.beginPath();
    c.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
    c.bezierCurveTo(p.back.x - 10 * s, p.back.y - 4 * s, p.shoulder.x - 8 * s, p.shoulder.y - 8 * s, p.neckBase.x - 8 * s, p.neckBase.y - 6 * s);
    c.bezierCurveTo(p.neckMid.x - 22 * s, p.neckMid.y + 12 * s, p.head.x - 22 * s, p.head.y + 2 * s, p.crown.x - 4 * s, p.crown.y + 2 * s);
    c.quadraticCurveTo(p.head.x + 8 * s, p.crown.y - 2 * s, p.beakBaseTop.x, p.beakBaseTop.y);
    c.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    c.bezierCurveTo(p.neckMid.x + 13 * s, p.neckMid.y - 4 * s, p.breast.x + 22 * s, p.breast.y - 12 * s, p.breast.x + 12 * s, p.breast.y + 8 * s);
    c.bezierCurveTo(p.breast.x + 4 * s, p.belly.y + 17 * s, p.pelvis.x + 6 * s, p.belly.y + 19 * s, p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
    c.closePath();
  };

  fillMisregistered(ctx, PALETTE.washiLight, traceBody, REG_OX, REG_OY);
  // Subtle flat slate lower cel-shadow inside body
  ctx.save();
  traceBody(ctx);
  ctx.clip();
  ctx.fillStyle = PALETTE.slate;
  ctx.beginPath();
  ctx.ellipse(p.belly.x - 6, p.belly.y + 12, 46, 20, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  traceBody(ctx);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Flat coral gular pouch + subtle misregister
  const tracePouch = (c) => {
    c.beginPath();
    c.moveTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
    c.lineTo(p.beakTip.x - 4 * s, p.beakTip.y + 2 * s);
    c.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 4 * s, p.pouchMid.x, p.pouchMid.y + 6 * s);
    c.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 4 * s, p.beakBaseBottom.x, p.beakBaseBottom.y);
    c.closePath();
  };
  fillMisregistered(ctx, PALETTE.coral, tracePouch, REG_OX * 0.9, REG_OY * 0.9);
  tracePouch(ctx);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.1 * s;
  ctx.stroke();

  // Flat soft-yellow upper beak with vermilion ridge & sumi key-block contour
  const traceBeak = (c) => {
    c.beginPath();
    c.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    c.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
    c.lineTo(p.beakNail.x, p.beakNail.y);
    c.quadraticCurveTo(p.beakTip.x - 6 * s, p.beakTip.y + 4 * s, p.beakBaseBottom.x, p.beakBaseBottom.y);
    c.closePath();
  };
  fillMisregistered(ctx, PALETTE.ochre, traceBeak, REG_OX * 0.9, REG_OY * 0.9);
  traceBeak(ctx);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.3 * s;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x + 2, p.beakBaseTop.y + 3);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y + 4, p.beakTip.x - 2, p.beakTip.y + 1);
  ctx.stroke();

  // Utterly serene half-lidded woodblock zen eye!
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 4.5 * s, p.eye.y - 0.5 * s);
  ctx.quadraticCurveTo(p.eye.x, p.eye.y + 3.2 * s, p.eye.x + 4.8 * s, p.eye.y - 0.5 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(p.eye.x - 4.0 * s, p.eye.y - 4.5 * s);
  ctx.quadraticCurveTo(p.eye.x, p.eye.y - 6.0 * s, p.eye.x + 4.2 * s, p.eye.y - 4.2 * s);
  ctx.stroke();

  // Vermilion silk chin cord (himo) fluttering gently back in wind!
  const cSway = Math.sin(local * 6.0) * 5;
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(p.head.x - 16, p.crown.y + 3);
  ctx.quadraticCurveTo(p.head.x - 8, p.head.y + 12, p.head.x + 4, p.head.y + 11);
  ctx.moveTo(p.head.x - 6, p.head.y + 11);
  ctx.quadraticCurveTo(p.head.x - 24, p.head.y + 18 + cSway * 0.4, p.head.x - 42, p.head.y + 22 + cSway);
  ctx.stroke();

  // Iconic woven conical traveler's sedge hat (斗笠 / kasa) perched serenely on crown!
  ctx.save();
  ctx.translate(p.crown.x - 2, p.crown.y + 3);
  ctx.rotate(-0.07 + pose.pitch * 0.5);
  const drawKasa = (c) => {
    c.beginPath();
    c.moveTo(-48 * s, 8 * s);
    c.quadraticCurveTo(-18 * s, -12 * s, 0, -24 * s);
    c.quadraticCurveTo(18 * s, -12 * s, 48 * s, 8 * s);
    c.quadraticCurveTo(0, 14 * s, -48 * s, 8 * s);
    c.closePath();
  };
  fillMisregistered(ctx, PALETTE.ochre, drawKasa, REG_OX, REG_OY);
  drawKasa(ctx);
  ctx.fillStyle = PALETTE.ochre;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.4 * s;
  ctx.stroke();

  // Radial woven sedge ribs & concentric ring band
  ctx.strokeStyle = '#9a6e22';
  ctx.lineWidth = 1.1 * s;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, -23 * s);
    ctx.lineTo(i * 10.5 * s, 9 * s);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-29 * s, -4 * s);
  ctx.quadraticCurveTo(0, 1 * s, 29 * s, -4 * s);
  ctx.stroke();
  // Little top cap knot in Prussian blue
  ctx.fillStyle = PALETTE.prussian;
  ctx.beginPath();
  ctx.arc(0, -23 * s, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();
  ctx.restore();

  // Near wing in flat Prussian blue & ivory with bold sumi feather notches
  const traceWing = (c) => {
    c.beginPath();
    c.moveTo(p.wingRight.shoulder.x - 16 * s, p.wingRight.shoulder.y + 2 * s);
    c.quadraticCurveTo(p.wingRight.elbow.x + 6 * s, p.wingRight.elbow.y - 10 * s, p.wingRight.hand.x + 2 * s, p.wingRight.hand.y);
    c.quadraticCurveTo(p.wingRight.elbow.x - 14 * s, p.wingRight.elbow.y + 18 * s, p.tailBase.x + 18 * s, p.tailBase.y + 4 * s);
    c.closePath();
  };
  fillMisregistered(ctx, PALETTE.prussian, traceWing, REG_OX * 0.85, REG_OY * 0.85);
  traceWing(ctx);
  ctx.fillStyle = PALETTE.prussian;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 2.4 * s;
  ctx.stroke();

  // Crisp ivory inner covert band on wing
  ctx.fillStyle = PALETTE.washiLight;
  ctx.beginPath();
  ctx.moveTo(p.wingRight.shoulder.x - 12 * s, p.wingRight.shoulder.y + 4 * s);
  ctx.quadraticCurveTo(p.wingRight.elbow.x - 4 * s, p.wingRight.elbow.y - 2 * s, p.wingRight.elbow.x + 2 * s, p.wingRight.elbow.y + 6 * s);
  ctx.quadraticCurveTo(p.wingRight.shoulder.x - 6 * s, p.wingRight.shoulder.y + 14 * s, p.wingRight.shoulder.x - 12 * s, p.wingRight.shoulder.y + 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.4 * s;
  ctx.stroke();

  // Near crank, pedal, and avian leg
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 6.0 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ochre;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
  ctx.fillStyle = PALETTE.prussian;
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.5;
  ctx.fillRect(b.pedalRight.x - 11 * s, b.pedalRight.y - 3 * s, 22 * s, 6 * s);
  ctx.strokeRect(b.pedalRight.x - 11 * s, b.pedalRight.y - 3 * s, 22 * s, 6 * s);

  drawUkiyoLeg(ctx, p.legRight, false, s);
  ctx.restore();
}

function drawTanzakuTitleSlip(ctx, env) {
  const { kit } = env;
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  // Classic Edo vertical red/ivory Tanzaku title cartouche pinned in top-left safe zone
  const x = env.minX + 46;
  const y = 36;
  const w = 78;
  const h = 232;

  // Offset woodblock shadow
  ctx.fillStyle = 'rgba(20, 22, 26, 0.24)';
  ctx.fillRect(x + 4, y + 5, w, h);

  // Ivory paper slip with vermilion border
  ctx.fillStyle = PALETTE.washiLight;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 3.2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);

  // Header red era pill strip inside top of tanzaku
  ctx.fillStyle = PALETTE.vermilion;
  ctx.fillRect(x + 5, y + 5, w - 10, 26);
  ctx.fillStyle = PALETTE.washiLight;
  ctx.font = 'bold 14px "Segoe UI", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('11 · 1830s', x + w * 0.5, y + 18.5);

  // Vertical bold Japanese/Chinese woodblock title characters
  const chars = ['日', '本', '浮', '世', '绘'];
  ctx.fillStyle = PALETTE.sumi;
  ctx.font = 'bold 31px "KaiTi", "FangSong", "SimSun", serif';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x + w * 0.5, y + 58 + i * 36);
  }

  // Crisp compact horizontal English plaque neatly paired beside tanzaku bottom
  const ex = x + w + 10;
  const ey = y + h - 42;
  const ew = 196;
  const eh = 42;
  ctx.fillStyle = 'rgba(248, 239, 217, 0.94)';
  ctx.fillRect(ex, ey, ew, eh);
  ctx.strokeStyle = PALETTE.sumi;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(ex, ey, ew, eh);
  ctx.fillStyle = PALETTE.prussianDeep;
  ctx.fillRect(ex, ey, 4, eh);
  ctx.font = '600 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.sumi;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ukiyo-e Woodblock', ex + 12, ey + eh * 0.5 + 0.5);

  // Authentic red carved artist seal right below the tanzaku slip!
  kit.drawStampSeal(ctx, x + w * 0.5, y + h + 30, 42, '鹈鹕', {
    style: 'zhuwen',
    color: PALETTE.vermilion,
    paperColor: PALETTE.washiLight,
    fillBg: true,
    seed: 1111,
  });

  ctx.restore();
}

export default {
  id: 'ukiyo',
  index: 11,
  zh: '日本浮世绘',
  en: 'Ukiyo-e Woodblock',
  era: '1830s',

  render(ctx, env) {
    const { kit, local, groundY, pose } = env;

    // 1. Washi paper base across full bleed [-1500, 2500]
    ctx.fillStyle = PALETTE.washi;
    ctx.fillRect(WORLD_MIN_X, 0, WORLD_W, 1000);
    if (typeof document !== 'undefined' || typeof OffscreenCanvas !== 'undefined') {
      const washi = kit.createWashiTexture(512, 512, {
        seed: 1104,
        baseColor: PALETTE.washi,
      });
      kit.tileTexture(ctx, washi, WORLD_MIN_X, 0, WORLD_W, 1000, 0.72, 0, 0);
    }

    // 2. Far parallax (0.36x): Prussian-blue bokashi sky, Mount Fuji, curling waves & horizon clouds
    kit.drawParallaxLayer(
      ctx,
      env,
      0.36,
      (pCtx, b) => {
        const skyBot = 492;
        const skyGrad = pCtx.createLinearGradient(0, 0, 0, skyBot);
        skyGrad.addColorStop(0, PALETTE.prussianDeep);
        skyGrad.addColorStop(0.24, PALETTE.prussianMid);
        skyGrad.addColorStop(0.56, PALETTE.skyPale);
        skyGrad.addColorStop(0.84, PALETTE.horizonWarm);
        skyGrad.addColorStop(1, PALETTE.horizonRose);
        pCtx.fillStyle = skyGrad;
        pCtx.fillRect(b.minX - 200, 0, b.width + 400, skyBot);

        // Classic Hiroshige top ichimonji-bokashi deep indigo band
        const topBand = pCtx.createLinearGradient(0, 0, 0, 128);
        topBand.addColorStop(0, 'rgba(18, 46, 84, 0.88)');
        topBand.addColorStop(1, 'rgba(18, 46, 84, 0)');
        pCtx.fillStyle = topBand;
        pCtx.fillRect(b.minX - 200, 0, b.width + 400, 128);

        // Soft receding far shore hills behind Suruga Bay
        pCtx.fillStyle = '#5c7890';
        pCtx.beginPath();
        pCtx.moveTo(b.minX - 200, 492);
        for (let hx = b.minX - 200; hx <= b.maxX + 200; hx += 120) {
          pCtx.lineTo(hx, 456 - Math.sin(hx * 0.0035) * 24 - Math.cos(hx * 0.008) * 12);
        }
        pCtx.lineTo(b.maxX + 200, 492);
        pCtx.closePath();
        pCtx.fill();

        // Snow-capped Mount Fuji heroically framed slightly right of center at local = 3.0!
        drawMountFuji(pCtx, 835, 502, 620, 315);

        // Stylized curling Edo cloud bands
        drawWoodblockCloudRibbon(pCtx, 180 + Math.sin(local * 0.25) * 12, 165, 210, 24, 'rgba(248, 239, 217, 0.72)');
        drawWoodblockCloudRibbon(pCtx, 1220 - Math.sin(local * 0.25) * 10, 215, 190, 22, 'rgba(248, 226, 198, 0.65)');

        // Stylized curling woodblock waves along Suruga Bay
        drawWoodblockWaves(pCtx, b, local);
      },
      { bleed: 260 }
    );

    // Bar 2 astonishment reaction envelope for tiny roadside Tokaido travelers
    const shockIn = kit.smoothstep(1.85, 2.25, local);
    const shockOut = 1 - kit.smoothstep(3.65, 4.15, local);
    const shockPulse = shockIn * shockOut;

    // 3. Midground (1.0x world-locked): coastal embankment behind road, tea-houses, gnarled pines & travelers
    ctx.fillStyle = PALETTE.roadBank;
    ctx.fillRect(WORLD_MIN_X, 620, WORLD_W, 130);

    const bayStep = 940;
    const baseCenter = 500;
    for (let k = -2; k <= 2; k++) {
      const bx = baseCenter + k * bayStep;
      const isHero = k === 0;
      const pSeed = 11000 + k * 31;

      // Post-station wooden tea house & inn with swaying noren curtains
      drawTokaidoTeaHouse(ctx, bx - 180, 742, local, k % 2 === 0 ? '茶' : '宿', k * 1.4);

      // Winding gnarled coastal black pines flanking station bays
      drawGnarledCoastalPine(ctx, bx + 265, 748, 305, -1, pSeed + 1, kit);
      drawGnarledCoastalPine(ctx, bx - 445, 754, 275, 1, pSeed + 2, kit);

      // Tiny astonished woodblock travelers reacting as the serene kasa-hatted pelican pedals by!
      drawAstonishedTraveler(ctx, bx + 182, 764, PALETTE.prussian, -1, isHero ? shockPulse : 0.08, true);
      drawAstonishedTraveler(ctx, bx - 345, 766, PALETTE.vermilion, 1, isHero ? shockPulse * 0.88 : 0.06, false);
      drawAstonishedTraveler(ctx, bx + 392, 766, PALETTE.pineMoss, -1, isHero ? shockPulse * 0.78 : 0.05, false);
    }

    // 4. Ground (GROUND_Y = 842): warm rice-ochre woodblock-grained Tokaido highway & mileposts
    drawTokaidoHighway(ctx, WORLD_MIN_X, WORLD_MAX_X, 756, 926);

    // 5. Hero serene pelican in woven conical kasa hat + furoshiki bundle + bold sumi key-block outlines
    drawUkiyoPelicanBike(ctx, pose, local);

    // 6. Subtle Hiroshige diagonal woodblock rain / wind streaks sweeping across the whole print!
    drawWoodblockRain(ctx, WORLD_MIN_X, WORLD_MAX_X, local);

    // Subtle overall kozo-washi overlay grain unifying all pigment blocks
    if (typeof document !== 'undefined' || typeof OffscreenCanvas !== 'undefined') {
      const washiTop = kit.createWashiTexture(512, 512, {
        seed: 1104,
        baseColor: PALETTE.washi,
      });
      kit.tileTexture(ctx, washiTop, WORLD_MIN_X, 0, WORLD_W, 1000, 0.09, 0, 0);
    }

    // 7. Classic vertical red/ivory Tanzaku title slip + red carved artist seal
    drawTanzakuTitleSlip(ctx, env);
  },
};
