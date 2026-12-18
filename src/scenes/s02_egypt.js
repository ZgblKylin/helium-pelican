(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawLotusBorder(ctx, y, height, flip) {
    ctx.save();
    ctx.translate(0, y);
    if (flip) ctx.scale(1, -1);

    // Band stripes
    ctx.fillStyle = '#1b477d';
    ctx.fillRect(B.LEFT_X - B.BLEED_X, 0, B.PANEL_WIDTH + B.BLEED_X * 2, height * 0.28);
    ctx.fillStyle = '#b43e29';
    ctx.fillRect(B.LEFT_X - B.BLEED_X, height * 0.28, B.PANEL_WIDTH + B.BLEED_X * 2, height * 0.16);
    ctx.fillStyle = '#d9a944';
    ctx.fillRect(B.LEFT_X - B.BLEED_X, height * 0.44, B.PANEL_WIDTH + B.BLEED_X * 2, height * 0.14);

    // Repeating lotus blossoms
    for (let x = B.LEFT_X - 540; x < B.RIGHT_X + 540; x += 68) {
      ctx.fillStyle = '#256c69';
      ctx.beginPath();
      ctx.moveTo(x - 16, height);
      ctx.quadraticCurveTo(x, height * 0.45, x + 16, height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e7bd57';
      ctx.beginPath();
      ctx.moveTo(x - 10, height);
      ctx.lineTo(x, height * 0.56);
      ctx.lineTo(x + 10, height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1f160d';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.strokeStyle = '#1f160d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(B.LEFT_X - B.BLEED_X, height);
    ctx.lineTo(B.RIGHT_X + B.BLEED_X, height);
    ctx.stroke();
    ctx.restore();
  }

  function drawTempleAttendant(ctx, x, y, lookBack) {
    ctx.save();
    ctx.translate(x, y);
    if (lookBack) ctx.scale(-1, 1);
    ctx.strokeStyle = '#1f160d';
    ctx.lineWidth = 2.6;

    // White linen kilt
    ctx.fillStyle = '#f2e8d0';
    ctx.beginPath();
    ctx.moveTo(-22, -96); ctx.lineTo(22, -96); ctx.lineTo(28, -28); ctx.lineTo(-24, -28); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Terracotta legs in classic Egyptian stride
    ctx.fillStyle = '#ba6b40';
    ctx.fillRect(-16, -32, 12, 32); ctx.strokeRect(-16, -32, 12, 32);
    ctx.fillRect(6, -32, 12, 32); ctx.strokeRect(6, -32, 12, 32);

    // Frontal shoulders torso (canonical Egyptian composite view!)
    ctx.beginPath();
    ctx.moveTo(-30, -158); ctx.lineTo(30, -158); ctx.lineTo(20, -96); ctx.lineTo(-20, -96); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Broad blue-gold collar
    ctx.fillStyle = '#1b4b86';
    ctx.beginPath();
    ctx.ellipse(0, -154, 26, 12, 0, 0, Math.PI);
    ctx.fill(); ctx.stroke();

    // Profile head & black bob wig
    ctx.fillStyle = '#1e1b18';
    ctx.beginPath();
    ctx.arc(0, -184, 20, Math.PI * 0.6, Math.PI * 2.1);
    ctx.lineTo(14, -156);
    ctx.lineTo(-22, -156);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ba6b40';
    ctx.beginPath();
    ctx.ellipse(5, -182, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Frontal eye on profile face!
    ctx.fillStyle = '#f8f2e0';
    ctx.beginPath();
    ctx.ellipse(9, -184, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#14100b';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#14100b';
    ctx.beginPath();
    ctx.arc(9.5, -184, 2, 0, Math.PI * 2);
    ctx.fill();

    // Raised offering arm pointing in awe
    ctx.strokeStyle = '#1f160d';
    ctx.fillStyle = '#ba6b40';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(26, -150);
    ctx.lineTo(66, -142);
    ctx.lineTo(80, -162);
    ctx.lineTo(72, -168);
    ctx.lineTo(58, -150);
    ctx.lineTo(24, -138);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawCartouche(ctx, x, y) {
    // Royal oval cartouche solemnly containing "鹈鹕测试"!
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#f0dfa9';
    ctx.strokeStyle = '#b43e29';
    ctx.lineWidth = 4;
    K.roundRect(ctx, -38, -118, 76, 224, 38);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#1b477d';
    ctx.lineWidth = 2.4;
    K.roundRect(ctx, -31, -111, 62, 210, 31);
    ctx.stroke();

    // Royal tie bar at base
    ctx.fillStyle = '#d4a137';
    ctx.fillRect(-42, 110, 84, 11);
    ctx.strokeStyle = '#1f160d';
    ctx.lineWidth = 2;
    ctx.strokeRect(-42, 110, 84, 11);

    // Deadpan Chinese characters styled like engraved cartouche glyphs
    ctx.fillStyle = '#1e1610';
    ctx.font = 'bold 34px "Noto Serif SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = ['鹈', '鹕', '测', '试'];
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 0, -72 + idx * 46);
    });
    ctx.restore();
  }

  function drawEgyptPelicanBike(ctx, p, freezeAmt) {
    ctx.save();
    const ink = '#1c150e';
    const gold = '#dfa83c';
    const lapis = '#1d4f8a';
    const terra = '#b8482c';
    const cream = '#f7efda';
    const turq = '#2b7a72';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Flat geometric golden wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = lapis;
      ctx.lineWidth = 2.5;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 12);
      ctx.stroke();
      ctx.fillStyle = terra;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Chain & frame in lapis + gold
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    R.traceChain(ctx, p);
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.arc(p.crank.x, p.crank.y, p.chainringR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 11;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = lapis;
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    // Far leg (terracotta)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();
    ctx.strokeStyle = '#9a3b24';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Body & tail (strict flat pigment + heavy black contour)
    ctx.fillStyle = cream;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    // Ornamental Egyptian broad collar on pelican neck!
    ctx.save();
    ctx.translate(p.neckBase.x + 2, p.neckBase.y + 4);
    ctx.fillStyle = lapis;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0.25, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, -1, 16, 7, 0.25, 0, Math.PI); ctx.stroke();
    ctx.restore();

    // Layered geometric Egyptian wing feathers
    ctx.fillStyle = turq;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.save();
    R.traceWingPath(ctx, p); ctx.clip();
    ctx.fillStyle = gold;
    ctx.fillRect(p.wingElbowR.x - 45, p.shoulder.y - 6, 120, 14);
    ctx.fillStyle = lapis;
    ctx.fillRect(p.wingElbowR.x - 45, p.shoulder.y + 12, 120, 12);
    ctx.restore();

    // Pouch & bill
    ctx.fillStyle = terra;
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Iconic Eye of Horus style FRONTAL eye on side-profile pelican!
    ctx.fillStyle = '#fff9e8';
    ctx.beginPath(); ctx.ellipse(p.eye.x, p.eye.y, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.8, 0, Math.PI * 2); ctx.fill();
    // Kohl eyeliner flick
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p.eye.x - 10, p.eye.y);
    ctx.lineTo(p.eye.x - 18, p.eye.y + 2);
    ctx.moveTo(p.eye.x + 10, p.eye.y);
    ctx.lineTo(p.eye.x + 17, p.eye.y - 2);
    ctx.stroke();

    // Near leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = terra;
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.fillStyle = terra;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    // Small golden solar disc halo on bar 2 canonical freeze!
    if (freezeAmt > 0.05) {
      ctx.save();
      ctx.globalAlpha = freezeAmt * 0.9;
      ctx.fillStyle = '#e5a932';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.head.x - 2, p.head.y - 36, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  P.scenes.register('egypt', {
    render(ctx, t, local, env) {
      const era = B.ERAS[1];
      const dx = env.scrollDx;

      // 1. Aged papyrus & limestone plaster base
      const plaster = K.makeGrainTile('egypt_plaster', 512, '#e8cfa0', 'rgba(130,86,38,0.09)', 'rgba(255,244,210,0.1)', 180, 202, 'rgba(148,108,58,0.12)');
      K.tileAcross(ctx, plaster, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // Faint un-erased red ochre artist canon gridlines!
      ctx.save();
      ctx.strokeStyle = 'rgba(176, 62, 40, 0.14)';
      ctx.lineWidth = 1.2;
      for (let gx = B.LEFT_X - 480; gx <= B.RIGHT_X + 480; gx += 64) {
        ctx.beginPath(); ctx.moveTo(gx, 96); ctx.lineTo(gx, B.GROUND_Y); ctx.stroke();
      }
      for (let gy = 96; gy <= B.GROUND_Y; gy += 64) {
        ctx.beginPath(); ctx.moveTo(B.LEFT_X - B.BLEED_X, gy); ctx.lineTo(B.RIGHT_X + B.BLEED_X, gy); ctx.stroke();
      }
      ctx.restore();

      // 2. FAR PARALLAX (0.42x): temple colonnade & winged golden sun disk
      ctx.save();
      ctx.translate(-dx * 0.58, 0);
      for (const cx of [-460, -140, 180, 500, 820, 1140, 1460]) {
        ctx.fillStyle = 'rgba(202, 168, 112, 0.42)';
        ctx.fillRect(cx - 28, 150, 56, 690);
        // Papyrus capital
        ctx.beginPath();
        ctx.moveTo(cx - 28, 188); ctx.lineTo(cx - 50, 145); ctx.lineTo(cx + 50, 145); ctx.lineTo(cx + 28, 188); ctx.closePath();
        ctx.fill();
      }
      // Winged sun disk high in center
      ctx.fillStyle = '#c84a2f';
      ctx.strokeStyle = '#6c491d';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(500, 195, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#1f548c';
        ctx.beginPath();
        ctx.moveTo(500 + side * 32, 184);
        ctx.lineTo(500 + side * 195, 162);
        ctx.lineTo(500 + side * 165, 212);
        ctx.lineTo(500 + side * 32, 206);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): vertical hieroglyphic bands, cartouche "鹈鹕测试", attendants
      ctx.save();
      const glyphs = ['𓂀', '𓅓', '𓊹', '𓆣', '𓋹', '𓇳', '𓈖', '𓅱', '𓂋', '𓎛'];
      ctx.fillStyle = 'rgba(42, 31, 20, 0.56)';
      ctx.font = '32px "Segoe UI Historic", "Segoe UI Symbol", serif';
      ctx.textAlign = 'center';
      for (const colX of [-120, 120, 360, 680, 920, 1180]) {
        ctx.strokeStyle = 'rgba(130, 74, 34, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(colX - 28, 126); ctx.lineTo(colX - 28, 480);
        ctx.moveTo(colX + 28, 126); ctx.lineTo(colX + 28, 480);
        ctx.stroke();
        for (let r = 0; r < 5; r++) {
          ctx.fillText(glyphs[(Math.abs(colX) + r) % glyphs.length], colX, 175 + r * 58);
        }
      }
      ctx.restore();

      // Famous royal cartouche clearly displaying "鹈鹕测试"!
      drawCartouche(ctx, 210, 370);
      drawCartouche(ctx, 840, 370);

      // Temple attendants standing along baseline
      drawTempleAttendant(ctx, 35, B.GROUND_Y, false);
      drawTempleAttendant(ctx, 975, B.GROUND_Y, true);
      drawTempleAttendant(ctx, -230, B.GROUND_Y, false);

      // 4. ROAD (1.0x): straight ochre stone step register baseline
      ctx.fillStyle = '#c49650';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.strokeStyle = '#1f160d';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();

      // Painted stone masonry seams for crisp scroll feedback
      ctx.strokeStyle = 'rgba(72, 46, 20, 0.45)';
      ctx.lineWidth = 2;
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, B.GROUND_Y);
        ctx.lineTo(x, B.GROUND_Y + 60);
        ctx.stroke();
      }

      // 5. Ornamental top & bottom lotus borders
      drawLotusBorder(ctx, 0, 88, false);
      drawLotusBorder(ctx, B.LOGICAL_H, 86, true);

      // 6. HERO PELICAN — Bar 2 slows & briefly strikes the iconic deadpan Egyptian frieze pose!
      const freezeAmt = B.smoothstep(1.9, 2.25, local) * (1 - B.smoothstep(3.55, 3.95, local));
      const heroPose = freezeAmt > 0.01
        ? R.computePose(t, {
            crankAngle: B.lerp((t - B.ERAS_START) * B.CRANK_OMEGA, 0.42, freezeAmt * 0.92),
            wheelAngle: env.pose.wheelAngle,
            shiftX: -dx,
            bobAmp: 1 - freezeAmt * 0.9
          })
        : env.pose;

      drawEgyptPelicanBike(ctx, heroPose, freezeAmt);

      // Small cartouche stamp beneath pelican during freeze gag
      if (freezeAmt > 0.2) {
        ctx.save();
        ctx.globalAlpha = freezeAmt;
        ctx.fillStyle = '#1d4f8a';
        ctx.font = 'bold 24px "Noto Serif SC", "STSong", serif';
        ctx.textAlign = 'center';
        ctx.fillText('「标准侧面壁画定格 · 绝不违规」', heroPose.head.x - 10, heroPose.head.y - 68);
        ctx.restore();
      }

      // 7. Screen-pinned title card
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        y: 102,
        bg: 'rgba(28, 42, 66, 0.86)',
        border: '#dfa83c',
        numColor: '#f2c85b',
        titleColor: '#fbf2dc',
        subColor: '#ebd4a2'
      });
      ctx.restore();
    }
  });
})(window);
