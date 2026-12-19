// 02 · 古埃及壁画 / Egyptian Wall Painting / 约前1300 (New Kingdom tomb fresco style)
// Pure deterministic Canvas 2D procedural illustration. Deterministic RNG only.

const ID = 'egypt';
const INDEX = 2;
const ZH = '古埃及壁画';
const EN = 'Egyptian Wall Painting';
const ERA = '约前1300';

const PAL = {
  plaster: '#e6cf9c',
  plasterLight: '#f4e5c0',
  plasterShade: '#cfa96e',
  lapis: '#1c4c86',
  lapisDark: '#123158',
  turquoise: '#1e8c82',
  terracotta: '#b84728',
  redGrid: '#b03c26',
  gold: '#d89d24',
  goldLight: '#f2ca58',
  ivory: '#f6eed8',
  stone: '#cfb17a',
  stoneDark: '#a6824b',
  ink: '#1d1712',
};

// Smooth bar-1 Egyptian wall-frieze freeze curve (local ~2.0..3.6s, crisp snap back by 4.0s!)
function getFreezeEnvelope(local) {
  if (local <= 1.92 || local >= 4.05) return 0;
  const smooth = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  const enter = smooth(1.98, 2.22, local);
  const exit = 1 - smooth(3.48, 3.88, local);
  return Math.max(0, Math.min(1, enter * exit));
}

// Crisp polychrome Egyptian striped cornice band
function drawPolychromeBand(ctx, x, y, w, h) {
  const colors = [PAL.lapis, PAL.gold, PAL.terracotta, PAL.ivory, PAL.turquoise, PAL.ivory];
  const seg = 28;
  const startI = Math.floor(x / seg) - 1;
  const endI = Math.ceil((x + w) / seg) + 1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(x, y, w, h);
  for (let i = startI; i <= endI; i++) {
    const c = colors[((i % colors.length) + colors.length) % colors.length];
    ctx.fillStyle = c;
    ctx.fillRect(i * seg + 1.5, y + 2, seg - 3, h - 4);
  }
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.restore();
}

// Stylized Egyptian hypostyle column with flaring lotus/papyrus bell capital
function drawHypostyleColumn(ctx, x, topY, botY) {
  const shaftW = 58;
  ctx.save();

  // Column shaft base shading
  ctx.fillStyle = '#dec084';
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0;
  ctx.fillRect(x - shaftW * 0.5, topY + 74, shaftW, botY - (topY + 74));
  ctx.strokeRect(x - shaftW * 0.5, topY + 74, shaftW, botY - (topY + 74));

  // Bundled papyrus fluting lines
  ctx.strokeStyle = 'rgba(29,23,18,0.28)';
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    const fx = x + i * 10;
    ctx.beginPath();
    ctx.moveTo(fx, topY + 76);
    ctx.lineTo(fx, botY - 22);
    ctx.stroke();
  }

  // Painted collar bands on shaft
  const collarYs = [topY + 76, topY + 112, botY - 96];
  for (const cy of collarYs) {
    ctx.fillStyle = PAL.lapis;
    ctx.fillRect(x - shaftW * 0.5, cy, shaftW, 10);
    ctx.fillStyle = PAL.terracotta;
    ctx.fillRect(x - shaftW * 0.5, cy + 10, shaftW, 8);
    ctx.fillStyle = PAL.turquoise;
    ctx.fillRect(x - shaftW * 0.5, cy + 18, shaftW, 8);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x - shaftW * 0.5, cy, shaftW, 26);
  }

  // Flaring lotus bell capital
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.moveTo(x - shaftW * 0.5 - 4, topY + 76);
  ctx.quadraticCurveTo(x - shaftW * 0.72, topY + 34, x - shaftW * 1.15, topY + 10);
  ctx.lineTo(x + shaftW * 1.15, topY + 10);
  ctx.quadraticCurveTo(x + shaftW * 0.72, topY + 34, x + shaftW * 0.5 + 4, topY + 76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Capital petal striations
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? PAL.turquoise : PAL.lapis;
    ctx.beginPath();
    ctx.moveTo(x + i * 7, topY + 74);
    ctx.quadraticCurveTo(x + i * 11, topY + 42, x + i * 16 - 5, topY + 12);
    ctx.lineTo(x + i * 16 + 5, topY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Abacus block
  ctx.fillStyle = PAL.terracotta;
  ctx.fillRect(x - 38, topY - 4, 76, 16);
  ctx.strokeRect(x - 38, topY - 4, 76, 16);

  // Column plinth base
  ctx.fillStyle = PAL.stoneDark;
  ctx.fillRect(x - 40, botY - 22, 80, 22);
  ctx.strokeRect(x - 40, botY - 22, 80, 22);

  ctx.restore();
}

// Aten golden sun disk with straight blessing rays terminating in tiny open hands
function drawAtenSun(ctx, cx, cy, r, kit) {
  ctx.save();
  ctx.translate(cx, cy);

  // Radiating geometric sun rays fanning downward toward ground
  const rays = 11;
  for (let i = 0; i < rays; i++) {
    const a = kit.lerp(Math.PI * 0.16, Math.PI * 0.84, i / (rays - 1));
    const len = 340 + Math.abs(i - 5) * 14;
    const x1 = Math.cos(a) * (r + 4);
    const y1 = Math.sin(a) * (r + 4);
    const x2 = Math.cos(a) * len;
    const y2 = Math.sin(a) * len;

    ctx.strokeStyle = kit.rgba(PAL.gold, 0.34);
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = kit.rgba(PAL.terracotta, 0.25);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Tiny stylized blessing hand at tip of each ray
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(a - Math.PI * 0.5);
    ctx.fillStyle = kit.rgba(PAL.terracotta, 0.36);
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = kit.rgba(PAL.ink, 0.28);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-6, 9);
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 10);
    ctx.moveTo(4, 2);
    ctx.lineTo(6, 9);
    ctx.stroke();
    ctx.restore();
  }

  // Solar disk body
  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PAL.terracotta;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Miniature sacred cobra (uraeus) silhouette at base of disk
  ctx.fillStyle = PAL.lapis;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.55);
  ctx.quadraticCurveTo(10, r + 14, 0, r + 24);
  ctx.quadraticCurveTo(-10, r + 14, 0, r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Authentic-looking flat Egyptian hieroglyph library (vectorized mini-icons)
function drawHieroglyph(ctx, kind, cx, cy, size, col) {
  const s = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = col;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (kind % 12) {
    case 0: // Ankh
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.45, s * 0.34, s * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, 0);
      ctx.lineTo(s * 0.55, 0);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, s * 0.92);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = col;
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = PAL.ink;
      ctx.stroke();
      break;
    case 1: // Eye of Horus (Wadjet)
      ctx.fillStyle = PAL.ivory;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, 0);
      ctx.quadraticCurveTo(0, -s * 0.58, s * 0.9, 0);
      ctx.quadraticCurveTo(0, s * 0.48, -s * 0.9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, -s * 0.45);
      ctx.quadraticCurveTo(0, -s * 0.9, s * 0.95, -s * 0.42);
      ctx.moveTo(s * 0.05, s * 0.28);
      ctx.lineTo(s * 0.12, s * 0.85);
      ctx.moveTo(-s * 0.35, s * 0.25);
      ctx.quadraticCurveTo(-s * 0.55, s * 0.65, -s * 0.25, s * 0.78);
      ctx.stroke();
      break;
    case 2: // Water waves (N)
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      for (const oy of [-s * 0.32, s * 0.22]) {
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) {
          const px = i * s * 0.28;
          const py = oy + (i % 2 === 0 ? -s * 0.14 : s * 0.14);
          if (i === -3) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      break;
    case 3: // Sacred ibis / bird silhouette
      ctx.beginPath();
      ctx.ellipse(-s * 0.1, s * 0.1, s * 0.42, s * 0.26, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.24, -s * 0.04);
      ctx.lineTo(s * 0.36, -s * 0.62);
      ctx.lineTo(s * 0.88, -s * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.32);
      ctx.lineTo(-s * 0.26, s * 0.84);
      ctx.moveTo(s * 0.08, s * 0.32);
      ctx.lineTo(s * 0.16, s * 0.84);
      ctx.stroke();
      break;
    case 4: // Sun disk (Ra)
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 5: // Reed leaf
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, s * 0.9);
      ctx.lineTo(-s * 0.16, -s * 0.3);
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.95, s * 0.28, -s * 0.8);
      ctx.quadraticCurveTo(s * 0.32, -s * 0.2, s * 0.12, -s * 0.1);
      ctx.lineTo(s * 0.12, s * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 6: // Djed pillar
      ctx.fillRect(-s * 0.24, -s * 0.72, s * 0.48, s * 1.56);
      ctx.strokeRect(-s * 0.24, -s * 0.72, s * 0.48, s * 1.56);
      for (let i = 0; i < 4; i++) {
        const py = -s * 0.78 + i * s * 0.22;
        ctx.fillRect(-s * 0.56, py, s * 1.12, s * 0.13);
        ctx.strokeRect(-s * 0.56, py, s * 1.12, s * 0.13);
      }
      break;
    case 7: // Bread loaf semicircle + basket
      ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.62, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.terracotta;
      ctx.beginPath();
      ctx.arc(0, s * 0.36, s * 0.56, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 8: // Feather of Ma'at
      ctx.beginPath();
      ctx.moveTo(-s * 0.12, s * 0.92);
      ctx.quadraticCurveTo(-s * 0.26, -s * 0.2, s * 0.08, -s * 0.88);
      ctx.quadraticCurveTo(s * 0.42, -s * 0.72, s * 0.18, s * 0.15);
      ctx.lineTo(s * 0.06, s * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 9: // Scarab / sacred oval
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.48, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.68);
      ctx.lineTo(0, s * 0.68);
      ctx.moveTo(-s * 0.82, -s * 0.22);
      ctx.lineTo(s * 0.82, -s * 0.22);
      ctx.moveTo(-s * 0.82, s * 0.22);
      ctx.lineTo(s * 0.82, s * 0.22);
      ctx.stroke();
      break;
    case 10: // Horizon / mountain hillock
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.5);
      ctx.quadraticCurveTo(-s * 0.45, -s * 0.4, 0, s * 0.28);
      ctx.quadraticCurveTo(s * 0.45, -s * 0.4, s * 0.9, s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.gold;
      ctx.beginPath();
      ctx.arc(0, -s * 0.2, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    default: // Mini bicycle-wheel determinative joke glyph!
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.66, 0, Math.PI * 2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -s * 0.62, Math.sin(a) * -s * 0.62);
        ctx.lineTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
        ctx.stroke();
      }
      ctx.fillStyle = PAL.ink;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  ctx.restore();
}

// Vertical column of hieroglyphs framed cleanly by painted tomb register lines
function drawGlyphColumn(ctx, x, yTop, rows, colW, seed) {
  const cellH = 38;
  const palette = [PAL.lapis, PAL.terracotta, PAL.turquoise, PAL.gold, PAL.ink];
  ctx.save();
  // Thin register divider rules
  ctx.strokeStyle = PAL.terracotta;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - colW * 0.5, yTop);
  ctx.lineTo(x - colW * 0.5, yTop + rows * cellH);
  ctx.moveTo(x + colW * 0.5, yTop);
  ctx.lineTo(x + colW * 0.5, yTop + rows * cellH);
  ctx.stroke();

  for (let i = 0; i < rows; i++) {
    const kind = (seed * 7 + i * 5) % 12;
    const color = palette[(seed + i) % palette.length];
    drawHieroglyph(ctx, kind, x, yTop + i * cellH + cellH * 0.5, colW * 0.86, color);
  }
  ctx.restore();
}

// Prominent Royal Cartouche (王名圈) seriously inscribing "鹈鹕测试"!
function drawRoyalCartouche(ctx, cx, topY, w, h, mainTitleChars, kit, isHero) {
  const r = w * 0.5;
  ctx.save();

  // Optional winged sun emblem capping the hero royal cartouche
  if (isHero) {
    ctx.save();
    ctx.translate(cx, topY - 26);
    for (const side of [-1, 1]) {
      ctx.fillStyle = PAL.lapis;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(side * 12, -4);
      ctx.quadraticCurveTo(side * 66, -24, side * 116, -6);
      ctx.quadraticCurveTo(side * 86, 12, side * 14, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.turquoise;
      ctx.beginPath();
      ctx.moveTo(side * 18, -2);
      ctx.quadraticCurveTo(side * 58, -14, side * 92, -3);
      ctx.lineTo(side * 18, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PAL.terracotta;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Outer carved gold rope ring
  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  kit.safeRoundRect(ctx, cx - r - 9, topY - 9, w + 18, h + 18, r + 9);
  ctx.fill();
  ctx.stroke();

  // Red-lapis braided inner bezel
  ctx.fillStyle = PAL.terracotta;
  kit.safeRoundRect(ctx, cx - r - 2, topY - 2, w + 4, h + 4, r + 2);
  ctx.fill();
  ctx.stroke();

  // Clean pale limestone cartouche interior
  ctx.fillStyle = PAL.plasterLight;
  kit.safeRoundRect(ctx, cx - r + 5, topY + 5, w - 10, h - 10, r - 5);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Tied shen-knot base bar!
  const barY = topY + h + 10;
  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6;
  kit.safeRoundRect(ctx, cx - r - 20, barY - 4, w + 40, 13, 6);
  ctx.fill();
  ctx.stroke();

  // Official tiny painted bicycle-wheel cartouche determinative at bottom
  drawHieroglyph(ctx, 11, cx, topY + h - 32, 34, PAL.lapis);

  // Deadpan seriously inscribed "鹈 鹕 测 试" down the royal cartouche!
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const charCount = mainTitleChars.length;
  const usableTop = topY + 42;
  const usableBot = topY + h - 62;
  const step = charCount > 1 ? (usableBot - usableTop) / (charCount - 1) : 0;
  ctx.font = `700 ${Math.round(w * 0.56)}px "Microsoft YaHei", "SimSun", serif`;
  for (let i = 0; i < charCount; i++) {
    const cy = usableTop + i * step;
    // Alternating lapis & terracotta subtle carved relief shadow
    ctx.fillStyle = kit.rgba(PAL.gold, 0.35);
    ctx.fillText(mainTitleChars[i], cx + 1.5, cy + 2);
    ctx.fillStyle = i % 2 === 0 ? PAL.lapisDark : PAL.ink;
    ctx.fillText(mainTitleChars[i], cx, cy);
    // Tiny horizontal dividing dot line
    if (i < charCount - 1) {
      ctx.fillStyle = PAL.terracotta;
      ctx.beginPath();
      ctx.arc(cx, cy + step * 0.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Strict Egyptian side-profile temple attendant holding offerings (or royal cubit measuring rod!)
function drawAttendant(ctx, x, groundY, facing, role, freezeAmt) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(facing, 1);

  const skin = PAL.terracotta;
  const outline = PAL.ink;

  // Profile feet planted flat on register line
  ctx.fillStyle = skin;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  for (const fx of [-22, 10]) {
    ctx.beginPath();
    ctx.moveTo(fx, -4);
    ctx.lineTo(fx + 2, -56);
    ctx.lineTo(fx + 14, -56);
    ctx.lineTo(fx + 12, -12);
    ctx.lineTo(fx + 28, -4);
    ctx.lineTo(fx + 28, 0);
    ctx.lineTo(fx, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // White pleated linen kilt (shendyt) with gold belt
  ctx.fillStyle = PAL.ivory;
  ctx.beginPath();
  ctx.moveTo(-22, -108);
  ctx.lineTo(22, -108);
  ctx.lineTo(28, -50);
  ctx.lineTo(-28, -50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(29,23,18,0.28)';
  ctx.lineWidth = 1.2;
  for (let px = -18; px <= 18; px += 9) {
    ctx.beginPath();
    ctx.moveTo(px, -104);
    ctx.lineTo(px * 1.2, -52);
    ctx.stroke();
  }
  // Belt
  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-23, -112, 46, 10);
  ctx.strokeRect(-23, -112, 46, 10);

  // Frontal broad Egyptian shoulders & tapered waist
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-20, -110);
  ctx.lineTo(-34, -162);
  ctx.lineTo(34, -162);
  ctx.lineTo(20, -110);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Beaded usekh collar
  ctx.fillStyle = PAL.turquoise;
  ctx.beginPath();
  ctx.arc(0, -160, 26, 0, Math.PI);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -160, 19, 0.12, Math.PI - 0.12);
  ctx.stroke();
  ctx.strokeStyle = PAL.lapis;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, -160, 12, 0.18, Math.PI - 0.18);
  ctx.stroke();

  // Arms holding offering tray / royal measuring rod / lotus
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.0;
  const raise = freezeAmt * 14;
  ctx.fillStyle = skin;
  // Front arm offering upward
  ctx.beginPath();
  ctx.moveTo(24, -158);
  ctx.lineTo(54, -138 - raise);
  ctx.lineTo(74, -154 - raise);
  ctx.lineTo(78, -145 - raise);
  ctx.lineTo(54, -126 - raise);
  ctx.lineTo(20, -146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back arm
  ctx.beginPath();
  ctx.moveTo(-26, -158);
  ctx.lineTo(-38, -116);
  ctx.lineTo(-28, -114);
  ctx.lineTo(-18, -146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (role === 'lotus') {
    // Offering tray of lotus flowers
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(58, -162 - raise, 38, 7);
    ctx.strokeRect(58, -162 - raise, 38, 7);
    // Blue lotus bloom
    ctx.fillStyle = PAL.lapis;
    ctx.beginPath();
    ctx.moveTo(77, -162 - raise);
    ctx.lineTo(66, -184 - raise);
    ctx.lineTo(77, -176 - raise);
    ctx.lineTo(88, -184 - raise);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Scribe holding a royal cubit rod measuring the cyclist!
    ctx.fillStyle = PAL.goldLight;
    ctx.fillRect(62, -160 - raise, 62, 7);
    ctx.strokeRect(62, -160 - raise, 62, 7);
    for (let t = 0; t < 6; t++) {
      ctx.beginPath();
      ctx.moveTo(68 + t * 9, -160 - raise);
      ctx.lineTo(68 + t * 9, -154 - raise);
      ctx.stroke();
    }
  }

  // Profile head + striated black wig + frontal Eye of Horus!
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-8, -162);
  ctx.lineTo(-10, -196);
  ctx.lineTo(14, -196);
  ctx.lineTo(22, -180);
  ctx.lineTo(15, -176);
  ctx.lineTo(14, -162);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Black striated Egyptian wig
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.moveTo(-18, -162);
  ctx.lineTo(-18, -194);
  ctx.quadraticCurveTo(-2, -206, 16, -196);
  ctx.lineTo(12, -191);
  ctx.lineTo(-4, -186);
  ctx.lineTo(-6, -162);
  ctx.closePath();
  ctx.fill();
  // Gold headband fillet
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(-16, -194, 31, 5);
  // Crisp frontal eye on side profile!
  ctx.fillStyle = PAL.ivory;
  ctx.beginPath();
  ctx.ellipse(7, -184, 5.5, 3.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(8, -184, 2.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Flat geometric Egyptian lotus-rosette bicycle wheel
function drawEgyptianWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Outer black ink + lapis tire band
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.lapis;
  ctx.beginPath();
  ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
  ctx.fill();

  // Gold-ochre & turquoise inner concentric bands
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.fillStyle = PAL.plasterLight;
  ctx.beginPath();
  ctx.arc(0, 0, r - 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rotating 8-ray chariot spokes (alternating terracotta & turquoise)
  ctx.save();
  ctx.rotate(angle);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i === 0 ? PAL.terracotta : (i % 2 === 0 ? PAL.gold : PAL.turquoise);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, -3.5);
    ctx.lineTo(r - 14.5, -2.0);
    ctx.lineTo(r - 14.5, 2.0);
    ctx.lineTo(8, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Golden uraeus dot marker on spoke 0 for unmistakable rotation!
  ctx.fillStyle = PAL.lapis;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(r - 20, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Central solar hub disk
  ctx.fillStyle = PAL.terracotta;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PAL.goldLight;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEgyptianPedal(ctx, bb, pedal, isFar, s) {
  ctx.save();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 7.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bb.x, bb.y);
  ctx.lineTo(pedal.x, pedal.y);
  ctx.stroke();
  ctx.strokeStyle = isFar ? PAL.stoneDark : PAL.gold;
  ctx.lineWidth = 3.8 * s;
  ctx.stroke();

  ctx.fillStyle = isFar ? PAL.lapisDark : PAL.terracotta;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8 * s;
  ctx.fillRect(pedal.x - 11 * s, pedal.y - 3 * s, 22 * s, 6.5 * s);
  ctx.strokeRect(pedal.x - 11 * s, pedal.y - 3 * s, 22 * s, 6.5 * s);
  ctx.restore();
}

function drawEgyptianBirdLeg(ctx, leg, isFar, s) {
  const fill = isFar ? '#b57c1c' : PAL.gold;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Geometric thigh tuck
  ctx.fillStyle = isFar ? PAL.stone : PAL.ivory;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x - 10 * s, leg.hip.y - 2 * s);
  ctx.lineTo(leg.hip.x - 2 * s, leg.hip.y + 18 * s);
  ctx.lineTo(leg.hip.x + 12 * s, leg.hip.y + 10 * s);
  ctx.lineTo(leg.hip.x + 8 * s, leg.hip.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hip -> backward intertarsal ankle
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 9.8 * s;
  ctx.beginPath();
  ctx.moveTo(leg.hip.x, leg.hip.y + 6 * s);
  ctx.lineTo(leg.ankle.x, leg.ankle.y);
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 5.8 * s;
  ctx.stroke();

  // Ankle -> foot locked to pedal
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 8.2 * s;
  ctx.beginPath();
  ctx.moveTo(leg.ankle.x, leg.ankle.y);
  ctx.lineTo(leg.foot.x, leg.foot.y - 1 * s);
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = 4.6 * s;
  ctx.stroke();

  // Banded turquoise ankle cuff
  ctx.fillStyle = PAL.turquoise;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(leg.ankle.x, leg.ankle.y, 4.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sharp flat Egyptian webbed foot
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(leg.foot.x - 10 * s, leg.foot.y + 1 * s);
  ctx.lineTo(leg.foot.x + 13 * s, leg.foot.y + 1 * s);
  ctx.lineTo(leg.foot.x + 3 * s, leg.foot.y - 7 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawEgyptianPelicanBike(ctx, pose) {
  const s = pose.bodyScale ?? 1;
  const b = pose.bike;
  const p = pose.pelican;

  ctx.save();

  // Crisp flat frieze shadow stripe on baseline
  ctx.fillStyle = 'rgba(29,23,18,0.18)';
  ctx.fillRect(b.rearContact.x - 18 * s, Math.max(pose.rearGroundY, pose.frontGroundY) - 1, 184 * s, 4 * s);

  // Far pedal & leg
  drawEgyptianPedal(ctx, b.bb, b.pedalLeft, true, s);
  drawEgyptianBirdLeg(ctx, p.legLeft, true, s);

  // Far wing reaching handlebar
  ctx.fillStyle = PAL.turquoise;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.lineTo(p.wingLeft.shoulder.x - 6 * s, p.wingLeft.shoulder.y + 14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wheels
  drawEgyptianWheel(ctx, b.rearHub, pose.wheelR, pose.wheelAngle);
  drawEgyptianWheel(ctx, b.frontHub, pose.wheelR, pose.wheelAngle);

  // Flat chain bars & solar chainring
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3.0 * s;
  ctx.beginPath();
  ctx.moveTo(b.rearHub.x, b.rearHub.y - 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y - 13 * s);
  ctx.moveTo(b.rearHub.x, b.rearHub.y + 7 * s);
  ctx.lineTo(b.bb.x, b.bb.y + 13 * s);
  ctx.stroke();

  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 13.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.lapis;
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Geometric polychrome chariot-bicycle frame bars
  const drawBar = (a, c, w, col) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = (w + 3.4) * s;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = w * s;
    ctx.stroke();
  };
  drawBar(b.rearHub, b.bb, 4.8, PAL.gold);
  drawBar(b.rearHub, b.seatCluster, 4.4, PAL.turquoise);
  drawBar(b.bb, b.seatCluster, 5.4, PAL.lapis);
  drawBar(b.seatCluster, b.headTop, 5.0, PAL.terracotta);
  drawBar(b.bb, b.headBottom, 5.6, PAL.gold);
  drawBar(b.headTop, b.headBottom, 6.2, PAL.lapis);
  drawBar(b.headBottom, b.frontHub, 5.0, PAL.turquoise);

  // Decorative collar rings at joints
  for (const pt of [b.seatCluster, b.headTop, b.headBottom]) {
    ctx.fillStyle = PAL.goldLight;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Stem, handlebar, lotus bell & flat ceremonial saddle
  drawBar(b.seatCluster, b.seatPostTop, 4.2, PAL.gold);
  drawBar(b.headTop, b.stemTop, 4.4, PAL.gold);
  drawBar(b.stemTop, b.handlebarGrip, 4.6, PAL.lapis);
  drawBar(b.handlebarGrip, b.handlebarTip, 5.4, PAL.terracotta);

  // Tiny lotus bell on stem
  ctx.fillStyle = PAL.goldLight;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(b.bell.x, b.bell.y - 3 * s, 5.2 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flat leather/lapis saddle
  ctx.fillStyle = PAL.terracotta;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x, b.saddleRear.y);
  ctx.lineTo(b.saddleFront.x, b.saddleFront.y);
  ctx.lineTo(b.saddleMid.x + 2 * s, b.saddleMid.y + 8 * s);
  ctx.lineTo(b.saddleRear.x + 5 * s, b.saddleRear.y + 6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Geometric layered tail feathers (lapis, turquoise, gold, terracotta)
  const tailCols = [PAL.lapis, PAL.turquoise, PAL.gold, PAL.terracotta];
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.fillStyle = tailCols[i % tailCols.length];
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.0 * s;
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.lineTo(tip.x, tip.y);
    ctx.lineTo(tip.x + 6 * s, tip.y + 8 * s);
    ctx.lineTo(p.tailBase.x + 10 * s, p.tailBase.y + (i - 1.5) * 5.2 * s + 7 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Pelican body & graceful S-neck (flat ivory with crisp ink outline & sacred jeweled collar!)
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
  ctx.fillStyle = PAL.ivory;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Flat lapis/gold/turquoise sacred Egyptian usekh collar across chest!
  const cx = p.neckBase.x;
  const cy = p.neckBase.y + 6 * s;
  ctx.fillStyle = PAL.lapis;
  ctx.beginPath();
  ctx.arc(cx, cy, 24 * s, 0, Math.PI * 1.1);
  ctx.fill();
  ctx.fillStyle = PAL.turquoise;
  ctx.beginPath();
  ctx.arc(cx, cy, 17 * s, 0, Math.PI * 1.1);
  ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(cx, cy, 10 * s, 0, Math.PI * 1.1);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6 * s;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // Golden pharaonic crown fillet / uraeus crest plume
  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.crown.x - 8 * s, p.crown.y + 5 * s);
  ctx.lineTo(p.crestTips[0].x - 6 * s, p.crestTips[0].y - 6 * s);
  ctx.lineTo(p.crown.x + 12 * s, p.crown.y - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flat banded gular pouch + hooked gold upper bill
  ctx.fillStyle = PAL.terracotta;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.moveTo(p.pouchBack.x, p.pouchBack.y);
  ctx.bezierCurveTo(p.pouchBack.x + 8 * s, p.pouchMid.y + 4 * s, p.pouchMid.x + 16 * s, p.pouchMid.y + 2 * s, p.pouchFront.x, p.pouchFront.y);
  ctx.lineTo(p.beakTip.x - 2 * s, p.beakTip.y);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Incised gold pouch stripe bands
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x + 14 * s, p.beakBaseBottom.y + 3 * s);
  ctx.lineTo(p.pouchMid.x - 2 * s, p.pouchMid.y - 4 * s);
  ctx.moveTo(p.beakBaseBottom.x + 30 * s, p.beakBaseBottom.y + 3 * s);
  ctx.lineTo(p.pouchMid.x + 14 * s, p.pouchMid.y - 6 * s);
  ctx.stroke();

  ctx.fillStyle = PAL.gold;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y, p.beakTip.x, p.beakTip.y);
  ctx.quadraticCurveTo(p.beakNail.x, p.beakNail.y, p.beakTip.x - 6 * s, p.beakTip.y + 3 * s);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Strict Egyptian frontalism: bold kohl-rimmed Eye of Horus painted flat on side profile!
  ctx.save();
  ctx.translate(p.eye.x, p.eye.y);
  ctx.fillStyle = PAL.ivory;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(-8.5 * s, 0);
  ctx.quadraticCurveTo(0, -6.5 * s, 8.5 * s, 0);
  ctx.quadraticCurveTo(0, 5.5 * s, -8.5 * s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(0.5 * s, 0, 2.7 * s, 0, Math.PI * 2);
  ctx.fill();
  // Kohl tail & Wadjet spiral mark below eye
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(-8 * s, 0);
  ctx.lineTo(-15 * s, -1.5 * s);
  ctx.moveTo(-2 * s, 4.5 * s);
  ctx.lineTo(-4 * s, 11 * s);
  ctx.stroke();
  ctx.restore();

  // Layered geometric Egyptian wing feathers (lapis / turquoise / gold / terracotta!)
  ctx.save();
  const w = p.wingRight;
  ctx.beginPath();
  ctx.moveTo(w.shoulder.x - 18 * s, w.shoulder.y + 10 * s);
  ctx.quadraticCurveTo(w.shoulder.x + 2 * s, w.shoulder.y - 8 * s, w.elbow.x + 12 * s, w.elbow.y - 10 * s);
  ctx.quadraticCurveTo(w.wrist.x + 6 * s, w.wrist.y - 4 * s, w.hand.x + 3 * s, w.hand.y + 1 * s);
  ctx.quadraticCurveTo(w.elbow.x - 8 * s, w.elbow.y + 14 * s, w.shoulder.x - 28 * s, w.shoulder.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = PAL.ivory;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Sharp layered horizontal bands of geometric Egyptian plumage
  const bandCols = [PAL.gold, PAL.turquoise, PAL.lapis, PAL.terracotta];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = bandCols[i];
    ctx.fillRect(w.shoulder.x - 36 * s, w.shoulder.y - 12 * s + i * 10 * s, 86 * s, 10 * s);
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(w.shoulder.x - 36 * s, w.shoulder.y - 2 * s + i * 10 * s);
    ctx.lineTo(w.shoulder.x + 50 * s, w.shoulder.y - 2 * s + i * 10 * s);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();
  ctx.restore();

  // Near avian reverse-joint leg & pedal
  drawEgyptianBirdLeg(ctx, p.legRight, false, s);
  drawEgyptianPedal(ctx, b.bb, b.pedalRight, false, s);

  ctx.restore();
}

// Carved limestone stele plaque title card
function drawSteleTitle(ctx, env, kit) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);

  const x = env.minX + 44;
  const y = 104;
  const w = 316;
  const h = 112;

  // Soft incised stone shadow
  ctx.fillStyle = 'rgba(29,23,18,0.28)';
  kit.safeRoundRect(ctx, x + 5, y + 6, w, h, 8);
  ctx.fill();

  // Limestone stele body
  ctx.fillStyle = PAL.plasterLight;
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.8;
  kit.safeRoundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Polychrome top cornice strip inside plaque
  drawPolychromeBand(ctx, x + 8, y + 8, w - 16, 12);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PAL.terracotta;
  ctx.font = '700 15px Georgia, "Microsoft YaHei", serif';
  ctx.fillText(`02 · ${ERA}`, x + 20, y + 28);

  ctx.fillStyle = PAL.lapisDark;
  ctx.font = '700 31px "Microsoft YaHei", "SimSun", serif';
  ctx.fillText(ZH, x + 20, y + 48);

  ctx.fillStyle = PAL.ink;
  ctx.font = '600 15px Georgia, "Segoe UI", serif';
  ctx.fillText(EN, x + 21, y + 85);

  ctx.restore();
}

export const scene = {
  id: ID,
  index: INDEX,
  zh: ZH,
  en: EN,
  era: ERA,

  // Bar 1 gag (local ~2.0..3.6s): solemnly freeze in classic Egyptian side-profile frieze pose!
  getPoseOpts(t, local, env) {
    const freeze = getFreezeEnvelope(local);
    if (freeze <= 0.001) return {};

    const t0 = t - local;
    const omega = (env.scrollSpeed || 296.2963) / 56;
    // Freeze wheel near local=2.12 and catch smoothly back forward on bar 2 (~3.48..3.88)
    const targetWheel = (t0 + 2.12) * omega;
    const baseWheel = t * omega;
    const targetCrank = (Math.floor(t0 + 2.08) + 0.08) * Math.PI * 2;
    const baseCrank = t * Math.PI * 2;

    return {
      pauseFactor: freeze * 0.96,
      headTurn: 0,
      wheelAngleOverride: baseWheel + (targetWheel - baseWheel) * freeze,
      crankAngleOverride: baseCrank + (targetCrank - baseCrank) * freeze,
      pouchJiggleMul: 1 - freeze,
      tailSwayMul: 1 - freeze,
    };
  },

  render(ctx, env) {
    const { kit, pose, local, groundY } = env;
    const freeze = getFreezeEnvelope(local);

    // Guaranteed full-bleed aged plaster base
    ctx.fillStyle = PAL.plaster;
    ctx.fillRect(-1800, -40, 4600, 1080);

    // 1. FAR PARALLAX (0.42x) — aged papyrus wall, faint red canon construction grid, columns, Aten rays
    kit.drawParallaxLayer(ctx, env, 0.42, (pCtx, b) => {
      const papTex = kit.createPapyrusTexture(512, 512, {
        seed: 202,
        baseColor: PAL.plaster,
      });
      kit.tileTexture(pCtx, papTex, b.minX, -20, b.width, 1040, 1.0, 0, 0);

      // Subtle warm tomb-torch vignette gradient
      const wash = pCtx.createLinearGradient(0, 80, 0, groundY);
      wash.addColorStop(0, kit.rgba(PAL.plasterShade, 0.25));
      wash.addColorStop(0.5, kit.rgba(PAL.plasterLight, 0.14));
      wash.addColorStop(1, kit.rgba(PAL.plasterShade, 0.3));
      pCtx.fillStyle = wash;
      pCtx.fillRect(b.minX, 0, b.width, groundY);

      // Faint un-erased red-ochre Egyptian artist canon construction grid lines!
      const gridSize = 48;
      pCtx.strokeStyle = kit.rgba(PAL.redGrid, 0.16);
      pCtx.lineWidth = 1.0;
      pCtx.beginPath();
      const gx0 = Math.floor(b.minX / gridSize) * gridSize;
      for (let gx = gx0; gx <= b.maxX; gx += gridSize) {
        pCtx.moveTo(gx, 90);
        pCtx.lineTo(gx, groundY);
      }
      for (let gy = 96; gy <= groundY; gy += gridSize) {
        pCtx.moveTo(b.minX, gy);
        pCtx.lineTo(b.maxX, gy);
      }
      pCtx.stroke();

      // Painted upper architrave beam behind columns
      pCtx.fillStyle = PAL.gold;
      pCtx.fillRect(b.minX, 88, b.width, 28);
      pCtx.strokeStyle = PAL.ink;
      pCtx.lineWidth = 2.0;
      pCtx.strokeRect(b.minX, 88, b.width, 28);

      // Grand hypostyle colonnade across full bleed width
      for (let cx = -960; cx <= 1980; cx += 420) {
        drawHypostyleColumn(pCtx, cx, 120, groundY);
      }

      // Golden Aten Sun Disk with radiating blessing hands!
      drawAtenSun(pCtx, 500, 212, 48, kit);
      drawAtenSun(pCtx, -540, 232, 38, kit);
      drawAtenSun(pCtx, 1520, 224, 42, kit);
    }, { bleed: 440 });

    // 2. MIDGROUND (1.0x world-locked) — hieroglyph columns, royal cartouche ("鹈鹕测试"), temple attendants
    const colXs = [-1080, -960, -820, -440, -160, 80, 320, 780, 920, 1140, 1340, 1660, 1820, 2060];
    for (let i = 0; i < colXs.length; i++) {
      drawGlyphColumn(ctx, colXs[i], 132, i % 3 === 0 ? 7 : 6, 48, 30 + i * 7);
    }

    // Flanking secondary royal cartouches + centerpiece hero royal cartouche inscribing "鹈鹕测试"!
    drawRoyalCartouche(ctx, -300, 240, 82, 276, ['鹈', '鹕', '测', '试'], kit, false);
    drawRoyalCartouche(ctx, 640, 198, 98, 328, ['鹈', '鹕', '测', '试'], kit, true);
    drawRoyalCartouche(ctx, 1480, 238, 86, 284, ['鹈', '鹕', '测', '试'], kit, false);

    // Side-profile temple attendants holding offerings & royal cubit measuring rod
    drawAttendant(ctx, -620, groundY, 1, 'lotus', freeze);
    drawAttendant(ctx, 180, groundY, 1, 'scribe', freeze);
    drawAttendant(ctx, 845, groundY, -1, 'lotus', freeze);
    drawAttendant(ctx, 1040, groundY, -1, 'scribe', freeze);
    drawAttendant(ctx, 1740, groundY, -1, 'lotus', freeze);

    // 3. TOP & BOTTOM ARCHITECTURAL LOTUS / POLYCHROME FRIEZES (full bleed [-1700, 2600])
    kit.drawOrnamentBorder(ctx, -1700, 0, 4400, 62, {
      style: 'lotus',
      color: PAL.lapis,
      accent: PAL.terracotta,
      bgColor: PAL.plasterLight,
      step: 46,
      lineWidth: 2.4,
    });
    drawPolychromeBand(ctx, -1700, 62, 4400, 22);

    // 4. GROUND — flat straight ochre sandstone baseline register (GROUND_Y = 842) with carved seam joints
    ctx.save();
    ctx.fillStyle = PAL.stone;
    ctx.fillRect(-1700, groundY, 4400, 180);

    // Alternating sandstone block tones & chiselled seam joints scrolling at 1.0x world X!
    const blockW = 124;
    for (let bx = Math.floor(-1700 / blockW) * blockW; bx < 2600; bx += blockW) {
      const idx = Math.round(bx / blockW);
      ctx.fillStyle = idx % 2 === 0 ? PAL.stone : '#c5a268';
      ctx.fillRect(bx, groundY, blockW, 44);
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(bx, groundY);
      ctx.lineTo(bx, groundY + 44);
      ctx.stroke();
    }

    // Crisp baseline register ink rule at GROUND_Y
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-1700, groundY);
    ctx.lineTo(2600, groundY);
    ctx.stroke();

    // Polychrome lower dado band & stylized Nile chevron water band
    drawPolychromeBand(ctx, -1700, groundY + 44, 4400, 20);
    kit.drawOrnamentBorder(ctx, -1700, groundY + 64, 4400, 44, {
      style: 'geometric',
      color: PAL.lapis,
      accent: PAL.turquoise,
      bgColor: PAL.plasterShade,
      step: 42,
    });
    drawPolychromeBand(ctx, -1700, groundY + 108, 4400, 18);
    ctx.fillStyle = PAL.stoneDark;
    ctx.fillRect(-1700, groundY + 126, 4400, 60);
    ctx.restore();

    // 5. Bar 1 freeze canon-grid overlay around the pelican (like tomb artist paused him to copy!)
    if (freeze > 0.06) {
      ctx.save();
      const bx = pose.centerX - 134;
      const by = groundY - 294;
      const bw = 276;
      const bh = 294;
      ctx.globalAlpha = freeze * 0.78;
      ctx.strokeStyle = PAL.redGrid;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.setLineDash([]);
      // Red artist calibration crosshairs
      ctx.lineWidth = 1.1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(bx + (bw * i) / 4, by);
        ctx.lineTo(bx + (bw * i) / 4, by + bh);
        ctx.moveTo(bx, by + (bh * i) / 4);
        ctx.lineTo(bx + bw, by + (bh * i) / 4);
        ctx.stroke();
      }
      // Corner brass/gold registration brackets
      ctx.strokeStyle = PAL.lapis;
      ctx.lineWidth = 3.2;
      for (const [cx, cy, sx, sy] of [
        [bx, by, 1, 1],
        [bx + bw, by, -1, 1],
        [bx, by + bh, 1, -1],
        [bx + bw, by + bh, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * 18);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * 18, cy);
        ctx.stroke();
      }
      // Crisp tiny carved caption tag above registration box
      ctx.fillStyle = PAL.goldLight;
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      kit.safeRoundRect(ctx, pose.centerX - 58, by - 28, 116, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 13px "Microsoft YaHei", Georgia, serif';
      ctx.fillText('壁画标准像 · HOLD', pose.centerX, by - 17);
      ctx.restore();
    }

    // Brief golden speed-snap ticks right as bar 2 resumes pedaling!
    if (local >= 3.55 && local <= 4.18) {
      const snapA = 1 - Math.abs(local - 3.85) / 0.33;
      if (snapA > 0) {
        ctx.save();
        ctx.strokeStyle = kit.rgba(PAL.gold, snapA * 0.9);
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ly = groundY - 210 + i * 44;
          ctx.beginPath();
          ctx.moveTo(pose.centerX - 160 - i * 8, ly);
          ctx.lineTo(pose.centerX - 118 - i * 4, ly);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 6. HERO EGYPTIAN PELICAN & CHARIOT-BICYCLE
    drawEgyptianPelicanBike(ctx, pose);

    // 7. Carved limestone stele plaque title card
    drawSteleTitle(ctx, env, kit);
  },
};

export default scene;
