(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawMayaNumeral(ctx, cx, cy, val) {
    // Authentic Maya vigesimal dot (1) and bar (5) notation!
    const n = Math.max(0, Math.floor(val));
    if (n === 0) {
      // Maya shell zero glyph
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#e8c484';
      ctx.strokeStyle = '#1b140d';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke();
      ctx.restore();
      return;
    }

    const bars = Math.floor(n / 5);
    const dots = n % 5;
    ctx.save();
    ctx.translate(cx, cy);
    const totalH = bars * 18 + (dots > 0 ? 18 : 0);
    let yy = totalH * 0.5 - 8;

    // Bars (5)
    for (let b = 0; b < bars; b++) {
      ctx.fillStyle = '#c43e2b';
      ctx.strokeStyle = '#1b140d';
      ctx.lineWidth = 2.6;
      K.roundRect(ctx, -32, yy - 6, 64, 12, 6);
      ctx.fill(); ctx.stroke();
      yy -= 17;
    }
    // Dots (1)
    if (dots > 0) {
      const span = (dots - 1) * 16;
      for (let d = 0; d < dots; d++) {
        ctx.fillStyle = '#1c6d92';
        ctx.strokeStyle = '#1b140d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(-span * 0.5 + d * 16, yy - 4, 6.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawGlyphBlock(ctx, x, y, s, seed, variantIdx) {
    const palette = ['#20728f', '#c6462e', '#317a5e', '#b9822e'];
    const bg = palette[Math.abs(seed) % palette.length];
    const variant = Math.abs(variantIdx) % 8;
    const hs = s * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#1b140d';
    ctx.lineWidth = 2.8;
    K.roundRect(ctx, -hs, -hs, s, s, 10);
    ctx.fill(); ctx.stroke();

    // Inner incised codex border
    ctx.strokeStyle = 'rgba(245, 226, 178, 0.55)';
    ctx.lineWidth = 1.4;
    K.roundRect(ctx, -hs + 5, -hs + 5, s - 10, s - 10, 6);
    ctx.stroke();

    const gold = '#e9c56b';
    const cream = '#f5e4c2';
    const ink = '#1b140d';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;

    if (variant === 0) {
      // K'in (Sun four-petal solar sign)
      ctx.fillStyle = gold;
      for (let i = 0; i < 4; i++) {
        ctx.save(); ctx.rotate(i * Math.PI * 0.5 + Math.PI * 0.25);
        ctx.beginPath(); ctx.ellipse(s * 0.17, 0, s * 0.14, s * 0.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.04, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 1) {
      // Feathered Serpent (Kukulkan) curled fang & crest eye
      ctx.fillStyle = cream;
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, s * 0.2);
      ctx.bezierCurveTo(-s * 0.26, -s * 0.24, s * 0.24, -s * 0.24, s * 0.26, -s * 0.02);
      ctx.lineTo(s * 0.14, s * 0.02); ctx.lineTo(s * 0.14, s * 0.22);
      ctx.lineTo(-s * 0.24, s * 0.2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(-s * 0.04, -s * 0.04, s * 0.10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(-s * 0.02, -s * 0.04, s * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c63d28'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(s * 0.10, s * 0.10); ctx.lineTo(s * 0.26, s * 0.10); ctx.stroke();
    } else if (variant === 2) {
      // Chaac stepped rain / wave scrolls
      ctx.strokeStyle = cream; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, -s * 0.14); ctx.lineTo(-s * 0.06, -s * 0.14);
      ctx.lineTo(-s * 0.06, 0); ctx.lineTo(s * 0.24, 0);
      ctx.moveTo(-s * 0.22, s * 0.16); ctx.quadraticCurveTo(0, s * 0.02, s * 0.24, s * 0.18);
      ctx.stroke();
      ctx.fillStyle = gold;
      for (const dx of [-0.2, 0.0, 0.2]) {
        ctx.beginPath(); ctx.arc(s * dx, -s * 0.22, s * 0.055, 0, Math.PI * 2); ctx.fill();
      }
    } else if (variant === 3) {
      // Balam (Jaguar spots & paw pads)
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      for (const [px, py, pr] of [[-0.18, -0.14, 0.075], [0, -0.22, 0.08], [0.18, -0.14, 0.075]]) {
        ctx.beginPath(); ctx.arc(s * px, s * py, s * pr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.07, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 4) {
      // Ix Chel crescent moon & star dots
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.26, 0.4, Math.PI * 1.9);
      ctx.arc(s * 0.09, -s * 0.04, s * 0.20, Math.PI * 1.85, 0.45, true);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.04, s * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.05, s * 0.10, s * 0.045, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 5) {
      // Obsidian flint / crossed sacred blades
      ctx.fillStyle = cream;
      for (const ang of [0.78, -0.78]) {
        ctx.save(); ctx.rotate(ang);
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.085, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (variant === 6) {
      // Ajaw royal day sign face (two round eyes, bar mouth, dot cheeks)
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(-s * 0.11, -s * 0.07, s * 0.055, 0, Math.PI * 2);
      ctx.arc(s * 0.11, -s * 0.07, s * 0.055, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cream;
      ctx.beginPath(); ctx.arc(0, s * 0.13, s * 0.06, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Ik' (Wind / Breath T-shaped glyph with swirling edge curls)
      ctx.fillStyle = cream;
      ctx.beginPath();
      ctx.moveTo(-s * 0.24, -s * 0.20); ctx.lineTo(s * 0.24, -s * 0.20);
      ctx.lineTo(s * 0.24, -s * 0.04); ctx.lineTo(s * 0.08, -s * 0.04);
      ctx.lineTo(s * 0.08, s * 0.24); ctx.lineTo(-s * 0.08, s * 0.24);
      ctx.lineTo(-s * 0.08, -s * 0.04); ctx.lineTo(-s * 0.24, -s * 0.04);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function drawMayaPyramid(ctx, tx) {
    ctx.save();
    const stoneFill = 'rgba(182, 146, 92, 0.52)';
    const stoneShadow = 'rgba(138, 104, 58, 0.44)';
    const ink = 'rgba(72, 46, 22, 0.58)';

    // Stepped talud-tablero pyramid tiers with horizontal stone block joints & cornice molding
    for (let step = 0; step < 5; step++) {
      const sw = 300 - step * 48;
      const sh = 58;
      const sy = B.GROUND_Y - (step + 1) * sh;
      ctx.fillStyle = stoneFill;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(tx - sw / 2, sy, sw, sh);
      // Right shadow plane
      ctx.fillStyle = stoneShadow;
      ctx.fillRect(tx + sw * 0.12, sy, sw * 0.38, sh);
      // Carved tablero overhanging molding lip
      ctx.fillStyle = 'rgba(204, 168, 108, 0.58)';
      ctx.fillRect(tx - sw / 2 - 4, sy, sw + 8, 11);
      ctx.strokeRect(tx - sw / 2 - 4, sy, sw + 8, 11);
      // Subtle cinnabar painted codex band
      ctx.fillStyle = 'rgba(186, 66, 44, 0.34)';
      ctx.fillRect(tx - sw / 2 + 8, sy + 16, sw - 16, 8);
      // Ashlar vertical masonry seams
      ctx.strokeStyle = 'rgba(76, 52, 26, 0.32)'; ctx.lineWidth = 1.2;
      for (let mx = tx - sw / 2 + 26; mx < tx + sw / 2 - 10; mx += 28) {
        ctx.beginPath(); ctx.moveTo(mx, sy + 11); ctx.lineTo(mx, sy + sh); ctx.stroke();
      }
      ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
      ctx.strokeRect(tx - sw / 2, sy, sw, sh);
    }

    // Central steep limestone staircase + wide balustrades (alfardas)
    ctx.fillStyle = 'rgba(216, 184, 128, 0.62)';
    ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx - 54, B.GROUND_Y);
    ctx.lineTo(tx - 32, B.GROUND_Y - 290);
    ctx.lineTo(tx + 32, B.GROUND_Y - 290);
    ctx.lineTo(tx + 54, B.GROUND_Y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Fine horizontal stair treads
    ctx.lineWidth = 1.4;
    for (let i = 1; i < 18; i++) {
      const u = i / 18;
      const hw = B.lerp(42, 22, u);
      const ry = B.GROUND_Y - u * 290;
      ctx.beginPath(); ctx.moveTo(tx - hw, ry); ctx.lineTo(tx + hw, ry); ctx.stroke();
    }

    // Flanking carved Feathered Serpent stone heads (羽蛇石雕) at foot of stairs!
    for (const s of [-1, 1]) {
      const sx = tx + s * 56;
      const sy = B.GROUND_Y - 18;
      ctx.fillStyle = 'rgba(54, 118, 128, 0.62)';
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - s * 10, sy - 16);
      ctx.lineTo(sx + s * 22, sy - 12);
      ctx.lineTo(sx + s * 28, sy + 6);
      ctx.lineTo(sx + s * 12, sy + 18);
      ctx.lineTo(sx - s * 10, sy + 18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(232, 194, 110, 0.85)';
      ctx.beginPath(); ctx.arc(sx + s * 10, sy - 4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(196, 62, 43, 0.68)';
      ctx.fillRect(sx + s * 16 - 3, sy + 2, 6, 8);
    }

    // Top sanctuary temple with recessed doorway & notched roof comb (crestería)
    const ty = B.GROUND_Y - 290;
    ctx.fillStyle = stoneFill; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    ctx.fillRect(tx - 46, ty - 56, 92, 56); ctx.strokeRect(tx - 46, ty - 56, 92, 56);
    ctx.fillStyle = 'rgba(42, 28, 16, 0.62)';
    ctx.fillRect(tx - 16, ty - 38, 32, 38);
    // Painted Maya-blue cornice frieze & notched roof comb
    ctx.fillStyle = 'rgba(31, 123, 148, 0.56)';
    ctx.fillRect(tx - 50, ty - 62, 100, 10); ctx.strokeRect(tx - 50, ty - 62, 100, 10);
    ctx.fillStyle = 'rgba(186, 66, 44, 0.45)';
    for (let cx = tx - 32; cx <= tx + 24; cx += 18) {
      ctx.fillRect(cx, ty - 78, 12, 16); ctx.strokeRect(cx, ty - 78, 12, 16);
    }
    ctx.restore();
  }

  function drawMayaPelicanBike(ctx, p) {
    ctx.save();
    const ink = '#17120c';
    const mayaBlue = '#1f7b94';
    const cinnabar = '#c63d28';
    const ochre = '#dfb24d';
    const cream = '#f5ecd2';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Codex geometric stepped wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = mayaBlue;
      ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ochre;
      ctx.lineWidth = 3;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 12);
      ctx.stroke();
      ctx.fillStyle = cinnabar;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Thick rounded brush bike frame
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = cinnabar;
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    R.traceChain(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();
    ctx.strokeStyle = '#993221';
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Plumed sacred crest feathers behind head!
    ctx.strokeStyle = ink;
    ctx.fillStyle = mayaBlue;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(p.crest.x + 4, p.crest.y + 4);
      ctx.rotate(-0.9 - i * 0.25);
      ctx.beginPath(); ctx.ellipse(-28, 0, 28, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Bold flat-colored codex pelican
    ctx.fillStyle = cream;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    // Maya jade/blue collar rings
    ctx.fillStyle = mayaBlue;
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = cinnabar;
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ochre;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Sacred big codex eye with jade iris
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mayaBlue;
    ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x + 3, p.eye.y, 2.2, 0, Math.PI * 2); ctx.fill();

    // Near leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 13.5;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = ochre;
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.fillStyle = ochre;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  P.scenes.register('maya', {
    render(ctx, t, local, env) {
      const era = B.ERAS[6];
      const dx = env.scrollDx;

      // 1. Amate bark-paper codex base
      const bark = K.makeGrainTile('maya_bark', 512, '#e2cea2', 'rgba(104,74,36,0.1)', 'rgba(255,244,214,0.12)', 320, 707, 'rgba(108,78,38,0.16)');
      K.tileAcross(ctx, bark, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // Accordion codex vertical folds & cinnabar red column dividers
      for (let fx = B.LEFT_X - 420; fx <= B.RIGHT_X + 420; fx += 440) {
        const fg = ctx.createLinearGradient(fx - 20, 0, fx + 20, 0);
        fg.addColorStop(0, 'rgba(60,38,14,0)');
        fg.addColorStop(0.5, 'rgba(60,38,14,0.22)');
        fg.addColorStop(1, 'rgba(60,38,14,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(fx - 20, 0, 40, B.LOGICAL_H);
        ctx.strokeStyle = '#b93825';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(fx, 42); ctx.lineTo(fx, B.LOGICAL_H - 42); ctx.stroke();
      }

      // 2. FAR PARALLAX (0.4x): carved stepped pyramids & undulating feathered-serpent frieze
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      // Carved feathered-serpent undulating double frieze linking pyramids along background horizon
      ctx.save();
      ctx.strokeStyle = 'rgba(31, 123, 148, 0.28)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let sx = -900; sx <= 2100; sx += 30) {
        const sy = 500 + Math.sin(sx * 0.015) * 18;
        if (sx === -900) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(218, 174, 82, 0.34)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let sx = -900; sx <= 2100; sx += 30) {
        const sy = 500 + Math.sin(sx * 0.015 + 0.5) * 14;
        if (sx === -900) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(186, 66, 44, 0.24)';
      ctx.lineWidth = 2.0;
      for (let sx = -880; sx <= 2080; sx += 52) {
        const sy = 500 + Math.sin(sx * 0.015) * 18;
        ctx.beginPath(); ctx.moveTo(sx, sy - 11); ctx.lineTo(sx + 10, sy + 11); ctx.stroke();
      }
      ctx.restore();
      for (const tx of [-280, 500, 1280]) {
        drawMayaPyramid(ctx, tx);
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): varied distinct Maya glyph blocks grid (8 rotating codex designs!)
      let gIdx = 0;
      for (let row = 0; row < 2; row++) {
        for (let i = -3; i <= 5; i++) {
          const gx = -40 + i * 190;
          if (Math.abs(gx - 500) < 120 && row === 1) continue;
          drawGlyphBlock(ctx, gx, 165 + row * 94, 64, 720 + row * 23 + i * 7, gIdx + row * 3);
          gIdx++;
        }
      }

      // 4. ROAD (1.0x): red-and-black stepped codex horizon band
      ctx.fillStyle = '#c43e2b';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, 48);
      ctx.fillStyle = '#1b140d';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y + 48, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y);
      ctx.strokeStyle = '#dfb24d';
      ctx.lineWidth = 3;
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 80) {
        ctx.fillStyle = '#e5be63';
        ctx.fillRect(x, B.GROUND_Y + 12, 40, 24);
        ctx.strokeStyle = '#1b140d';
        ctx.strokeRect(x, B.GROUND_Y + 12, 40, 24);
      }
      ctx.strokeStyle = '#1b140d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();

      // 5. HERO PELICAN & BIKE
      drawMayaPelicanBike(ctx, env.pose);

      // 6. Screen-pinned title card + REAL-TIME MAYA BAR/DOT PEDAL COUNTER!
      ctx.save();
      ctx.translate(-dx, 0);
      const totalPedals = Math.floor(Math.max(0, t - B.ERAS_START));
      const eraPedals = B.clamp(Math.floor(Math.max(0, local)), 0, 6);
      const vigHigh = Math.floor(totalPedals / 20);
      const vigLow = totalPedals % 20;
      const cx = B.RIGHT_X - 180;
      const cy = 54;
      ctx.fillStyle = 'rgba(235, 214, 168, 0.94)';
      ctx.strokeStyle = '#c43e2b';
      ctx.lineWidth = 4;
      K.roundRect(ctx, cx - 102, cy, 204, 304, 12);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#1b140d';
      ctx.font = 'bold 18px "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('踏板圈数 · 玛雅纪年', cx, cy + 28);
      drawMayaNumeral(ctx, cx, cy + 76, eraPedals);
      ctx.font = 'bold 15px "Consolas", monospace';
      ctx.fillStyle = '#7e2a1e';
      ctx.fillText(`本幕: ${eraPedals} 圈`, cx, cy + 122);

      ctx.strokeStyle = 'rgba(196, 62, 43, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - 72, cy + 138); ctx.lineTo(cx + 72, cy + 138); ctx.stroke();

      ctx.fillStyle = '#1c6d92';
      ctx.fillText(`累计: ${totalPedals} 圈 (20进制)`, cx, cy + 160);
      // Authentic stacked Maya vigesimal representation: upper register = ×20, lower register = ×1!
      drawMayaNumeral(ctx, cx, cy + 194, vigHigh);
      drawMayaNumeral(ctx, cx, cy + 258, vigLow);

      K.drawTitleCard(ctx, era, {
        bg: 'rgba(28, 68, 82, 0.9)',
        border: '#dfb24d',
        numColor: '#f2c85b',
        titleColor: '#fbf3de',
        subColor: '#d9d3bc'
      });
      ctx.restore();
    }
  });
})(window);
