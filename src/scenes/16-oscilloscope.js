(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 16: 1950s CRT Vector Oscilloscope
  // WHOLE-MACHINE PINNED SCREEN!
  // Cancels stage translate(dx, 0) and uses centered pose (500, 842) so the entire oscilloscope
  // (chassis, knobs, dials, round CRT glass, phosphor grid, glowing green pelican) stays rock-solid
  // in screen center; entry & exit happen purely via sliding vertical frame clip()!
  // GAG: In Bar 2 (local 2.0..4.0), a silhouette hand reaches in and twists the frequency knob,
  //      morphing the pelican & bike into a wildly spinning LISSAJOUS figure, snapping back at local = 4.0!

  function drawPhosphorPath(ctx, p, glow) {
    const green = '#39ff14';
    ctx.save();
    ctx.strokeStyle = green;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = green;
    ctx.shadowBlur = glow || 14;
    ctx.lineWidth = 3.2;

    // Wheels
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let i = 0; i < p.spokes.length; i += 2) {
        const a = p.spokes[i];
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(hub.x + Math.cos(a) * p.wheelR, hub.y + Math.sin(a) * p.wheelR); ctx.stroke();
      }
      ctx.lineWidth = 3.2;
    }
    // Frame
    ctx.beginPath();
    ctx.moveTo(p.rearHub.x, p.rearHub.y); ctx.lineTo(p.bb.x, p.bb.y);
    ctx.lineTo(p.seatCluster.x, p.seatCluster.y); ctx.closePath();
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y); ctx.lineTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.moveTo(p.headTop.x, p.headTop.y); ctx.lineTo(p.frontHub.x, p.frontHub.y);
    ctx.moveTo(p.headTop.x, p.headTop.y); ctx.lineTo(p.stemTop.x, p.stemTop.y); ctx.lineTo(p.barGrip.x, p.barGrip.y);
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockFar.x, p.hockFar.y); ctx.lineTo(p.pFar.x, p.pFar.y);
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockNear.x, p.hockNear.y); ctx.lineTo(p.pNear.x, p.pNear.y);
    ctx.stroke();

    // Pelican wireframe outlines
    R.tracePelicanTail(ctx, p); ctx.stroke();
    R.tracePelicanBodyFull(ctx, p); ctx.stroke();
    R.tracePelicanPouch(ctx, p); ctx.stroke();
    R.tracePelicanBeak(ctx, p); ctx.stroke();
    R.tracePelicanWing(ctx, p); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 6, 0, Math.PI * 2); ctx.stroke();

    ctx.restore();
  }

  function drawLissajous(ctx, cx, cy, rx, ry, t, mix) {
    ctx.save();
    ctx.strokeStyle = '#39ff14';
    ctx.shadowColor = '#39ff14';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.5;
    const fx = 3 + Math.sin(t * 2.5) * 0.4;
    const fy = 4;
    const phase = t * 5.2;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const u = (i / 260) * Math.PI * 2;
      const x = cx + Math.sin(fx * u + phase) * rx;
      const y = cy + Math.sin(fy * u) * ry;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }

  function drawKnob(ctx, x, y, r, angle, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#1b1f1c';
    ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b756b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.rotate(angle);
    ctx.fillStyle = '#2d332d';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#dce6d8'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r + 5); ctx.stroke();
    ctx.restore();
    if (label) {
      ctx.fillStyle = '#a4c49c';
      ctx.font = '700 13px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + r + 24);
    }
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[15];
    const dx = env.scrollDx || 0;
    const cp = env.centeredPose || R.computePose(t); // Centered pose at (500, 842)!

    // Lissajous twist gag in Bar 2 (local 2.0..4.0)
    let twist = 0;
    if (!env.thumbnail) {
      if (local >= 2.0 && local < 2.25) twist = K.easeOutCubic((local - 2.0) / 0.25);
      else if (local >= 2.25 && local < 3.78) twist = 1.0;
      else if (local >= 3.78 && local < 4.0) twist = 1.0 - K.easeInOutCubic((local - 3.78) / 0.22);
    }

    ctx.save();
    // WHOLE-MACHINE PINNED: Cancel stage scrollDx so oscilloscope stays rock-solid in screen center!
    ctx.translate(-dx, 0);

    // Outer dark laboratory console frame (full bleed!)
    ctx.fillStyle = '#151916';
    ctx.fillRect(B.VIS_X_MIN - 60, -40, B.PANEL_WIDTH + 120, 1080);

    // Brushed olive-grey vintage 1950s steel instrument chassis
    const cw = 1480, ch = 920;
    const cx0 = 500 - cw * 0.5, cy0 = 40;
    const cg = ctx.createLinearGradient(cx0, cy0, cx0, cy0 + ch);
    cg.addColorStop(0, '#363d37');
    cg.addColorStop(0.5, '#262c27');
    cg.addColorStop(1, '#181c19');
    ctx.fillStyle = cg;
    K.roundRect(ctx, cx0, cy0, cw, ch, 26);
    ctx.fill();
    ctx.strokeStyle = '#606d60'; ctx.lineWidth = 4; ctx.stroke();

    // CRT Bezel & Circular Deep-Green Glass Screen centered at X = 500 (exact alignment with 15-nosferatu!)
    const crtX = 500, crtY = 500, crtR = 430;
    ctx.fillStyle = '#0d100d';
    ctx.beginPath(); ctx.arc(crtX, crtY, crtR + 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4e594e'; ctx.lineWidth = 6; ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(crtX, crtY, crtR, 0, Math.PI * 2); ctx.clip();
    // Phosphor dark green CRT background
    const screenG = ctx.createRadialGradient(crtX, crtY, 30, crtX, crtY, crtR);
    screenG.addColorStop(0, '#09240d');
    screenG.addColorStop(0.75, '#041406');
    screenG.addColorStop(1, '#010802');
    ctx.fillStyle = screenG;
    ctx.fillRect(crtX - crtR, crtY - crtR, crtR * 2, crtR * 2);

    // Precision etched graticule grid
    ctx.strokeStyle = 'rgba(57, 255, 20, 0.22)';
    ctx.lineWidth = 1.2;
    for (let x = crtX - crtR; x <= crtX + crtR; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, crtY - crtR); ctx.lineTo(x, crtY + crtR); ctx.stroke();
    }
    for (let y = crtY - crtR; y <= crtY + crtR; y += 48) {
      ctx.beginPath(); ctx.moveTo(crtX - crtR, y); ctx.lineTo(crtX + crtR, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(57, 255, 20, 0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(crtX - crtR, crtY); ctx.lineTo(crtX + crtR, crtY);
    ctx.moveTo(crtX, crtY - crtR); ctx.lineTo(crtX, crtY + crtR);
    ctx.stroke();

    // Glowing high-frequency vibrating ground scan baseline at EXACT GROUND_Y = 842!
    ctx.strokeStyle = '#39ff14';
    ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 10;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = crtX - crtR; x <= crtX + crtR; x += 12) {
      const jitter = Math.sin(x * 0.14 - t * 38) * 2.2;
      if (x === crtX - crtR) ctx.moveTo(x, B.GROUND_Y + jitter);
      else ctx.lineTo(x, B.GROUND_Y + jitter);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Fit centered pelican EXACTLY at (500, 842), scale 1.0 -> pixel-aligned with Nosferatu crossing!
    const oscScale = 1.0;
    const oscPose = R.computePose(t, { scale: oscScale });

    if (twist > 0.08) {
      // Morph into spinning Lissajous figure synced with knob turn & audio FM warp!
      drawLissajous(ctx, crtX, crtY + 18, 265 * twist + 40, 235 * twist + 30, t, twist);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - twist * 1.15);
      drawPhosphorPath(ctx, oscPose, 12);
      ctx.restore();
    } else {
      // Phosphor afterglow trail (ghost frames at t - 0.045, t - 0.09)
      for (const dt of [0.09, 0.045]) {
        const gp = R.computePose(t - dt, { scale: oscScale });
        ctx.save(); ctx.globalAlpha = 0.18; drawPhosphorPath(ctx, gp, 6); ctx.restore();
      }
      drawPhosphorPath(ctx, oscPose, 16);
    }

    // Subtle glass dome reflection
    ctx.fillStyle = 'rgba(200, 255, 200, 0.06)';
    ctx.beginPath(); ctx.ellipse(crtX - 115, crtY - 145, 175, 62, -0.52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Right control panel dials & vintage switches
    const kx = 1095;
    drawKnob(ctx, kx, 240, 44, -0.6 + twist * 2.2, 'FREQ / HZ');
    drawKnob(ctx, kx, 415, 44, 0.8 - Math.sin(t * 2) * 0.08, 'AMPLITUDE');
    drawKnob(ctx, kx, 590, 36, 0.3, 'TIME / DIV');
    // Glowing pilot power lamp
    ctx.fillStyle = '#39ff14';
    ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(kx, 740, 11, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#a4c49c';
    ctx.font = '700 14px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MODEL 1954-P · PELICAN', kx, 790);

    // GAG: Silhouette hand reaching in to twist the FREQ knob during Bar 2!
    if (local >= 1.8 && local <= 4.18 && !env.thumbnail) {
      const reach = local < 2.15 ? K.easeOutCubic((local - 1.8) / 0.35) : local > 3.85 ? 1 - K.easeInOutCubic((local - 3.85) / 0.33) : 1;
      ctx.save();
      ctx.translate(K.lerp(1440, kx + 18, reach), 255);
      ctx.fillStyle = 'rgba(10, 14, 10, 0.92)';
      ctx.strokeStyle = '#39ff14'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(460, -28); ctx.lineTo(18, -32); ctx.lineTo(-42, -16); ctx.lineTo(-42, 22); ctx.lineTo(18, 38); ctx.lineTo(460, 42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Screen-pinned Title Card (un-shifted because ctx already canceled dx!)
    K.drawTitleCard(ctx, { ...env, scrollDx: 0 }, era, {
      x: -328, y: 72,
      bg: 'rgba(3, 18, 6, 0.88)',
      border: '#39ff14',
      accent: '#39ff14',
      text: '#b8ff9e',
      sub: '#39ff14',
      zhFont: '"Source Han Mono SC", "Consolas", monospace',
      enFont: '"Consolas", monospace',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['16-oscilloscope'] = { id: '16-oscilloscope', render, pinned: true };
})(window);
