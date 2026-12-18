(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  // Baked thumbnails of all 21 real era canvases rendered at their mid timestamp!
  const _thumbCache = new Map();
  const THUMB_W = 320;
  const THUMB_H = 180;

  // Pick representative local timestamp per era so EVERY gallery cell showcases its recognizable pelican!
  const THUMB_LOCALS = {
    bauhaus: 1.5,
    oscilloscope: 1.5,
    vaporwave: 1.5
  };

  function getEraThumbnail(era) {
    if (_thumbCache.has(era.id)) return _thumbCache.get(era.id);
    const scene = P.scenes.get(era.id);
    const c = document.createElement('canvas');
    c.width = THUMB_W;
    c.height = THUMB_H;
    const cx = c.getContext('2d');
    if (scene && typeof scene.render === 'function') {
      cx.save();
      cx.scale(THUMB_H / B.LOGICAL_H, THUMB_H / B.LOGICAL_H);
      cx.translate(-B.LEFT_X, 0);
      const tLocal = THUMB_LOCALS[era.id] != null ? THUMB_LOCALS[era.id] : 3.0;
      const sampleT = era.start + tLocal;
      const thumbDx = B.SCROLL_SPEED * (3 - tLocal);
      cx.translate(thumbDx, 0);
      try {
        R.withPoseShift(-thumbDx, () => {
          const pose = R.computePose(sampleT);
          scene.render(cx, sampleT, tLocal, { dx: thumbDx, scrollDx: thumbDx, pose, era, inOutroThumb: true });
        });
      } catch (e) {
        cx.fillStyle = '#222';
        cx.fillRect(B.LEFT_X - thumbDx, 0, B.PANEL_WIDTH, B.LOGICAL_H);
      }
      cx.restore();
    }
    _thumbCache.set(era.id, c);
    return c;
  }

  function drawPressSeatCell(ctx, x, y, w, h, t, flashAmt, zipProg) {
    // Cell #22: Empty press conference podium with row of unbranded microphones,
    // nameplate "鹈鹕（本人）", empty chair — and on the final beat, the pelican zips past behind!
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Backdrop gallery curtain (dark slate blue press wall)
    const wall = ctx.createLinearGradient(x, y, x, y + h);
    wall.addColorStop(0, '#1e2736');
    wall.addColorStop(1, '#101621');
    ctx.fillStyle = wall;
    ctx.fillRect(x, y, w, h);

    // Subtle press-room geometric step-and-repeat dots (NO real media logos!)
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let ry = y + 14; ry < y + h * 0.54; ry += 20) {
      for (let rx = x + 16; rx < x + w; rx += 32) {
        ctx.fillRect(rx, ry, 10, 3);
      }
    }

    // Softly draped press-room backdrop curtains & subtle ambient uplight behind empty chair
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let cxCurt = x; cxCurt < x + w; cxCurt += w * 0.085) {
      ctx.fillRect(cxCurt, y, w * 0.032, h * 0.72);
    }
    const walkwayY = y + h * 0.56;
    const walkwayGlow = ctx.createLinearGradient(x, walkwayY - h * 0.34, x, walkwayY + h * 0.04);
    walkwayGlow.addColorStop(0, 'rgba(255, 232, 180, 0)');
    walkwayGlow.addColorStop(0.75, 'rgba(255, 232, 180, 0.14)');
    walkwayGlow.addColorStop(1, 'rgba(255, 232, 180, 0.22)');
    ctx.fillStyle = walkwayGlow;
    ctx.fillRect(x, walkwayY - h * 0.34, w, h * 0.38);
    // Soft shadow transition to dais floor (no stark hard mezzanine bar!)
    const floorG = ctx.createLinearGradient(x, walkwayY - h * 0.02, x, y + h * 0.76);
    floorG.addColorStop(0, 'rgba(18, 22, 32, 0.22)');
    floorG.addColorStop(0.35, '#151a24');
    floorG.addColorStop(1, '#10141c');
    ctx.fillStyle = floorG;
    ctx.fillRect(x, walkwayY, w, h - (walkwayY - y));

    // Pelican rides briskly across the lit rear corridor BEHIND the empty seat & mics!
    if (zipProg >= 0 && zipProg <= 1) {
      ctx.save();
      const px = B.lerp(x - w * 0.24, x + w * 1.24, zipProg);
      const py = walkwayY - h * 0.02;
      // Subtle horizontal motion-streak wind lines trailing behind the flash-past gag
      ctx.strokeStyle = 'rgba(255, 240, 188, 0.34)';
      ctx.lineWidth = Math.max(1, w * 0.006);
      for (const [dy, len] of [[-0.24, 0.16], [-0.15, 0.22], [-0.07, 0.14]]) {
        ctx.beginPath();
        ctx.moveTo(px - w * 0.07, py + h * dy);
        ctx.lineTo(px - w * (0.07 + len), py + h * dy);
        ctx.stroke();
      }
      ctx.translate(px, py);
      const sc = (h / B.LOGICAL_H) * 0.96;
      ctx.scale(sc, sc);
      ctx.translate(-500, -842);
      const zipPose = R.computePose(t * 1.8, { shiftX: 0 });
      ctx.save();
      ctx.globalAlpha = 0.26;
      R.drawPelicanBikeSilhouette(ctx, zipPose, 'rgba(255, 240, 188, 0.72)', 'rgba(255, 240, 188, 0.88)', 12);
      ctx.restore();
      R.drawStandardPelicanBike(ctx, zipPose, {
        stroke: '#0d1117',
        frameColor: '#ff5245',
        bodyColor: '#ffffff',
        lineWidth: 2.8
      });
      ctx.restore();
    }

    // Empty sculpted executive press chair (curved shoulder bolster + armrests, NOT a flat monitor!)
    const cx = x + w * 0.5;
    const deskY = y + h * 0.72;
    const chTop = y + h * 0.565;
    const chG = ctx.createLinearGradient(cx - w * 0.11, chTop, cx + w * 0.11, deskY);
    chG.addColorStop(0, '#3e4552');
    chG.addColorStop(0.55, '#2b303a');
    chG.addColorStop(1, '#1c2028');
    ctx.fillStyle = chG;
    ctx.strokeStyle = '#687386';
    ctx.lineWidth = Math.max(1, w * 0.006);
    // Curved tapered backrest
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.095, deskY + h * 0.01);
    ctx.bezierCurveTo(cx - w * 0.105, chTop + h * 0.04, cx - w * 0.085, chTop, cx, chTop);
    ctx.bezierCurveTo(cx + w * 0.085, chTop, cx + w * 0.105, chTop + h * 0.04, cx + w * 0.095, deskY + h * 0.01);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Subtle padded leather armrests flanking chair seat
    ctx.fillStyle = '#262b35';
    K.roundRect(ctx, cx - w * 0.135, y + h * 0.655, w * 0.036, h * 0.08, w * 0.01); ctx.fill(); ctx.stroke();
    K.roundRect(ctx, cx + w * 0.099, y + h * 0.655, w * 0.036, h * 0.08, w * 0.01); ctx.fill(); ctx.stroke();
    // Tufted horizontal stitching crease
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.068, y + h * 0.625); ctx.lineTo(cx + w * 0.068, y + h * 0.625);
    ctx.stroke();

    // Press table draped in burgundy cloth
    ctx.fillStyle = '#4e1f27';
    ctx.fillRect(x + w * 0.06, deskY, w * 0.88, h - (deskY - y));
    ctx.fillStyle = '#6c2b35';
    ctx.fillRect(x + w * 0.05, deskY, w * 0.9, h * 0.055);

    // Row of crisp unbranded press microphones with subtle metallic rim highlights!
    const micCount = 5;
    for (let i = 0; i < micCount; i++) {
      const mx = cx + (i - (micCount - 1) * 0.5) * (w * 0.155);
      const tilt = (i - 2) * w * 0.008;
      ctx.fillStyle = '#1b1f26';
      ctx.fillRect(mx - w * 0.015, deskY - h * 0.012, w * 0.03, h * 0.016);
      ctx.strokeStyle = '#5c6678';
      ctx.lineWidth = Math.max(1.2, w * 0.007);
      ctx.beginPath();
      ctx.moveTo(mx, deskY - h * 0.012);
      ctx.lineTo(mx + tilt, deskY - h * 0.13);
      ctx.stroke();
      ctx.fillStyle = '#1c2128';
      ctx.strokeStyle = '#6c778a';
      ctx.lineWidth = Math.max(0.8, w * 0.003);
      ctx.beginPath();
      ctx.ellipse(mx + tilt, deskY - h * 0.145, w * 0.015, h * 0.024, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Crisp white tent nameplate: "鹈鹕（本人）"
    const npW = w * 0.42;
    const npH = h * 0.155;
    ctx.fillStyle = '#f8f5ec';
    ctx.strokeStyle = '#2b251c';
    ctx.lineWidth = Math.max(1, w * 0.006);
    ctx.fillRect(cx - npW / 2, deskY + h * 0.08, npW, npH);
    ctx.strokeRect(cx - npW / 2, deskY + h * 0.08, npW, npH);
    ctx.fillStyle = '#1a1510';
    ctx.font = `bold ${Math.max(8, Math.round(h * 0.092))}px "Noto Serif SC", "Microsoft YaHei", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('鹈鹕（本人）', cx, deskY + h * 0.16);

    // Camera flash illumination on strong beats!
    if (flashAmt > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 248, ${flashAmt * 0.72})`;
      ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
  }

  function computeGridCells() {
    // 6x4 exhibition wall occupying ~90% of screen width (PANEL_WIDTH = 1777.78 -> ~1600px wide!)
    // Rows 0, 1, 2: 6 cells each (18 cells). Row 3: 4 cells centered (eras 19, 20, 21 + Cell #22 empty seat). Total = 22!
    const wallW = B.PANEL_WIDTH * 0.90; // 1600
    const gapX = 18;
    const gapY = 18;
    const cellW = (wallW - gapX * 5) / 6; // 251.67
    const cellH = cellW * (9 / 16);       // 141.56
    const totalH = cellH * 4 + gapY * 3;  // 620.25
    const startX = B.CENTER_X - wallW / 2; // -300
    const startY = 148;

    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        cells.push({
          idx: r * 6 + c,
          x: startX + c * (cellW + gapX),
          y: startY + r * (cellH + gapY),
          w: cellW,
          h: cellH
        });
      }
    }
    const row4W = cellW * 4 + gapX * 3;
    const row4X = B.CENTER_X - row4W / 2;
    for (let c = 0; c < 4; c++) {
      cells.push({
        idx: 18 + c,
        x: row4X + c * (cellW + gapX),
        y: startY + 3 * (cellH + gapY),
        w: cellW,
        h: cellH
      });
    }
    return { cells, wallW, totalH, startX, startY };
  }

  const GRID = computeGridCells();

  P.scenes.register('outro', {
    render(ctx, t, local, env) {
      // Outro runs t in [131, 143] (local in [0, 12]), and overlaps [128, 131] entering from right!
      const dx = env && env.dx != null ? env.dx : 0;

      ctx.save();
      ctx.translate(-dx, 0);

      // Warm dark museum exhibition wall background
      const bg = ctx.createRadialGradient(500, 440, 120, 500, 500, 1180);
      bg.addColorStop(0, '#2a2622');
      bg.addColorStop(0.65, '#191714');
      bg.addColorStop(1, '#0c0b09');
      ctx.fillStyle = bg;
      ctx.fillRect(B.LEFT_X - 60, -40, B.PANEL_WIDTH + 120, B.LOGICAL_H + 80);

      // Subtle museum track lighting glow from ceiling
      const spot = ctx.createLinearGradient(0, 0, 0, 260);
      spot.addColorStop(0, 'rgba(255, 232, 182, 0.14)');
      spot.addColorStop(1, 'rgba(255, 232, 182, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(B.LEFT_X, 0, B.PANEL_WIDTH, 260);

      // Camera push toward Cell #22 during local ∈ [4.2, 7.6] (t ∈ [135.2, 138.6])
      const cell22 = GRID.cells[21];
      const pushIn = B.easeInOutCubic(B.clamp((local - 4.2) / 3.2, 0, 1));
      const c22x = cell22.x + cell22.w * 0.5;
      const c22y = cell22.y + cell22.h * 0.5;
      const camZoom = B.lerp(1.0, 4.15, pushIn);
      const camCX = B.lerp(B.CENTER_X, c22x, pushIn);
      const camCY = B.lerp(475, c22y, pushIn);

      // Camera flash pulses on strong beats illuminating the empty chair!
      let flashAmt = 0;
      for (const ft of [136.0, 137.0, 137.5, 138.0]) {
        const dt = t - ft;
        if (dt >= 0 && dt < 0.35) {
          flashAmt = Math.max(flashAmt, Math.exp(-dt * 12));
        }
      }

      // Final-beat zip behind empty seat (t ∈ [141.15, 142.3], bell rings at t = 142.0!)
      const zipProg = (t >= 141.15 && t <= 142.35) ? (t - 141.15) / 1.15 : -1;

      // Draw full 22-cell gallery wall in camera space
      ctx.save();
      ctx.translate(B.CENTER_X, 460);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-camCX, -camCY);

      // Museum wall title header above grid
      ctx.fillStyle = '#e8d7b2';
      ctx.font = 'bold 28px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.fillText('《鹈鹕测试》历代答卷展  ·  21 Eras Retrospective', B.CENTER_X, 96);

      // Render all 21 real era thumbnails in gilded museum frames!
      for (let i = 0; i < 21; i++) {
        const cell = GRID.cells[i];
        const era = B.ERAS[i];
        const thumb = getEraThumbnail(era);

        // Subtle gallery frame border
        ctx.fillStyle = '#0e0c0a';
        ctx.fillRect(cell.x - 4, cell.y - 4, cell.w + 8, cell.h + 8);
        ctx.drawImage(thumb, cell.x, cell.y, cell.w, cell.h);
        ctx.strokeStyle = '#9f8249';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(cell.x - 1, cell.y - 1, cell.w + 2, cell.h + 2);

        // Mini label badge
        ctx.fillStyle = 'rgba(0,0,0,0.68)';
        ctx.fillRect(cell.x, cell.y + cell.h - 22, cell.w, 22);
        ctx.fillStyle = '#f2e4c2';
        ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${String(era.num).padStart(2, '0')} ${era.zh}`, cell.x + 6, cell.y + cell.h - 7);
      }

      // Render Cell #22: Empty Press Conference Seat!
      ctx.fillStyle = '#0e0c0a';
      ctx.fillRect(cell22.x - 5, cell22.y - 5, cell22.w + 10, cell22.h + 10);
      drawPressSeatCell(ctx, cell22.x, cell22.y, cell22.w, cell22.h, t, flashAmt, zipProg);
      ctx.strokeStyle = '#e7bd65';
      ctx.lineWidth = 3;
      ctx.strokeRect(cell22.x - 1, cell22.y - 1, cell22.w + 2, cell22.h + 2);

      ctx.restore(); // end gallery zoom

      // Global soft flash bloom when paparazzi cameras snap!
      if (flashAmt > 0.02) {
        ctx.fillStyle = `rgba(255, 253, 240, ${flashAmt * 0.22})`;
        ctx.fillRect(B.LEFT_X, 0, B.PANEL_WIDTH, B.LOGICAL_H);
      }

      // Subtitles centered neatly below exhibition wall!
      const sub1 = B.smoothstep(0.6, 1.2, local) * (1 - B.smoothstep(4.2, 4.9, local));
      const sub2 = B.smoothstep(7.2, 7.8, local);

      if (sub1 > 0.01) {
        ctx.save();
        ctx.globalAlpha = sub1;
        ctx.fillStyle = '#f8f0dc';
        ctx.font = 'bold 40px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
        ctx.textAlign = 'center';
        ctx.fillText('截至目前，人类共提交了 21 份答卷。', B.CENTER_X, 868);
        ctx.restore();
      }
      if (sub2 > 0.01) {
        ctx.save();
        ctx.globalAlpha = sub2;
        ctx.fillStyle = '#f8f0dc';
        ctx.font = 'bold 42px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
        ctx.textAlign = 'center';
        ctx.fillText('鹈鹕本人对此尚未发表评论。', B.CENTER_X, 868);
        if (t >= 142.0) {
          ctx.fillStyle = '#e7bd65';
          ctx.font = 'italic 22px "Georgia", "Noto Serif SC", serif';
          ctx.fillText('♪ （叮铃——）', B.CENTER_X, 922);
        }
        ctx.restore();
      }

      // Subtle fade-in road edge hint during handoff from Era 21 (t < 132)
      if (t < 131.5) {
        ctx.save();
        ctx.strokeStyle = 'rgba(40, 230, 255, 0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(B.LEFT_X, B.GROUND_Y);
        ctx.lineTo(B.RIGHT_X, B.GROUND_Y);
        ctx.stroke();
        ctx.restore();
      }

      K.drawVignette(ctx, 0.34, 0.44);
      ctx.restore();
    }
  });
})(window);
