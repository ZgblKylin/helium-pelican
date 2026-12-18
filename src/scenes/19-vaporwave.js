(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 19: Vaporwave (2010s)
  // Pink/magenta/sunset-orange/cyan gradient sky, scanlines & subtle RGB chromatic aberration.
  // Far parallax (0.4x): slatted retro sun & glowing wireframe mountains.
  // Midground (1.0x): low-poly palms, floating checkerboards & classical marble bust watching solemnly!
  // Ground: glowing neon cyan/magenta perspective grid road!
  // GAG: Bar 2 (local 2.0..3.0) TAPE-SKIP STUTTER repeats a half-beat visual loop 4x,
  //      matching the audio vaporwave slowed-tape 4x skip!

  function drawMarbleBust(ctx, x, baseY, s) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);
    // Classical pedestal
    ctx.fillStyle = '#ddd6e6';
    ctx.fillRect(-48, -90, 96, 90);
    ctx.strokeStyle = '#ff47b2'; ctx.lineWidth = 2.4; ctx.strokeRect(-48, -90, 96, 90);
    // Shoulders
    const mg = ctx.createLinearGradient(-56, -240, 56, -90);
    mg.addColorStop(0, '#f8e6f6');
    mg.addColorStop(0.5, '#c8d6f0');
    mg.addColorStop(1, '#7a68a6');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(-64, -90);
    ctx.quadraticCurveTo(-52, -148, -20, -158);
    ctx.lineTo(20, -158);
    ctx.quadraticCurveTo(52, -148, 64, -90);
    ctx.closePath(); ctx.fill();
    // Neck & head
    ctx.fillRect(-14, -190, 28, 34);
    ctx.beginPath(); ctx.ellipse(0, -222, 32, 42, 0, 0, Math.PI * 2); ctx.fill();
    // Wavy classical curls
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.arc(i * 11, -252 + Math.abs(i) * 4, 11, 0, Math.PI * 2); ctx.fill();
    }
    // Stoic blank marble eyes & nose
    ctx.strokeStyle = '#4c3e72'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -226); ctx.lineTo(-4, -226);
    ctx.moveTo(4, -226); ctx.lineTo(14, -226);
    ctx.moveTo(0, -224); ctx.lineTo(-4, -206); ctx.lineTo(4, -206);
    ctx.stroke();
    ctx.restore();
  }

  function drawLowPolyPalm(ctx, x, baseY, h, flip) {
    ctx.save();
    ctx.translate(x, baseY);
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = '#18062e';
    ctx.strokeStyle = '#00f5ff'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(-6, -h); ctx.lineTo(8, -h); ctx.lineTo(16, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const angs = [-2.6, -2.0, -1.2, -0.4, 0.25];
    for (const a of angs) {
      ctx.save();
      ctx.translate(0, -h);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(68, -22); ctx.lineTo(128, 12); ctx.lineTo(54, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawNeonRig(ctx, p, colorOverride, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha *= alpha;
    const cyan = colorOverride || '#00f5ff';
    const pink = colorOverride || '#ff47b2';
    ctx.shadowColor = cyan; ctx.shadowBlur = colorOverride ? 0 : 14;

    // Wheels
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = cyan; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = pink; ctx.lineWidth = 1.8;
      for (let i = 0; i < p.spokes.length; i += 2) {
        const a = p.spokes[i];
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(hub.x + Math.cos(a) * p.wheelR, hub.y + Math.sin(a) * p.wheelR); ctx.stroke();
      }
    }
    ctx.shadowColor = pink;
    R.drawBikeChain(ctx, p, pink, 2.5);
    R.drawBikeFrame(ctx, p, { frame: pink, frameW: 8, metal: cyan, metalW: 4.5, bar: cyan, barW: 5.5, saddle: '#24083e' });

    // Metallic chrome sunset gradient pelican!
    const pg = ctx.createLinearGradient(0, p.head.y - 30, 0, p.hip.y + 40);
    pg.addColorStop(0, '#fff2fa');
    pg.addColorStop(0.5, '#ff8ad4');
    pg.addColorStop(1, '#26d6ff');

    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = colorOverride || '#d990ff'; ctx.fill();
    ctx.strokeStyle = cyan; ctx.lineWidth = 2.8; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = colorOverride || pg; ctx.fill();
    ctx.strokeStyle = cyan; ctx.lineWidth = 3.2; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = colorOverride || '#ff47b2'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = colorOverride || '#ffbe47'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2; ctx.stroke();

    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = colorOverride || '#66289e'; ctx.fill();
    ctx.strokeStyle = cyan; ctx.lineWidth = 2.8; ctx.stroke();

    // Retro neon sunglasses visor!
    if (!colorOverride) {
      ctx.fillStyle = '#0e0420';
      ctx.fillRect(p.eye.x - 10, p.eye.y - 5, 24, 10);
      ctx.strokeStyle = '#00f5ff'; ctx.lineWidth = 2;
      ctx.strokeRect(p.eye.x - 10, p.eye.y - 5, 24, 10);
    }

    ctx.strokeStyle = pink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockNear.x, p.hockNear.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[18];
    const isThumb = !!env.thumbnail;

    // GAG: Tape-skip stutter in Bar 2 (local 2.0..3.0 repeats a 0.25s slice 4 times!)
    let stutterLocal = local;
    let glitchAmt = 0;
    if (!isThumb && local >= 2.0 && local < 3.0) {
      stutterLocal = 2.0 + ((local - 2.0) % 0.25);
      glitchAmt = 1;
    }
    const vp = isThumb ? pose : R.computePose(era.start + stutterLocal);
    R.setPoseShiftX(vp, pose._shiftX || 0);

    ctx.save();
    // Vivid vaporwave night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#120428');
    sky.addColorStop(0.38, '#461066');
    sky.addColorStop(0.72, '#d83a96');
    sky.addColorStop(1, '#ff9c47');
    ctx.fillStyle = sky;
    ctx.fillRect(-1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): Slatted giant retro sunset sun & wireframe mountains
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    const sunX = 500, sunY = 445, sunR = 235;
    ctx.save();
    const sg = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sg.addColorStop(0, '#fff07c');
    sg.addColorStop(0.5, '#ff6e7f');
    sg.addColorStop(1, '#d8289c');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
    // Iconic horizontal Venetian blind sun cuts
    ctx.fillStyle = '#3a0d54';
    for (let s = 0; s < 7; s++) {
      const sy = sunY + 24 + s * 28;
      ctx.fillRect(sunX - sunR - 10, sy, sunR * 2 + 20, 4 + s * 2.5);
    }
    ctx.restore();

    // Wireframe neon mountains along horizon (y = 590)
    const hzY = 595;
    ctx.fillStyle = '#180630';
    ctx.strokeStyle = '#ff47b2'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-1000, hzY);
    const peaks = [[-700, 440], [-360, 520], [-40, 390], [220, 510], [780, 490], [1060, 370], [1400, 470], [1800, 540]];
    for (const [mx, my] of peaks) ctx.lineTo(mx, my);
    ctx.lineTo(2000, hzY); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 2. Infinite neon cyan/magenta perspective grid ground!
    ctx.fillStyle = '#120324';
    ctx.fillRect(-1100, hzY, 3200, 440);
    ctx.strokeStyle = '#00f5ff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-1100, hzY); ctx.lineTo(2100, hzY); ctx.stroke();
    // Perspective horizontal scrolling lines
    for (let r = 1; r <= 11; r++) {
      const yy = hzY + Math.pow(r / 11, 1.9) * 410;
      ctx.strokeStyle = r % 2 === 0 ? 'rgba(255,71,178,0.65)' : 'rgba(0,245,255,0.55)';
      ctx.beginPath(); ctx.moveTo(-1100, yy); ctx.lineTo(2100, yy); ctx.stroke();
    }
    // World-locked vertical grid dividers moving cleanly at 1.0x scroll speed!
    ctx.strokeStyle = 'rgba(255, 71, 178, 0.72)'; ctx.lineWidth = 2;
    for (let x = -1200; x <= 2200; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x * 0.5 + 250, hzY);
      ctx.lineTo(x * 1.4 - 200, 1020);
      ctx.stroke();
    }
    ctx.strokeStyle = '#00f5ff'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-1100, B.GROUND_Y); ctx.lineTo(2100, B.GROUND_Y); ctx.stroke();

    // 3. Midground (1.0x): Low-poly palms & stoic classical marble bust watching silently!
    drawLowPolyPalm(ctx, -160, B.GROUND_Y - 30, 320, false);
    drawLowPolyPalm(ctx, 1140, B.GROUND_Y - 30, 340, true);
    drawMarbleBust(ctx, 845, B.GROUND_Y - 22, 1.0);

    // 4. Chromatic aberration RGB ghost split + Neon Chrome Pelican!
    if (glitchAmt > 0) {
      drawNeonRig(ctx, vp, '#ff2070', 0.42);
      ctx.save(); ctx.translate(9, -3); drawNeonRig(ctx, vp, '#00f5ff', 0.42); ctx.restore();
    }
    drawNeonRig(ctx, vp);

    // Subtle VHS scanlines & tape-skip tracking badge
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let y = 0; y < 1000; y += 6) ctx.fillRect(-1100, y, 3200, 2);

    if (glitchAmt > 0) {
      K.drawNoteTag(ctx, pose.groundCenter.x, 285, '▶ PLAY  [TAPE SKIP ×4]', {
        align: 'center', bg: 'rgba(20, 4, 42, 0.86)', border: '#00f5ff', color: '#00f5ff', size: 22,
        font: '700 22px "Consolas", monospace',
      });
    }

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(24, 6, 48, 0.86)',
      border: '#ff47b2',
      accent: '#00f5ff',
      text: '#ffe6fa',
      sub: '#00f5ff',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['19-vaporwave'] = { id: '19-vaporwave', render };
})(window);
