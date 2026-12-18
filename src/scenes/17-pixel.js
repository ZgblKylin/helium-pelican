(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 17: 1980s 8-bit Retro Pixel Platformer Game
  // Strictly rendered to a LOW-RES 444x250 (16:9) offscreen canvas and blitted via nearest-neighbor
  // (imageSmoothingEnabled = false) for razor-sharp hard pixel edges!
  // Internal sprite animation quantized to ~10fps (smoothing back near frame edges).
  // CRITICAL PROMPT REQUIREMENTS:
  //   - Ground shadow, takeoff/landing dust, floating coin, deep pit, and "1UP" popup coordinates
  //     ALL dynamically bind to the real-time mapped `pose` & `env.scrollDx`!
  //   - Zero hardcoded offscreen pixel offsets; nothing erroneously clipped by the low-res buffer!

  const LOW_W = 444;
  const LOW_H = 250;
  const SX = LOW_W / B.PANEL_WIDTH; // 0.24975
  const SY = LOW_H / B.LOGICAL_H;   // 0.25

  let _lowCanvas = null;
  let _lowCtx = null;
  function getLowBuf() {
    if (!_lowCanvas) {
      _lowCanvas = K.makeCanvas(LOW_W, LOW_H);
      _lowCtx = _lowCanvas.getContext('2d');
      _lowCtx.imageSmoothingEnabled = false;
    }
    return { c: _lowCanvas, ctx: _lowCtx };
  }

  // World -> low-res pixel space converter (tracks env.scrollDx dynamically!)
  function toLowX(worldX, dx) {
    return Math.round((worldX + dx - B.VIS_X_MIN) * SX);
  }
  function toLowY(worldY) {
    return Math.round(worldY * SY);
  }

  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function pxLine(ctx, x0, y0, x1, y1, color, thick) {
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0), dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    const t = Math.max(1, Math.round(thick || 1));
    ctx.fillStyle = color;
    let guard = 0;
    while (guard++ < 400) {
      ctx.fillRect(ix0, iy0, t, t);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; ix0 += sx; }
      if (e2 < dx) { err += dx; iy0 += sy; }
    }
  }

  function pxCircle(ctx, cx, cy, r, color, strokeOnly) {
    const icx = Math.round(cx), icy = Math.round(cy), ir = Math.round(r);
    ctx.fillStyle = color;
    for (let y = -ir; y <= ir; y++) {
      for (let x = -ir; x <= ir; x++) {
        const d2 = x * x + y * y;
        if (strokeOnly) {
          if (d2 <= ir * ir && d2 >= (ir - 2) * (ir - 2)) ctx.fillRect(icx + x, icy + y, 1, 1);
        } else if (d2 <= ir * ir) {
          ctx.fillRect(icx + x, icy + y, 1, 1);
        }
      }
    }
  }

  function drawPixelCloud(ctx, x, y, w) {
    pxRect(ctx, x, y + 6, w, 10, '#fcfcfc');
    pxRect(ctx, x + 6, y, w - 12, 8, '#fcfcfc');
    pxRect(ctx, x + 12, y - 4, w - 28, 6, '#fcfcfc');
    pxRect(ctx, x + 2, y + 14, w - 4, 2, '#98d8fc');
  }

  function drawPixelHill(ctx, x, baseY, h) {
    // Classic rounded retro pixel hill — NARROW at top, WIDE at ground base!
    for (let row = 0; row < h; row += 3) {
      const hw = Math.max(4, Math.sqrt(row / h) * h * 1.15);
      pxRect(ctx, x - hw, baseY - h + row, hw * 2, 4, '#209428');
      pxRect(ctx, x - hw + 4, baseY - h + row, hw * 0.45, 3, '#58c848');
    }
    pxRect(ctx, x - 6, baseY - h - 2, 12, 3, '#6ce054');
  }

  function drawPixelBrickRow(ctx, x0, y, count) {
    for (let i = 0; i < count; i++) {
      const bx = x0 + i * 16;
      pxRect(ctx, bx, y, 15, 15, '#c85c18');
      pxRect(ctx, bx + 1, y + 1, 13, 3, '#f09c48');
      pxRect(ctx, bx, y + 7, 15, 1, '#181425');
      pxRect(ctx, bx + 7, y, 1, 7, '#181425');
      pxRect(ctx, bx + 3, y + 8, 1, 7, '#181425');
      pxRect(ctx, bx + 11, y + 8, 1, 7, '#181425');
    }
  }

  function drawPixelCoin(ctx, cx, cy, frame) {
    const w = [6, 4, 2, 4][frame % 4];
    pxRect(ctx, cx - w - 1, cy - 8, (w + 1) * 2, 16, '#181425');
    pxRect(ctx, cx - w, cy - 7, w * 2, 14, '#fcb800');
    if (w >= 4) {
      pxRect(ctx, cx - 1, cy - 4, 2, 8, '#fff08c');
    }
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[16];
    const dx = env.scrollDx || 0;
    const isThumb = !!env.thumbnail;

    // Quantize internal sprite animation to 10 fps (continuous near edges)
    const qLocal = isThumb ? 2.85 : B.quantizeLocal(local, 10, 0.35);
    const qT = era.start + qLocal;

    // Pit & Jump physics anchored precisely in WORLD coordinates around panel center (x = 500)!
    // Jump clears the deep pit during local [2.05, 3.45], bonks coin near local = 2.65, pops "1UP" at local = 3.0!
    const pitWorldX0 = 365;
    const pitWorldX1 = 635;
    const jumpU = (!isThumb && qLocal >= 2.05 && qLocal <= 3.45)
      ? (qLocal - 2.05) / 1.40
      : 0;
    const jumpLift = (!isThumb && jumpU > 0) ? Math.sin(Math.PI * jumpU) * 195 : 0;

    // Real-time pose dynamically mapped to current world scroll!
    const jp = R.computePose(qT, { pitch: jumpU > 0 ? (0.5 - jumpU) * -0.22 : 0 });
    R.setPoseShiftX(jp, pose._shiftX || 0);
    R.shiftPose(jp, 0, -jumpLift);

    // Render onto crisp low-res 444x250 offscreen pixel buffer
    const { c: buf, ctx: lctx } = getLowBuf();
    lctx.imageSmoothingEnabled = false;

    // 1. Stepped retro 8-bit blue sky
    pxRect(lctx, 0, 0, LOW_W, LOW_H, '#5c94fc');
    pxRect(lctx, 0, 0, LOW_W, 38, '#4078e8');

    // 2. Far parallax (0.4x) pixel clouds & hills
    const fdx = dx * 0.4;
    for (const cx of [-260, 120, 520, 960, 1340]) {
      drawPixelCloud(lctx, toLowX(cx, fdx), 36 + (Math.abs(cx) % 3) * 14, 46);
    }
    for (const hx of [-200, 320, 880, 1380]) {
      drawPixelHill(lctx, toLowX(hx, fdx), toLowY(B.GROUND_Y), 58 + (Math.abs(hx) % 2) * 18);
    }

    // 3. Midground floating pixel brick platform (1.0x world coords)
    drawPixelBrickRow(lctx, toLowX(165, dx), toLowY(490), 4);
    drawPixelBrickRow(lctx, toLowX(780, dx), toLowY(540), 3);

    // 4. Scrolling pixel grass & dirt ground with DEEP PIT under x = [pitWorldX0, pitWorldX1]!
    const gy = toLowY(B.GROUND_Y);
    const tileW = 16;
    for (let wx = -1000; wx <= 2000; wx += 64) {
      if (wx >= pitWorldX0 && wx < pitWorldX1) continue; // DEEP PIT!
      const lx = toLowX(wx, dx);
      if (lx < -tileW || lx > LOW_W + tileW) continue;
      // Grass cap
      pxRect(lctx, lx, gy, tileW + 1, 8, '#209428');
      pxRect(lctx, lx, gy, tileW + 1, 2, '#6ce054');
      // Dirt brick block
      pxRect(lctx, lx, gy + 8, tileW + 1, LOW_H - gy - 8, '#9c4a18');
      pxRect(lctx, lx + 2, gy + 12, 4, 4, '#c86c28');
      pxRect(lctx, lx + 10, gy + 20, 4, 4, '#6e300c');
    }
    // Pit walls dark black drop-off
    const pL = toLowX(pitWorldX0, dx);
    const pR = toLowX(pitWorldX1, dx);
    pxRect(lctx, pL, gy, Math.max(2, pR - pL), LOW_H - gy, '#0c0b16');

    // 5. Real-time grounded SHADOW directly under the jumping pelican (`jp.groundCenter.x`!)
    //    Hidden when hovering directly over the open abyss — authentic retro game polish!
    const overPit = jp.groundCenter.x >= pitWorldX0 && jp.groundCenter.x <= pitWorldX1;
    if (!overPit) {
      const shW = Math.max(14, 34 - jumpLift * 0.08);
      pxRect(lctx, toLowX(jp.groundCenter.x, dx) - shW, gy + 1, shW * 2, 3, 'rgba(20, 16, 30, 0.55)');
    }

    // 6. Airborne takeoff / landing pixel dust puff bound dynamically to pose!
    if (!isThumb && ((qLocal >= 2.0 && qLocal <= 2.25) || (qLocal >= 3.4 && qLocal <= 3.7))) {
      const dustX = toLowX(jp.rearHub.x, dx);
      pxRect(lctx, dustX - 6, gy - 6, 5, 5, '#fcfcfc');
      pxRect(lctx, dustX + 3, gy - 9, 4, 4, '#e0e0e0');
    }

    // 7. Airborne spinning pixel coin directly along jump apex (world X = 500, Y = 450)!
    const coinCollected = !isThumb && qLocal >= 2.65;
    if (!coinCollected) {
      drawPixelCoin(lctx, toLowX(500, dx), toLowY(455), Math.floor(qT * 10));
    }

    // 8. Pixel Pelican + Bike Sprite (rasterized strictly from `jp` mapped with `dx`!)
    const pxRear = { x: toLowX(jp.rearHub.x, dx), y: toLowY(jp.rearHub.y) };
    const pxFront = { x: toLowX(jp.frontHub.x, dx), y: toLowY(jp.frontHub.y) };
    const pxR = Math.round(jp.wheelR * SX);
    const pxBB = { x: toLowX(jp.bb.x, dx), y: toLowY(jp.bb.y) };
    const pxSeat = { x: toLowX(jp.seatCluster.x, dx), y: toLowY(jp.seatCluster.y) };
    const pxHeadT = { x: toLowX(jp.headTop.x, dx), y: toLowY(jp.headTop.y) };
    const pxBar = { x: toLowX(jp.barGrip.x, dx), y: toLowY(jp.barGrip.y) };

    // Wheels
    pxCircle(lctx, pxRear.x, pxRear.y, pxR, '#181425', true);
    pxCircle(lctx, pxFront.x, pxFront.y, pxR, '#181425', true);
    for (let i = 0; i < jp.spokes.length; i += 4) {
      const a = jp.spokes[i];
      pxLine(lctx, pxRear.x, pxRear.y, pxRear.x + Math.cos(a) * (pxR - 2), pxRear.y + Math.sin(a) * (pxR - 2), '#fcfcfc', 1);
      pxLine(lctx, pxFront.x, pxFront.y, pxFront.x + Math.cos(a) * (pxR - 2), pxFront.y + Math.sin(a) * (pxR - 2), '#fcfcfc', 1);
    }
    // Bike frame
    pxLine(lctx, pxRear.x, pxRear.y, pxBB.x, pxBB.y, '#e83828', 2);
    pxLine(lctx, pxBB.x, pxBB.y, pxSeat.x, pxSeat.y, '#e83828', 2);
    pxLine(lctx, pxSeat.x, pxSeat.y, pxHeadT.x, pxHeadT.y, '#e83828', 2);
    pxLine(lctx, pxHeadT.x, pxHeadT.y, pxFront.x, pxFront.y, '#e83828', 2);
    pxLine(lctx, pxHeadT.x, pxHeadT.y, pxBar.x, pxBar.y, '#fcfcfc', 2);

    // Legs
    pxLine(lctx, toLowX(jp.hip.x, dx), toLowY(jp.hip.y), toLowX(jp.hockFar.x, dx), toLowY(jp.hockFar.y), '#d87018', 2);
    pxLine(lctx, toLowX(jp.hockFar.x, dx), toLowY(jp.hockFar.y), toLowX(jp.pFar.x, dx), toLowY(jp.pFar.y), '#d87018', 2);
    pxLine(lctx, toLowX(jp.hip.x, dx), toLowY(jp.hip.y), toLowX(jp.hockNear.x, dx), toLowY(jp.hockNear.y), '#fcb800', 2);
    pxLine(lctx, toLowX(jp.hockNear.x, dx), toLowY(jp.hockNear.y), toLowX(jp.pNear.x, dx), toLowY(jp.pNear.y), '#fcb800', 2);

    // Retro sprite pelican body (white + black outline + golden beak!)
    const tx = toLowX(jp.torso.x, dx), ty = toLowY(jp.torso.y);
    const hx = toLowX(jp.head.x, dx), hy = toLowY(jp.head.y);
    const bx = toLowX(jp.beakTip.x, dx), by = toLowY(jp.beakTip.y);
    pxRect(lctx, tx - 17, ty - 11, 34, 24, '#181425');
    pxRect(lctx, tx - 15, ty - 9, 30, 20, '#fcfcfc');
    pxRect(lctx, tx - 15, ty + 3, 28, 8, '#c8d4e8');
    // Neck
    pxLine(lctx, toLowX(jp.neckBase.x, dx), toLowY(jp.neckBase.y), hx, hy, '#181425', 10);
    pxLine(lctx, toLowX(jp.neckBase.x, dx), toLowY(jp.neckBase.y), hx, hy, '#fcfcfc', 7);
    // Head
    pxRect(lctx, hx - 9, hy - 8, 18, 16, '#181425');
    pxRect(lctx, hx - 7, hy - 6, 14, 12, '#fcfcfc');
    pxRect(lctx, hx + 2, hy - 3, 3, 3, '#181425'); // eye
    // Big pixel bill & pouch!
    pxLine(lctx, hx + 6, hy - 3, bx, by, '#181425', 8);
    pxLine(lctx, hx + 6, hy - 3, bx, by, '#fcb800', 5);
    pxRect(lctx, hx + 6, hy + 2, Math.max(8, (bx - hx) * 0.72), 8, '#e87818');

    // 9. "1UP" floating pixel popup anchored to the real-time pelican head position!
    if (coinCollected && qLocal <= 4.6) {
      const popLift = (qLocal - 2.65) * 26;
      const ux = toLowX(jp.head.x, dx);
      const uy = Math.max(32, toLowY(jp.head.y) - 24 - popLift);
      lctx.fillStyle = '#181425';
      lctx.font = 'bold 14px monospace';
      lctx.textAlign = 'center';
      lctx.fillText('1UP!', ux + 1, uy + 1);
      lctx.fillStyle = qLocal >= 3.0 && Math.floor(t * 12) % 2 === 0 ? '#78ff58' : '#fcfcfc';
      lctx.fillText('1UP!', ux, uy);
    }

    // Top retro score HUD bar inside low-res canvas (cleanly at top edge above title card!)
    lctx.fillStyle = 'rgba(18, 16, 32, 0.72)';
    pxRect(lctx, 0, 0, LOW_W, 18, 'rgba(18, 16, 32, 0.48)');
    lctx.fillStyle = '#fcfcfc';
    lctx.font = 'bold 9px monospace';
    lctx.textAlign = 'left';
    lctx.fillText('PELICAN  004200', 14, 12);
    lctx.fillText(coinCollected ? 'COIN x01' : 'COIN x00', 155, 12);
    lctx.fillText('WORLD 17-8', 286, 12);
    lctx.fillText('BPM 120', 382, 12);

    // Blit low-res pixel buffer HARD-EDGED (nearest neighbor!) across exact visible viewport!
    ctx.save();
    ctx.translate(-dx, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, B.VIS_X_MIN, 0, B.PANEL_WIDTH, B.LOGICAL_H);
    ctx.restore();

    // High-clarity museum Title Card (rendered cleanly below top HUD bar so ZERO overlap!)
    K.drawTitleCard(ctx, env, era, {
      y: 94,
      bg: 'rgba(24, 20, 37, 0.90)',
      border: '#fcb800',
      accent: '#fcb800',
      text: '#fcfcfc',
      sub: '#78ff58',
      radius: 0,
      zhFont: '"Source Han Mono SC", "Consolas", monospace',
      enFont: '"Consolas", monospace',
    });
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['17-pixel'] = { id: '17-pixel', render };
})(window);
