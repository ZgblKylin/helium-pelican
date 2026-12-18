(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawPalm(ctx, x, y, h, flip) {
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = '#19052e';
    // Curved low-poly trunk
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-48, -h * 0.5, -18, -h);
    ctx.lineTo(4, -h); ctx.quadraticCurveTo(-20, -h * 0.5, 14, 0);
    ctx.closePath();
    ctx.fill();
    // Angular palm fronds
    for (const ang of [-2.4, -1.8, -1.1, -0.45, 0.15]) {
      ctx.save();
      ctx.translate(-6, -h);
      ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(46, -24); ctx.lineTo(112, 8); ctx.lineTo(44, 4); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawMarbleBust(ctx, x, y, scale) {
    // Recognizable sculpted Greco-Roman marble bust (Apollo / Helios style) with dual cyan/magenta neon rim lighting!
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 1. Stepped classical molded pedestal with recessed panel & cornice
    const pedG = ctx.createLinearGradient(-64, 0, 64, 0);
    pedG.addColorStop(0, '#f5ecfc');
    pedG.addColorStop(0.55, '#d5c7e4');
    pedG.addColorStop(1, '#9886b2');
    ctx.fillStyle = pedG;
    ctx.strokeStyle = '#382552';
    ctx.lineWidth = 1.6;
    // Lower base plinth
    ctx.fillRect(-66, -14, 132, 14); ctx.strokeRect(-66, -14, 132, 14);
    ctx.fillRect(-58, -22, 116, 8); ctx.strokeRect(-58, -22, 116, 8);
    // Main column shaft
    ctx.fillRect(-50, -80, 100, 58); ctx.strokeRect(-50, -80, 100, 58);
    // Recessed paneled molding on pedestal front
    ctx.strokeStyle = '#7e6c9c'; ctx.lineWidth = 1.4;
    ctx.strokeRect(-40, -70, 80, 38);
    // Stepped cornice cap + neon cyan/magenta edge accents
    ctx.fillStyle = pedG; ctx.strokeStyle = '#382552'; ctx.lineWidth = 1.6;
    ctx.fillRect(-58, -88, 116, 8); ctx.strokeRect(-58, -88, 116, 8);
    ctx.fillStyle = '#faf5ff';
    ctx.fillRect(-64, -98, 128, 10); ctx.strokeRect(-64, -98, 128, 10);
    // Pedestal neon edge rim highlights
    ctx.strokeStyle = '#ff2eb6'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-64, -98); ctx.lineTo(-64, -88); ctx.moveTo(-50, -80); ctx.lineTo(-50, -22); ctx.stroke();
    ctx.strokeStyle = '#00f6ff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(64, -98); ctx.lineTo(64, -88); ctx.moveTo(50, -80); ctx.lineTo(50, -22); ctx.stroke();

    // Small sculpted socle base supporting bust torso
    ctx.fillStyle = '#c8b8da';
    ctx.beginPath();
    ctx.moveTo(-28, -98); ctx.quadraticCurveTo(-20, -110, -24, -118);
    ctx.lineTo(24, -118); ctx.quadraticCurveTo(20, -110, 28, -98);
    ctx.closePath(); ctx.fill();

    // 2. Broad classical draped chest & squared bust shoulders (toga / chlamys folds!)
    const torsoG = ctx.createLinearGradient(-72, -168, 72, -116);
    torsoG.addColorStop(0, '#fff7ff');
    torsoG.addColorStop(0.45, '#e8dcf6');
    torsoG.addColorStop(0.82, '#bba8d4');
    torsoG.addColorStop(1, '#7c6aa0');
    ctx.fillStyle = torsoG;
    ctx.beginPath();
    ctx.moveTo(-28, -114);
    ctx.quadraticCurveTo(-68, -124, -74, -158);
    ctx.bezierCurveTo(-76, -178, -50, -188, -22, -196);
    ctx.lineTo(22, -196);
    ctx.bezierCurveTo(50, -188, 76, -178, 74, -158);
    ctx.quadraticCurveTo(68, -124, 28, -114);
    ctx.closePath();
    ctx.fill();

    // Draped toga diagonal ridges & recessed shadow creases across shoulder
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(116, 94, 152, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-76, -174); ctx.quadraticCurveTo(-20, -148, 36, -112); ctx.lineTo(74, -112); ctx.lineTo(74, -138);
    ctx.quadraticCurveTo(-10, -160, -48, -192); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#faf3ff'; ctx.lineWidth = 3.2;
    for (const [y0, y1] of [[-178, -122], [-164, -114], [-150, -108]]) {
      ctx.beginPath(); ctx.moveTo(-66, y0); ctx.quadraticCurveTo(-12, (y0 + y1) * 0.5 + 8, 52, y1); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(92, 72, 126, 0.55)'; ctx.lineWidth = 2.0;
    for (const [y0, y1] of [[-174, -118], [-160, -110]]) {
      ctx.beginPath(); ctx.moveTo(-64, y0); ctx.quadraticCurveTo(-12, (y0 + y1) * 0.5 + 10, 50, y1); ctx.stroke();
    }
    // Clavicle collarbone highlight hint
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-30, -184); ctx.quadraticCurveTo(0, -176, 30, -184); ctx.stroke();
    ctx.restore();

    // Dual neon rim lighting hugging draped shoulders
    ctx.strokeStyle = '#ff2eb6'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-28, -114); ctx.quadraticCurveTo(-68, -124, -74, -158);
    ctx.bezierCurveTo(-76, -178, -50, -188, -22, -196);
    ctx.stroke();
    ctx.strokeStyle = '#00f6ff'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, -114); ctx.quadraticCurveTo(68, -124, 74, -158);
    ctx.bezierCurveTo(76, -178, 50, -188, 22, -196);
    ctx.stroke();

    // 3. Sculpted muscular neck with tendon shadow (sternocleidomastoid)
    const neckG = ctx.createLinearGradient(-18, -222, 20, -186);
    neckG.addColorStop(0, '#fbf5ff');
    neckG.addColorStop(0.55, '#dfd0ee');
    neckG.addColorStop(1, '#9886b2');
    ctx.fillStyle = neckG;
    ctx.beginPath();
    ctx.moveTo(-19, -188); ctx.lineTo(-16, -228); ctx.lineTo(17, -228); ctx.lineTo(20, -188);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(104, 82, 138, 0.36)';
    ctx.beginPath(); ctx.ellipse(0, -214, 15, 7, 0.1, 0, Math.PI * 2); ctx.fill();

    // 4. Noble three-quarter sculpted Greco-Roman head (defined jaw, cheekbones, brow, Greek nose!)
    const faceG = ctx.createLinearGradient(-34, -290, 32, -216);
    faceG.addColorStop(0, '#ffffff');
    faceG.addColorStop(0.52, '#ede2f8');
    faceG.addColorStop(0.84, '#b8a6d0');
    faceG.addColorStop(1, '#8470a4');
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.moveTo(-26, -264);
    ctx.bezierCurveTo(-28, -238, -24, -222, -10, -214); // left cheekbone/jaw
    ctx.quadraticCurveTo(-2, -208, 6, -214);             // sculpted chin
    ctx.bezierCurveTo(22, -222, 28, -240, 27, -266);     // right jaw & temple
    ctx.bezierCurveTo(26, -292, -24, -292, -26, -264);
    ctx.closePath();
    ctx.fill();

    // Back ear peeking past curls on right side
    ctx.fillStyle = '#a896c2';
    ctx.beginPath(); ctx.ellipse(26, -252, 5.5, 11, 0.15, 0, Math.PI * 2); ctx.fill();

    // Sculpted shadow hollows under cheekbones, brow & eye sockets
    ctx.fillStyle = 'rgba(102, 78, 136, 0.36)';
    // Left & right eye socket recesses
    ctx.beginPath(); ctx.ellipse(-13, -252, 9.5, 5.2, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -252, 9.0, 5.0, 0.08, 0, Math.PI * 2); ctx.fill();
    // Cheekbone shadow planes
    ctx.beginPath(); ctx.moveTo(16, -246); ctx.quadraticCurveTo(24, -232, 10, -220); ctx.quadraticCurveTo(14, -236, 16, -246); ctx.fill();

    // Crisp classical blank almond marble eyes (NO black rectangles!)
    ctx.fillStyle = '#faf5ff';
    ctx.strokeStyle = '#6c568f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, -252); ctx.quadraticCurveTo(-13, -257, -6, -252); ctx.quadraticCurveTo(-13, -248, -20, -252);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -252); ctx.quadraticCurveTo(9, -257, 16, -252); ctx.quadraticCurveTo(9, -248, 2, -252);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Defined brow ridge & straight classical Greek nose with underside shadow
    ctx.strokeStyle = '#5c467e'; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-22, -258); ctx.quadraticCurveTo(-13, -262, -5, -258);
    ctx.moveTo(1, -258); ctx.quadraticCurveTo(9, -262, 18, -257);
    ctx.stroke();
    ctx.fillStyle = '#fcf8ff';
    ctx.beginPath();
    ctx.moveTo(-3, -259); ctx.lineTo(-6, -235); ctx.lineTo(1, -235); ctx.lineTo(2, -257); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(92, 70, 126, 0.55)';
    ctx.beginPath(); ctx.moveTo(-6, -235); ctx.lineTo(2, -235); ctx.lineTo(-2, -231); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#755e96'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-3, -258); ctx.lineTo(-6, -235); ctx.stroke();

    // Sculpted lips & philtrum
    ctx.strokeStyle = '#755e96'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -225); ctx.quadraticCurveTo(-2, -228, 5, -225);
    ctx.stroke();
    ctx.fillStyle = 'rgba(102, 78, 136, 0.34)';
    ctx.beginPath(); ctx.ellipse(-2, -222, 6, 2.2, 0, 0, Math.PI * 2); ctx.fill();

    // 5. Rich layered sculpted Greco-Roman curls (overlapping volute locks, shaded interior + bright crests!)
    const curls = [
      [-30, -266, 11], [-28, -280, 12], [-18, -292, 13], [-4, -298, 14], [10, -294, 13],
      [22, -284, 12], [29, -270, 11], [30, -254, 10], [-24, -254, 9],
      [-14, -282, 10], [0, -285, 11], [14, -280, 10], [-20, -272, 9], [20, -268, 9]
    ];
    for (const [cx, cy, r] of curls) {
      const cG = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r);
      cG.addColorStop(0, '#fcf8ff');
      cG.addColorStop(0.65, '#d1c0e4');
      cG.addColorStop(1, '#7c689c');
      ctx.fillStyle = cG;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(84, 64, 116, 0.45)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0.4, Math.PI * 1.55); ctx.stroke();
    }

    // Crisp dual cyan/magenta neon rim highlights crowning the classical silhouette!
    ctx.strokeStyle = '#ff2eb6'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-26, -264);
    ctx.bezierCurveTo(-34, -286, -16, -308, 0, -308);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, -264); ctx.bezierCurveTo(-28, -238, -24, -222, -10, -214);
    ctx.stroke();
    ctx.strokeStyle = '#00f6ff'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, -308);
    ctx.bezierCurveTo(28, -302, 40, -278, 35, -248);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(27, -266); ctx.bezierCurveTo(28, -240, 22, -222, 6, -214);
    ctx.stroke();

    ctx.restore();
  }

  function drawVaporPelicanBike(ctx, p, chromaSplit) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle RGB chromatic edge ghost when tape skips!
    if (chromaSplit > 0.2) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.translate(-chromaSplit * 8, 0);
      R.drawPelicanBikeSilhouette(ctx, p, '#00f6ff', '#00f6ff', 2);
      ctx.translate(chromaSplit * 16, 0);
      R.drawPelicanBikeSilhouette(ctx, p, '#ff2ab5', '#ff2ab5', 2);
      ctx.restore();
    }

    // Glowing cyan/magenta chrome wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = '#00f6ff';
      ctx.shadowColor = '#00f6ff';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ff44cc';
      ctx.lineWidth = 2.4;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
    }

    // Metallic vapor frame
    ctx.strokeStyle = '#ff2eb6';
    ctx.shadowColor = '#ff2eb6';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 8;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff0fb';
    ctx.lineWidth = 2.2;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = '#c83ca8';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    // Iridescent chrome-gradient pelican body
    const bg = ctx.createLinearGradient(p.torsoCenter.x, p.head.y, p.torsoCenter.x, p.hip.y);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.5, '#d7b8ff');
    bg.addColorStop(1, '#6ef7ff');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ff2eb6';
    ctx.lineWidth = 3.2;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ff4fa3';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffbe4f';
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    // Sleek neon sunglasses on pelican!
    ctx.fillStyle = '#120824';
    ctx.strokeStyle = '#00f6ff';
    ctx.lineWidth = 2;
    ctx.fillRect(p.eye.x - 10, p.eye.y - 6, 26, 11);
    ctx.strokeRect(p.eye.x - 10, p.eye.y - 6, 26, 11);

    // Near leg
    ctx.strokeStyle = '#00f6ff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.fillStyle = '#ff4fa3';
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  P.scenes.register('vaporwave', {
    render(ctx, t, local, env) {
      const era = B.ERAS[18];
      const dx = env.scrollDx;

      // Bar 2 VHS tape-skip stutter: loops an authentic HALF-BEAT (0.25s) segment 4 times cleanly synced with audio!
      // Timeline: [0, 2.0) normal -> [2.0, 3.0) 4x 0.25s skip loop -> [3.0, 6.0) resumes from 2.25s
      let skipLocal = local;
      let isSkipping = false;
      if (local >= 2.0 && local < 3.0) {
        const sub = (local - 2.0) % 0.25;
        skipLocal = 2.0 + sub;
        isSkipping = true;
      } else if (local >= 3.0) {
        skipLocal = local - 0.75;
      }

      // 1. Sunset gradient sky (0.35x parallax background!)
      const sky = ctx.createLinearGradient(0, 0, 0, 620);
      sky.addColorStop(0, '#1e0647');
      sky.addColorStop(0.32, '#691882');
      sky.addColorStop(0.62, '#e83e98');
      sky.addColorStop(0.86, '#ff884c');
      sky.addColorStop(1, '#ffd966');
      ctx.fillStyle = sky;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // 2. FAR PARALLAX (0.35x): sliced retro outrun sun & wireframe mountains
      ctx.save();
      ctx.translate(-dx * 0.65, 0);
      const sunX = 500;
      const sunY = 395;
      const sunR = 235;
      const sunG = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
      sunG.addColorStop(0, '#fff078');
      sunG.addColorStop(0.55, '#ff7744');
      sunG.addColorStop(1, '#ff1f9a');
      ctx.save();
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = sunG;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
      // Iconic horizontal sun louver slices
      ctx.fillStyle = '#5c1475';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(sunX - sunR, sunY + 32 + i * 32, sunR * 2, 7 + i * 3.5);
      }
      ctx.restore();

      // Wireframe purple/cyan mountains along horizon
      ctx.fillStyle = '#200740';
      ctx.strokeStyle = '#00f6ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-1100, 620);
      for (let x = -1100; x <= 2200; x += 150) {
        const py = 460 + Math.abs(Math.sin(x * 0.0045)) * 120 - Math.abs(Math.cos(x * 0.011)) * 70;
        ctx.lineTo(x, py);
      }
      ctx.lineTo(2200, 640); ctx.lineTo(-1100, 640); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // 3. Infinite glowing neon perspective grid floor (scrolling smoothly leftward at SCROLL_SPEED!)
      const horizonY = 620;
      const floorG = ctx.createLinearGradient(0, horizonY, 0, B.LOGICAL_H);
      floorG.addColorStop(0, '#2a0854');
      floorG.addColorStop(1, '#090218');
      ctx.fillStyle = floorG;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, horizonY, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - horizonY + 40);

      // Perspective rays converging toward screen-centered vanishing point
      ctx.strokeStyle = '#ff2eb6';
      ctx.lineWidth = 2.4;
      const vpX = 500 - dx;
      for (let x = B.LEFT_X - 900; x <= B.RIGHT_X + 900; x += 110) {
        ctx.beginPath(); ctx.moveTo(vpX + (x - vpX) * 0.14, horizonY); ctx.lineTo(x, B.LOGICAL_H + 40); ctx.stroke();
      }
      // Horizontal perspective grid lines
      for (let i = 1; i <= 10; i++) {
        const u = Math.pow(i / 10, 1.75);
        const y = B.lerp(horizonY, B.LOGICAL_H + 20, u);
        ctx.strokeStyle = y > B.GROUND_Y - 6 && y < B.GROUND_Y + 6 ? '#00f6ff' : '#ff2eb6';
        ctx.beginPath(); ctx.moveTo(B.LEFT_X - B.BLEED_X, y); ctx.lineTo(B.RIGHT_X + B.BLEED_X, y); ctx.stroke();
      }

      // 4. MIDGROUND (1.0x): floating checkerboard slab, low-poly palms & classical marble bust!
      drawPalm(ctx, 20, horizonY + 12, 340, false);
      drawPalm(ctx, 1020, horizonY + 14, 380, true);
      drawMarbleBust(ctx, 840, B.GROUND_Y - 6, 1.0);
      drawMarbleBust(ctx, -180, B.GROUND_Y - 6, 0.9);

      // Floating checkered ribbon
      ctx.save();
      ctx.translate(180, 310 + Math.sin(t * 2.1) * 14);
      ctx.rotate(-0.14);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#16042b';
          ctx.fillRect(c * 24, r * 24, 24, 24);
        }
      }
      ctx.restore();

      // 5. HERO PELICAN (using skipLocal during Bar 2 tape-skip gag!)
      const vPose = R.computePose(era.start + skipLocal, { shiftX: -dx });
      drawVaporPelicanBike(ctx, vPose, isSkipping ? 1.0 : 0.0);

      // 6. VHS scanlines, tracking jitter bar & retro title card (screen space!)
      ctx.save();
      ctx.translate(-dx, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      for (let y = 0; y < B.LOGICAL_H; y += 6) ctx.fillRect(B.LEFT_X, y, B.PANEL_WIDTH, 2);

      if (isSkipping) {
        const barY = ((t * 520) % B.LOGICAL_H);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(B.LEFT_X, barY, B.PANEL_WIDTH, 18);
        ctx.fillStyle = '#00f6ff';
        ctx.font = 'bold 28px "Consolas", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('◀◀  TAPE SKIP // LOOP', B.RIGHT_X - 58, 92);
      }

      K.drawTitleCard(ctx, era, {
        bg: 'rgba(28, 6, 58, 0.88)',
        border: '#00f6ff',
        numColor: '#ff4fa3',
        titleColor: '#ffffff',
        subColor: '#9af6ff'
      });
      ctx.restore();
    }
  });
})(window);
