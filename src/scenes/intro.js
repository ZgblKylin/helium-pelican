(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawSketchPelican(ctx, pose, alpha, seed) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pencil = '#2f2924';
    const faint = 'rgba(72, 62, 52, 0.38)';
    const hatch = 'rgba(55, 48, 40, 0.25)';

    // Faint construction circles (academic drawing study)
    ctx.strokeStyle = 'rgba(130, 86, 62, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(pose.torsoCenter.x, pose.torsoCenter.y + 4, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pose.head.x, pose.head.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wheels (double pencil pass)
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass === 0 ? pencil : faint;
      ctx.lineWidth = pass === 0 ? 4.2 : 1.6;
      const off = pass === 0 ? 0 : 1.8;
      for (const axle of [pose.rearAxle, pose.frontAxle]) {
        ctx.beginPath();
        ctx.arc(axle.x + off, axle.y - off * 0.5, pose.wheelR - 4.5, 0, Math.PI * 2);
        ctx.stroke();
        if (pass === 0) {
          ctx.lineWidth = 1.3;
          R.traceWheelSpokes(ctx, axle, pose.wheelR - 5, pose.wheelAngle, 16);
          ctx.stroke();
          ctx.lineWidth = 4.2;
        }
      }
    }

    // Chain & bike frame
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 1.8;
    R.traceChain(ctx, pose);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pose.crank.x, pose.crank.y, pose.chainringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3.8;
    R.traceBikeFrame(ctx, pose);
    ctx.stroke();
    ctx.strokeStyle = faint;
    ctx.lineWidth = 1.4;
    ctx.save();
    ctx.translate(1.5, 1.2);
    R.traceBikeFrame(ctx, pose);
    ctx.stroke();
    ctx.restore();

    // Saddle
    ctx.fillStyle = '#473e36';
    ctx.beginPath();
    ctx.moveTo(pose.saddle.x - 19, pose.saddle.y - 3);
    ctx.quadraticCurveTo(pose.saddle.x + 2, pose.saddle.y - 8, pose.saddle.x + 19, pose.saddle.y - 1);
    ctx.quadraticCurveTo(pose.saddle.x + 4, pose.saddle.y + 6, pose.saddle.x - 17, pose.saddle.y + 4);
    ctx.closePath();
    ctx.fill();

    // Far leg
    ctx.strokeStyle = 'rgba(54,46,39,0.68)';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(pose.hipL.x, pose.hipL.y);
    ctx.lineTo(pose.kneeL.x, pose.kneeL.y);
    ctx.lineTo(pose.pedalL.x, pose.pedalL.y);
    ctx.stroke();
    R.traceWebbedFoot(ctx, pose.pedalL, pose.toeL, pose.heelL);
    ctx.stroke();

    // Soft graphite wash fill for pelican body
    ctx.fillStyle = 'rgba(246, 239, 224, 0.85)';
    R.traceTailPath(ctx, pose); ctx.fill();
    R.tracePelicanBodyPath(ctx, pose); ctx.fill();
    R.tracePelicanNeckHeadPath(ctx, pose); ctx.fill();

    // Crosshatching along underbelly
    ctx.save();
    R.tracePelicanBodyPath(ctx, pose);
    ctx.clip();
    ctx.strokeStyle = hatch;
    ctx.lineWidth = 1.1;
    const rng = K.seededRandom(seed || 101);
    for (let i = 0; i < 24; i++) {
      const hx = pose.torsoCenter.x - 52 + i * 5.2;
      const hy = pose.torsoCenter.y + 22 + (rng() - 0.5) * 6;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 28);
      ctx.lineTo(hx + 18, hy - 8);
      ctx.stroke();
    }
    ctx.restore();

    // Pouch light ochre wash
    ctx.fillStyle = 'rgba(206, 152, 82, 0.25)';
    R.tracePouchPath(ctx, pose); ctx.fill();
    ctx.fillStyle = 'rgba(214, 170, 96, 0.2)';
    R.traceUpperBeakPath(ctx, pose); ctx.fill();

    // Graphite contours
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 2.4;
    R.traceTailPath(ctx, pose); ctx.stroke();
    R.tracePelicanBodyPath(ctx, pose); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, pose); ctx.stroke();
    R.tracePouchPath(ctx, pose); ctx.stroke();
    R.traceUpperBeakPath(ctx, pose); ctx.stroke();

    // Near leg & webbed foot
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(pose.hip.x, pose.hip.y);
    ctx.lineTo(pose.kneeR.x, pose.kneeR.y);
    ctx.lineTo(pose.pedalR.x, pose.pedalR.y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 232, 214, 0.9)';
    R.traceWebbedFoot(ctx, pose.pedalR, pose.toeR, pose.heelR);
    ctx.fill();
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // Wing
    ctx.fillStyle = 'rgba(244, 237, 222, 0.9)';
    R.traceWingPath(ctx, pose); ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Eye
    ctx.fillStyle = pencil;
    ctx.beginPath();
    ctx.arc(pose.eye.x, pose.eye.y, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  P.scenes.register('intro', {
    render(ctx, t, local, env) {
      // Intro runs t in [0, 5), plus overlaps [5, 8) as it exits left through the divider!
      const dx = env && env.dx != null ? env.dx : 0;

      // Stay pinned in paper backdrop space (offset world scroll separately for subtle road motion)
      ctx.save();
      ctx.translate(-dx, 0);

      // Aged cream rag paper texture
      const paper = K.makeGrainTile('intro_paper', 512, '#efe5cf', 'rgba(130,104,68,0.065)', 'rgba(255,252,242,0.1)', 260, 1001, 'rgba(110,85,54,0.09)');
      K.tileAcross(ctx, paper, B.LEFT_X - 80, -40, B.PANEL_WIDTH + 160, B.LOGICAL_H + 80, dx * 0.15, 0);

      // Subtle archival border lines
      ctx.strokeStyle = 'rgba(84, 66, 48, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(B.LEFT_X + 36, 36, B.PANEL_WIDTH - 72, B.LOGICAL_H - 72);
      ctx.lineWidth = 0.8;
      ctx.strokeRect(B.LEFT_X + 46, 46, B.PANEL_WIDTH - 92, B.LOGICAL_H - 92);

      // Subtle paper fold center crease
      const foldG = ctx.createLinearGradient(490, 0, 512, 0);
      foldG.addColorStop(0, 'rgba(80,60,40,0)');
      foldG.addColorStop(0.5, 'rgba(80,60,40,0.045)');
      foldG.addColorStop(1, 'rgba(80,60,40,0)');
      ctx.fillStyle = foldG;
      ctx.fillRect(486, 0, 28, B.LOGICAL_H);

      // Documentary header mark
      const headAlpha = B.smoothstep(0.0, 0.6, t);
      ctx.save();
      ctx.globalAlpha = headAlpha;
      ctx.fillStyle = '#6f553b';
      ctx.font = '600 18px "Georgia", "Noto Serif SC", serif';
      ctx.textAlign = 'left';
      ctx.fillText('ARCHIVE MONOGRAPH  ·  PL. I', B.LEFT_X + 94, 118);
      ctx.strokeStyle = 'rgba(111,85,59,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X + 94, 132);
      ctx.lineTo(B.LEFT_X + 470, 132);
      ctx.stroke();
      ctx.restore();

      // Ground ruling line scrolling smoothly once pelican starts entering the transition (t > 1.8)
      const moveAlpha = B.smoothstep(1.2, 2.2, t);
      const roadShift = t < 2.0 ? 0 : (t - 2.0) * B.SCROLL_SPEED;
      ctx.save();
      ctx.globalAlpha = 0.35 + moveAlpha * 0.45;
      ctx.strokeStyle = '#3f352c';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - 40, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + 40, B.GROUND_Y);
      ctx.stroke();
      // Drafting ticks along baseline
      ctx.lineWidth = 1;
      const step = 64;
      const off = -((roadShift % step) + step) % step;
      for (let gx = B.LEFT_X - step + off; gx < B.RIGHT_X + step; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, B.GROUND_Y);
        ctx.lineTo(gx, B.GROUND_Y + ((Math.round((gx + roadShift) / step) % 4 === 0) ? 14 : 7));
        ctx.stroke();
      }
      ctx.restore();

      // Corner illustration plate frame (fades gently when the pelican rides out toward center)
      const plateFade = 1 - B.smoothstep(1.6, 3.0, t);
      if (plateFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = plateFade;
        const px = 760;
        const py = 210;
        const pw = 510;
        const ph = 420;
        ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#5c4b3b';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);
        ctx.lineWidth = 0.8;
        ctx.strokeRect(px + 9, py + 9, pw - 18, ph - 18);

        // Mini sketch inside corner plate
        ctx.save();
        ctx.translate(px + 255, py + 235);
        ctx.scale(0.66, 0.66);
        ctx.translate(-500, -685);
        const miniPose = R.computePose(t * 0.4, { shiftX: 0, bobAmp: 0.4 });
        drawSketchPelican(ctx, miniPose, 0.94, 42);
        ctx.restore();

        // Plate caption
        ctx.fillStyle = '#3d3126';
        ctx.font = '500 21px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
        ctx.textAlign = 'center';
        ctx.fillText('图一  鹈鹕骑行图（摹本）', px + pw / 2, py + ph - 26);
        ctx.restore();
      }

      // Main centered pencil pelican smoothly rides onto center (500, 842) in time for t = 5.0 frame crossing!
      const heroIn = B.smoothstep(1.4, 2.8, t);
      if (heroIn > 0.01) {
        const startShift = -220 * (1 - B.easeOutCubic(B.clamp((t - 1.4) / 2.2, 0, 1)));
        const screenPose = R.computePose(t, { shiftX: startShift });
        // Slight pencil ground shadow
        ctx.save();
        ctx.globalAlpha = heroIn * 0.2;
        ctx.fillStyle = '#473c32';
        ctx.beginPath();
        ctx.ellipse(screenPose.crank.x + 12, B.GROUND_Y + 4, 155, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawSketchPelican(ctx, screenPose, heroIn, 18);
      }

      // Subtitles — crisp documentary serif typography
      const sub1Alpha = B.smoothstep(0.18, 0.72, t);
      const sub2Alpha = B.smoothstep(1.92, 2.22, t); // lands on strong beat t = 2.0!
      const citeAlpha = B.smoothstep(0.8, 1.45, t);
      const fadeOutText = t < 5.0 ? 1 : 1 - B.smoothstep(5.0, 5.8, t);

      ctx.save();
      ctx.globalAlpha = sub1Alpha * fadeOutText;
      ctx.fillStyle = '#201914';
      ctx.font = '700 48px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
      ctx.textAlign = 'left';
      ctx.fillText('人类自古以来就痴迷于', B.LEFT_X + 94, 240);
      ctx.fillText('画鹈鹕骑自行车。', B.LEFT_X + 94, 306);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = sub2Alpha * fadeOutText;
      ctx.fillStyle = '#7d291d';
      ctx.font = '700 44px "Noto Serif SC", "Source Han Serif CN", "STSong", serif';
      ctx.textAlign = 'left';
      const beatPop = t >= 2.0 && t < 2.35 ? 1 + (1 - (t - 2.0) / 0.35) * 0.04 : 1;
      ctx.translate(B.LEFT_X + 94, 386);
      ctx.scale(beatPop, beatPop);
      ctx.fillText('——早在自行车被发明之前。', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = citeAlpha * fadeOutText;
      ctx.fillStyle = '#625243';
      ctx.font = 'italic 23px "Noto Serif SC", "STSong", "Georgia", serif';
      ctx.textAlign = 'left';
      ctx.fillText('——《鹈鹕骑行艺术通史》，卷一（虚构书名）', B.LEFT_X + 98, 446);
      ctx.restore();

      // Stamp title seal bottom left
      if (t > 2.2) {
        ctx.save();
        ctx.globalAlpha = B.smoothstep(2.2, 2.7, t) * 0.85;
        K.ink.drawSeal(ctx, B.LEFT_X + 94, 888, 56, '鹈鹕测试', true, 12);
        ctx.fillStyle = '#5c4b3c';
        ctx.font = '500 18px "Georgia", serif';
        ctx.textAlign = 'left';
        ctx.fillText('THE PELICAN TEST  ·  21 ERAS OF ART HISTORY', B.LEFT_X + 168, 922);
        ctx.restore();
      }

      K.drawVignette(ctx, 0.24, 0.42);
      ctx.restore();
    }
  });
})(window);
