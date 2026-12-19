// 07 · 玛雅抄本 / Maya Codex / 约1200 (Dresden / Madrid Codex amate bark-paper screenfold)
// Pure deterministic Canvas 2D procedural illustration. Deterministic RNG only.

const ID = 'maya';
const INDEX = 7;
const ZH = '玛雅抄本';
const EN = 'Maya Codex';
const ERA = '约1200';

const PAL = {
  bark: '#dcc596',
  barkLight: '#ecdaa9',
  barkFold: '#b89b67',
  mayaBlue: '#22879c',
  mayaBlueHi: '#39a7ba',
  vermilion: '#c23426',
  vermilionDark: '#8c2218',
  ochre: '#e0aa2f',
  ochreLight: '#f3ca5a',
  jade: '#43895d',
  stucco: '#f4e8ca',
  ink: '#201b16',
};

// Faint background stepped Maya pyramid temple with corbeled roof-comb
function drawSteppedPyramid(ctx, cx, baseY, scale) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(184, 155, 103, 0.42)';
  ctx.strokeStyle = 'rgba(32, 27, 22, 0.24)';
  ctx.lineWidth = 2.0;

  const tiers = [
    [220, 42],
    [182, 38],
    [144, 34],
    [106, 30],
    [72, 26],
  ];
  let cy = 0;
  for (const [tw, th] of tiers) {
    ctx.fillRect(-tw * 0.5, cy - th, tw, th);
    ctx.strokeRect(-tw * 0.5, cy - th, tw, th);
    cy -= th;
  }

  // Sanctuary temple & ornate roof-comb
  ctx.fillStyle = 'rgba(194, 52, 38, 0.22)';
  ctx.fillRect(-30, cy - 34, 60, 34);
  ctx.strokeRect(-30, cy - 34, 60, 34);
  // Roof comb
  ctx.fillRect(-20, cy - 60, 40, 26);
  ctx.strokeRect(-20, cy - 60, 40, 26);
  // Doorway
  ctx.fillStyle = 'rgba(32, 27, 22, 0.28)';
  ctx.fillRect(-8, cy - 22, 16, 22);

  // Central monumental staircase
  ctx.fillStyle = 'rgba(236, 218, 169, 0.55)';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-14, cy);
  ctx.lineTo(14, cy);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (let s = 12; s < -cy; s += 12) {
    const hw = 26 - (s / -cy) * 12;
    ctx.beginPath();
    ctx.moveTo(-hw, -s);
    ctx.lineTo(hw, -s);
    ctx.stroke();
  }
  ctx.restore();
}

// Geometric Feathered Serpent (Kukulkan) undulation motif across upper codex register
function drawFeatheredSerpent(ctx, startX, endX, baseY, kit) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Jade plume crest backband
  ctx.strokeStyle = kit.rgba(PAL.jade, 0.34);
  ctx.lineWidth = 22;
  ctx.beginPath();
  for (let x = startX; x <= endX; x += 28) {
    const y = baseY + Math.sin(x * 0.008) * 28 - 8;
    if (x === startX) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Maya-blue geometric body ribbon
  ctx.strokeStyle = kit.rgba(PAL.mayaBlue, 0.32);
  ctx.lineWidth = 14;
  ctx.beginPath();
  for (let x = startX; x <= endX; x += 28) {
    const y = baseY + Math.sin(x * 0.008) * 28;
    if (x === startX) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Diamond ochre scales & ink scroll ticks along body
  for (let x = startX + 36; x <= endX - 36; x += 56) {
    const y = baseY + Math.sin(x * 0.008) * 28;
    ctx.fillStyle = kit.rgba(PAL.ochre, 0.42);
    ctx.strokeStyle = kit.rgba(PAL.ink, 0.28);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x, y + 9);
    ctx.lineTo(x - 11, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Square Maya glyph block cartouche (rounded pebble-square with bold uniform black outline!)
function drawMayaGlyphBlock(ctx, x, y, size, kind, kit) {
  const accentCols = [PAL.mayaBlue, PAL.vermilion, PAL.ochre, PAL.jade];
  const primary = accentCols[kind % accentCols.length];
  const secondary = accentCols[(kind + 2) % accentCols.length];

  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pebble-square outer glyph frame
  ctx.fillStyle = PAL.stucco;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6;
  kit.safeRoundRect(ctx, -size * 0.5, -size * 0.5, size, size, size * 0.24);
  ctx.fill();
  ctx.stroke();

  const r = size * 0.34;
  switch (kind % 8) {
    case 0: // Ahau (Solar face)
      ctx.fillStyle = PAL.ochre;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.14, 2.6, 0, Math.PI * 2);
      ctx.arc(r * 0.32, -r * 0.14, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, r * 0.28, r * 0.24, 0, Math.PI);
      ctx.stroke();
      break;
    case 1: // Ik (T-shaped sacred wind glyph)
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, -r * 0.58);
      ctx.lineTo(r * 0.8, -r * 0.58);
      ctx.lineTo(r * 0.8, -r * 0.08);
      ctx.lineTo(r * 0.28, -r * 0.08);
      ctx.lineTo(r * 0.28, r * 0.72);
      ctx.lineTo(-r * 0.28, r * 0.72);
      ctx.lineTo(-r * 0.28, -r * 0.08);
      ctx.lineTo(-r * 0.8, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 2: // Lamat (Venus quincunx)
      ctx.fillStyle = PAL.mayaBlue;
      for (const [ox, oy] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) {
        ctx.beginPath();
        ctx.arc(ox * r, oy * r, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = PAL.vermilion;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 3: // Kan (Crossed maize lattice)
      ctx.fillStyle = PAL.ochre;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, -r * 0.68);
      ctx.lineTo(r * 0.68, r * 0.68);
      ctx.moveTo(r * 0.68, -r * 0.68);
      ctx.lineTo(-r * 0.68, r * 0.68);
      ctx.stroke();
      break;
    case 4: // Imix (Water-lily stripes & dots)
      ctx.fillStyle = PAL.mayaBlue;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.14, r * 0.82, r * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.stucco;
      ctx.beginPath();
      ctx.arc(-r * 0.34, -r * 0.05, 2.8, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.2, 2.8, 0, Math.PI * 2);
      ctx.arc(r * 0.34, -r * 0.05, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.32);
      ctx.lineTo(-r * 0.45, r * 0.66);
      ctx.moveTo(0, r * 0.32);
      ctx.lineTo(0, r * 0.72);
      ctx.moveTo(r * 0.45, r * 0.32);
      ctx.lineTo(r * 0.45, r * 0.66);
      ctx.stroke();
      break;
    case 5: // Step-scroll day-sign
      ctx.fillStyle = secondary;
      kit.safeRoundRect(ctx, -r * 0.78, -r * 0.78, r * 1.56, r * 1.56, r * 0.32);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PAL.stucco;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.45);
      ctx.lineTo(-r * 0.45, -r * 0.42);
      ctx.lineTo(r * 0.45, -r * 0.42);
      ctx.lineTo(r * 0.45, r * 0.16);
      ctx.lineTo(0, r * 0.16);
      ctx.stroke();
      break;
    case 6: // Jade earspool ring
      ctx.fillStyle = PAL.jade;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.stucco;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    default: // Pelican-wheel miniature codex glyph!
      ctx.fillStyle = PAL.vermilion;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PAL.ochreLight;
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -r * 0.74, Math.sin(a) * -r * 0.74);
        ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74);
        ctx.stroke();
      }
      break;
  }
  ctx.restore();
}

// Seated Dresden-Codex astronomer scribe watching the sacred cyclist go by
function drawMayaScribe(ctx, x, groundY, facing, local, kit) {
  const react = kit.smoothstep(0.6, 2.2, local) * (1 - kit.smoothstep(4.6, 5.8, local));
  ctx.save();
  ctx.translate(x, groundY - 2);
  ctx.scale(facing, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Painted woven mat / stone dais
  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  kit.safeRoundRect(ctx, -46, -24, 92, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Cross-legged seated body & jaguar-spotted loincloth
  ctx.fillStyle = PAL.ochre;
  ctx.beginPath();
  ctx.ellipse(0, -38, 32, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.stucco;
  ctx.beginPath();
  ctx.moveTo(-18, -36);
  ctx.lineTo(18, -36);
  ctx.lineTo(24, -18);
  ctx.lineTo(-24, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torso
  ctx.fillStyle = PAL.ochre;
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.lineTo(-22, -96);
  ctx.lineTo(20, -96);
  ctx.lineTo(16, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Maya-blue jade beaded collar
  ctx.fillStyle = PAL.mayaBlue;
  ctx.beginPath();
  ctx.ellipse(0, -94, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Extended arm holding codex tally brush / stylus
  ctx.fillStyle = PAL.ochre;
  ctx.beginPath();
  ctx.moveTo(14, -86);
  ctx.lineTo(44, -76 - react * 10);
  ctx.lineTo(44, -64 - react * 10);
  ctx.lineTo(14, -72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(38, -72 - react * 10);
  ctx.lineTo(64, -92 - react * 16);
  ctx.stroke();

  // Classic sloped Maya profile head & jade earspool
  ctx.fillStyle = PAL.ochre;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.lineTo(-14, -130);
  ctx.lineTo(12, -132);
  ctx.lineTo(26, -118);
  ctx.lineTo(16, -108);
  ctx.lineTo(14, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Quetzal feather headdress plume
  ctx.fillStyle = PAL.jade;
  ctx.beginPath();
  ctx.moveTo(-14, -124);
  ctx.quadraticCurveTo(-52, -156, -68, -116);
  ctx.quadraticCurveTo(-36, -130, -14, -112);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.vermilion;
  ctx.beginPath();
  ctx.arc(-10, -124, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Jade earspool
  ctx.fillStyle = PAL.mayaBlueHi;
  ctx.beginPath();
  ctx.arc(-2, -110, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Expressive eye
  ctx.fillStyle = PAL.stucco;
  ctx.beginPath();
  ctx.ellipse(9, -120, 5, 3.6 + react * 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(10.5, -120, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Speech scroll volute when amazed
  if (react > 0.35) {
    ctx.strokeStyle = PAL.mayaBlue;
    ctx.lineWidth = 3.0;
    ctx.globalAlpha = react;
    ctx.beginPath();
    ctx.moveTo(28, -116);
    ctx.quadraticCurveTo(50, -124, 48, -138);
    ctx.quadraticCurveTo(40, -146, 36, -136);
    ctx.stroke();
  }
  ctx.restore();
}

// Authentic Maya dot (1) and bar (5) numeral stack (base-20 vertical place value!)
function drawMayaNumeralDigit(ctx, val, cx, cy, w, kit, highlight = false) {
  const safe = Math.max(0, Math.min(19, Math.floor(val)));
  const bars = Math.floor(safe / 5);
  const dots = safe % 5;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (safe === 0) {
    // Classic Maya cowrie shell glyph for ZERO!
    ctx.fillStyle = PAL.vermilion;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w * 0.34, 0);
    ctx.lineTo(w * 0.34, 0);
    ctx.moveTo(-w * 0.14, -10);
    ctx.lineTo(-w * 0.14, 10);
    ctx.moveTo(w * 0.14, -10);
    ctx.lineTo(w * 0.14, 10);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const barH = 11;
  const barGap = 5;
  const dotR = 6.2;
  const dotGap = 16;
  const barsH = bars > 0 ? bars * barH + (bars - 1) * barGap : 0;
  const topOffset = -(barsH + (dots > 0 ? dotR * 2 + 8 : 0)) * 0.5;

  // Top row of dots (1..4)
  if (dots > 0) {
    const startX = -((dots - 1) * dotGap) * 0.5;
    for (let i = 0; i < dots; i++) {
      ctx.fillStyle = highlight ? PAL.ochreLight : PAL.vermilion;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(startX + i * dotGap, topOffset + dotR, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Stacked bars (5 each)
  const barsStartY = topOffset + (dots > 0 ? dotR * 2 + 8 : 0);
  for (let b = 0; b < bars; b++) {
    const by = barsStartY + b * (barH + barGap);
    ctx.fillStyle = highlight ? PAL.ochre : PAL.mayaBlue;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    kit.safeRoundRect(ctx, -w * 0.44, by, w * 0.88, barH, 5.5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Deadpan live Codex right-side register column counting exact pedal revolutions in Maya base-20!
function drawMayaRevCounterColumn(ctx, env, kit) {
  const crankAngle = env.pose.crankAngle || 0;
  const totalRevs = Math.max(0, Math.floor(crankAngle / (Math.PI * 2)));
  const fracRev = ((crankAngle / (Math.PI * 2)) % 1 + 1) % 1;
  const twenties = Math.floor(totalRevs / 20);
  const ones = totalRevs % 20;
  // Brief golden pulse right when a revolution flips (deadpan ceremonial celebration!)
  const flipPulse = Math.max(0, 1 - fracRev * 5.2);

  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const w = 152;
  const h = 344;
  const x = env.maxX - 42 - w;
  const y = 46;

  // Outer drop shadow on amate bark paper
  ctx.fillStyle = 'rgba(32, 27, 22, 0.28)';
  kit.safeRoundRect(ctx, x + 5, y + 6, w, h, 10);
  ctx.fill();

  // Vermilion-red Codex tally register frame
  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2;
  kit.safeRoundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Stucco-cream inner folio panel
  ctx.fillStyle = PAL.stucco;
  kit.safeRoundRect(ctx, x + 8, y + 8, w - 16, h - 16, 6);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Corner Maya-blue dot studs
  ctx.fillStyle = PAL.mayaBlue;
  for (const [dx, dy] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PAL.vermilionDark;
  ctx.font = '700 18px "Microsoft YaHei", "SimSun", serif';
  ctx.fillText('踏圈历', x + w * 0.5, y + 20);
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 12px Georgia, "Segoe UI", serif';
  ctx.fillText('PEDAL REVS', x + w * 0.5, y + 44);

  // Horizontal vermilion divider
  ctx.strokeStyle = PAL.vermilion;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 66);
  ctx.lineTo(x + w - 16, y + 66);
  ctx.stroke();

  // Upper place-value cell (×20 Vigesimal tier)
  ctx.fillStyle = 'rgba(34, 135, 156, 0.12)';
  kit.safeRoundRect(ctx, x + 18, y + 78, w - 36, 70, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = PAL.mayaBlue;
  ctx.font = '700 11px Georgia, sans-serif';
  ctx.fillText('× 20', x + w * 0.5, y + 83);
  drawMayaNumeralDigit(ctx, twenties, x + w * 0.5, y + 118, w - 54, kit, false);

  // Lower place-value cell (×1 tier — flashes ochre-gold on each crank revolution!)
  ctx.fillStyle = flipPulse > 0.05
    ? kit.rgba(PAL.ochreLight, 0.35 * flipPulse + 0.12)
    : 'rgba(194, 52, 38, 0.10)';
  kit.safeRoundRect(ctx, x + 18, y + 158, w - 36, 98, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = PAL.vermilionDark;
  ctx.font = '700 11px Georgia, sans-serif';
  ctx.fillText('× 1', x + w * 0.5, y + 163);
  drawMayaNumeralDigit(ctx, ones, x + w * 0.5, y + 214, w - 50, kit, flipPulse > 0.25);

  // Live spinning crank-progress dial synced strictly to pose.crankAngle!
  const dialCx = x + w * 0.5;
  const dialCy = y + 286;
  const dialR = 20;
  ctx.fillStyle = PAL.barkLight;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(dialCx, dialCy, dialR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const dialA = -Math.PI * 0.5 + fracRev * Math.PI * 2;
  ctx.strokeStyle = PAL.vermilion;
  ctx.lineWidth = 5.0;
  ctx.beginPath();
  ctx.arc(dialCx, dialCy, dialR - 5, -Math.PI * 0.5, dialA);
  ctx.stroke();

  const px = dialCx + Math.cos(dialA) * (dialR - 5);
  const py = dialCy + Math.sin(dialA) * (dialR - 5);
  ctx.fillStyle = PAL.mayaBlue;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(px, py, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Exact deadpan integer readout caption underneath
  ctx.fillStyle = PAL.ink;
  ctx.font = '700 14px "Microsoft YaHei", Georgia, monospace';
  ctx.fillText(`= ${totalRevs} 周`, x + w * 0.5, y + 314);

  ctx.restore();
}

// Codex step-fret radial bicycle wheel
function drawMayaWheel(ctx, hub, r, angle, kit) {
  ctx.save();
  ctx.translate(hub.x, hub.y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Bold charcoal outer rubber band
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Maya-blue & vermilion stepped codex rim
  ctx.fillStyle = PAL.mayaBlue;
  ctx.beginPath();
  ctx.arc(0, 0, r - 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.stucco;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, r - 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rotating 8-spoke sun-calendar wheel with jade dots
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i === 0 ? PAL.vermilion : (i % 2 === 0 ? PAL.ochre : PAL.jade);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.0;
    kit.safeRoundRect(ctx, 8, -3.5, r - 20, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Stepped bead notch near rim
    if (i % 2 === 0) {
      ctx.fillStyle = PAL.stucco;
      ctx.beginPath();
      ctx.arc(r - 19, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Calendar jade medallion hub
  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PAL.ochreLight;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMayaPedal(ctx, bb, pedal, isFar, s, kit) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 8.4 * s;
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();
  ctx.strokeStyle = isFar ? PAL.jade : PAL.ochre;
  ctx.lineWidth = 4.4 * s;
  ctx.stroke();

  ctx.fillStyle = isFar ? PAL.mayaBlue : PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4 * s;
  kit.safeRoundRect(ctx, pedal.x - 11.5 * s, pedal.y - 3.5 * s, 23 * s, 7.5 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMayaBirdLeg(ctx, leg, isFar, s) {
  const fill = isFar ? PAL.vermilionDark : PAL.vermilion;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper thigh plumage
  ctx.fillStyle = isFar ? '#b5d0cf' : PAL.stucco;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * s, leg.hip.y - 2 * s);
  ctx.quadraticCurveTo(leg.hip.x - 2 * s, leg.hip.y + 18 * s, leg.hip.x + 2 * s, leg.hip.y + 24 * s);
  ctx.quadraticCurveTo(leg.hip.x + 14 * s, leg.hip.y + 12 * s, leg.hip.x + 8 * s, leg.hip.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hip -> backward ankle
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 10.6 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 6 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 5.8 * s;
  ctx.stroke();

  // Ankle -> foot locked to pedal
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 9.0 * s;
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 1 * s);
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 4.8 * s;
  ctx.stroke();

  // Jade bead anklet at reverse-joint ankle!
  ctx.fillStyle = PAL.jade;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 5.4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bold rounded webbed foot
  ctx.fillStyle = PAL.ochre;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x - 1 * s, leg.foot.y - 8 * s, leg.foot.x + 13 * s, leg.foot.y + 1 * s);
  ctx.quadraticCurveTo(leg.foot.x + 2 * s, leg.foot.y + 6 * s, leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMayaPelicanBike(ctx, pose, kit) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle flat bark-paper contact shadow
  ctx.fillStyle = 'rgba(32, 27, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse((b.rearContact.x + b.frontContact.x) * 0.5, Math.max(pose.rearGroundY, pose.frontGroundY) + 3 * s, 96 * s, 7.5 * s, pose.slopeAngle, 0, Math.PI * 2);
  ctx.fill();

  // Far pedal & far reverse-joint leg
  drawMayaPedal(ctx, b.bb, b.pedalLeft, true, s, kit);
  drawMayaBirdLeg(ctx, p.legLeft, true, s);

  // Far wing gripping handlebar
  ctx.fillStyle = PAL.mayaBlue;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Step-fret radial wheels
  drawMayaWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle, kit);
  drawMayaWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle, kit);

  // Chain & sacred jade calendar chainring
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2 * s;
  ctx.setLineDash([6 * s, 4 * s]);
  ctx.lineDashOffset = -(pose.crankAngle * 14 * s);
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = PAL.ochre;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 14 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.jade;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 6.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bold rounded uniform-outline Codex step-fret bicycle frame
  const drawTube = (a, c, w, col) => {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = (w + 4.4) * s;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = w * s;
    ctx.stroke();
  };
  drawTube(b.rearHub, b.bb, 5.4, PAL.vermilion);
  drawTube(b.rearHub, b.seatCluster, 4.8, PAL.ochre);
  drawTube(b.bb, b.seatCluster, 5.8, PAL.mayaBlue);
  drawTube(b.seatCluster, b.headTop, 5.4, PAL.vermilion);
  drawTube(b.bb, b.headBottom, 6.0, PAL.ochre);
  drawTube(b.headTop, b.headBottom, 6.6, PAL.mayaBlue);
  drawTube(b.headBottom, b.frontHub, 5.2, PAL.jade);

  // Decorative stepped codex joint blocks
  for (const pt of [b.seatCluster, b.headTop, b.headBottom]) {
    ctx.fillStyle = PAL.ochreLight;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.2 * s;
    kit.safeRoundRect(ctx, pt.x - 5.5 * s, pt.y - 5.5 * s, 11 * s, 11 * s, 3 * s);
    ctx.fill();
    ctx.stroke();
  }

  // Stem, handlebar, jade bell & vermilion saddle
  drawTube(b.seatCluster, b.seatPostTop, 4.6, PAL.ochre);
  drawTube(b.headTop, b.stemTop, 4.8, PAL.ochre);
  drawTube(b.stemTop, b.handlebarGrip, 5.0, PAL.mayaBlue);
  drawTube(b.handlebarGrip, b.handlebarTip, 5.6, PAL.vermilion);

  ctx.fillStyle = PAL.jade;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5.4 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5 * s, b.saddleFront.x, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 8 * s, b.saddleRear.x + 4 * s, b.saddleRear.y + 6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ceremonial fan of stepped totem tail feathers
  const tailCols = [PAL.jade, PAL.mayaBlue, PAL.vermilion, PAL.ochre];
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.fillStyle = tailCols[i % tailCols.length];
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(kit.lerp(p.tailBase.x, tip.x, 0.5), kit.lerp(p.tailBase.y, tip.y, 0.5) - 5 * s, tip.x, tip.y);
    ctx.quadraticCurveTo(kit.lerp(p.tailBase.x, tip.x, 0.45), kit.lerp(p.tailBase.y, tip.y, 0.45) + 8 * s, p.tailBase.x + 8 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ORNATE QUETZAL-PLUME HEADDRESS erupting behind sacred totem bird crown!
  ctx.save();
  const sway = pose.tailSway * 0.45;
  const plumes = [
    { col: PAL.jade, dx1: -32, dy1: -34, dx2: -72, dy2: -22 + sway * 0.6 },
    { col: PAL.mayaBlueHi, dx1: -28, dy1: -20, dx2: -64, dy2: -4 + sway * 0.8 },
    { col: PAL.vermilion, dx1: -22, dy1: -6, dx2: -52, dy2: 14 + sway },
  ];
  for (const pl of plumes) {
    ctx.fillStyle = pl.col;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(p.crown.x - 2 * s, p.crown.y + 4 * s);
    ctx.quadraticCurveTo(p.crown.x + pl.dx1 * s, p.crown.y + pl.dy1 * s, p.crown.x + pl.dx2 * s, p.crown.y + pl.dy2 * s);
    ctx.quadraticCurveTo(p.crown.x + (pl.dx1 + 8) * s, p.crown.y + (pl.dy1 + 14) * s, p.crown.x + 4 * s, p.crown.y + 10 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden ochre tip bead on headdress feather
    ctx.fillStyle = PAL.ochreLight;
    ctx.beginPath();
    ctx.arc(p.crown.x + pl.dx2 * s, p.crown.y + pl.dy2 * s, 4.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Totem pelican body + S-neck + head (flat stucco cream + Maya blue pectoral collar!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
  ctx.bezierCurveTo(p.back.x - 10 * s, p.back.y - 4 * s, p.shoulder.x - 8 * s, p.shoulder.y - 8 * s, p.neckBase.x - 8 * s, p.neckBase.y - 6 * s);
  ctx.bezierCurveTo(p.neckMid.x - 22 * s, p.neckMid.y + 12 * s, p.head.x - 22 * s, p.head.y + 2 * s, p.crown.x - 4 * s, p.crown.y + 2 * s);
  ctx.lineTo(p.crestTips[0].x, p.crestTips[0].y);
  ctx.lineTo(p.crown.x + 2 * s, p.crown.y + 3 * s);
  ctx.quadraticCurveTo(p.head.x + 6 * s, p.head.y - 14 * s, p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.bezierCurveTo(p.neckMid.x + 14 * s, p.neckMid.y + 4 * s, p.breast.x + 18 * s, p.breast.y - 18 * s, p.breast.x + 8 * s, p.breast.y + 10 * s);
  ctx.bezierCurveTo(p.belly.x + 20 * s, p.belly.y + 24 * s, p.pelvis.x - 10 * s, p.pelvis.y + 18 * s, p.tailBase.x + 4 * s, p.tailBase.y + 14 * s);
  ctx.closePath();
  ctx.fillStyle = PAL.stucco;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Sacred ochre belly & Maya-blue pectoral necklace
  ctx.fillStyle = PAL.ochre;
  ctx.beginPath();
  ctx.ellipse(p.belly.x - 6 * s, p.belly.y + 16 * s, 44 * s, 20 * s, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.mayaBlue;
  ctx.beginPath();
  ctx.ellipse(p.neckBase.x, p.neckBase.y + 12 * s, 28 * s, 12 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.vermilion;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(p.neckBase.x + i * 9 * s, p.neckBase.y + 16 * s + Math.abs(i) * -1.2 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();
  ctx.restore();

  // Jade headdress diadem band on crown
  ctx.fillStyle = PAL.jade;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4 * s;
  kit.safeRoundRect(ctx, p.crown.x - 10 * s, p.crown.y - 3 * s, 22 * s, 9 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Banded Maya-blue & vermilion gular pouch + hooked ochre bill
  ctx.fillStyle = PAL.mayaBlue;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s, p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Scalloped vermilion pouch stripes
  ctx.strokeStyle = PAL.vermilion;
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 14 * s, p.beakBaseBottom.y + 3 * s);
  ctx.quadraticCurveTo(p.pouchMid.x - 10 * s, p.pouchMid.y - 6 * s, p.pouchMid.x + 2 * s, p.pouchMid.y - 10 * s);
  ctx.moveTo(p.beakBaseBottom.x + 28 * s, p.beakBaseBottom.y + 3 * s);
  ctx.quadraticCurveTo(p.pouchMid.x + 8 * s, p.pouchMid.y - 8 * s, p.pouchFront.x - 8 * s, p.pouchFront.y - 2 * s);
  ctx.stroke();

  // Hooked ochre upper bill
  ctx.fillStyle = PAL.ochre;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Large expressive Codex totem eye with vermilion orbital scroll!
  ctx.save();
  ctx.translate(p.eye.x, p.eye.y);
  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.arc(0, 0, 8.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.stucco;
  ctx.beginPath();
  ctx.arc(0.5 * s, 0, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(2.0 * s, 0, 3.0 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.stucco;
  ctx.beginPath();
  ctx.arc(1.0 * s, -1.2 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bold scalloped Codex wing feathers (stucco, ochre, Maya blue, vermilion!)
  ctx.save();
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = PAL.ochre;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = PAL.mayaBlue;
  ctx.fillRect(w.shoulder.x - 36 * s, w.shoulder.y + 2 * s, 86 * s, 16 * s);
  ctx.fillStyle = PAL.vermilion;
  ctx.fillRect(w.shoulder.x - 36 * s, w.shoulder.y + 15 * s, 86 * s, 20 * s);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 36 * s, w.shoulder.y + 2 * s);
  ctx.lineTo(w.shoulder.x + 50 * s, w.shoulder.y + 2 * s);
  ctx.moveTo(w.shoulder.x - 36 * s, w.shoulder.y + 15 * s);
  ctx.lineTo(w.shoulder.x + 50 * s, w.shoulder.y + 15 * s);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2 * s;
  ctx.stroke();
  ctx.restore();

  // Near avian reverse-joint leg & pedal
  drawMayaBirdLeg(ctx, p.legRight, false, s);
  drawMayaPedal(ctx, b.bb, b.pedalRight, false, s, kit);

  ctx.restore();
}

// Codex vermilion-framed glyph banner title card
function drawCodexTitleBanner(ctx, env, kit) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const x = env.minX + 42;
  const y = 46;
  const w = 294;
  const h = 112;

  ctx.fillStyle = 'rgba(32, 27, 22, 0.28)';
  kit.safeRoundRect(ctx, x + 5, y + 6, w, h, 10);
  ctx.fill();

  ctx.fillStyle = PAL.vermilion;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.2;
  kit.safeRoundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PAL.stucco;
  kit.safeRoundRect(ctx, x + 8, y + 8, w - 16, h - 16, 6);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Stepped Maya-blue accent bar on left
  ctx.fillStyle = PAL.mayaBlue;
  kit.safeRoundRect(ctx, x + 16, y + 18, 9, h - 36, 3);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PAL.vermilionDark;
  ctx.font = '700 15px Georgia, "Microsoft YaHei", serif';
  ctx.fillText(`07 · ${ERA}`, x + 36, y + 20);

  ctx.fillStyle = PAL.ink;
  ctx.font = '700 32px "Microsoft YaHei", "SimSun", serif';
  ctx.fillText(ZH, x + 35, y + 40);

  ctx.fillStyle = PAL.mayaBlue;
  ctx.font = '700 16px Georgia, "Segoe UI", serif';
  ctx.fillText(EN, x + 36, y + 79);

  ctx.restore();
}

// Red-black geometric step-fret (greca) baseline band at GROUND_Y = 842
function drawStepFretBand(ctx, startX, endX, groundY) {
  const bandH = 62;
  const tile = 96;
  ctx.save();
  ctx.fillStyle = PAL.vermilion;
  ctx.fillRect(startX, groundY, endX - startX, bandH);

  // Repeating bold black-and-ochre stepped spiral frets (1.0x world-locked!)
  const i0 = Math.floor(startX / tile) - 1;
  const i1 = Math.ceil(endX / tile) + 1;
  for (let i = i0; i <= i1; i++) {
    const tx = i * tile;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 8;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(tx + 8, groundY + bandH - 10);
    ctx.lineTo(tx + 8, groundY + 12);
    ctx.lineTo(tx + tile - 16, groundY + 12);
    ctx.lineTo(tx + tile - 16, groundY + bandH - 12);
    ctx.lineTo(tx + 30, groundY + bandH - 12);
    ctx.lineTo(tx + 30, groundY + 26);
    ctx.lineTo(tx + tile - 32, groundY + 26);
    ctx.lineTo(tx + tile - 32, groundY + 38);
    ctx.stroke();

    // Crisp ochre inlay highlight inside fret
    ctx.strokeStyle = PAL.ochreLight;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Vertical divider bar in stucco cream
    ctx.fillStyle = PAL.stucco;
    ctx.fillRect(tx, groundY, 4, bandH);
  }

  // Thick top ground rail at GROUND_Y = 842
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(startX, groundY - 2, endX - startX, 5);
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(startX, groundY + bandH, endX - startX, 4);

  // Lower bark-paper & Maya-blue dot dado register
  ctx.fillStyle = PAL.barkLight;
  ctx.fillRect(startX, groundY + bandH + 4, endX - startX, 96);
  for (let i = i0; i <= i1; i++) {
    const tx = i * tile;
    ctx.fillStyle = i % 2 === 0 ? PAL.mayaBlue : PAL.vermilion;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(tx + tile * 0.5, groundY + bandH + 34, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.stucco;
    ctx.beginPath();
    ctx.arc(tx + tile * 0.5, groundY + bandH + 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PAL.vermilionDark;
  ctx.fillRect(startX, groundY + bandH + 62, endX - startX, 54);
  ctx.restore();
}

export const scene = {
  id: ID,
  index: INDEX,
  zh: ZH,
  en: EN,
  era: ERA,

  render(ctx, env) {
    const { kit, pose, local, groundY, beatPhase } = env;

    // Guaranteed full-bleed bark-paper base
    ctx.fillStyle = PAL.bark;
    ctx.fillRect(-1800, -40, 4600, 1080);

    // 1. FAR PARALLAX (0.40x) — amate bark paper, accordion-fold screenfold creases, pyramids & Kukulkan serpent
    kit.drawParallaxLayer(ctx, env, 0.40, (pCtx, b) => {
      const barkTex = kit.createBarkPaperTexture(512, 512, {
        seed: 707,
        baseColor: PAL.bark,
      });
      kit.tileTexture(pCtx, barkTex, b.minX, -20, b.width, 1040, 1.0, 0, 0);

      // Accordion-fold Codex vertical creases & alternating warm/cool panel tilt shadows!
      const folioW = 444;
      const f0 = Math.floor(b.minX / folioW) - 1;
      const f1 = Math.ceil(b.maxX / folioW) + 1;
      for (let f = f0; f <= f1; f++) {
        const fx = f * folioW;
        if (Math.abs(f) % 2 === 1) {
          pCtx.fillStyle = 'rgba(130, 94, 48, 0.08)';
          pCtx.fillRect(fx, 0, folioW, 1000);
        }
        const creaseGrad = pCtx.createLinearGradient(fx - 18, 0, fx + 18, 0);
        creaseGrad.addColorStop(0, 'rgba(60, 38, 18, 0)');
        creaseGrad.addColorStop(0.45, 'rgba(60, 38, 18, 0.24)');
        creaseGrad.addColorStop(0.55, 'rgba(255, 240, 200, 0.20)');
        creaseGrad.addColorStop(1, 'rgba(60, 38, 18, 0)');
        pCtx.fillStyle = creaseGrad;
        pCtx.fillRect(fx - 18, 0, 36, 1000);
      }

      // Feathered Serpent (Kukulkan) geometric undulation sweeping upper register
      drawFeatheredSerpent(pCtx, b.minX, b.maxX, 410, kit);

      // Stepped Maya pyramid temple silhouettes resting on horizon
      for (let px = -860; px <= 1980; px += 620) {
        drawSteppedPyramid(pCtx, px, groundY, px % 1240 === 0 ? 1.15 : 0.92);
      }
    }, { bleed: 440 });

    // 2. TOP CODEX MARGIN FRAMING BAR (full bleed)
    ctx.save();
    ctx.fillStyle = PAL.vermilion;
    ctx.fillRect(-1700, 0, 4400, 22);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(-1700, 22, 4400, 4);
    ctx.fillStyle = PAL.stucco;
    ctx.fillRect(-1700, 26, 4400, 6);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(-1700, 32, 4400, 2);
    ctx.restore();

    // 3. MIDGROUND (1.0x world-locked) — vermilion column dividers, Maya square glyph blocks & scribes
    const panelW = 540;
    for (let px = -1620; px <= 2160; px += panelW) {
      // Vertical vermilion column divider border between Codex almanac sections
      ctx.fillStyle = PAL.vermilion;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(px, 34, 14, groundY - 34);
      ctx.strokeRect(px, 34, 14, groundY - 34);

      // Horizontal red sub-register line below glyph row
      ctx.fillStyle = PAL.vermilion;
      ctx.fillRect(px + 14, 304, panelW - 14, 8);
      ctx.strokeRect(px + 14, 304, panelW - 14, 8);

      // Neatly arranged paired Maya square glyph blocks above the riding corridor
      const baseIdx = Math.round((px + 1620) / panelW);
      for (let col = 0; col < 5; col++) {
        for (let row = 0; row < 2; row++) {
          const gx = px + 68 + col * 92;
          const gy = 166 + row * 82;
          drawMayaGlyphBlock(ctx, gx, gy, 68, baseIdx * 7 + col * 3 + row * 5, kit);
        }
      }
    }

    // World-locked seated Dresden-Codex scribes reacting with amazement
    drawMayaScribe(ctx, -460, groundY, 1, local, kit);
    drawMayaScribe(ctx, 180, groundY, 1, local, kit);
    drawMayaScribe(ctx, 880, groundY, -1, local, kit);
    drawMayaScribe(ctx, 1400, groundY, -1, local, kit);

    // 4. GROUND — bold red-black geometric step-fret baseline band at GROUND_Y = 842
    drawStepFretBand(ctx, -1700, 2600, groundY);

    // Tiny rhythmic Maya speech-scroll volute puffing on strong beat 0 of each bar!
    const puff = beatPhase < 0.42 && env.beat % 2 === 0 ? 1 - beatPhase / 0.42 : 0;
    if (puff > 0.05) {
      ctx.save();
      ctx.globalAlpha = puff;
      ctx.strokeStyle = PAL.mayaBlue;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      const vx = pose.pelican.beakTip.x + 14;
      const vy = pose.pelican.beakTip.y - 6 - (1 - puff) * 18;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + 22, vy - 12, vx + 18, vy - 26);
      ctx.quadraticCurveTo(vx + 10, vy - 32, vx + 6, vy - 22);
      ctx.stroke();
      ctx.restore();
    }

    // 5. HERO MAYA TOTEM PELICAN & STEP-FRET BICYCLE
    drawMayaPelicanBike(ctx, pose, kit);

    // 6. Dedicated pinned right-side Codex Register Column counting exact pedal revolutions in dot (1) & bar (5)!
    drawMayaRevCounterColumn(ctx, env, kit);

    // 7. Vermilion-framed Codex glyph banner title card
    drawCodexTitleBanner(ctx, env, kit);
  },
};

export default scene;
