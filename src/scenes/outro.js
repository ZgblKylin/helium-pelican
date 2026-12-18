(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Outro: Press Conference Exhibition Wall (12s: t = 131..143)
  // Layout: 6x4 exhibition grid — first 3 rows x 6 cells (18) + row 4 x 4 centered cells (4) = 22 cells total!
  // Cells 1..21: genuine miniature renders of each era scene at local = 3.0s (cached once deterministically!)
  // Cell 22: empty press conference seat — desk with generic microphones (zero logos), nameplate "鹈鹕（本人）", empty chair!
  // Timeline (outroLocal 0..12s):
  //   0..4s:  Panoramic wall, Caption 1: 「截至目前，人类共提交了 21 份答卷。」
  //   4..8s:  Smooth push-in to Cell 22; camera flashes on strong beats (5.0, 6.0, 7.0, 7.5)!
  //   8..11s: Hold on Cell 22; Caption 2: 「鹈鹕本人对此尚未发表评论。」
  //   11..12s: Final beat — pelican zips past behind the empty press seat without looking back, bell rings at 11.5s, freeze on empty chair!

  let _thumbCache = null;

  function getThumbnail(era) {
    if (!_thumbCache) _thumbCache = new Map();
    if (_thumbCache.has(era.id)) return _thumbCache.get(era.id);

    const sc = P.SCENES && P.SCENES[era.id];
    const tw = 320;
    const th = 180;
    const c = K.makeCanvas(tw, th);
    const tctx = c.getContext('2d');
    if (sc) {
      tctx.save();
      const s = th / B.LOGICAL_H;
      tctx.setTransform(s, 0, 0, s, (tw - B.LOGICAL_W * s) * 0.5, 0);
      const tMid = era.mid;
      const pose = R.computePose(tMid);
      sc.render(tctx, pose, tMid, 3.0, {
        era,
        scrollDx: 0,
        local: 3.0,
        thumbnail: true,
        centeredPose: R.computePose(tMid),
      });
      tctx.restore();
    } else {
      tctx.fillStyle = era.palette[0];
      tctx.fillRect(0, 0, tw, th);
    }
    _thumbCache.set(era.id, c);
    return c;
  }

  // Draw the empty press conference seat (used inside Cell 22 — both panoramic and full zoomed-in!)
  function drawPressSeat(ctx, x, y, w, h, local, flashAmt, showZoomPelican) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Backdrop press curtain / museum blue-grey wall
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#182436');
    bg.addColorStop(0.6, '#1f2e45');
    bg.addColorStop(1, '#121a26');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);

    // Subtle vertical curtain pleats + neutral diagonal emblem step-and-repeat ("PRESS" only, zero logos)
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = Math.max(1, w * 0.008);
    for (let px = x; px < x + w; px += w / 10) {
      ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(215, 224, 238, 0.09)';
    ctx.font = `700 ${Math.max(8, h * 0.07)}px "Georgia", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let ry = 0; ry < 4; ry++) {
      for (let rx = 0; rx < 3; rx++) {
        ctx.fillText('PRESS', x + (rx + 0.5 + (ry % 2) * 0.16) * (w / 3), y + (ry + 0.4) * (h / 5));
      }
    }

    // Dramatic ceiling spotlight pool onto empty chair
    const spot = ctx.createRadialGradient(x + w * 0.5, y + h * 0.48, w * 0.02, x + w * 0.5, y + h * 0.56, w * 0.52);
    spot.addColorStop(0, `rgba(255, 246, 222, ${0.28 + flashAmt * 0.55})`);
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(x, y, w, h);

    // Floor strip behind desk
    ctx.fillStyle = '#0e141d';
    ctx.fillRect(x, y + h * 0.72, w, h * 0.28);

    // Final beat gag: pelican zooms past BEHIND the desk & empty chair without looking back!
    if (showZoomPelican && local >= 11.0 && local <= 11.95) {
      const u = (local - 11.0) / 0.85;
      const pxWorld = K.lerp(x - w * 0.35, x + w * 1.38, u);
      const scale = (h * 0.48) / 420;
      const p = R.computePose(B.OUTRO_START + local, { scale });
      R.shiftPose(p, pxWorld - 500, y + h * 0.70 - B.GROUND_Y);
      // Slight motion blur ghost trails
      for (let g = 3; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.14 * (4 - g) / 3;
        ctx.translate(-g * w * 0.032, 0);
        R.drawStandardRig(ctx, p, { body: '#fffaf0', stroke: '#10141c', lineWidth: 2.2 });
        ctx.restore();
      }
      R.drawStandardRig(ctx, p, { body: '#fffaf0', stroke: '#10141c', lineWidth: 2.6 });
    }

    // Empty swivel chair centered behind desk
    const cx = x + w * 0.5;
    const chairW = w * 0.22;
    const chairH = h * 0.34;
    const chairY = y + h * 0.30;
    // Chair back
    ctx.fillStyle = '#252a33';
    K.roundRect(ctx, cx - chairW * 0.5, chairY, chairW, chairH, w * 0.03);
    ctx.fill();
    ctx.strokeStyle = '#5a6373';
    ctx.lineWidth = Math.max(1, w * 0.008);
    ctx.stroke();
    // Subtle cushion sheen
    ctx.fillStyle = `rgba(255,255,255,${0.06 + flashAmt * 0.14})`;
    K.roundRect(ctx, cx - chairW * 0.38, chairY + chairH * 0.12, chairW * 0.76, chairH * 0.65, w * 0.02);
    ctx.fill();

    // Press desk across front
    const deskY = y + h * 0.60;
    const deskH = h * 0.40;
    const dg = ctx.createLinearGradient(0, deskY, 0, y + h);
    dg.addColorStop(0, '#5d4029');
    dg.addColorStop(0.14, '#3e2919');
    dg.addColorStop(1, '#1e130b');
    ctx.fillStyle = dg;
    ctx.fillRect(x + w * 0.06, deskY, w * 0.88, deskH);
    // White table top edge
    ctx.fillStyle = '#dad4c6';
    ctx.fillRect(x + w * 0.05, deskY, w * 0.90, h * 0.038);

    // Row of generic microphones (zero brand logos!)
    const micOffsets = [-0.26, -0.17, -0.09, 0.09, 0.18, 0.27];
    for (let i = 0; i < micOffsets.length; i++) {
      const mx = cx + w * micOffsets[i];
      const baseY = deskY + h * 0.015;
      const tipY = deskY - h * (0.095 + (i % 2) * 0.025);
      // Stand
      ctx.strokeStyle = '#20242a';
      ctx.lineWidth = Math.max(1.2, w * 0.008);
      ctx.beginPath(); ctx.moveTo(mx, baseY); ctx.lineTo(mx, tipY); ctx.stroke();
      ctx.fillStyle = '#181a1f';
      ctx.beginPath(); ctx.ellipse(mx, baseY, w * 0.022, h * 0.012, 0, 0, Math.PI * 2); ctx.fill();
      // Foam wind screen
      const micColors = ['#2d3036', '#3d3f44', '#7e2a25', '#2a4a6a', '#35383e', '#564e3d'];
      ctx.fillStyle = micColors[i];
      K.roundRect(ctx, mx - w * 0.014, tipY - h * 0.048, w * 0.028, h * 0.052, w * 0.012);
      ctx.fill();
    }

    // Center nameplate tent card: "鹈鹕（本人）"
    const nw = w * 0.34;
    const nh = h * 0.135;
    const nx = cx - nw * 0.5;
    const ny = deskY + h * 0.075;
    ctx.fillStyle = '#f4eedf';
    ctx.fillRect(nx, ny, nw, nh);
    ctx.strokeStyle = '#2c241b';
    ctx.lineWidth = Math.max(1, w * 0.006);
    ctx.strokeRect(nx, ny, nw, nh);
    ctx.fillStyle = '#b48a3a';
    ctx.fillRect(nx, ny, nw, nh * 0.18);
    ctx.fillStyle = '#1c1814';
    ctx.font = `700 ${Math.max(7, nh * 0.44)}px "Noto Serif SC", "STSong", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('鹈鹕（本人）', cx, ny + nh * 0.60);

    // Subtle desk front cloth drape
    ctx.fillStyle = 'rgba(20, 32, 48, 0.72)';
    ctx.fillRect(x + w * 0.06, deskY + h * 0.25, w * 0.88, h * 0.15);

    // Camera flash illumination bloom
    if (flashAmt > 0.01) {
      ctx.fillStyle = `rgba(255, 252, 240, ${flashAmt * 0.78})`;
      ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    // Wall background (warm museum charcoal gallery wall)
    ctx.save();
    const wg = ctx.createLinearGradient(0, 0, 0, 1000);
    wg.addColorStop(0, '#1d1b18');
    wg.addColorStop(0.55, '#25211c');
    wg.addColorStop(1, '#141210');
    ctx.fillStyle = wg;
    ctx.fillRect(B.VIS_X_MIN - 120, -60, B.PANEL_WIDTH + 240, 1120);

    // Subtle gallery plaster grain
    const grain = K.makeGrainTile('outro-wall', 512, {
      base: 'rgba(36, 32, 28, 0.0)',
      dark: 'rgba(0, 0, 0, 0.12)',
      light: 'rgba(255, 244, 220, 0.04)',
      specks: 1800,
      fibers: 60,
      seed: 'gallery-wall',
    });
    ctx.globalAlpha = 0.7;
    K.fillTiled(ctx, grain, B.VIS_X_MIN - 80, -20, B.PANEL_WIDTH + 160, 1040);
    ctx.globalAlpha = 1;

    // 6x4 Exhibition Grid: rows 0..2 have 6 cells, row 3 has 4 centered cells = 22 cells total!
    const wallW = B.PANEL_WIDTH * 0.90; // ~1600 logical units
    const cols = 6;
    const rows = 4;
    const gapX = 24;
    const gapY = 22;
    const cellW = (wallW - gapX * (cols - 1)) / cols; // ~246.7
    const cellH = cellW * (9 / 16); // ~138.8
    const totalH = rows * cellH + (rows - 1) * gapY; // ~621
    const wallX0 = B.SCREEN_CENTER_X - wallW * 0.5;
    const wallY0 = 128;

    // Compute exact cell rectangle for index 0..21
    function cellRect(idx) {
      if (idx < 18) {
        const r = Math.floor(idx / 6);
        const c = idx % 6;
        return { x: wallX0 + c * (cellW + gapX), y: wallY0 + r * (cellH + gapY), w: cellW, h: cellH };
      } else {
        // Row 4: 4 centered cells (indices 18, 19, 20, 21)
        const c = idx - 18;
        const rowW = 4 * cellW + 3 * gapX;
        const rx0 = B.SCREEN_CENTER_X - rowW * 0.5;
        return { x: rx0 + c * (cellW + gapX), y: wallY0 + 3 * (cellH + gapY), w: cellW, h: cellH };
      }
    }

    const r22 = cellRect(21);
    const targetCX = r22.x + r22.w * 0.5;
    const targetCY = r22.y + r22.h * 0.5;

    // Smooth camera push-in to Cell #22 during outroLocal 4.0..8.0s
    const zoomU = K.easeInOutCubic(K.clamp((local - 4.0) / 3.8, 0, 1));
    const maxScale = Math.min((B.PANEL_WIDTH * 0.72) / r22.w, 640 / r22.h); // Keeps zoomed Cell #22 cleanly ABOVE bottom subtitles!
    const camScale = K.lerp(1.0, maxScale, zoomU);
    const camCX = K.lerp(B.SCREEN_CENTER_X, targetCX, zoomU);
    const camCY = K.lerp(470, targetCY, zoomU);
    const screenFocusY = K.lerp(465, 425, zoomU); // Slightly higher when zoomed in!

    // Camera flashes popping on strong beats (outroLocal = 5.0, 6.0, 7.0, 7.5)
    let flashAmt = 0;
    for (const fl of [5.0, 6.0, 7.0, 7.5]) {
      if (local >= fl && local < fl + 0.36) {
        const d = (local - fl) / 0.36;
        flashAmt = Math.max(flashAmt, Math.pow(1 - d, 2.4));
      }
    }

    // Apply gallery camera transform
    ctx.save();
    ctx.translate(B.SCREEN_CENTER_X, screenFocusY);
    ctx.scale(camScale, camScale);
    ctx.translate(-camCX, -camCY);

    // Subtle museum gallery wall track light cones
    const plaqueAlpha = 1 - K.smoothstep(0.08, 0.45, zoomU);
    ctx.fillStyle = '#332e27';
    ctx.fillRect(wallX0 - 40, wallY0 - 44, wallW + 80, 10);

    // Render all 21 framed era answer sheets
    for (let i = 0; i < 21; i++) {
      const era = B.ERAS[i];
      const cr = cellRect(i);
      // Soft drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(cr.x + 4, cr.y + 6, cr.w, cr.h);

      // Matte frame
      ctx.fillStyle = '#d4b978';
      ctx.fillRect(cr.x - 5, cr.y - 5, cr.w + 10, cr.h + 10);
      ctx.fillStyle = '#2d2214';
      ctx.fillRect(cr.x - 2, cr.y - 2, cr.w + 4, cr.h + 4);

      const thumb = getThumbnail(era);
      ctx.drawImage(thumb, cr.x, cr.y, cr.w, cr.h);

      // Tiny museum brass plaque label under cell (fades out cleanly during Cell #22 zoom-in!)
      if (plaqueAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = plaqueAlpha;
        ctx.fillStyle = '#e8d7ae';
        ctx.font = '600 11px "Noto Serif SC", "STSong", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`${String(era.num).padStart(2, '0')} ${era.zh}`, cr.x + cr.w * 0.5, cr.y + cr.h + 6);
        ctx.restore();
      }
    }

    // Cell #22: Empty press conference seat!
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(r22.x + 4, r22.y + 6, r22.w, r22.h);
    ctx.fillStyle = '#f0d284';
    ctx.fillRect(r22.x - 6, r22.y - 6, r22.w + 12, r22.h + 12);
    drawPressSeat(ctx, r22.x, r22.y, r22.w, r22.h, local, flashAmt, true);

    // Label plaque under Cell #22 (also fades out cleanly before zooming into subtitle zone!)
    if (plaqueAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = plaqueAlpha;
      ctx.fillStyle = '#f3dc98';
      ctx.font = '700 12px "Noto Serif SC", "STSong", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('22 新闻发布会席位 · 鹈鹕（本人）', r22.x + r22.w * 0.5, r22.y + r22.h + 6);
      ctx.restore();
    }

    ctx.restore();

    // Subtle full-screen camera flash glare during strong beats
    if (flashAmt > 0.02) {
      ctx.fillStyle = `rgba(255, 250, 236, ${flashAmt * 0.24})`;
      ctx.fillRect(B.VIS_X_MIN - 60, -20, B.PANEL_WIDTH + 120, 1040);
    }

    // Subtle dark gradient strip along bottom for razor-sharp captions
    const subGrad = ctx.createLinearGradient(0, 770, 0, 1000);
    subGrad.addColorStop(0, 'rgba(12,11,9,0)');
    subGrad.addColorStop(0.55, 'rgba(12,11,9,0.72)');
    subGrad.addColorStop(1, 'rgba(12,11,9,0.92)');
    ctx.fillStyle = subGrad;
    ctx.fillRect(B.VIS_X_MIN - 60, 770, B.PANEL_WIDTH + 120, 240);

    // Documentary serif captions centered below
    const fontSerif = '"Noto Serif SC", "Source Han Serif CN", "STSong", Georgia, serif';
    const cap1A = K.smoothstep(0.35, 0.9, local) * (1 - K.smoothstep(4.2, 4.9, local));
    const cap2A = K.smoothstep(7.9, 8.5, local);

    if (cap1A > 0.01) {
      ctx.save();
      ctx.globalAlpha = cap1A;
      ctx.fillStyle = '#f4ead2';
      ctx.font = `700 44px ${fontSerif}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('「截至目前，人类共提交了 21 份答卷。」', B.SCREEN_CENTER_X, 882);
      ctx.restore();
    }

    if (cap2A > 0.01) {
      ctx.save();
      ctx.globalAlpha = cap2A;
      ctx.fillStyle = '#f4ead2';
      ctx.font = `700 44px ${fontSerif}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('「鹈鹕本人对此尚未发表评论。」', B.SCREEN_CENTER_X, 882);
      if (local >= 11.45) {
        ctx.fillStyle = 'rgba(235, 206, 130, 0.85)';
        ctx.font = `italic 500 22px ${fontSerif}`;
        ctx.fillText('♪ 叮——', B.SCREEN_CENTER_X, 938);
      }
      ctx.restore();
    }

    K.vignette(ctx, B.VIS_X_MIN - 60, -20, B.PANEL_WIDTH + 120, 1040, 'rgba(0,0,0,0.42)');
    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['outro'] = { id: 'outro', render };
})(window);
