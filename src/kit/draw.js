// Shared geometric, color, clipping, parallax, border, and readable 1080p title-card utilities.
// Zero Math.random().

import { LOGIC_MIN_X, LOGIC_MAX_X, LOGIC_H, SCROLL_SPEED } from '../beat.js';
import { rngFrom, clamp, lerp } from './seeded.js';

export function hexToRgb(hex) {
  const clean = String(hex || '#000000').trim().replace('#', '');
  const full = clean.length === 3
    ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function rgbToHex(r, g, b) {
  const cr = clamp(Math.round(r), 0, 255).toString(16).padStart(2, '0');
  const cg = clamp(Math.round(g), 0, 255).toString(16).padStart(2, '0');
  const cb = clamp(Math.round(b), 0, 255).toString(16).padStart(2, '0');
  return `#${cr}${cg}${cb}`;
}

export function rgba(color, alpha = 1) {
  const a = clamp(alpha, 0, 1);
  if (typeof color === 'string' && color.startsWith('#')) {
    const { r, g, b } = hexToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  if (color && typeof color === 'object' && 'r' in color) {
    return `rgba(${clamp(Math.round(color.r), 0, 255)}, ${clamp(Math.round(color.g), 0, 255)}, ${clamp(Math.round(color.b), 0, 255)}, ${a})`;
  }
  return String(color);
}

export function mixColor(c1, c2, t) {
  const u = clamp(t, 0, 1);
  const a = typeof c1 === 'string' ? hexToRgb(c1) : c1;
  const b = typeof c2 === 'string' ? hexToRgb(c2) : c2;
  return rgbToHex(lerp(a.r, b.r, u), lerp(a.g, b.g, u), lerp(a.b, b.b, u));
}

export function safeRoundRect(ctx, x, y, w, h, radius = 8) {
  const r = Math.max(0, Math.min(radius, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function withClip(ctx, clipFn, drawFn) {
  ctx.save();
  ctx.beginPath();
  clipFn(ctx);
  ctx.clip();
  try {
    drawFn(ctx);
  } finally {
    ctx.restore();
  }
}

export function strokeAndFill(ctx, fillStyle, strokeStyle, lineWidth = 2) {
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle && lineWidth > 0) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Hand-drawn deterministic jittered segment.
 */
export function wobbleLine(ctx, x1, y1, x2, y2, opts = {}) {
  const segLen = opts.segLen ?? 12;
  const amp = opts.amp ?? 1.8;
  const seed = opts.seed ?? 42;
  const rng = rngFrom(seed);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(2, Math.round(dist / segLen));
  const nx = dist > 0.001 ? -dy / dist : 0;
  const ny = dist > 0.001 ? dx / dist : 0;

  if (!opts.append) ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const j = rng.range(-amp, amp);
    ctx.lineTo(x1 + dx * t + nx * j, y1 + dy * t + ny * j);
  }
  ctx.lineTo(x2, y2);
  if (opts.stroke !== false) ctx.stroke();
}

/**
 * Hand-drawn deterministic jittered open polyline.
 */
export function wobblePolyline(ctx, pts, opts = {}) {
  if (!pts || pts.length < 2) return;
  const amp = opts.amp ?? 1.6;
  const segLen = opts.segLen ?? 14;
  const seed = opts.seed ?? 43;
  const rng = rngFrom(seed);

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.round(dist / segLen));
    const nx = dist > 0.001 ? -dy / dist : 0;
    const ny = dist > 0.001 ? dx / dist : 0;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const j = rng.range(-amp, amp);
      ctx.lineTo(a.x + dx * t + nx * j, a.y + dy * t + ny * j);
    }
    ctx.lineTo(b.x, b.y);
  }
  if (opts.stroke !== false) ctx.stroke();
}

/**
 * Hand-drawn deterministic jittered closed polygon.
 */
export function wobbleClosedPoly(ctx, pts, opts = {}) {
  if (!pts || pts.length < 3) return;
  const closed = pts.concat([pts[0]]);
  wobblePolyline(ctx, closed, { ...opts, stroke: false });
  ctx.closePath();
  if (opts.fill) ctx.fill();
  if (opts.stroke !== false) ctx.stroke();
}

/**
 * Ornamental horizontal border strip supporting several historical motifs.
 * style: 'meander' | 'lotus' | 'scroll' | 'geometric' | 'doubleLine' | 'dots'
 */
export function drawOrnamentBorder(ctx, x, y, w, h, opts = {}) {
  const style = opts.style ?? 'meander';
  const color = opts.color ?? '#2b1e14';
  const accent = opts.accent ?? '#c44d2a';
  const bgColor = opts.bgColor ?? null;
  const step = Math.max(14, opts.step ?? h * 1.15);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);
  }

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = opts.lineWidth ?? Math.max(1.5, h * 0.08);

  if (style === 'meander') {
    // Classic Greek/Han rectilinear key-fret border
    ctx.beginPath();
    ctx.moveTo(x, y + ctx.lineWidth * 0.5);
    ctx.lineTo(x + w, y + ctx.lineWidth * 0.5);
    ctx.moveTo(x, y + h - ctx.lineWidth * 0.5);
    ctx.lineTo(x + w, y + h - ctx.lineWidth * 0.5);
    ctx.stroke();

    const m = h * 0.16;
    const ih = h - m * 2;
    const count = Math.ceil(w / step) + 1;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const px = x + i * step;
      ctx.moveTo(px, y + h - m);
      ctx.lineTo(px, y + m);
      ctx.lineTo(px + step * 0.78, y + m);
      ctx.lineTo(px + step * 0.78, y + m + ih * 0.72);
      ctx.lineTo(px + step * 0.34, y + m + ih * 0.72);
      ctx.lineTo(px + step * 0.34, y + m + ih * 0.36);
      ctx.lineTo(px + step * 0.55, y + m + ih * 0.36);
    }
    ctx.stroke();
  } else if (style === 'lotus') {
    // Egyptian stylized lotus & petal frieze
    const count = Math.ceil(w / step) + 1;
    for (let i = 0; i < count; i++) {
      const cx = x + i * step + step * 0.5;
      const fill = i % 2 === 0 ? accent : color;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(cx, y + h * 0.12);
      ctx.quadraticCurveTo(cx + step * 0.36, y + h * 0.45, cx + step * 0.22, y + h * 0.9);
      ctx.lineTo(cx - step * 0.22, y + h * 0.9);
      ctx.quadraticCurveTo(cx - step * 0.36, y + h * 0.45, cx, y + h * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (style === 'geometric') {
    // Repeated diamond / chevron band (Maya / Bauhaus / Mughal)
    const count = Math.ceil(w / step) + 1;
    for (let i = 0; i < count; i++) {
      const px = x + i * step;
      const cx = px + step * 0.5;
      const cy = y + h * 0.5;
      ctx.fillStyle = i % 2 === 0 ? color : accent;
      ctx.beginPath();
      ctx.moveTo(cx, y + h * 0.14);
      ctx.lineTo(px + step * 0.9, cy);
      ctx.lineTo(cx, y + h * 0.86);
      ctx.lineTo(px + step * 0.1, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (style === 'scroll') {
    // Flowing cloud-scroll wave
    const count = Math.ceil(w / step) + 1;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const px = x + i * step;
      const cy = y + h * 0.5;
      ctx.moveTo(px, cy);
      ctx.bezierCurveTo(px + step * 0.3, y + h * 0.1, px + step * 0.7, y + h * 0.9, px + step, cy);
    }
    ctx.stroke();
  } else if (style === 'dots') {
    const count = Math.ceil(w / step) + 1;
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(x + i * step + step * 0.5, y + h * 0.5, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // doubleLine
    ctx.fillRect(x, y + h * 0.18, w, Math.max(2, h * 0.16));
    ctx.fillRect(x, y + h * 0.66, w, Math.max(1.5, h * 0.12));
  }
  ctx.restore();
}

/**
 * Draw a far-background parallax layer while the stage already translates ctx by env.scrollDx.
 * factor in [0.35, 0.5] makes the far background move at factor * SCROLL_SPEED on screen,
 * aligned identically at local = 3.0 (scrollDx = 0).
 * Passes guaranteed wide bleed bounds `{ minX, maxX, width, offsetX }` to drawFn.
 */
export function drawParallaxLayer(ctx, env, factor, drawFn, opts = {}) {
  const dx = env?.scrollDx ?? 0;
  const f = clamp(factor ?? 0.4, 0, 1);
  const offsetX = -dx * (1 - f);
  const extraBleed = opts.bleed ?? 160;
  const maxAbsShift = Math.abs(SCROLL_SPEED * 3.5 * f);
  const minX = LOGIC_MIN_X - maxAbsShift - extraBleed;
  const maxX = LOGIC_MAX_X + maxAbsShift + extraBleed;

  ctx.save();
  ctx.translate(offsetX, 0);
  drawFn(ctx, {
    minX,
    maxX,
    width: maxX - minX,
    offsetX,
    factor: f,
    height: env?.logicH ?? LOGIC_H,
  });
  ctx.restore();
}

export function drawTextWithTracking(ctx, text, x, y, tracking = 0) {
  const chars = Array.from(String(text || ''));
  if (!tracking || chars.length <= 1) {
    ctx.fillText(text, x, y);
    return;
  }
  let total = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    total += w;
    return w;
  });
  total += tracking * (chars.length - 1);

  let cx = x;
  if (ctx.textAlign === 'center') cx = x - total * 0.5;
  else if (ctx.textAlign === 'right') cx = x - total;

  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, y);
    cx += widths[i] + tracking;
  }
  ctx.restore();
}

/**
 * Crisp 1080p readable Chinese + English + era title card positioned cleanly
 * inside safe margins (avoiding pelican center zone & bottom control bar).
 */
export function drawTitleCard(ctx, opts = {}) {
  const zh = opts.zh ?? '';
  const en = opts.en ?? '';
  const era = opts.era ?? '';
  const index = opts.index ?? null;
  const env = opts.env ?? null;
  const pinned = opts.pinned ?? Boolean(env);
  const position = opts.position ?? 'top-left';
  const style = opts.style ?? 'plaque';
  const opacity = clamp(opts.opacity ?? 1, 0, 1);

  if (opacity <= 0.001) return;

  const fontZh = opts.fontZh ?? '"Microsoft YaHei", "SimSun", "FangSong", "KaiTi", serif';
  const fontEn = opts.fontEn ?? '"Segoe UI", Georgia, "Times New Roman", serif';
  const bg = opts.bg ?? 'rgba(18, 16, 14, 0.78)';
  const border = opts.border ?? 'rgba(218, 186, 118, 0.72)';
  const accent = opts.accent ?? '#d6b26a';
  const titleColor = opts.titleColor ?? '#f8f2e4';
  const subColor = opts.subColor ?? 'rgba(244, 234, 210, 0.85)';
  const eraColor = opts.eraColor ?? accent;

  ctx.save();
  // Undo stage scrollDx so title card sits safely inside viewport while still clipped at splitX
  if (pinned && env && Number.isFinite(env.scrollDx)) {
    ctx.translate(-env.scrollDx, 0);
  }
  ctx.globalAlpha *= opacity;

  const padX = opts.padX ?? 20;
  const padY = opts.padY ?? 14;
  const zhSize = opts.zhSize ?? 30;
  const enSize = opts.enSize ?? 17;
  const eraSize = opts.eraSize ?? 15;

  const prefix = index != null ? `${String(index).padStart(2, '0')} · ` : '';
  const eraLine = `${prefix}${era}`.trim();

  ctx.font = `700 ${zhSize}px ${fontZh}`;
  const zhW = ctx.measureText(zh).width;
  ctx.font = `500 ${enSize}px ${fontEn}`;
  const enW = ctx.measureText(en).width;
  ctx.font = `600 ${eraSize}px ${fontEn}`;
  const eraW = ctx.measureText(eraLine).width;

  const contentW = Math.max(zhW, enW, eraW, 180);
  const cardW = Math.ceil(contentW + padX * 2 + (style === 'plaque' || style === 'ink' ? 8 : 0));
  const cardH = Math.ceil(padY * 2 + eraSize + 6 + zhSize + 6 + enSize);

  const marginX = opts.marginX ?? 44;
  const marginY = opts.marginY ?? 38;
  let x = opts.x;
  let y = opts.y;
  if (x == null) {
    if (position === 'top-right') x = LOGIC_MAX_X - marginX - cardW;
    else if (position === 'top-center') x = (LOGIC_MIN_X + LOGIC_MAX_X - cardW) * 0.5;
    else x = LOGIC_MIN_X + marginX;
  }
  if (y == null) {
    y = marginY;
  }

  if (style === 'minimal') {
    ctx.fillStyle = bg;
    safeRoundRect(ctx, x, y, cardW, cardH, 6);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(x, y + 6, 4, cardH - 12);
  } else if (style === 'neon') {
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14;
    ctx.fillStyle = bg;
    safeRoundRect(ctx, x, y, cardW, cardH, 4);
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  } else if (style === 'pixel') {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x + 4, y + 4, cardW, cardH);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, cardW - 3, cardH - 3);
  } else if (style === 'ink') {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 2, y + 2, cardW - 4, cardH - 4);
    ctx.strokeStyle = rgba(border, 0.48);
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 7, y + 7, cardW - 14, cardH - 14);
  } else {
    // Classic museum plaque / banner
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    safeRoundRect(ctx, x + 3, y + 4, cardW, cardH, 6);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = bg;
    safeRoundRect(ctx, x, y, cardW, cardH, 6);
    ctx.fill();

    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.fillRect(x + padX - 8, y + padY + 1, 3.5, cardH - padY * 2 - 2);
  }

  const textX = x + padX + (style === 'plaque' || style === 'ink' ? 4 : 0);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (eraLine) {
    ctx.font = `600 ${eraSize}px ${fontEn}`;
    ctx.fillStyle = eraColor;
    ctx.fillText(eraLine, textX, y + padY);
  }

  ctx.font = `700 ${zhSize}px ${fontZh}`;
  ctx.fillStyle = titleColor;
  ctx.fillText(zh, textX, y + padY + eraSize + 5);

  if (en) {
    ctx.font = `500 ${enSize}px ${fontEn}`;
    ctx.fillStyle = subColor;
    ctx.fillText(en, textX, y + padY + eraSize + 5 + zhSize + 5);
  }

  ctx.restore();
}
