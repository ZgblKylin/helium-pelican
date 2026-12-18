(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const I = P.INK;
  const R = P.RIG;

  // Era 06: Along the River During the Qingming Festival (c. 1100 CE, 清明上河图)
  // Uses shared P.INK.getXuanPaper('qingming', 'silk').
  // CRITICAL REQUIREMENTS:
  //   - Realistic architectural scale: wooden Rainbow Bridge (虹桥), Song taverns & street houses
  //     must be clearly TALLER than the pelican!
  //   - Background synced directly to world scroll so left/right panel edges stay fixed without drift.
  //   - Riding over the Rainbow Bridge samples deck height separately under REAR WHEEL and FRONT WHEEL,
  //     lifting & pitching the bike+pelican smoothly along the arched bridge crest (and returning to
  //     flat GROUND_Y = 842, pitch = 0 at both edges!).
  //   - Townsfolk & bridge pedestrians stop, turn heads, and point at the bicycle!

  const BRIDGE_START = 140;
  const BRIDGE_END = 880;
  const BRIDGE_ARCH_H = 148;

  // Exact deck surface Y at world coordinate x
  function deckYAt(x) {
    if (x <= BRIDGE_START || x >= BRIDGE_END) return B.GROUND_Y;
    const u = (x - BRIDGE_START) / (BRIDGE_END - BRIDGE_START);
    const s = Math.sin(Math.PI * u);
    return B.GROUND_Y - BRIDGE_ARCH_H * s * s; // Smooth C1 arch!
  }

  function drawSongBuilding(ctx, x, baseY, w, h, seed, signText) {
    ctx.save();
    // Timber & plaster Song townhouse (clearly taller than the pelican ~440 units -> buildings 460..580 tall!)
    const wall = '#dfd0a8';
    const ink = '#2e251c';
    ctx.fillStyle = wall;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.strokeRect(x, baseY - h, w, h);

    // Timber posts (jiehua ruler-drawn ink lines!)
    ctx.strokeStyle = '#4e3622'; ctx.lineWidth = 3.2;
    for (let px = x + 16; px < x + w; px += Math.max(44, w / 5)) {
      ctx.beginPath(); ctx.moveTo(px, baseY - h); ctx.lineTo(px, baseY); ctx.stroke();
    }
    // Second floor lintel & wooden lattice windows
    const floorY = baseY - h * 0.48;
    ctx.fillStyle = '#5c4129';
    ctx.fillRect(x - 10, floorY - 8, w + 20, 14);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.strokeRect(x - 10, floorY - 8, w + 20, 14);

    // Upper floor balcony & lattice windows
    for (let wx = x + 24; wx < x + w - 42; wx += 62) {
      ctx.fillStyle = '#c89e64';
      ctx.fillRect(wx, floorY - 122, 42, 74);
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.strokeRect(wx, floorY - 122, 42, 74);
      // Cross lattice
      for (let ly = floorY - 106; ly < floorY - 50; ly += 14) {
        ctx.beginPath(); ctx.moveTo(wx, ly); ctx.lineTo(wx + 42, ly); ctx.stroke();
      }
    }
    // Ground floor open tavern shopfront
    ctx.fillStyle = 'rgba(54, 40, 28, 0.55)';
    ctx.fillRect(x + 22, baseY - 150, w - 44, 150);
    // Blue-grey glazed roof tiles with upturned eaves (界画屋檐)
    ctx.fillStyle = '#4b5d69';
    ctx.beginPath();
    ctx.moveTo(x - 36, baseY - h + 20);
    ctx.quadraticCurveTo(x + w * 0.5, baseY - h - 78, x + w + 36, baseY - h + 20);
    ctx.lineTo(x + w + 22, baseY - h + 32);
    ctx.lineTo(x - 22, baseY - h + 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    // Ridge line & end finials
    ctx.strokeStyle = '#2d373d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w * 0.16, baseY - h - 22); ctx.lineTo(x + w * 0.84, baseY - h - 22); ctx.stroke();

    // Hanging cloth wine pennant (酒旗)
    if (signText) {
      const fx = x + w - 22;
      const fy = floorY + 12;
      ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 52, fy - 12); ctx.stroke();
      ctx.fillStyle = '#9e3628';
      ctx.fillRect(fx + 22, fy - 6, 36, 72);
      ctx.strokeStyle = '#f0e2c2'; ctx.lineWidth = 1.4;
      ctx.strokeRect(fx + 25, fy - 3, 30, 66);
      ctx.fillStyle = '#f4e6c6';
      ctx.font = '700 22px "STKaiTi", "SimKai", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signText[0], fx + 40, fy + 18);
      if (signText[1]) ctx.fillText(signText[1], fx + 40, fy + 44);
    }
    ctx.restore();
  }

  function drawTownsfolk(ctx, x, y, lookRight, pointing, robeColor, seed) {
    ctx.save();
    ctx.translate(x, y);
    const dir = lookRight ? 1 : -1;
    // Small realistic Song pedestrian height (~110-130 units vs 500-unit tall buildings!)
    const ink = '#282018';
    ctx.fillStyle = robeColor || '#5e7682';
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    // Flowing Song robe
    ctx.beginPath();
    ctx.moveTo(-11, -68); ctx.lineTo(11, -68); ctx.lineTo(16, -2); ctx.lineTo(-16, -2); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Head turned toward passing pelican
    ctx.fillStyle = '#e5cfa4';
    ctx.beginPath(); ctx.arc(dir * 2, -80, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Song dynasty cap/bun
    ctx.fillStyle = '#26201a';
    ctx.beginPath(); ctx.arc(dir * -1, -88, 6.5, Math.PI, 0); ctx.fill();
    // Pointing arm toward the bicycle!
    if (pointing) {
      ctx.strokeStyle = robeColor || '#5e7682'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(dir * 7, -60); ctx.lineTo(dir * 26, -74); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(dir * 26, -74); ctx.lineTo(dir * 32, -77); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBoat(ctx, x, y, scale, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.8 + x * 0.01) * 3);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#735133';
    ctx.strokeStyle = '#282018'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-90, -14); ctx.quadraticCurveTo(0, 18, 95, -18);
    ctx.lineTo(80, 6); ctx.quadraticCurveTo(0, 28, -76, 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Arched bamboo mat canopy
    ctx.fillStyle = '#c4a672';
    ctx.beginPath();
    ctx.moveTo(-40, -10); ctx.quadraticCurveTo(0, -48, 42, -10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawQingmingRig(ctx, p) {
    const ink = '#241e16';
    ctx.save();
    // Far leg & crank
    ctx.strokeStyle = '#4a3d2f'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#b0783c', outline: ink, outlineW: 1.8, scale: p.scale, thighColor: '#dfd3b6',
    });
    // Fine-line jiehua wheels
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: '#2a2219', tireW: 6.2, rim: '#7b5b3c', spoke: 'rgba(38,30,22,0.58)', spokeW: 1.1, hub: '#2a2219' });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: '#2a2219', tireW: 6.2, rim: '#7b5b3c', spoke: 'rgba(38,30,22,0.58)', spokeW: 1.1, hub: '#2a2219' });
    R.drawBikeChain(ctx, p, ink, 1.8);
    R.drawBikeFrame(ctx, p, { frame: '#4a6b78', frameW: 6.2, metal: '#6a5640', metalW: 3.6, bar: ink, barW: 4.5, saddle: '#6a3e22' });

    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#dfd5bc'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f2ead4'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#c8844c'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.9; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#d9ae58'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.9; ctx.stroke();
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#e5dcc2'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = ink; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#c88a42', outline: ink, outlineW: 1.8, scale: p.scale, thighColor: '#f2ead4',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[5];
    const silk = I.getXuanPaper('qingming', 'silk');

    ctx.save();
    K.fillTiled(ctx, silk, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): Bianjing distant willow banks & cargo river boats
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    // Faint distant city roofs & skyline
    ctx.fillStyle = 'rgba(112, 102, 82, 0.24)';
    ctx.beginPath();
    ctx.moveTo(-1000, 620);
    for (let x = -1000; x <= 2000; x += 140) {
      ctx.lineTo(x, 540 + Math.sin(x * 0.008) * 32);
    }
    ctx.lineTo(2000, 740); ctx.lineTo(-1000, 740); ctx.closePath(); ctx.fill();
    // Distant Bian river band
    ctx.fillStyle = 'rgba(92, 118, 122, 0.28)';
    ctx.fillRect(-1000, 735, 3000, 130);
    drawBoat(ctx, 290, 770, 0.85, t);
    drawBoat(ctx, 730, 785, 0.72, t + 1);
    ctx.restore();

    // 2. Midground (1.0x world coords, STRICTLY pinned to panel boundaries!)
    // River passing UNDER the Rainbow Bridge
    ctx.fillStyle = '#8fa4a2';
    ctx.fillRect(BRIDGE_START + 20, B.GROUND_Y - 12, BRIDGE_END - BRIDGE_START - 40, 200);
    ctx.strokeStyle = 'rgba(42, 62, 66, 0.35)'; ctx.lineWidth = 1.8;
    for (let ry = B.GROUND_Y + 20; ry < 980; ry += 18) {
      ctx.beginPath();
      for (let rx = BRIDGE_START + 30; rx < BRIDGE_END - 30; rx += 60) {
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 20, ry + Math.sin(t * 2 + rx * 0.03) * 3, rx + 42, ry);
      }
      ctx.stroke();
    }
    // Larger wooden cargo boat gliding beneath the arch!
    drawBoat(ctx, 510, B.GROUND_Y + 46, 1.05, t);

    // Tall, realistic-scale Song street houses flanking BOTH sides of the Rainbow Bridge!
    drawSongBuilding(ctx, -460, B.GROUND_Y, 270, 520, 101, '茶坊');
    drawSongBuilding(ctx, -180, B.GROUND_Y, 290, 585, 102, '酒楼');
    drawSongBuilding(ctx, 905, B.GROUND_Y, 295, 570, 103, '当铺');
    drawSongBuilding(ctx, 1215, B.GROUND_Y, 280, 515, 104, '米行');

    // Arched Wooden Rainbow Bridge (虹桥) — drawn cleanly between BRIDGE_START & BRIDGE_END!
    ctx.save();
    const steps = 42;
    const archTop = [];
    for (let i = 0; i <= steps; i++) {
      const bx = K.lerp(BRIDGE_START, BRIDGE_END, i / steps);
      archTop.push([bx, deckYAt(bx)]);
    }
    // Bridge interlocking timber arch ribs underneath
    ctx.fillStyle = '#a07246';
    ctx.strokeStyle = '#2b2016'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(archTop[0][0], archTop[0][1]);
    for (const [bx, by] of archTop) ctx.lineTo(bx, by);
    for (let i = archTop.length - 1; i >= 0; i--) ctx.lineTo(archTop[i][0], archTop[i][1] + 54);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Timber cross-beams (拱桥横梁)
    ctx.strokeStyle = '#3b2615'; ctx.lineWidth = 3;
    for (let i = 2; i < archTop.length - 1; i += 3) {
      ctx.beginPath(); ctx.moveTo(archTop[i][0], archTop[i][1] + 4); ctx.lineTo(archTop[i][0], archTop[i][1] + 52); ctx.stroke();
    }
    // Bridge balustrade posts & railings behind the pelican
    ctx.strokeStyle = '#4e331e'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < archTop.length; i++) {
      if (i === 0) ctx.moveTo(archTop[i][0], archTop[i][1] - 48);
      else ctx.lineTo(archTop[i][0], archTop[i][1] - 48);
    }
    ctx.stroke();
    ctx.lineWidth = 3.2;
    for (let i = 0; i < archTop.length; i += 3) {
      ctx.beginPath(); ctx.moveTo(archTop[i][0], archTop[i][1]); ctx.lineTo(archTop[i][0], archTop[i][1] - 54); ctx.stroke();
      ctx.fillStyle = '#8b5e34';
      ctx.beginPath(); ctx.arc(archTop[i][0], archTop[i][1] - 56, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Flat Song earthen street left & right of bridge
    ctx.fillStyle = '#c4ab7e';
    ctx.fillRect(-1000, B.GROUND_Y, BRIDGE_START + 1010, 180);
    ctx.fillRect(BRIDGE_END - 10, B.GROUND_Y, 1200, 180);
    ctx.strokeStyle = '#3a2d20'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(BRIDGE_START, B.GROUND_Y);
    ctx.moveTo(BRIDGE_END, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y);
    ctx.stroke();

    // Townsfolk along the street & Rainbow Bridge turning to stare and point at the pelican!
    const px = pose.groundCenter.x;
    const folks = [
      { x: 42, robe: '#526f7a', point: true },
      { x: 265, robe: '#8c563a', point: true },
      { x: 380, robe: '#667a4e', point: false },
      { x: 520, robe: '#7e4034', point: true },
      { x: 645, robe: '#4f6278', point: true },
      { x: 775, robe: '#9e7c3e', point: false },
      { x: 965, robe: '#5b6c58', point: true },
    ];
    for (let i = 0; i < folks.length; i++) {
      const f = folks[i];
      drawTownsfolk(ctx, f.x, deckYAt(f.x) - 10, px > f.x, f.point || Math.abs(px - f.x) < 260, f.robe, 700 + i);
    }

    // 3. CRITICAL: Sample deck height separately under REAR WHEEL and FRONT WHEEL!
    // Keeps pelican genuinely smaller than the Song buildings AND smoothly climbing/tilting over Rainbow Bridge!
    const heroScale = 0.68; // Realistic pelican scale relative to towering Song taverns!
    const halfBase = 124 * heroScale;
    const rearX = px - halfBase;
    const frontX = px + halfBase;
    const rearY = deckYAt(rearX);
    const frontY = deckYAt(frontX);
    const midY = (rearY + frontY) * 0.5;
    const bridgePitch = Math.atan2(frontY - rearY, frontX - rearX);

    const qPose = R.computePose(t, { scale: heroScale, pitch: bridgePitch });
    R.setPoseShiftX(qPose, pose._shiftX || 0);
    R.shiftPose(qPose, 0, midY - B.GROUND_Y);

    // Subtle ground contact shadow matching bridge slope!
    ctx.save();
    ctx.translate(px, midY + 4);
    ctx.rotate(bridgePitch);
    ctx.fillStyle = 'rgba(42, 30, 18, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, 0, 130, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    drawQingmingRig(ctx, qPose);

    // Subtle deadpan Song handscroll caption
    I.drawSeal(ctx, 1020, 215, 36, '汴京', { color: '#a63226', paper: '#e2d1a9' });

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(226, 209, 169, 0.90)',
      border: '#5a432b',
      accent: '#9e3628',
      text: '#221a12',
      sub: '#54402b',
      stamp: '宋',
      stampBg: '#9e3628',
      zhFont: '"STKaiTi", "SimKai", "Noto Serif SC", serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['06-qingming'] = { id: '06-qingming', render };
})(window);
