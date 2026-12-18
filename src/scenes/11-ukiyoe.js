(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 11: Japanese Ukiyo-e Woodblock Print (1830s, Hiroshige Tokaido style)
  // Washi fiber paper, slight woodblock color misregistration, Prussian blue bokashi sky gradient,
  // snow-capped Mt. Fuji & curling wave, twisted coastal pines, wooden post-town houses, diagonal wind/rain.
  // GAG: Pelican wears a woven traveler's bamboo kasa hat + cloth furoshiki bundle hanging from handlebar!

  function drawFuji(ctx, x, baseY, s) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);
    // Volcanic slope
    const fg = ctx.createLinearGradient(0, -340, 0, 0);
    fg.addColorStop(0, '#1d4e78');
    fg.addColorStop(0.65, '#3b7198');
    fg.addColorStop(1, '#dce3e0');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-420, 0);
    ctx.quadraticCurveTo(-160, -140, -56, -340);
    ctx.lineTo(56, -340);
    ctx.quadraticCurveTo(160, -140, 420, 0);
    ctx.closePath(); ctx.fill();
    // Snow cap with classic jagged dripping tongues
    ctx.fillStyle = '#f2ead4';
    ctx.beginPath();
    ctx.moveTo(-56, -340);
    ctx.lineTo(56, -340);
    ctx.lineTo(132, -220);
    ctx.lineTo(82, -242); ctx.lineTo(44, -198); ctx.lineTo(0, -238);
    ctx.lineTo(-44, -206); ctx.lineTo(-86, -242); ctx.lineTo(-132, -218);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1d2d3a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.restore();
  }

  function drawPostHouse(ctx, x, baseY, w, h) {
    ctx.save();
    ctx.fillStyle = '#c8b08a';
    ctx.strokeStyle = '#1e1c1a'; ctx.lineWidth = 2.6;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.strokeRect(x, baseY - h, w, h);
    // Shoji lattice sliding doors
    ctx.fillStyle = '#efe5ca';
    ctx.fillRect(x + 22, baseY - 120, w - 44, 120);
    ctx.strokeRect(x + 22, baseY - 120, w - 44, 120);
    for (let sx = x + 52; sx < x + w - 24; sx += 30) {
      ctx.beginPath(); ctx.moveTo(sx, baseY - 120); ctx.lineTo(sx, baseY); ctx.stroke();
    }
    // Dark wood sloped roof
    ctx.fillStyle = '#334048';
    ctx.beginPath();
    ctx.moveTo(x - 24, baseY - h + 16);
    ctx.lineTo(x + 24, baseY - h - 54);
    ctx.lineTo(x + w - 24, baseY - h - 54);
    ctx.lineTo(x + w + 24, baseY - h + 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Blue noren curtain
    ctx.fillStyle = '#1d4e78';
    for (let k = 0; k < 3; k++) {
      ctx.fillRect(x + 26 + k * 42, baseY - 120, 36, 46);
      ctx.strokeRect(x + 26 + k * 42, baseY - 120, 36, 46);
    }
    ctx.restore();
  }

  function drawUkiyoPine(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#241e18'; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-18, -90, 42, -160, 12, -250); ctx.stroke();
    ctx.strokeStyle = '#68442a'; ctx.lineWidth = 16; ctx.stroke();
    // Flat layered woodblock green canopies
    for (const [cx, cy, rx, ry] of [[-48, -180, 68, 22], [44, -225, 76, 24], [-10, -270, 66, 22]]) {
      ctx.fillStyle = '#3b6446';
      ctx.strokeStyle = '#1d241c'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawUkiyoRig(ctx, p, t) {
    const ink = '#1e1c1a';
    ctx.save();
    // Slight woodblock color misregistration shadow pass!
    ctx.save();
    ctx.translate(3, 2);
    ctx.globalAlpha = 0.2;
    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#1d4e78'; ctx.fill();
    ctx.restore();

    // Far leg & crank
    ctx.strokeStyle = ink; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#c84b31', outline: ink, outlineW: 2.8, scale: p.scale, thighColor: '#ece2c8',
    });

    // Woodblock flat-color wheels
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: ink, tireW: 9, rim: '#c84b31', rimW: 3.5, spoke: ink, spokeW: 1.5, hub: '#e4be5c', hubR: 8 });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: ink, tireW: 9, rim: '#c84b31', rimW: 3.5, spoke: ink, spokeW: 1.5, hub: '#e4be5c', hubR: 8 });
    R.drawBikeChain(ctx, p, ink, 2.6);
    R.drawBikeFrame(ctx, p, { frame: '#1d4e78', frameW: 8.5, metal: '#c84b31', metalW: 4.8, bar: ink, barW: 5.8, saddle: '#4a3220' });

    // GAG #1: Cloth furoshiki traveler's bundle dangling from handlebar!
    ctx.save();
    const bx = p.barDrop.x + 12, by = p.barDrop.y + 30;
    const swing = Math.sin(t * 7.5) * 0.14 - 0.16;
    ctx.translate(bx, by - 22);
    ctx.rotate(swing);
    ctx.fillStyle = '#3b6446';
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 26, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Furoshiki tied knot & white pattern dots
    ctx.fillStyle = '#f2ead4';
    ctx.beginPath(); ctx.arc(-6, 24, 4, 0, Math.PI * 2); ctx.arc(8, 30, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b6446';
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-10, -8); ctx.lineTo(10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Pelican flat woodblock fills + bold sumi keyblock outline!
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#dcd2b8'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f4edd8'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.8; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#c84b31'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#e5be54'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#e2d8c0'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = '#1d4e78';
    ctx.fillRect(p.wingBack.x - 10, p.torso.y - 30, 44, 120);
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.stroke();

    // Calm deadpan traveler eye
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.2, 0, Math.PI * 2); ctx.fill();

    // GAG #2: Iconic woven traveler's bamboo Kasa hat (旅人斗笠)!
    ctx.save();
    ctx.translate(p.head.x - 4, p.head.y - 24);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#d9b56c';
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-66, 12);
    ctx.quadraticCurveTo(0, -48, 66, 12);
    ctx.quadraticCurveTo(0, 1, -66, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Woven radial hat stripes
    ctx.strokeStyle = 'rgba(72, 48, 18, 0.55)'; ctx.lineWidth = 1.6;
    for (let r = -42; r <= 42; r += 16) {
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(r, 7); ctx.stroke();
    }
    ctx.restore();

    // Near crank & leg
    ctx.strokeStyle = ink; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#d95838', outline: ink, outlineW: 2.8, scale: p.scale, thighColor: '#f4edd8',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[10];
    const washi = K.makeGrainTile('ukiyoe-washi', 512, {
      base: '#ece2c8',
      dark: 'rgba(110, 92, 62, 0.08)',
      light: 'rgba(255, 250, 238, 0.22)',
      specks: 2000,
      fibers: 260,
      seed: 'hiroshige-washi',
    });

    ctx.save();
    K.fillTiled(ctx, washi, -1100, -40, 3200, 1080);

    // Classic Prussian-blue bokashi top sky wipe gradient!
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#163f66');
    sky.addColorStop(0.22, '#2d6898');
    sky.addColorStop(0.55, '#a8c6cc');
    sky.addColorStop(0.88, '#ece2c8');
    sky.addColorStop(1, '#e8dcc0');
    ctx.fillStyle = sky;
    ctx.fillRect(-1100, 0, 3200, 680);

    // 1. Far parallax (0.4x): Snow-capped Mt. Fuji & Suruga Bay stylized wave
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawFuji(ctx, 520, 660, 1.05);
    // Distant sea band + curling woodblock crests
    ctx.fillStyle = '#1d4e78';
    ctx.fillRect(-1000, 650, 3000, 90);
    ctx.fillStyle = '#f2ead4';
    for (let x = -920; x < 1920; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, 664); ctx.quadraticCurveTo(x + 28, 634, x + 56, 652);
      ctx.quadraticCurveTo(x + 42, 656, x + 36, 664); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 2. Midground (1.0x): Tokaido post-town houses & gnarled pines
    drawPostHouse(ctx, -380, B.GROUND_Y, 240, 260);
    drawUkiyoPine(ctx, -60, B.GROUND_Y, 1.12);
    drawPostHouse(ctx, 880, B.GROUND_Y, 250, 270);
    drawUkiyoPine(ctx, 1210, B.GROUND_Y, 1.08);

    // 3. Beige Tokaido woodgrain road
    ctx.fillStyle = '#d8c39b';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 160);
    ctx.strokeStyle = '#241e18'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y); ctx.stroke();
    // Woodblock road grain lines
    ctx.strokeStyle = 'rgba(72, 54, 34, 0.25)'; ctx.lineWidth = 2;
    for (let x = -1000; x < 2000; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y + 34); ctx.lineTo(x + 76, B.GROUND_Y + 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 40, B.GROUND_Y + 68); ctx.lineTo(x + 112, B.GROUND_Y + 68); ctx.stroke();
    }

    // 4. Pelican riding the Tokaido road in bamboo kasa hat!
    drawUkiyoRig(ctx, pose, t);

    // 5. Crisp diagonal Hiroshige rain / wind woodcut lines (foreground motion feel!)
    ctx.save();
    ctx.strokeStyle = 'rgba(28, 36, 44, 0.28)';
    ctx.lineWidth = 1.6;
    const rng = K.seededRandom('ukiyo-rain');
    for (let i = 0; i < 65; i++) {
      const rx = -1000 + ((rng() * 3000 - t * 380) % 3000 + 3000) % 3000;
      const ry = ((rng() * 980 + t * 520) % 980);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 44, ry + 112); ctx.stroke();
    }
    ctx.restore();

    // Traditional vertical cartouche & vermilion seal
    const dx = env.scrollDx || 0;
    ctx.save();
    ctx.translate(-dx, 0);
    ctx.fillStyle = '#e5be54';
    ctx.fillRect(1225, 78, 56, 220);
    ctx.strokeStyle = '#1e1c1a'; ctx.lineWidth = 2.6;
    ctx.strokeRect(1225, 78, 56, 220);
    ctx.fillStyle = '#1e1c1a';
    ctx.font = '700 24px "Yu Mincho", "STFangSong", "Noto Serif SC", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const slip = ['东', '海', '道', '鹈', '鹕', '驿'];
    for (let i = 0; i < slip.length; i++) ctx.fillText(slip[i], 1253, 108 + i * 31);
    ctx.fillStyle = '#c84b31';
    ctx.fillRect(1235, 314, 36, 36);
    ctx.fillStyle = '#f2ead4';
    ctx.font = '700 18px "STSong", serif';
    ctx.fillText('广', 1253, 333);
    ctx.restore();

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(236, 226, 200, 0.9)',
      border: '#1e1c1a',
      accent: '#c84b31',
      text: '#1c1a18',
      sub: '#1d4e78',
      stamp: '浮',
      stampBg: '#c84b31',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['11-ukiyoe'] = { id: '11-ukiyoe', render };
})(window);
