// Shared deterministic Chinese ink & stone-rubbing toolkit for scenes 3, 4, 5, 6, 9.
// Zero Math.random(). Each era still keeps its distinct brush idiom.

import { rngFrom, clamp, lerp, valueNoise2D, hashInts } from './seeded.js';

function sampleSmoothPath(points, segsPerSpan = 8) {
  if (!points || points.length < 2) return [];
  if (points.length === 2) {
    const out = [];
    for (let i = 0; i <= segsPerSpan; i++) {
      const t = i / segsPerSpan;
      out.push({
        x: lerp(points[0].x, points[1].x, t),
        y: lerp(points[0].y, points[1].y, t),
        u: t,
      });
    }
    return out;
  }

  const out = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    const steps = i === n - 2 ? segsPerSpan : segsPerSpan;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * (
        (2 * p1.x) +
        (-p0.x + p2.x) * t +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
      );
      const y = 0.5 * (
        (2 * p1.y) +
        (-p0.y + p2.y) * t +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
      );
      out.push({ x, y, u: (i + t) / (n - 1) });
    }
  }
  const last = points[n - 1];
  out.push({ x: last.x, y: last.y, u: 1 });
  return out;
}

/**
 * Variable-width calligraphic ribbon stroke (提按顿挫).
 * Supports pressure profile, bristle edge irregularity, and subtle translucent ink core.
 */
export function taperedBrushStroke(ctx, points, opts = {}) {
  const samples = sampleSmoothPath(points, opts.segsPerSpan ?? 8);
  if (samples.length < 2) return;

  const baseW = opts.width ?? 7;
  const wStart = opts.widthStart ?? baseW * 0.35;
  const wMid = opts.widthMid ?? baseW;
  const wEnd = opts.widthEnd ?? baseW * 0.18;
  const color = opts.color ?? '#1c1917';
  const alpha = opts.alpha ?? 0.92;
  const seed = opts.seed ?? 51;
  const wobble = opts.wobble ?? 0.18;
  const pressureFn = opts.pressureFn ?? null;

  const left = [];
  const right = [];

  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const nx = -ty;
    const ny = tx;

    const u = p.u;
    let w;
    if (pressureFn) {
      w = pressureFn(u);
    } else if (u < 0.5) {
      const k = Math.sin((u / 0.5) * Math.PI * 0.5);
      w = lerp(wStart, wMid, k);
    } else {
      const k = Math.cos(((u - 0.5) / 0.5) * Math.PI * 0.5);
      w = lerp(wEnd, wMid, k);
    }

    const nL = (valueNoise2D(i * 0.45, 0.7, seed) - 0.5) * wobble * w;
    const nR = (valueNoise2D(i * 0.45, 3.1, seed + 19) - 0.5) * wobble * w;
    const hwL = Math.max(0.25, w * 0.5 + nL);
    const hwR = Math.max(0.25, w * 0.5 + nR);

    left.push({ x: p.x + nx * hwL, y: p.y + ny * hwL });
    right.push({ x: p.x - nx * hwR, y: p.y - ny * hwR });
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.fill();

  if (opts.dryEdge) {
    ctx.globalAlpha *= 0.28;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Dry-brush "flying white" (飞白) stroke composed of parallel tapered bristles
 * with deterministic ink-starved gaps revealing the paper underneath.
 */
export function flyingWhiteStroke(ctx, points, opts = {}) {
  const samples = sampleSmoothPath(points, opts.segsPerSpan ?? 10);
  if (samples.length < 2) return;

  const width = opts.width ?? 14;
  const bristles = Math.max(3, opts.bristles ?? 8);
  const color = opts.color ?? '#181614';
  const alpha = opts.alpha ?? 0.86;
  const dryness = clamp(opts.dryness ?? 0.48, 0.05, 0.92);
  const seed = opts.seed ?? 99;
  const rng = rngFrom(seed);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let b = 0; b < bristles; b++) {
    const lane = bristles === 1 ? 0 : (b / (bristles - 1) - 0.5);
    const laneJitter = rng.range(-0.08, 0.08);
    const bAlpha = alpha * rng.float(0.55, 1.0) * (1 - Math.abs(lane) * 0.28);
    const bWidth = (width / bristles) * rng.float(0.75, 1.35);

    ctx.globalAlpha = bAlpha;
    ctx.lineWidth = Math.max(0.55, bWidth);

    let drawing = false;
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i];
      const prev = samples[Math.max(0, i - 1)];
      const next = samples[Math.min(samples.length - 1, i + 1)];
      const len = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
      const nx = -(next.y - prev.y) / len;
      const ny = (next.x - prev.x) / len;

      const u = p.u;
      const taper = Math.sin(u * Math.PI * 0.92 + 0.14);
      const offset = (lane + laneJitter) * width * (0.72 + taper * 0.35);
      const px = p.x + nx * offset;
      const py = p.y + ny * offset;

      // Bristle drops out progressively toward the tail and in dry inner streaks
      const n = valueNoise2D(u * 9.5 + b * 0.7, b * 2.3, seed + 211);
      const dropThresh = dryness * (0.55 + u * 0.65) + Math.abs(lane) * 0.18;
      if (n > dropThresh * 0.78) {
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      } else if (drawing) {
        drawing = false;
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Layered ink-wash diffusion blob (晕染) with subtle darkened wet-edge bloom ring.
 */
export function inkWashBlob(ctx, cx, cy, rx, ry, opts = {}) {
  const color = opts.color ?? '#2a2d2e';
  const alpha = opts.alpha ?? 0.24;
  const layers = Math.max(2, opts.layers ?? 4);
  const seed = opts.seed ?? 501;
  const irregularity = opts.irregularity ?? 0.28;
  const segs = opts.segments ?? 28;
  const wetEdge = opts.wetEdge ?? true;

  ctx.save();
  for (let l = 0; l < layers; l++) {
    const frac = 1 - (l / layers) * 0.36;
    const layerSeed = hashInts(seed, l * 31 + 7);
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const n = valueNoise2D(Math.cos(a) * 1.8 + 4, Math.sin(a) * 1.8 + 4, layerSeed);
      const radScale = frac * (1 + (n - 0.5) * irregularity);
      const x = cx + Math.cos(a) * rx * radScale;
      const y = cy + Math.sin(a) * ry * radScale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.globalAlpha = (alpha / layers) * (l === layers - 1 ? 1.35 : 0.95);
    ctx.fill();

    if (wetEdge && l === 0) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, Math.min(rx, ry) * 0.04);
      ctx.globalAlpha = alpha * 0.32;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Traditional Chinese landscape texture stroke (皴法).
 * Supports:
 *  - 'yudian' (雨点皴): dense crisp vertical raindrop ink dabs (Northern Song Fan Kuan)
 *  - 'fupi'   (斧劈皴): angular slanted axe-cut side-brush wedges
 *  - 'pima'   (披麻皴): elongated gently curved hemp-fiber lines
 */
export function cunStroke(ctx, x, y, angle, length, opts = {}) {
  const type = opts.type ?? 'yudian';
  const color = opts.color ?? '#1f2321';
  const alpha = opts.alpha ?? 0.65;
  const width = opts.width ?? (type === 'fupi' ? 8 : type === 'yudian' ? 3.2 : 1.9);
  const seed = opts.seed ?? 601;
  const rng = rngFrom(seed);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (type === 'yudian') {
    const hw = width * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -hw * 0.3);
    ctx.quadraticCurveTo(length * 0.45, -hw * 1.15, length, -hw * 0.25);
    ctx.quadraticCurveTo(length * 0.55, hw * 1.1, 0, hw * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'fupi') {
    const skew = rng.float(0.6, 1.35) * width;
    ctx.beginPath();
    ctx.moveTo(0, -width * 0.3);
    ctx.lineTo(length * 0.25, -width * 0.55);
    ctx.lineTo(length, -width * 0.1 + skew * 0.12);
    ctx.lineTo(length * 0.78, width * 0.62);
    ctx.lineTo(length * 0.08, width * 0.2);
    ctx.closePath();
    ctx.fill();
  } else {
    // pima hemp-fiber stroke
    const curve = rng.range(-length * 0.14, length * 0.14);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.5, curve, length, curve * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Architectural ruled-brush line (界画) with crisp parallel double edge & ink press ends.
 */
export function jieHuaLine(ctx, x1, y1, x2, y2, opts = {}) {
  const width = opts.width ?? 1.8;
  const color = opts.color ?? '#2b241d';
  const doubleGap = opts.doubleGap ?? (opts.double ? 3.2 : 0);
  const alpha = opts.alpha ?? 0.9;
  const seed = opts.seed ?? 606;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const rng = rngFrom(seed);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = width;
  ctx.lineCap = 'butt';

  const drawSingle = (offset, alphaMul) => {
    const ox = nx * offset;
    const oy = ny * offset;
    ctx.save();
    ctx.globalAlpha *= alphaMul;
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1 + oy);
    const midX = (x1 + x2) * 0.5 + ox + nx * rng.range(-0.35, 0.35);
    const midY = (y1 + y2) * 0.5 + oy + ny * rng.range(-0.35, 0.35);
    ctx.quadraticCurveTo(midX, midY, x2 + ox, y2 + oy);
    ctx.stroke();
    ctx.restore();
  };

  if (doubleGap > 0) {
    drawSingle(-doubleGap * 0.5, 1.0);
    drawSingle(doubleGap * 0.5, 0.72);
  } else {
    drawSingle(0, 1.0);
  }

  // Subtle brush-press nib accents at start/end
  if (opts.pressEnds !== false) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x1, y1, width * 0.52, 0, Math.PI * 2);
    ctx.arc(x2, y2, width * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Han stone rubbing (汉画像石拓片) overlay: deterministic mottled ink pad density,
 * pale stone-flower pitting, and diagonal chisel marks.
 */
export function rubbingNoiseOverlay(ctx, x, y, w, h, opts = {}) {
  const seed = opts.seed ?? 303;
  const intensity = clamp(opts.intensity ?? 1.0, 0.1, 2.0);
  const rng = rngFrom(seed);
  const areaScale = (w * h) / (1000 * 600);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Cloudy ink mallet blotches
  const clouds = Math.max(8, Math.round(28 * areaScale));
  for (let i = 0; i < clouds; i++) {
    const cx = x + rng.float(0, w);
    const cy = y + rng.float(0, h);
    const r = rng.float(35, 150);
    const light = rng.chance(0.46);
    const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    const c = light ? '224,218,204' : '12,11,10';
    g.addColorStop(0, `rgba(${c}, ${(rng.float(0.03, 0.08) * intensity).toFixed(3)})`);
    g.addColorStop(1, `rgba(${c}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone pitting specks (石花)
  const pits = Math.max(60, Math.round(420 * areaScale));
  for (let i = 0; i < pits; i++) {
    const px = x + rng.float(0, w);
    const py = y + rng.float(0, h);
    const pr = rng.float(0.6, 2.5);
    ctx.fillStyle = `rgba(222, 214, 198, ${(rng.float(0.06, 0.24) * intensity).toFixed(3)})`;
    ctx.fillRect(px, py, pr, pr * rng.float(0.7, 1.4));
  }

  // Fine carved chisel grooves (凿痕)
  const chisels = Math.max(24, Math.round(140 * areaScale));
  ctx.strokeStyle = `rgba(218, 210, 194, ${(0.12 * intensity).toFixed(3)})`;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < chisels; i++) {
    const cx = x + rng.float(0, w);
    const cy = y + rng.float(0, h);
    const ang = opts.chiselAngle ?? (rng.float(-0.35, 0.35) + Math.PI * 0.25);
    const len = rng.float(4, 16);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Chinese vermilion seal stamp (印章).
 * style: 'baiwen' (白文 carved pale text on vermilion square) or
 *        'zhuwen' (朱文 vermilion text & frame on paper).
 */
export function drawStampSeal(ctx, x, y, size, text = '鹈鹕', opts = {}) {
  const style = opts.style ?? 'baiwen';
  const color = opts.color ?? '#b83224';
  const paperColor = opts.paperColor ?? '#f2e8d4';
  const seed = opts.seed ?? 909;
  const rng = rngFrom(seed);
  const chars = Array.from(String(text || '印'));

  ctx.save();
  ctx.translate(x, y);
  if (opts.rotation) ctx.rotate(opts.rotation);

  const half = size * 0.5;
  const r = Math.max(2, size * 0.08);

  const traceSealBox = () => {
    ctx.beginPath();
    ctx.moveTo(-half + r, -half);
    ctx.lineTo(half - r, -half);
    ctx.quadraticCurveTo(half, -half, half, -half + r);
    ctx.lineTo(half, half - r);
    ctx.quadraticCurveTo(half, half, half - r, half);
    ctx.lineTo(-half + r, half);
    ctx.quadraticCurveTo(-half, half, -half, half - r);
    ctx.lineTo(-half, -half + r);
    ctx.quadraticCurveTo(-half, -half, -half + r, -half);
    ctx.closePath();
  };

  if (style === 'baiwen') {
    traceSealBox();
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    traceSealBox();
    if (opts.fillBg) {
      ctx.fillStyle = paperColor;
      ctx.fill();
    }
    ctx.lineWidth = Math.max(1.8, size * 0.075);
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  // Layout 1..4 seal characters cleanly in traditional grid order (right-to-left columns)
  ctx.fillStyle = style === 'baiwen' ? paperColor : color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontFamily = opts.fontFamily ?? '"FangSong", "KaiTi", "SimSun", Georgia, serif';

  if (chars.length === 1) {
    ctx.font = `bold ${Math.round(size * 0.62)}px ${fontFamily}`;
    ctx.fillText(chars[0], 0, size * 0.03);
  } else if (chars.length === 2) {
    ctx.font = `bold ${Math.round(size * 0.4)}px ${fontFamily}`;
    ctx.fillText(chars[0], 0, -size * 0.21);
    ctx.fillText(chars[1], 0, size * 0.23);
  } else {
    ctx.font = `bold ${Math.round(size * 0.34)}px ${fontFamily}`;
    const spots = [
      [size * 0.21, -size * 0.2],
      [size * 0.21, size * 0.22],
      [-size * 0.21, -size * 0.2],
      [-size * 0.21, size * 0.22],
    ];
    for (let i = 0; i < Math.min(4, chars.length); i++) {
      ctx.fillText(chars[i], spots[i][0], spots[i][1]);
    }
  }

  // Subtle chipped stone wear specks for authentic carved seal texture
  const chips = Math.max(8, Math.round(size * 0.32));
  ctx.fillStyle = style === 'baiwen' ? paperColor : paperColor;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < chips; i++) {
    const cx = rng.range(-half + 1, half - 1);
    const cy = rng.range(-half + 1, half - 1);
    const edgeBias = Math.max(Math.abs(cx), Math.abs(cy)) > half * 0.72;
    if (edgeBias || rng.chance(0.28)) {
      ctx.fillRect(cx, cy, rng.float(0.8, 2.2), rng.float(0.8, 2.0));
    }
  }
  ctx.restore();
}
