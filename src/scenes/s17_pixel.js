(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  // Low-res retro pixel buffer (1/4 logical resolution -> crisp 4x4 hard-edge pixels!)
  const BUF_W = 445;
  const BUF_H = 250;
  const SCALE = 0.25;
  let _buf = null;
  let _bctx = null;

  function ensureBuf() {
    if (!_buf) {
      _buf = document.createElement('canvas');
      _buf.width = BUF_W;
      _buf.height = BUF_H;
      _bctx = _buf.getContext('2d');
      _bctx.imageSmoothingEnabled = false;
    }
    return [_buf, _bctx];
  }

  // Coordinate converter: screen-space logical (lx, ly) -> pixel buffer (px, py)
  function toPxX(screenX) { return Math.round((screenX - B.LEFT_X) * SCALE); }
  function toPxY(screenY) { return Math.round(screenY * SCALE); }

  function pxRect(bctx, x, y, w, h, col) {
    bctx.fillStyle = col;
    bctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxCircle(bctx, cx, cy, r, col) {
    bctx.fillStyle = col;
    const ri = Math.round(r);
    for (let dy = -ri; dy <= ri; dy++) {
      const dx = Math.floor(Math.sqrt(ri * ri - dy * dy));
      bctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
    }
  }

  function pxRing(bctx, cx, cy, r, thickness, col) {
    bctx.fillStyle = col;
    const rOut = r;
    const rIn = Math.max(0, r - thickness);
    const ri = Math.ceil(rOut);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= rOut * rOut && d2 >= rIn * rIn) {
          bctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
        }
      }
    }
  }

  function pxLine(bctx, x0, y0, x1, y1, thick, col) {
    bctx.fillStyle = col;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = Math.floor((thick - 1) * 0.5);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      bctx.fillRect(x - off, y - off, thick, thick);
    }
  }

  P.scenes.register('pixel', {
    render(ctx, t, local, env) {
      const era = B.ERAS[16];
      const dx = env.scrollDx;
      const [buf, bctx] = ensureBuf();

      // Quantized 10 fps internal sprite action (blends back smoothly at edges!)
      const qLocal = B.quantizeLocalTime(local, 10, 0.45);
      const qTime = era.start + qLocal;

      // Pit sits in world space centered at x = 500 -> crosses directly beneath screenPose at local = 3.0!
      const pitWorldX = 500;
      const pitScreenX = pitWorldX + dx;
      const pitHalfW = 135;

      // Jump arc synchronized strictly so pelican clears pit cleanly at local ∈ [2.25, 3.75]
      const jumpPhase = B.clamp((local - 2.2) / 1.6, 0, 1);
      const isJumping = local > 2.2 && local < 3.8;
      const jumpLift = isJumping ? -Math.sin(jumpPhase * Math.PI) * 168 : 0;

      // Compute pose in SCREEN coordinates so low-res buffer coordinates NEVER drift or get clipped!
      const sPose = R.computePose(qTime, { shiftX: 0 });
      R.translatePose(sPose, 0, jumpLift);

      // Clear retro 8-bit sky (classic vibrant cyan-blue palette)
      pxRect(bctx, 0, 0, BUF_W, BUF_H, '#5c94fc');

      // Far parallax mountains & stepped clouds (0.4x scroll speed!)
      const farShift = Math.round((-dx * 0.4) * SCALE);
      for (let i = -3; i <= 5; i++) {
        const cx = ((i * 120 + farShift) % (BUF_W + 240) + (BUF_W + 240)) % (BUF_W + 240) - 100;
        // Stepped 8-bit clouds
        pxRect(bctx, cx + 10, 32 + (i % 2) * 16, 36, 10, '#fcfcfc');
        pxRect(bctx, cx + 18, 24 + (i % 2) * 16, 20, 8, '#fcfcfc');
        pxRect(bctx, cx + 10, 41 + (i % 2) * 16, 36, 2, '#9ec4ff');

        // Blocky green hills
        const hx = ((i * 150 + Math.round(-dx * 0.5 * SCALE)) % (BUF_W + 300) + (BUF_W + 300)) % (BUF_W + 300) - 120;
        pxRect(bctx, hx, 186, 68, 24, '#00a800');
        pxRect(bctx, hx + 12, 174, 44, 12, '#00a800');
        pxRect(bctx, hx + 22, 166, 24, 8, '#00d800');
      }

      // Floating brick platform blocks scrolling in world space (1.0x)
      const gyPx = toPxY(B.GROUND_Y);
      const brickY = gyPx - 86;
      for (const bxWorld of [140, 204, 810, 874]) {
        const bx = toPxX(bxWorld + dx);
        if (bx > -30 && bx < BUF_W + 30) {
          pxRect(bctx, bx, brickY, 16, 16, '#c84c0c');
          pxRect(bctx, bx + 1, brickY + 1, 14, 14, '#e47a32');
          pxRect(bctx, bx, brickY + 7, 16, 2, '#5c1e00');
          pxRect(bctx, bx + 7, brickY, 2, 8, '#5c1e00');
        }
      }

      // Pixel tiled grass + dirt ground with deep PIT gap at pitWorldX!
      const pitL = toPxX(pitScreenX - pitHalfW);
      const pitR = toPxX(pitScreenX + pitHalfW);
      for (let gx = -16; gx < BUF_W + 16; gx += 16) {
        const worldAligned = Math.floor((gx - toPxX(dx)) / 16) * 16 + toPxX(dx);
        const tileCx = worldAligned + 8;
        if (tileCx > pitL && tileCx < pitR) {
          // Dark retro pit void!
          pxRect(bctx, worldAligned, gyPx, 16, BUF_H - gyPx, '#080c18');
          continue;
        }
        // Grass cap
        pxRect(bctx, worldAligned, gyPx, 16, 6, '#00a800');
        pxRect(bctx, worldAligned, gyPx, 16, 2, '#58f858');
        // Brick soil body
        pxRect(bctx, worldAligned, gyPx + 6, 16, BUF_H - gyPx - 6, '#c84c0c');
        pxRect(bctx, worldAligned + 1, gyPx + 8, 14, 12, '#a03800');
        pxRect(bctx, worldAligned + 2, gyPx + 9, 6, 4, '#e47a32');
      }

      // Pose-bound ground SHADOW (tracks directly under sPose.crank.x on road surface, hidden over deep pit!)
      const shX = toPxX(sPose.crank.x);
      if (shX <= pitL || shX >= pitR) {
        const shW = Math.max(8, 36 + Math.round(jumpLift * 0.14));
        pxRect(bctx, shX - shW / 2, gyPx, shW, 3, 'rgba(0,0,0,0.45)');
      }

      // Takeoff / landing dust puffs bound strictly to sPose.crank.x!
      if ((local > 2.15 && local < 2.48) || (local > 3.72 && local < 4.1)) {
        const puffX = shX;
        const spread = 14 + (Math.floor(local * 10) % 3) * 4;
        pxRect(bctx, puffX - spread, gyPx - 5, 5, 5, '#fcfcfc');
        pxRect(bctx, puffX + spread - 5, gyPx - 5, 5, 5, '#fcfcfc');
      }

      // Floating pixel GOLD COIN positioned right at jumping pelican chest/beak apex path (bound to world pitX!)
      const collected = local >= 3.0;
      if (!collected) {
        const coinX = toPxX(pitScreenX);
        const coinY = toPxY(B.GROUND_Y - 430);
        const spinW = Math.max(2, Math.abs(Math.round(Math.cos(t * 7) * 7)));
        pxRect(bctx, coinX - spinW - 1, coinY - 9, spinW * 2 + 2, 18, '#000000');
        pxRect(bctx, coinX - spinW, coinY - 8, spinW * 2, 16, '#fcce00');
        if (spinW >= 4) pxRect(bctx, coinX - 1, coinY - 5, 2, 10, '#fff29c');
      }

      // ===== 8-BIT SPRITE PELICAN & BIKE (derived strictly from live sPose!) =====
      const wr = Math.round(sPose.wheelR * SCALE);
      for (const axle of [sPose.rearAxle, sPose.frontAxle]) {
        const ax = toPxX(axle.x), ay = toPxY(axle.y);
        pxRing(bctx, ax, ay, wr, 2.6, '#141414');
        pxRing(bctx, ax, ay, wr - 2.2, 1.1, '#d8d8d8');
        for (let i = 0; i < 8; i++) {
          const a = sPose.wheelAngle + (i / 8) * Math.PI * 2;
          pxLine(bctx, ax, ay, ax + Math.cos(a) * (wr - 2), ay + Math.sin(a) * (wr - 2), 1, '#f8f8f8');
        }
        pxRect(bctx, ax - 1, ay - 1, 3, 3, '#fc3800');
      }

      // Frame (bold bright red 8-bit tubes)
      const rAx = toPxX(sPose.rearAxle.x), rAy = toPxY(sPose.rearAxle.y);
      const fAx = toPxX(sPose.frontAxle.x), fAy = toPxY(sPose.frontAxle.y);
      const cX = toPxX(sPose.crank.x), cY = toPxY(sPose.crank.y);
      const stX = toPxX(sPose.seatTubeTop.x), stY = toPxY(sPose.seatTubeTop.y);
      const htX = toPxX(sPose.headTubeTop.x), htY = toPxY(sPose.headTubeTop.y);
      pxLine(bctx, rAx, rAy, stX, stY, 2, '#f83800');
      pxLine(bctx, stX, stY, cX, cY, 2, '#f83800');
      pxLine(bctx, rAx, rAy, cX, cY, 2, '#f83800');
      pxLine(bctx, stX, stY, htX, htY, 2, '#f83800');
      pxLine(bctx, cX, cY, htX, htY, 2, '#f83800');
      pxLine(bctx, htX, htY, fAx, fAy, 2, '#f83800');

      // Far leg
      pxLine(bctx, toPxX(sPose.hipL.x), toPxY(sPose.hipL.y), toPxX(sPose.kneeL.x), toPxY(sPose.kneeL.y), 2, '#c86000');
      pxLine(bctx, toPxX(sPose.kneeL.x), toPxY(sPose.kneeL.y), toPxX(sPose.pedalL.x), toPxY(sPose.pedalL.y), 2, '#c86000');

      // Crisp black-outlined 2-tone white pelican sprite
      const bX = toPxX(sPose.torsoCenter.x), bY = toPxY(sPose.torsoCenter.y);
      pxCircle(bctx, bX, bY + 2, 13, '#101010');
      pxCircle(bctx, bX, bY + 2, 11.5, '#fcfcfc');
      pxRect(bctx, bX - 9, bY + 7, 17, 4, '#bcbcbc'); // 2-step retro shading

      // Tail
      pxLine(bctx, toPxX(sPose.tailBase.x), toPxY(sPose.tailBase.y), toPxX(sPose.tailTip.x), toPxY(sPose.tailTip.y), 4, '#101010');
      pxLine(bctx, toPxX(sPose.tailBase.x), toPxY(sPose.tailBase.y), toPxX(sPose.tailTip.x), toPxY(sPose.tailTip.y), 2, '#d8d8d8');

      // Neck & head
      pxLine(bctx, toPxX(sPose.neckBase.x), toPxY(sPose.neckBase.y), toPxX(sPose.neckMid.x), toPxY(sPose.neckMid.y), 8, '#101010');
      pxLine(bctx, toPxX(sPose.neckMid.x), toPxY(sPose.neckMid.y), toPxX(sPose.head.x), toPxY(sPose.head.y), 8, '#101010');
      pxCircle(bctx, toPxX(sPose.head.x), toPxY(sPose.head.y), 7.5, '#101010');
      pxLine(bctx, toPxX(sPose.neckBase.x), toPxY(sPose.neckBase.y), toPxX(sPose.neckMid.x), toPxY(sPose.neckMid.y), 6, '#fcfcfc');
      pxLine(bctx, toPxX(sPose.neckMid.x), toPxY(sPose.neckMid.y), toPxX(sPose.head.x), toPxY(sPose.head.y), 6, '#fcfcfc');
      pxCircle(bctx, toPxX(sPose.head.x), toPxY(sPose.head.y), 6, '#fcfcfc');

      // Beak & pouch
      const btX = toPxX(sPose.beakTip.x), btY = toPxY(sPose.beakTip.y);
      pxLine(bctx, toPxX(sPose.beakBaseTop.x), toPxY(sPose.beakBaseTop.y) + 1, btX, btY, 5, '#101010');
      pxLine(bctx, toPxX(sPose.beakBaseTop.x), toPxY(sPose.beakBaseTop.y) + 1, btX, btY, 3, '#fcce00');
      pxLine(bctx, toPxX(sPose.beakBaseBot.x), toPxY(sPose.beakBaseBot.y) + 4, toPxX(sPose.pouchCtrl1.x), toPxY(sPose.pouchCtrl1.y) - 3, 5, '#f87800');
      pxLine(bctx, toPxX(sPose.pouchCtrl1.x), toPxY(sPose.pouchCtrl1.y) - 3, btX - 2, btY + 1, 4, '#f87800');

      // Eye pixel
      pxRect(bctx, toPxX(sPose.eye.x), toPxY(sPose.eye.y) - 1, 2, 2, '#101010');

      // Near leg & foot
      pxLine(bctx, toPxX(sPose.hip.x), toPxY(sPose.hip.y), toPxX(sPose.kneeR.x), toPxY(sPose.kneeR.y), 3, '#101010');
      pxLine(bctx, toPxX(sPose.kneeR.x), toPxY(sPose.kneeR.y), toPxX(sPose.pedalR.x), toPxY(sPose.pedalR.y), 3, '#101010');
      pxLine(bctx, toPxX(sPose.hip.x), toPxY(sPose.hip.y), toPxX(sPose.kneeR.x), toPxY(sPose.kneeR.y), 2, '#fc9800');
      pxLine(bctx, toPxX(sPose.kneeR.x), toPxY(sPose.kneeR.y), toPxX(sPose.pedalR.x), toPxY(sPose.pedalR.y), 2, '#fc9800');
      pxRect(bctx, toPxX(sPose.pedalR.x) - 1, toPxY(sPose.pedalR.y) - 1, 8, 3, '#f87800');

      // Wing
      pxLine(bctx, toPxX(sPose.shoulder.x), toPxY(sPose.shoulder.y), toPxX(sPose.gripR.x), toPxY(sPose.gripR.y), 4, '#101010');
      pxLine(bctx, toPxX(sPose.shoulder.x), toPxY(sPose.shoulder.y), toPxX(sPose.gripR.x), toPxY(sPose.gripR.y), 2, '#e4e4e4');

      // Crisp retro HUD score bar (screen pinned inside buffer!)
      bctx.fillStyle = '#fcfcfc';
      bctx.font = 'bold 9px "Consolas", monospace';
      bctx.textAlign = 'left';
      bctx.fillText(`SCORE ${collected ? '001980' : '001880'}`, 160, 20);
      bctx.fillText(`COIN x${collected ? '01' : '00'}`, 265, 20);
      bctx.fillText('WORLD 17-1', 345, 20);

      // Blit low-res pixel canvas onto full 1080p stage with STRICT NEAREST-NEIGHBOR!
      ctx.save();
      ctx.translate(-dx, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, 0, 0, BUF_W, BUF_H, B.LEFT_X, 0, B.PANEL_WIDTH, B.LOGICAL_H);
      ctx.imageSmoothingEnabled = true;

      // Crisp pose-bound "1UP" floating popup right above sPose.head (drawn crisp at pixel grid after blit so never clipped!)
      if (local >= 2.95 && local < 4.75) {
        const upProg = B.clamp((local - 2.95) / 1.4, 0, 1);
        const popX = sPose.head.x;
        const popY = sPose.head.y - 54 - upProg * 64;
        ctx.font = 'bold 46px "Consolas", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#101010';
        ctx.fillText('1UP', popX + 4, popY + 4);
        ctx.fillStyle = '#58f858';
        ctx.fillText('1UP', popX, popY);
      }

      // Retro pixel title card
      K.drawTitleCard(ctx, era, {
        bg: '#081840',
        border: '#fcfcfc',
        borderWidth: 3,
        numColor: '#fcce00',
        titleColor: '#fcfcfc',
        subColor: '#9ec4ff',
        fontEn: '"Consolas", monospace'
      });
      ctx.restore();
    }
  });
})(window);
