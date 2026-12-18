(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 02: Ancient Egyptian Tomb Painting (c. 1300 BCE)
  // Aged papyrus/limestone plaster with faint red artist grid lines still visible!
  // Top & bottom lotus/geometric ribbon borders.
  // Far parallax (0.4x): temple colonnade & golden Aten sun disk.
  // Midground (1.0x): vertical hieroglyphs, profile attendants, ROYAL CARTOUCHE reading "鹈鹕测试"!
  // Gag: Bar 2 (local 2..4) briefly slows/freezes into canonical strict Egyptian frontal-eye/side-beak pose!

  function drawLotusBorder(ctx, y, h, flip) {
    ctx.save();
    ctx.translate(0, y);
    if (flip) { ctx.translate(0, h); ctx.scale(1, -1); }
    ctx.fillStyle = '#1e1610';
    ctx.fillRect(-1000, 0, 3000, h);
    ctx.fillStyle = '#d4a44a';
    ctx.fillRect(-1000, 4, 3000, 8);
    ctx.fillRect(-1000, h - 12, 3000, 8);

    // Alternating lapis blue / terracotta / gold blocks
    const cols = ['#1d4d82', '#a8472e', '#2f6c5a', '#d4a44a'];
    for (let x = -1000; x < 2000; x += 28) {
      ctx.fillStyle = cols[Math.floor((x + 1000) / 28) % 4];
      ctx.fillRect(x + 2, 14, 24, 14);
    }
    // Lotus blossoms along lower strip
    for (let x = -960; x < 1960; x += 64) {
      ctx.fillStyle = '#1d4d82';
      ctx.beginPath();
      ctx.moveTo(x, h - 14);
      ctx.quadraticCurveTo(x - 18, h - 34, x - 20, h - 42);
      ctx.lineTo(x, h - 26);
      ctx.lineTo(x + 20, h - 42);
      ctx.quadraticCurveTo(x + 18, h - 34, x, h - 14);
      ctx.fill();
      ctx.fillStyle = '#d4a44a';
      ctx.beginPath(); ctx.ellipse(x, h - 32, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a8472e';
      ctx.beginPath(); ctx.arc(x, h - 40, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawAttendant(ctx, x, y, scale, facing, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    ctx.strokeStyle = '#1b140d';
    ctx.lineWidth = 2.6;

    // Legs (profile stride)
    ctx.fillStyle = '#a8653e';
    ctx.fillRect(-16, -68, 12, 68);
    ctx.fillRect(8, -68, 12, 68);
    ctx.strokeRect(-16, -68, 12, 68);
    ctx.strokeRect(8, -68, 12, 68);

    // White linen kilt (shendyt)
    ctx.fillStyle = '#f3ead2';
    ctx.beginPath();
    ctx.moveTo(-20, -108); ctx.lineTo(22, -108); ctx.lineTo(30, -58); ctx.lineTo(-24, -58); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Frontal shoulders (classic Egyptian canon!)
    ctx.fillStyle = '#a8653e';
    ctx.beginPath();
    ctx.moveTo(-28, -162); ctx.lineTo(28, -162); ctx.lineTo(19, -108); ctx.lineTo(-19, -108); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Blue & gold collar (usekh)
    ctx.fillStyle = '#1d4d82';
    ctx.beginPath(); ctx.arc(0, -162, 22, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#d4a44a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -162, 16, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = '#1b140d'; ctx.lineWidth = 2.4;

    // Arms holding lotus/tablet
    ctx.strokeStyle = '#a8653e'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(22, -156); ctx.lineTo(42, -138); ctx.lineTo(54, -156); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -156); ctx.lineTo(-34, -124); ctx.lineTo(-22, -106); ctx.stroke();
    // Offering scroll
    ctx.fillStyle = '#e7d09c';
    ctx.fillRect(46, -182, 18, 28);
    ctx.strokeStyle = '#1b140d'; ctx.lineWidth = 2; ctx.strokeRect(46, -182, 18, 28);

    // Profile head & black wig
    ctx.fillStyle = '#a8653e';
    ctx.beginPath(); ctx.arc(4, -184, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1714';
    ctx.beginPath(); ctx.moveTo(-16, -168); ctx.quadraticCurveTo(-18, -206, 8, -204); ctx.lineTo(18, -196); ctx.lineTo(4, -190); ctx.lineTo(-6, -164); ctx.closePath(); ctx.fill();
    // Frontal eye on profile head!
    ctx.fillStyle = '#f8f3e4';
    ctx.beginPath(); ctx.ellipse(10, -186, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#120e0a';
    ctx.beginPath(); ctx.arc(11, -186, 2.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawCartouche(ctx, x, y) {
    ctx.save();
    // Royal oval cartouche frame containing "鹈鹕测试"
    const w = 92, h = 248;
    ctx.fillStyle = '#f0dfb4';
    K.roundRect(ctx, x - w / 2, y - h / 2, w, h, 46);
    ctx.fill();
    ctx.strokeStyle = '#a8472e';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#1e1610';
    ctx.lineWidth = 2.2;
    K.roundRect(ctx, x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, 39);
    ctx.stroke();
    // Binding bar at bottom of cartouche
    ctx.fillStyle = '#d4a44a';
    ctx.fillRect(x - w / 2 - 6, y + h / 2 + 2, w + 12, 12);
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 2.2;
    ctx.strokeRect(x - w / 2 - 6, y + h / 2 + 2, w + 12, 12);

    // Deadpan stylized Chinese glyphs inside royal cartouche!
    const chars = ['鹈', '鹕', '测', '试'];
    ctx.fillStyle = '#1d4d82';
    ctx.font = '700 38px "STFangSong", "Noto Serif SC", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) {
      ctx.fillText(chars[i], x, y - 78 + i * 52);
    }
    ctx.restore();
  }

  function drawEgyptianGlyphColumn(ctx, x, y0, count, seed) {
    const rng = K.seededRandom(seed);
    const cols = ['#1d4d82', '#a8472e', '#1e1610', '#2f6c5a'];
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 52, 34, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - 22, y0 - 10); ctx.lineTo(x - 22, y0 + count * 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 22, y0 - 10); ctx.lineTo(x + 22, y0 + count * 38); ctx.stroke();
    for (let i = 0; i < count; i++) {
      const gy = y0 + i * 38 + 14;
      const g = Math.floor(rng() * 5);
      ctx.fillStyle = cols[Math.floor(rng() * cols.length)];
      ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 1.4;
      if (g === 0) {
        // Eye of Horus hint
        ctx.beginPath(); ctx.ellipse(x, gy, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2e8cc'; ctx.beginPath(); ctx.arc(x, gy, 3, 0, Math.PI * 2); ctx.fill();
      } else if (g === 1) {
        // Ankh
        ctx.beginPath(); ctx.ellipse(x, gy - 7, 5, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 8, gy + 1); ctx.lineTo(x + 8, gy + 1); ctx.moveTo(x, gy - 1); ctx.lineTo(x, gy + 13); ctx.stroke();
      } else if (g === 2) {
        // Water waves
        ctx.beginPath();
        for (let k = -12; k <= 12; k += 6) {
          if (k === -12) ctx.moveTo(x + k, gy);
          else ctx.lineTo(x + k, gy + ((k / 6) % 2 === 0 ? -4 : 4));
        }
        ctx.stroke();
      } else if (g === 3) {
        // Reed / feather
        ctx.beginPath(); ctx.moveTo(x - 4, gy + 12); ctx.quadraticCurveTo(x + 8, gy, x, gy - 13); ctx.lineTo(x - 4, gy - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        // Sun dot bar
        ctx.beginPath(); ctx.arc(x, gy - 3, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillRect(x - 12, gy + 8, 24, 3);
      }
    }
    ctx.restore();
  }

  function drawEgyptianRig(ctx, p, freezeCanon) {
    ctx.save();
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'butt';

    // Far leg & crank
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#a8472e', outline: '#1e1610', outlineW: 3, scale: p.scale, thighColor: '#d4a44a',
    });

    // Flat geometric lapis/gold solar wheels
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#d4a44a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR - 1, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#1d4d82'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR - 7, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.strokeStyle = i % 2 === 0 ? '#1e1610' : '#d4a44a';
        ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.0;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 8, hub.y + Math.sin(a) * 8);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 7), hub.y + Math.sin(a) * (p.wheelR - 7));
        ctx.stroke();
      }
      ctx.fillStyle = '#a8472e';
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 2.4; ctx.stroke();
    }

    // Geometric flat bicycle frame
    R.drawBikeChain(ctx, p, '#1e1610', 3.2);
    R.drawBikeFrame(ctx, p, {
      frame: '#1d4d82', frameW: 9, metal: '#d4a44a', metalW: 5.5, bar: '#1e1610', barW: 6.5, saddle: '#a8472e',
    });

    // Tail
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#1d4d82'; ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 3.2; ctx.stroke();

    // Body + neck + head in warm alabaster/gold with bold black tomb outline
    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f3ebd4'; ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 3.6; ctx.stroke();

    // Decorative gold-lapis Egyptian collar band on pelican neck!
    ctx.save();
    ctx.strokeStyle = '#1d4d82'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(p.neckBase.x + 2, p.neckBase.y + 8, 22, 0.25, Math.PI - 0.15); ctx.stroke();
    ctx.strokeStyle = '#d4a44a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(p.neckBase.x + 2, p.neckBase.y + 8, 26, 0.25, Math.PI - 0.15); ctx.stroke();
    ctx.restore();

    // Beak & pouch (strict profile geometry)
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#a8472e'; ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 3; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#d4a44a'; ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 3; ctx.stroke();

    // Tiered stratified Egyptian Horus-style wing feathers!
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#e7d7ad'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    const bands = ['#1d4d82', '#2f6c5a', '#a8472e', '#d4a44a'];
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = bands[b];
      ctx.fillRect(p.wingBack.x - 10 + b * 24, p.torso.y - 60, 18, 160);
      ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.wingBack.x - 10 + b * 24, p.torso.y - 60); ctx.lineTo(p.wingBack.x - 10 + b * 24, p.torso.y + 100); ctx.stroke();
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 3.4; ctx.stroke();

    // Strict frontal almond Eye of Horus painted on profile head!
    ctx.save();
    ctx.translate(p.eye.x, p.eye.y);
    ctx.fillStyle = '#f8f2e2';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#1e1610';
    ctx.beginPath(); ctx.arc(1, 0, 4, 0, Math.PI * 2); ctx.fill();
    // Kohl eyeliner flick
    ctx.beginPath();
    ctx.moveTo(10, 0); ctx.lineTo(19, 2);
    ctx.moveTo(-2, 6); ctx.lineTo(-4, 14);
    ctx.stroke();
    ctx.restore();

    // Near crank & leg
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#c45b2c', outline: '#1e1610', outlineW: 3, scale: p.scale, thighColor: '#f3ebd4',
    });

    // Subtle canonical-pose halo tag during Bar 2 freeze!
    if (freezeCanon) {
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 71, 46, 0.72)';
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2;
      ctx.strokeRect(p.groundCenter.x - 190, 355, 380, 500);
      ctx.setLineDash([]);
      K.drawNoteTag(ctx, p.groundCenter.x + 218, 385, '标准正面律 · 定格校验', {
        align: 'center', bg: '#1d4d82', color: '#f3ebd4', border: '#d4a44a', size: 17,
      });
      ctx.restore();
    }

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[1];
    const plaster = K.makeGrainTile('egypt-plaster', 512, {
      base: '#e8d7af',
      dark: 'rgba(116, 76, 30, 0.11)',
      light: 'rgba(255, 248, 224, 0.22)',
      specks: 2400,
      fibers: 140,
      seed: 'limestone-tomb',
    });

    ctx.save();
    K.fillTiled(ctx, plaster, -1100, -40, 3200, 1080);

    // Faint un-erased red ochre artist grid lines (authentic tomb drafting lines!)
    ctx.strokeStyle = 'rgba(168, 62, 40, 0.17)';
    ctx.lineWidth = 1.2;
    for (let x = -1000; x <= 2000; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, B.GROUND_Y); ctx.stroke();
    }
    for (let y = 80; y <= B.GROUND_Y; y += 64) {
      ctx.beginPath(); ctx.moveTo(-1000, y); ctx.lineTo(2000, y); ctx.stroke();
    }

    // 1. Far parallax (0.4x): Golden Aten sun disk & temple colonnade
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    for (let x = -720; x <= 1760; x += 260) {
      // Fluted papyrus-bundle column
      ctx.fillStyle = 'rgba(208, 178, 122, 0.58)';
      ctx.fillRect(x - 28, 160, 56, 682);
      ctx.strokeStyle = 'rgba(92, 62, 28, 0.34)'; ctx.lineWidth = 2;
      ctx.strokeRect(x - 28, 160, 56, 682);
      // Lotus capital
      ctx.fillStyle = 'rgba(29, 77, 130, 0.35)';
      ctx.beginPath(); ctx.moveTo(x - 46, 152); ctx.lineTo(x + 46, 152); ctx.lineTo(x + 28, 200); ctx.lineTo(x - 28, 200); ctx.closePath(); ctx.fill();
    }
    // Giant Aten sun disk with subtle rays
    ctx.fillStyle = '#d4a44a';
    ctx.beginPath(); ctx.arc(500, 224, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a8472e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(212, 164, 74, 0.45)'; ctx.lineWidth = 3;
    for (let r = -5; r <= 5; r++) {
      ctx.beginPath(); ctx.moveTo(500 + r * 8, 286); ctx.lineTo(500 + r * 62, 540); ctx.stroke();
    }
    ctx.restore();

    // 2. Midground (1.0x world coords): Hieroglyph columns, Royal Cartouche "鹈鹕测试", temple attendants
    drawEgyptianGlyphColumn(ctx, -180, 140, 10, 201);
    drawEgyptianGlyphColumn(ctx, 180, 140, 10, 202);
    drawCartouche(ctx, 315, 310);
    drawCartouche(ctx, 1015, 310);
    drawEgyptianGlyphColumn(ctx, 830, 140, 10, 203);
    drawEgyptianGlyphColumn(ctx, 1210, 140, 10, 204);

    // Temple attendants lined in solemn profile
    drawAttendant(ctx, 40, B.GROUND_Y, 1.08, 1, 301);
    drawAttendant(ctx, 1140, B.GROUND_Y, 1.08, -1, 302);
    drawAttendant(ctx, -290, B.GROUND_Y, 1.05, 1, 303);

    // 3. Flat ochre stone register baseline
    ctx.fillStyle = '#b98d48';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 62);
    ctx.strokeStyle = '#1e1610'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y); ctx.stroke();
    // Carved stone joint lines for unmistakable scroll tracking
    ctx.strokeStyle = 'rgba(30,22,16,0.38)'; ctx.lineWidth = 2;
    for (let x = -1000; x <= 2000; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y); ctx.lineTo(x, B.GROUND_Y + 62); ctx.stroke();
    }

    // 4. Top & bottom lotus ribbon borders
    drawLotusBorder(ctx, 0, 74, false);
    drawLotusBorder(ctx, 904, 96, true);

    // 5. Bar 2 canonical freeze gag! (slow down / snap crank pose briefly during local 2.2..3.6)
    const inFreeze = local >= 2.2 && local <= 3.6 && !env.thumbnail;
    let drawPose = pose;
    if (inFreeze) {
      // Snap pelican cleanly into an iconic profile crank pose while keeping position locked to world center!
      const freezeT = era.start + 2.25;
      drawPose = R.computePose(freezeT, { headAngle: 0.0, bobScale: 0, leanScale: 0 });
      R.setPoseShiftX(drawPose, pose._shiftX || 0);
      // Keep wheel rolling strictly matched to real ground distance!
      drawPose.wheelAngle = pose.wheelAngle;
      drawPose.spokes = pose.spokes;
    }

    drawEgyptianRig(ctx, drawPose, inFreeze);

    // Title Card (tucked cleanly below top lotus border)
    K.drawTitleCard(ctx, env, era, {
      y: 92,
      bg: 'rgba(24, 18, 12, 0.84)',
      border: '#d4a44a',
      accent: '#d4a44a',
      text: '#f8eed4',
      sub: '#d7c296',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['02-egypt'] = { id: '02-egypt', render };
})(window);
