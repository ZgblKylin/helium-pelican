(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});

  // Deterministic PRNG (Mulberry32) — zero Math.random() anywhere in project
  function hashSeed(seed) {
    if (typeof seed === 'number' && Number.isFinite(seed)) {
      return (Math.floor(seed * 1000003) ^ 0x9e3779b9) >>> 0;
    }
    const str = String(seed);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let a = hashSeed(seed);
    return function rand() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Stateless deterministic hash in [0, 1)
  function hash2(x, y, seed) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((seed | 0) + 1442695041, 2246822519)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, u) {
    return a + (b - a) * u;
  }

  function smoothstep(edge0, edge1, x) {
    const u = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return u * u * (3 - 2 * u);
  }

  function easeOutCubic(u) {
    const t = 1 - clamp(u, 0, 1);
    return 1 - t * t * t;
  }

  function easeInOutCubic(u) {
    const t = clamp(u, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(u) {
    const t = clamp(u, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  // Value noise 2D & fBM
  function valueNoise2D(x, y, seed) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, seed);
    const b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed);
    const d = hash2(xi + 1, yi + 1, seed);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  }

  function fbm2D(x, y, octaves, seed) {
    let sum = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    const n = octaves || 4;
    for (let i = 0; i < n; i++) {
      sum += amp * valueNoise2D(x * freq, y * freq, (seed || 0) + i * 97);
      norm += amp;
      amp *= 0.5;
      freq *= 2.02;
    }
    return sum / norm;
  }

  // Offscreen cache registry (deterministic texture generation, baked once)
  const _cache = new Map();

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function cached(key, w, h, builder) {
    if (_cache.has(key)) return _cache.get(key);
    const c = makeCanvas(w, h);
    const cctx = c.getContext('2d');
    builder(cctx, c.width, c.height);
    _cache.set(key, c);
    return c;
  }

  // Cached procedural grain/paper pattern
  function makeGrainTile(key, size, opts) {
    return cached('grain:' + key, size, size, (ctx, w, h) => {
      const o = opts || {};
      const base = o.base || '#efe6d0';
      const dark = o.dark || 'rgba(65, 45, 25, 0.08)';
      const light = o.light || 'rgba(255, 250, 235, 0.14)';
      const speckCount = o.specks || 2600;
      const fiberCount = o.fibers || 120;
      const rng = seededRandom(o.seed || key);

      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // Smooth organic value-noise mottling (zero circular polka dots!)
      const step = 16;
      const seedNum = hashSeed(o.seed || key);
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          // Seamless periodic noise using sin/cos wrapping + deterministic hash
          const nx = Math.cos((x / w) * Math.PI * 2) * 1.4 + 2.5;
          const ny = Math.sin((y / h) * Math.PI * 2) * 1.4 + 2.5;
          const n = fbm2D(nx + (x / w) * 0.8, ny + (y / h) * 0.8, 3, seedNum);
          if (n > 0.52) {
            ctx.fillStyle = light;
            ctx.globalAlpha = Math.min(0.45, (n - 0.52) * 1.1);
            ctx.fillRect(x, y, step, step);
          } else if (n < 0.48) {
            ctx.fillStyle = dark;
            ctx.globalAlpha = Math.min(0.42, (0.48 - n) * 1.0);
            ctx.fillRect(x, y, step, step);
          }
        }
      }
      ctx.globalAlpha = 1;

      // Soft wide seamless paper clouding (never small dots)
      for (let i = 0; i < 6; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 130 + rng() * 140;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rng() > 0.5 ? dark : light);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fine mineral specks
      for (let i = 0; i < speckCount; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const sz = 0.6 + rng() * 1.9;
        ctx.fillStyle = rng() > 0.48 ? dark : light;
        ctx.fillRect(x, y, sz, sz);
      }

      // Paper / silk fibers
      ctx.lineWidth = o.fiberWidth || 0.7;
      for (let i = 0; i < fiberCount; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const len = 8 + rng() * 28;
        const ang = o.fiberAngle != null ? o.fiberAngle + (rng() - 0.5) * 0.35 : rng() * Math.PI * 2;
        ctx.strokeStyle = rng() > 0.45 ? dark : light;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + Math.cos(ang) * len * 0.5 + (rng() - 0.5) * 5,
          y + Math.sin(ang) * len * 0.5 + (rng() - 0.5) * 5,
          x + Math.cos(ang) * len,
          y + Math.sin(ang) * len
        );
        ctx.stroke();
      }
    });
  }

  // Tile a cached canvas cleanly across [x0, x1] × [y0, y1]
  function fillTiled(ctx, tile, x0, y0, w, h) {
    const tw = tile.width;
    const th = tile.height;
    const sx = Math.floor(x0 / tw) * tw;
    const sy = Math.floor(y0 / th) * th;
    for (let y = sy; y < y0 + h; y += th) {
      for (let x = sx; x < x0 + w; x += tw) {
        ctx.drawImage(tile, x, y);
      }
    }
  }

  // Deterministic hand-drawn jittered polyline
  function jitterLine(ctx, x1, y1, x2, y2, amp, segLen, seed) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) return;
    const steps = Math.max(2, Math.ceil(dist / (segLen || 14)));
    const nx = -dy / dist;
    const ny = dx / dist;
    const rng = seededRandom(seed);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const off = (rng() - 0.5) * 2 * (amp || 2);
      ctx.lineTo(x1 + dx * u + nx * off, y1 + dy * u + ny * off);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function jitterPolyline(ctx, pts, amp, seed, close) {
    if (!pts || pts.length < 2) return;
    const rng = seededRandom(seed);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dist = Math.hypot(dx, dy);
      const nx = dist > 0.01 ? -dy / dist : 0;
      const ny = dist > 0.01 ? dx / dist : 0;
      const midX = (a[0] + b[0]) * 0.5 + nx * (rng() - 0.5) * 2 * (amp || 2);
      const midY = (a[1] + b[1]) * 0.5 + ny * (rng() - 0.5) * 2 * (amp || 2);
      ctx.quadraticCurveTo(midX, midY, b[0] + (rng() - 0.5) * amp * 0.6, b[1] + (rng() - 0.5) * amp * 0.6);
    }
    if (close) ctx.closePath();
  }

  function drawWobblyCircle(ctx, cx, cy, r, amp, segs, seed) {
    const n = segs || 24;
    const rng = seededRandom(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const dr = (rng() - 0.5) * 2 * (amp || 2);
      pts.push([cx + Math.cos(a) * (r + dr), cy + Math.sin(a) * (r + dr)]);
    }
    ctx.beginPath();
    const last = pts[n - 1];
    ctx.moveTo((last[0] + pts[0][0]) * 0.5, (last[1] + pts[0][1]) * 0.5);
    for (let i = 0; i < n; i++) {
      const cur = pts[i];
      const next = pts[(i + 1) % n];
      ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + next[0]) * 0.5, (cur[1] + next[1]) * 0.5);
    }
    ctx.closePath();
  }

  // Smooth rounded rectangle helper
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r || 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // Color helpers
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = h.length === 3
      ? parseInt(h[0] + h[0] + h[1] + h[1] + h[2] + h[2], 16)
      : parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function mixHex(a, b, u) {
    const c1 = hexToRgb(a);
    const c2 = hexToRgb(b);
    const r = Math.round(lerp(c1[0], c2[0], u));
    const g = Math.round(lerp(c1[1], c2[1], u));
    const bl = Math.round(lerp(c1[2], c2[2], u));
    return `rgb(${r},${g},${bl})`;
  }

  // Crisp vignette
  function vignette(ctx, x, y, w, h, color, strength) {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const rOuter = Math.hypot(w, h) * 0.56;
    const g = ctx.createRadialGradient(cx, cy, rOuter * 0.35, cx, cy, rOuter);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, color || `rgba(0,0,0,${strength == null ? 0.45 : strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  // World-space scroll-locked parallax helper:
  // When main stage applies ctx.translate(dx, 0), calling this helper shifts the far background
  // BACK by (1 - factor) * dx so the far background appears to move at `factor * SCROLL_SPEED`!
  function applyParallax(ctx, env, factor) {
    const dx = env && env.scrollDx ? env.scrollDx : 0;
    const comp = dx * (1 - (factor == null ? 0.4 : factor));
    ctx.translate(-comp, 0);
  }

  // Era-styled museum-quality title card drawn in screen-aligned coordinates
  // (compensated for scrollDx so the title card sits calmly and legibly in 1080p!)
  function drawTitleCard(ctx, env, era, opts) {
    const o = opts || {};
    const dx = env && env.scrollDx ? env.scrollDx : 0;
    const local = env ? env.local : 3;
    // Gentle fade-in and subtle settle (always >= 0.85 visible during 0.15..5.85 for crisp inspection)
    const alpha = o.alpha != null
      ? o.alpha
      : clamp(Math.min(0.96, 0.35 + local * 1.4, 0.35 + (6 - local) * 1.4), 0.15, 1);

    const align = o.align || 'left'; // 'left' | 'right' | 'center'
    const padX = o.x != null ? o.x : (align === 'right' ? 1318 : align === 'center' ? 500 : -328);
    const padY = o.y != null ? o.y : 72;

    const bg = o.bg || 'rgba(18,14,10,0.68)';
    const border = o.border || 'rgba(240,224,180,0.55)';
    const accent = o.accent || border;
    const textMain = o.text || '#f8f0dc';
    const textSub = o.sub || 'rgba(248,240,220,0.78)';
    const zhFont = o.zhFont || '"Noto Serif SC", "Source Han Serif CN", "STSong", "SimSun", Georgia, serif';
    const enFont = o.enFont || '"Georgia", "AGaramond Pro", "Times New Roman", serif';
    const numFont = o.numFont || enFont;
    const radius = o.radius != null ? o.radius : 4;
    const shadow = o.shadow !== false;

    ctx.save();
    // Anchor title card in SCREEN space relative to the current scrolled panel
    if (!o.worldSpace) {
      ctx.translate(-dx, 0);
    }
    ctx.globalAlpha *= alpha;

    const numStr = String(era.num).padStart(2, '0');
    ctx.font = `700 32px ${zhFont}`;
    const zhW = ctx.measureText(era.zh).width;
    ctx.font = `italic 500 17px ${enFont}`;
    const enW = ctx.measureText(era.en).width;
    ctx.font = `600 16px ${enFont}`;
    const yrW = ctx.measureText(era.year + '  ·  ' + era.yearEn).width;

    const boxW = Math.max(zhW + 86, enW + 86, yrW + 86, 260);
    const boxH = 98;
    const bx = align === 'right' ? padX - boxW : align === 'center' ? padX - boxW / 2 : padX;
    const by = padY;

    if (shadow) {
      ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,0.28)';
      roundRect(ctx, bx + 4, by + 5, boxW, boxH, radius);
      ctx.fill();
    }

    ctx.fillStyle = bg;
    roundRect(ctx, bx, by, boxW, boxH, radius);
    ctx.fill();

    if (o.borderWidth !== 0) {
      ctx.strokeStyle = border;
      ctx.lineWidth = o.borderWidth || 1.6;
      roundRect(ctx, bx, by, boxW, boxH, radius);
      ctx.stroke();
    }

    // Left accent rule & index badge
    ctx.fillStyle = accent;
    ctx.fillRect(bx + 14, by + 16, 4, boxH - 32);

    ctx.fillStyle = textSub;
    ctx.font = `700 16px ${numFont}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(numStr + ' / 21', bx + 28, by + 14);

    // Year pill top-right
    ctx.fillStyle = accent;
    ctx.textAlign = 'right';
    ctx.font = `600 15px ${zhFont}`;
    ctx.fillText(era.year, bx + boxW - 16, by + 14);

    // Chinese title (big, razor-sharp at 1080p)
    ctx.textAlign = 'left';
    ctx.fillStyle = textMain;
    ctx.font = `700 31px ${zhFont}`;
    ctx.fillText(era.zh, bx + 28, by + 35);

    // English title
    ctx.fillStyle = textSub;
    ctx.font = `italic 500 16px ${enFont}`;
    ctx.fillText(era.en, bx + 28, by + 72);

    // Optional era subtitle/seal mark
    if (o.stamp) {
      ctx.fillStyle = o.stampBg || '#a82820';
      ctx.fillRect(bx + boxW - 44, by + 40, 28, 28);
      ctx.fillStyle = o.stampText || '#f8eed9';
      ctx.font = `700 15px ${zhFont}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.stamp, bx + boxW - 30, by + 54);
    }

    ctx.restore();
  }

  // Draw the physical vertical wooden/brass picture frame standing at world boundary X
  // between adjacent art eras. Called by main.js along the exact clip divider splitX!
  function drawDividingFrame(ctx, splitX, h, t) {
    const fw = 28;
    const hw = fw * 0.5;
    ctx.save();
    // Ambient shadow cast on both sides
    const shL = ctx.createLinearGradient(splitX - hw - 36, 0, splitX - hw, 0);
    shL.addColorStop(0, 'rgba(0,0,0,0)');
    shL.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = shL;
    ctx.fillRect(splitX - hw - 36, 0, 36, h);

    const shR = ctx.createLinearGradient(splitX + hw, 0, splitX + hw + 36, 0);
    shR.addColorStop(0, 'rgba(0,0,0,0.42)');
    shR.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shR;
    ctx.fillRect(splitX + hw, 0, 36, h);

    // Outer gilt museum molding
    const g = ctx.createLinearGradient(splitX - hw, 0, splitX + hw, 0);
    g.addColorStop(0, '#3a2612');
    g.addColorStop(0.16, '#9c7432');
    g.addColorStop(0.32, '#f0d48a');
    g.addColorStop(0.46, '#b88b3a');
    g.addColorStop(0.54, '#24180b');
    g.addColorStop(0.68, '#a67b30');
    g.addColorStop(0.84, '#f2d994');
    g.addColorStop(1, '#3a2612');
    ctx.fillStyle = g;
    ctx.fillRect(splitX - hw, 0, fw, h);

    // Fine carved inner beads
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(splitX - hw + 4, 0);
    ctx.lineTo(splitX - hw + 4, h);
    ctx.moveTo(splitX + hw - 4, 0);
    ctx.lineTo(splitX + hw - 4, h);
    ctx.stroke();

    // Subtle decorative corner capitals top & bottom
    const capH = 44;
    ctx.fillStyle = '#5a3b1a';
    ctx.fillRect(splitX - hw - 4, 0, fw + 8, capH);
    ctx.fillRect(splitX - hw - 4, h - capH, fw + 8, capH);
    ctx.strokeStyle = '#e5c16c';
    ctx.lineWidth = 2;
    ctx.strokeRect(splitX - hw - 2, 4, fw + 4, capH - 8);
    ctx.strokeRect(splitX - hw - 2, h - capH + 4, fw + 4, capH - 8);

    // Center diamond ornament near eye level
    const oy = 180;
    ctx.fillStyle = '#e8c468';
    ctx.beginPath();
    ctx.moveTo(splitX, oy - 13);
    ctx.lineTo(splitX + 10, oy);
    ctx.lineTo(splitX, oy + 13);
    ctx.lineTo(splitX - 10, oy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2d1c0c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  // Draw a small caption pill/strip (used inside scenes for witty era gags)
  function drawNoteTag(ctx, x, y, text, opts) {
    const o = opts || {};
    ctx.save();
    const font = o.font || '600 18px "Noto Serif SC", "STSong", Georgia, serif';
    ctx.font = font;
    const tw = ctx.measureText(text).width;
    const px = o.padX || 12;
    const py = o.padY || 7;
    const bw = tw + px * 2;
    const bh = (o.size || 18) + py * 2;
    const bx = o.align === 'center' ? x - bw / 2 : o.align === 'right' ? x - bw : x;
    const by = y - bh / 2;

    if (o.bg !== 'none') {
      ctx.fillStyle = o.bg || 'rgba(20,16,12,0.7)';
      roundRect(ctx, bx, by, bw, bh, o.radius || 4);
      ctx.fill();
    }
    if (o.border) {
      ctx.strokeStyle = o.border;
      ctx.lineWidth = 1.4;
      roundRect(ctx, bx, by, bw, bh, o.radius || 4);
      ctx.stroke();
    }
    ctx.fillStyle = o.color || '#f6ecd6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  P.KIT = {
    hashSeed,
    seededRandom,
    hash2,
    clamp,
    lerp,
    smoothstep,
    easeOutCubic,
    easeInOutCubic,
    easeOutBack,
    valueNoise2D,
    fbm2D,
    makeCanvas,
    cached,
    makeGrainTile,
    fillTiled,
    jitterLine,
    jitterPolyline,
    drawWobblyCircle,
    roundRect,
    hexToRgb,
    rgba,
    mixHex,
    vignette,
    applyParallax,
    drawTitleCard,
    drawDividingFrame,
    drawNoteTag,
  };
})(window);
