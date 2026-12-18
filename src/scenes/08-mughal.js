(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 08: Mughal Miniature Painting (c. 1600 CE)
  // Ivory fine paper bordered by opulent golden floral arabesque margin.
  // Jewel tones (peacock green #176b5c, vermilion #c6352f, ultramarine #1f3c88, gold leaf #d9a93d).
  // GAG: Courtiers in classic multi-viewpoint perspective — simultaneously watching from top-down, straight-on, and profile!

  function drawGoldFloralBorder(ctx, y, h) {
    ctx.save();
    ctx.fillStyle = '#1f3c88';
    ctx.fillRect(-1000, y, 3000, h);
    ctx.fillStyle = '#d9a93d';
    ctx.fillRect(-1000, y + 6, 3000, 4);
    ctx.fillRect(-1000, y + h - 10, 3000, 4);
    for (let x = -960; x < 1960; x += 68) {
      ctx.fillStyle = '#d9a93d';
      ctx.beginPath(); ctx.ellipse(x, y + h * 0.5, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c6352f';
      ctx.beginPath(); ctx.arc(x, y + h * 0.5, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#176b5c';
      ctx.beginPath(); ctx.arc(x + 34, y + h * 0.5, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawDomePalace(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Marble pavilion
    ctx.fillStyle = '#f6efe0';
    ctx.strokeStyle = '#9a7428'; ctx.lineWidth = 2;
    ctx.fillRect(-140, -140, 280, 140);
    ctx.strokeRect(-140, -140, 280, 140);
    // Scalloped Mughal arches
    ctx.fillStyle = '#176b5c';
    for (const ax of [-82, 0, 82]) {
      ctx.beginPath();
      ctx.moveTo(ax - 24, 0); ctx.lineTo(ax - 24, -68);
      ctx.quadraticCurveTo(ax, -104, ax + 24, -68);
      ctx.lineTo(ax + 24, 0); ctx.closePath(); ctx.fill();
    }
    // Onion dome
    ctx.fillStyle = '#f8f2e4';
    ctx.beginPath();
    ctx.moveTo(-78, -140);
    ctx.bezierCurveTo(-110, -210, -20, -260, 0, -286);
    ctx.bezierCurveTo(20, -260, 110, -210, 78, -140);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold finial
    ctx.fillStyle = '#d9a93d';
    ctx.beginPath(); ctx.moveTo(-4, -286); ctx.lineTo(0, -326); ctx.lineTo(4, -286); ctx.closePath(); ctx.fill();
    // Flanking minarets & cypresses
    for (const mx of [-156, 156]) {
      ctx.fillStyle = '#f3ebd8';
      ctx.fillRect(mx - 12, -230, 24, 230);
      ctx.fillStyle = '#d9a93d';
      ctx.beginPath(); ctx.arc(mx, -236, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCypress(ctx, x, y, h) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#124f43';
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(32, -h * 0.55, 28, -28, 0, 0);
    ctx.bezierCurveTo(-28, -28, -32, -h * 0.55, 0, -h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d9a93d'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  function drawCourtier(ctx, x, y, mode, color, seed) {
    ctx.save();
    ctx.translate(x, y);
    // Multi-viewpoint gag: 'top' (aerial carpet view), 'front' (flat frontal), 'side' (strict profile)!
    if (mode === 'top') {
      // Drawn as if viewed directly from overhead inside a Charbagh corner!
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9a93d'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#f4eedd';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c6352f';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      K.drawNoteTag(ctx, 0, -40, '俯视', { align: 'center', size: 13, bg: 'rgba(23,107,92,0.85)', color: '#f7efd6', padX: 7, padY: 3 });
    } else if (mode === 'front') {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-16, -98); ctx.lineTo(16, -98); ctx.lineTo(26, 0); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9a93d'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#d4a67e'; ctx.beginPath(); ctx.arc(0, -114, 13, 0, Math.PI * 2); ctx.fill();
      // Jeweled turban
      ctx.fillStyle = '#f6efd8'; ctx.beginPath(); ctx.ellipse(0, -124, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c6352f'; ctx.beginPath(); ctx.arc(0, -125, 4, 0, Math.PI * 2); ctx.fill();
      K.drawNoteTag(ctx, 0, -156, '平视', { align: 'center', size: 13, bg: 'rgba(198,53,47,0.88)', color: '#f7efd6', padX: 7, padY: 3 });
    } else {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-14, -96); ctx.lineTo(12, -96); ctx.lineTo(20, 0); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = '#d9a93d'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#d4a67e'; ctx.beginPath(); ctx.arc(4, -112, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1f3c88'; ctx.beginPath(); ctx.ellipse(2, -122, 16, 9, -0.15, 0, Math.PI * 2); ctx.fill();
      K.drawNoteTag(ctx, 0, -154, '侧视', { align: 'center', size: 13, bg: 'rgba(31,60,136,0.88)', color: '#f7efd6', padX: 7, padY: 3 });
    }
    ctx.restore();
  }

  function drawMughalRig(ctx, p) {
    const gold = '#d9a93d';
    const ink = '#241812';
    ctx.save();
    // Far leg & crank
    ctx.strokeStyle = gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#c6352f', outline: ink, outlineW: 2, scale: p.scale, thighColor: '#f5efe0',
    });

    // Filigree gold-rimmed palace bicycle wheels
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: '#1f3c88', tireW: 8.5, rim: gold, rimW: 3.4, spoke: 'rgba(217,169,61,0.85)', spokeW: 1.5, hub: '#c6352f', hubR: 8 });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: '#1f3c88', tireW: 8.5, rim: gold, rimW: 3.4, spoke: 'rgba(217,169,61,0.85)', spokeW: 1.5, hub: '#c6352f', hubR: 8 });
    R.drawBikeChain(ctx, p, gold, 2.5);
    R.drawBikeFrame(ctx, p, { frame: '#176b5c', frameW: 8, metal: gold, metalW: 4.5, bar: gold, barW: 5.5, saddle: '#c6352f' });

    // Gold floral miniature pelican
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#e8dfc8'; ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 2.4; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#fcf6e8'; ctx.fill();
    ctx.strokeStyle = '#6a4c18'; ctx.lineWidth = 2.2; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#c6352f'; ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = gold; ctx.fill();
    ctx.strokeStyle = '#583d10'; ctx.lineWidth = 1.8; ctx.stroke();

    // Jewel-inlaid gold-lined wing
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#176b5c'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
    for (let k = 0; k < 8; k++) {
      ctx.beginPath(); ctx.ellipse(p.wingBack.x + k * 17, p.torso.y + 4, 14, 24, 0.3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = gold; ctx.lineWidth = 2.4; ctx.stroke();

    // Tiny royal turban jewel on pelican head!
    ctx.save();
    ctx.translate(p.head.x - 4, p.head.y - 24);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#c6352f';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f8f0d8';
    ctx.beginPath(); ctx.ellipse(0, -14, 4, 14, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#176b5c';
    ctx.beginPath(); ctx.arc(4, -2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#d9a93d', outline: ink, outlineW: 2, scale: p.scale, thighColor: '#fcf6e8',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[7];
    const ivory = K.makeGrainTile('mughal-ivory', 512, {
      base: '#f3e9d2',
      dark: 'rgba(130, 96, 40, 0.06)',
      light: 'rgba(255, 255, 250, 0.22)',
      specks: 1600,
      fibers: 110,
      seed: 'mughal-paper',
    });

    ctx.save();
    K.fillTiled(ctx, ivory, -1100, -40, 3200, 1080);

    // Gold leaf sky band
    const sky = ctx.createLinearGradient(0, 60, 0, 480);
    sky.addColorStop(0, '#c7972e');
    sky.addColorStop(0.55, '#e8cb7e');
    sky.addColorStop(1, '#f3e9d2');
    ctx.fillStyle = sky;
    ctx.fillRect(-1100, 50, 3200, 460);

    // 1. Far parallax (0.4x): Marble dome palace & cypress row
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawDomePalace(ctx, 500, 620, 1.05);
    drawCypress(ctx, -160, 660, 210);
    drawCypress(ctx, 130, 660, 190);
    drawCypress(ctx, 880, 660, 195);
    drawCypress(ctx, 1180, 660, 220);
    ctx.restore();

    // 2. Midground (1.0x): Symmetrical Charbagh garden pools & multi-viewpoint courtiers!
    // Peacock green garden lawn
    ctx.fillStyle = '#1d6f56';
    ctx.fillRect(-1000, 610, 3000, 240);
    // Overhead-perspective turquoise reflecting fountain pools (flat diamond/cross view!)
    ctx.fillStyle = '#2fa8a8';
    ctx.fillRect(-200, 650, 340, 120);
    ctx.fillRect(860, 650, 340, 120);
    ctx.strokeStyle = '#d9a93d'; ctx.lineWidth = 5;
    ctx.strokeRect(-200, 650, 340, 120);
    ctx.strokeRect(860, 650, 340, 120);
    // Fountain ripples
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.6;
    for (const fx of [-30, 1030]) {
      const r = 16 + ((t * 28) % 34);
      ctx.beginPath(); ctx.ellipse(fx, 710, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Courtiers in THREE viewpoints simultaneously!
    drawCourtier(ctx, -30, 715, 'top', '#c6352f', 1);
    drawCourtier(ctx, 240, 822, 'front', '#1f3c88', 2);
    drawCourtier(ctx, 780, 822, 'side', '#c6352f', 3);
    drawCourtier(ctx, 1030, 715, 'top', '#1f3c88', 4);
    drawCourtier(ctx, 1265, 822, 'front', '#d9a93d', 5);

    // 3. Geometric inlaid marble garden walkway
    ctx.fillStyle = '#f4ede0';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 110);
    for (let x = -1000; x < 2000; x += 72) {
      ctx.fillStyle = (Math.floor((x + 1000) / 72) % 2 === 0) ? '#d9a93d' : '#176b5c';
      ctx.beginPath();
      ctx.moveTo(x + 36, B.GROUND_Y + 6);
      ctx.lineTo(x + 68, B.GROUND_Y + 34);
      ctx.lineTo(x + 36, B.GROUND_Y + 62);
      ctx.lineTo(x + 4, B.GROUND_Y + 34);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#9a7428'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y); ctx.stroke();

    // 4. Opulent top & bottom gold floral borders
    drawGoldFloralBorder(ctx, 0, 62);
    drawGoldFloralBorder(ctx, 930, 70);

    // 5. Royal Mughal Miniature Pelican!
    drawMughalRig(ctx, pose);

    K.drawTitleCard(ctx, env, era, {
      y: 78,
      bg: 'rgba(20, 44, 72, 0.88)',
      border: '#d9a93d',
      accent: '#d9a93d',
      text: '#fbf2da',
      sub: '#ebd28a',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['08-mughal'] = { id: '08-mughal', render };
})(window);
