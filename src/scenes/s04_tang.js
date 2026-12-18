(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawTangPalace(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = 'rgba(48, 42, 34, 0.28)';
    ctx.lineWidth = 2.2;

    // Platform
    ctx.strokeRect(-140, -18, 280, 18);
    // Lower pillars & eaves
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(i * 34, -18); ctx.lineTo(i * 34, -92); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-165, -86);
    ctx.quadraticCurveTo(-90, -110, -45, -135);
    ctx.lineTo(45, -135);
    ctx.quadraticCurveTo(90, -110, 165, -86);
    ctx.closePath();
    ctx.stroke();

    // Upper tier
    ctx.strokeRect(-72, -172, 144, 38);
    ctx.beginPath();
    ctx.moveTo(-116, -166);
    ctx.quadraticCurveTo(-48, -196, 0, -214);
    ctx.quadraticCurveTo(48, -196, 116, -166);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawWillow(ctx, x, y, t, seed) {
    ctx.save();
    ctx.translate(x, y);
    const ink = '#2d261e';
    K.ink.drawCalliLine(ctx, 0, 0, -18, -180, 24, -360, 24, 15, 7, ink, 0.55, seed);
    K.ink.drawCalliLine(ctx, 10, -240, 72, -290, 128, -320, 10, 6, 3, ink, 0.48, seed + 1);
    for (let i = 0; i < 8; i++) {
      const bx = -40 + i * 24;
      const sway = Math.sin(t * 2.2 + i * 0.8) * 14;
      K.ink.drawCalliLine(ctx, bx, -310 - Math.sin(i) * 28, bx - 16 + sway, -180, bx - 28 + sway * 1.4, -70 - (i % 3) * 35, 3, 2, 0.8, '#3f382e', 0.42, seed + i * 5);
    }
    ctx.restore();
  }

  function drawRibbon(ctx, sx, sy, len, amp, freq, phase, color, alpha, width) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    const steps = 20;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const px = sx - u * len;
      const py = sy + Math.sin(u * freq - phase) * amp * (0.25 + u * 0.85) - u * 18;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawBaimiaoPelicanBike(ctx, p, t) {
    ctx.save();
    const ink = '#1a1510';
    const paleInk = 'rgba(42, 34, 24, 0.55)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Trailing celestial cloud-ink curls behind wheels ("吴带当风")
    for (let i = 0; i < 3; i++) {
      const phase = t * 5 + i * 1.7;
      drawRibbon(ctx, p.rearAxle.x - 42, p.rearAxle.y + 42 - i * 14, 150 + i * 40, 14 + i * 4, 7, phase, '#4a3d2f', 0.25 - i * 0.05, 3.2 - i * 0.6);
    }

    // Flowing silk ribbons tied to handlebar & saddle!
    const phase = t * 6.5;
    drawRibbon(ctx, p.gripR.x - 4, p.gripR.y + 4, 260, 26, 8.5, phase, '#a83c2b', 0.72, 6);
    drawRibbon(ctx, p.gripR.x - 4, p.gripR.y + 8, 220, 20, 7.5, phase + 0.9, '#2b241c', 0.8, 3);
    drawRibbon(ctx, p.saddle.x - 10, p.saddle.y + 6, 290, 32, 9.2, phase + 0.4, '#241e18', 0.76, 5);
    drawRibbon(ctx, p.saddle.x - 10, p.saddle.y + 12, 240, 24, 6.8, phase + 1.5, '#6d5e48', 0.55, 3);

    // Pure calligraphic ink line wheels (no heavy fill!)
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = paleInk;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 10, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(26,21,16,0.68)';
      ctx.lineWidth = 1.3;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Gossamer-line bicycle frame (高古游丝描)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.6;
    R.traceBikeFrame(ctx, p);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    R.traceChain(ctx, p);
    ctx.stroke();

    // Far leg (lighter ink)
    ctx.strokeStyle = 'rgba(42,35,28,0.52)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    // Delicate silk wash inside pelican body (90% monochrome white space)
    ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
    R.traceTailPath(ctx, p); ctx.fill();
    R.tracePelicanBodyPath(ctx, p); ctx.fill();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill();
    R.tracePouchPath(ctx, p); ctx.fill();
    R.traceUpperBeakPath(ctx, p); ctx.fill();

    // Tapered calligraphic contour strokes (兰叶描!)
    K.ink.drawCalliLine(ctx, p.tailBase.x, p.tailBase.y, p.backMid.x, p.backMid.y - 4, p.neckBase.x, p.neckBase.y, 2, 5.2, 2.2, ink, 0.94, 401);
    K.ink.drawCalliLine(ctx, p.neckBase.x, p.neckBase.y, p.breast.x + 14, p.breast.y + 8, p.hip.x + 14, p.hip.y + 18, 2.2, 5.5, 1.8, ink, 0.94, 402);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    R.traceTailPath(ctx, p); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.stroke();
    R.tracePouchPath(ctx, p); ctx.stroke();
    R.traceUpperBeakPath(ctx, p); ctx.stroke();

    // Gossamer feather lines on wing & body
    ctx.fillStyle = 'rgba(252, 246, 232, 0.85)';
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(32, 26, 20, 0.7)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(p.shoulder.x - 10, p.shoulder.y + i * 7);
      ctx.quadraticCurveTo(p.wingElbowR.x - 10, p.wingElbowR.y + i * 4, p.wingElbowR.x - 38 + i * 4, p.wingElbowR.y + 2 + i * 4);
      ctx.stroke();
    }

    // Light ink tint on beak & feet only
    ctx.fillStyle = 'rgba(182, 118, 52, 0.16)';
    R.tracePouchPath(ctx, p); ctx.fill();

    // Near leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.6;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.stroke();

    // Serene Tang eye
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(p.eye.x, p.eye.y, 4.5, 2.8, -0.1, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  P.scenes.register('tang', {
    render(ctx, t, local, env) {
      const era = B.ERAS[3];
      const dx = env.scrollDx;

      // 1. Aged silk paper (熟宣/绢本) from shared ink kit
      const silk = K.ink.getXuanPaper('silk');
      K.tileAcross(ctx, silk, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // 2. FAR PARALLAX (0.4x): pale ink Tang palaces & floating auspicious clouds
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      drawTangPalace(ctx, -180, 560, 1.0);
      drawTangPalace(ctx, 500, 540, 1.25);
      drawTangPalace(ctx, 1180, 565, 1.0);

      ctx.strokeStyle = 'rgba(54, 44, 32, 0.22)';
      ctx.lineWidth = 1.8;
      for (const [cx, cy] of [[-260, 220], [180, 175], [760, 210], [1280, 185]]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cx + 60, cy - 28, cx + 115, cy - 4);
        ctx.quadraticCurveTo(cx + 165, cy - 20, cx + 210, cy + 6);
        ctx.stroke();
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): sweeping weeping willows & airborne silk streamers
      drawWillow(ctx, -80, B.GROUND_Y + 6, t, 410);
      drawWillow(ctx, 290, B.GROUND_Y + 8, t + 1.2, 420);
      drawWillow(ctx, 960, B.GROUND_Y + 4, t + 2.4, 430);
      drawWillow(ctx, 1340, B.GROUND_Y + 8, t + 0.6, 440);

      // Subtle poetic vertical inscription
      ctx.save();
      ctx.fillStyle = 'rgba(40, 32, 24, 0.62)';
      ctx.font = '26px "KaiTi", "STKaiti", "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      const line1 = '吴带当风骑千里';
      for (let i = 0; i < line1.length; i++) ctx.fillText(line1[i], 835, 150 + i * 32);
      K.ink.drawSeal(ctx, 816, 390, 38, '唐韵', false, 404);
      ctx.restore();

      // 4. ROAD (1.0x): flowing calligraphic slope-rock line
      ctx.strokeStyle = '#241e18';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      for (let x = B.LEFT_X - B.BLEED_X; x <= B.RIGHT_X + B.BLEED_X; x += 50) {
        ctx.lineTo(x, B.GROUND_Y + Math.sin(x * 0.015) * 3.5);
      }
      ctx.stroke();
      // Dry grass ink dots scrolling below road
      for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 110) {
        K.ink.drawCalliLine(ctx, x, B.GROUND_Y + 18, x + 22, B.GROUND_Y + 26, x + 52, B.GROUND_Y + 16, 1.5, 4, 0.8, '#4a3e30', 0.36, Math.abs(x));
      }

      // 5. HERO PELICAN & BIKE with billowing Tang silk ribbons!
      drawBaimiaoPelicanBike(ctx, env.pose, t);

      // 6. Screen-pinned title card & vignette
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(242, 230, 198, 0.85)',
        border: '#5c4b34',
        numColor: '#9e3526',
        titleColor: '#211a13',
        subColor: '#564734',
        fontZh: '"KaiTi", "STKaiti", "Noto Serif SC", serif'
      });
      K.drawVignette(ctx, 0.2, 0.45);
      ctx.restore();
    }
  });
})(window);
