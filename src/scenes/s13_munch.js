(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawScreamingBystander(ctx, x, y, shockAmt, t) {
    // Iconic bridge bystander — calmly strolling until Bar 2 when the pelican terrifies them!
    ctx.save();
    ctx.translate(x, y);
    const shake = shockAmt > 0.2 ? Math.sin(t * 48) * 3.5 * shockAmt : 0;
    ctx.translate(shake, 0);

    // Radiating expressionist scream echo waves!
    if (shockAmt > 0.15) {
      ctx.strokeStyle = `rgba(255, 224, 102, ${shockAmt * 0.85})`;
      ctx.lineWidth = 4;
      for (let i = 1; i <= 3; i++) {
        const rr = 38 + i * 24 + Math.sin(t * 18 + i) * 6;
        ctx.beginPath();
        ctx.arc(0, -148, rr, -Math.PI * 0.85, Math.PI * 0.15);
        ctx.stroke();
      }
    }

    // Dark coat silhouette
    ctx.fillStyle = '#141720';
    ctx.strokeStyle = '#33221a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -108); ctx.bezierCurveTo(-46, -68, -42, 0, -28, 0);
    ctx.lineTo(28, 0); ctx.bezierCurveTo(42, 0, 46, -68, 24, -108);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Elongated skull-like pale face
    ctx.fillStyle = '#e5cf8e';
    ctx.beginPath();
    ctx.ellipse(0, -148, 22, 30 + shockAmt * 6, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Hands clamped to cheeks in Bar 2!
    ctx.fillStyle = '#e5cf8e';
    const handLift = B.lerp(42, 0, shockAmt);
    ctx.beginPath(); ctx.ellipse(-22, -142 + handLift, 9, 26, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(22, -142 + handLift, 9, 26, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Wide terrified eyes & gaping oval mouth!
    ctx.fillStyle = '#120d0e';
    ctx.beginPath();
    ctx.arc(-8, -158, 3.8 + shockAmt * 2.2, 0, Math.PI * 2);
    ctx.arc(8, -158, 3.8 + shockAmt * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -133, 6 + shockAmt * 4.5, 4 + shockAmt * 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawMunchPelicanBike(ctx, p, shockAmt) {
    ctx.save();
    // Slight anxious speed-lean expressionist stretch!
    const warp = Math.sin(p.t * 14) * 0.025 + shockAmt * 0.03;
    ctx.translate(p.torsoCenter.x, p.torsoCenter.y);
    ctx.transform(1, warp, -0.05, 1, 0, 0);
    ctx.translate(-p.torsoCenter.x, -p.torsoCenter.y);

    const ink = '#101218';
    const blood = '#c42e1b';
    const sulfur = '#f0be3c';
    const teal = '#265c66';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Fiery swirling wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#d95d22';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = sulfur;
      ctx.lineWidth = 2.2;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
    }

    // Frame
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = blood;
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = '#8c3c19';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    // Wavy expressive pelican body
    ctx.fillStyle = '#efe2c0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = teal;
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cc481e';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sulfur;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Near leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = '#d96926';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = '#d96926';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    // Oblivious wide deadpan eye while everyone else panics!
    ctx.fillStyle = '#fff5cf';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 3.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  P.scenes.register('munch', {
    render(ctx, t, local, env) {
      const era = B.ERAS[12];
      const dx = env.scrollDx;
      const shockAmt = B.smoothstep(1.9, 2.2, local) * (1 - B.smoothstep(3.8, 4.3, local));

      // 1. Turbulent blood-red, orange, sulfur undulating sky (0.4x parallax)
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      const bands = ['#8f1d14', '#c93818', '#e66e22', '#f2aa2e', '#d6481c', '#29485c', '#182c42'];
      for (let i = 0; i < bands.length; i++) {
        ctx.fillStyle = bands[i];
        const yBase = i * 86 - 20;
        ctx.beginPath();
        ctx.moveTo(-1100, yBase);
        for (let x = -1100; x <= 2200; x += 120) {
          const wave = Math.sin(x * 0.008 + i * 1.1 + t * (1.2 + shockAmt * 3)) * (36 + shockAmt * 18);
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(2200, 1040); ctx.lineTo(-1100, 1040); ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Dark swirling fjord water (0.5x)
      ctx.save();
      ctx.translate(-dx * 0.5, 0);
      ctx.fillStyle = '#142336';
      ctx.beginPath();
      ctx.moveTo(-1100, 560);
      for (let x = -1100; x <= 2200; x += 140) {
        ctx.lineTo(x, 540 + Math.sin(x * 0.011) * 42);
      }
      ctx.lineTo(2200, 1060); ctx.lineTo(-1100, 1060); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Diagonal Munch wooden bridge railing (1.0x world coords)
      ctx.strokeStyle = '#472512';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, 665);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, 625);
      ctx.stroke();
      ctx.strokeStyle = '#8a4822';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, 665);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, 625);
      ctx.stroke();
      // Railing posts
      ctx.strokeStyle = '#33190b';
      ctx.lineWidth = 12;
      for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 120) {
        ctx.beginPath(); ctx.moveTo(x, 645); ctx.lineTo(x, B.GROUND_Y); ctx.stroke();
      }

      // Bystander right on the bridge — screams in shock at Bar 2!
      drawScreamingBystander(ctx, 290, B.GROUND_Y - 12, shockAmt, t);
      drawScreamingBystander(ctx, 845, B.GROUND_Y - 12, shockAmt * 0.9, t + 0.3);

      // 4. ROAD (1.0x): bold ochre bridge planks with racing perspective lines
      ctx.fillStyle = '#99602a';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.strokeStyle = '#291509';
      ctx.lineWidth = 5;
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 82) {
        ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y); ctx.lineTo(x - 130, B.LOGICAL_H + 40); ctx.stroke();
      }
      ctx.strokeStyle = '#1f1006';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();

      // 5. HERO PELICAN
      drawMunchPelicanBike(ctx, env.pose, shockAmt);

      // 6. Title card
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(20, 22, 32, 0.88)',
        border: '#e66e22',
        numColor: '#f2aa2e',
        titleColor: '#fff0d6',
        subColor: '#e8c499'
      });
      ctx.restore();
    }
  });
})(window);
