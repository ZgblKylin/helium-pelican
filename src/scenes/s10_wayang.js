(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawGunungan(ctx, x, y, scale, alpha) {
    // Ornate carved Wayang Tree of Life silhouette
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha == null ? 0.55 : alpha;
    ctx.fillStyle = '#3c2614';
    ctx.beginPath();
    ctx.moveTo(0, -480);
    ctx.bezierCurveTo(60, -340, 155, -240, 142, -100);
    ctx.quadraticCurveTo(132, -18, 92, 0);
    ctx.lineTo(-92, 0);
    ctx.quadraticCurveTo(-132, -18, -142, -100);
    ctx.bezierCurveTo(-155, -240, -60, -340, 0, -480);
    ctx.closePath();
    ctx.fill();

    // Glowing backlit cutout perforations!
    ctx.fillStyle = '#f5d282';
    ctx.globalAlpha = (alpha == null ? 0.55 : alpha) * 0.7;
    ctx.beginPath(); ctx.moveTo(-4, -420); ctx.lineTo(-4, -10); ctx.lineTo(4, -10); ctx.lineTo(4, -420); ctx.fill();
    for (let i = 0; i < 6; i++) {
      const py = -80 - i * 54;
      const spread = 84 - i * 11;
      ctx.beginPath(); ctx.ellipse(-spread * 0.5, py, 14, 6, -0.45, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(spread * 0.5, py, 14, 6, 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSidePuppet(ctx, x, y, flip) {
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(32, 19, 10, 0.85)';
    // Traditional headdress crown
    ctx.beginPath();
    ctx.moveTo(-26, -290); ctx.lineTo(-8, -360); ctx.lineTo(20, -330); ctx.lineTo(14, -270);
    ctx.lineTo(36, -252); // sharp wayang nose!
    ctx.lineTo(16, -238); ctx.lineTo(44, -135); ctx.lineTo(24, -120); ctx.lineTo(36, 0); ctx.lineTo(-34, 0);
    ctx.closePath();
    ctx.fill();
    // Gold filigree cutout dots
    ctx.fillStyle = '#e7b960';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-4 + (i % 2) * 14, -210 + i * 24, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    // Manipulation rod
    ctx.strokeStyle = '#1f1209';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, 95); ctx.stroke();
    ctx.restore();
  }

  function drawBambooRod(ctx, x, yTop, yStage, pulse, key) {
    // Every rod top joint, shaft, socket, stage slot hole, and tap ripple follows x dynamically!
    ctx.save();
    // Wooden stage slot hole
    ctx.fillStyle = '#1a0e06';
    ctx.beginPath(); ctx.ellipse(x, yStage + 22, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    // Tap ripple echo ring on strong beats
    if (pulse > 0.08) {
      ctx.strokeStyle = `rgba(248, 208, 112, ${pulse * 0.7})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, yStage + 22, 12 + (1 - pulse) * 34, 4 + (1 - pulse) * 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bamboo rod shaft
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yStage + 68); ctx.stroke();
    ctx.strokeStyle = '#9e7036';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yStage + 68); ctx.stroke();

    // Joint pin at puppet attachment point
    ctx.fillStyle = '#e5b75a';
    ctx.strokeStyle = '#1d1108';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, yTop, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Bamboo node rings
    ctx.strokeStyle = '#3d2410';
    ctx.lineWidth = 2;
    const nodeY = yTop + (yStage - yTop) * 0.52 + (key % 2) * 18;
    ctx.beginPath(); ctx.moveTo(x - 4, nodeY); ctx.lineTo(x + 4, nodeY); ctx.stroke();

    // Bottom handle socket resting at lower wooden stage bar
    ctx.fillStyle = '#5c3818';
    ctx.fillRect(x - 4.5, yStage + 44, 9, 26);
    ctx.strokeStyle = '#1a0e06';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x - 4.5, yStage + 44, 9, 26);
    ctx.restore();
  }

  function drawWayangPelicanBike(ctx, p, pulse) {
    ctx.save();
    const leather = '#24140a';
    const goldEdge = '#d59d43';
    const glowHole = '#f6d68a';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // CRITICAL: Bamboo manipulation rods STRICTLY anchored to moving pose coordinates!
    // (Moves smoothly left/right with the pelican — puppeteers walk behind the screen pushing the rods!)
    drawBambooRod(ctx, p.torsoCenter.x, p.torsoCenter.y + 8, B.GROUND_Y, pulse, 1);
    drawBambooRod(ctx, p.pedalL.x, p.pedalL.y, B.GROUND_Y, pulse * 0.6, 2);
    drawBambooRod(ctx, p.pedalR.x, p.pedalR.y, B.GROUND_Y, pulse * 0.9, 3);
    drawBambooRod(ctx, p.beakTip.x - 16, p.beakTip.y + 20, B.GROUND_Y, pulse * 0.5, 4);

    // Ornate filigree wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = leather;
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = goldEdge;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = leather;
      ctx.lineWidth = 3.2;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 12);
      ctx.stroke();
      ctx.fillStyle = glowHole;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Frame
    ctx.strokeStyle = leather;
    ctx.lineWidth = 9;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = goldEdge;
    ctx.lineWidth = 1.6;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    // Far leg (translucent brown buffalo hide)
    ctx.strokeStyle = '#3d2210';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    // Leather puppet silhouette with gilded outline
    ctx.fillStyle = leather;
    ctx.strokeStyle = goldEdge;
    ctx.lineWidth = 2.4;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    // Intricate backlit lace perforation cutouts inside pelican hide!
    ctx.fillStyle = glowHole;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(p.torsoCenter.x - 32 + i * 11, p.torsoCenter.y + 8 + Math.sin(i * 1.1) * 8, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(p.beakBaseTop.x + 20 + i * 20, p.beakBaseTop.y + 6 + i * 4, 4.5, 2.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Glowing cutout eye!
    ctx.beginPath(); ctx.ellipse(p.eye.x, p.eye.y, 7.5, 4.5, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = leather;
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y, 2.2, 0, Math.PI * 2); ctx.fill();

    // Brass articulation rivet pins at shoulder, hip, knee
    for (const j of [p.shoulder, p.hip, p.kneeR, p.wingElbowR]) {
      ctx.fillStyle = '#e7bd65';
      ctx.beginPath(); ctx.arc(j.x, j.y, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // Near leg
    ctx.strokeStyle = leather;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = goldEdge;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = leather;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  P.scenes.register('wayang', {
    render(ctx, t, local, env) {
      const era = B.ERAS[9];
      const dx = env.scrollDx;

      // 1. Warm backlit white cotton screen (kelir) with oil lamp glow
      const lamp = ctx.createRadialGradient(500 - dx, 420, 60, 500 - dx, 480, 1080);
      lamp.addColorStop(0, '#fff2c7');
      lamp.addColorStop(0.42, '#f0ca7c');
      lamp.addColorStop(0.82, '#b97b38');
      lamp.addColorStop(1, '#583316');
      ctx.fillStyle = lamp;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // Subtle cotton fabric weave texture
      const cloth = K.makeGrainTile('wayang_cloth', 256, 'rgba(255,244,210,0.01)', 'rgba(84,48,18,0.045)', 'rgba(255,250,230,0.04)', 80, 1010, 'rgba(92,58,24,0.06)');
      K.tileAcross(ctx, cloth, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // 2. FAR PARALLAX (0.4x): backlit blurred Gunungan Trees of Life
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      drawGunungan(ctx, -200, B.GROUND_Y, 1.05, 0.34);
      drawGunungan(ctx, 500, B.GROUND_Y, 1.28, 0.38);
      drawGunungan(ctx, 1200, B.GROUND_Y, 1.05, 0.34);
      ctx.restore();

      // 3. MIDGROUND (1.0x): flanking carved shadow puppet spectators
      drawSidePuppet(ctx, -40, B.GROUND_Y, false);
      drawSidePuppet(ctx, 1040, B.GROUND_Y, true);
      drawSidePuppet(ctx, -380, B.GROUND_Y, false);
      drawSidePuppet(ctx, 1380, B.GROUND_Y, true);

      // 4. ROAD (1.0x): dark banana-trunk / wooden puppet stage rail (gedebog)
      ctx.fillStyle = '#331c0d';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.fillStyle = '#4c2b14';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, 16);
      // Decorative bamboo lashing pegs for crisp scroll speed feedback
      for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 84) {
        ctx.fillStyle = '#6f4220';
        ctx.fillRect(x, B.GROUND_Y + 26, 26, 6);
        ctx.fillStyle = '#1b0e05';
        ctx.beginPath(); ctx.arc(x + 13, B.GROUND_Y + 54, 4, 0, Math.PI * 2); ctx.fill();
      }

      // 5. HERO PELICAN — quantized to 10 fps inside era (blending smoothly at frame borders!)
      const qLocal = B.quantizeLocalTime(local, 10, 0.45);
      const qTime = era.start + qLocal;
      const qPose = R.computePose(qTime, { shiftX: -dx });
      const pulse = B.beatPulse(t, B.BEAT_DUR, 5.5);

      drawWayangPelicanBike(ctx, qPose, pulse);

      // 6. Screen-pinned title card & soft cotton screen vignette
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(38, 21, 10, 0.86)',
        border: '#d59d43',
        numColor: '#f5ca6d',
        titleColor: '#fff0ce',
        subColor: '#dfc085'
      });
      K.drawVignette(ctx, 0.36, 0.38);
      ctx.restore();
    }
  });
})(window);
