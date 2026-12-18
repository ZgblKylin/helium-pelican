(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawFretBorder(ctx, y, h) {
    ctx.save();
    ctx.fillStyle = '#131312';
    ctx.fillRect(B.LEFT_X - B.BLEED_X, y, B.PANEL_WIDTH + B.BLEED_X * 2, h);
    ctx.strokeStyle = '#dfdbd0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(B.LEFT_X - B.BLEED_X, y + 6);
    ctx.lineTo(B.RIGHT_X + B.BLEED_X, y + 6);
    ctx.moveTo(B.LEFT_X - B.BLEED_X, y + h - 6);
    ctx.lineTo(B.RIGHT_X + B.BLEED_X, y + h - 6);
    ctx.stroke();

    // Han huiwen (回纹) fret squares
    ctx.lineWidth = 2.4;
    for (let x = B.LEFT_X - 540; x < B.RIGHT_X + 540; x += 64) {
      const cy = y + 16;
      const s = h - 32;
      ctx.strokeRect(x, cy, 46, s);
      ctx.strokeRect(x + 9, cy + 9, 28, s - 18);
      ctx.beginPath();
      ctx.moveTo(x + 17, cy + s * 0.5);
      ctx.lineTo(x + 29, cy + s * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHanChariot(ctx, x, y, scale, t) {
    // Bas-relief stone rubbing horse & chariot (白底黑阴刻线条 in black rubbing)
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const ink = '#e6e2d5';
    const shade = 'rgba(220, 215, 200, 0.22)';

    // Canopy chariot
    ctx.fillStyle = ink;
    ctx.strokeStyle = '#141413';
    ctx.lineWidth = 2;
    // Wheel
    ctx.beginPath(); ctx.arc(-40, -56, 48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#161614'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-40, -56, 36, 0, Math.PI * 2); ctx.stroke();
    const ang = t * 2.2;
    for (let i = 0; i < 12; i++) {
      const a = ang + (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(-40, -56); ctx.lineTo(-40 + Math.cos(a) * 38, -56 + Math.sin(a) * 38); ctx.stroke();
    }
    // Carriage box + umbrella canopy
    ctx.fillStyle = ink;
    ctx.fillRect(-78, -118, 72, 48);
    ctx.strokeRect(-42, -210, 6, 94);
    ctx.beginPath();
    ctx.moveTo(-110, -196);
    ctx.quadraticCurveTo(-40, -242, 30, -196);
    ctx.closePath();
    ctx.fill();
    // Official silhouette seated
    ctx.fillRect(-56, -158, 28, 42);
    ctx.beginPath(); ctx.arc(-42, -168, 12, 0, Math.PI * 2); ctx.fill();

    // Shaft connecting to Han steed
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-6, -86); ctx.lineTo(78, -94); ctx.stroke();

    // High-stepping Han horse
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(106, -98, 52, 26, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Arched neck & head
    ctx.beginPath();
    ctx.moveTo(142, -108); ctx.lineTo(166, -166); ctx.lineTo(198, -150); ctx.lineTo(186, -134); ctx.lineTo(166, -138); ctx.lineTo(148, -82); ctx.closePath();
    ctx.fill();
    // Energetic horse legs
    const lift = Math.sin(t * 6.28) * 10;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(74, -84); ctx.lineTo(54, -40); ctx.lineTo(44, -2);
    ctx.moveTo(92, -84); ctx.lineTo(86, -38); ctx.lineTo(96, -2 + lift * 0.5);
    ctx.moveTo(132, -84); ctx.lineTo(156, -48); ctx.lineTo(174, -14 - lift);
    ctx.moveTo(144, -88); ctx.lineTo(152, -40); ctx.lineTo(148, -2);
    ctx.stroke();

    // Chisel grain texture on solid rubbing
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(110, -98, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGuard(ctx, x, y, lookBack) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#e2ddd0';
    ctx.strokeStyle = '#151514';
    ctx.lineWidth = 2;
    // Ceremonial robe
    ctx.beginPath();
    ctx.moveTo(-18, -110); ctx.lineTo(18, -110); ctx.lineTo(26, 0); ctx.lineTo(-26, 0); ctx.closePath();
    ctx.fill();
    // Official hat
    ctx.beginPath();
    ctx.arc(lookBack ? -3 : 3, -126, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-14, -142, 28, 8);
    // Halberd
    ctx.strokeStyle = '#e2ddd0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lookBack ? -26 : 26, -185);
    ctx.lineTo(lookBack ? -26 : 26, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lookBack ? -26 : 26, -158);
    ctx.lineTo(lookBack ? -44 : 44, -150);
    ctx.stroke();
    // Subtle carved white eye lines
    ctx.fillStyle = '#151514';
    ctx.fillRect(lookBack ? -8 : 4, -129, 4, 3);
    ctx.restore();
  }

  function drawRubbingPelicanBike(ctx, p) {
    ctx.save();
    const white = '#ece8dc';
    const stoneDark = '#151514';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Solid white-rubbed wheels with black intaglio carved spokes & short hatching
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = white;
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = stoneDark;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();

      ctx.strokeStyle = white;
      ctx.lineWidth = 2.4;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 7, p.wheelAngle, 16);
      ctx.stroke();
      ctx.fillStyle = white;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 7, 0, Math.PI * 2); ctx.fill();
    }

    // Chiseled Han bronze-style frame
    ctx.strokeStyle = white;
    ctx.lineWidth = 7.5;
    R.traceBikeFrame(ctx, p);
    ctx.stroke();
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 1.6;
    R.traceChain(ctx, p);
    ctx.stroke();
    ctx.strokeStyle = white;
    ctx.lineWidth = 2.2;
    R.traceChain(ctx, p);
    ctx.stroke();

    // Far leg
    ctx.strokeStyle = 'rgba(220,215,202,0.72)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    // Main carved silhouette filled in pale rubbing chalk with sharp black carved feather lines!
    ctx.fillStyle = white;
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 2.6;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    // Carved intaglio feather striations (阴刻短斜细纹)
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const fx = p.torsoCenter.x - 36 + i * 9;
      ctx.beginPath();
      ctx.moveTo(fx, p.torsoCenter.y + 8);
      ctx.lineTo(fx - 10, p.torsoCenter.y + 24);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(p.wingElbowR.x - 6 - i * 6, p.wingElbowR.y - 2);
      ctx.lineTo(p.wingElbowR.x - 22 - i * 5, p.wingElbowR.y + 11);
      ctx.stroke();
    }

    // Incised stone eye
    ctx.fillStyle = stoneDark;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = white;
    ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y - 1, 1.8, 0, Math.PI * 2); ctx.fill();

    // Near leg & foot
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = white;
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.fillStyle = white;
    ctx.strokeStyle = stoneDark;
    ctx.lineWidth = 2;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  P.scenes.register('han', {
    render(ctx, t, local, env) {
      const era = B.ERAS[2];
      const dx = env.scrollDx;

      // 1. Shared ink toolkit rubbing paper texture (black stone rubbing)
      const paper = K.ink.getXuanPaper('rubbing');
      K.tileAcross(ctx, paper, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // Subtle stone chisel & pounding hammer marks texture
      const rng = K.seededRandom(303);
      ctx.save();
      ctx.fillStyle = 'rgba(225, 220, 206, 0.045)';
      for (let i = 0; i < 60; i++) {
        ctx.fillRect(B.LEFT_X - 400 + rng() * 2600, 90 + rng() * 820, 6 + rng() * 26, 2 + rng() * 3);
      }
      ctx.restore();

      // 2. FAR PARALLAX (0.4x): incised cloud curls & flying cranes
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      ctx.strokeStyle = 'rgba(232, 228, 214, 0.42)';
      ctx.lineWidth = 3;
      for (let x = -480; x < 1700; x += 280) {
        const cy = 220 + Math.sin(x * 0.01) * 38;
        ctx.beginPath();
        ctx.moveTo(x, cy);
        ctx.bezierCurveTo(x + 60, cy - 36, x + 130, cy + 16, x + 190, cy - 12);
        ctx.arc(x + 206, cy - 12, 16, Math.PI, Math.PI * 2.8);
        ctx.stroke();

        // Stylized flying bird
        ctx.beginPath();
        ctx.moveTo(x + 90, cy - 64);
        ctx.quadraticCurveTo(x + 112, cy - 82, x + 126, cy - 64);
        ctx.quadraticCurveTo(x + 140, cy - 82, x + 162, cy - 64);
        ctx.stroke();
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): solemn Han chariot procession with pelican casually mixed in!
      drawHanChariot(ctx, 90, B.GROUND_Y - 2, 0.92, t);
      drawHanChariot(ctx, 980, B.GROUND_Y - 2, 0.92, t);
      drawGuard(ctx, -180, B.GROUND_Y - 2, false);
      drawGuard(ctx, 290, B.GROUND_Y - 2, true);
      drawGuard(ctx, 730, B.GROUND_Y - 2, true);
      drawGuard(ctx, 1210, B.GROUND_Y - 2, true);

      // Subtle vertical rubbing stone inscription "车马出行图 · 混入一鸟"
      ctx.save();
      ctx.fillStyle = 'rgba(232, 228, 214, 0.65)';
      ctx.font = 'bold 26px "STSong", "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      const note = '汉代车马出行图';
      for (let i = 0; i < note.length; i++) {
        ctx.fillText(note[i], 510, 195 + i * 32);
      }
      ctx.restore();

      // 4. ROAD (1.0x): chiseled horizontal stone dividing register line
      ctx.fillStyle = '#141413';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.strokeStyle = '#ece8dc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y + 3);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y + 3);
      ctx.stroke();

      // Incised chevron frieze along ground slab
      ctx.strokeStyle = 'rgba(230,226,214,0.45)';
      ctx.lineWidth = 2.4;
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, B.GROUND_Y + 42);
        ctx.lineTo(x + 32, B.GROUND_Y + 14);
        ctx.lineTo(x + 64, B.GROUND_Y + 42);
        ctx.stroke();
      }

      // 5. Top & bottom Han fretwork borders
      drawFretBorder(ctx, 0, 74);
      drawFretBorder(ctx, B.LOGICAL_H - 74, 74);

      // 6. HERO STONE-RUBBED PELICAN & BIKE
      drawRubbingPelicanBike(ctx, env.pose);

      // 7. Title card & vermilion collector seal
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        y: 92,
        bg: 'rgba(18, 18, 16, 0.88)',
        border: '#dfdbd0',
        numColor: '#ece8dc',
        titleColor: '#f5f2e9',
        subColor: '#c9c4b8'
      });
      K.ink.drawSeal(ctx, B.RIGHT_X - 118, 92, 58, '汉石拓', true, 311);
      ctx.restore();
    }
  });
})(window);
