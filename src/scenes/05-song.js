(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const I = P.INK;
  const R = P.RIG;

  // Era 05: Song Dynasty Blue-Green Ink Landscape (c. 1000 CE, homage to Fan Kuan 《溪山行旅图》)
  // Uses shared P.INK module (xuan paper, raindrop cun, wet wash, mist bands, seals).
  // SPECIAL PACING & CAMERA (strict prompt spec!):
  //   1 : 3 : 1 pacing => 0..1.2s close-up, 1.2..4.8s monumental wide pullback, 4.8..6.0s return close-up!
  //   Zoom MUST pivot around current centered world anchor Q = (500 - dx, 842) so pelican stays dead-center!
  //   Extra scroll speed (~+100 px/s peak via B.songExtraDist(local)) during wide pullback lets the tiny
  //   pelican genuinely climb UP a winding bluestone mountain path toward the high ridge ("山脚小径 · 奋力爬坡中"),
  //   then smoothly return to ground y = 842 & scale 1.0 before the exit frame edge!

  function pathHeightAtLocal(local) {
    // Smooth climb peaking inside wide shot [1.2, 4.8], returning to exact 0 at boundaries!
    const up = K.smoothstep(1.2, 3.8, local);
    const down = 1 - K.smoothstep(4.3, 5.5, local);
    return -185 * up * down; // Negative Y = climbing UPWARD!
  }

  function pathSlopeAtLocal(local) {
    const dt = 0.04;
    const dy = pathHeightAtLocal(Math.min(6, local + dt)) - pathHeightAtLocal(Math.max(0, local - dt));
    const dx = B.SCROLL_SPEED * dt * 2;
    return Math.atan2(dy, dx);
  }

  function drawPine(ctx, x, y, s, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    I.brushStroke(ctx, [[0, 0], [8, -42], [-10, -88], [14, -128]], {
      color: '#1f231e', width: 9, dry: 0.3, seed,
    });
    const clusters = [[-22, -78, 36], [24, -108, 42], [-6, -138, 34]];
    for (let i = 0; i < clusters.length; i++) {
      const [cx, cy, r] = clusters[i];
      ctx.fillStyle = i === 1 ? 'rgba(46, 92, 68, 0.72)' : 'rgba(32, 64, 52, 0.78)';
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#18241d'; ctx.lineWidth = 1.6;
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 7, cy);
        ctx.lineTo(cx + k * 10, cy - r * 0.42);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawSongRig(ctx, p) {
    const ink = '#1a1d1a';
    ctx.save();
    // Far leg & crank
    ctx.strokeStyle = '#2d3a36'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#9c7848', outline: ink, outlineW: 2.2, scale: p.scale, thighColor: '#dfd7c4',
    });

    // Wheels
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: ink, tireW: 7, rim: '#486b66', spoke: 'rgba(30,36,32,0.55)', hub: ink });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: ink, tireW: 7, rim: '#486b66', spoke: 'rgba(30,36,32,0.55)', hub: ink });
    R.drawBikeChain(ctx, p, ink, 2.2);
    R.drawBikeFrame(ctx, p, { frame: '#2c5c63', frameW: 7, metal: '#4a6b5c', metalW: 4, bar: ink, barW: 5, saddle: '#4a3220' });

    // Pelican in mineral white + subtle malachite/ochre wash + flying-white brush contour
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#e5dcc8'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f2ead8'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = 'rgba(182, 126, 72, 0.72)'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = 'rgba(208, 162, 88, 0.85)'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();

    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#dfd8c6'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = 'rgba(42, 82, 80, 0.42)';
    ctx.beginPath(); ctx.ellipse(p.wingBack.x + 24, p.torso.y + 8, 52, 24, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = ink; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#b88848', outline: ink, outlineW: 2.2, scale: p.scale, thighColor: '#f2ead8',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[4];
    const paper = I.getXuanPaper('song', 'song');
    const dx = env.scrollDx || 0;
    const isThumb = !!env.thumbnail;

    // 1 : 3 : 1 camera pacing: 0..1.2 close-up, 1.2..4.8 monumental wide pullback, 4.8..6.0 close-up
    const pullOut = isThumb ? 0.55 : K.smoothstep(0.95, 1.65, local) * (1 - K.smoothstep(4.55, 5.25, local));
    const camZoom = K.lerp(1.0, 0.42, pullOut);

    // Extra uphill scroll shift strictly bounded inside wide pullback so boundaries stay rock solid!
    const extraX = isThumb ? 0 : B.songExtraDist(local) * pullOut;
    const anchorX = 500 - dx; // World anchor Q = (500 - dx, 842)!
    const climbY = isThumb ? -40 : pathHeightAtLocal(local);
    const slope = isThumb ? -0.14 : pathSlopeAtLocal(local);
    const anchorY = B.GROUND_Y;

    ctx.save();
    // Subtle vertical paper scroll wash covering full zoomed viewport seamlessly!
    ctx.fillStyle = '#e8dec5';
    ctx.fillRect(-1600 - dx, -300, 4200, 1600);
    K.fillTiled(ctx, paper, -1600 - dx, -300, 4200, 1600);

    // Zoom strictly around Q = (500 - dx, 842) so pelican remains centered throughout pullback!
    ctx.translate(anchorX, anchorY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-anchorX, -anchorY);

    // Wide paper wash backdrop inside zoomed space
    K.fillTiled(ctx, paper, -2800, -1800, 6800, 3400);

    // 1. Monumental Fan Kuan Main Peak (青绿山水巨峰主山) towering dramatically above!
    ctx.save();
    const peakCX = anchorX + 120 - extraX * 0.2;
    // Soft atmospheric far ridge left & right (organic jagged silhouettes)
    const makeRidge = (cx, baseW, peakH, seed) => {
      const pts = [[cx - baseW, 960]];
      const rng = K.seededRandom(seed);
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = K.lerp(cx - baseW, cx + baseW, u);
        const profile = Math.pow(Math.sin(u * Math.PI), 0.72);
        const jag = (rng() - 0.5) * peakH * 0.16;
        pts.push([x, 960 - profile * peakH + jag]);
      }
      pts.push([cx + baseW, 960]);
      return pts;
    };
    I.inkWash(ctx, makeRidge(peakCX - 1020, 920, 1520, 501), '#4a6e70', 0.22, 501);
    I.inkWash(ctx, makeRidge(peakCX + 1120, 960, 1620, 502), '#3d635e', 0.20, 502);

    // Central Monumental Peak dominating the entire vertical vista!
    const peakPts = makeRidge(peakCX, 880, 2260, 503);
    I.inkWash(ctx, peakPts, '#223834', 0.44, 503);
    // Blue-green azurite/malachite ridge washes (石青石绿)
    I.inkWash(ctx, makeRidge(peakCX - 120, 620, 2140, 504), '#2d626e', 0.34, 504);
    I.inkWash(ctx, makeRidge(peakCX + 80, 720, 1460, 505), '#4a7d58', 0.28, 505);

    // Peak bold ink ridge outline
    I.brushStroke(ctx, peakPts.slice(1, peakPts.length - 1), { color: '#1b201c', width: 9, dry: 0.42, seed: 506 });

    // Authentic Fan Kuan raindrop texture strokes (雨点皴) blanketing the massive peak!
    I.raindropCun(ctx, peakCX - 40, -720, 420, 440, 280, 'rgba(20, 26, 22, 0.48)', 601);
    I.raindropCun(ctx, peakCX - 80, -240, 520, 320, 240, 'rgba(28, 46, 42, 0.4)', 602);
    I.raindropCun(ctx, peakCX + 120, 140, 460, 260, 180, 'rgba(24, 34, 28, 0.35)', 603);

    // Thin silvery cascading waterfall ribbon down the cliff!
    ctx.strokeStyle = 'rgba(242, 236, 220, 0.85)'; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(peakCX + 185, -820);
    ctx.quadraticCurveTo(peakCX + 198, -420, peakCX + 178, 120);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(36, 52, 48, 0.35)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(peakCX + 179, -820); ctx.lineTo(peakCX + 172, 120); ctx.stroke();

    // Soft floating mountain-waist cloud mist band (留白云雾)
    I.mistBand(ctx, peakCX - 1800, 160, 3600, 340, '#ece3cf', 0.86);
    ctx.restore();

    // 2. Winding uphill bluestone mountain path (exact Y matched to pathHeightAtLocal!)
    const pathPts = [];
    for (let lx = -1.5; lx <= 7.5; lx += 0.25) {
      const worldX = 500 - (lx - local) * B.SCROLL_SPEED - extraX * 0.45;
      const worldY = B.GROUND_Y + pathHeightAtLocal(Math.max(0, Math.min(6, lx)));
      pathPts.push([worldX, worldY]);
    }
    // Lower rock cliff face under the uphill path
    ctx.save();
    ctx.fillStyle = 'rgba(64, 78, 66, 0.32)';
    ctx.beginPath();
    ctx.moveTo(pathPts[0][0] - 800, pathPts[0][1]);
    for (const [px, py] of pathPts) ctx.lineTo(px, py);
    ctx.lineTo(pathPts[pathPts.length - 1][0] + 800, pathPts[pathPts.length - 1][1]);
    ctx.lineTo(pathPts[pathPts.length - 1][0] + 800, 1600);
    ctx.lineTo(pathPts[0][0] - 800, 1600);
    ctx.closePath(); ctx.fill();
    I.brushStroke(ctx, pathPts, { color: '#1e2620', width: 8, dry: 0.3, seed: 700 });
    I.brushStroke(ctx, pathPts.map(([x, y]) => [x, y + 26]), { color: 'rgba(42, 76, 68, 0.45)', width: 12, dry: 0.45, seed: 701 });
    ctx.restore();

    // Pine trees & boulders flanking the mountain path
    for (let k = -2; k <= 5; k++) {
      const lx = k * 1.1;
      const tx = 500 - (lx - local) * B.SCROLL_SPEED - extraX * 0.45;
      const ty = B.GROUND_Y + pathHeightAtLocal(Math.max(0, Math.min(6, lx)));
      drawPine(ctx, tx - 90, ty + 18, 0.9 + (k % 2) * 0.35, 800 + k * 7);
    }

    // 3. Draw Pelican riding uphill along the winding mountain road!
    // Apply exact climbY + subtle nose-up pitch matching path slope!
    const songPose = R.computePose(t, { pitch: Math.max(-0.22, Math.min(0.18, slope * 0.85)) });
    R.setPoseShiftX(songPose, pose._shiftX || 0);
    R.shiftPose(songPose, 0, climbY);
    drawSongRig(ctx, songPose);

    // Classic Song colophon annotation tracking the tiny climbing pelican during wide shot!
    if (pullOut > 0.25) {
      ctx.save();
      ctx.globalAlpha = pullOut;
      const tagX = anchorX;
      const tagY = anchorY + climbY - 460;
      ctx.strokeStyle = 'rgba(166, 38, 29, 0.72)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tagX, tagY + 34); ctx.lineTo(tagX, anchorY + climbY - 260); ctx.stroke();
      K.drawNoteTag(ctx, tagX, tagY, '山脚小径 · 奋力爬坡中', {
        align: 'center', bg: 'rgba(235, 226, 204, 0.9)', border: '#a6261d', color: '#24201a',
        size: 36, padX: 28, padY: 16, font: '700 36px "STKaiTi", "SimKai", "Noto Serif SC", serif',
      });
      ctx.restore();
    }

    // Seal & vertical inscription on mountain sky left
    I.drawVerticalText(ctx, peakCX - 760, -480, '溪山骑行图', {
      size: 62, color: '#1b201c', font: '"STKaiTi", "SimKai", serif',
    });
    I.drawSeal(ctx, peakCX - 760, -100, 68, '北宋', { color: '#a6261d', paper: '#ece3cf', inverted: true });

    ctx.restore();

    // Title Card (always un-zoomed & sharp in screen space!)
    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(235, 226, 204, 0.88)',
      border: '#2f5f66',
      accent: '#2f5f66',
      text: '#1c2420',
      sub: '#445854',
      stamp: '宋',
      stampBg: '#a6261d',
      zhFont: '"STKaiTi", "SimKai", "Noto Serif SC", serif',
    });
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['05-song'] = { id: '05-song', render };
})(window);
