(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawCattle(ctx, x, y, scale, headTurnBack, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Body (Tassili red-ochre mineral wash)
    ctx.fillStyle = '#9b3d24';
    ctx.strokeStyle = '#33160d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -48, 56, 30, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pale mineral speckles (piebald cow)
    ctx.fillStyle = '#d7b382';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse((rng() - 0.5) * 70, -48 + (rng() - 0.5) * 32, 9 + rng() * 10, 7 + rng() * 7, rng(), 0, Math.PI * 2);
      ctx.fill();
    }

    // Four stick legs
    ctx.strokeStyle = '#33160d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const lx of [-36, -20, 22, 38]) {
      ctx.beginPath();
      ctx.moveTo(lx, -26);
      ctx.lineTo(lx + (rng() - 0.5) * 6, 4);
      ctx.stroke();
    }

    // Tail
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-54, -52);
    ctx.quadraticCurveTo(-72, -32, -62, -12);
    ctx.stroke();

    // Head — turned back toward the passing cyclist!
    const hx = headTurnBack ? -44 : 58;
    const hy = -68;
    ctx.fillStyle = '#9b3d24';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 18, 12, headTurnBack ? -0.35 : 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lyre horns
    ctx.strokeStyle = '#e5cfab';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - 8);
    ctx.quadraticCurveTo(hx - 24, hy - 34, hx - 10, hy - 44);
    ctx.moveTo(hx + 6, hy - 8);
    ctx.quadraticCurveTo(hx + 24, hy - 34, hx + 10, hy - 44);
    ctx.stroke();

    // Curious eye staring at pelican
    ctx.fillStyle = '#f2dec0';
    ctx.beginPath();
    ctx.arc(hx + (headTurnBack ? 5 : -4), hy - 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#200d07';
    ctx.beginPath();
    ctx.arc(hx + (headTurnBack ? 6 : -3), hy - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawHerder(ctx, x, y, lookBack, raiseArm, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#2c150c';
    ctx.fillStyle = '#2c150c';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Elongated Tassili silhouette body
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.lineTo(lookBack ? -4 : 6, -54);
    ctx.stroke();

    // Legs frozen mid-step
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, -54); ctx.lineTo(-18, -2);
    ctx.moveTo(2, -54); ctx.lineTo(18, -2);
    ctx.stroke();

    // Head looking toward cyclist
    ctx.beginPath();
    ctx.arc(lookBack ? -6 : 6, -124, 13, 0, Math.PI * 2);
    ctx.fill();

    // White feather headdress
    ctx.strokeStyle = '#efe2c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lookBack ? -2 : 4, -135);
    ctx.lineTo(lookBack ? 10 : -8, -158);
    ctx.stroke();

    // Arms (one holding spear, one pointing in disbelief!)
    ctx.strokeStyle = '#2c150c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -98);
    if (raiseArm) {
      ctx.lineTo(lookBack ? 32 : -32, -112);
    } else {
      ctx.lineTo(24, -76);
    }
    ctx.moveTo(2, -96);
    ctx.lineTo(-28, -80);
    ctx.stroke();

    // Wooden spear tilted lazily
    ctx.strokeStyle = '#532515';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-36, -162);
    ctx.lineTo(-14, 0);
    ctx.stroke();

    // Primitive stunned exclamation lines
    if (raiseArm) {
      ctx.strokeStyle = '#e5cfab';
      ctx.lineWidth = 2.2;
      const gx = lookBack ? -12 : 12;
      K.drawWobblyLine(ctx, gx, -154, gx + (lookBack ? -12 : 12), -170, 2, 4, seed);
      K.drawWobblyLine(ctx, gx + 10, -148, gx + (lookBack ? 4 : 26), -162, 2, 4, seed + 7);
    }

    ctx.restore();
  }

  function drawRockPelicanBike(ctx, p, t) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const char = '#26120b';
    const red = '#a83b22';
    const ochre = '#d89b44';
    const chalk = '#ead2a7';

    // Chunky wooden wheels with uneven mineral chalk + charcoal outline
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = char;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#73371e';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2);
      ctx.stroke();

      // Raw rough wooden spokes (8 spokes for prehistoric vibe, same angular velocity!)
      ctx.strokeStyle = '#e3c08e';
      ctx.lineWidth = 3.2;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 8);
      ctx.stroke();

      ctx.strokeStyle = char;
      ctx.lineWidth = 1.6;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 8);
      ctx.stroke();

      // Rock-carved axle dot
      ctx.fillStyle = chalk;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Timber lashed bicycle frame
    ctx.strokeStyle = char;
    ctx.lineWidth = 11;
    R.traceBikeFrame(ctx, p);
    ctx.stroke();
    ctx.strokeStyle = '#8b4726';
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p);
    ctx.stroke();
    // Vine lashing knots at joints
    ctx.fillStyle = chalk;
    for (const j of [p.seatTubeTop, p.headTubeTop, p.crank]) {
      ctx.beginPath();
      ctx.arc(j.x, j.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far leg (charcoal pigment)
    ctx.strokeStyle = '#4e1e11';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y);
    ctx.lineTo(p.kneeL.x, p.kneeL.y);
    ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();
    ctx.fillStyle = '#4e1e11';
    R.traceWebbedFoot(ctx, p.pedalL, p.toeL, p.heelL);
    ctx.fill();

    // Mineral-filled pelican silhouette with jittery pigment edges
    ctx.fillStyle = chalk;
    ctx.strokeStyle = char;
    ctx.lineWidth = 4.2;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    // Red-ochre painted body stripes & speckles (Tassili mineral body paint)
    ctx.save();
    R.tracePelicanBodyPath(ctx, p);
    ctx.clip();
    ctx.fillStyle = red;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(p.torsoCenter.x - 10, p.torsoCenter.y + 30, 58, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ochre;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(p.torsoCenter.x - 36 + i * 11, p.torsoCenter.y - 6 + Math.sin(i * 1.3) * 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Pouch & beak
    ctx.fillStyle = red;
    ctx.strokeStyle = char;
    ctx.lineWidth = 3.8;
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ochre;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Eye (chalk ring + charcoal dot)
    ctx.fillStyle = chalk;
    ctx.beginPath();
    ctx.arc(p.eye.x, p.eye.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = char;
    ctx.beginPath();
    ctx.arc(p.eye.x + 1.5, p.eye.y, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Near leg & webbed foot
    ctx.strokeStyle = char;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y);
    ctx.lineTo(p.kneeR.x, p.kneeR.y);
    ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = red;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = red;
    ctx.strokeStyle = char;
    ctx.lineWidth = 2.6;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill();
    ctx.stroke();

    // Wing with primitive feather marks
    ctx.fillStyle = '#d9b584';
    ctx.strokeStyle = char;
    ctx.lineWidth = 3.8;
    R.traceWingPath(ctx, p);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = red;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(p.shoulder.x - 16, p.shoulder.y + 4);
    ctx.lineTo(p.wingElbowR.x - 24, p.wingElbowR.y + 8);
    ctx.stroke();

    // Subtle mineral stipple dust kicking off rear wheel
    const rng = K.seededRandom(1009);
    ctx.fillStyle = 'rgba(218, 162, 92, 0.55)';
    for (let i = 0; i < 6; i++) {
      const phase = ((t * 2.5 + i * 0.17) % 1);
      const dx = p.rearAxle.x - 36 - phase * 92;
      const dy = B.GROUND_Y - 8 - Math.sin(phase * Math.PI) * (16 + rng() * 24);
      ctx.globalAlpha = (1 - phase) * 0.6;
      ctx.beginPath();
      ctx.arc(dx, dy, 3 + phase * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  P.scenes.register('sahara', {
    render(ctx, t, local, env) {
      const era = B.ERAS[0];
      const dx = env.scrollDx;

      // 1. Sandstone cave wall backdrop (tiled in world coords for crisp scrolling)
      const rockTex = K.bakeCanvas('sahara_wall', 640, 640, (rc, w, h) => {
        const g = K.makeGrainTile('sahara_grain', 640, '#c4834b', 'rgba(84,38,16,0.14)', 'rgba(245,212,158,0.12)', 45, 111, 'rgba(70,32,14,0.15)');
        rc.drawImage(g, 0, 0);
        // Geological rock strata bands
        const rng = K.seededRandom(112);
        for (let y = 0; y < h; y += 36) {
          rc.fillStyle = y % 72 === 0 ? 'rgba(98,46,22,0.09)' : 'rgba(242,196,130,0.07)';
          rc.fillRect(0, y + (rng() - 0.5) * 10, w, 14 + rng() * 14);
        }
        // Weathered fissures & cracks
        rc.strokeStyle = 'rgba(54,24,10,0.28)';
        for (let i = 0; i < 8; i++) {
          rc.lineWidth = 1 + rng() * 2.2;
          K.drawWobblyLine(rc, rng() * w, rng() * h, rng() * w, rng() * h, 18, 12, 120 + i);
        }
      });
      K.tileAcross(ctx, rockTex, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // Warm torchlight radial glow behind wall (subtle flicker)
      const flick = 0.06 * Math.sin(t * 7.2) + 0.04 * Math.sin(t * 13.5);
      const torchG = ctx.createRadialGradient(500 - dx, 480, 120, 500 - dx, 500, 1150);
      torchG.addColorStop(0, `rgba(255, 214, 142, ${0.18 + flick})`);
      torchG.addColorStop(0.65, 'rgba(130, 54, 18, 0.05)');
      torchG.addColorStop(1, 'rgba(38, 15, 6, 0.55)');
      ctx.fillStyle = torchG;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // 2. FAR PARALLAX LAYER (0.4x screen speed, wide bleed)
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      // Faded solar spiral totems & ancient rock arches
      ctx.globalAlpha = 0.42;
      for (const sx of [-420, 260, 920, 1560]) {
        ctx.strokeStyle = '#7e2f19';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.25) {
          const r = 10 + a * 6.5;
          const px = sx + Math.cos(a) * r;
          const py = 260 + Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Radiating solar ticks
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          K.drawWobblyLine(ctx, sx + Math.cos(a) * 118, 260 + Math.sin(a) * 118, sx + Math.cos(a) * 144, 260 + Math.sin(a) * 144, 3, 4, sx + i);
        }
      }
      // Subtle distant handprints (pigment blow stencils)
      for (const [hx, hy] of [[-120, 390], [640, 190], [1160, 320]]) {
        ctx.fillStyle = 'rgba(130, 38, 18, 0.35)';
        ctx.beginPath();
        ctx.arc(hx, hy, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(202, 134, 72, 0.6)';
        ctx.beginPath();
        ctx.ellipse(hx, hy + 4, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Distant cave ridge shadows (0.5x parallax)
      ctx.save();
      ctx.translate(-dx * 0.5, 0);
      ctx.fillStyle = 'rgba(84, 36, 17, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-1100, 740);
      for (let x = -1100; x <= 2100; x += 90) {
        ctx.lineTo(x, 540 + Math.sin(x * 0.005) * 65 + Math.cos(x * 0.013) * 28);
      }
      ctx.lineTo(2100, 1040);
      ctx.lineTo(-1100, 1040);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. MIDGROUND LAYER (1.0x world coords) — stunned herders & cows turning heads to watch!
      const cyclistX = env.pose.torsoCenter.x;
      drawCattle(ctx, 180, B.GROUND_Y - 12, 1.05, cyclistX < 180, 101);
      drawCattle(ctx, 790, B.GROUND_Y - 10, 1.15, cyclistX > 790 ? false : true, 102);
      drawCattle(ctx, 1180, B.GROUND_Y - 14, 0.96, true, 103);
      drawHerder(ctx, 50, B.GROUND_Y - 4, cyclistX > 50, true, 151);
      drawHerder(ctx, 320, B.GROUND_Y - 6, cyclistX < 320, local > 1.8 && local < 4.5, 152);
      drawHerder(ctx, 940, B.GROUND_Y - 4, true, true, 153);
      drawHerder(ctx, -180, B.GROUND_Y - 4, true, false, 154);

      // 4. ROAD LAYER (1.0x world coords) — undulating iron-oxide ochre ledge
      ctx.fillStyle = '#6f3219';
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y + 4);
      for (let x = B.LEFT_X - B.BLEED_X; x <= B.RIGHT_X + B.BLEED_X; x += 60) {
        ctx.lineTo(x, B.GROUND_Y + Math.sin(x * 0.021) * 3.5);
      }
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.LOGICAL_H + 60);
      ctx.lineTo(B.LEFT_X - B.BLEED_X, B.LOGICAL_H + 60);
      ctx.closePath();
      ctx.fill();

      // Mineral dust strokes on road to make scrolling speed super legible
      const rngR = K.seededRandom(199);
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 72) {
        ctx.fillStyle = rngR() < 0.5 ? '#c77c3e' : '#3a180c';
        ctx.beginPath();
        ctx.ellipse(x + (rngR() - 0.5) * 20, B.GROUND_Y + 26 + rngR() * 68, 12 + rngR() * 24, 3 + rngR() * 5, (rngR() - 0.5) * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#2d1208';
      ctx.lineWidth = 4.5;
      K.drawWobblyLine(ctx, B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.RIGHT_X + B.BLEED_X, B.GROUND_Y, 3, 46, 177);

      // 5. HERO PELICAN & BIKE (centered on screen via env.pose)
      // Subtle wall shadow directly under wheels
      ctx.save();
      ctx.fillStyle = 'rgba(34, 12, 6, 0.34)';
      ctx.beginPath();
      ctx.ellipse(env.pose.crank.x + 8, B.GROUND_Y + 6, 152, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawRockPelicanBike(ctx, env.pose, t);

      // 6. Screen-pinned title card & subtle vignette
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(42, 19, 10, 0.78)',
        border: 'rgba(232, 184, 108, 0.72)',
        numColor: '#f0b65a',
        titleColor: '#fae8c8',
        subColor: '#e0bc87'
      });
      K.drawVignette(ctx, 0.32, 0.42);
      ctx.restore();
    }
  });
})(window);
