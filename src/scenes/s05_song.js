(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  // Smooth elliptical radial ink/mineral glaze — completely avoids polygonal 16-vertex edges!
  function drawSoftWash(ctx, x, y, rx, ry, r, g, b, alpha, angle) {
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft billowing valley mist bank (smooth overlapping radial cloud puffs)
  function drawMistBank(ctx, x0, x1, cy, bandH, count, alpha, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const mx = B.lerp(x0, x1, (i + rng() * 0.7) / count);
      const my = cy + (rng() - 0.5) * bandH * 0.55;
      const rx = 200 + rng() * 340;
      const ry = bandH * (0.45 + rng() * 0.42);
      drawSoftWash(ctx, mx, my, rx, ry, 239, 226, 195, alpha * (0.55 + rng() * 0.45), (rng() - 0.5) * 0.12);
    }
    ctx.restore();
  }

  // Northern Song monumental granite peak (范宽《溪山行旅图》) with asymmetric craggy shoulders,
  // stepped sunlit/shaded rock buttresses, mineral glazes, crisp raindrop-cun (雨点皴) & mist-dissolved base.
  function drawSongPeak(ctx, cx, peakY, baseY, halfW, seed, style) {
    const rng = K.seededRandom(seed);
    const totalH = baseY - peakY;
    ctx.save();

    // Organic craggy granite silhouette with stepped sub-peaks (NO flat straight-sided trapezoids!)
    const ridge = [];
    const segs = 56;
    const crownSkew = (rng() - 0.5) * 0.14;
    const subL = 0.20 + rng() * 0.08;
    const subR = 0.72 + rng() * 0.10;
    const notchL = 0.34 + rng() * 0.05;
    const notchR = 0.62 + rng() * 0.05;

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const dist = (u - (0.5 + crownSkew)) / 0.5;
      // Broad craggy dome curving steeply into flaring talus skirts near the valley mist
      const dome = Math.exp(-Math.pow(Math.abs(dist), 2.35) * 1.9);
      const skirt = Math.exp(-Math.pow(Math.abs(dist), 1.45) * 0.9) * 0.34;
      let h = Math.max(dome, skirt);
      // Secondary granite turret shoulders & recessed rocky cleft saddles
      h += Math.exp(-Math.pow((u - subL) / 0.10, 2)) * (style === 'main' ? 0.26 : 0.19);
      h += Math.exp(-Math.pow((u - subR) / 0.11, 2)) * (style === 'main' ? 0.22 : 0.16);
      h -= Math.exp(-Math.pow((u - notchL) / 0.045, 2)) * 0.09;
      h -= Math.exp(-Math.pow((u - notchR) / 0.05, 2)) * 0.11;
      // Pronounced natural granite crag modulation
      const f1 = (K.fbm2D(u * 10.5, seed * 0.23, seed, 4) - 0.5) * 0.18;
      const f2 = (K.fbm2D(u * 26.0, seed * 0.41, seed + 19, 3) - 0.5) * 0.065;
      const envFade = Math.sin(u * Math.PI);
      const rx = cx + (u - 0.5) * 2 * halfW;
      const ry = B.lerp(baseY, peakY, B.clamp((h + (f1 + f2) * Math.pow(envFade, 0.45)) * 0.96, 0, 1.03));
      ridge.push({ x: rx, y: ry });
    }

    const traceSilhouette = () => {
      ctx.beginPath();
      ctx.moveTo(cx - halfW, baseY);
      ctx.lineTo(ridge[0].x, ridge[0].y);
      for (let i = 1; i < ridge.length; i++) {
        const prev = ridge[i - 1];
        const cur = ridge[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
      }
      ctx.lineTo(ridge[ridge.length - 1].x, ridge[ridge.length - 1].y);
      ctx.lineTo(cx + halfW, baseY);
      ctx.closePath();
    };

    // Lighter authentic Song mineral ink-and-celadon palette so dark raindrop-cun strokes read crisply!
    traceSilhouette();
    const g = ctx.createLinearGradient(cx, peakY, cx, baseY);
    if (style === 'far') {
      g.addColorStop(0, '#6e867f');
      g.addColorStop(0.38, '#95aa9e');
      g.addColorStop(0.72, 'rgba(210, 206, 182, 0.62)');
      g.addColorStop(1, 'rgba(239, 226, 195, 0)');
    } else if (style === 'main') {
      g.addColorStop(0, '#33534c');
      g.addColorStop(0.22, '#4c7262');
      g.addColorStop(0.50, '#728e78');
      g.addColorStop(0.76, 'rgba(182, 184, 154, 0.62)');
      g.addColorStop(1, 'rgba(239, 226, 195, 0)');
    } else {
      g.addColorStop(0, '#3e5e56');
      g.addColorStop(0.36, '#5c7f6c');
      g.addColorStop(0.70, 'rgba(190, 192, 162, 0.58)');
      g.addColorStop(1, 'rgba(239, 226, 195, 0)');
    }
    ctx.fillStyle = g;
    ctx.fill();

    // Interior sculpted granite facets clipped cleanly inside mountain contour
    ctx.save();
    traceSilhouette();
    ctx.clip();

    // Warm sunlit ochre-limestone upper-left brow vs cool deep-pine shaded right cliff faces
    drawSoftWash(ctx, cx - halfW * 0.28, peakY + totalH * 0.26, halfW * 0.42, totalH * 0.34, 182, 162, 114, style === 'far' ? 0.14 : 0.28, -0.18);
    drawSoftWash(ctx, cx + halfW * 0.30, peakY + totalH * 0.34, halfW * 0.48, totalH * 0.50, 24, 42, 38, style === 'far' ? 0.14 : 0.32, 0.14);
    drawSoftWash(ctx, cx - halfW * 0.08, peakY + totalH * 0.44, halfW * 0.28, totalH * 0.36, 20, 34, 30, style === 'far' ? 0.10 : 0.24, -0.06);

    // Rich azurite (石青) & malachite (石绿) translucent mineral glazes across ridges
    drawSoftWash(ctx, cx - halfW * 0.14, peakY + totalH * 0.19, halfW * 0.42, totalH * 0.22, 46, 112, 126, style === 'far' ? 0.14 : 0.28, -0.08);
    drawSoftWash(ctx, cx + halfW * 0.16, peakY + totalH * 0.38, halfW * 0.42, totalH * 0.22, 74, 128, 86, style === 'far' ? 0.12 : 0.26, 0.08);
    drawSoftWash(ctx, cx - halfW * 0.30, peakY + totalH * 0.50, halfW * 0.40, totalH * 0.20, 92, 136, 92, style === 'far' ? 0.10 : 0.22, -0.05);

    // Secondary interior rocky crag sub-ridges (steep curved granite shoulders instead of flat horizontal lines!)
    const crags = style === 'main' ? 5 : 3;
    for (let c = 0; c < crags; c++) {
      const crx = cx + (c - (crags - 1) * 0.5) * halfW * 0.36 + (rng() - 0.5) * halfW * 0.12;
      const cry = peakY + totalH * (0.14 + (c % 2) * 0.12 + rng() * 0.09);
      const cw = halfW * (0.20 + rng() * 0.10);
      const ch = totalH * (0.28 + rng() * 0.16);
      // Soft dark ravine wash under shoulder brow
      drawSoftWash(ctx, crx + cw * 0.32, cry + ch * 0.36, cw * 0.65, ch * 0.65, 22, 34, 30, style === 'far' ? 0.10 : 0.26, 0.08);
      // Expressive organic rock-brow contour fading smoothly out at both tips
      const cGrad = ctx.createLinearGradient(crx - cw * 0.7, cry + ch * 0.18, crx + cw * 0.7, cry + ch * 0.32);
      cGrad.addColorStop(0, 'rgba(20, 28, 24, 0)');
      cGrad.addColorStop(0.32, style === 'far' ? 'rgba(34, 46, 42, 0.22)' : 'rgba(18, 26, 22, 0.48)');
      cGrad.addColorStop(0.68, style === 'far' ? 'rgba(34, 46, 42, 0.18)' : 'rgba(18, 26, 22, 0.38)');
      cGrad.addColorStop(1, 'rgba(20, 28, 24, 0)');
      ctx.strokeStyle = cGrad;
      ctx.lineWidth = style === 'far' ? 2.0 : 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(crx - cw * 0.68, cry + ch * 0.22);
      ctx.quadraticCurveTo(crx - cw * 0.08, cry - ch * 0.12, crx + cw * 0.68, cry + ch * 0.30);
      ctx.stroke();
      // Tiny moss tuft dotting the top brow of each interior granite ridge
      if (style !== 'far') {
        ctx.fillStyle = 'rgba(22, 34, 26, 0.65)';
        for (let m = 0; m < 6; m++) {
          const mu = 0.25 + m * 0.10;
          const mx = crx - cw * 0.48 + mu * cw * 0.96 + (rng() - 0.5) * 14;
          const my = cry + ch * 0.02 + Math.abs(mu - 0.5) * ch * 0.18 + (rng() - 0.5) * 8;
          ctx.beginPath(); ctx.ellipse(mx, my, 4.5 + rng() * 4.5, 2.8 + rng() * 2.4, (rng() - 0.5) * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Chiseled vertical granite fissure strokes fading gracefully into mist
    const fissures = style === 'main' ? 18 : 10;
    for (let i = 0; i < fissures; i++) {
      const fx = cx + (rng() - 0.5) * halfW * 1.25;
      const fy = peakY + totalH * (0.08 + rng() * 0.32);
      const fLen = totalH * (0.14 + rng() * 0.26);
      const fGrad = ctx.createLinearGradient(fx, fy, fx, fy + fLen);
      fGrad.addColorStop(0, style === 'far' ? 'rgba(28, 38, 34, 0.22)' : 'rgba(14, 22, 18, 0.52)');
      fGrad.addColorStop(0.75, style === 'far' ? 'rgba(28, 38, 34, 0.12)' : 'rgba(14, 22, 18, 0.28)');
      fGrad.addColorStop(1, 'rgba(14, 22, 18, 0)');
      ctx.strokeStyle = fGrad;
      ctx.lineWidth = (style === 'main' ? 2.8 : 2.0) + rng() * 2.8;
      ctx.lineCap = 'round';
      K.drawWobblyLine(ctx, fx, fy, fx + (rng() - 0.5) * 44, fy + fLen, 12, 9, seed + 40 + i * 7);
    }

    // Authentic Northern Song raindrop-cun (雨点皴) — clearly legible against lighter mineral ground!
    const cunBandH = totalH * 0.68;
    if (style !== 'far') {
      K.ink.drawRaindropCun(ctx, cx - halfW * 0.78, peakY + 24, halfW * 1.56, cunBandH, style === 'main' ? 1150 : 560, '#16211d', style === 'main' ? 0.52 : 0.38, seed + 9);
      K.ink.drawRaindropCun(ctx, cx - halfW * 0.08, peakY + 48, halfW * 0.80, cunBandH * 0.86, style === 'main' ? 580 : 240, '#101815', 0.44, seed + 17);
      K.ink.drawRaindropCun(ctx, cx - halfW * 0.64, peakY + 62, halfW * 1.24, cunBandH * 0.82, style === 'main' ? 320 : 150, '#2e5c4a', 0.30, seed + 29);
    } else {
      K.ink.drawRaindropCun(ctx, cx - halfW * 0.70, peakY + 36, halfW * 1.4, cunBandH, 280, '#364d47', 0.22, seed + 9);
    }

    // Soft billowing valley mist dissolving cliff bases seamlessly into xuan paper
    const mistG = ctx.createLinearGradient(cx, baseY - totalH * 0.46, cx, baseY + 12);
    mistG.addColorStop(0, 'rgba(239, 226, 195, 0)');
    mistG.addColorStop(0.42, 'rgba(239, 226, 195, 0.46)');
    mistG.addColorStop(0.76, 'rgba(239, 226, 195, 0.88)');
    mistG.addColorStop(1, 'rgba(239, 226, 195, 0.99)');
    ctx.fillStyle = mistG;
    ctx.fillRect(cx - halfW - 10, baseY - totalH * 0.46, halfW * 2 + 20, totalH * 0.46 + 24);
    drawMistBank(ctx, cx - halfW * 0.92, cx + halfW * 0.92, baseY - totalH * 0.26, totalH * 0.22, 7, 0.42, seed + 61);
    ctx.restore();

    // Brushed variable-ink ridge contour fading softly into valley mist
    const contourG = ctx.createLinearGradient(cx, peakY, cx, baseY - totalH * 0.24);
    contourG.addColorStop(0, style === 'far' ? 'rgba(34, 46, 42, 0.48)' : 'rgba(18, 25, 22, 0.88)');
    contourG.addColorStop(0.68, style === 'far' ? 'rgba(34, 46, 42, 0.26)' : 'rgba(20, 28, 24, 0.50)');
    contourG.addColorStop(1, 'rgba(24, 30, 27, 0)');
    ctx.strokeStyle = contourG;
    ctx.lineWidth = style === 'far' ? 2.2 : (style === 'main' ? 4.4 : 3.2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ridge[0].x, ridge[0].y);
    for (let i = 1; i < ridge.length; i++) {
      const prev = ridge[i - 1];
      const cur = ridge[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    ctx.stroke();

    // Clustered Song summit trees & moss dots (矾头苔点) hugged strictly inside cliff shoulders
    const mossCount = style === 'main' ? 84 : (style === 'mid' ? 50 : 22);
    for (let i = 0; i < mossCount; i++) {
      const idx = 8 + Math.floor(rng() * (ridge.length - 16));
      const p = ridge[idx];
      const spreadX = (rng() - 0.5) * 20;
      const spreadY = 10 + rng() * 58;
      ctx.fillStyle = rng() < 0.62 ? 'rgba(18, 30, 24, 0.80)' : 'rgba(40, 72, 50, 0.70)';
      ctx.beginPath();
      ctx.ellipse(p.x + spreadX, p.y + spreadY, 4.8 + rng() * 6.0, 2.8 + rng() * 3.4, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Natural cliff-recessed waterfall cascading smoothly over granite ledges into cloud mist (ZERO box edges or blotchy ovals!)
  function drawCliffWaterfall(ctx, x, topY, botY, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();

    // Soft feathered elliptical ravine shadow (fades smoothly to zero at top, bottom & both flanks!)
    drawSoftWash(ctx, x - 26, B.lerp(topY, botY, 0.36), 54, (botY - topY) * 0.44, 18, 30, 28, 0.36, -0.04);
    drawSoftWash(ctx, x + 32, B.lerp(topY, botY, 0.40), 50, (botY - topY) * 0.42, 16, 26, 24, 0.34, 0.05);

    // Soft feathered cascade ribbons (slightly winding S-bend between rocky ledges!)
    const drawSilkStream = (x0, y0, x1, y1, wTop, wBot, strands, alpha) => {
      for (let i = 0; i < strands; i++) {
        const u = strands === 1 ? 0 : (i / (strands - 1)) - 0.5;
        const sx0 = x0 + u * wTop + (rng() - 0.5) * 3;
        const sx1 = x1 + u * wBot + (rng() - 0.5) * 6;
        const wg = ctx.createLinearGradient(0, y0, 0, y1);
        wg.addColorStop(0, 'rgba(246, 242, 232, 0)');
        wg.addColorStop(0.16, `rgba(248, 245, 236, ${alpha})`);
        wg.addColorStop(0.84, `rgba(222, 234, 230, ${alpha * 0.85})`);
        wg.addColorStop(1, 'rgba(239, 226, 195, 0)');
        ctx.strokeStyle = wg;
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.2 + rng() * 4.2;
        ctx.beginPath();
        ctx.moveTo(sx0, y0);
        ctx.quadraticCurveTo(B.lerp(sx0, sx1, 0.5) + (rng() - 0.5) * 10, B.lerp(y0, y1, 0.5), sx1, y1);
        ctx.stroke();
      }
    };

    const tierMid = B.lerp(topY, botY, 0.48);
    drawSilkStream(x - 6, topY - 12, x + 4, tierMid + 26, 16, 28, 7, 0.82);
    // Natural bright mist spray right where the upper stream bends onto the lower chute
    drawSoftWash(ctx, x + 6, tierMid + 10, 44, 24, 248, 244, 234, 0.68, -0.05);
    drawSilkStream(x + 8, tierMid - 2, x + 2, botY + 24, 28, 46, 9, 0.80);

    // Subtle crisp ink cliff-shelf strokes tucked beside the water break
    ctx.strokeStyle = 'rgba(20, 30, 26, 0.42)';
    ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 46, tierMid + 2); ctx.quadraticCurveTo(x - 22, tierMid + 10, x - 8, tierMid + 6);
    ctx.moveTo(x + 22, tierMid + 10); ctx.quadraticCurveTo(x + 44, tierMid + 2, x + 64, tierMid + 12);
    ctx.stroke();

    // Soft expansive billowing plunge mist dissolving waterfall cleanly into valley clouds
    drawSoftWash(ctx, x + 2, botY + 8, 134, 66, 242, 235, 214, 0.86, 0);
    drawSoftWash(ctx, x + 44, botY + 22, 92, 42, 239, 226, 195, 0.72, 0);
    drawSoftWash(ctx, x - 48, botY + 24, 86, 38, 239, 226, 195, 0.66, 0);

    // Subtle winding stream emerging down behind the pine foothills
    ctx.strokeStyle = 'rgba(232, 238, 232, 0.46)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 2, botY + 26);
    ctx.bezierCurveTo(x - 38, botY + 72, x + 36, botY + 114, x - 20, botY + 168);
    ctx.stroke();

    ctx.restore();
  }

  // Authentic varied Northern Song pine needle fan cluster (radiating fine brush needles, NOT smooth ovals!)
  function drawPineNeedleCluster(ctx, x, y, radius, spread, tilt, color, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt || 0);

    // Subtle soft ink wash cushion underneath the radiating needles
    drawSoftWash(ctx, 0, -radius * 0.25, radius * 1.15, radius * 0.58, 26, 52, 42, 0.36, 0);

    const fans = 3 + Math.floor(rng() * 2);
    for (let f = 0; f < fans; f++) {
      const fx = (f - (fans - 1) * 0.5) * radius * 0.58;
      const fy = (rng() - 0.5) * radius * 0.28;
      const fr = radius * (0.68 + rng() * 0.36);
      const count = 11 + Math.floor(rng() * 5);
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const a = -Math.PI * 0.5 + (u - 0.5) * spread + (rng() - 0.5) * 0.14;
        const len = fr * (0.76 + rng() * 0.34);
        ctx.lineWidth = 1.6 + rng() * 1.6;
        ctx.globalAlpha = 0.72 + rng() * 0.26;
        ctx.beginPath();
        ctx.moveTo(fx, fy + 4);
        ctx.lineTo(fx + Math.cos(a) * len, fy + Math.sin(a) * len * 0.72);
        ctx.stroke();
      }
      // Subtle malachite highlight wash near outer fan rim
      ctx.globalAlpha = 1;
      drawSoftWash(ctx, fx, fy - fr * 0.3, fr * 0.6, fr * 0.28, 46, 86, 62, 0.30, 0);
    }
    ctx.restore();
  }

  // Unique asymmetric gnarled Song pine driven deterministically by seed
  function drawSongPine(ctx, x, y, scale, seed) {
    const rng = K.seededRandom(seed);
    const lean = (rng() < 0.5 ? -1 : 1) * (18 + rng() * 34);
    const height = 148 + rng() * 68;
    const crownX = lean + (rng() - 0.5) * 26;
    const crownY = -height;
    const ctrlX = lean * -0.55 + (rng() - 0.5) * 28;
    const ctrlY = -height * (0.48 + rng() * 0.16);
    const b1Side = lean >= 0 ? -1 : 1;
    const b2Side = -b1Side;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Gnarled trunk with bark taper
    K.ink.drawCalliLine(ctx, 0, 8, ctrlX, ctrlY, crownX, crownY, 20 + rng() * 6, 12 + rng() * 4, 5.5, '#2b2218', 0.94, seed);
    // Subtle dark bark knot strokes along trunk
    ctx.strokeStyle = 'rgba(18, 14, 10, 0.55)';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 5; k++) {
      const tk = 0.2 + k * 0.14;
      const u = 1 - tk;
      const bx = u * u * 0 + 2 * u * tk * ctrlX + tk * tk * crownX;
      const by = u * u * 8 + 2 * u * tk * ctrlY + tk * tk * crownY;
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx + 5, by + (rng() - 0.5) * 4);
      ctx.stroke();
    }

    // Lower sweeping cantilevered bough
    const b1Y = -height * (0.48 + rng() * 0.12);
    const b1X = B.lerp(0, crownX, 0.45);
    const b1TipX = b1X + b1Side * (78 + rng() * 46);
    const b1TipY = b1Y + (rng() - 0.35) * 30;
    K.ink.drawCalliLine(ctx, b1X, b1Y, b1X + b1Side * 38, b1Y - 18 + rng() * 14, b1TipX, b1TipY, 9, 5.5, 2.2, '#2b2218', 0.9, seed + 11);

    // Secondary opposite reaching bough
    const b2Y = -height * (0.68 + rng() * 0.12);
    const b2X = B.lerp(0, crownX, 0.72);
    const b2TipX = b2X + b2Side * (64 + rng() * 44);
    const b2TipY = b2Y - 8 + (rng() - 0.5) * 26;
    K.ink.drawCalliLine(ctx, b2X, b2Y, b2X + b2Side * 34, b2Y - 14, b2TipX, b2TipY, 8, 4.8, 2.0, '#2b2218', 0.9, seed + 22);

    // Optional crooked third twig on taller pines
    const b3TipX = crownX + b1Side * (46 + rng() * 34);
    const b3TipY = crownY - 14 + (rng() - 0.5) * 24;
    K.ink.drawCalliLine(ctx, crownX * 0.9, crownY + 26, crownX + b1Side * 22, crownY + 6, b3TipX, b3TipY, 5.5, 3.2, 1.6, '#2b2218', 0.85, seed + 33);

    // Layered radiating Song pine needle fans (distinct dark ink + malachite hues!)
    drawPineNeedleCluster(ctx, b1TipX, b1TipY - 4, 34 + rng() * 10, 2.3, b1Side * -0.14, '#1d3c30', seed + 41);
    drawPineNeedleCluster(ctx, b2TipX, b2TipY - 4, 31 + rng() * 10, 2.2, b2Side * -0.12, '#234a39', seed + 51);
    drawPineNeedleCluster(ctx, b3TipX, b3TipY - 4, 26 + rng() * 8, 2.0, b1Side * -0.1, '#1c382c', seed + 61);
    drawPineNeedleCluster(ctx, crownX + b2Side * 10, crownY - 6, 38 + rng() * 12, 2.45, (rng() - 0.5) * 0.18, '#1a3529', seed + 71);

    ctx.restore();
  }

  // Soft foreground rocky bank with organic mineral shading & moss dots
  function drawFoothillBank(ctx, cx, baseY, w, h, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.52, baseY + h * 0.5);
    ctx.bezierCurveTo(cx - w * 0.44, baseY - h * 0.26, cx - w * 0.22, baseY - h * 0.76, cx - w * 0.02, baseY - h * 0.58);
    ctx.bezierCurveTo(cx + w * 0.14, baseY - h * 0.90, cx + w * 0.34, baseY - h * 0.44, cx + w * 0.52, baseY + h * 0.5);
    ctx.closePath();
    const g = ctx.createLinearGradient(cx, baseY - h * 0.85, cx, baseY + h * 0.35);
    g.addColorStop(0, 'rgba(72, 92, 74, 0.48)');
    g.addColorStop(0.55, 'rgba(116, 114, 90, 0.34)');
    g.addColorStop(1, 'rgba(168, 159, 133, 0)');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.clip();
    drawSoftWash(ctx, cx - w * 0.20, baseY - h * 0.22, w * 0.34, h * 0.55, 168, 148, 108, 0.24, -0.18);
    drawSoftWash(ctx, cx + w * 0.20, baseY - h * 0.12, w * 0.30, h * 0.50, 34, 52, 44, 0.28, 0.14);
    K.ink.drawRaindropCun(ctx, cx - w * 0.44, baseY - h * 0.76, w * 0.88, h * 0.9, 110, '#1e2c26', 0.34, seed + 5);
    ctx.restore();

    // Brushed dry-ink crest line
    K.ink.drawCalliLine(ctx, cx - w * 0.42, baseY - h * 0.04, cx - w * 0.12, baseY - h * 0.70, cx + w * 0.12, baseY - h * 0.64, 1.4, 3.6, 2.0, 'rgba(28,36,30,0.48)', 0.72, seed + 12);
    K.ink.drawCalliLine(ctx, cx + w * 0.06, baseY - h * 0.62, cx + w * 0.26, baseY - h * 0.72, cx + w * 0.44, baseY - h * 0.06, 1.8, 3.4, 1.2, 'rgba(28,36,30,0.44)', 0.68, seed + 15);

    ctx.fillStyle = 'rgba(20, 32, 24, 0.68)';
    for (let i = 0; i < 20; i++) {
      const mx = cx + (rng() - 0.5) * w * 0.76;
      const my = baseY - h * (0.28 + rng() * 0.42);
      ctx.beginPath();
      ctx.ellipse(mx, my, 4.5 + rng() * 4.5, 2.6 + rng() * 2.2, (rng() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function getZoom(local) {
    const enterFar = B.easeInOutCubic(B.clamp((local - 0.85) / 0.75, 0, 1));
    const exitFar = B.easeInOutCubic(B.clamp((local - 4.4) / 0.75, 0, 1));
    return B.lerp(1.0, 0.42, enterFar * (1 - exitFar));
  }

  function extraClimbIntegral(local) {
    const a = 1.0, b = 5.0;
    if (local <= a) return 0;
    const total = B.WHEEL_R * Math.PI * 2;
    if (local >= b) return total;
    const u = (local - a) / (b - a);
    return total * (u - Math.sin(u * Math.PI * 2) / (Math.PI * 2));
  }

  function pathHeightAtLocal(local) {
    const up = B.smoothstep(1.0, 2.7, local);
    const down = B.smoothstep(4.2, 5.25, local);
    return -185 * up * (1 - down);
  }

  function drawSongPelicanBike(ctx, p) {
    ctx.save();
    const ink = '#1e1c18';
    const ochre = '#b6894b';
    const malachite = '#2f6054';
    const azurite = '#2a5a6e';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6.2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(46,93,112,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 9.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,28,24,0.72)';
      ctx.lineWidth = 1.5;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
    }
    ctx.strokeStyle = malachite;
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    R.traceChain(ctx, p); ctx.stroke();

    ctx.strokeStyle = '#8b683b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    ctx.fillStyle = '#f5eedc';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(52,100,88,0.22)';
    R.traceWingPath(ctx, p); ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    R.traceWingPath(ctx, p); ctx.stroke();

    ctx.fillStyle = '#cf9e56';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dfb76c';
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = azurite;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p.neckBase.x - 4, p.neckBase.y);
    ctx.quadraticCurveTo(p.neckBase.x - 36, p.neckBase.y - 6, p.neckBase.x - 68, p.neckBase.y + 8 + Math.sin(p.t * 8) * 6);
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = ochre;
    ctx.lineWidth = 6.2;
    ctx.stroke();
    ctx.fillStyle = ochre;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  P.scenes.register('song', {
    render(ctx, t, local, env) {
      const era = B.ERAS[4];
      const dx = env.scrollDx;

      const paper = K.ink.getXuanPaper('aged');
      ctx.save();
      ctx.translate(-dx, 0);
      K.tileAcross(ctx, paper, B.LEFT_X - 60, -40, B.PANEL_WIDTH + 120, B.LOGICAL_H + 80, dx * 0.25, 0);
      ctx.restore();

      const zoom = getZoom(local);
      const farAmt = B.clamp((1 - zoom) / 0.58, 0, 1);
      const anchorX = B.CENTER_X - dx;
      const anchorY = B.GROUND_Y;
      const extraDist = extraClimbIntegral(local);
      const climbY = pathHeightAtLocal(local);

      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.scale(zoom, zoom);
      ctx.translate(-anchorX, -anchorY);

      ctx.save();
      ctx.translate(-dx * 0.55 - extraDist * 0.28, 0);
      // Distant misty mountain range (0.45x feel)
      drawSongPeak(ctx, -1560, -680, 920, 790, 501, 'far');
      drawSongPeak(ctx, 2240, -620, 920, 820, 502, 'far');
      drawSongPeak(ctx, -380, -880, 920, 840, 503, 'mid');
      // Towering Fan Kuan central granite monolith (crown kept cleanly visible in open sky!)
      drawSongPeak(ctx, 490, -1080, 940, 960, 504, 'main');
      drawSongPeak(ctx, 1380, -840, 920, 790, 505, 'mid');

      // Cliff-anchored cascading waterfall nestled in main peak's right gorge cleft (clear of pelican beak!)
      drawCliffWaterfall(ctx, 900, -150, 540, 588);
      ctx.restore();

      // Seamless billowing valley cloud mist across mountain feet
      const valleyMist = ctx.createLinearGradient(0, 260, 0, 840);
      valleyMist.addColorStop(0, 'rgba(239, 226, 195, 0)');
      valleyMist.addColorStop(0.55, 'rgba(239, 226, 195, 0.52)');
      valleyMist.addColorStop(1, 'rgba(239, 226, 195, 0.12)');
      ctx.fillStyle = valleyMist;
      ctx.fillRect(-2600, 260, 6200, 580);
      drawMistBank(ctx, -2000, 2900, 610, 240, 14, 0.42, 599);

      // Unique gnarled Song pines spaced asymmetrically along rocky foothills
      const pathOff = -extraDist * 0.45;
      drawSongPine(ctx, -910 + pathOff, B.GROUND_Y + 58, 1.92, 515);
      drawSongPine(ctx, -330 + pathOff, B.GROUND_Y + 34, 1.56, 511);
      drawSongPine(ctx, 130 + pathOff, B.GROUND_Y + 12, 1.18, 512);
      drawSongPine(ctx, 920 + pathOff, B.GROUND_Y - 14, 1.62, 513);
      drawSongPine(ctx, 1390 + pathOff, B.GROUND_Y + 26, 1.28, 514);
      drawSongPine(ctx, 1890 + pathOff, B.GROUND_Y - 32, 2.02, 516);

      // Winding ascending blue-stone mountain path
      const pathGrad = ctx.createLinearGradient(0, B.GROUND_Y - 200, 0, 1400);
      pathGrad.addColorStop(0, '#c2b699');
      pathGrad.addColorStop(0.35, '#a89e82');
      pathGrad.addColorStop(1, '#8c8369');
      ctx.fillStyle = pathGrad;
      ctx.beginPath();
      ctx.moveTo(-2600, B.GROUND_Y + 18);
      for (let x = -2200; x <= 3400; x += 100) {
        const distFromAnchor = x - anchorX;
        const localBump = Math.exp(-Math.pow(distFromAnchor / 620, 2)) * climbY;
        ctx.lineTo(x, B.GROUND_Y + localBump);
      }
      ctx.lineTo(3600, 1950);
      ctx.lineTo(-2600, 1950);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#2b2b25';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-2600, B.GROUND_Y + 18);
      for (let x = -2200; x <= 3400; x += 100) {
        const distFromAnchor = x - anchorX;
        const localBump = Math.exp(-Math.pow(distFromAnchor / 620, 2)) * climbY;
        ctx.lineTo(x, B.GROUND_Y + localBump);
      }
      ctx.stroke();

      // Organic foreground rocky foothill banks framing left & right (no blocky wash polygons!)
      drawFoothillBank(ctx, -980 + pathOff * 0.6, 1020, 920, 240, 522);
      drawFoothillBank(ctx, 2120 + pathOff * 0.6, 980, 980, 260, 523);

      // Stone-step texture marks along the ascending path scrolling in sync with extraDist!
      ctx.strokeStyle = 'rgba(42, 44, 38, 0.42)';
      ctx.lineWidth = 3.2;
      for (let sx = -2000; sx <= 3400; sx += 110) {
        const wx = sx + pathOff;
        if (wx < -2500 || wx > 3500) continue;
        const bump = Math.exp(-Math.pow((wx - anchorX) / 620, 2)) * climbY;
        ctx.beginPath();
        ctx.moveTo(wx, B.GROUND_Y + bump + 16);
        ctx.lineTo(wx + 34, B.GROUND_Y + bump + 20);
        ctx.stroke();
      }

      const songPose = R.computePose(t, {
        shiftX: -dx,
        wheelAngleDelta: extraDist / B.WHEEL_R
      });
      const pitchAngle = farAmt > 0.05 ? -0.14 * farAmt * Math.sin(B.clamp((local - 1.0) / 3.8, 0, 1) * Math.PI) : 0;
      if (Math.abs(pitchAngle) > 0.001) {
        R.rotatePoseAround(songPose, songPose.crank.x, B.GROUND_Y, pitchAngle);
      }
      R.translatePose(songPose, 0, climbY);
      drawSongPelicanBike(ctx, songPose);

      // Graceful curved calligraphic vermilion brush pointer indicating the tiny climbing pelican (clear of beak!)
      if (farAmt > 0.25) {
        ctx.save();
        ctx.globalAlpha = farAmt;
        const ax0 = songPose.head.x + 286;
        const ay0 = songPose.head.y - 245;
        const cpx = songPose.head.x + 216;
        const cpy = songPose.head.y - 122;
        const ax1 = songPose.head.x + 150;
        const ay1 = songPose.head.y - 98;
        K.ink.drawCalliLine(ctx, ax0, ay0, cpx, cpy, ax1, ay1, 3.0, 9.5, 4.5, '#a82a20', 0.9, 555);
        // Hand-brushed soft arrowhead aligned to tangent at (ax1, ay1)
        const ang = Math.atan2(ay1 - cpy, ax1 - cpx);
        ctx.fillStyle = '#a82a20';
        ctx.beginPath();
        ctx.moveTo(ax1 - Math.cos(ang) * 2, ay1 - Math.sin(ang) * 2);
        ctx.quadraticCurveTo(
          ax1 - Math.cos(ang - 0.56) * 22, ay1 - Math.sin(ang - 0.56) * 22,
          ax1 - Math.cos(ang - 0.42) * 34, ay1 - Math.sin(ang - 0.42) * 34
        );
        ctx.lineTo(ax1 - Math.cos(ang) * 14, ay1 - Math.sin(ang) * 14);
        ctx.lineTo(ax1 - Math.cos(ang + 0.42) * 34, ay1 - Math.sin(ang + 0.42) * 34);
        ctx.quadraticCurveTo(
          ax1 - Math.cos(ang + 0.56) * 22, ay1 - Math.sin(ang + 0.56) * 22,
          ax1 - Math.cos(ang) * 2, ay1 - Math.sin(ang) * 2
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      // Screen-pinned readable rice-paper colophon caption banner placed in calm upper-right sky
      // so the towering central monolith summit rises completely unobstructed!
      ctx.save();
      ctx.translate(-dx, 0);
      if (farAmt > 0.2) {
        ctx.save();
        ctx.globalAlpha = farAmt;
        const bx = B.RIGHT_X - 510;
        const by = 44;
        ctx.fillStyle = 'rgba(241, 229, 200, 0.92)';
        ctx.strokeStyle = '#2d5753';
        ctx.lineWidth = 2.4;
        K.roundRect(ctx, bx, by, 456, 66, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1f1d18';
        ctx.font = 'bold 30px "KaiTi", "STKaiti", "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.fillText('山脚小径 · 奋力爬坡中', bx + 202, by + 44);
        K.ink.drawSeal(ctx, bx + 398, by + 13, 40, '宋画', true, 544);
        ctx.restore();
      }
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(238, 224, 192, 0.92)',
        border: '#2d5753',
        numColor: '#2d5753',
        titleColor: '#1f1d18',
        subColor: '#4c4638',
        fontZh: '"KaiTi", "STKaiti", "Noto Serif SC", serif'
      });
      ctx.restore();
    }
  });
})(window);
