(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const I = P.INK;
  const R = P.RIG;

  // Era 03: Han Dynasty Stone Relief Rubbing (c. 100 CE)
  // Uses shared P.INK.getRubbingTexture()!
  // Black hammered-ink xuan paper rubbing with crisp carved WHITE incised lines & angled chisel hatching.
  // Top & bottom Han fretwork (回纹) & scrolling cloud (云气) borders.
  // Midground (1.0x): solemn Han chariot & prancing horses procession — with the pelican seamlessly mixed into the parade!

  function drawHanBorder(ctx, y, h) {
    ctx.save();
    ctx.fillStyle = '#0d0d0b';
    ctx.fillRect(-1000, y, 3000, h);
    ctx.strokeStyle = '#dfd8c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-1000, y + 6); ctx.lineTo(2000, y + 6);
    ctx.moveTo(-1000, y + h - 6); ctx.lineTo(2000, y + h - 6);
    ctx.stroke();

    // Han meander fretwork (回纹)
    ctx.lineWidth = 2.4;
    const step = 48;
    for (let x = -980; x < 1980; x += step) {
      const yy = y + 14;
      const s = h - 28;
      ctx.beginPath();
      ctx.moveTo(x, yy + s);
      ctx.lineTo(x, yy);
      ctx.lineTo(x + step - 10, yy);
      ctx.lineTo(x + step - 10, yy + s - 8);
      ctx.lineTo(x + 12, yy + s - 8);
      ctx.lineTo(x + 12, yy + 10);
      ctx.lineTo(x + step - 20, yy + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHanCloud(ctx, x, y, s, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -s : s, s);
    ctx.strokeStyle = 'rgba(232, 224, 206, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-75, 10);
    ctx.bezierCurveTo(-45, -18, -10, -24, 16, -2);
    ctx.bezierCurveTo(32, -26, 68, -16, 60, 8);
    ctx.bezierCurveTo(46, 22, 24, 10, 34, -4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-52, 2, 10, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.restore();
  }

  function drawHanHorse(ctx, x, y, scale, t, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const prance = Math.sin(t * 6.2 + phase) * 0.25;
    ctx.fillStyle = '#ddd6c5';
    ctx.strokeStyle = '#151513';
    ctx.lineWidth = 2.2;

    // Stylized plump arched Han relief horse silhouette (white raised flat relief!)
    ctx.beginPath();
    ctx.moveTo(-58, -56);
    ctx.quadraticCurveTo(-30, -82, 14, -76);
    ctx.quadraticCurveTo(34, -106, 48, -124);
    ctx.lineTo(74, -110);
    ctx.lineTo(66, -98);
    ctx.lineTo(48, -104);
    ctx.quadraticCurveTo(44, -70, 36, -54);
    ctx.quadraticCurveTo(0, -34, -52, -40);
    ctx.closePath();
    ctx.fill();
    // Carved black incised lines inside white horse
    ctx.beginPath();
    ctx.moveTo(-36, -64); ctx.quadraticCurveTo(-2, -52, 24, -64);
    ctx.moveTo(42, -118); ctx.lineTo(40, -106);
    ctx.stroke();
    // Flowing arched tail
    ctx.strokeStyle = '#ddd6c5'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-56, -58); ctx.quadraticCurveTo(-92, -62, -96, -24); ctx.stroke();

    // High-stepping Han relief legs
    ctx.lineWidth = 8.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-38, -44); ctx.lineTo(-48 + prance * 34, -18); ctx.lineTo(-54 + prance * 46, 0);
    ctx.moveTo(-22, -44); ctx.lineTo(-10 - prance * 28, -18); ctx.lineTo(-6 - prance * 40, 0);
    ctx.moveTo(22, -50); ctx.lineTo(38 + prance * 32, -24); ctx.lineTo(48 + prance * 42, -4);
    ctx.moveTo(32, -48); ctx.lineTo(18 - prance * 34, -22); ctx.lineTo(14 - prance * 44, -2);
    ctx.stroke();
    ctx.restore();
  }

  function drawHanChariot(ctx, x, y, wheelAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ddd6c5';
    ctx.strokeStyle = '#ddd6c5';

    // Canopy umbrella (华盖)
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-10, -76); ctx.lineTo(-10, -196); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-88, -172);
    ctx.quadraticCurveTo(-10, -214, 68, -172);
    ctx.lineTo(68, -162);
    ctx.lineTo(-88, -162);
    ctx.closePath();
    ctx.fill();

    // Chariot box (舆)
    ctx.fillRect(-52, -108, 78, 42);
    ctx.strokeStyle = '#141412'; ctx.lineWidth = 2.4;
    for (let sx = -40; sx <= 16; sx += 14) {
      ctx.beginPath(); ctx.moveTo(sx, -108); ctx.lineTo(sx, -66); ctx.stroke();
    }

    // Dignitary seated inside wearing Han guan cap
    ctx.fillStyle = '#ddd6c5';
    ctx.fillRect(-28, -148, 28, 42);
    ctx.beginPath(); ctx.arc(-14, -158, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-22, -178, 16, 12);

    // Shaft connecting to horse
    ctx.strokeStyle = '#ddd6c5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(26, -74); ctx.lineTo(140, -68); ctx.stroke();

    // Spoked wheel (carved white!)
    const wy = -46;
    ctx.strokeStyle = '#141412'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(-10, wy, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#e5ded0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-10, wy, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = wheelAngle * 1.45 + (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(-10 + Math.cos(a) * 6, wy + Math.sin(a) * 6);
      ctx.lineTo(-10 + Math.cos(a) * 42, wy + Math.sin(a) * 42);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHanRubbingRig(ctx, p) {
    // Hard-edged white-on-black stone rubbing carving with incised diagonal hatching!
    ctx.save();
    const ink = '#151513';
    const white = '#eae2d0';

    // Far leg & crank
    ctx.strokeStyle = '#a8a090'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#a8a090', outline: ink, outlineW: 3, scale: p.scale, thighColor: '#c4bca9',
    });

    // Wheels carved in crisp stone relief
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = white; ctx.lineWidth = 9.5;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.strokeStyle = white; ctx.lineWidth = i % 2 === 0 ? 3.2 : 1.7;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 7, hub.y + Math.sin(a) * 7);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 6), hub.y + Math.sin(a) * (p.wheelR - 6));
        ctx.stroke();
      }
      ctx.fillStyle = white;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 3.5, 0, Math.PI * 2); ctx.fill();
    }

    R.drawBikeChain(ctx, p, white, 2.8);
    R.drawBikeFrame(ctx, p, { frame: white, frameW: 8.5, metal: '#c4bca9', metalW: 5, bar: white, barW: 6, saddle: white });

    // Raised relief body + carved black feather hatch lines!
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = white; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = white; ctx.fill();
    ctx.save();
    R.tracePelicanBodyFull(ctx, p); ctx.clip();
    // Chiseled angled stone-relief striations (短斜细纹)
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    for (let x = p.torso.x - 110; x < p.head.x + 40; x += 11) {
      ctx.beginPath(); ctx.moveTo(x, p.head.y - 60); ctx.lineTo(x - 18, p.torso.y + 80); ctx.stroke();
    }
    ctx.restore();
    R.tracePelicanBodyFull(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    // Pouch & Beak
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#c8c0af'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = white; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.stroke();

    // Wing with carved archaic cloud-scroll feather pattern
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = white; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    for (let k = 0; k < 7; k++) {
      const fx = p.wingBack.x + k * 19;
      ctx.beginPath(); ctx.moveTo(fx, p.torso.y - 24); ctx.quadraticCurveTo(fx + 10, p.torso.y + 12, fx - 8, p.torso.y + 44); ctx.stroke();
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();

    // Carved black eye
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = white;
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    ctx.strokeStyle = white; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: white, outline: ink, outlineW: 3, scale: p.scale, thighColor: white,
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[2];
    const rub = I.getRubbingTexture('han-stone');

    ctx.save();
    K.fillTiled(ctx, rub, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): scrolling clouds & flying incised cranes
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawHanCloud(ctx, -200, 220, 1.3, false);
    drawHanCloud(ctx, 210, 185, 1.0, true);
    drawHanCloud(ctx, 640, 230, 1.45, false);
    drawHanCloud(ctx, 1080, 195, 1.15, true);
    drawHanCloud(ctx, 1480, 225, 1.25, false);
    // Incised flying birds
    ctx.strokeStyle = 'rgba(232, 224, 206, 0.78)'; ctx.lineWidth = 2.6;
    for (const bx of [-120, 360, 820, 1280]) {
      const by = 290 + Math.sin(t * 2 + bx * 0.01) * 10;
      ctx.beginPath();
      ctx.moveTo(bx - 28, by - 8); ctx.quadraticCurveTo(bx - 8, by - 22, bx, by);
      ctx.quadraticCurveTo(bx + 10, by - 22, bx + 28, by - 10);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Midground (1.0x world): Solemn Han chariot procession flanking the pelican bike!
    drawHanChariot(ctx, -180, B.GROUND_Y, pose.wheelAngle);
    drawHanHorse(ctx, 2, B.GROUND_Y, 1.0, t, 0.2);
    // Right lead chariot & horse ahead of pelican!
    drawHanChariot(ctx, 960, B.GROUND_Y, pose.wheelAngle);
    drawHanHorse(ctx, 1142, B.GROUND_Y, 1.0, t, 1.8);

    // Subtle deadpan Han seal inscription above the procession
    I.drawVerticalText(ctx, 830, 260, '车骑出行图', {
      size: 26, color: 'rgba(230, 222, 204, 0.72)', font: '"SIMLI", "STFangSong", "Noto Serif SC", serif',
    });
    I.drawSeal(ctx, 830, 445, 38, '鹈印', { inverted: true, color: '#a82c22', paper: '#ece4d0' });

    // 3. Carved stone baseline
    ctx.fillStyle = '#ddd6c5';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 10);
    ctx.strokeStyle = 'rgba(220,212,194,0.4)'; ctx.lineWidth = 2;
    for (let x = -1000; x <= 2000; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y + 12); ctx.lineTo(x + 24, B.GROUND_Y + 46); ctx.stroke();
    }

    // 4. Pelican bike mixed right into the solemn Han procession!
    drawHanRubbingRig(ctx, pose);

    // 5. Top & bottom Han fretwork borders
    drawHanBorder(ctx, 0, 74);
    drawHanBorder(ctx, 916, 84);

    // Title Card (carved stone tablet aesthetic)
    K.drawTitleCard(ctx, env, era, {
      y: 92,
      bg: 'rgba(18, 18, 16, 0.88)',
      border: '#dfd8c8',
      accent: '#b83b2a',
      text: '#f0e8d6',
      sub: '#c7bfb0',
      stamp: '汉',
      stampBg: '#a82c22',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['03-han'] = { id: '03-han', render };
})(window);
