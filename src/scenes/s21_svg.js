(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  const CYAN = '#28e6ff';
  const CYAN_DIM = 'rgba(40, 230, 255, 0.16)';
  const BG = '#0b1017';

  function drawBezierHandles(ctx, p) {
    // Crisp glowing cyan Bezier control nodes, tangent arms & coordinate annotations!
    ctx.save();
    ctx.strokeStyle = 'rgba(40, 230, 255, 0.65)';
    ctx.lineWidth = 1.4;

    const pairs = [
      [p.beakBaseBot, p.pouchCtrl1],
      [p.beakHook, p.pouchCtrl2],
      [p.neckBase, p.neckMid],
      [p.neckTop, p.neckMid],
      [p.tailBase, p.backMid],
      [p.shoulder, p.wingElbowR]
    ];
    for (const [a, b] of pairs) {
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = BG;
      ctx.strokeStyle = CYAN;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    const anchors = [p.rearAxle, p.frontAxle, p.crank, p.hip, p.kneeR, p.pedalR, p.head, p.beakTip];
    for (const pt of anchors) {
      ctx.fillStyle = CYAN;
      ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
    }

    // Precision callout coordinate labels
    ctx.font = '13px "Consolas", monospace';
    ctx.fillStyle = '#8ef5ff';
    ctx.textAlign = 'left';
    ctx.fillText(`beakTip(${Math.round(p.beakTip.x)}, ${Math.round(p.beakTip.y)})`, p.beakTip.x + 12, p.beakTip.y - 6);
    ctx.fillText(`kneeIK(${Math.round(p.kneeR.x)}, ${Math.round(p.kneeR.y)})`, p.kneeR.x - 115, p.kneeR.y - 10);
    ctx.fillText(`crank θ=${(p.crankAngle % (Math.PI * 2)).toFixed(2)}`, p.crank.x + 28, p.crank.y + 42);
    ctx.restore();
  }

  function drawWireframePelican(ctx, p) {
    ctx.save();
    ctx.strokeStyle = '#4ef2ff';
    ctx.shadowColor = CYAN;
    ctx.shadowBlur = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.lineWidth = 2.0;
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.save();
      ctx.globalAlpha = 0.55;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
      ctx.restore();
    }
    ctx.lineWidth = 2.4;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    R.traceChain(ctx, p); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    R.traceTailPath(ctx, p); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.stroke();
    R.tracePouchPath(ctx, p); ctx.stroke();
    R.traceUpperBeakPath(ctx, p); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.stroke();

    drawBezierHandles(ctx, p);
    ctx.restore();
  }

  function drawFinalVectorMasterpiece(ctx, p) {
    // Sleekest, cleanest modern minimalist flat/shaded SVG answer in the whole film!
    R.drawStandardPelicanBike(ctx, p, {
      stroke: '#e6f7ff',
      frameColor: '#16c9b8',
      tireColor: '#1b2633',
      rimColor: '#8ef5ff',
      bodyColor: '#f7fbff',
      shadowColor: '#bfd9ea',
      beakColor: '#ffbf3b',
      pouchColor: '#f28b2e',
      footColor: '#f28b2e',
      legColor: '#e67d26',
      eyeColor: '#0b1017',
      saddleColor: '#253344',
      lineWidth: 2.2
    });
  }

  P.scenes.register('svg', {
    render(ctx, t, local, env) {
      const era = B.ERAS[20];
      const dx = env.scrollDx;

      // 1. Dark minimalist IDE background + subtle cyan coordinate grid (1.0x scrolling world axes!)
      ctx.fillStyle = BG;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // Far minor grid (0.4x)
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      ctx.strokeStyle = 'rgba(40, 230, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = -1200; gx <= 2400; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, -40); ctx.lineTo(gx, B.LOGICAL_H + 40); ctx.stroke();
      }
      for (let gy = 0; gy <= B.LOGICAL_H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(-1200, gy); ctx.lineTo(2400, gy); ctx.stroke();
      }
      ctx.restore();

      // World major coordinate axes & tick rulers (1.0x scrolling!)
      ctx.strokeStyle = CYAN_DIM;
      ctx.lineWidth = 1.5;
      ctx.font = '13px "Consolas", monospace';
      ctx.fillStyle = 'rgba(142, 245, 255, 0.52)';
      ctx.textAlign = 'center';
      for (let gx = B.LEFT_X - 480; gx <= B.RIGHT_X + 480; gx += 200) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, B.LOGICAL_H); ctx.stroke();
        ctx.fillText(`x=${gx}`, gx, B.GROUND_Y + 34);
      }

      // Glowing cyan SVG baseline road with anchor nodes
      ctx.strokeStyle = CYAN;
      ctx.shadowColor = CYAN;
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let gx = B.LEFT_X - 480; gx <= B.RIGHT_X + 480; gx += 120) {
        ctx.fillStyle = BG;
        ctx.strokeStyle = CYAN;
        ctx.lineWidth = 2;
        ctx.fillRect(gx - 4.5, B.GROUND_Y - 4.5, 9, 9);
        ctx.strokeRect(gx - 4.5, B.GROUND_Y - 4.5, 9, 9);
      }

      // 2. Live typing SVG code panel (screen-pinned on the left & bottom-right corners!)
      ctx.save();
      ctx.translate(-dx, 0);
      const p0 = R.computePose(t, { shiftX: 0 });
      const codeLines = [
        `<svg viewBox="0 0 1920 1080">`,
        `  <!-- Pelican Benchmark v21 -->`,
        `  <g id="bicycle" stroke="#16c9b8">`,
        `    <circle cx="${Math.round(p0.rearAxle.x)}" cy="${Math.round(p0.rearAxle.y)}" r="68"/>`,
        `    <circle cx="${Math.round(p0.frontAxle.x)}" cy="${Math.round(p0.frontAxle.y)}" r="68"/>`,
        `    <path d="M${Math.round(p0.crank.x)},${Math.round(p0.crank.y)} L${Math.round(p0.seatTubeTop.x)},${Math.round(p0.seatTubeTop.y)}"/>`,
        `  </g>`,
        `  <g id="pelican-ik" fill="#f7fbff">`,
        `    <path id="beak" d="M${Math.round(p0.beakBaseTop.x)},${Math.round(p0.beakBaseTop.y)}`,
        `      Q${Math.round(p0.pouchCtrl1.x)},${Math.round(p0.pouchCtrl1.y)} ${Math.round(p0.beakTip.x)},${Math.round(p0.beakTip.y)}"/>`,
        `    <line id="legR" x2="${Math.round(p0.pedalR.x)}" y2="${Math.round(p0.pedalR.y)}"/>`,
        `  </g>`,
        `  <!-- renderAt(${t.toFixed(2)}s) -->`,
        `</svg>`
      ];
      const typedLines = Math.min(codeLines.length, Math.floor(local * 3.1) + 2);
      const cx = -346;
      const cy = 158;
      ctx.fillStyle = 'rgba(13, 21, 30, 0.86)';
      ctx.strokeStyle = 'rgba(40, 230, 255, 0.35)';
      ctx.lineWidth = 1.6;
      K.roundRect(ctx, cx, cy, 486, 386, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(40, 230, 255, 0.12)';
      ctx.fillRect(cx, cy, 486, 32);
      ctx.fillStyle = '#8ef5ff';
      ctx.font = 'bold 14px "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('pelican_bicycle.svg  ●  UTF-8', cx + 16, cy + 21);

      ctx.font = '15px "Consolas", monospace';
      for (let i = 0; i < typedLines; i++) {
        const line = codeLines[i];
        ctx.fillStyle = 'rgba(110, 145, 175, 0.6)';
        ctx.fillText(String(i + 1).padStart(2, '0'), cx + 12, cy + 62 + i * 23);
        ctx.fillStyle = line.trim().startsWith('<!--') ? '#5d8a68' : (line.includes('pelican') || line.includes('beak') ? '#ffcf70' : '#a8e8ff');
        ctx.fillText(line, cx + 42, cy + 62 + i * 23);
      }

      // Live blinking caret at end of last visible line
      if (Math.floor(t * 4) % 2 === 0 && typedLines > 0) {
        const last = codeLines[typedLines - 1];
        const lx = cx + 44 + ctx.measureText(last).width;
        ctx.fillStyle = CYAN;
        ctx.fillRect(lx, cy + 48 + (typedLines - 1) * 23, 8, 17);
      }
      ctx.restore();

      // 3. SCANNING REVEAL WINDOW following centered pose!
      // Left side of scan bar = polished final minimalist SVG vector; right side = glowing cyan Bezier wireframe!
      const p = env.pose;
      const scanU = B.smoothstep(0.6, 4.6, local);
      const scanScreenX = B.lerp(240, 820, scanU);
      const scanWorldX = scanScreenX - dx;

      // Wireframe pass (drawn across full pose on right side of scan line)
      ctx.save();
      ctx.beginPath();
      ctx.rect(scanWorldX, 0, B.RIGHT_X + B.BLEED_X - scanWorldX, B.LOGICAL_H);
      ctx.clip();
      drawWireframePelican(ctx, p);
      ctx.restore();

      // Polished minimalist SVG vector pass (drawn on left side of scan line)
      ctx.save();
      ctx.beginPath();
      ctx.rect(B.LEFT_X - B.BLEED_X, 0, scanWorldX - (B.LEFT_X - B.BLEED_X), B.LOGICAL_H);
      ctx.clip();
      drawFinalVectorMasterpiece(ctx, p);
      ctx.restore();

      // Glowing vertical laser scan beam sweeping across pelican!
      if (scanU > 0.01 && scanU < 0.995) {
        ctx.save();
        ctx.strokeStyle = CYAN;
        ctx.shadowColor = CYAN;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(scanWorldX, 260);
        ctx.lineTo(scanWorldX, B.GROUND_Y + 8);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Title card & minimal prompt benchmark badge
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(11, 18, 28, 0.92)',
        border: CYAN,
        numColor: CYAN,
        titleColor: '#f2fbff',
        subColor: '#8ad3e3',
        fontEn: '"Consolas", monospace'
      });

      ctx.fillStyle = 'rgba(142, 245, 255, 0.72)';
      ctx.font = '15px "Consolas", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`PROMPT: "Draw a pelican riding a bicycle in SVG"  ·  21 / 21`, B.RIGHT_X - 48, 62);
      ctx.restore();
    }
  });
})(window);
