(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 01: Sahara Rock Art / Tassili Prehistoric Cave Painting (c. 4000 BCE)
  // Mineral ochre, red-brown, charcoal pigments on cracked sandstone rock wall.
  // Parallax far layer (0.4x): faded sun totems & wall concavity shadows.
  // Midground (1.0x): prehistoric herders & long-horned cattle stopping & turning heads to stare!
  // Gag: entire herd and herdsmen stare in stunned prehistoric silence at this bicycle millennia early.

  function drawCavePerson(ctx, x, y, scale, lookX, seed, armsUp) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#3a1b10';
    ctx.fillStyle = '#5c2614';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Head turned toward passing pelican!
    const dir = lookX > x ? 1 : -1;
    ctx.beginPath();
    ctx.ellipse(dir * 3, -72, 10, 12, dir * 0.12, 0, Math.PI * 2);
    ctx.fill();
    // Hair tuft / feather
    ctx.lineWidth = 3.2;
    K.jitterLine(ctx, dir * -2, -82, dir * -10, -96, 1.5, 6, seed + 3);
    // Eye dot staring straight at pelican
    ctx.fillStyle = '#f2dec0';
    ctx.beginPath(); ctx.arc(dir * 7, -73, 2.5, 0, Math.PI * 2); ctx.fill();

    // Elongated Tassili torso
    ctx.fillStyle = '#5c2614';
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.quadraticCurveTo(0, -36, -6, -12);
    ctx.lineTo(8, -12);
    ctx.quadraticCurveTo(4, -36, 11, -56);
    ctx.closePath();
    ctx.fill();

    // Legs planted in surprise
    ctx.lineWidth = 6.5;
    K.jitterLine(ctx, -4, -14, -12 + rng() * 4, 24, 1.4, 12, seed + 5);
    K.jitterLine(ctx, 5, -14, 14 + rng() * 4, 24, 1.4, 12, seed + 7);

    // Arms / pointing spear
    ctx.lineWidth = 5;
    if (armsUp) {
      K.jitterLine(ctx, -7, -50, -24, -76, 1.5, 10, seed + 9);
      K.jitterLine(ctx, 7, -50, dir * 32, -68, 1.5, 10, seed + 11);
    } else {
      K.jitterLine(ctx, -6, -50, -20, -24, 1.5, 10, seed + 9);
      K.jitterLine(ctx, 7, -50, dir * 28, -56, 1.5, 10, seed + 11);
      // Wooden staff
      ctx.strokeStyle = '#2b160c';
      ctx.lineWidth = 3.2;
      K.jitterLine(ctx, dir * 28, -94, dir * 26, 26, 1.2, 18, seed + 13);
    }
    ctx.restore();
  }

  function drawCaveBull(ctx, x, y, scale, facing, lookBack, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    ctx.fillStyle = '#7e381c';
    ctx.strokeStyle = '#33190f';
    ctx.lineWidth = 3;

    // Body (mineral pigment wash)
    ctx.beginPath();
    ctx.moveTo(-64, -36);
    ctx.quadraticCurveTo(-20, -64, 48, -52);
    ctx.quadraticCurveTo(72, -46, 68, -14);
    ctx.quadraticCurveTo(24, 4, -52, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ochre spotted coat patches
    ctx.fillStyle = 'rgba(232, 198, 138, 0.72)';
    const rng = K.seededRandom(seed);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-36 + i * 24 + (rng() - 0.5) * 12, -32 + (rng() - 0.5) * 14, 12, 8, rng(), 0, Math.PI * 2);
      ctx.fill();
    }

    // Tail
    K.jitterLine(ctx, -64, -36, -80, -4, 1.6, 12, seed + 2);

    // Legs
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = '#5c2614';
    K.jitterLine(ctx, -46, -12, -52, 34, 1.3, 12, seed + 4);
    K.jitterLine(ctx, -30, -10, -24, 34, 1.3, 12, seed + 6);
    K.jitterLine(ctx, 32, -16, 28, 34, 1.3, 12, seed + 8);
    K.jitterLine(ctx, 50, -18, 56, 34, 1.3, 12, seed + 10);

    // Head turned toward the pelican if lookBack!
    ctx.save();
    ctx.translate(58, -44);
    if (lookBack) ctx.scale(-0.92, 1.0);
    ctx.fillStyle = '#5c2614';
    ctx.beginPath();
    ctx.moveTo(-4, -8); ctx.lineTo(30, 8); ctx.lineTo(22, 18); ctx.lineTo(-10, 8); ctx.closePath();
    ctx.fill();
    // Lyre horns
    ctx.strokeStyle = '#2d180e'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(4, -6); ctx.quadraticCurveTo(-8, -44, 16, -52);
    ctx.moveTo(10, -4); ctx.quadraticCurveTo(32, -36, 24, -50);
    ctx.stroke();
    // Wide surprised cave eye
    ctx.fillStyle = '#f2dfc0';
    ctx.beginPath(); ctx.arc(10, 2, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawHandprint(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2); ctx.fill();
    const angs = [-2.25, -1.85, -1.52, -1.2, -0.78];
    const lens = [22, 32, 35, 30, 20];
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(angs[i] + Math.PI / 2);
      ctx.beginPath(); ctx.ellipse(0, -14 - lens[i] * 0.45, 4.2, lens[i] * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPrehistoricRig(ctx, p, t) {
    // Charcoal & red-ochre mineral pigment strokes with rough jittered hand edges
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Far leg & crank
    ctx.strokeStyle = '#33170d'; ctx.lineWidth = 7;
    K.jitterLine(ctx, p.bb.x, p.bb.y, p.pFar.x, p.pFar.y, 1.5, 12, 11);
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#6e321a', outline: '#241108', outlineW: 3, scale: p.scale, thighColor: '#b56a3e',
    });

    // Primitive chunky wooden-spoke wheels
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = '#241109';
      ctx.lineWidth = 11.5;
      K.drawWobblyCircle(ctx, hub.x, hub.y, p.wheelR, 3.2, 22, hub === p.rearHub ? 21 : 31);
      ctx.stroke();
      ctx.strokeStyle = '#9e532b';
      ctx.lineWidth = 6.2;
      K.drawWobblyCircle(ctx, hub.x, hub.y, p.wheelR - 2, 2.5, 22, hub === p.rearHub ? 22 : 32);
      ctx.stroke();
      // Chunky hand-painted spokes (every 2nd thicker for rustic wooden-wheel charm)
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.strokeStyle = i % 2 === 0 ? '#2b150b' : 'rgba(65,32,16,0.65)';
        ctx.lineWidth = i % 2 === 0 ? 4.4 : 2.3;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 8, hub.y + Math.sin(a) * 8);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 6), hub.y + Math.sin(a) * (p.wheelR - 6));
        ctx.stroke();
      }
      ctx.fillStyle = '#d4a36c';
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#241109'; ctx.lineWidth = 2.5; ctx.stroke();
    }

    // Chain & ochre-wood bike frame
    R.drawBikeChain(ctx, p, '#2b150b', 3.4);
    const frameSegs = [
      [p.rearHub, p.bb], [p.bb, p.seatCluster], [p.seatCluster, p.rearHub],
      [p.seatCluster, p.headTop], [p.headTop, p.headBottom], [p.headBottom, p.bb],
      [p.headBottom, p.frontHub], [p.seatCluster, p.saddle], [p.headTop, p.stemTop],
    ];
    for (let i = 0; i < frameSegs.length; i++) {
      ctx.strokeStyle = '#241109'; ctx.lineWidth = 10.5;
      K.jitterLine(ctx, frameSegs[i][0].x, frameSegs[i][0].y, frameSegs[i][1].x, frameSegs[i][1].y, 2.2, 16, 40 + i);
      ctx.strokeStyle = '#8b3e1d'; ctx.lineWidth = 6;
      K.jitterLine(ctx, frameSegs[i][0].x, frameSegs[i][0].y, frameSegs[i][1].x, frameSegs[i][1].y, 1.8, 16, 60 + i);
    }
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(p.stemTop.x, p.stemTop.y);
    ctx.quadraticCurveTo(p.barGrip.x + 8, p.stemTop.y - 6, p.barGrip.x, p.barGrip.y);
    ctx.quadraticCurveTo(p.barDrop.x + 8, p.barGrip.y + 8, p.barDrop.x, p.barDrop.y);
    ctx.stroke();
    ctx.fillStyle = '#3d1c0f';
    ctx.beginPath(); ctx.ellipse(p.saddle.x, p.saddle.y - 2, 24, 8, -0.06, 0, Math.PI * 2); ctx.fill();

    // Pelican in chalk-white kaolin clay pigment with dark charcoal contour & red-ochre flecks
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#d7b68a'; ctx.fill();
    ctx.strokeStyle = '#261209'; ctx.lineWidth = 4.6; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#edd2a6'; ctx.fill();
    // Pigment stippling texture
    ctx.save();
    R.tracePelicanBodyFull(ctx, p); ctx.clip();
    const rng = K.seededRandom('sahara-pelican-tex');
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(130, 58, 28, 0.22)' : 'rgba(255, 240, 208, 0.35)';
      ctx.beginPath(); ctx.arc(p.torso.x + (rng() - 0.5) * 200, p.torso.y - 70 + rng() * 200, 3 + rng() * 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    R.tracePelicanBodyFull(ctx, p);
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 5.4; ctx.stroke();

    // Pouch & Beak in iron-oxide red & yellow ochre
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#a84722'; ctx.fill();
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 4.4; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#d9983c'; ctx.fill();
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 4.4; ctx.stroke();

    // Wing painted with primitive chevron striping
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#c47b43'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.strokeStyle = '#3d1c0d'; ctx.lineWidth = 4;
    for (let k = 0; k < 5; k++) {
      K.jitterLine(ctx, p.wingBack.x + k * 24, p.torso.y - 36, p.wingBack.x + k * 24 + 28, p.torso.y + 40, 2, 12, 90 + k);
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 4.8; ctx.stroke();

    // Bold prehistoric eye
    ctx.fillStyle = '#f5e4c4';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241109';
    ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 4.5, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    ctx.strokeStyle = '#241109'; ctx.lineWidth = 8;
    K.jitterLine(ctx, p.bb.x, p.bb.y, p.pNear.x, p.pNear.y, 1.4, 12, 19);
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#a34a22', outline: '#241109', outlineW: 3.4, scale: p.scale, thighColor: '#edd2a6',
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[0];
    const rock = K.makeGrainTile('sahara-rock', 512, {
      base: '#b87141',
      dark: 'rgba(66, 30, 12, 0.2)',
      light: 'rgba(244, 206, 146, 0.16)',
      specks: 3600,
      fibers: 90,
      seed: 'tassili-wall',
    });

    ctx.save();
    // Base weathered sandstone covering full scroll bleed
    K.fillTiled(ctx, rock, -1100, -40, 3200, 1080);

    // Subtle stratified cave wall gradient
    const wg = ctx.createLinearGradient(0, 0, 0, 1000);
    wg.addColorStop(0, 'rgba(68, 34, 16, 0.45)');
    wg.addColorStop(0.35, 'rgba(218, 162, 98, 0.12)');
    wg.addColorStop(0.75, 'rgba(130, 62, 28, 0.22)');
    wg.addColorStop(1, 'rgba(42, 18, 9, 0.58)');
    ctx.fillStyle = wg;
    ctx.fillRect(-1100, -40, 3200, 1080);

    // 1. Far parallax layer (0.4x): faded prehistoric sun totems & rock fissures
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    const suns = [-260, 480, 1220];
    for (let i = 0; i < suns.length; i++) {
      const sx = suns[i], sy = i === 1 ? 245 : 290, sr = i === 1 ? 82 : 56;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#e8c488';
      ctx.lineWidth = 6;
      K.drawWobblyCircle(ctx, sx, sy, sr, 4, 22, 100 + i);
      ctx.stroke();
      ctx.fillStyle = 'rgba(212, 134, 62, 0.25)';
      ctx.fill();
      for (let r = 0; r < 14; r++) {
        const a = (r / 14) * Math.PI * 2 + Math.sin(t * 0.4) * 0.02;
        K.jitterLine(ctx, sx + Math.cos(a) * (sr + 10), sy + Math.sin(a) * (sr + 10), sx + Math.cos(a) * (sr + 44), sy + Math.sin(a) * (sr + 44), 2.5, 14, 150 + r + i * 20);
      }
      ctx.restore();
    }
    // Rock strata & cracks
    ctx.strokeStyle = 'rgba(46, 20, 9, 0.32)';
    ctx.lineWidth = 3;
    for (let c = 0; c < 9; c++) {
      const cx = -600 + c * 280;
      K.jitterLine(ctx, cx, -10, cx + 80, 260, 12, 34, 200 + c);
      K.jitterLine(ctx, cx + 80, 260, cx + 40, 520, 10, 32, 240 + c);
    }
    // Ochre hand stencils scattered along rock wall
    drawHandprint(ctx, -180, 420, 1.0, 'rgba(92, 30, 14, 0.38)');
    drawHandprint(ctx, 190, 210, 0.85, 'rgba(232, 194, 130, 0.34)');
    drawHandprint(ctx, 880, 235, 1.0, 'rgba(92, 30, 14, 0.36)');
    drawHandprint(ctx, 1290, 410, 0.9, 'rgba(232, 194, 130, 0.3)');
    ctx.restore();

    // 2. Midground (1.0x world coords): herders & cattle stopping to stare at pelican!
    const px = pose.groundCenter.x;
    // Farther sandstone ridge painted across wall
    ctx.fillStyle = 'rgba(96, 46, 22, 0.35)';
    ctx.beginPath();
    ctx.moveTo(-1000, 690);
    for (let x = -1000; x <= 2000; x += 120) {
      ctx.lineTo(x, 650 + Math.sin(x * 0.008) * 28 + Math.cos(x * 0.017) * 14);
    }
    ctx.lineTo(2000, 1020); ctx.lineTo(-1000, 1020); ctx.closePath(); ctx.fill();

    // Herd of cows stopping & turning heads toward the passing bicycle!
    drawCaveBull(ctx, -180, 745, 0.95, 1, px < -180, 301);
    drawCaveBull(ctx, 140, 735, 1.08, 1, px < 140, 302);
    drawCaveBull(ctx, 860, 738, 1.02, -1, px > 860, 303);
    drawCaveBull(ctx, 1180, 748, 0.92, -1, px > 1180, 304);

    // Prehistoric herders turning heads & raising hands/spears in disbelief!
    const bar2 = local >= 2.0 && local <= 4.1;
    drawCavePerson(ctx, -35, 738, 1.15, px, 401, bar2 && Math.abs(px + 35) < 480);
    drawCavePerson(ctx, 310, 746, 1.05, px, 402, bar2 || Math.abs(px - 310) < 380);
    drawCavePerson(ctx, 725, 744, 1.12, px, 403, bar2 || Math.abs(px - 725) < 380);
    drawCavePerson(ctx, 1045, 736, 1.08, px, 404, false);

    // Gag cave speech hieroglyph (tiny ochre "?" swirl when passing close in bar 2)
    if (local > 1.8 && local < 4.5) {
      const qa = K.smoothstep(1.8, 2.25, local) * (1 - K.smoothstep(4.0, 4.5, local));
      ctx.save();
      ctx.globalAlpha = qa * 0.9;
      ctx.fillStyle = '#f2d9aa';
      ctx.font = '700 42px "Georgia", serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 310, 616 + Math.sin(t * 7) * 4);
      ctx.fillText('?!', 725, 610 + Math.cos(t * 7) * 4);
      ctx.restore();
    }

    // 3. Undulating red-ochre rock ground path (exact baseline at GROUND_Y = 842)
    ctx.fillStyle = '#5a2815';
    ctx.beginPath();
    ctx.moveTo(-1000, B.GROUND_Y);
    for (let x = -1000; x <= 2000; x += 60) {
      ctx.lineTo(x, B.GROUND_Y + Math.sin(x * 0.025) * 3.5);
    }
    ctx.lineTo(2000, 1040); ctx.lineTo(-1000, 1040); ctx.closePath(); ctx.fill();

    // Mineral ground highlight streak & stepping pebbles (make scroll speed unmistakably vivid!)
    ctx.strokeStyle = '#dfad70';
    ctx.lineWidth = 4;
    K.jitterLine(ctx, -1000, B.GROUND_Y + 2, 2000, B.GROUND_Y + 2, 1.6, 26, 511);
    const prng = K.seededRandom('sahara-pebbles');
    for (let i = 0; i < 68; i++) {
      const gx = -900 + i * 42 + prng() * 24;
      const gy = B.GROUND_Y + 18 + prng() * 98;
      ctx.fillStyle = prng() > 0.5 ? '#3a180c' : '#8c4424';
      ctx.beginPath(); ctx.ellipse(gx, gy, 5 + prng() * 14, 3 + prng() * 5, (prng() - 0.5) * 0.5, 0, Math.PI * 2); ctx.fill();
    }

    // Ground shadow beneath hero
    ctx.fillStyle = 'rgba(34, 14, 7, 0.36)';
    ctx.beginPath(); ctx.ellipse(pose.groundCenter.x, B.GROUND_Y + 5, 195, 12, 0, 0, Math.PI * 2); ctx.fill();

    // 4. Prehistoric Pelican + Bike!
    drawPrehistoricRig(ctx, pose, t);

    // Subtle firelight warm glow from bottom corner (prehistoric cave ambiance)
    const glow = ctx.createRadialGradient(500 - (env.scrollDx || 0), 960, 40, 500 - (env.scrollDx || 0), 820, 760);
    glow.addColorStop(0, `rgba(255, 168, 72, ${0.14 + Math.sin(t * 9) * 0.025})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-1000, -40, 3000, 1080);

    // Era Title Card
    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(42, 20, 10, 0.78)',
      border: '#d89b52',
      accent: '#f0b868',
      text: '#f8e6c6',
      sub: '#e3c090',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['01-sahara'] = { id: '01-sahara', render };
})(window);
