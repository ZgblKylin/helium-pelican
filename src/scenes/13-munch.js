(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 13: Edvard Munch — The Scream (1893)
  // Turbulent blood-red, burnt-orange, sulfur-yellow wavy sky bands over dark undulating fjord.
  // Dramatic diagonal perspective wooden bridge railing & planks.
  // GAG: Passerby turns into the iconic screaming figure clutching head in Bar 2 (local 2.0..4.0),
  //      synced directly with the screeching dissonant string slide!

  function drawScreamer(ctx, x, y, screaming, t) {
    ctx.save();
    ctx.translate(x, y);
    const shake = screaming ? Math.sin(t * 48) * 3.5 : 0;
    ctx.translate(shake, 0);

    // Dark flowing expressionist coat
    ctx.fillStyle = '#181c28';
    ctx.strokeStyle = '#0d0f17'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.bezierCurveTo(-30, -96, -24, -142, 0, -148);
    ctx.bezierCurveTo(24, -142, 30, -96, 26, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Elongated pale expressionist face!
    ctx.fillStyle = screaming ? '#e8dbb2' : '#d8c8a2';
    ctx.beginPath();
    ctx.ellipse(0, -172, screaming ? 17 : 15, screaming ? 28 : 22, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (screaming) {
      // Iconic hands slapped against ears/cheeks!
      ctx.strokeStyle = '#e8dbb2'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, -124); ctx.quadraticCurveTo(-34, -158, -17, -178);
      ctx.moveTo(22, -124); ctx.quadraticCurveTo(34, -158, 17, -178);
      ctx.stroke();
      // Wide horrified eyes & gaping oval scream mouth!
      ctx.fillStyle = '#12151f';
      ctx.beginPath(); ctx.ellipse(-6, -180, 3.8, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -180, 3.8, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -159, 6.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
      // Soundwave panic lines radiating!
      ctx.strokeStyle = 'rgba(248, 224, 128, 0.85)'; ctx.lineWidth = 3;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath(); ctx.arc(0, -172, 34 + r * 16 + (t * 40) % 10, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#12151f';
      ctx.beginPath(); ctx.arc(5, -176, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-2, -162); ctx.lineTo(8, -162); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMunchRig(ctx, p, t) {
    // Slightly forward-warped anxious expressionist pelican & bike!
    ctx.save();
    ctx.translate(p.groundCenter.x, B.GROUND_Y);
    ctx.transform(1, 0, -0.09, 1, 0, 0); // Anxious forward shear/velocity warp!
    ctx.translate(-p.groundCenter.x, -B.GROUND_Y);

    const ink = '#141724';
    ctx.strokeStyle = ink; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#a84422', outline: ink, outlineW: 2.8, scale: p.scale, thighColor: '#e8d8b0',
    });

    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: '#141724', tireW: 10, rim: '#eb8d28', spoke: '#2b3248', hub: '#cc3a1e' });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: '#141724', tireW: 10, rim: '#eb8d28', spoke: '#2b3248', hub: '#cc3a1e' });
    R.drawBikeChain(ctx, p, ink, 2.8);
    R.drawBikeFrame(ctx, p, { frame: '#cc3a1e', frameW: 8.5, metal: '#e89d34', metalW: 4.5, bar: ink, barW: 6, saddle: '#241814' });

    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#e5d4ae'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f2e0b6'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.8; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#cc4e22'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#eb9c2c'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();

    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#2d3b54'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    // Intense startled wide expressionist eye
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x + 2, p.eye.y, 3.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = ink; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#cc5a24', outline: ink, outlineW: 2.8, scale: p.scale, thighColor: '#f2e0b6',
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[12];
    const screaming = local >= 1.9 && local <= 4.1;

    ctx.save();
    // 1. Far parallax (0.4x): Violent blood-red, burnt-orange, sulfur-yellow undulating sky ribbons!
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    const bands = [
      { y: 0, h: 120, col: '#b82518' },
      { y: 78, h: 105, col: '#d94d1e' },
      { y: 150, h: 95, col: '#eb8d28' },
      { y: 215, h: 88, col: '#f0c23e' },
      { y: 278, h: 96, col: '#c9381e' },
      { y: 346, h: 112, col: '#e87826' },
      { y: 422, h: 120, col: '#2c3d58' },
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.moveTo(-1100, b.y + b.h + 90);
      for (let x = -1100; x <= 2100; x += 120) {
        const wave = Math.sin(x * 0.005 + i * 0.9 + t * 0.7) * 32 + Math.cos(x * 0.011 - i) * 16;
        ctx.lineTo(x, b.y + wave);
      }
      ctx.lineTo(2100, b.y + b.h + 150);
      ctx.closePath(); ctx.fill();
    }
    // Dark turbulent fjord water below horizon
    ctx.fillStyle = '#182436';
    ctx.fillRect(-1100, 470, 3200, 400);
    ctx.strokeStyle = '#d98a38'; ctx.lineWidth = 4;
    for (let r = 0; r < 6; r++) {
      ctx.beginPath();
      for (let x = -1000; x <= 2000; x += 90) {
        const wy = 515 + r * 36 + Math.sin(x * 0.01 + r + t) * 14;
        if (x === -1000) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Midground (1.0x world coords): Iconic brown diagonal wooden bridge railings!
    // Railing posts & top bar sweeping boldly across background behind the pelican
    ctx.fillStyle = '#5e341c';
    ctx.fillRect(-1000, 660, 3000, 18);
    ctx.fillRect(-1000, 725, 3000, 12);
    ctx.fillRect(-1000, 785, 3000, 12);
    for (let x = -960; x <= 1960; x += 110) {
      ctx.fillStyle = '#4a2614';
      ctx.fillRect(x, 650, 16, 200);
    }

    // GAG: The iconic Scream passerby startled out of their wits during Bar 2!
    drawScreamer(ctx, 290, 825, screaming, t);
    drawScreamer(ctx, 845, 825, screaming && local >= 2.15, t + 0.5);

    // 3. Wooden plank bridge deck (strong perspective grain lines showing speed!)
    ctx.fillStyle = '#7d4d2c';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 180);
    ctx.strokeStyle = '#2d180c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y); ctx.stroke();
    ctx.strokeStyle = '#472512'; ctx.lineWidth = 3;
    for (let x = -1000; x <= 2000; x += 72) {
      ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y); ctx.lineTo(x - 110, 1000); ctx.stroke();
    }

    // 4. Anxious rushing Pelican on the Scream bridge!
    drawMunchRig(ctx, pose, t);

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(24, 28, 42, 0.86)',
      border: '#eb8d28',
      accent: '#cc3a1e',
      text: '#fbead0',
      sub: '#f0b868',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['13-munch'] = { id: '13-munch', render };
})(window);
