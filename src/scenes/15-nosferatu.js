(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 15: Nosferatu (1922, German Expressionist Silent Film)
  // High-contrast monochrome sepia/cyan-tinted old film grain, scratches, vignette.
  // NO direct pelican body — ONLY an elongated, jagged, eerie BLACK SHADOW cast onto the stairwell wall!
  // CRITICAL PROMPT REQUIREMENTS:
  //   - Before stairs: shadow wheels stay FIRMLY grounded on flat stone slabs (ZERO floating!).
  //   - During stair climb: stairs scroll smoothly downward beneath wheels while the staircase &
  //     Gothic exit arch SCALE UP smoothly to simulate receding into depth, keeping the shadow
  //     centered and sized naturally relative to the exit archway (never dropping back to the floor!).
  //   - Scene edges stay pinned cleanly; 15->16 green electrification overlay is clipped strictly to
  //     the RIGHT side (Oscilloscope side) in main.js!

  function stairElevationAt(worldX) {
    // Entry flat stone landing -> ascending steep stairwell -> exit high landing
    // Flat before x = 210, climbs 210..810, flat plateau after x = 810
    if (worldX <= 210) return 0;
    if (worldX >= 810) return 260;
    const u = (worldX - 210) / 600;
    return u * 260;
  }

  function drawPelicanShadow(ctx, p, shadowTilt) {
    ctx.save();
    // Elongated eerie Expressionist wall shadow! Slight vertical stretch + jagged sharp beak!
    ctx.translate(p.groundCenter.x, p.groundCenter.y);
    ctx.transform(1.06, shadowTilt || -0.14, -0.26, 1.18, 0, 0);
    ctx.translate(-p.groundCenter.x, -p.groundCenter.y);

    const black = '#070909';
    ctx.fillStyle = black;
    ctx.strokeStyle = black;
    ctx.lineCap = 'round';

    // Shadow wheels with stark spokes
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2.6;
      for (let i = 0; i < p.spokes.length; i += 2) {
        const a = p.spokes[i];
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(hub.x + Math.cos(a) * p.wheelR, hub.y + Math.sin(a) * p.wheelR); ctx.stroke();
      }
    }
    R.drawBikeFrame(ctx, p, { frame: black, frameW: 11, metal: black, metalW: 7, bar: black, barW: 8, saddle: black });

    // Legs & cranks
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockFar.x, p.hockFar.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockNear.x, p.hockNear.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();

    // Jagged menacing silhouette body, wing, and razor-sharp long beak!
    R.tracePelicanTail(ctx, p); ctx.fill();
    R.tracePelicanBodyFull(ctx, p); ctx.fill();
    R.tracePelicanWing(ctx, p); ctx.fill();
    R.tracePelicanPouch(ctx, p); ctx.fill();

    // Extra elongated Nosferatu shadow bill!
    ctx.beginPath();
    ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.lineTo(p.beakTip.x + 68, p.beakTip.y - 6);
    ctx.lineTo(p.beakHook.x + 48, p.beakHook.y + 12);
    ctx.lineTo(p.beakBaseBot.x, p.beakBaseBot.y);
    ctx.closePath(); ctx.fill();

    // Tiny eerie unblinking pinprick pale eye cutout
    ctx.fillStyle = '#adb2a2';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[14];
    const px = pose.groundCenter.x;
    const isThumb = !!env.thumbnail;

    // Stair climb progress driven smoothly by local time (matching wheels rolling across steps!)
    const climbU = isThumb ? 0.55 : K.smoothstep(1.3, 4.7, local);
    const stairLift = climbU * 260;
    // Scale staircase & Gothic doorway UP gently during climb so pelican appears deeper inside castle!
    const depthScale = isThumb ? 1.12 : K.lerp(1.0, 1.28, climbU);
    const dx = env.scrollDx || 0;
    const anchorX = 500 - dx;

    ctx.save();
    // Old tinted cyan-sepia monochrome castle wall backdrop
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 1000);
    wallGrad.addColorStop(0, '#5a635e');
    wallGrad.addColorStop(0.55, '#9ea494');
    wallGrad.addColorStop(1, '#3b403c');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): looming Gothic pointed arch window casting dramatic chiaroscuro shaft!
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    ctx.fillStyle = '#1b201f';
    ctx.fillRect(-1000, 0, 3000, 160);
    // Pointed lancet window
    ctx.fillStyle = '#d4d6c4';
    ctx.beginPath();
    ctx.moveTo(220, 480); ctx.lineTo(220, 240);
    ctx.quadraticCurveTo(220, 120, 310, 72);
    ctx.quadraticCurveTo(400, 120, 400, 240);
    ctx.lineTo(400, 480); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0e1110'; ctx.lineWidth = 10; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(310, 72); ctx.lineTo(310, 480); ctx.moveTo(220, 290); ctx.lineTo(400, 290); ctx.stroke();
    ctx.restore();

    // 2. Depth-scaled stairwell wall & steps moving smoothly DOWN beneath the grounded wheels!
    ctx.save();
    ctx.translate(anchorX, B.GROUND_Y);
    ctx.scale(depthScale, depthScale);
    ctx.translate(-anchorX, -B.GROUND_Y);

    // Shift stairwell vertically by +stairLift so the step directly under the wheels ALWAYS stays at GROUND_Y!
    ctx.save();
    ctx.translate(0, stairLift);

    // Entry flat stone landing slabs (left of stairs)
    ctx.fillStyle = '#111414';
    ctx.fillRect(-1200, B.GROUND_Y, 1410, 420);

    // Ascending dark Expressionist stone staircase (x = 210..810, climbing up by 260!)
    const stepCount = 14;
    const stepW = 600 / stepCount;
    const stepH = 260 / stepCount;
    for (let i = 0; i < stepCount; i++) {
      const sx = 210 + i * stepW;
      const sy = B.GROUND_Y - (i + 1) * stepH;
      ctx.fillStyle = '#0e1110';
      ctx.fillRect(sx, sy, stepW + 2, 500);
      ctx.strokeStyle = '#505650'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + stepW, sy); ctx.stroke();
    }

    // Exit upper landing & towering Gothic arch doorway!
    ctx.fillStyle = '#0e1110';
    ctx.fillRect(810, B.GROUND_Y - 260, 1400, 700);
    // Pointed Gothic arch opening aligned to top landing (framed cleanly WITH pale moonlit haze inside
    // so the dark pelican shadow reads crisply EVEN when passing through the archway!)
    const doorX = 960;
    const doorBaseY = B.GROUND_Y - 260;
    ctx.fillStyle = 'rgba(130, 138, 128, 0.34)';
    ctx.beginPath();
    ctx.moveTo(doorX - 150, doorBaseY);
    ctx.lineTo(doorX - 150, doorBaseY - 280);
    ctx.quadraticCurveTo(doorX - 150, doorBaseY - 415, doorX, doorBaseY - 470);
    ctx.quadraticCurveTo(doorX + 150, doorBaseY - 415, doorX + 150, doorBaseY - 280);
    ctx.lineTo(doorX + 150, doorBaseY);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6f756b'; ctx.lineWidth = 10; ctx.stroke();

    // Jagged Expressionist stairwell shadow railing
    ctx.strokeStyle = 'rgba(10, 12, 12, 0.72)'; ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(210, B.GROUND_Y - 120);
    ctx.lineTo(810, B.GROUND_Y - 380);
    ctx.stroke();

    ctx.restore();
    ctx.restore();

    // 3. NO direct pelican — ONLY the towering eerie black shadow grounded firmly on flat stone / steps!
    const onStairs = climbU > 0.04 && climbU < 0.96;
    const slopeTilt = onStairs ? -0.16 : -0.02;
    drawPelicanShadow(ctx, pose, slopeTilt);

    // 4. Deterministic 1922 silent-film vertical scratches, dust specks & heavy oval vignette!
    const filmStep = Math.floor(t * 16);
    const rng = K.seededRandom('nosf-film-' + filmStep);
    ctx.strokeStyle = 'rgba(220, 224, 210, 0.22)';
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 5; s++) {
      const sx = -400 + rng() * 1900;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + (rng() - 0.5) * 14, 1000); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(18, 20, 18, 0.35)';
    for (let d = 0; d < 18; d++) {
      ctx.beginPath(); ctx.arc(-400 + rng() * 1900, rng() * 1000, 1 + rng() * 2.5, 0, Math.PI * 2); ctx.fill();
    }
    K.vignette(ctx, -1000, -40, 3000, 1080, 'rgba(6, 8, 8, 0.72)');

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(10, 12, 12, 0.9)',
      border: '#c8cab8',
      accent: '#7d8376',
      text: '#dfe2d2',
      sub: '#9fa696',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['15-nosferatu'] = { id: '15-nosferatu', render };
})(window);
