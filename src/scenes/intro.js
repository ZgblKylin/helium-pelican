(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Documentary Intro (0..5s, 2.5 bars at 120 BPM)
  // Aged archival paper, serif typography, corner sketch illustration:
  // "图一 鹈鹕骑行图（摹本）"
  // Subtitles:
  //   「人类自古以来就痴迷于画鹈鹕骑自行车。」
  //   「——早在自行车被发明之前。」 (lands sharply on downbeat t = 3.0s)
  // Credit: ——《鹈鹕骑行艺术通史》，卷一
  // End handoff: pencil pelican slides smoothly to exact center (500, 842) matching shared pose(t)
  // so frame 0 clips seamlessly into Panel 1 (Sahara Rock Art)!

  function drawPencilLine(ctx, x1, y1, x2, y2, w, seed, alpha) {
    ctx.save();
    ctx.strokeStyle = `rgba(48, 38, 28, ${alpha == null ? 0.72 : alpha})`;
    ctx.lineWidth = w || 1.6;
    ctx.lineCap = 'round';
    K.jitterLine(ctx, x1, y1, x2, y2, 1.4, 18, seed);
    ctx.globalAlpha = (alpha == null ? 0.72 : alpha) * 0.45;
    ctx.lineWidth = (w || 1.6) * 0.6;
    K.jitterLine(ctx, x1 + 0.8, y1 + 0.8, x2 + 0.5, y2 + 0.5, 1.8, 14, seed + 17);
    ctx.restore();
  }

  function drawPencilPelican(ctx, p, alpha, seed) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    // Soft graphite hatching fill
    const hatchPattern = K.cached('intro-hatch', 24, 24, (hctx) => {
      hctx.strokeStyle = 'rgba(58, 48, 36, 0.22)';
      hctx.lineWidth = 1;
      for (let i = -24; i < 48; i += 6) {
        hctx.beginPath(); hctx.moveTo(i, 0); hctx.lineTo(i + 24, 24); hctx.stroke();
      }
    });

    // Cranks & far leg
    ctx.strokeStyle = 'rgba(42, 34, 26, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: 'rgba(130, 112, 92, 0.75)', outline: '#2f261c', outlineW: 2.2, scale: p.scale, thighColor: '#dfd4bf',
    });

    // Hand-sketched wheels (double graphite pass)
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = '#2d251d';
      ctx.lineWidth = 4.6;
      K.drawWobblyCircle(ctx, hub.x, hub.y, p.wheelR, 1.8, 28, seed + hub.x);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(45, 37, 29, 0.42)';
      ctx.lineWidth = 2.0;
      K.drawWobblyCircle(ctx, hub.x, hub.y, p.wheelR - 6, 1.3, 24, seed + hub.x + 9);
      ctx.stroke();
      ctx.lineWidth = 1.25;
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 5, hub.y + Math.sin(a) * 5);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 6), hub.y + Math.sin(a) * (p.wheelR - 6));
        ctx.stroke();
      }
      ctx.fillStyle = '#2d251d';
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Chain & sketched diamond frame
    R.drawBikeChain(ctx, p, 'rgba(46,38,28,0.65)', 2);
    const framePts = [
      [p.rearHub, p.bb], [p.bb, p.seatCluster], [p.seatCluster, p.rearHub],
      [p.seatCluster, p.headTop], [p.headTop, p.headBottom], [p.headBottom, p.bb],
      [p.headBottom, p.frontHub], [p.seatCluster, p.saddle], [p.headTop, p.stemTop],
    ];
    for (let i = 0; i < framePts.length; i++) {
      drawPencilLine(ctx, framePts[i][0].x, framePts[i][0].y, framePts[i][1].x, framePts[i][1].y, i < 7 ? 5.2 : 3.6, seed + i * 11, 0.88);
    }
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.stemTop.x, p.stemTop.y);
    ctx.quadraticCurveTo(p.barGrip.x + 8, p.stemTop.y - 6, p.barGrip.x, p.barGrip.y);
    ctx.quadraticCurveTo(p.barDrop.x + 8, p.barGrip.y + 8, p.barDrop.x, p.barDrop.y);
    ctx.stroke();
    ctx.fillStyle = '#4a3d2e';
    ctx.beginPath(); ctx.ellipse(p.saddle.x, p.saddle.y - 2, 22 * p.scale, 6 * p.scale, -0.06, 0, Math.PI * 2); ctx.fill();

    // Pelican body in creamy parchment + pencil hatching
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#dfd4bc'; ctx.fill();
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 2.4; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f2ead6'; ctx.fill();
    ctx.save();
    R.tracePelicanBodyFull(ctx, p); ctx.clip();
    ctx.fillStyle = ctx.createPattern(hatchPattern, 'repeat');
    ctx.beginPath(); ctx.ellipse(p.torso.x - 16, p.torso.y + 30, 82 * p.scale, 46 * p.scale, 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    R.tracePelicanBodyFull(ctx, p);
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 2.6; ctx.stroke();

    // Beak & pouch (tinted sepia wash)
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = 'rgba(186, 134, 82, 0.42)'; ctx.fill();
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 2.2; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = 'rgba(218, 178, 108, 0.52)'; ctx.fill();
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 2.2; ctx.stroke();

    // Wing with feathered graphite strokes
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#eae0c8'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = ctx.createPattern(hatchPattern, 'repeat');
    ctx.fillRect(p.wingBack.x - 20, p.torso.y - 60, 220, 180);
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 2.6; ctx.stroke();

    // Eye
    ctx.fillStyle = '#f2ead6';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7 * p.scale, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#221c15';
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5 * p.scale, p.eye.y, 3.3 * p.scale, 0, Math.PI * 2); ctx.fill();

    // Near crank & near leg
    ctx.strokeStyle = '#2d251d'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#a8845a', outline: '#2d251d', outlineW: 2.2, scale: p.scale, thighColor: '#efe6d0',
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const paper = K.makeGrainTile('intro-archival', 512, {
      base: '#eee4cb',
      dark: 'rgba(84, 62, 34, 0.09)',
      light: 'rgba(255, 252, 240, 0.25)',
      specks: 3000,
      fibers: 260,
      seed: 'intro-paper-01',
    });

    ctx.save();
    K.fillTiled(ctx, paper, B.VIS_X_MIN - 100, -40, B.PANEL_WIDTH + 200, 1080);

    // Subtle archival page margin border
    ctx.strokeStyle = 'rgba(72, 54, 34, 0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(B.VIS_X_MIN + 46, 36, B.PANEL_WIDTH - 92, 928);
    ctx.strokeStyle = 'rgba(72, 54, 34, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(B.VIS_X_MIN + 56, 46, B.PANEL_WIDTH - 112, 908);

    // Gentle documentary ground line where pencil pelican rides in from corner to center
    const groundAlpha = K.smoothstep(1.2, 2.7, local);
    ctx.strokeStyle = `rgba(60, 46, 30, ${0.42 * groundAlpha})`;
    ctx.lineWidth = 2.2;
    K.jitterLine(ctx, B.VIS_X_MIN - 60, B.GROUND_Y, B.VIS_X_MAX + 60, B.GROUND_Y, 1.2, 32, 301);

    // Subtle soft contact shadow under centered pelican
    const blend = K.easeInOutCubic(K.clamp((local - 1.55) / 1.45, 0, 1));
    ctx.save();
    ctx.globalAlpha = 0.18 * blend;
    ctx.fillStyle = '#382a1a';
    ctx.beginPath();
    ctx.ellipse(500, B.GROUND_Y + 4, 210, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Small vintage corner sketch box ("图一 鹈鹕骑行图（摹本）") on the upper-right
    const cardFade = 1 - K.smoothstep(2.9, 4.4, local) * 0.18;
    ctx.save();
    ctx.globalAlpha = K.smoothstep(0.05, 0.65, local) * cardFade;
    const cx = 865, cy = 96, cw = 420, ch = 310;
    ctx.fillStyle = 'rgba(246, 239, 222, 0.85)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = 'rgba(65, 48, 30, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.strokeStyle = 'rgba(65, 48, 30, 0.25)';
    ctx.strokeRect(cx + 8, cy + 8, cw - 16, ch - 16);

    // Corner sepia miniature sketch using live IK pose scaled into plate box
    const miniPose = R.computePose(t, { scale: 0.44 });
    R.shiftPose(miniPose, cx + cw * 0.5 - 500 + 2, cy + 236 - B.GROUND_Y);
    drawPencilPelican(ctx, miniPose, 0.92, 404);

    // Plate caption
    ctx.fillStyle = '#3f3021';
    ctx.font = 'italic 600 19px "Noto Serif SC", "STSong", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('图一  鹈鹕骑行图（摹本）', cx + cw * 0.5, cy + ch + 14);
    ctx.restore();

    // Documentary serif title & subtitles on left/upper center
    const sub1A = K.smoothstep(0.2, 0.85, local);
    const sub2A = K.smoothstep(2.92, 3.04, local); // Snaps sharply on the strong beat t = 3.0s!
    const creditA = K.smoothstep(3.12, 3.65, local);
    const fontSerif = '"Noto Serif SC", "Source Han Serif CN", "STSong", "SimSun", Georgia, serif';

    // Subtle decorative chapter header
    ctx.save();
    ctx.globalAlpha = sub1A * 0.72;
    ctx.fillStyle = '#6b4f30';
    ctx.font = `600 18px "Georgia", "AGaramond Pro", serif`;
    ctx.textAlign = 'left';
    ctx.fillText('PROLOGUE  ·  THE PELICAN TEST', -280, 126);
    ctx.strokeStyle = 'rgba(107, 79, 48, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-280, 158); ctx.lineTo(140, 158); ctx.stroke();
    ctx.restore();

    // Main title
    ctx.save();
    ctx.globalAlpha = sub1A;
    ctx.fillStyle = '#241b12';
    ctx.font = `700 68px ${fontSerif}`;
    ctx.textAlign = 'left';
    ctx.fillText('《鹈鹕测试》', -312, 210);
    ctx.restore();

    // Subtitle 1
    ctx.save();
    ctx.globalAlpha = sub1A;
    ctx.translate(0, (1 - sub1A) * 14);
    ctx.fillStyle = '#2b2015';
    ctx.font = `600 34px ${fontSerif}`;
    ctx.textAlign = 'left';
    ctx.fillText('「人类自古以来就痴迷于画鹈鹕骑自行车。」', -308, 286);
    ctx.restore();

    // Subtitle 2 — lands sharply on strong downbeat t = 3.0s!
    const punch = local >= 3.0 && local < 3.25 ? 1 + (1 - (local - 3.0) / 0.25) * 0.045 : 1;
    ctx.save();
    ctx.globalAlpha = sub2A;
    ctx.translate(-308, 344);
    ctx.scale(punch, punch);
    ctx.fillStyle = '#7e2a1e';
    ctx.font = `700 38px ${fontSerif}`;
    ctx.textAlign = 'left';
    ctx.fillText('「——早在自行车被发明之前。」', 0, 0);
    ctx.restore();

    // Fictional book credit
    ctx.save();
    ctx.globalAlpha = creditA * 0.86;
    ctx.fillStyle = '#52402c';
    ctx.font = `italic 500 22px ${fontSerif}`;
    ctx.textAlign = 'left';
    ctx.fillText('——《鹈鹕骑行艺术通史》，卷一', -296, 396);
    ctx.restore();

    // Centered full-scale pencil pelican appearing smoothly so frame 0 clips seamlessly into Sahara!
    // Uses the exact shared `pose` from main.js!
    const heroAlpha = K.smoothstep(1.3, 2.55, local);
    if (heroAlpha > 0.01) {
      drawPencilPelican(ctx, pose, heroAlpha, 555);
      // Light artist's drafting circle & horizon ruler lines behind hero
      ctx.save();
      ctx.globalAlpha = heroAlpha * 0.24;
      ctx.strokeStyle = '#6d5336';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(500, 650, 230, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(500, 400); ctx.lineTo(500, 880); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Gentle documentary corner vignette
    K.vignette(ctx, B.VIS_X_MIN - 80, -40, B.PANEL_WIDTH + 160, 1080, 'rgba(60, 40, 18, 0.28)');
    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['intro'] = { id: 'intro', render };
})(window);
