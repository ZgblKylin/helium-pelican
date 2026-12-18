(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 10: Javanese Shadow Puppetry — Wayang Kulit (c. 1800 CE)
  // Warm oil-lamp backlit cotton screen with deterministic vignette & flame shimmer.
  // Dark perforated leather filigree cutouts with translucent amber pinholes.
  // Internal animation quantized to ~10 fps (smoothing back to continuous near frame boundaries!).
  // CRITICAL: ALL bamboo manipulation rods (top joint pin, bottom handle, wooden stage rail socket slot,
  //           and tap glow ring) MUST track the centered pelican's moving pose coordinates horizontally!
  //           (Never hardcode rod bottoms to scene center causing skewed diagonal stretching!)

  function drawGunungan(ctx, x, y, s) {
    // Iconic carved leaf-shaped Tree of Life (Gunungan) silhouette
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(42, 24, 10, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, -480);
    ctx.bezierCurveTo(180, -320, 210, -140, 140, 0);
    ctx.lineTo(-140, 0);
    ctx.bezierCurveTo(-210, -140, -180, -320, 0, -480);
    ctx.closePath(); ctx.fill();
    // Glowing filigree perforations letting oil-lamp light shine through!
    ctx.fillStyle = 'rgba(248, 212, 124, 0.56)';
    for (let i = 0; i < 9; i++) {
      const yy = -60 - i * 44;
      const w = (1 - i / 10) * 90;
      ctx.beginPath(); ctx.arc(-w * 0.55, yy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.55, yy, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillRect(-5, -390, 10, 390);
    ctx.restore();
  }

  function drawFiligreeDots(ctx, pts, r, color) {
    ctx.fillStyle = color || '#f4cb70';
    for (const [x, y] of pts) {
      ctx.beginPath(); ctx.arc(x, y, r || 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawWayangRod(ctx, topX, topY, bottomX, stageY, glowPhase) {
    ctx.save();
    // Bamboo manipulation rod pinned strictly beneath its joint and going STRAIGHT down into the wood stage slot!
    ctx.strokeStyle = '#1b0f06'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(bottomX, stageY + 120); ctx.stroke();
    ctx.strokeStyle = '#8b5318'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(topX, topY); ctx.lineTo(bottomX, stageY + 120); ctx.stroke();
    // Brass joint pin at top
    ctx.fillStyle = '#e8a23d';
    ctx.beginPath(); ctx.arc(topX, topY, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1b0f06'; ctx.lineWidth = 1.6; ctx.stroke();
    // Stage rail slot hole & tap echo ring moving right along with the rod!
    ctx.fillStyle = '#120803';
    ctx.beginPath(); ctx.ellipse(bottomX, stageY + 6, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (glowPhase > 0.05) {
      ctx.strokeStyle = `rgba(248, 204, 106, ${glowPhase * 0.7})`;
      ctx.lineWidth = 2.2;
      const rr = 14 + (1 - glowPhase) * 26;
      ctx.beginPath(); ctx.ellipse(bottomX, stageY + 6, rr, rr * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[9];
    const dx = env.scrollDx || 0;

    // Quantize internal shadow-puppet animation to 10 fps (smoothing back near frame edges!)
    const qLocal = env.thumbnail ? 3.0 : B.quantizeLocal(local, 10, 0.35);
    const qT = era.start + qLocal;
    const qp = R.computePose(qT);
    R.setPoseShiftX(qp, pose._shiftX || 0);
    const beatTap = B.beatPulse(t, 9);

    ctx.save();
    // Warm backlit cotton screen (full bleed across scroll extremes)
    const screenGrad = ctx.createRadialGradient(500 - dx, 420, 60, 500 - dx, 520, 1280);
    const flicker = Math.sin(t * 17) * 0.02 + Math.cos(t * 23) * 0.015;
    screenGrad.addColorStop(0, `rgba(255, 226, 144, ${0.98 + flicker})`);
    screenGrad.addColorStop(0.55, '#e8a846');
    screenGrad.addColorStop(1, '#6f3c10');
    ctx.fillStyle = screenGrad;
    ctx.fillRect(-1100, -40, 3200, 1080);

    // Subtle woven cotton screen texture
    const cloth = K.makeGrainTile('wayang-cotton', 512, {
      base: 'rgba(255,255,255,0)',
      dark: 'rgba(85, 48, 12, 0.08)',
      light: 'rgba(255, 240, 185, 0.08)',
      specks: 1800,
      fibers: 260,
      seed: 'wayang-cloth',
    });
    K.fillTiled(ctx, cloth, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): ornate Gunungan Trees of Life glowing behind screen
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawGunungan(ctx, -180, B.GROUND_Y, 0.88);
    drawGunungan(ctx, 500, B.GROUND_Y, 1.15);
    drawGunungan(ctx, 1180, B.GROUND_Y, 0.9);
    ctx.restore();

    // 2. Midground (1.0x): flanking carved shadow puppets hanging on screen sides
    for (const sx of [-210, 1090]) {
      ctx.save();
      ctx.translate(sx, B.GROUND_Y - 12);
      ctx.fillStyle = '#241408';
      ctx.beginPath();
      ctx.moveTo(-28, 0); ctx.lineTo(-22, -190); ctx.lineTo(0, -256); ctx.lineTo(22, -190); ctx.lineTo(28, 0);
      ctx.closePath(); ctx.fill();
      // Pointed wayang crown silhouette
      ctx.fillStyle = '#f4cb70';
      ctx.beginPath(); ctx.arc(0, -185, 5, 0, Math.PI * 2); ctx.fill();
      drawFiligreeDots(ctx, [[-8, -110], [8, -110], [0, -86], [-10, -56], [10, -56]], 3, '#f4cb70');
      ctx.restore();
    }

    // 3. CRITICAL: Bamboo manipulation rods dynamically tracking `qp` horizontally!
    // Each rod hangs straight from its puppet joint down into the sliding wooden stage slot directly below!
    drawWayangRod(ctx, qp.rearHub.x, qp.rearHub.y, qp.rearHub.x, B.GROUND_Y, 0);
    drawWayangRod(ctx, qp.torso.x, qp.torso.y + 18, qp.torso.x, B.GROUND_Y, beatTap);
    drawWayangRod(ctx, qp.pNear.x, qp.pNear.y, qp.pNear.x, B.GROUND_Y, beatTap * 0.65);
    drawWayangRod(ctx, qp.frontHub.x, qp.frontHub.y, qp.frontHub.x, B.GROUND_Y, 0);

    // 4. Wayang Kulit Perforated Leather Pelican & Bike (using quantized pose `qp`!)
    const leather = '#231307';
    const goldEdge = '#c4832c';
    ctx.save();

    // Far crank & leg
    ctx.strokeStyle = '#3d210d'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(qp.bb.x, qp.bb.y); ctx.lineTo(qp.pFar.x, qp.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, qp.hip, qp.hockFar, qp.pFar, qp.footAngleFar, {
      color: '#472710', outline: leather, outlineW: 2.2, scale: qp.scale, thighColor: '#2c1709',
    });

    // Ornate carved shadow-puppet wheels
    R.drawWheel(ctx, qp.rearHub, qp.wheelR, qp.spokes, { tire: leather, tireW: 11, rim: goldEdge, rimW: 3, spoke: leather, spokeW: 2.4, hub: '#e8a23d', hubR: 9 });
    R.drawWheel(ctx, qp.frontHub, qp.wheelR, qp.spokes, { tire: leather, tireW: 11, rim: goldEdge, rimW: 3, spoke: leather, spokeW: 2.4, hub: '#e8a23d', hubR: 9 });
    R.drawBikeChain(ctx, qp, leather, 3);
    R.drawBikeFrame(ctx, qp, { frame: leather, frameW: 9, metal: goldEdge, metalW: 4.5, bar: leather, barW: 6.5, saddle: leather });

    // Elongated ornamental Wayang pelican silhouette + glowing pin-prick filigree!
    R.tracePelicanTail(ctx, qp);
    ctx.fillStyle = leather; ctx.fill();
    ctx.strokeStyle = goldEdge; ctx.lineWidth = 2; ctx.stroke();

    R.tracePelicanBodyFull(ctx, qp);
    ctx.fillStyle = leather; ctx.fill();
    ctx.strokeStyle = goldEdge; ctx.lineWidth = 2.2; ctx.stroke();

    R.tracePelicanPouch(ctx, qp);
    ctx.fillStyle = '#3d1e0a'; ctx.fill();
    ctx.strokeStyle = goldEdge; ctx.lineWidth = 2; ctx.stroke();
    R.tracePelicanBeak(ctx, qp);
    ctx.fillStyle = leather; ctx.fill();
    ctx.strokeStyle = goldEdge; ctx.lineWidth = 2; ctx.stroke();

    // Filigree lacework light holes punched right through torso & wing!
    drawFiligreeDots(ctx, [
      [qp.torso.x - 18, qp.torso.y], [qp.torso.x, qp.torso.y - 12], [qp.torso.x + 18, qp.torso.y],
      [qp.torso.x, qp.torso.y + 12], [qp.neckMid1.x - 6, qp.neckMid1.y], [qp.neckMid2.x - 4, qp.neckMid2.y],
      [qp.pouchMid.x - 12, qp.pouchMid.y - 18], [qp.pouchMid.x + 12, qp.pouchMid.y - 18],
      [qp.wingBack.x + 28, qp.torso.y - 6], [qp.wingBack.x + 52, qp.torso.y + 8],
    ], 3.2, '#f8d27a');

    // Glowing carved eye cutout
    ctx.fillStyle = '#fbe18c';
    ctx.beginPath(); ctx.ellipse(qp.eye.x, qp.eye.y, 7.5, 4.5, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = leather;
    ctx.beginPath(); ctx.arc(qp.eye.x + 1, qp.eye.y, 2.5, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    ctx.strokeStyle = leather; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(qp.bb.x, qp.bb.y); ctx.lineTo(qp.pNear.x, qp.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, qp.hip, qp.hockNear, qp.pNear, qp.footAngleNear, {
      color: leather, outline: goldEdge, outlineW: 1.8, scale: qp.scale, thighColor: leather,
    });
    ctx.restore();

    // 5. Dark wooden Wayang banana-trunk stage rail at bottom (gedebog)
    ctx.fillStyle = '#1b0f06';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 180);
    ctx.fillStyle = '#5c3412';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 12);
    // Subtle decorative brass tacks showing scrolling speed!
    ctx.fillStyle = '#c4832c';
    for (let x = -1000; x <= 2000; x += 80) {
      ctx.beginPath(); ctx.arc(x, B.GROUND_Y + 34, 4, 0, Math.PI * 2); ctx.fill();
    }

    K.vignette(ctx, -1000, -40, 3000, 1080, 'rgba(32, 16, 4, 0.52)');

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(28, 15, 6, 0.86)',
      border: '#e8a23d',
      accent: '#f4cf7a',
      text: '#fae6b0',
      sub: '#dfb264',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['10-wayang'] = { id: '10-wayang', render };
})(window);
