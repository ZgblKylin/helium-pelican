(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const I = P.INK;

  // Era 09: Bada Shanren Freehand Ink (c. 1690 CE, 八大山人写意)
  // Uses shared P.INK.getXuanPaper('bada', 'raw').
  // 80%+ EXTREME NEGATIVE SPACE (极致留白)!
  // Minimalist expressive dry/wet ink brush strokes!
  // CRITICAL PROMPT REQUIREMENTS:
  //   - ALL body part strokes — ESPECIALLY the 3 dry-brush flying-white tail feathers —
  //     MUST be computed dynamically from pose.tail / pose coordinates (moving/bobbing strictly with the pelican!).
  //   - Iconic Bada Shanren sidelong white-eye glare ("白眼看人") staring coldly out of the canvas!
  //   - Tiny seal / vertical inscription follows the pelican's head horizontally!

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[8];
    const rawXuan = I.getXuanPaper('bada', 'raw');
    const p = pose;

    ctx.save();
    // 1. Extreme blank raw xuan paper (80%+ pure quiet space!)
    K.fillTiled(ctx, rawXuan, -1100, -40, 3200, 1080);

    // 2. Single lonely corner composition (midground 1.0x): withered lotus stalk & eccentric rock
    // Placed quietly far to the left so right 80% remains stark zen emptiness
    I.inkWash(ctx, [
      [-160, B.GROUND_Y], [-145, 760], [-85, 718], [-15, 742], [20, B.GROUND_Y],
    ], '#22211e', 0.24, 901);
    I.brushStroke(ctx, [
      [-160, B.GROUND_Y], [-140, 756], [-82, 716], [-18, 740], [18, B.GROUND_Y],
    ], { color: '#171614', width: 9, dry: 0.55, seed: 902 });
    // Minimal withered lotus stem on far right world edge
    I.brushStroke(ctx, [[1060, B.GROUND_Y], [1072, 650], [1036, 480]], {
      color: '#1b1a18', width: 4.5, dry: 0.35, seed: 903,
    });
    I.inkWash(ctx, [
      [990, 486], [1036, 452], [1096, 476], [1072, 502], [1012, 508],
    ], '#1c1c1a', 0.48, 904);

    // 3. One decisive sweeping flying-white (飞白) dry-brush horizon stroke!
    const gPts = [];
    for (let x = -1000; x <= 2000; x += 90) {
      gPts.push([x, B.GROUND_Y + Math.sin(x * 0.008) * 2.5]);
    }
    I.brushStroke(ctx, gPts, { color: '#1a1917', width: 14, dry: 0.58, seed: 910, alpha: 0.85 });

    // 4. Ultra-minimalist freehand ink Bicycle & Pelican — EVERY stroke strictly bound to `pose`!
    const ink = '#141311';
    // Wheels: expressive broken calligraphy ink circles (NOT sterile digital circles!)
    for (const hub of [p.rearHub, p.frontHub]) {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const a = -0.3 + (i / 18) * Math.PI * 1.9;
        pts.push([hub.x + Math.cos(a) * p.wheelR, hub.y + Math.sin(a) * p.wheelR]);
      }
      I.brushStroke(ctx, pts, { color: ink, width: 9.5, dry: 0.42, seed: 920 + (hub === p.rearHub ? 0 : 1) });
      // Just 4 decisive minimalist ink spokes moving strictly at wheelAngle!
      for (let i = 0; i < p.spokes.length; i += 4) {
        const a = p.spokes[i];
        I.brushStroke(ctx, [
          [hub.x + Math.cos(a) * 10, hub.y + Math.sin(a) * 10],
          [hub.x + Math.cos(a) * (p.wheelR - 9), hub.y + Math.sin(a) * (p.wheelR - 9)],
        ], { color: 'rgba(20,19,17,0.48)', width: 2.8, dry: 0.28, seed: 930 + i });
      }
    }

    // Minimalist dry-brush bicycle frame
    I.brushStroke(ctx, [
      [p.rearHub.x, p.rearHub.y], [p.bb.x, p.bb.y], [p.seatCluster.x, p.seatCluster.y], [p.rearHub.x, p.rearHub.y],
    ], { color: ink, width: 6.5, dry: 0.35, seed: 940 });
    I.brushStroke(ctx, [
      [p.seatCluster.x, p.seatCluster.y], [p.headTop.x, p.headTop.y], [p.frontHub.x, p.frontHub.y],
    ], { color: ink, width: 7, dry: 0.3, seed: 941 });
    I.brushStroke(ctx, [[p.headTop.x, p.headTop.y], [p.stemTop.x, p.stemTop.y], [p.barGrip.x, p.barGrip.y]], {
      color: ink, width: 5.5, dry: 0.2, seed: 942,
    });
    I.brushStroke(ctx, [[p.bb.x, p.bb.y], [p.headBottom.x, p.headBottom.y]], {
      color: ink, width: 6, dry: 0.3, seed: 943,
    });

    // Cranks & long bird legs (dynamic IK!)
    I.brushStroke(ctx, [[p.hip.x, p.hip.y], [p.hockFar.x, p.hockFar.y], [p.pFar.x, p.pFar.y]], {
      color: 'rgba(30,29,26,0.5)', width: 5.5, dry: 0.25, seed: 950,
    });
    I.brushStroke(ctx, [[p.hip.x, p.hip.y], [p.hockNear.x, p.hockNear.y], [p.pNear.x, p.pNear.y]], {
      color: ink, width: 7, dry: 0.22, seed: 951,
    });
    I.brushStroke(ctx, [[p.pNear.x - 10, p.pNear.y - 2], [p.pNear.x + 22, p.pNear.y + 1]], {
      color: ink, width: 5.5, dry: 0.15, seed: 952,
    });

    // CRITICAL: THREE flying-white TAIL FEATHERS computed strictly from `p.tail` (ZERO hardcoded coords!)
    const tb = p.tail.base;
    I.brushStroke(ctx, [
      [tb.x + 6, tb.y - 6],
      [p.tail.upper.x * 0.55 + tb.x * 0.45, p.tail.upper.y * 0.55 + tb.y * 0.45 - 8],
      [p.tail.upper.x - 12, p.tail.upper.y - 10],
    ], { color: ink, width: 11, dry: 0.56, seed: 960 });
    I.brushStroke(ctx, [
      [tb.x + 4, tb.y + 2],
      [p.tail.tip.x * 0.55 + tb.x * 0.45, p.tail.tip.y * 0.55 + tb.y * 0.45],
      [p.tail.tip.x - 18, p.tail.tip.y],
    ], { color: ink, width: 13, dry: 0.62, seed: 961 });
    I.brushStroke(ctx, [
      [tb.x + 4, tb.y + 10],
      [p.tail.lower.x * 0.55 + tb.x * 0.45, p.tail.lower.y * 0.55 + tb.y * 0.45 + 6],
      [p.tail.lower.x - 10, p.tail.lower.y + 8],
    ], { color: ink, width: 9.5, dry: 0.54, seed: 962 });

    // Expressive ovoid ink body (classic Bada Shanren plump silhouette!)
    I.inkWash(ctx, [
      [p.tailBase.x + 2, p.tailBase.y + 12],
      [p.torso.x - 42, p.torso.y - 38],
      [p.torso.x + 8, p.torso.y - 52],
      [p.shoulder.x + 24, p.shoulder.y - 8],
      [p.breast.x + 18, p.breast.y + 24],
      [p.hip.x + 20, p.hip.y + 18],
    ], '#1c1c1a', 0.88, 965);
    // Soft raw-paper breast highlight inside ovoid splash
    ctx.fillStyle = 'rgba(240, 234, 220, 0.82)';
    ctx.beginPath(); ctx.ellipse(p.torso.x + 24, p.torso.y + 14, 22, 34, 0.25, 0, Math.PI * 2); ctx.fill();

    // Wing slash with wet-to-dry taper
    I.brushStroke(ctx, [
      [p.shoulder.x + 10, p.shoulder.y - 4],
      [p.wingWrist.x, p.wingWrist.y],
      [p.wingTip.x, p.wingTip.y],
    ], { color: ink, width: 10, dry: 0.3, seed: 966 });

    // Graceful S-curve neck sampled smoothly via cubic Bezier!
    const neckPts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const iu = 1 - u;
      const nx = iu * iu * iu * p.neckBase.x + 3 * iu * iu * u * p.neckMid1.x + 3 * iu * u * u * p.neckMid2.x + u * u * u * p.head.x;
      const ny = iu * iu * iu * p.neckBase.y + 3 * iu * iu * u * p.neckMid1.y + 3 * iu * u * u * p.neckMid2.y + u * u * u * p.head.y;
      neckPts.push([nx, ny]);
    }
    I.brushStroke(ctx, neckPts, { color: '#22211e', width: 22, dry: 0.22, seed: 970 });
    I.brushStroke(ctx, neckPts.map(([x, y]) => [x + 5, y]), { color: '#f0eadc', width: 9, dry: 0.12, seed: 974 });

    // Raw xuan paper highlight around head & massive angular freehand bill
    ctx.fillStyle = '#f2ebdc';
    ctx.beginPath(); ctx.ellipse(p.head.x, p.head.y, 26, 20, -0.1, 0, Math.PI * 2); ctx.fill();
    I.brushStroke(ctx, [
      [p.crest1.x, p.crest1.y], [p.head.x, p.head.y - 20], [p.beakBaseTop.x, p.beakBaseTop.y],
    ], { color: ink, width: 8, dry: 0.35, seed: 971 });
    I.brushStroke(ctx, [
      [p.beakBaseTop.x, p.beakBaseTop.y], [p.beakTip.x, p.beakTip.y], [p.beakHook.x - 4, p.beakHook.y],
    ], { color: ink, width: 7.5, dry: 0.25, seed: 972 });
    I.brushStroke(ctx, [
      [p.beakBaseBot.x, p.beakBaseBot.y], [p.pouchBack.x, p.pouchBack.y],
      [p.pouchMid.x, p.pouchMid.y], [p.beakHook.x - 8, p.beakHook.y - 2],
    ], { color: 'rgba(26,25,22,0.72)', width: 5.5, dry: 0.48, seed: 973 });

    // GAG: Bada Shanren's iconic cold sidelong WHITE-EYE glare (白眼)!
    // Pure white square-ish eye rim with tiny high-corner pupil sneering at the viewer!
    ctx.save();
    ctx.translate(p.eye.x, p.eye.y);
    ctx.fillStyle = '#f8f4ea';
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-11, -3); ctx.lineTo(12, -5); ctx.lineTo(10, 7); ctx.lineTo(-9, 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Cold upper-corner pupil (classic 八大山人 白眼翻天!)
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(-4, -1.5, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Vertical epigraph & red seal FOLLOWING THE PELICAN'S HEAD horizontally!
    const noteX = p.head.x - 96;
    const noteY = p.head.y - 118;
    I.drawVerticalText(ctx, noteX, noteY, '八大骑车图', {
      size: 26, color: '#1b1a17', font: '"STKaiTi", "SimKai", serif',
    });
    I.drawSeal(ctx, noteX, noteY + 162, 34, '哭之', { color: '#a82c24', paper: '#f0eadc' });

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(240, 234, 220, 0.85)',
      border: '#3a3832',
      accent: '#a82c24',
      text: '#161614',
      sub: '#5a5850',
      stamp: '清',
      stampBg: '#a82c24',
      zhFont: '"STKaiTi", "SimKai", "Noto Serif SC", serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['09-bada'] = { id: '09-bada', render };
})(window);
