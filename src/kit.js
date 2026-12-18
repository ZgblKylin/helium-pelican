(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;

  // Registry for all scenes
  const _registry = {};
  P.scenes = {
    register(id, def) {
      _registry[id] = def;
    },
    get(id) {
      return _registry[id];
    },
    all() {
      return _registry;
    }
  };

  // Deterministic PRNG (Mulberry32) — strictly pure, NO Math.random() anywhere!
  function hashInt(n) {
    let x = n | 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = x ^ (x >>> 16);
    return x >>> 0;
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let a = typeof seed === 'string' ? hashString(seed) : (seed >>> 0);
    if (a === 0) a = 0x6d2b79f5;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randAt(seed, idx) {
    return (hashInt(hashInt(seed | 0) ^ Math.imul((idx | 0) + 1, 0x9e3779b1)) >>> 0) / 4294967296;
  }

  function noise2D(x, y, seed) {
    const s = (seed | 0) || 17;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const h = (ix, iy) => randAt(s + Math.imul(ix, 374761393) + Math.imul(iy, 668265263), 3);
    const n00 = h(xi, yi);
    const n10 = h(xi + 1, yi);
    const n01 = h(xi, yi + 1);
    const n11 = h(xi + 1, yi + 1);
    const nx0 = n00 + (n10 - n00) * u;
    const nx1 = n01 + (n11 - n01) * u;
    return nx0 + (nx1 - nx0) * v;
  }

  function fbm2D(x, y, seed, octaves) {
    const oct = octaves || 4;
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < oct; i++) {
      sum += amp * noise2D(x * freq, y * freq, (seed | 0) + i * 101);
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return sum / (norm || 1);
  }

  // Offscreen deterministic texture cache
  const _texCache = new Map();
  function bakeCanvas(key, w, h, drawFn) {
    if (_texCache.has(key)) return _texCache.get(key);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const cx = c.getContext('2d');
    drawFn(cx, w, h);
    _texCache.set(key, c);
    return c;
  }

  // Draw hand-jittered polyline
  function drawWobblyLine(ctx, x1, y1, x2, y2, amp, segs, seed) {
    const n = segs || 10;
    const rng = seededRandom(seed);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const off = (rng() - 0.5) * 2 * amp;
      ctx.lineTo(x1 + dx * t + nx * off, y1 + dy * t + ny * off);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Draw hand-jittered closed polygon or curve
  function strokeWobblyPolyline(ctx, pts, amp, seed, close) {
    if (!pts || pts.length < 2) return;
    const rng = seededRandom(seed);
    ctx.beginPath();
    ctx.moveTo(pts[0].x + (rng() - 0.5) * amp, pts[0].y + (rng() - 0.5) * amp);
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const mx = (p0.x + p1.x) * 0.5 + (rng() - 0.5) * amp * 1.3;
      const my = (p0.y + p1.y) * 0.5 + (rng() - 0.5) * amp * 1.3;
      ctx.quadraticCurveTo(mx, my, p1.x + (rng() - 0.5) * amp, p1.y + (rng() - 0.5) * amp);
    }
    if (close) ctx.closePath();
    ctx.stroke();
  }

  // Draw organic rounded grain/speckle texture canvas for paper/stone/parchment
  function makeGrainTile(key, size, baseHex, darkRGBA, lightRGBA, fiberCount, seed, fiberColor) {
    return bakeCanvas(key, size, size, (ctx, w, h) => {
      const rng = seededRandom(seed);
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);

      // Toroidally wrapped soft blotches so tile edges are 100% seamless across every scroll frame!
      for (let i = 0; i < 42; i++) {
        const bx = rng() * w;
        const by = rng() * h;
        const br = 24 + rng() * 90;
        const col = i % 2 === 0 ? darkRGBA : lightRGBA;
        for (const ox of [-w, 0, w]) {
          if (bx + ox + br < 0 || bx + ox - br > w) continue;
          for (const oy of [-h, 0, h]) {
            if (by + oy + br < 0 || by + oy - br > h) continue;
            const g = ctx.createRadialGradient(bx + ox, by + oy, 2, bx + ox, by + oy, br);
            g.addColorStop(0, col);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(bx + ox, by + oy, br, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Fine speckles (toroidally wrapped)
      const count = Math.floor(size * size * 0.04);
      for (let i = 0; i < count; i++) {
        const sx = rng() * w;
        const sy = rng() * h;
        const sr = 0.6 + rng() * 1.5;
        ctx.fillStyle = rng() < 0.5 ? darkRGBA : lightRGBA;
        for (const ox of [0, -w, w]) {
          if (sx + ox + sr < 0 || sx + ox > w) continue;
          for (const oy of [0, -h, h]) {
            if (sy + oy + sr < 0 || sy + oy > h) continue;
            ctx.fillRect(sx + ox, sy + oy, sr, sr);
          }
        }
      }

      // Fibers (for paper / silk / bark — toroidally wrapped across tile borders!)
      if (fiberCount > 0) {
        ctx.strokeStyle = fiberColor || 'rgba(110, 88, 60, 0.09)';
        ctx.lineCap = 'round';
        for (let i = 0; i < fiberCount; i++) {
          const fx = rng() * w;
          const fy = rng() * h;
          const fl = 10 + rng() * 34;
          const ang = rng() * Math.PI * 2;
          const lw = 0.5 + rng() * 1.0;
          const cpx = Math.cos(ang) * fl * 0.5 + (rng() - 0.5) * 6;
          const cpy = Math.sin(ang) * fl * 0.5 + (rng() - 0.5) * 6;
          const ex = Math.cos(ang) * fl;
          const ey = Math.sin(ang) * fl;
          ctx.lineWidth = lw;
          for (const ox of [-w, 0, w]) {
            if (fx + ox + Math.max(0, ex, cpx) < -4 || fx + ox + Math.min(0, ex, cpx) > w + 4) continue;
            for (const oy of [-h, 0, h]) {
              if (fy + oy + Math.max(0, ey, cpy) < -4 || fy + oy + Math.min(0, ey, cpy) > h + 4) continue;
              ctx.beginPath();
              ctx.moveTo(fx + ox, fy + oy);
              ctx.quadraticCurveTo(fx + ox + cpx, fy + oy + cpy, fx + ox + ex, fy + oy + ey);
              ctx.stroke();
            }
          }
        }
      }
    });
  }

  function tileAcross(ctx, img, x0, y0, w, h, offsetX, offsetY) {
    const ox = offsetX || 0;
    const oy = offsetY || 0;
    // Native GPU-wrapped repeat pattern eliminates both fractional-scale hairline gaps AND
    // double-alpha overlap strips on translucent washi / cloth / Bayer dithering tiles!
    const pat = ctx.createPattern(img, 'repeat');
    if (pat) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = pat;
      ctx.fillRect(x0 - ox, y0 - oy, w, h);
      ctx.restore();
      return;
    }
    const iw = img.width;
    const ih = img.height;
    const rx = (((ox % iw) + iw) % iw) - iw;
    const ry = (((oy % ih) + ih) % ih) - ih;
    const startX = Math.floor(x0 + rx);
    const startY = Math.floor(y0 + ry);
    for (let y = startY; y < y0 + h + ih; y += ih) {
      if (y + ih < y0) continue;
      for (let x = startX; x < x0 + w + iw; x += iw) {
        if (x + iw < x0) continue;
        ctx.drawImage(img, x, y, iw, ih);
      }
    }
  }

  // ===== SHARED CHINESE INK TOOLKIT (Eras 3, 4, 5, 6, 9) =====
  const ink = {
    getXuanPaper(variant) {
      if (variant === 'aged') {
        return makeGrainTile('xuan_aged', 512, '#efe2c3', 'rgba(130,96,52,0.06)', 'rgba(255,248,230,0.08)', 220, 4041, 'rgba(120,86,44,0.11)');
      }
      if (variant === 'silk') {
        return bakeCanvas('xuan_silk', 512, 512, (ctx, w, h) => {
          const base = makeGrainTile('xuan_silk_base', 512, '#eadab2', 'rgba(122,90,48,0.06)', 'rgba(255,248,225,0.08)', 120, 5051, 'rgba(105,76,40,0.08)');
          ctx.drawImage(base, 0, 0);
          // Fine silk warp and weft weave (exact divisors of 512 so ZERO wrap discontinuity!)
          ctx.strokeStyle = 'rgba(125,94,52,0.055)';
          ctx.lineWidth = 0.7;
          for (let i = 0; i < w; i += 4) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(110,82,44,0.045)';
          for (let j = 0; j < h; j += 4) {
            ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke();
          }
        });
      }
      if (variant === 'raw') {
        return makeGrainTile('xuan_raw', 512, '#f4efe3', 'rgba(110,98,78,0.045)', 'rgba(255,253,248,0.09)', 280, 9091, 'rgba(95,84,66,0.09)');
      }
      // rubbing paper
      return makeGrainTile('xuan_rubbing', 512, '#181817', 'rgba(0,0,0,0.22)', 'rgba(235,232,222,0.045)', 180, 3031, 'rgba(210,206,196,0.035)');
    },

    // Organic layered ink wash blob (晕染)
    drawWash(ctx, x, y, rx, ry, color, alpha, seed) {
      const rng = seededRandom(seed);
      ctx.save();
      ctx.translate(x, y);
      for (let layer = 0; layer < 4; layer++) {
        const s = 1 - layer * 0.14;
        const ox = (rng() - 0.5) * rx * 0.2;
        const oy = (rng() - 0.5) * ry * 0.2;
        ctx.fillStyle = color;
        ctx.globalAlpha = (alpha || 0.25) * (0.45 + layer * 0.18);
        ctx.beginPath();
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const rMod = 0.86 + rng() * 0.26;
          const px = ox + Math.cos(a) * rx * s * rMod;
          const py = oy + Math.sin(a) * ry * s * rMod;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    // Flying-white dry brush stroke (飞白)
    drawFeibaiStroke(ctx, pts, width, color, alpha, bristles, seed) {
      if (!pts || pts.length < 2) return;
      const rng = seededRandom(seed);
      const count = bristles || 10;
      ctx.save();
      ctx.strokeStyle = color || '#181716';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let b = 0; b < count; b++) {
        const frac = count === 1 ? 0 : b / (count - 1) - 0.5;
        const gapChance = Math.abs(frac) * 0.45 + 0.08;
        ctx.lineWidth = Math.max(0.7, (width / count) * (0.9 + rng() * 0.9));
        ctx.globalAlpha = (alpha || 0.85) * (0.5 + rng() * 0.5) * (1 - Math.abs(frac) * 0.4);
        let drawing = false;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const prev = pts[Math.max(0, i - 1)];
          const next = pts[Math.min(pts.length - 1, i + 1)];
          const tx = next.x - prev.x;
          const ty = next.y - prev.y;
          const len = Math.hypot(tx, ty) || 1;
          const nx = -ty / len;
          const ny = tx / len;
          const tProg = i / (pts.length - 1);
          const taper = Math.sin(tProg * Math.PI * 0.92 + 0.14);
          const off = frac * width * taper + (rng() - 0.5) * 1.4;
          const px = p.x + nx * off;
          const py = p.y + ny * off;
          const skip = i > 1 && i < pts.length - 2 && rng() < gapChance * (0.4 + tProg * 0.8);
          if (skip) {
            drawing = false;
          } else if (!drawing) {
            ctx.moveTo(px, py);
            drawing = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    },

    // Tapered calligraphic brush line (兰叶描 / 游丝描 / 中锋)
    drawCalliLine(ctx, x1, y1, cx, cy, x2, y2, wStart, wMid, wEnd, color, alpha, seed) {
      const steps = 18;
      const rng = seededRandom(seed || 11);
      ctx.save();
      ctx.fillStyle = color || '#181512';
      ctx.globalAlpha = alpha == null ? 0.92 : alpha;
      const left = [];
      const right = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        const x = u * u * x1 + 2 * u * t * cx + t * t * x2;
        const y = u * u * y1 + 2 * u * t * cy + t * t * y2;
        const tx = 2 * u * (cx - x1) + 2 * t * (x2 - cx);
        const ty = 2 * u * (cy - y1) + 2 * t * (y2 - cy);
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const w = t < 0.5
          ? B.lerp(wStart, wMid, t * 2)
          : B.lerp(wMid, wEnd, (t - 0.5) * 2);
        const jitter = (rng() - 0.5) * w * 0.14;
        const hw = Math.max(0.4, (w + jitter) * 0.5);
        left.push({ x: x + nx * hw, y: y + ny * hw });
        right.push({ x: x - nx * hw, y: y - ny * hw });
      }
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
      for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },

    // Raindrop texture strokes (雨点皴 for Song landscape)
    drawRaindropCun(ctx, x0, y0, w, h, count, color, alpha, seed) {
      const rng = seededRandom(seed);
      ctx.save();
      ctx.fillStyle = color || '#252c2b';
      for (let i = 0; i < count; i++) {
        const px = x0 + rng() * w;
        const py = y0 + rng() * h;
        const len = 6 + rng() * 14;
        const ang = 0.25 + (rng() - 0.5) * 0.22;
        ctx.globalAlpha = (alpha || 0.22) * (0.4 + rng() * 0.8);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.3 + rng() * 1.4, len * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    },

    // Vermilion seal stamp (朱文/白文印章)
    drawSeal(ctx, x, y, size, text, whiteOnRed, seed) {
      const rng = seededRandom(seed || 77);
      ctx.save();
      ctx.translate(x, y);
      const s = size;
      if (whiteOnRed) {
        ctx.fillStyle = '#a82a20';
        ctx.fillRect(0, 0, s, s);
        // distressed chip edges
        ctx.fillStyle = 'rgba(244,239,227,0.35)';
        for (let i = 0; i < 14; i++) {
          ctx.fillRect(rng() * s, rng() * s, 1 + rng() * 2, 1 + rng() * 2);
        }
        ctx.fillStyle = '#f6efe0';
      } else {
        ctx.strokeStyle = '#a82a20';
        ctx.lineWidth = Math.max(2, s * 0.08);
        ctx.strokeRect(1, 1, s - 2, s - 2);
        ctx.fillStyle = '#a82a20';
      }
      ctx.font = `bold ${Math.round(s * (text.length > 1 ? 0.38 : 0.62))}px "KaiTi", "STKaiti", "Noto Serif SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (text.length === 2) {
        ctx.fillText(text[0], s * 0.5, s * 0.3);
        ctx.fillText(text[1], s * 0.5, s * 0.72);
      } else if (text.length === 4) {
        ctx.fillText(text[0], s * 0.72, s * 0.3);
        ctx.fillText(text[1], s * 0.72, s * 0.72);
        ctx.fillText(text[2], s * 0.28, s * 0.3);
        ctx.fillText(text[3], s * 0.28, s * 0.72);
      } else {
        ctx.fillText(text, s * 0.5, s * 0.53);
      }
      ctx.restore();
    },

    // Ink splatter dots
    drawSplatter(ctx, x, y, radius, count, color, seed) {
      const rng = seededRandom(seed);
      ctx.save();
      ctx.fillStyle = color || '#181614';
      for (let i = 0; i < count; i++) {
        const a = rng() * Math.PI * 2;
        const d = Math.pow(rng(), 0.7) * radius;
        const r = 0.8 + rng() * 3.2;
        ctx.globalAlpha = 0.25 + rng() * 0.55;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // Standard readable era title card rendered in screen coordinates (top-left or custom slot)
  // Always styled to harmonize with the era while keeping crisp 1080p legibility
  function drawTitleCard(ctx, era, opts) {
    const o = opts || {};
    const x = o.x != null ? o.x : -342;
    const y = o.y != null ? o.y : 42;
    const align = o.align || 'left';
    const bg = o.bg || 'rgba(18, 15, 12, 0.72)';
    const border = o.border || 'rgba(232, 198, 130, 0.7)';
    const titleColor = o.titleColor || '#fff7e6';
    const subColor = o.subColor || '#e2d0ad';
    const numColor = o.numColor || '#e7b861';
    const fontZh = o.fontZh || '"Noto Serif SC", "Source Han Serif CN", "STSong", "SimSun", serif';
    const fontEn = o.fontEn || '"Georgia", "Palatino Linotype", serif';

    ctx.save();
    const numStr = String(era.num).padStart(2, '0');
    ctx.font = `700 28px ${fontZh}`;
    const zhW = ctx.measureText(era.zh).width;
    ctx.font = `500 15px ${fontEn}`;
    const enW = ctx.measureText(`${era.en}  ·  ${era.date.split('·')[1] ? era.date.split('·')[1].trim() : era.date}`).width;
    const boxW = Math.max(250, Math.max(zhW + 66, enW + 38));
    const boxH = 82;
    const bx = align === 'right' ? x - boxW : x;

    // Backing panel
    ctx.fillStyle = bg;
    if (o.radius) {
      roundRect(ctx, bx, y, boxW, boxH, o.radius);
      ctx.fill();
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = o.borderWidth || 1.5;
        ctx.stroke();
      }
    } else {
      ctx.fillRect(bx, y, boxW, boxH);
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = o.borderWidth || 1.5;
        ctx.strokeRect(bx, y, boxW, boxH);
      }
    }

    // Accent bar
    if (!o.noAccentBar) {
      ctx.fillStyle = numColor;
      ctx.fillRect(bx, y, 5, boxH);
    }

    // Era index
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `700 16px "Consolas", monospace`;
    ctx.fillStyle = numColor;
    ctx.fillText(numStr, bx + 16, y + 29);

    // Chinese name
    ctx.font = `700 28px ${fontZh}`;
    ctx.fillStyle = titleColor;
    ctx.fillText(era.zh, bx + 48, y + 29);

    // English name + date
    ctx.font = `500 15px ${fontEn}`;
    ctx.fillStyle = subColor;
    const enLine = `${era.en}  ·  ${era.date.split('·')[1] ? era.date.split('·')[1].trim() : era.date}`;
    ctx.fillText(enLine, bx + 16, y + 60);
    ctx.restore();
  }

  // Ornate vertical museum picture frame marking world-space boundary between eras
  function drawFrameDivider(ctx, splitX, style) {
    const fw = 28;
    ctx.save();

    // Soft cast shadow on both sides
    const shL = ctx.createLinearGradient(splitX - fw * 0.5 - 22, 0, splitX - fw * 0.5, 0);
    shL.addColorStop(0, 'rgba(0,0,0,0)');
    shL.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = shL;
    ctx.fillRect(splitX - fw * 0.5 - 22, 0, 22, B.LOGICAL_H);

    const shR = ctx.createLinearGradient(splitX + fw * 0.5, 0, splitX + fw * 0.5 + 22, 0);
    shR.addColorStop(0, 'rgba(0,0,0,0.45)');
    shR.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shR;
    ctx.fillRect(splitX + fw * 0.5, 0, 22, B.LOGICAL_H);

    // Frame molding gradient (warm dark walnut + gilded gold)
    if (style === 'neon') {
      const g = ctx.createLinearGradient(splitX - fw / 2, 0, splitX + fw / 2, 0);
      g.addColorStop(0, '#092023');
      g.addColorStop(0.25, '#19e6c7');
      g.addColorStop(0.5, '#0c161f');
      g.addColorStop(0.75, '#39ff14');
      g.addColorStop(1, '#092023');
      ctx.fillStyle = g;
      ctx.fillRect(splitX - fw / 2, -2, fw, B.LOGICAL_H + 4);
    } else {
      const g = ctx.createLinearGradient(splitX - fw / 2, 0, splitX + fw / 2, 0);
      g.addColorStop(0, '#2a1d11');
      g.addColorStop(0.14, '#c49844');
      g.addColorStop(0.26, '#f2d38a');
      g.addColorStop(0.4, '#6e4e21');
      g.addColorStop(0.5, '#3e2914');
      g.addColorStop(0.6, '#6e4e21');
      g.addColorStop(0.74, '#f2d38a');
      g.addColorStop(0.86, '#c49844');
      g.addColorStop(1, '#2a1d11');
      ctx.fillStyle = g;
      ctx.fillRect(splitX - fw / 2, -2, fw, B.LOGICAL_H + 4);

      // Subtle inner groove line
      ctx.strokeStyle = 'rgba(20, 12, 4, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, B.LOGICAL_H);
      ctx.stroke();

      // Corner brass medallions near top & bottom
      for (const my of [44, 500, 956]) {
        ctx.fillStyle = '#e7c26c';
        ctx.beginPath();
        ctx.arc(splitX, my, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5a3d16';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // Crisp outer edges
    ctx.strokeStyle = '#191108';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(splitX - fw / 2, -2, fw, B.LOGICAL_H + 4);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawVignette(ctx, alpha, innerFrac) {
    const a = alpha == null ? 0.35 : alpha;
    const g = ctx.createRadialGradient(500, 500, 1000 * (innerFrac || 0.38), 500, 500, 1050);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${a})`);
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(B.LEFT_X - 40, -40, B.PANEL_WIDTH + 80, B.LOGICAL_H + 80);
    ctx.restore();
  }

  function drawFullBleed(ctx, color) {
    ctx.fillStyle = color;
    ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);
  }

  P.kit = {
    hashInt,
    hashString,
    seededRandom,
    randAt,
    noise2D,
    fbm2D,
    bakeCanvas,
    drawWobblyLine,
    strokeWobblyPolyline,
    makeGrainTile,
    tileAcross,
    ink,
    drawTitleCard,
    drawFrameDivider,
    roundRect,
    drawVignette,
    drawFullBleed
  };
})(window);
