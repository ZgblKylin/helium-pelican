(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawCypress(ctx, x, y, h, seed) {
    ctx.save();
    ctx.translate(x, y);
    // Layered dark emerald & olive cypress strata with fine gold miniature edging
    ctx.fillStyle = '#0e3c29';
    ctx.strokeStyle = '#d4a644';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(-30, -h * 0.54, -36, -h * 0.14, 0, -4);
    ctx.bezierCurveTo(36, -h * 0.14, 30, -h * 0.54, 0, -h);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#1d6446';
    for (let i = 0; i < 6; i++) {
      const sy = -h * (0.18 + i * 0.12);
      const sw = (1 - i * 0.12) * 20;
      ctx.beginPath();
      ctx.ellipse((i % 2 === 0 ? -4 : 4), sy, sw, 10, (i % 2 === 0 ? -0.2 : 0.2), 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate crimson/ivory blossom dots wrapping base of cypress
    const rng = K.seededRandom(seed || 811);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#d94b43' : '#f8f0d8';
      ctx.beginPath();
      ctx.arc((rng() - 0.5) * 44, -14 - rng() * 34, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Carved marble Mughal palace pavilion with fluted onion dome, chhatris, minarets & jali arches!
  function drawMughalPalace(ctx, px) {
    ctx.save();
    const gold = '#d9a93d';
    const ink = '#8f6c2e';

    // Flanking slender marble minarets with carved balconies & mini chhatri caps
    for (const s of [-1, 1]) {
      const mx = px + s * 224;
      const mG = ctx.createLinearGradient(mx - 14, 0, mx + 14, 0);
      mG.addColorStop(0, '#fcf6e8'); mG.addColorStop(0.65, '#f0e2c6'); mG.addColorStop(1, '#d9c5a2');
      ctx.fillStyle = mG; ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx - 14, 640); ctx.lineTo(mx - 10, 290); ctx.lineTo(mx + 10, 290); ctx.lineTo(mx + 14, 640); ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (const by of [370, 480]) {
        ctx.fillStyle = '#e7d5b2';
        ctx.fillRect(mx - 16, by, 32, 9); ctx.strokeRect(mx - 16, by, 32, 9);
      }
      ctx.fillStyle = '#fcf6e8';
      ctx.beginPath(); ctx.ellipse(mx, 274, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(mx, 256); ctx.lineTo(mx, 232); ctx.stroke();
    }

    // Main marble facade with sunlit-to-shaded volume gradient
    const pG = ctx.createLinearGradient(px - 196, 370, px + 196, 640);
    pG.addColorStop(0, '#fffbf0');
    pG.addColorStop(0.58, '#f5ebd6');
    pG.addColorStop(1, '#e1d0b2');
    ctx.fillStyle = pG;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(px - 196, 372, 392, 268);
    ctx.strokeRect(px - 196, 372, 392, 268);

    // Pietra-dura inlaid floral frieze cornice & dado bands
    ctx.fillStyle = '#1d4f8a';
    ctx.fillRect(px - 196, 372, 392, 18);
    ctx.fillStyle = '#c43a2e';
    ctx.fillRect(px - 196, 390, 392, 6);
    for (let fx = px - 180; fx <= px + 180; fx += 24) {
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.moveTo(fx, 376); ctx.lineTo(fx + 5, 381); ctx.lineTo(fx, 386); ctx.lineTo(fx - 5, 381);
      ctx.closePath(); ctx.fill();
    }

    // Drum collar beneath main onion dome with miniature blind cusped arches
    ctx.fillStyle = '#f2e6ce';
    ctx.fillRect(px - 88, 326, 176, 48);
    ctx.strokeRect(px - 88, 326, 176, 48);
    ctx.strokeStyle = '#a88642'; ctx.lineWidth = 1.4;
    for (let ax = px - 72; ax <= px + 72; ax += 24) {
      ctx.beginPath();
      ctx.arc(ax, 356, 8, Math.PI, 0);
      ctx.lineTo(ax + 8, 374); ctx.moveTo(ax - 8, 356); ctx.lineTo(ax - 8, 374);
      ctx.stroke();
    }

    // Fluted bulbous Mughal onion dome with inverted lotus collar & kalasha finial
    const dG = ctx.createLinearGradient(px - 96, 200, px + 96, 330);
    dG.addColorStop(0, '#ffffff');
    dG.addColorStop(0.55, '#f2e8d2');
    dG.addColorStop(1, '#d3c19e');
    ctx.fillStyle = dG;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    const traceDome = () => {
      ctx.beginPath();
      ctx.moveTo(px - 88, 330);
      ctx.bezierCurveTo(px - 118, 224, px - 28, 198, px, 152);
      ctx.bezierCurveTo(px + 28, 198, px + 118, 224, px + 88, 330);
      ctx.closePath();
    };
    traceDome(); ctx.fill(); ctx.stroke();

    // Subtle vertical marble dome flutes!
    ctx.save();
    traceDome(); ctx.clip();
    ctx.strokeStyle = 'rgba(148, 120, 72, 0.34)';
    ctx.lineWidth = 1.4;
    for (const f of [-0.68, -0.44, -0.22, 0, 0.22, 0.44, 0.68]) {
      ctx.beginPath();
      ctx.moveTo(px + f * 84, 330);
      ctx.quadraticCurveTo(px + f * 124, 240, px, 154);
      ctx.stroke();
    }
    ctx.restore();
    // Inverted lotus petals crowning dome neck + gilded kalasha spire
    ctx.fillStyle = gold;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.ellipse(px + i * 5, 168, 4, 8, i * 0.14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px, 152); ctx.lineTo(px, 114); ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.arc(px, 140, 6, 0, Math.PI * 2); ctx.arc(px, 127, 4.2, 0, Math.PI * 2); ctx.fill();

    // Flanking rooftop chhatri pavilions (domed kiosks!)
    for (const s of [-1, 1]) {
      const cx = px + s * 136;
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.fillStyle = '#e5d4b2';
      ctx.fillRect(cx - 28, 362, 56, 10); ctx.strokeRect(cx - 28, 362, 56, 10);
      for (const lx of [-20, -6, 6, 20]) {
        ctx.beginPath(); ctx.moveTo(cx + lx, 362); ctx.lineTo(cx + lx, 322); ctx.stroke();
      }
      ctx.fillStyle = '#146a52';
      ctx.beginPath();
      ctx.moveTo(cx - 32, 322); ctx.lineTo(cx + 32, 322); ctx.lineTo(cx + 24, 314); ctx.lineTo(cx - 24, 314);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fcf6e8';
      ctx.beginPath();
      ctx.moveTo(cx - 22, 314);
      ctx.bezierCurveTo(cx - 28, 286, cx - 8, 280, cx, 266);
      ctx.bezierCurveTo(cx + 8, 280, cx + 28, 286, cx + 22, 314);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx, 266); ctx.lineTo(cx, 250); ctx.stroke();
    }

    // Multi-foil cusped Mughal iwan arches with carved jali latticework!
    const drawCuspedArch = (ax, botY, aw, ah, isMain) => {
      // Rectangular inlaid pishtaq frame
      ctx.strokeStyle = '#c43a2e'; ctx.lineWidth = 2;
      ctx.strokeRect(ax - aw * 0.62, botY - ah - 22, aw * 1.24, ah + 22);
      ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
      ctx.strokeRect(ax - aw * 0.56, botY - ah - 16, aw * 1.12, ah + 16);

      // Multi-foil scalloped arch opening
      const traceArch = () => {
        ctx.beginPath();
        ctx.moveTo(ax - aw * 0.5, botY);
        ctx.lineTo(ax - aw * 0.5, botY - ah * 0.62);
        const topY = botY - ah;
        ctx.quadraticCurveTo(ax - aw * 0.44, topY + ah * 0.24, ax - aw * 0.30, topY + ah * 0.20);
        ctx.quadraticCurveTo(ax - aw * 0.22, topY + ah * 0.08, ax - aw * 0.12, topY + ah * 0.08);
        ctx.quadraticCurveTo(ax - aw * 0.05, topY, ax, topY - 4);
        ctx.quadraticCurveTo(ax + aw * 0.05, topY, ax + aw * 0.12, topY + ah * 0.08);
        ctx.quadraticCurveTo(ax + aw * 0.22, topY + ah * 0.08, ax + aw * 0.30, topY + ah * 0.20);
        ctx.quadraticCurveTo(ax + aw * 0.44, topY + ah * 0.24, ax + aw * 0.5, botY - ah * 0.62);
        ctx.lineTo(ax + aw * 0.5, botY);
        ctx.closePath();
      };

      const aG = ctx.createLinearGradient(ax, botY - ah, ax, botY);
      aG.addColorStop(0, '#0f2854');
      aG.addColorStop(0.55, '#194178');
      aG.addColorStop(1, '#0c1d3d');
      ctx.fillStyle = aG;
      traceArch(); ctx.fill();

      // Delicate backlit carved jali geometric tracery lattice inside arch!
      ctx.save();
      traceArch(); ctx.clip();
      ctx.strokeStyle = isMain ? 'rgba(232, 198, 120, 0.36)' : 'rgba(240, 224, 182, 0.38)';
      ctx.lineWidth = 1.2;
      const step = isMain ? 16 : 12;
      for (let ly = botY - ah; ly <= botY; ly += step) {
        ctx.beginPath(); ctx.moveTo(ax - aw, ly); ctx.lineTo(ax + aw, ly + aw); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ax + aw, ly); ctx.lineTo(ax - aw, ly + aw); ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = gold; ctx.lineWidth = 1.8;
      traceArch(); ctx.stroke();

      // Delicate gilded arabesque floral spandrel flourishes flanking the arch apex
      ctx.fillStyle = gold;
      ctx.strokeStyle = 'rgba(217, 169, 61, 0.72)';
      ctx.lineWidth = 1.2;
      for (const s of [-1, 1]) {
        const sx = ax + s * aw * 0.34;
        const sy = botY - ah - 2;
        ctx.beginPath(); ctx.arc(sx, sy, isMain ? 4.2 : 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + s * 10, sy - 8, sx + s * 16, sy - 2); ctx.stroke();
      }
    };

    // Subtle recessed blind marble panel borders between arches (no stark empty slabs!)
    ctx.strokeStyle = 'rgba(185, 148, 72, 0.42)';
    ctx.lineWidth = 1.3;
    for (const s of [-1, 1]) {
      ctx.strokeRect(px + s * 176 - 14, 420, 28, 206);
      ctx.strokeRect(px + s * 78 - 10, 420, 20, 56);
    }

    drawCuspedArch(px, 640, 102, 206, true);
    drawCuspedArch(px - 126, 640, 62, 148, false);
    drawCuspedArch(px + 126, 640, 62, 148, false);

    drawCypress(ctx, px - 266, 648, 224, px + 1);
    drawCypress(ctx, px + 266, 648, 232, px + 2);
    ctx.restore();
  }

  // Refined multi-perspective royal miniature nobles (俯视 / 平视 / 侧视)!
  function drawMughalGuest(ctx, x, y, viewMode, robeColor, turbanColor, sashColor) {
    ctx.save();
    ctx.translate(x, y);
    const ink = '#24180c';
    const gold = '#e5b84b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawPlaqueLabel = (lbl, ly) => {
      ctx.fillStyle = 'rgba(20, 42, 82, 0.86)';
      ctx.strokeStyle = gold; ctx.lineWidth = 1.2;
      K.roundRect(ctx, -22, ly - 9, 44, 18, 9);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#faf0d0';
      ctx.font = 'bold 11px "Noto Sans SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, 0, ly + 0.5);
    };

    if (viewMode === 'top') {
      // Bird's-eye court noble seated/standing on a tiny ornate Persian mat, arms bent looking UP!
      ctx.fillStyle = '#9c2d28'; ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
      K.roundRect(ctx, -38, -28, 76, 56, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(248, 232, 180, 0.48)'; ctx.lineWidth = 1.0;
      K.roundRect(ctx, -32, -22, 64, 44, 5); ctx.stroke();
      // Flared brocaded robe shoulders viewed from directly overhead
      ctx.fillStyle = robeColor; ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 6, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Gold embroidered radiating shoulder seams
      ctx.strokeStyle = gold; ctx.lineWidth = 1.1;
      for (const a of [-2.4, -1.8, -1.3, -0.7, 0.7, 1.4, 2.0, 2.5]) {
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10, 6 + Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * 24, 6 + Math.sin(a) * 14); ctx.stroke();
      }
      // Bent forearms reaching upward toward the passing pelican
      ctx.fillStyle = robeColor; ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 20, 4); ctx.quadraticCurveTo(s * 28, -10, s * 16, -22);
        ctx.lineTo(s * 10, -18); ctx.quadraticCurveTo(s * 18, -8, s * 14, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dfa97c';
        ctx.beginPath(); ctx.arc(s * 13, -21, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = robeColor;
      }
      // Top-down nose tip pointing upward + wrapped turban crown & jeweled sarpech plume
      ctx.fillStyle = '#dfa97c';
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(0, -20); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = turbanColor;
      ctx.beginPath(); ctx.ellipse(0, -4, 14, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -4, 7.5, -Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
      ctx.fillStyle = '#c4322b';
      ctx.beginPath(); ctx.arc(0, -13, 3.0, 0, Math.PI * 2); ctx.fill();
      drawPlaqueLabel('俯视', 40);
    } else if (viewMode === 'front') {
      // Symmetrical full-frontal embroidered jama noble with BOTH arms raised in wonder!
      ctx.fillStyle = robeColor;
      ctx.beginPath();
      ctx.moveTo(-20, -96); ctx.lineTo(20, -96); ctx.lineTo(34, -2); ctx.lineTo(-34, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-32, -6); ctx.lineTo(32, -6); ctx.stroke();
      ctx.strokeStyle = 'rgba(229,184,75,0.45)'; ctx.lineWidth = 1.1;
      for (const px of [-16, -6, 6, 16]) {
        ctx.beginPath(); ctx.moveTo(px * 0.6, -54); ctx.lineTo(px * 1.25, -6); ctx.stroke();
      }
      ctx.fillStyle = sashColor || gold; ctx.strokeStyle = ink; ctx.lineWidth = 1.2;
      ctx.fillRect(-16, -60, 32, 10); ctx.strokeRect(-16, -60, 32, 10);
      ctx.fillRect(-7, -50, 14, 34); ctx.strokeRect(-7, -50, 14, 34);
      // Symmetrical BOTH arms gesturing out in marveling welcome!
      ctx.fillStyle = robeColor;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 18, -90); ctx.lineTo(s * 38, -74); ctx.lineTo(s * 32, -64); ctx.lineTo(s * 16, -78);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dfa97c';
        ctx.beginPath(); ctx.arc(s * 38, -69, 4.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = robeColor;
      }
      // Symmetrical frontal face, beard & pearl necklace
      ctx.fillStyle = '#dfa97c';
      ctx.beginPath(); ctx.ellipse(0, -112, 11.5, 13.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#24180c';
      ctx.beginPath(); ctx.arc(-4.2, -113, 1.8, 0, Math.PI * 2); ctx.arc(4.2, -113, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -104, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      // Centered jeweled turban & upright plume
      ctx.fillStyle = turbanColor;
      ctx.beginPath(); ctx.ellipse(0, -125, 19, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#faf2d6';
      ctx.beginPath(); ctx.ellipse(0, -141, 4.2, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c4322b';
      ctx.beginPath(); ctx.arc(0, -127, 3.6, 0, Math.PI * 2); ctx.fill();
      drawPlaqueLabel('平视', 18);
    } else {
      // Classic Mughal side profile noble pointing gracefully!
      ctx.fillStyle = robeColor;
      ctx.beginPath();
      ctx.moveTo(-12, -96); ctx.lineTo(14, -96); ctx.lineTo(28, -2); ctx.lineTo(-22, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-21, -6); ctx.lineTo(26, -6); ctx.stroke();
      // Hanging patka sash
      ctx.fillStyle = sashColor || '#c4322b'; ctx.strokeStyle = ink; ctx.lineWidth = 1.2;
      ctx.fillRect(0, -60, 12, 42); ctx.strokeRect(0, -60, 12, 42);
      // Graceful pointing sleeve
      ctx.fillStyle = robeColor;
      ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(36, -98); ctx.lineTo(34, -88); ctx.lineTo(8, -76); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dfa97c';
      ctx.beginPath(); ctx.arc(38, -93, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Expressive profile head (aquiline nose, large almond eye, trim beard)
      ctx.fillStyle = '#dfa97c';
      ctx.beginPath();
      ctx.arc(0, -112, 11, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -114); ctx.lineTo(14, -109); ctx.lineTo(9, -107); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#24180c';
      ctx.beginPath(); ctx.ellipse(5, -114, 2.8, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-1, -104, 8, 5);
      // Jeweled turban with upright plume
      ctx.fillStyle = turbanColor;
      ctx.beginPath(); ctx.ellipse(-2, -124, 18, 10.5, -0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#faf2d6';
      ctx.beginPath(); ctx.ellipse(2, -138, 3.8, 10.5, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5b84b';
      ctx.beginPath(); ctx.arc(4, -126, 3.2, 0, Math.PI * 2); ctx.fill();
      drawPlaqueLabel('侧视', 18);
    }
    ctx.restore();
  }

  // Ornate illuminated gold floral vine strip baked deterministically for ultra-crisp rendering!
  function getVineTileH() {
    return K.bakeCanvas('mughal_vine_h', 120, 46, (c, w, h) => {
      c.fillStyle = '#143163';
      c.fillRect(0, 0, w, h);
      // Interlacing gold arabesque S-scroll vine
      c.strokeStyle = '#e7bd52';
      c.lineWidth = 2.0;
      c.beginPath();
      c.moveTo(0, h * 0.5);
      c.bezierCurveTo(w * 0.25, 8, w * 0.75, h - 8, w, h * 0.5);
      c.stroke();
      c.strokeStyle = '#b98b2e';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(0, h * 0.5);
      c.bezierCurveTo(w * 0.25, h - 8, w * 0.75, 8, w, h * 0.5);
      c.stroke();
      // Five-petal gold blossoms & emerald teardrop leaves
      const drawBlossom = (bx, by, r, centerCol) => {
        c.fillStyle = '#e9c460';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI * 0.5;
          c.beginPath();
          c.ellipse(bx + Math.cos(a) * r, by + Math.sin(a) * r, r * 0.62, r * 0.44, a, 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = centerCol;
        c.beginPath(); c.arc(bx, by, r * 0.42, 0, Math.PI * 2); c.fill();
      };
      drawBlossom(30, 17, 5.2, '#c8342b');
      drawBlossom(90, 29, 5.2, '#1c8a6b');
      // Leaf curls & turquoise jewel buds
      for (const [lx, ly, rot] of [[60, 23, 0.35], [12, 30, -0.45], [108, 16, 0.45]]) {
        c.save(); c.translate(lx, ly); c.rotate(rot);
        c.fillStyle = '#207a56';
        c.beginPath(); c.ellipse(0, 0, 7, 3.2, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#e7bd52'; c.lineWidth = 0.8; c.stroke();
        c.restore();
      }
      // Subtle turquoise & ruby dots along vine peaks
      c.fillStyle = '#38b5b8';
      c.beginPath(); c.arc(0, h * 0.5, 2.5, 0, Math.PI * 2); c.arc(w, h * 0.5, 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d9483b';
      c.beginPath(); c.arc(60, 10, 2.2, 0, Math.PI * 2); c.arc(60, 36, 2.2, 0, Math.PI * 2); c.fill();
    });
  }

  function getVineTileV() {
    return K.bakeCanvas('mughal_vine_v', 46, 120, (c, w, h) => {
      const th = getVineTileH();
      c.save();
      c.translate(w, 0);
      c.rotate(Math.PI * 0.5);
      c.drawImage(th, 0, 0);
      c.restore();
    });
  }

  function drawCornerRosette(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#0f2854';
    ctx.fillRect(-23, -23, 46, 46);
    ctx.strokeStyle = '#e7bd52'; ctx.lineWidth = 2;
    ctx.strokeRect(-22, -22, 44, 44);
    // Eight-petal golden shamsa corner medallion
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#ecc358' : '#2a8f6e';
      ctx.beginPath(); ctx.ellipse(10, 0, 8, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#c8342b';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fae19c'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }

  function drawGoldBorder(ctx) {
    ctx.save();
    const w = 46;
    const vh = getVineTileH();
    const vv = getVineTileV();

    // Tiled floral vine borders along all 4 edges!
    K.tileAcross(ctx, vh, B.LEFT_X + w, 0, B.PANEL_WIDTH - w * 2, w, B.LEFT_X + w, 0);
    K.tileAcross(ctx, vh, B.LEFT_X + w, B.LOGICAL_H - w, B.PANEL_WIDTH - w * 2, w, B.LEFT_X + w, B.LOGICAL_H - w);
    K.tileAcross(ctx, vv, B.LEFT_X, w, w, B.LOGICAL_H - w * 2, B.LEFT_X, w);
    K.tileAcross(ctx, vv, B.RIGHT_X - w, w, w, B.LOGICAL_H - w * 2, B.RIGHT_X - w, w);

    // Ornate corner rosette cartouches
    drawCornerRosette(ctx, B.LEFT_X + w * 0.5, w * 0.5);
    drawCornerRosette(ctx, B.RIGHT_X - w * 0.5, w * 0.5);
    drawCornerRosette(ctx, B.LEFT_X + w * 0.5, B.LOGICAL_H - w * 0.5);
    drawCornerRosette(ctx, B.RIGHT_X - w * 0.5, B.LOGICAL_H - w * 0.5);

    // Outer & inner gilded guard bands + crimson pinstripe + delicate pearl bead edging!
    ctx.strokeStyle = '#ecc358';
    ctx.lineWidth = 3.2;
    ctx.strokeRect(B.LEFT_X + 2, 2, B.PANEL_WIDTH - 4, B.LOGICAL_H - 4);
    ctx.strokeRect(B.LEFT_X + w, w, B.PANEL_WIDTH - w * 2, B.LOGICAL_H - w * 2);
    ctx.strokeStyle = '#c4322b';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(B.LEFT_X + w + 5, w + 5, B.PANEL_WIDTH - (w + 5) * 2, B.LOGICAL_H - (w + 5) * 2);
    ctx.strokeStyle = '#ecc358';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(B.LEFT_X + w + 9, w + 9, B.PANEL_WIDTH - (w + 9) * 2, B.LOGICAL_H - (w + 9) * 2);
    ctx.restore();
  }

  function drawMughalPelicanBike(ctx, p) {
    ctx.save();
    const gold = '#e0af41';
    const emerald = '#146a52';
    const vermilion = '#c4322b';
    const ultra = '#1a428a';
    const ink = '#21180e';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Gold-filigree jeweled wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = gold;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = emerald;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.6;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
      ctx.fillStyle = vermilion;
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Illuminated gilded vine frame
    ctx.strokeStyle = ultra;
    ctx.lineWidth = 8.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    // Tiny gold vine scrolls hugging top tube
    ctx.strokeStyle = '#f2cf70'; ctx.lineWidth = 1.2;
    for (let u = 0.2; u <= 0.8; u += 0.3) {
      const vx = B.lerp(p.seatTubeTop.x, p.headTubeTop.x, u);
      const vy = B.lerp(p.seatTubeTop.y, p.headTubeTop.y, u);
      ctx.beginPath(); ctx.arc(vx, vy - 5, 3.6, 0, Math.PI * 1.4); ctx.stroke();
    }
    R.traceChain(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = '#a83124';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    // Exquisite ivory-white miniature pelican with golden contour filigree
    ctx.fillStyle = '#fcf8ee';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    // Tiny royal jeweled turban on the pelican's head!
    ctx.fillStyle = vermilion;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.head.x - 4, p.head.y - 20, 18, 10, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8f0cf';
    ctx.beginPath(); ctx.ellipse(p.head.x - 10, p.head.y - 34, 5, 13, -0.25, 0, Math.PI * 2); ctx.fill();

    // Emerald & gold-filigree wing
    ctx.fillStyle = emerald;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.2;
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 207, 112, 0.72)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(p.shoulder.x - 16 + i * 8, p.shoulder.y - 2);
      ctx.quadraticCurveTo(p.wingElbowR.x - 14 + i * 6, p.wingElbowR.y + 2, p.wingElbowR.x - 32 + i * 8, p.wingElbowR.y + 6);
      ctx.stroke();
    }

    ctx.fillStyle = vermilion;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Near leg & ruby webbed foot
    ctx.strokeStyle = ink;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = vermilion;
    ctx.lineWidth = 6.2;
    ctx.stroke();
    ctx.fillStyle = vermilion;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.6;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  P.scenes.register('mughal', {
    render(ctx, t, local, env) {
      const era = B.ERAS[7];
      const dx = env.scrollDx;

      // 1. Ivory paper + gilded sky gradient + delicate Persian-Mughal swirling sky clouds
      const bg = ctx.createLinearGradient(0, 0, 0, 560);
      bg.addColorStop(0, '#c29434');
      bg.addColorStop(0.45, '#f0d796');
      bg.addColorStop(1, '#faf3e0');
      ctx.fillStyle = bg;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // 2. FAR PARALLAX (0.4x): gilded clouds, fluted marble domes, chhatris & cypress skyline
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.48)';
      ctx.lineWidth = 2.0;
      for (const [cx, cy] of [[-120, 148], [260, 126], [760, 138], [1140, 152]]) {
        ctx.beginPath();
        ctx.moveTo(cx - 56, cy);
        ctx.bezierCurveTo(cx - 28, cy - 22, cx + 16, cy + 16, cx + 52, cy - 6);
        ctx.stroke();
      }
      for (const px of [-240, 500, 1240]) {
        drawMughalPalace(ctx, px);
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): layered chahar bagh garden terrace, flowerbeds, rills & fountain pool!
      const gardenG = ctx.createLinearGradient(0, 640, 0, 845);
      gardenG.addColorStop(0, '#17543e');
      gardenG.addColorStop(1, '#237558');
      ctx.fillStyle = gardenG;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, 640, B.PANEL_WIDTH + B.BLEED_X * 2, 210);

      // Red sandstone terrace wall edge along back of garden
      ctx.fillStyle = '#a84738';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, 636, B.PANEL_WIDTH + B.BLEED_X * 2, 16);
      ctx.strokeStyle = '#e6c064'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(B.LEFT_X - B.BLEED_X, 636); ctx.lineTo(B.RIGHT_X + B.BLEED_X, 636); ctx.stroke();

      // Lush repeating Mughal flowerbeds (poppies, marigolds, jasmine) flanking fountain!
      for (let fx = B.LEFT_X - 420; fx <= B.RIGHT_X + 420; fx += 28) {
        if (fx > 316 && fx < 684) continue;
        // Turf tuft
        ctx.fillStyle = '#0f4430';
        ctx.beginPath(); ctx.ellipse(fx, 678, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2d8a64';
        ctx.beginPath(); ctx.ellipse(fx, 766, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
        // Alternating crimson poppy / saffron marigold / ivory jasmine blossoms
        const fc = (Math.abs(Math.round(fx / 28)) % 3 === 0) ? '#e04238' : (Math.abs(Math.round(fx / 28)) % 3 === 1 ? '#f2ba3a' : '#fff8e6');
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(fx, 672, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = (Math.abs(Math.round(fx / 28)) % 2 === 0) ? '#f2ba3a' : '#e04238';
        ctx.beginPath(); ctx.arc(fx + 3, 760, 4.8, 0, Math.PI * 2); ctx.fill();
      }

      // Cross-axis side marble water rills (nahr) feeding the central pool
      ctx.fillStyle = '#2567a8';
      ctx.strokeStyle = '#e6c064'; ctx.lineWidth = 2.6;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, 720, B.PANEL_WIDTH + B.BLEED_X * 2, 26);
      ctx.strokeRect(B.LEFT_X - B.BLEED_X, 720, B.PANEL_WIDTH + B.BLEED_X * 2, 26);

      // Stepped inlaid marble central fountain pool
      ctx.fillStyle = '#f2e8cf';
      ctx.fillRect(326, 656, 348, 152);
      ctx.strokeStyle = '#c49635'; ctx.lineWidth = 2;
      ctx.strokeRect(326, 656, 348, 152);
      const poolG = ctx.createLinearGradient(340, 666, 340, 796);
      poolG.addColorStop(0, '#1f5e9e'); poolG.addColorStop(1, '#144478');
      ctx.fillStyle = poolG;
      ctx.fillRect(340, 668, 320, 128);
      ctx.strokeStyle = '#e6c064'; ctx.lineWidth = 3.2;
      ctx.strokeRect(340, 668, 320, 128);

      // Concentric water ripples + carved tiered lotus fountain nozzle + arching spray droplets
      ctx.strokeStyle = 'rgba(220, 240, 255, 0.45)'; ctx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) {
        const rr = 22 + ((t * 28 + r * 26) % 72);
        ctx.beginPath(); ctx.ellipse(500, 732, rr * 1.4, rr * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#f5ebd6'; ctx.strokeStyle = '#d4a137'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(500, 732, 24, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(495, 704, 10, 28);
      ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 2.4;
      const spray = Math.sin(t * 7) * 5;
      ctx.beginPath();
      ctx.moveTo(500, 706); ctx.quadraticCurveTo(474, 636 + spray, 452, 712);
      ctx.moveTo(500, 706); ctx.quadraticCurveTo(526, 636 - spray, 548, 712);
      ctx.moveTo(500, 706); ctx.quadraticCurveTo(486, 662 - spray, 474, 716);
      ctx.moveTo(500, 706); ctx.quadraticCurveTo(514, 662 + spray, 526, 716);
      ctx.stroke();

      // Multi-perspective gawking royal guests (top-down in carpet garden!)
      drawMughalGuest(ctx, 250, 728, 'top', '#1a428a', '#f2e0ad', '#e5b84b');
      drawMughalGuest(ctx, 760, 728, 'top', '#c4322b', '#f8ebd0', '#e5b84b');

      // 4. ROAD (1.0x): geometric inlaid marble garden walkway (drawn BEFORE standing guests so labels show cleanly!)
      ctx.fillStyle = '#f5eedc';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 92) {
        ctx.fillStyle = '#146a52';
        ctx.beginPath();
        ctx.moveTo(x + 46, B.GROUND_Y + 14);
        ctx.lineTo(x + 78, B.GROUND_Y + 46);
        ctx.lineTo(x + 46, B.GROUND_Y + 78);
        ctx.lineTo(x + 14, B.GROUND_Y + 46);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e0af41';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Tiny crimson diamond inlay center
        ctx.fillStyle = '#c4322b';
        ctx.beginPath();
        ctx.moveTo(x + 46, B.GROUND_Y + 34); ctx.lineTo(x + 58, B.GROUND_Y + 46);
        ctx.lineTo(x + 46, B.GROUND_Y + 58); ctx.lineTo(x + 34, B.GROUND_Y + 46);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#e0af41';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();

      // Standing front & profile nobles cleanly placed atop walkway edge with legible gilt plaques!
      drawMughalGuest(ctx, 110, B.GROUND_Y - 10, 'front', '#c4322b', '#e5b84b', '#146a52');
      drawMughalGuest(ctx, 900, B.GROUND_Y - 10, 'side', '#e0a939', '#146a52', '#c4322b');
      drawMughalGuest(ctx, -180, B.GROUND_Y - 10, 'side', '#1a428a', '#c4322b', '#e5b84b');

      // 5. HERO PELICAN
      drawMughalPelicanBike(ctx, env.pose);

      // 6. Ornate illuminated gold floral vine border & screen-pinned title card
      ctx.save();
      ctx.translate(-dx, 0);
      drawGoldBorder(ctx);
      K.drawTitleCard(ctx, era, {
        x: -326,
        y: 66,
        bg: 'rgba(20, 49, 99, 0.92)',
        border: '#ecc358',
        numColor: '#f2c85b',
        titleColor: '#fcf6e8',
        subColor: '#ebd4a2'
      });
      ctx.restore();
    }
  });
})(window);
