(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;

  // Shared deterministic Chinese Ink & Paper module used across scenes 3, 4, 5, 6, 9
  // Supports:
  //   - Xuan paper / aged silk / Han stone rubbing substrates
  //   - Soft wet ink washes & mineral blue-green gradients
  //   - Variable-pressure calligraphic brush strokes (center-tip & flying-white dry brush)
  //   - Raindrop cun (雨点皴) mountain texture strokes
  //   - Red artist seal stamps (朱文/白文)

  function getXuanPaper(key, tone) {
    const t = tone || 'warm';
    const presets = {
      warm: { base: '#ece1c8', dark: 'rgba(110, 86, 52, 0.075)', light: 'rgba(255, 250, 236, 0.22)', specks: 2400, fibers: 220 },
      raw: { base: '#f0e9da', dark: 'rgba(95, 84, 65, 0.055)', light: 'rgba(255, 255, 248, 0.26)', specks: 1800, fibers: 260 },
      silk: { base: '#e2d1a9', dark: 'rgba(105, 78, 38, 0.09)', light: 'rgba(255, 245, 210, 0.16)', specks: 1600, fibers: 320, fiberAngle: 0 },
      song: { base: '#e8dec5', dark: 'rgba(84, 78, 58, 0.08)', light: 'rgba(250, 246, 232, 0.2)', specks: 2200, fibers: 200 },
    };
    const p = presets[t] || presets.warm;
    return K.cached('ink-paper:' + key + ':' + t, 512, 512, (ctx, w, h) => {
      const tile = K.makeGrainTile('base:' + key + ':' + t, 512, { ...p, seed: 'paper-' + key + t });
      ctx.drawImage(tile, 0, 0);
      // Silk warp/weft grid for Tang (4) & Qingming (6)
      if (t === 'silk') {
        ctx.strokeStyle = 'rgba(118, 92, 50, 0.065)';
        ctx.lineWidth = 0.8;
        for (let i = 0; i < w; i += 6) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
        }
      }
      // Subtle tea-stain clouds (very gentle, wide seamless)
      const rng = K.seededRandom('stain-' + key);
      for (let i = 0; i < 4; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 160 + rng() * 140;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(130, 95, 45, 0.025)');
        g.addColorStop(1, 'rgba(130, 95, 45, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  function getRubbingTexture(key) {
    return K.cached('ink-rubbing:' + key, 512, 512, (ctx, w, h) => {
      const rng = K.seededRandom('rub-' + key);
      ctx.fillStyle = '#171715';
      ctx.fillRect(0, 0, w, h);
      // Hammered ink density blotches (捶拓浓淡)
      for (let i = 0; i < 160; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 10 + rng() * 50;
        const v = Math.floor(14 + rng() * 26);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${v + 12},${v + 10},${v + 6},0.22)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // Stone speckles & tiny un-inked pits (石花)
      for (let i = 0; i < 4200; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const s = 0.6 + rng() * 1.8;
        ctx.fillStyle = rng() > 0.78
          ? `rgba(220, 212, 195, ${0.06 + rng() * 0.22})`
          : `rgba(60, 58, 52, ${0.12 + rng() * 0.2})`;
        ctx.fillRect(x, y, s, s);
      }
      // Fine chisel scars (凿痕)
      ctx.lineWidth = 0.75;
      for (let i = 0; i < 95; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const len = 4 + rng() * 14;
        const ang = (rng() - 0.5) * 0.9;
        ctx.strokeStyle = `rgba(225, 218, 200, ${0.04 + rng() * 0.09})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
    });
  }

  // Variable-width ink brush stroke with optional flying-white (飞白) dry bristle tracks
  function brushStroke(ctx, pts, opts) {
    if (!pts || pts.length < 2) return;
    const o = opts || {};
    const color = o.color || '#1a1815';
    const w0 = o.width || 6;
    const dry = o.dry || 0; // 0 = wet solid, 0.3..1 = flying-white dry brush
    const taperStart = o.taperStart == null ? 0.35 : o.taperStart;
    const taperEnd = o.taperEnd == null ? 0.2 : o.taperEnd;
    const rng = K.seededRandom(o.seed || 77);
    const alpha = o.alpha == null ? 1 : o.alpha;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const strands = dry > 0 ? Math.max(3, Math.round(w0 * 0.75)) : 1;
    for (let s = 0; s < strands; s++) {
      const frac = strands === 1 ? 0 : s / (strands - 1) - 0.5;
      const offsetMag = frac * w0 * 0.85;
      const skipProb = dry * (0.28 + Math.abs(frac) * 0.48);

      ctx.strokeStyle = color;
      for (let i = 0; i < pts.length - 1; i++) {
        if (dry > 0 && rng() < skipProb) continue;
        const u = i / Math.max(1, pts.length - 2);
        const startF = u < 0.2 ? K.lerp(taperStart, 1, u / 0.2) : 1;
        const endF = u > 0.75 ? K.lerp(1, taperEnd, (u - 0.75) / 0.25) : 1;
        const mod = 0.82 + 0.36 * rng();
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const jitter = dry > 0 ? (rng() - 0.5) * w0 * 0.16 : 0;

        ctx.globalAlpha = alpha * (dry > 0 ? 0.52 + rng() * 0.42 : 1);
        ctx.lineWidth = Math.max(0.7, (strands === 1 ? w0 : Math.max(1.1, w0 / strands * 1.45)) * startF * endF * mod);
        ctx.beginPath();
        ctx.moveTo(a[0] + nx * (offsetMag + jitter), a[1] + ny * (offsetMag + jitter));
        ctx.lineTo(b[0] + nx * (offsetMag - jitter), b[1] + ny * (offsetMag - jitter));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Wet ink wash polygon with feathered watercolor blooms
  function inkWash(ctx, pts, color, alpha, seed) {
    if (!pts || pts.length < 3) return;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.25 : alpha;
    ctx.fillStyle = color || '#252826';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();

    // Subtle edge darker pooling
    ctx.globalAlpha = (alpha == null ? 0.25 : alpha) * 0.45;
    ctx.strokeStyle = color || '#252826';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Inner bloom mottling
    if (seed != null) {
      ctx.clip();
      const rng = K.seededRandom(seed);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
      for (let i = 0; i < 6; i++) {
        const bx = K.lerp(minX, maxX, rng());
        const by = K.lerp(minY, maxY, rng());
        const br = 24 + rng() * Math.max(40, (maxX - minX) * 0.35);
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, color || '#252826');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.globalAlpha = (alpha == null ? 0.25 : alpha) * 0.22;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Soft ink mist band for mountains & clouds
  function mistBand(ctx, x, y, w, h, color, alpha) {
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, K.rgba(color || '#efe8d5', 0));
    g.addColorStop(0.5, K.rgba(color || '#efe8d5', alpha == null ? 0.72 : alpha));
    g.addColorStop(1, K.rgba(color || '#efe8d5', 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  // Raindrop texture strokes (雨点皴) for Song mountains
  function raindropCun(ctx, cx, cy, rx, ry, count, color, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.strokeStyle = color || 'rgba(26,30,26,0.45)';
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const d = Math.sqrt(rng());
      const x = cx + Math.cos(a) * rx * d;
      const y = cy + Math.sin(a) * ry * d;
      const len = 5 + rng() * 14;
      const tilt = 0.08 + (rng() - 0.5) * 0.25;
      ctx.globalAlpha = 0.18 + rng() * 0.45;
      ctx.lineWidth = 1.4 + rng() * 2.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(tilt) * len, y + Math.cos(tilt) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Red artist seal stamp (印章)
  function drawSeal(ctx, x, y, size, text, opts) {
    const o = opts || {};
    const inverted = !!o.inverted; // true = 白文 (red box, white char)
    const color = o.color || '#a6261d';
    const paper = o.paper || '#f2e8d2';
    const font = o.font || '"STKaiTi", "SimKai", "Source Han Serif CN", serif';
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    if (inverted) {
      ctx.fillStyle = color;
      K.roundRect(ctx, -size / 2, -size / 2, size, size, 2.5);
      ctx.fill();
      ctx.fillStyle = paper;
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.8, size * 0.075);
      K.roundRect(ctx, -size / 2, -size / 2, size, size, 2.5);
      ctx.stroke();
      ctx.fillStyle = color;
    }
    const chars = String(text || '印');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (chars.length === 1) {
      ctx.font = `700 ${Math.round(size * 0.62)}px ${font}`;
      ctx.fillText(chars, 0, 1);
    } else if (chars.length === 2) {
      ctx.font = `700 ${Math.round(size * 0.42)}px ${font}`;
      ctx.fillText(chars[0], 0, -size * 0.21);
      ctx.fillText(chars[1], 0, size * 0.22);
    } else {
      ctx.font = `700 ${Math.round(size * 0.34)}px ${font}`;
      ctx.fillText(chars[0], size * 0.2, -size * 0.2);
      ctx.fillText(chars[1], size * 0.2, size * 0.2);
      ctx.fillText(chars[2], -size * 0.2, -size * 0.2);
      if (chars[3]) ctx.fillText(chars[3], -size * 0.2, size * 0.2);
    }
    // Tiny weathering flecks
    const rng = K.seededRandom('seal-' + text + size);
    ctx.fillStyle = paper;
    ctx.globalAlpha = 0.26;
    for (let i = 0; i < 12; i++) {
      ctx.fillRect((rng() - 0.5) * size * 0.9, (rng() - 0.5) * size * 0.9, 1.5, 1.5);
    }
    ctx.restore();
  }

  // Vertical Chinese brush inscription
  function drawVerticalText(ctx, x, y, text, opts) {
    const o = opts || {};
    const size = o.size || 24;
    const step = o.step || size * 1.18;
    const font = o.font || '"STKaiTi", "SimKai", "Source Han Serif CN", serif';
    ctx.save();
    ctx.font = `${o.weight || 600} ${size}px ${font}`;
    ctx.fillStyle = o.color || '#1a1815';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    for (let i = 0; i < text.length; i++) {
      ctx.fillText(text[i], x, y + i * step);
    }
    ctx.restore();
  }

  P.INK = {
    getXuanPaper,
    getRubbingTexture,
    brushStroke,
    inkWash,
    mistBand,
    raindropCun,
    drawSeal,
    drawVerticalText,
  };
})(window);
