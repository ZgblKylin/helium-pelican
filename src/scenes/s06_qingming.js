(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function bridgeHeightAt(worldX) {
    const startX = 90;
    const endX = 910;
    if (worldX <= startX || worldX >= endX) return B.GROUND_Y;
    const u = (worldX - startX) / (endX - startX);
    const arch = Math.pow(Math.sin(u * Math.PI), 1.45);
    return B.GROUND_Y - arch * 126;
  }

  function drawCurvedRoof(ctx, ry, spanHalf, roofH, ridgeW, tileCol, tileLight, ink, bracketCount) {
    // Sweeping curved Song ceramic tile roof (飞檐)
    ctx.fillStyle = tileCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-spanHalf - 26, ry + 12);
    ctx.quadraticCurveTo(-spanHalf * 0.62, ry - 4, -ridgeW, ry - roofH);
    ctx.lineTo(ridgeW, ry - roofH);
    ctx.quadraticCurveTo(spanHalf * 0.62, ry - 4, spanHalf + 26, ry + 12);
    ctx.lineTo(spanHalf + 14, ry + 26);
    ctx.quadraticCurveTo(0, ry - 4, -spanHalf - 14, ry + 26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Upturned ridge crest beam & miniature chiwen finials (鸱吻)
    ctx.strokeStyle = tileLight;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-ridgeW - 14, ry - roofH + 2);
    ctx.quadraticCurveTo(0, ry - roofH + 8, ridgeW + 14, ry - roofH + 2);
    ctx.stroke();
    ctx.fillStyle = '#6c7c80';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * (ridgeW - 2), ry - roofH + 2);
      ctx.lineTo(s * (ridgeW + 8), ry - roofH - 18);
      ctx.lineTo(s * (ridgeW + 16), ry - roofH - 12);
      ctx.lineTo(s * (ridgeW + 8), ry - roofH + 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Fine vertical ceramic tile ribs (界画 ruler lines)
    ctx.strokeStyle = 'rgba(22, 28, 32, 0.52)';
    ctx.lineWidth = 1.5;
    for (let tx = -spanHalf; tx <= spanHalf; tx += 15) {
      const u = Math.abs(tx) / spanHalf;
      const topX = tx * (ridgeW / spanHalf);
      ctx.beginPath();
      ctx.moveTo(tx, ry + 18 - u * 5);
      ctx.lineTo(topX, ry - roofH + 6);
      ctx.stroke();
    }

    // Detailed bracket eaves shadow frieze (斗拱 dougong corbel brackets!)
    ctx.fillStyle = '#3d2412';
    ctx.fillRect(-spanHalf * 0.88, ry + 16, spanHalf * 1.76, 18);
    ctx.strokeStyle = '#7c532e';
    ctx.lineWidth = 1.6;
    const n = bracketCount || 7;
    for (let i = 0; i < n; i++) {
      const bx = B.lerp(-spanHalf * 0.78, spanHalf * 0.78, n === 1 ? 0.5 : i / (n - 1));
      // Three-tiered stepped bracket block
      ctx.fillStyle = '#754b27';
      ctx.fillRect(bx - 11, ry + 17, 22, 6);
      ctx.fillStyle = '#5e3a1c';
      ctx.fillRect(bx - 7, ry + 23, 14, 6);
      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(bx - 4, ry + 29, 8, 5);
    }
  }

  function drawLatticeWindow(ctx, cx, y, w, h, style, ink, timber) {
    // Timber frame & glowing rice-paper mullions
    ctx.fillStyle = '#4e351e';
    ctx.fillRect(cx - w * 0.5, y, w, h);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - w * 0.5, y, w, h);

    ctx.fillStyle = style === 'open' ? '#3a2616' : '#ebd090';
    ctx.fillRect(cx - w * 0.5 + 4, y + 4, w - 8, h - 8);

    if (style === 'open') {
      // Raised hinged wooden lattice shutter awning (支摘窗)
      ctx.fillStyle = '#c8a66c';
      ctx.strokeStyle = timber;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.5, y + 4);
      ctx.lineTo(cx + w * 0.5, y + 4);
      ctx.lineTo(cx + w * 0.5 + 6, y - 16);
      ctx.lineTo(cx - w * 0.5 - 6, y - 16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle warm interior depth + half-rolled bamboo slat blind (竹帘, NO floating orange egg!)
      const inG = ctx.createLinearGradient(0, y + 4, 0, y + h - 4);
      inG.addColorStop(0, '#5a3b20');
      inG.addColorStop(0.55, '#3b2615');
      inG.addColorStop(1, '#26180d');
      ctx.fillStyle = inG;
      ctx.fillRect(cx - w * 0.5 + 4, y + 4, w - 8, h - 8);
      // Bamboo blind horizontal ribs at upper third
      ctx.fillStyle = '#c9a464';
      ctx.fillRect(cx - w * 0.5 + 4, y + 4, w - 8, Math.min(26, h * 0.3));
      ctx.strokeStyle = '#735328'; ctx.lineWidth = 1.0;
      for (let by = y + 9; by < y + Math.min(28, h * 0.3 + 2); by += 5) {
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5 + 4, by); ctx.lineTo(cx + w * 0.5 - 4, by); ctx.stroke();
      }
      // Wooden window sill rail & delicate interior folding screen hint
      ctx.strokeStyle = 'rgba(220, 178, 108, 0.28)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.2, y + h * 0.45); ctx.lineTo(cx - w * 0.2, y + h - 8);
      ctx.moveTo(cx + w * 0.2, y + h * 0.45); ctx.lineTo(cx + w * 0.2, y + h - 8);
      ctx.stroke();
    } else {
      ctx.strokeStyle = timber;
      ctx.lineWidth = 1.5;
      // Vertical mullion ribs (直棂窗)
      for (let mx = cx - w * 0.5 + 12; mx < cx + w * 0.5 - 6; mx += 10) {
        ctx.beginPath(); ctx.moveTo(mx, y + 4); ctx.lineTo(mx, y + h - 4); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.5 + 4, y + h * 0.38); ctx.lineTo(cx + w * 0.5 - 4, y + h * 0.38);
      ctx.moveTo(cx - w * 0.5 + 4, y + h * 0.72); ctx.lineTo(cx + w * 0.5 - 4, y + h * 0.72);
      ctx.stroke();
    }
  }

  function drawPlaque(ctx, x, y, w, h, text, bg, border, fg) {
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.4;
    ctx.fillRect(x - w * 0.5, y - h * 0.5, w, h);
    ctx.strokeRect(x - w * 0.5, y - h * 0.5, w, h);
    ctx.fillStyle = fg;
    ctx.font = `bold ${Math.round(h * 0.58)}px "KaiTi", "STSong", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
  }

  // Distinct asymmetric Song Dynasty architectural archetypes (no mirrored box clones!)
  function drawSongBuilding(ctx, x, groundY, w, h, variant, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, groundY);
    const ink = '#2b2016';
    const plaster = variant === 'teahouse' ? '#dfcc9d' : (variant === 'herb' ? '#e5d6b2' : '#e4cf9f');
    const timber = '#633e20';
    const darkTimber = '#402512';
    const tile = variant === 'teahouse' ? '#3f5056' : '#4a575b';
    const tileLight = '#64767b';

    // Ashlar masonry plinth
    ctx.fillStyle = '#9a907a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-w * 0.52, -28, w * 1.04, 28);
    ctx.strokeRect(-w * 0.52, -28, w * 1.04, 28);
    ctx.strokeStyle = 'rgba(42,34,26,0.35)';
    ctx.lineWidth = 1.2;
    for (let sx = -w * 0.44; sx < w * 0.46; sx += 38) {
      ctx.beginPath(); ctx.moveTo(sx, -28); ctx.lineTo(sx, 0); ctx.stroke();
    }

    if (variant === 'grand_tavern') {
      // === Grand Bianjing Wineshop ("正店") with ornate 彩楼欢门 lattice gate & full upper arcade ===
      const f1H = h * 0.40;
      ctx.fillStyle = plaster;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);
      ctx.strokeRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);

      // Deep open tavern interior bays
      ctx.fillStyle = '#332114';
      ctx.fillRect(-w * 0.38, -f1H * 0.80, w * 0.76, f1H * 0.80 - 28);
      ctx.strokeRect(-w * 0.38, -f1H * 0.80, w * 0.76, f1H * 0.80 - 28);
      // Warm interior paper screens & glowing bar table glow
      drawLatticeWindow(ctx, -w * 0.24, -f1H * 0.72, w * 0.19, 64, 'closed', ink, timber);
      drawLatticeWindow(ctx, w * 0.24, -f1H * 0.72, w * 0.19, 64, 'closed', ink, timber);
      ctx.fillStyle = '#cfa052';
      ctx.fillRect(-w * 0.12, -f1H * 0.74, w * 0.24, 24);
      // Wooden counter wine casks peeking at entrance
      for (const cx of [-34, 0, 34]) {
        ctx.fillStyle = '#734828';
        ctx.beginPath(); ctx.ellipse(cx, -44, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Ornate protruding 彩楼欢门 timber festoon archway framing front!
      ctx.fillStyle = '#8b3729';
      ctx.fillRect(-w * 0.56, -f1H * 0.84, w * 1.12, 22);
      ctx.strokeRect(-w * 0.56, -f1H * 0.84, w * 1.12, 22);
      // Festive tied silk scalloped drapery
      ctx.fillStyle = '#c14d36';
      ctx.beginPath();
      ctx.moveTo(-w * 0.54, -f1H * 0.84 + 22);
      for (let i = 0; i < 6; i++) {
        const ax = B.lerp(-w * 0.54, w * 0.54, (i + 0.5) / 6);
        const ex = B.lerp(-w * 0.54, w * 0.54, (i + 1) / 6);
        ctx.quadraticCurveTo(ax, -f1H * 0.84 + 48, ex, -f1H * 0.84 + 22);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Structural timber posts
      ctx.fillStyle = timber;
      for (const cx of [-w * 0.48, -w * 0.38, -w * 0.14, w * 0.14, w * 0.38, w * 0.48]) {
        ctx.fillRect(cx - 5, -f1H, 10, f1H - 28);
        ctx.strokeRect(cx - 5, -f1H, 10, f1H - 28);
      }

      // Hanging tavern paper lanterns
      for (const [lx, lyOff] of [[-w * 0.38, 46], [w * 0.38, 46], [0, 56]]) {
        ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(lx, -f1H * 0.84 + 22); ctx.lineTo(lx, -f1H * 0.84 + lyOff); ctx.stroke();
        ctx.fillStyle = '#cf432b';
        ctx.beginPath(); ctx.ellipse(lx, -f1H * 0.84 + lyOff + 16, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f2c166';
        ctx.fillRect(lx - 6, -f1H * 0.84 + lyOff + 32, 12, 4);
      }

      // Lower sweeping skirt roof (腰檐) with dougong brackets
      drawCurvedRoof(ctx, -f1H, w * 0.58, 52, w * 0.38, tile, tileLight, ink, 8);
      drawPlaque(ctx, 0, -f1H + 4, 114, 34, '正店', '#1f3b4d', '#d9b15f', '#faf0d4');

      // Second floor RICH multi-bay wooden tavern gallery (zero blank plaster!)
      const f2Bot = -f1H - 36;
      const f2Top = -h + 150;
      const f2H = f2Bot - f2Top;
      ctx.fillStyle = plaster;
      ctx.fillRect(-w * 0.45, f2Top, w * 0.90, f2H);
      ctx.strokeRect(-w * 0.45, f2Top, w * 0.90, f2H);

      // Horizontal timber belt rails & bracing
      ctx.fillStyle = timber;
      ctx.fillRect(-w * 0.46, f2Top + 14, w * 0.92, 10);
      ctx.fillRect(-w * 0.46, f2Bot - 52, w * 0.92, 10);
      // Four rich arched/shuttered bays across full facade width
      const winCount = 4;
      for (let i = 0; i < winCount; i++) {
        const wx = B.lerp(-w * 0.32, w * 0.32, i / (winCount - 1));
        drawLatticeWindow(ctx, wx, f2Top + 36, 56, Math.max(76, f2H - 102), i === 1 || i === 2 ? 'open' : 'closed', ink, timber);
      }
      // Carved timber balcony balustrade panels
      ctx.fillStyle = timber;
      ctx.fillRect(-w * 0.48, f2Bot - 48, w * 0.96, 8);
      for (let bx = -w * 0.44; bx <= w * 0.44; bx += 20) {
        ctx.fillRect(bx - 2, f2Bot - 42, 4, 42);
      }
      ctx.fillStyle = '#b48752';
      for (let bx = -w * 0.40; bx < w * 0.38; bx += 40) {
        ctx.fillRect(bx, f2Bot - 32, 26, 22);
        ctx.strokeRect(bx, f2Bot - 32, 26, 22);
      }

      // Vertical timber posts
      ctx.fillStyle = timber;
      for (const cx of [-w * 0.45, -w * 0.16, w * 0.16, w * 0.45]) {
        ctx.fillRect(cx - 5, f2Top, 10, f2H);
        ctx.strokeRect(cx - 5, f2Top, 10, f2H);
      }

      // Third clerestory attic loft frieze under grand upper roof
      const f3Top = f2Top - 76;
      ctx.fillStyle = '#d8c292';
      ctx.fillRect(-w * 0.38, f3Top, w * 0.76, f2Top - f3Top);
      ctx.strokeRect(-w * 0.38, f3Top, w * 0.76, f2Top - f3Top);
      for (const wx of [-w * 0.22, 0, w * 0.22]) {
        drawLatticeWindow(ctx, wx, f3Top + 18, 44, 42, 'closed', ink, timber);
      }
      drawCurvedRoof(ctx, f3Top, w * 0.56, 84, w * 0.31, tile, tileLight, ink, 9);

      // Tall fluttering wine pennant ("酒")
      const bx = w * 0.48;
      const by = -f1H + 26;
      ctx.strokeStyle = darkTimber; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(bx - 16, by); ctx.lineTo(bx + 76, by - 18); ctx.stroke();
      ctx.fillStyle = '#b3382b';
      ctx.beginPath();
      ctx.moveTo(bx + 24, by - 8);
      ctx.lineTo(bx + 68, by - 16);
      ctx.lineTo(bx + 68, by + 76);
      ctx.lineTo(bx + 46, by + 62);
      ctx.lineTo(bx + 24, by + 82);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#faf0d6';
      ctx.font = 'bold 28px "KaiTi", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.fillText('酒', bx + 46, by + 34);
    } else if (variant === 'teahouse') {
      // === Asymmetrical Corner Teahouse ("茶坊") with side veranda wing, striped awning & full mullions ===
      const f1H = h * 0.36;
      ctx.fillStyle = plaster;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);
      ctx.strokeRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);

      // Left open counter doorway, right latticed storefront
      ctx.fillStyle = '#3a2616';
      ctx.fillRect(-w * 0.40, -f1H * 0.78, w * 0.38, f1H * 0.78 - 28);
      ctx.strokeRect(-w * 0.40, -f1H * 0.78, w * 0.38, f1H * 0.78 - 28);
      drawLatticeWindow(ctx, w * 0.18, -f1H * 0.76, w * 0.38, 92, 'closed', ink, timber);

      // Projecting striped blue-and-cream cloth stall awning!
      const awY = -f1H * 0.72;
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const ax0 = B.lerp(-w * 0.56, w * 0.50, i / 7);
        const ax1 = B.lerp(-w * 0.56, w * 0.50, (i + 1) / 7);
        ctx.fillStyle = i % 2 === 0 ? '#325a72' : '#efe3c6';
        ctx.beginPath();
        ctx.moveTo(ax0 + 8, awY - 26); ctx.lineTo(ax1 + 8, awY - 26);
        ctx.lineTo(ax1, awY + 6); ctx.lineTo(ax0, awY + 6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // Low counter table & blue-and-white tea jars under awning
      ctx.fillStyle = '#7c5330';
      ctx.fillRect(-w * 0.40, -68, w * 0.38, 12);
      ctx.strokeRect(-w * 0.40, -68, w * 0.38, 12);
      for (const tx of [-w * 0.31, -w * 0.21, -w * 0.11]) {
        ctx.fillStyle = '#dde6eb';
        ctx.beginPath(); ctx.ellipse(tx, -78, 8, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Porcelain jar neck & cobalt glaze stripe
        ctx.fillStyle = '#2d5c73';
        ctx.fillRect(tx - 5, -81, 10, 4);
        ctx.fillStyle = '#dde6eb';
        ctx.fillRect(tx - 4, -90, 8, 4); ctx.strokeRect(tx - 4, -90, 8, 4);
      }

      drawCurvedRoof(ctx, -f1H, w * 0.54, 44, w * 0.36, tile, tileLight, ink, 7);

      // Second floor spanning ENTIRE width with wooden cross-beams + asymmetrical veranda bay!
      const f2Bot = -f1H - 36;
      const f2Top = -h + 112;
      const f2H = f2Bot - f2Top;
      ctx.fillStyle = '#e5d4a7';
      ctx.fillRect(-w * 0.44, f2Top, w * 0.88, f2H);
      ctx.strokeRect(-w * 0.44, f2Top, w * 0.88, f2H);

      // Decorative diagonal/horizontal plaster timber framing
      ctx.fillStyle = timber;
      ctx.fillRect(-w * 0.44, f2Top + 18, w * 0.88, 9);
      ctx.fillRect(-w * 0.44, f2Bot - 92, w * 0.88, 9);
      ctx.fillRect(-w * 0.44, f2Bot - 48, w * 0.88, 8);
      // Integrated timber side bay wing on left edge with heavy floor girder & twin angled struts
      ctx.fillStyle = '#5c3a1e';
      ctx.fillRect(-w * 0.60, f2Bot - 6, w * 0.18, 12); ctx.strokeRect(-w * 0.60, f2Bot - 6, w * 0.18, 12);
      ctx.beginPath();
      ctx.moveTo(-w * 0.44, f2Bot + 34); ctx.lineTo(-w * 0.58, f2Bot + 4);
      ctx.lineTo(-w * 0.54, f2Bot + 4); ctx.lineTo(-w * 0.44, f2Bot + 24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dfd0a4';
      ctx.fillRect(-w * 0.60, f2Top + 62, w * 0.18, f2H - 68);
      ctx.strokeRect(-w * 0.60, f2Top + 62, w * 0.18, f2H - 68);
      ctx.fillStyle = timber;
      ctx.fillRect(-w * 0.60, f2Bot - 48, w * 0.18, 8);
      ctx.fillStyle = '#b98f5c';
      ctx.fillRect(-w * 0.58, f2Bot - 40, w * 0.14, 34); ctx.strokeRect(-w * 0.58, f2Bot - 40, w * 0.14, 34);
      drawLatticeWindow(ctx, -w * 0.51, f2Top + 82, 42, Math.max(60, f2H - 140), 'closed', ink, timber);
      drawCurvedRoof(ctx, f2Top + 62, w * 0.13, 30, w * 0.08, tile, tileLight, ink, 3);

      // Rich row of 5 tightly packed mullion & open shutter windows filling upper wall!
      for (let i = 0; i < 5; i++) {
        const wx = B.lerp(-w * 0.34, w * 0.34, i / 4);
        drawLatticeWindow(ctx, wx, f2Top + 42, 48, f2H - 150, i === 2 ? 'open' : 'closed', ink, timber);
      }
      // Subtle lower wainscoting panels
      ctx.fillStyle = '#b98f5c';
      for (let i = 0; i < 6; i++) {
        const px = B.lerp(-w * 0.39, w * 0.27, i / 5);
        ctx.fillRect(px, f2Bot - 40, 38, 34);
        ctx.strokeRect(px, f2Bot - 40, 38, 34);
      }

      // Hanging wooden signboard plaque + hanging bamboo birdcage!
      drawPlaque(ctx, -w * 0.20, -f1H + 4, 98, 32, '茶坊', '#4c3018', '#e5c16c', '#fff4d6');
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-w * 0.54, f2Bot + 2); ctx.lineTo(-w * 0.54, f2Bot + 38); ctx.stroke();
      ctx.strokeStyle = '#9c733a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-w * 0.54, f2Bot + 52, 13, 16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w * 0.54, f2Bot + 36); ctx.lineTo(-w * 0.54, f2Bot + 68); ctx.stroke();

      drawCurvedRoof(ctx, f2Top, w * 0.56, 74, w * 0.34, tile, tileLight, ink, 8);

      // Left-hanging blue pennant ("茶")
      const bx = -w * 0.54;
      const by = -f1H + 22;
      ctx.strokeStyle = darkTimber; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx + 14, by); ctx.lineTo(bx - 64, by - 14); ctx.stroke();
      ctx.fillStyle = '#2d5c73';
      ctx.fillRect(bx - 56, by - 6, 40, 74);
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.strokeRect(bx - 56, by - 6, 40, 74);
      ctx.fillStyle = '#faf0d6';
      ctx.font = 'bold 26px "KaiTi", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.fillText('茶', bx - 36, by + 38);
    } else {
      // === Distinct background merchant / herb / grain shop ===
      const f1H = h * 0.52;
      ctx.fillStyle = plaster;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.fillRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);
      ctx.strokeRect(-w * 0.48, -f1H, w * 0.96, f1H - 28);
      drawLatticeWindow(ctx, -w * 0.22, -f1H * 0.72, w * 0.34, 88, 'closed', ink, timber);
      ctx.fillStyle = '#3b2615';
      ctx.fillRect(w * 0.08, -f1H * 0.72, w * 0.30, f1H * 0.72 - 28);
      ctx.strokeRect(w * 0.08, -f1H * 0.72, w * 0.30, f1H * 0.72 - 28);
      // Sloping wood plank overhang
      ctx.fillStyle = '#6c492c';
      ctx.beginPath();
      ctx.moveTo(-w * 0.54, -f1H * 0.78); ctx.lineTo(w * 0.54, -f1H * 0.78);
      ctx.lineTo(w * 0.58, -f1H * 0.68); ctx.lineTo(-w * 0.58, -f1H * 0.68);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Loft story with timber braces & dormer lattice window
      const f2Bot = -f1H - 34;
      const f2Top = -h + 110;
      ctx.fillStyle = '#dac496';
      ctx.fillRect(-w * 0.42, f2Top, w * 0.84, f2Bot - f2Top);
      ctx.strokeRect(-w * 0.42, f2Top, w * 0.84, f2Bot - f2Top);
      drawLatticeWindow(ctx, -w * 0.16, f2Top + 26, 52, f2Bot - f2Top - 52, 'closed', ink, timber);
      drawLatticeWindow(ctx, w * 0.18, f2Top + 26, 52, f2Bot - f2Top - 52, 'open', ink, timber);
      drawCurvedRoof(ctx, -f1H, w * 0.54, 42, w * 0.36, tile, tileLight, ink, 6);
      drawCurvedRoof(ctx, f2Top, w * 0.52, 68, w * 0.28, tile, tileLight, ink, 6);
      drawPlaque(ctx, 0, -f1H + 4, 84, 30, variant === 'herb' ? '药堂' : '米行', rng() < 0.5 ? '#5b2f24' : '#2f4b52', '#e0bc70', '#fcf1d4');
      // Stacked burlap grain sacks / herbal crates outside merchant shop
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#b4925c';
        ctx.beginPath(); ctx.ellipse(-w * 0.32 + i * 24, -40, 14, 18, 0.1 * (i - 1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Charming riverbank market stall with tilted oilcloth canopy & wares
  function drawMarketStall(ctx, x, y, seed) {
    ctx.save();
    ctx.translate(x, y);
    const ink = '#2b2016';
    // Wooden trestle table
    ctx.fillStyle = '#734b28';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillRect(-52, -48, 104, 10); ctx.strokeRect(-52, -48, 104, 10);
    ctx.fillRect(-44, -38, 8, 38); ctx.fillRect(36, -38, 8, 38);
    // Support poles for parasol awning
    ctx.strokeStyle = '#52341b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-42, -38); ctx.lineTo(-42, -138); ctx.moveTo(42, -38); ctx.lineTo(42, -124); ctx.stroke();
    // Tilted striped oilcloth awning
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? (seed % 2 === 0 ? '#a84232' : '#3a6274') : '#f0e0ba';
      ctx.beginPath();
      const x0 = B.lerp(-66, 66, i / 5);
      const x1 = B.lerp(-66, 66, (i + 1) / 5);
      const y0 = B.lerp(-144, -126, i / 5);
      const y1 = B.lerp(-144, -126, (i + 1) / 5);
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1 + 4, y1 + 22); ctx.lineTo(x0 + 4, y0 + 22); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // Baskets of gourds, peaches, steaming bamboo tiers & glazed pottery jars on counter
    const colors = ['#d98e3a', '#5f8a52', '#c85842', '#d7e2e4'];
    for (let i = 0; i < 4; i++) {
      const bx = -36 + i * 24;
      ctx.fillStyle = '#9c7844';
      ctx.beginPath(); ctx.ellipse(bx, -54, 11, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (i === 1) {
        // Stacked bamboo dim-sum steamer tiers
        ctx.fillStyle = '#cfa96c';
        ctx.fillRect(bx - 10, -76, 20, 18); ctx.strokeRect(bx - 10, -76, 20, 18);
        ctx.beginPath(); ctx.moveTo(bx - 10, -67); ctx.lineTo(bx + 10, -67); ctx.stroke();
      } else {
        ctx.fillStyle = colors[(i + seed) % colors.length];
        ctx.beginPath(); ctx.arc(bx, -61, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Graceful leaning riverbank weeping willow (柳岸) with lush calligraphic leaf sprays!
  function drawWillow(ctx, x, y, leanDir, scale, t, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Gnarled curving trunk leaning over the Bian River
    const tipX = leanDir * 88;
    const tipY = -280;
    K.ink.drawCalliLine(ctx, 0, 0, leanDir * 24, -148, tipX, tipY, 24, 14, 7, '#4d3b29', 0.94, seed);
    K.ink.drawCalliLine(ctx, leanDir * 44, -196, leanDir * 112, -238, leanDir * 168, -220, 10, 6, 2.5, '#4d3b29', 0.9, seed + 1);
    K.ink.drawCalliLine(ctx, leanDir * 68, -242, leanDir * 28, -296, leanDir * -14, -278, 8, 5, 2.2, '#4d3b29', 0.88, seed + 2);

    // Layered celadon ink washes forming soft organic willow canopy behind drooping boughs
    for (const [cx, cy, rx, ry, a] of [[leanDir * 72, -264, 96, 40, 0.28], [leanDir * 134, -234, 68, 32, 0.24], [leanDir * 18, -276, 62, 28, 0.22]]) {
      ctx.fillStyle = `rgba(98, 128, 76, ${a})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, leanDir * 0.14, 0, Math.PI * 2); ctx.fill();
    }

    // Lush cascading drooping willow tendrils dotted with delicate paired brushstroke leaves
    const sway = Math.sin(t * 1.4 + seed) * 7;
    for (let i = 0; i < 24; i++) {
      const sx = leanDir * (-16 + rng() * 195);
      const sy = -286 + rng() * 62;
      const len = 108 + rng() * 124;
      const cx1 = sx + leanDir * 18 + sway * 0.55;
      const cy1 = sy + len * 0.55;
      const ex = sx + sway;
      const ey = sy + len;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(62, 92, 52, 0.66)' : 'rgba(92, 124, 68, 0.58)';
      ctx.lineWidth = 1.6 + rng() * 1.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx1, cy1, ex, ey); ctx.stroke();
      // Tiny paired willow leaflet ticks clinging along swaying twig
      ctx.fillStyle = i % 2 === 0 ? 'rgba(72, 108, 56, 0.72)' : 'rgba(108, 140, 74, 0.66)';
      for (let u = 0.16; u < 0.96; u += 0.14) {
        const omt = 1 - u;
        const lx = omt * omt * sx + 2 * omt * u * cx1 + u * u * ex;
        const ly = omt * omt * sy + 2 * omt * u * cy1 + u * u * ey;
        ctx.beginPath(); ctx.ellipse(lx + 4, ly + 2, 5.2, 1.8, 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(lx - 4, ly + 3, 4.8, 1.7, -0.55, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Varied articulated Song Dynasty townsfolk (no circle-head trapezoid clones!)
  function drawBystander(ctx, x, y, lookBack, variant, robeColor) {
    ctx.save();
    ctx.translate(x, y);
    if (lookBack) ctx.scale(-1, 1);
    const ink = '#2d2217';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const sc = variant === 'child' ? 0.72 : (variant === 'porter' ? 0.96 : 1.0);
    ctx.scale(sc, sc);

    // Cloth shoes stepping slightly forward
    ctx.fillStyle = '#2c2520';
    ctx.beginPath();
    ctx.ellipse(-8, -3, 9, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -3, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pleated robe silhouette with sash & crossed collar
    ctx.fillStyle = robeColor || '#5e7a7d';
    ctx.beginPath();
    if (variant === 'porter') {
      // Short tunic + rolled trousers
      ctx.moveTo(-14, -84); ctx.lineTo(14, -84); ctx.lineTo(18, -38); ctx.lineTo(-18, -38); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#736858';
      ctx.fillRect(-13, -38, 10, 34); ctx.strokeRect(-13, -38, 10, 34);
      ctx.fillRect(3, -38, 10, 34); ctx.strokeRect(3, -38, 10, 34);
    } else {
      ctx.moveTo(-13, -92);
      ctx.lineTo(13, -92);
      ctx.quadraticCurveTo(22, -48, 25, -4);
      ctx.lineTo(-24, -4);
      ctx.quadraticCurveTo(-20, -48, -13, -92);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Subtle vertical robe fold lines & waist sash
      ctx.strokeStyle = 'rgba(32, 24, 16, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6, -42); ctx.lineTo(-9, -6);
      ctx.moveTo(6, -42); ctx.lineTo(10, -6);
      ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      ctx.fillStyle = '#c9b086';
      ctx.fillRect(-15, -56, 30, 7); ctx.strokeRect(-15, -56, 30, 7);
    }

    // Neck & expressive profile head looking toward the pelican!
    ctx.fillStyle = '#ecd0a6';
    ctx.fillRect(-4, -98, 8, 9);
    ctx.beginPath(); ctx.ellipse(1, -108, 11.5, 13, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Subtle nose profile + eyebrow + surprised eye & open mouth
    ctx.beginPath(); ctx.moveTo(11, -110); ctx.lineTo(14.5, -106); ctx.lineTo(10.5, -104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -114); ctx.quadraticCurveTo(7, -116, 9.5, -114); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(6.5, -110, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9.5, -101, 1.5, 0, Math.PI * 2); ctx.fill();
    if (variant === 'elder') {
      // Wispy scholar beard
      ctx.fillStyle = '#dcd7cc';
      ctx.beginPath(); ctx.moveTo(3, -98); ctx.quadraticCurveTo(9, -86, 6, -78); ctx.lineTo(0, -96); ctx.closePath(); ctx.fill();
    }

    // Distinct Song headwear per archetype!
    ctx.fillStyle = '#241f1a';
    if (variant === 'scholar' || variant === 'elder') {
      // Classic winged Song futou (展脚幞头)
      ctx.beginPath(); ctx.arc(0, -115, 11.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-26, -119, 52, 4);
    } else if (variant === 'porter') {
      // Woven headband cloth wrap
      ctx.fillStyle = '#d4c39c';
      ctx.fillRect(-11, -118, 22, 6); ctx.strokeRect(-11, -118, 22, 6);
    } else if (variant === 'child') {
      // Twin topknots (丫角髻)
      ctx.beginPath(); ctx.arc(-6, -120, 4.5, 0, Math.PI * 2); ctx.arc(7, -120, 4.5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Vendor cloth cap
      ctx.fillStyle = '#39464f';
      ctx.beginPath(); ctx.arc(0, -114, 11, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-14, -116, 28, 4);
    }

    // Distinct gestures / props!
    if (variant === 'porter') {
      // Articulated raised arms gripping the bamboo shoulder pole (扁担) with hanging twin wicker baskets!
      ctx.strokeStyle = robeColor || '#637a6b'; ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(-12, -80); ctx.lineTo(-24, -84);
      ctx.moveTo(12, -80); ctx.lineTo(24, -82);
      ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.fillStyle = '#ecd0a6';
      ctx.beginPath(); ctx.arc(-24, -84, 3.8, 0, Math.PI * 2); ctx.arc(24, -82, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9c7840'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-48, -82); ctx.quadraticCurveTo(0, -94, 48, -78); ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.2;
      for (const bx of [-44, 44]) {
        ctx.beginPath(); ctx.moveTo(bx, -80); ctx.lineTo(bx - 10, -48); ctx.moveTo(bx, -80); ctx.lineTo(bx + 10, -48); ctx.stroke();
        ctx.fillStyle = '#b99358';
        ctx.fillRect(bx - 14, -48, 28, 16); ctx.strokeRect(bx - 14, -48, 28, 16);
      }
    } else if (variant === 'scholar' || variant === 'child') {
      // Raised billowing sleeve pointing in delighted disbelief
      ctx.fillStyle = robeColor || '#5e7a7d';
      ctx.beginPath();
      ctx.moveTo(6, -86); ctx.lineTo(44, -104); ctx.lineTo(42, -114); ctx.lineTo(2, -92); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ecd0a6';
      ctx.beginPath(); ctx.arc(46, -109, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (variant === 'vendor') {
      // Holding a round folding silk fan
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(8, -74); ctx.lineTo(34, -92); ctx.stroke();
      ctx.fillStyle = '#f2e3be';
      ctx.beginPath(); ctx.arc(36, -98, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      // Clasped billowing sleeves bowing slightly forward in curiosity
      ctx.fillStyle = robeColor || '#7c5358';
      ctx.beginPath(); ctx.ellipse(12, -74, 15, 11, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function drawRiverBoat(ctx, x, y, scale, t, hasBoatman) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.0 + x * 0.01) * 3);
    ctx.scale(scale, scale);
    const ink = '#2b1d12';

    // Subtle water shadow reflection under hull
    ctx.fillStyle = 'rgba(42, 68, 70, 0.28)';
    ctx.beginPath(); ctx.ellipse(0, 14, 118, 12, 0, 0, Math.PI * 2); ctx.fill();

    // Ribbed upturned timber cargo hull
    ctx.fillStyle = '#7b5332';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-124, -24);
    ctx.quadraticCurveTo(-76, 18, 0, 20);
    ctx.quadraticCurveTo(86, 18, 134, -30);
    ctx.lineTo(116, -38);
    ctx.quadraticCurveTo(0, -14, -108, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Side hull planking strakes
    ctx.strokeStyle = 'rgba(42, 26, 14, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-98, -12); ctx.quadraticCurveTo(0, 6, 112, -16);
    ctx.moveTo(-80, -2); ctx.quadraticCurveTo(0, 14, 96, -4);
    ctx.stroke();

    // Cargo sacks & ceramic wine jars on foredeck
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.fillStyle = '#b4915e';
    ctx.beginPath(); ctx.ellipse(78, -28, 14, 9, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5c4128';
    ctx.beginPath(); ctx.ellipse(98, -28, 7, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Arched woven-bamboo cabin awning with rib arches
    ctx.fillStyle = '#d8c092';
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-64, -26);
    ctx.quadraticCurveTo(-48, -90, 0, -90);
    ctx.quadraticCurveTo(48, -90, 64, -26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(66, 44, 22, 0.55)'; ctx.lineWidth = 1.6;
    for (let rx = -42; rx <= 42; rx += 14) {
      ctx.beginPath(); ctx.moveTo(rx, -26); ctx.quadraticCurveTo(rx * 0.72, -70, rx * 0.25, -82); ctx.stroke();
    }
    // Dark cabin doorway shadow
    ctx.fillStyle = '#2d1e12';
    ctx.fillRect(-16, -54, 32, 28);

    // Stern boatman figure working the long sculling oar (摇橹)
    if (hasBoatman) {
      ctx.fillStyle = '#4c6870';
      ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-90, -28); ctx.lineTo(-82, -70); ctx.lineTo(-68, -70); ctx.lineTo(-66, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8cba0';
      ctx.beginPath(); ctx.arc(-75, -79, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8a862';
      ctx.beginPath(); ctx.moveTo(-90, -82); ctx.quadraticCurveTo(-75, -96, -60, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Long stern sculling oar & trailing wake ripples
    ctx.strokeStyle = '#4a311a'; ctx.lineWidth = 3.4;
    const oarSway = Math.sin(t * 2.4) * 5;
    ctx.beginPath(); ctx.moveTo(-78, -56); ctx.lineTo(-152, 16 + oarSway); ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 245, 232, 0.55)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-142, 18); ctx.lineTo(-182, 22); ctx.stroke();
    ctx.restore();
  }

  function drawJiehuaPelicanBike(ctx, p) {
    ctx.save();
    const ink = '#282017';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6.2;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#a8643a';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#4a3d2d';
      ctx.lineWidth = 1.25;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4d7682';
    ctx.lineWidth = 6;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    R.traceChain(ctx, p); ctx.stroke();

    ctx.strokeStyle = '#b47440';
    ctx.lineWidth = 6.8;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    ctx.fillStyle = '#fbf5e5';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(62,50,36,0.5)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(p.torsoCenter.x - 28 + i * 9, p.torsoCenter.y + 8);
      ctx.lineTo(p.torsoCenter.x - 38 + i * 9, p.torsoCenter.y + 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#d9a44b';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8c471';
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = '#c97e3e';
    ctx.lineWidth = 5.8;
    ctx.stroke();
    ctx.fillStyle = '#c97e3e';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  P.scenes.register('qingming', {
    render(ctx, t, local, env) {
      const era = B.ERAS[5];
      const dx = env.scrollDx;

      const silk = K.ink.getXuanPaper('silk');
      K.tileAcross(ctx, silk, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

      // Far Bianjing rooftops, pagoda silhouette & misty trees (0.45x parallax)
      ctx.save();
      ctx.translate(-dx * 0.55, 0);
      ctx.fillStyle = 'rgba(130, 152, 156, 0.28)';
      ctx.fillRect(-1200, 620, 3600, 260);
      // Distant tiered misty wooden pagoda peeking above skyline
      ctx.fillStyle = 'rgba(92, 96, 88, 0.26)';
      for (let tier = 0; tier < 4; tier++) {
        const tw = 64 - tier * 11;
        const ty = 556 - tier * 34;
        ctx.beginPath();
        ctx.moveTo(492 - tw * 0.7, ty); ctx.lineTo(492 - tw * 0.45, ty - 22);
        ctx.lineTo(492 + tw * 0.45, ty - 22); ctx.lineTo(492 + tw * 0.7, ty); ctx.closePath();
        ctx.fill();
        ctx.fillRect(492 - tw * 0.36, ty - 10, tw * 0.72, 20);
      }
      ctx.fillRect(490, 404, 4, 30);
      // Varied misty rooftops & garden treetops
      for (let x = -820; x < 2100; x += 240) {
        const rh = 38 + ((Math.abs(x * 13) % 3) * 16);
        ctx.fillStyle = 'rgba(84, 96, 94, 0.24)';
        ctx.beginPath();
        ctx.moveTo(x, 620); ctx.lineTo(x + 22, 620 - rh); ctx.lineTo(x + 148, 620 - rh); ctx.lineTo(x + 170, 620); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(104, 128, 98, 0.22)';
        ctx.beginPath(); ctx.ellipse(x + 206, 610, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Bian River & detailed cargo barges under Rainbow Bridge
      const riverG = ctx.createLinearGradient(0, 800, 0, 1020);
      riverG.addColorStop(0, '#96b3ae');
      riverG.addColorStop(1, '#6f9290');
      ctx.fillStyle = riverG;
      ctx.fillRect(82, 800, 836, 230);
      ctx.strokeStyle = 'rgba(42, 68, 72, 0.36)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const ry = 830 + i * 15;
        const rx = 140 + ((i * 117 + t * 24) % 620);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 56 + (i % 3) * 18, ry); ctx.stroke();
      }
      // Smaller sampan moored left + main grain cargo barge with sculling boatman right
      drawRiverBoat(ctx, 275, 922, 0.56, t + 1.2, false);
      drawRiverBoat(ctx, 648, 892, 1.05, t, true);

      // Riverbank weeping willows framing the Rainbow Bridge approaches!
      drawWillow(ctx, 96, B.GROUND_Y + 4, 1, 0.94, t, 641);
      drawWillow(ctx, 906, B.GROUND_Y + 4, -1, 1.02, t, 642);

      // Distinct asymmetric Song Dynasty buildings towering well above the pelican!
      drawSongBuilding(ctx, -580, B.GROUND_Y, 310, 665, 'herb', 603);
      drawSongBuilding(ctx, -200, B.GROUND_Y, 360, 706, 'grand_tavern', 601);
      drawSongBuilding(ctx, 1245, B.GROUND_Y, 390, 735, 'teahouse', 602);
      drawSongBuilding(ctx, 1620, B.GROUND_Y, 320, 675, 'grain', 604);

      // Lively market stalls tucked cleanly behind pedestrians on approaches
      drawMarketStall(ctx, 1018, B.GROUND_Y - 2, 1);

      // Flat streets & masonry quay walls flanking Rainbow Bridge (exact GROUND_Y=842 at seams!)
      ctx.fillStyle = '#d3b888';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, 96 - (B.LEFT_X - B.BLEED_X), B.LOGICAL_H - B.GROUND_Y + 60);
      ctx.fillRect(904, B.GROUND_Y, (B.RIGHT_X + B.BLEED_X) - 904, B.LOGICAL_H - B.GROUND_Y + 60);
      // Subtle scrolling cobbled/packed-earth road strokes
      ctx.strokeStyle = 'rgba(72, 56, 36, 0.22)';
      ctx.lineWidth = 2;
      for (let x = B.LEFT_X - 420; x <= B.RIGHT_X + 420; x += 68) {
        if (x > 65 && x < 915) continue;
        ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y + 26 + (Math.abs(x) % 3) * 14); ctx.lineTo(x + 28, B.GROUND_Y + 26 + (Math.abs(x) % 3) * 14); ctx.stroke();
      }
      // Stacked stone quay embankment masonry hugging river edge
      for (const qx of [76, 896]) {
        ctx.fillStyle = '#7e7562';
        ctx.fillRect(qx, B.GROUND_Y, 28, 190);
        ctx.strokeStyle = '#33291e'; ctx.lineWidth = 1.6;
        for (let qy = B.GROUND_Y; qy < 1030; qy += 22) {
          ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(qx + 28, qy); ctx.stroke();
        }
      }
      ctx.strokeStyle = '#33291e';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y); ctx.lineTo(90, B.GROUND_Y);
      ctx.moveTo(910, B.GROUND_Y); ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();

      // Authentic woven-beam timber Rainbow Bridge (虹桥)
      ctx.save();
      // Underside interlocking wooden cantilever truss arches & cross-beams!
      ctx.fillStyle = '#684122';
      ctx.strokeStyle = '#2b1e14';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(90, B.GROUND_Y + 18);
      for (let x = 90; x <= 910; x += 20) ctx.lineTo(x, bridgeHeightAt(x) + 18);
      ctx.lineTo(910, B.GROUND_Y + 42);
      for (let x = 910; x >= 90; x -= 20) ctx.lineTo(x, bridgeHeightAt(x) + 56);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Woven cross-braced diagonal arch struts + square pegged tie-beams
      for (let x = 128; x <= 872; x += 44) {
        const y0 = bridgeHeightAt(x - 22) + 46;
        const y1 = bridgeHeightAt(x + 22) + 16;
        ctx.strokeStyle = '#8b5e34'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(x - 22, y0); ctx.lineTo(x + 22, y1); ctx.stroke();
        ctx.strokeStyle = '#3a2210'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - 22, y1); ctx.lineTo(x + 22, y0); ctx.stroke();
        // Transverse timber beam peg ends
        ctx.fillStyle = '#c49862';
        ctx.fillRect(x - 4, bridgeHeightAt(x) + 30, 8, 8);
        ctx.strokeRect(x - 4, bridgeHeightAt(x) + 30, 8, 8);
      }

      // Main plank bridge deck surface
      ctx.fillStyle = '#a87846';
      ctx.strokeStyle = '#2d2015';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(90, B.GROUND_Y);
      for (let x = 90; x <= 910; x += 20) ctx.lineTo(x, bridgeHeightAt(x));
      ctx.lineTo(910, B.GROUND_Y + 22);
      for (let x = 910; x >= 90; x -= 20) ctx.lineTo(x, bridgeHeightAt(x) + 22);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Plank tread seams along arch
      ctx.strokeStyle = 'rgba(42, 26, 12, 0.45)';
      ctx.lineWidth = 1.4;
      for (let x = 104; x <= 896; x += 18) {
        const y = bridgeHeightAt(x);
        ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x, y + 20); ctx.stroke();
      }

      // Carved lattice balustrades & lotus-finial bridge posts behind rider
      ctx.strokeStyle = '#4f351d';
      ctx.lineWidth = 3.0;
      for (const dy of [-52, -28]) {
        ctx.beginPath();
        for (let x = 90; x <= 910; x += 20) {
          const y = bridgeHeightAt(x) + dy;
          if (x === 90) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let x = 106; x <= 894; x += 48) {
        const y = bridgeHeightAt(x);
        ctx.strokeStyle = '#3b2412'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 58); ctx.stroke();
        // Decorative lotus-bud finial cap on each rail post
        ctx.fillStyle = '#c9a672';
        ctx.beginPath(); ctx.ellipse(x, y - 60, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2d2015'; ctx.lineWidth = 1.2; ctx.stroke();
        // Inner criss-cross railing strut
        if (x + 48 <= 894) {
          const yn = bridgeHeightAt(x + 48);
          ctx.strokeStyle = 'rgba(79, 53, 29, 0.55)'; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, y - 28); ctx.lineTo(x + 48, yn - 52);
          ctx.moveTo(x, y - 52); ctx.lineTo(x + 48, yn - 28);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Varied Song townsfolk reacting to the pelican along bridge approaches!
      const cyclistX = env.pose.torsoCenter.x;
      drawBystander(ctx, 22, B.GROUND_Y, cyclistX < 22, 'porter', '#637a6b');
      drawBystander(ctx, 185, bridgeHeightAt(185), cyclistX < 185, 'elder', '#7b5a42');
      drawBystander(ctx, 282, bridgeHeightAt(282), cyclistX < 282, 'scholar', '#48637a');
      drawBystander(ctx, 718, bridgeHeightAt(718), true, 'child', '#b25e46');
      drawBystander(ctx, 816, bridgeHeightAt(816), true, 'vendor', '#6f7c4f');
      drawBystander(ctx, 962, B.GROUND_Y, true, 'merchant', '#7c5358');

      // Dual-wheel sampled pelican riding smoothly over Rainbow Bridge arch!
      const qPose = R.computePose(t, { shiftX: -dx });
      R.applyGroundHeightSample(qPose, bridgeHeightAt, B.GROUND_Y);
      drawJiehuaPelicanBike(ctx, qPose);

      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(234, 219, 182, 0.92)',
        border: '#5a3d24',
        numColor: '#a83c2b',
        titleColor: '#241b13',
        subColor: '#544332',
        fontZh: '"KaiTi", "STKaiti", "Noto Serif SC", serif'
      });
      K.ink.drawSeal(ctx, B.RIGHT_X - 116, 46, 54, '虹桥', true, 606);
      ctx.restore();
    }
  });
})(window);
