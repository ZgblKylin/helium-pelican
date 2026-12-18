(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawFuji(ctx, cx, baseY) {
    ctx.save();
    ctx.fillStyle = '#204b7c';
    ctx.strokeStyle = '#182436';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 420, baseY);
    ctx.quadraticCurveTo(cx - 140, baseY - 110, cx - 56, baseY - 355);
    ctx.lineTo(cx + 56, baseY - 355);
    ctx.quadraticCurveTo(cx + 140, baseY - 110, cx + 420, baseY);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Iconic scalloped snow cap
    ctx.fillStyle = '#f8f5ea';
    ctx.beginPath();
    ctx.moveTo(cx - 56, baseY - 355);
    ctx.lineTo(cx + 56, baseY - 355);
    ctx.quadraticCurveTo(cx + 88, baseY - 295, cx + 132, baseY - 242);
    ctx.lineTo(cx + 76, baseY - 266);
    ctx.lineTo(cx + 38, baseY - 230);
    ctx.lineTo(cx, baseY - 268);
    ctx.lineTo(cx - 42, baseY - 232);
    ctx.lineTo(cx - 78, baseY - 268);
    ctx.lineTo(cx - 130, baseY - 242);
    ctx.quadraticCurveTo(cx - 88, baseY - 295, cx - 56, baseY - 355);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawPineBoughFan(ctx, cx, cy, rx, ry, ink, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(cx, cy);
    // Scalloped woodblock pine cloud silhouette (darker underside + mid green + upper highlight!)
    ctx.fillStyle = '#2d5338';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-rx, 4);
    const lobes = 5;
    for (let i = 0; i < lobes; i++) {
      const x0 = B.lerp(-rx, rx, i / lobes);
      const x1 = B.lerp(-rx, rx, (i + 1) / lobes);
      const mx = (x0 + x1) * 0.5;
      const peak = -ry * (0.85 + Math.sin((i + 0.5) / lobes * Math.PI) * 0.45 + rng() * 0.14);
      ctx.quadraticCurveTo(mx, peak, x1, -ry * 0.12 + (i === lobes - 1 ? 4 + ry * 0.12 : 0));
    }
    ctx.quadraticCurveTo(0, ry * 0.36, -rx, 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Clip needle hatch strokes cleanly inside the scalloped woodblock bough contour!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-rx, 4);
    for (let i = 0; i < lobes; i++) {
      const x0 = B.lerp(-rx, rx, i / lobes);
      const x1 = B.lerp(-rx, rx, (i + 1) / lobes);
      const mx = (x0 + x1) * 0.5;
      const peak = -ry * (0.85 + Math.sin((i + 0.5) / lobes * Math.PI) * 0.45 + 0.08);
      ctx.quadraticCurveTo(mx, peak, x1, -ry * 0.12 + (i === lobes - 1 ? 4 + ry * 0.12 : 0));
    }
    ctx.quadraticCurveTo(0, ry * 0.36, -rx, 4);
    ctx.closePath();
    ctx.clip();
    // Lighter woodblock upper needle-fan highlight band
    ctx.fillStyle = '#477a52';
    ctx.beginPath();
    ctx.ellipse(0, -ry * 0.18, rx * 0.72, ry * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Fine radiating pine needle hatch strokes clipped inside crown
    ctx.strokeStyle = 'rgba(22, 34, 24, 0.58)';
    ctx.lineWidth = 1.4;
    for (let i = -5; i <= 5; i++) {
      const nx = i * (rx / 6.2);
      ctx.beginPath(); ctx.moveTo(nx, 2); ctx.lineTo(nx * 0.92, -ry * 0.56); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawTokaidoPine(ctx, x, y, scale, seed) {
    const rng = K.seededRandom(seed || 1121);
    const lean = (rng() < 0.5 ? -1 : 1) * (10 + rng() * 14);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const ink = '#1b1d1c';

    // Gnarled curving bark trunk
    ctx.strokeStyle = ink;
    ctx.fillStyle = '#6c4932';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-38 + lean, -140, 12, -264);
    ctx.lineTo(28, -256);
    ctx.quadraticCurveTo(-6 + lean, -135, 18, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Woodblock bark scale marks
    ctx.strokeStyle = 'rgba(32, 20, 14, 0.5)'; ctx.lineWidth = 1.6;
    for (let by = -28; by > -235; by -= 28) {
      ctx.beginPath(); ctx.arc(lean * 0.2 - 4, by, 9, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    // Exposed twisting limbs reaching under needle pads
    ctx.strokeStyle = '#5c3d28'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, -180); ctx.quadraticCurveTo(-26, -210, -48, -228);
    ctx.moveTo(14, -162); ctx.quadraticCurveTo(50, -192, 84, -206);
    ctx.stroke();

    // Layered Hiroshige tiered pine bough fans varied asymmetrically by seed!
    const asym = (rng() - 0.5) * 14;
    drawPineBoughFan(ctx, 84 + asym, -212 + asym * 0.4, 68 + rng() * 14, 28, ink, (seed || 11) + 1);
    drawPineBoughFan(ctx, -46 + asym * 0.5, -234 - asym * 0.3, 72 + rng() * 12, 28, ink, (seed || 11) + 2);
    drawPineBoughFan(ctx, 20 - asym * 0.3, -280, 92 + rng() * 10, 34, ink, (seed || 11) + 3);
    ctx.restore();
  }

  function drawPostInn(ctx, x, y, variant) {
    ctx.save();
    ctx.translate(x, y);
    const ink = '#1b1c1c';
    const isTea = variant === 1;
    const plaster = isTea ? '#ead9b8' : '#e0cca4';
    const norenCol = isTea ? '#9e3b2e' : '#1f4478';

    // Timber base veranda platform (縁側)
    ctx.fillStyle = '#8b6340'; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.fillRect(-138, -20, 276, 20); ctx.strokeRect(-138, -20, 276, 20);

    // Main wall with dark wood posts & lintels
    ctx.fillStyle = plaster;
    ctx.fillRect(-130, -206, 260, 186); ctx.strokeRect(-130, -206, 260, 186);
    ctx.fillStyle = '#5c3d26';
    for (const px of [-130, -104, -6, 102, 122]) {
      ctx.fillRect(px, -206, 8, 186);
      ctx.strokeRect(px, -206, 8, 186);
    }
    ctx.fillRect(-130, -144, 260, 8); ctx.strokeRect(-130, -144, 260, 8);

    // Shoji sliding screens WITH crisp wood lattice grids!
    const drawShoji = (sx, sy, sw, sh) => {
      ctx.fillStyle = '#f8f2de'; ctx.fillRect(sx, sy, sw, sh); ctx.strokeRect(sx, sy, sw, sh);
      ctx.strokeStyle = '#6c4930'; ctx.lineWidth = 1.4;
      for (let gx = sx + 20; gx < sx + sw; gx += 20) {
        ctx.beginPath(); ctx.moveTo(gx, sy); ctx.lineTo(gx, sy + sh); ctx.stroke();
      }
      for (let gy = sy + 20; gy < sy + sh; gy += 20) {
        ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
      }
      ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
    };
    drawShoji(-96, -134, 90, 114);
    drawShoji(4, -134, 96, 114);

    // Upper gable transom lattice strip
    for (let tx = -94; tx <= 94; tx += 22) {
      ctx.fillStyle = '#735032';
      ctx.fillRect(tx, -196, 6, 48);
    }

    // Dyed noren shop curtain with traditional mon circles!
    const nX = isTea ? 6 : -96;
    ctx.fillStyle = norenCol;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(nX + i * 22, -134, 19, 44);
      ctx.strokeRect(nX + i * 22, -134, 19, 44);
      ctx.fillStyle = '#f8f2de';
      ctx.beginPath(); ctx.arc(nX + i * 22 + 9.5, -112, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = norenCol;
    }

    // Variant props: paper chochin lantern OR wooden vertical signboard & resting bench!
    if (isTea) {
      // Wooden signboard ("茶") + resting tea bench
      ctx.fillStyle = '#4e351e'; ctx.fillRect(-118, -126, 26, 66); ctx.strokeRect(-118, -126, 26, 66);
      ctx.fillStyle = '#f8f0d6'; ctx.font = 'bold 18px "STSong", serif'; ctx.textAlign = 'center';
      ctx.fillText('茶', -105, -96); ctx.fillText('屋', -105, -72);
      ctx.fillStyle = '#b9884f';
      ctx.fillRect(-94, -46, 86, 12); ctx.strokeRect(-94, -46, 86, 12);
    } else {
      // Hanging ribbed chochin lantern + wooden signboard ("宿")
      ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(114, -144); ctx.lineTo(114, -128); ctx.stroke();
      ctx.fillStyle = '#e8c484';
      ctx.beginPath(); ctx.ellipse(114, -108, 12, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(42,32,20,0.5)'; ctx.lineWidth = 1.2;
      for (const ry of [-116, -108, -100]) {
        ctx.beginPath(); ctx.moveTo(103, ry); ctx.lineTo(125, ry); ctx.stroke();
      }
      ctx.fillStyle = '#c94330'; ctx.font = 'bold 14px "STSong", serif'; ctx.textAlign = 'center';
      ctx.fillText('宿', 114, -103);
    }

    // Sweeping tiled kawara roof with tile ribs & pale plaster ridge cap (棟)!
    ctx.fillStyle = isTea ? '#3d4d5a' : '#4e5964';
    ctx.strokeStyle = ink; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-172, -184); ctx.quadraticCurveTo(-128, -220, -108, -274);
    ctx.lineTo(108, -274); ctx.quadraticCurveTo(128, -220, 172, -184);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Vertical tile ribs
    ctx.strokeStyle = 'rgba(20, 24, 30, 0.5)'; ctx.lineWidth = 1.6;
    for (let rx = -148; rx <= 148; rx += 16) {
      ctx.beginPath(); ctx.moveTo(rx, -186); ctx.lineTo(rx * 0.68, -270); ctx.stroke();
    }
    // Cream plaster ridge beam cap
    ctx.fillStyle = '#eae2cf'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    ctx.fillRect(-114, -280, 228, 12); ctx.strokeRect(-114, -280, 228, 12);
    ctx.restore();
  }

  function drawUkiyoPelicanBike(ctx, p) {
    ctx.save();
    const ink = '#17191c';
    const prussian = '#1f4c85';
    const vermilion = '#c94330';
    const cream = '#faf4e2';
    const straw = '#dfc06b';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Furoshiki cloth bundle tied to handlebars (with crisp knotted bow ears!)
    ctx.fillStyle = '#2d6870';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.gripR.x + 18, p.gripR.y + 42, 22, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.gripR.x + 14, p.gripR.y + 22);
    ctx.lineTo(p.gripR.x + 2, p.gripR.y + 8);
    ctx.lineTo(p.gripR.x + 16, p.gripR.y + 15);
    ctx.lineTo(p.gripR.x + 28, p.gripR.y + 7);
    ctx.lineTo(p.gripR.x + 24, p.gripR.y + 23);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath(); ctx.arc(p.gripR.x + 14, p.gripR.y + 38, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(p.gripR.x + 25, p.gripR.y + 48, 3.5, 0, Math.PI * 2); ctx.fill();

    // Bold black woodblock wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#687585';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
      ctx.fillStyle = vermilion;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Prussian-blue woodblock frame
    ctx.strokeStyle = ink;
    ctx.lineWidth = 11;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = prussian;
    ctx.lineWidth = 6.5;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    R.traceChain(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = '#a83c2b';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    // Woodblock-registered flat color pelican with thick sumi-e outline
    ctx.fillStyle = cream;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.4;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = vermilion;
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = straw;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Calm Tokaido traveler conical bamboo hat (菅笠) raised cleanly above eye line!
    // Red chin cord loops behind the eye down under the head/throat — never crosses the eye!
    ctx.save();
    ctx.translate(p.head.x - 6, p.head.y - 28);
    ctx.rotate(-0.08);
    ctx.strokeStyle = vermilion;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 4);
    ctx.quadraticCurveTo(-18, 34, 4, 46);
    ctx.stroke();
    // Woven sugegasa cone
    ctx.fillStyle = straw;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-56, 4);
    ctx.quadraticCurveTo(0, -46, 56, 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(130,96,38,0.55)';
    ctx.lineWidth = 1.4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(i * 15, 3); ctx.stroke();
    }
    ctx.restore();

    // Serene calm eye
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(p.eye.x, p.eye.y, 4.8, 3.0, 0, 0, Math.PI * 2); ctx.fill();

    // Near leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = vermilion;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.fillStyle = vermilion;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  P.scenes.register('ukiyo', {
    render(ctx, t, local, env) {
      const era = B.ERAS[10];
      const dx = env.scrollDx;

      // 1. Bokashi Prussian-blue graded woodblock sky over washi paper
      const sky = ctx.createLinearGradient(0, 0, 0, 680);
      sky.addColorStop(0, '#1c447c');
      sky.addColorStop(0.28, '#5180ad');
      sky.addColorStop(0.56, '#f2e8cd');
      sky.addColorStop(0.84, '#f0d8a8');
      sky.addColorStop(1, '#d9a672');
      ctx.fillStyle = sky;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // 2. FAR PARALLAX (0.4x): snow-capped Mt. Fuji & dynamic curling Suruga Bay woodblock waves!
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      drawFuji(ctx, 520, 690);
      // Dynamic layered curling Suruga Bay woodblock waves (two overlapping crests + frothy claw foam!)
      ctx.fillStyle = '#173a64';
      ctx.beginPath();
      ctx.moveTo(-1000, 740);
      for (let x = -1000; x <= 2100; x += 180) {
        const crestY = 618 + Math.sin(x * 0.017 + t * 0.9) * 16;
        ctx.bezierCurveTo(x + 44, crestY - 28, x + 118, crestY + 18, x + 180, 692);
      }
      ctx.lineTo(2100, 860); ctx.lineTo(-1000, 860); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#255a91';
      ctx.strokeStyle = '#f8f5ea';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(-1000, 760);
      for (let x = -1000; x <= 2100; x += 150) {
        const crestY = 648 + Math.sin(x * 0.02 + t) * 14;
        ctx.bezierCurveTo(x + 48, crestY - 22, x + 98, crestY + 14, x + 150, 718);
      }
      ctx.lineTo(2100, 860); ctx.lineTo(-1000, 860); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Frothy woodblock foam claw crests & swirling pale wave striations
      for (let x = -960; x <= 2040; x += 150) {
        const cy = 656 + Math.sin(x * 0.02 + t) * 14;
        ctx.strokeStyle = 'rgba(176, 212, 236, 0.56)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x + 8, cy + 56); ctx.quadraticCurveTo(x + 56, cy + 6, x + 116, cy + 66); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 26, cy + 72); ctx.quadraticCurveTo(x + 62, cy + 32, x + 102, cy + 76); ctx.stroke();
        // Multi-fingered curling white spray cresting above wave swell
        ctx.fillStyle = '#f8f5ea';
        ctx.strokeStyle = '#18375c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x + 26, cy - 10);
        ctx.quadraticCurveTo(x + 42, cy - 42, x + 56, cy - 26);
        ctx.quadraticCurveTo(x + 66, cy - 50, x + 84, cy - 28);
        ctx.quadraticCurveTo(x + 98, cy - 40, x + 108, cy - 14);
        ctx.quadraticCurveTo(x + 92, cy - 6, x + 80, cy - 18);
        ctx.quadraticCurveTo(x + 68, cy - 2, x + 56, cy - 14);
        ctx.quadraticCurveTo(x + 42, cy, x + 26, cy - 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): varied Tokaido road inns & gnarled sweeping pine trees
      drawPostInn(ctx, -40, B.GROUND_Y, 0);
      drawTokaidoPine(ctx, 210, B.GROUND_Y, 1.05, 1121);
      drawTokaidoPine(ctx, 880, B.GROUND_Y, 1.15, 1122);
      drawPostInn(ctx, 1180, B.GROUND_Y, 1);
      drawTokaidoPine(ctx, -380, B.GROUND_Y, 0.95, 1123);

      // 4. ROAD (1.0x): warm rice-tan Tokaido highway with woodblock plank grain
      ctx.fillStyle = '#d8bf8c';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.strokeStyle = '#1d2024';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(B.LEFT_X - B.BLEED_X, B.GROUND_Y);
      ctx.lineTo(B.RIGHT_X + B.BLEED_X, B.GROUND_Y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(130, 96, 52, 0.25)';
      for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 110) {
        ctx.fillRect(x, B.GROUND_Y + 18, 66, 9);
        ctx.fillRect(x + 28, B.GROUND_Y + 52, 54, 7);
      }

      // 5. Diagonal Hiroshige woodblock rain streaks (crisp graphic wind & rain!)
      ctx.save();
      ctx.strokeStyle = 'rgba(28, 36, 48, 0.28)';
      ctx.lineWidth = 1.8;
      const rng = K.seededRandom(1101);
      for (let i = 0; i < 65; i++) {
        const rx = B.LEFT_X - 500 + ((rng() * 2700 - t * 240) % 2700 + 2700) % 2700;
        const ry = ((rng() * 1000 + t * 520) % 1000);
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 28, ry + 115); ctx.stroke();
      }
      ctx.restore();

      // 6. HERO PELICAN
      drawUkiyoPelicanBike(ctx, env.pose);

      // Washi paper grain overlay across full scene
      ctx.save();
      ctx.globalAlpha = 0.24;
      const washi = K.makeGrainTile('ukiyo_washi', 256, '#efe6cf', 'rgba(92,72,42,0.08)', 'rgba(255,252,240,0.09)', 140, 1111, 'rgba(120,96,62,0.12)');
      K.tileAcross(ctx, washi, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);
      ctx.restore();

      // 7. Screen-pinned traditional cartouche title card & vermilion stamp
      ctx.save();
      ctx.translate(-dx, 0);
      // Vertical Japanese woodblock poem slip (短冊) right side
      ctx.fillStyle = '#c94330';
      ctx.strokeStyle = '#181a1d';
      ctx.lineWidth = 3;
      ctx.fillRect(B.RIGHT_X - 110, 48, 56, 224);
      ctx.strokeRect(B.RIGHT_X - 110, 48, 56, 224);
      ctx.fillStyle = '#fbf4df';
      ctx.font = 'bold 26px "STSong", "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      '東海道鹈鹕'.split('').forEach((ch, idx) => ctx.fillText(ch, B.RIGHT_X - 82, 84 + idx * 36));
      K.ink.drawSeal(ctx, B.RIGHT_X - 110, 290, 56, '广重', true, 1112);

      K.drawTitleCard(ctx, era, {
        bg: 'rgba(24, 48, 82, 0.88)',
        border: '#dfc06b',
        numColor: '#f2c85b',
        titleColor: '#faf4e2',
        subColor: '#d9d0ba'
      });
      ctx.restore();
    }
  });
})(window);
