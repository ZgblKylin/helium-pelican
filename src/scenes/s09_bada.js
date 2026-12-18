(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawBadaPelicanBike(ctx, p) {
    ctx.save();
    const ink = '#191817';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Spare expressive sumi-e wheels — flying-white circular dry brush sweeps
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 5, p.wheelAngle * 0.1, p.wheelAngle * 0.1 + Math.PI * 1.92);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(25, 24, 23, 0.58)';
      ctx.lineWidth = 1.8;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 7, p.wheelAngle, 8);
      ctx.stroke();
    }

    // Minimalist dry-ink bicycle frame
    ctx.strokeStyle = 'rgba(28, 26, 24, 0.85)';
    ctx.lineWidth = 4.2;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    // Far leg (one pale wet brush stroke)
    ctx.strokeStyle = 'rgba(72, 68, 62, 0.48)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    // CRITICAL REQUIREMENT: ALL 3 feibai tail feathers derived STRICTLY from pose.tail / pose.tailFeathers!
    // Never hardcoded to background coordinates!
    const tb = p.tail.base;
    for (let i = 0; i < p.tail.feathers.length; i++) {
      const tf = p.tail.feathers[i];
      const midX = (tb.x + tf.x) * 0.5;
      const midY = (tb.y + tf.y) * 0.5 + (i - 1) * 5;
      K.ink.drawFeibaiStroke(
        ctx,
        [{ x: tb.x + 6, y: tb.y + (i - 1) * 4 }, { x: midX, y: midY }, { x: tf.x - 16, y: tf.y }],
        12 - i * 1.5,
        ink,
        0.88,
        6,
        910 + i * 13
      );
    }

    // Bold minimalist rounded body wash (leaving huge white negative space!)
    ctx.fillStyle = '#fbf8f1';
    R.tracePelicanBodyPath(ctx, p); ctx.fill();
    K.ink.drawWash(ctx, p.torsoCenter.x - 4, p.torsoCenter.y + 8, 56, 34, '#24221f', 0.14, 902);
    // Single confident curved back stroke
    K.ink.drawCalliLine(ctx, tb.x, tb.y, p.backMid.x + 6, p.backMid.y - 12, p.neckBase.x, p.neckBase.y, 4, 14, 3.5, ink, 0.94, 903);
    // Sparse underbelly gesture
    K.ink.drawCalliLine(ctx, p.neckBase.x + 6, p.neckBase.y + 18, p.breast.x + 14, p.breast.y + 24, p.hip.x + 6, p.hip.y + 18, 2.5, 6, 1.5, '#3b3732', 0.65, 904);

    // Wing gesture — single sweeping dark ink slash!
    K.ink.drawCalliLine(ctx, p.shoulder.x - 8, p.shoulder.y, p.wingElbowR.x - 6, p.wingElbowR.y + 4, p.gripR.x, p.gripR.y, 18, 12, 3, '#1e1c1a', 0.92, 905);
    K.ink.drawFeibaiStroke(
      ctx,
      [{ x: p.shoulder.x - 12, y: p.shoulder.y + 2 }, { x: p.wingElbowR.x - 28, y: p.wingElbowR.y + 8 }, { x: p.wingElbowR.x - 52, y: p.wingElbowR.y + 2 }],
      16,
      ink,
      0.86,
      7,
      906
    );

    // Graceful bare neck & head (pure calligraphic sweep)
    ctx.fillStyle = '#faf6ec';
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill();
    K.ink.drawCalliLine(ctx, p.neckBase.x - 8, p.neckBase.y, p.neckMid.x - 12, p.neckMid.y, p.head.x - 8, p.head.y - 14, 5, 8, 2.5, ink, 0.92, 907);

    // Loose ink beak & expressive hanging pouch
    ctx.fillStyle = 'rgba(202, 168, 108, 0.25)';
    R.tracePouchPath(ctx, p); ctx.fill();
    K.ink.drawCalliLine(ctx, p.beakBaseTop.x, p.beakBaseTop.y, (p.beakBaseTop.x + p.beakTip.x) * 0.5, p.beakBaseTop.y - 2, p.beakTip.x, p.beakTip.y, 4, 3, 2, ink, 0.96, 908);
    ctx.strokeStyle = 'rgba(30,27,24,0.82)';
    ctx.lineWidth = 2.4;
    R.tracePouchPath(ctx, p); ctx.stroke();

    // Near leg (swift dark brush)
    K.ink.drawCalliLine(ctx, p.hip.x, p.hip.y, p.kneeR.x, p.kneeR.y, p.pedalR.x, p.pedalR.y, 9, 6, 4.5, ink, 0.92, 909);
    ctx.fillStyle = ink;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR); ctx.fill();

    // ICONIC BADA SHANREN ALOOF SIDE-EYE ("翻白眼" staring coldly at the audience!)
    const ex = p.eye.x;
    const ey = p.eye.y;
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 11.5, 8, 0.08, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex + 2.5, ey - 4.8, 3.0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical inscription & signature seal strictly FOLLOWING the pelican's head!
    const tx = p.head.x - 56;
    const ty = p.head.y - 102;
    ctx.fillStyle = 'rgba(30, 27, 24, 0.78)';
    ctx.font = '24px "KaiTi", "STKaiti", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('白', tx, ty);
    ctx.fillText('眼', tx, ty + 28);
    ctx.fillText('看', tx, ty + 56);
    K.ink.drawSeal(ctx, tx - 14, ty + 68, 28, '八大', true, 920);

    ctx.restore();
  }

  // Expressive Bada Shanren organic overhanging rock (怪石) & sagging broken lotus (残荷)
  function drawBadaRockAndLotus(ctx) {
    ctx.save();
    const ink = '#191816';

    // === 1. Broken wind-snapped lotus stalk emerging organically from BEHIND the boulder rim ===
    K.ink.drawCalliLine(ctx, 1196, 650, 1178, 600, 1140, 538, 6.8, 4.8, 5.4, '#23201d', 0.86, 941);
    K.ink.drawCalliLine(ctx, 1140, 538, 1110, 488, 1122, 422, 5.0, 3.6, 3.2, '#1e1c1a', 0.88, 942);
    // Graceful drooping leaf petiole curving outward to the sagging tattered leaf
    K.ink.drawCalliLine(ctx, 1168, 586, 1106, 556, 1054, 574, 4.4, 2.8, 2.0, '#2a2723', 0.78, 943);

    ctx.fillStyle = '#191816';
    for (const [nx, ny] of [[1174, 602], [1140, 538], [1118, 474]]) {
      ctx.beginPath(); ctx.ellipse(nx, ny, 4.2, 2.4, -0.35, 0, Math.PI * 2); ctx.fill();
    }

    // === 2. Cohesive sagging wind-torn splashed-ink lotus leaf (破荷叶 — NOT butterfly wings!) ===
    ctx.save();
    const traceLotusLeaf = () => {
      ctx.beginPath();
      ctx.moveTo(1054, 572);
      ctx.bezierCurveTo(1038, 536, 982, 520, 962, 552);
      ctx.bezierCurveTo(948, 574, 960, 598, 984, 596);
      ctx.quadraticCurveTo(1002, 594, 1006, 614); // natural jagged wind tear gap
      ctx.bezierCurveTo(1022, 628, 1068, 622, 1094, 598);
      ctx.bezierCurveTo(1110, 582, 1094, 560, 1072, 566);
      ctx.quadraticCurveTo(1062, 568, 1054, 572);
      ctx.closePath();
    };
    const leafG = ctx.createRadialGradient(1024, 568, 10, 1030, 578, 86);
    leafG.addColorStop(0, 'rgba(24, 22, 19, 0.76)');
    leafG.addColorStop(0.55, 'rgba(42, 39, 34, 0.44)');
    leafG.addColorStop(1, 'rgba(54, 50, 44, 0.12)');
    traceLotusLeaf();
    ctx.fillStyle = leafG;
    ctx.fill();

    // Soft curled dark rim highlight & delicate wet edge
    K.ink.drawFeibaiStroke(
      ctx,
      [{ x: 966, y: 548 }, { x: 1004, y: 534 }, { x: 1056, y: 566 }, { x: 1096, y: 574 }],
      7.5, '#1a1816', 0.76, 5, 944
    );
    K.ink.drawCalliLine(ctx, 964, 556, 954, 590, 996, 596, 2.0, 4.4, 1.8, '#23201c', 0.65, 945);
    K.ink.drawCalliLine(ctx, 1012, 614, 1058, 624, 1094, 594, 1.8, 4.8, 2.2, '#1d1b19', 0.72, 946);
    // Radiating natural withered leaf veins from petiole socket (1054, 572)
    ctx.strokeStyle = 'rgba(22, 20, 18, 0.56)';
    ctx.lineWidth = 1.35;
    for (const [vx, vy, cpx, cpy] of [
      [974, 552, 1012, 548], [970, 584, 1008, 576], [1020, 612, 1034, 592],
      [1066, 612, 1058, 592], [1092, 582, 1072, 578]
    ]) {
      ctx.beginPath(); ctx.moveTo(1054, 572); ctx.quadraticCurveTo(cpx, cpy, vx, vy); ctx.stroke();
    }
    ctx.restore();

    // === 3. Organic tilted lotus seed pod (莲蓬) ===
    ctx.save();
    ctx.translate(1122, 420);
    ctx.rotate(0.56);
    ctx.fillStyle = '#24221f';
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.bezierCurveTo(-18, 12, -26, -6, -24, -10);
    ctx.quadraticCurveTo(0, -16, 24, -10);
    ctx.bezierCurveTo(26, -4, 16, 12, 0, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cfc7b5';
    ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, -10, 24, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1917';
    for (const [dx, dy, r] of [[-14, -10, 2.3], [-5, -13, 2.5], [5, -13, 2.5], [14, -10, 2.2], [-8, -7, 2.0], [1, -6, 2.3], [9, -7, 2.0]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(34, 30, 26, 0.72)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-22, -6); ctx.quadraticCurveTo(-30, 4, -24, 10);
    ctx.moveTo(22, -6); ctx.quadraticCurveTo(28, 2, 24, 11);
    ctx.stroke();
    ctx.restore();

    // === 4. Fluid sculptural Bada Shanren overhanging boulder (怪石: curved washes, NO straight polygon gem!) ===
    const traceRock = () => {
      ctx.beginPath();
      ctx.moveTo(1168, 838); // slender poised base tucked neatly into corner
      ctx.bezierCurveTo(1134, 804, 1094, 774, 1102, 728);
      ctx.bezierCurveTo(1110, 684, 1158, 654, 1218, 648);
      ctx.bezierCurveTo(1278, 642, 1344, 672, 1362, 724);
      ctx.bezierCurveTo(1378, 768, 1342, 816, 1296, 838);
      ctx.closePath();
    };

    // Translucent layered wet-on-wet ink wash receding gracefully into paper
    const rockG = ctx.createRadialGradient(1204, 702, 18, 1236, 748, 165);
    rockG.addColorStop(0, 'rgba(66, 62, 56, 0.08)');
    rockG.addColorStop(0.50, 'rgba(42, 39, 34, 0.24)');
    rockG.addColorStop(0.84, 'rgba(22, 20, 18, 0.44)');
    rockG.addColorStop(1, 'rgba(22, 20, 18, 0.20)');
    traceRock();
    ctx.fillStyle = rockG;
    ctx.fill();

    ctx.save();
    traceRock();
    ctx.clip();
    // Pooled curved wet ink shadows modeling rock overhang volume (NO white triangle sticker!)
    K.ink.drawWash(ctx, 1138, 770, 68, 42, '#1d1b18', 0.24, 950);
    K.ink.drawWash(ctx, 1318, 764, 74, 52, '#181614', 0.28, 957);
    // Expressive dry-brush curved ax-cut shading (侧锋斧劈皴)
    K.ink.drawFeibaiStroke(ctx, [{ x: 1170, y: 678 }, { x: 1142, y: 734 }, { x: 1166, y: 798 }], 20, ink, 0.34, 7, 951);
    K.ink.drawFeibaiStroke(ctx, [{ x: 1262, y: 668 }, { x: 1298, y: 722 }, { x: 1280, y: 792 }], 24, ink, 0.36, 8, 952);
    K.ink.drawFeibaiStroke(ctx, [{ x: 1206, y: 716 }, { x: 1244, y: 744 }, { x: 1228, y: 786 }], 14, ink, 0.26, 6, 958);
    ctx.restore();

    // Bold varied broken curved calligraphic outline strokes (提按顿挫)
    K.ink.drawCalliLine(ctx, 1168, 838, 1112, 796, 1102, 732, 6, 13, 7, ink, 0.86, 953);
    K.ink.drawCalliLine(ctx, 1102, 732, 1126, 668, 1214, 648, 7, 9, 4.5, ink, 0.78, 954);
    K.ink.drawCalliLine(ctx, 1214, 648, 1298, 646, 1356, 712, 4.5, 9.5, 5.5, ink, 0.74, 959);
    K.ink.drawFeibaiStroke(ctx, [{ x: 1356, y: 712 }, { x: 1364, y: 774 }, { x: 1300, y: 836 }], 10.5, ink, 0.64, 5, 956);

    // Classic sparse clustered moss dots (攒三聚五胡椒点)
    ctx.fillStyle = ink;
    for (const [mx, my, rx, ry, rot] of [
      [1184, 658, 6.2, 3.6, -0.3], [1202, 652, 4.8, 3.0, 0.2], [1214, 663, 3.8, 2.6, -0.2],
      [1112, 706, 5.4, 3.4, 0.45], [1124, 694, 4.0, 2.8, -0.2],
      [1336, 688, 5.0, 3.2, 0.3], [1322, 700, 3.6, 2.6, 0.1]
    ]) {
      ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  P.scenes.register('bada', {
    render(ctx, t, local, env) {
      const era = B.ERAS[8];
      const dx = env.scrollDx;

      // 1. Raw xuan paper (>80% serene negative space!)
      const raw = K.ink.getXuanPaper('raw');
      K.tileAcross(ctx, raw, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // 2. Sculptural freehand-ink rock & naturally curved broken withered lotus in right corner only (1.0x world)
      drawBadaRockAndLotus(ctx);

      // Sparse poetic companion reed tuft far left (3 delicate arching tapered brush blades)
      K.ink.drawCalliLine(ctx, -184, B.GROUND_Y, -162, 712, -118, 608, 6.5, 3.4, 1.2, '#34302b', 0.56, 934);
      K.ink.drawCalliLine(ctx, -188, B.GROUND_Y, -210, 742, -238, 676, 5.0, 2.8, 1.0, '#46423c', 0.42, 935);
      K.ink.drawCalliLine(ctx, -178, B.GROUND_Y, -138, 768, -94, 718, 4.5, 2.4, 0.9, '#3e3a35', 0.38, 936);

      // 3. ROAD (1.0x): one sweeping dry-brush feibai stroke across the paper!
      const roadPts = [];
      for (let x = B.LEFT_X - B.BLEED_X; x <= B.RIGHT_X + B.BLEED_X; x += 90) {
        roadPts.push({ x, y: B.GROUND_Y + Math.sin(x * 0.008) * 3 });
      }
      K.ink.drawFeibaiStroke(ctx, roadPts, 14, '#211f1d', 0.72, 9, 940);

      // 4. HERO PELICAN (100% pose-attached tail & head inscription!)
      drawBadaPelicanBike(ctx, env.pose);

      // 5. Minimalist title card floating discreetly in empty upper-left
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(244, 239, 227, 0.78)',
        border: 'rgba(34, 31, 27, 0.35)',
        numColor: '#a82a20',
        titleColor: '#1b1917',
        subColor: '#5c564e',
        fontZh: '"KaiTi", "STKaiti", "Noto Serif SC", serif'
      });
      ctx.restore();
    }
  });
})(window);
