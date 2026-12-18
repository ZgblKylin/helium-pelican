(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 12: Vincent van Gogh — The Starry Night (1889)
  // Dense short directional IMPASTO oil brushstrokes across sky, hills, cypress, lane, bike & pelican!
  // CRITICAL PROMPT REQUIREMENT:
  //   The giant swirling nebula spirals and luminous yellow star halos rotate EXACTLY 1:1
  //   in direction and angular speed with the 16-spoke bicycle wheel (pose.wheelAngle),
  //   so it feels as if the entire starry sky is pedaled into motion by the pelican!

  function drawImpastoDash(ctx, x, y, len, w, ang, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    K.roundRect(ctx, -len * 0.5, -w * 0.5, len, w, w * 0.45);
    ctx.fill();
    ctx.restore();
  }

  function drawRotatingSwirl(ctx, cx, cy, outerR, angle, colors, rings) {
    ctx.save();
    ctx.translate(cx, cy);
    // EXACT 1:1 lockstep rotation with bicycle wheel!
    ctx.rotate(angle);
    const nRings = rings || 6;
    for (let r = 1; r <= nRings; r++) {
      const rr = (r / nRings) * outerR;
      const dashes = 8 + r * 4;
      for (let i = 0; i < dashes; i++) {
        // Asymmetric swirl arm accent makes angular velocity visually match the 16-spoke wheel 1:1!
        const a = (i / dashes) * Math.PI * 2 + r * 0.25;
        const arm = Math.cos(a * 2 + r * 0.7) > 0.35;
        const col = arm ? colors[0] : colors[(i + r) % colors.length];
        drawImpastoDash(
          ctx,
          Math.cos(a) * rr,
          Math.sin(a) * rr,
          arm ? 26 : 19,
          arm ? 9.5 : 7,
          a + Math.PI * 0.5 + 0.14,
          col
        );
      }
    }
    ctx.restore();
  }

  function drawImpastoStar(ctx, cx, cy, r, angle, haloColor, coreColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle); // Exact 1:1 wheelAngle rotation!
    for (let ring = 2; ring >= 1; ring--) {
      const rr = r * (0.65 + ring * 0.52);
      const count = ring === 1 ? 10 : 14;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        drawImpastoDash(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 16, 7.5, a + Math.PI * 0.5, haloColor);
      }
    }
    ctx.fillStyle = coreColor;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawCypress(ctx, x, baseY, h, t) {
    ctx.save();
    ctx.translate(x, baseY);
    const sway = Math.sin(t * 2.2 + x * 0.01) * 14;
    const rng = K.seededRandom('cypress-' + x);
    for (let i = 0; i < 120; i++) {
      const u = rng();
      const yy = -u * h;
      const halfW = Math.pow(1 - u, 0.72) * 58 + Math.sin(u * 12) * 8;
      const xx = (rng() - 0.5) * 2 * halfW + sway * u * u;
      const col = rng() > 0.65 ? '#263c28' : rng() > 0.25 ? '#15251a' : '#0b1410';
      drawImpastoDash(ctx, xx, yy, 22 + rng() * 14, 7.5, -Math.PI * 0.5 + (rng() - 0.5) * 0.5, col);
    }
    ctx.restore();
  }

  function drawImpastoPelican(ctx, p) {
    // Rich Van Gogh painterly pelican built from layered impasto dabs + bold cobalt/indigo shadow contours!
    ctx.save();
    const outline = '#0f2042';
    // Far crank & leg
    ctx.strokeStyle = '#3b4e78'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#d48426', outline, outlineW: 2.8, scale: p.scale, thighColor: '#dfe6f0',
    });

    // Luminous yellow/cobalt wheels (16 clear spokes matching the swirling sky 1:1!)
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: '#14264a', tireW: 11, rim: '#f2cf4e', rimW: 4, spoke: '#f8e688', spokeW: 2.4, hub: '#f2cf4e', hubR: 9 });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: '#14264a', tireW: 11, rim: '#f2cf4e', rimW: 4, spoke: '#f8e688', spokeW: 2.4, hub: '#f2cf4e', hubR: 9 });
    R.drawBikeChain(ctx, p, '#0f2042', 3);
    R.drawBikeFrame(ctx, p, { frame: '#f2cf4e', frameW: 9, metal: '#4d82c4', metalW: 5, bar: '#0f2042', barW: 6.5, saddle: '#6e3b18' });

    // Thick impasto body fill clipped with directional cream/cobalt/lemon brushstrokes!
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#dde6f0'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 3.2; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f5f2e0'; ctx.fill();
    ctx.save();
    R.tracePelicanBodyFull(ctx, p); ctx.clip();
    const rng = K.seededRandom('vg-pelican-dabs');
    for (let i = 0; i < 95; i++) {
      const dx = p.torso.x - 85 + rng() * 210;
      const dy = p.head.y - 30 + rng() * 280;
      const col = rng() > 0.65 ? '#fff8d4' : rng() > 0.3 ? '#d8e4f2' : '#7ba0cc';
      drawImpastoDash(ctx, dx, dy, 16, 6, -0.5 + (rng() - 0.5) * 0.9, col);
    }
    ctx.restore();
    R.tracePelicanBodyFull(ctx, p);
    ctx.strokeStyle = outline; ctx.lineWidth = 3.6; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#e8952c'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 3; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#f5cf47'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 3; ctx.stroke();

    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#eef1e4'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    for (let k = 0; k < 22; k++) {
      drawImpastoDash(
        ctx,
        p.wingBack.x + 12 + (k % 6) * 20,
        p.torso.y - 24 + Math.floor(k / 6) * 16,
        22, 7.5, 0.25,
        k % 3 === 0 ? '#2b5590' : '#f2df82'
      );
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = outline; ctx.lineWidth = 3.4; ctx.stroke();

    ctx.fillStyle = '#f5cf47';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f2042';
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y, 3.8, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = outline; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#f2a434', outline, outlineW: 3, scale: p.scale, thighColor: '#f5f2e0',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[11];

    ctx.save();
    // Deep cobalt oil sky base
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, '#0f224a');
    sky.addColorStop(0.55, '#1d4580');
    sky.addColorStop(1, '#316299');
    ctx.fillStyle = sky;
    ctx.fillRect(-1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): Swirling impasto sky field + GIANT 1:1 WHEEL-LOCKED nebulae & stars!
    ctx.save();
    K.applyParallax(ctx, env, 0.4);

    // Background flowing brush carpet (baked once for buttery fast rendering!)
    const skyDabs = K.cached('vg-sky-dabs', 2400, 720, (sctx, w, h) => {
      const rng = K.seededRandom('vangogh-sky-01');
      const cols = ['#163466', '#214d8c', '#356eb0', '#4f8dc4', '#264478', '#8fb4d6'];
      for (let i = 0; i < 1600; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const a = Math.sin(x * 0.006 + y * 0.004) * 0.55;
        drawImpastoDash(sctx, x, y, 22 + rng() * 22, 6 + rng() * 4.5, a, cols[Math.floor(rng() * cols.length)]);
      }
    });
    ctx.drawImage(skyDabs, -700, 0);

    // CRITICAL GAG: Giant nebulae & star halos rotate 1:1 with `pose.wheelAngle`!
    const wAng = pose.wheelAngle;
    drawRotatingSwirl(ctx, 220, 290, 185, wAng, ['#f2cf4e', '#4f8dc4', '#1d4580', '#96c2de'], 6);
    drawRotatingSwirl(ctx, 740, 250, 150, wAng, ['#7daee0', '#2b5ea3', '#f2df82', '#173668'], 5);
    drawImpastoStar(ctx, -80, 195, 36, wAng, 'rgba(245, 208, 76, 0.85)', '#f7cf48');
    drawImpastoStar(ctx, 515, 160, 44, wAng, 'rgba(248, 224, 112, 0.88)', '#fff08a');
    drawImpastoStar(ctx, 975, 185, 34, wAng, 'rgba(245, 208, 76, 0.85)', '#f7cf48');
    drawImpastoStar(ctx, 1175, 215, 52, wAng, 'rgba(255, 214, 72, 0.9)', '#ffcf38'); // Radiant moon wheel!
    // Crescent cutout on moon
    ctx.fillStyle = '#183768';
    ctx.beginPath(); ctx.arc(1158, 206, 22, 0, Math.PI * 2); ctx.fill();

    // Rolling dark indigo Alpilles hills & village steeple silhouette
    ctx.fillStyle = '#142647';
    ctx.beginPath();
    ctx.moveTo(-1000, 680);
    for (let x = -1000; x <= 2000; x += 80) {
      ctx.lineTo(x, 600 + Math.sin(x * 0.0055) * 48 + Math.cos(x * 0.013) * 18);
    }
    ctx.lineTo(2000, 920); ctx.lineTo(-1000, 920); ctx.closePath(); ctx.fill();
    // Glowing village windows & church spire
    ctx.fillStyle = '#0d1a30';
    ctx.beginPath(); ctx.moveTo(680, 640); ctx.lineTo(698, 490); ctx.lineTo(716, 640); ctx.closePath(); ctx.fill();
    const vrng = K.seededRandom('vg-village');
    for (let i = 0; i < 12; i++) {
      const hx = 140 + i * 74;
      const hy = 690 + (vrng() - 0.5) * 30;
      ctx.fillStyle = '#182438';
      ctx.fillRect(hx, hy, 48, 36);
      ctx.fillStyle = '#f7d85a';
      ctx.fillRect(hx + 10, hy + 12, 9, 9);
      ctx.fillRect(hx + 28, hy + 14, 8, 8);
    }
    ctx.restore();

    // 2. Midground (1.0x world coords): Flame-like rising cypress trees
    drawCypress(ctx, -180, B.GROUND_Y, 560, t);
    drawCypress(ctx, 1080, B.GROUND_Y, 510, t + 1.5);

    // 3. Swirling blue/yellow impasto country lane
    ctx.fillStyle = '#1c3050';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 180);
    const laneDabs = K.cached('vg-lane-dabs', 3000, 180, (lctx, w, h) => {
      const rng = K.seededRandom('vg-lane');
      const cols = ['#2b4b7a', '#f2cf4e', '#4f7db0', '#162842', '#d4a63a'];
      for (let i = 0; i < 620; i++) {
        drawImpastoDash(lctx, rng() * w, 8 + rng() * (h - 16), 28 + rng() * 26, 6 + rng() * 5, (rng() - 0.5) * 0.25, cols[Math.floor(rng() * cols.length)]);
      }
    });
    ctx.drawImage(laneDabs, -1000, B.GROUND_Y);
    ctx.strokeStyle = '#f2cf4e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-1000, B.GROUND_Y); ctx.lineTo(2000, B.GROUND_Y); ctx.stroke();

    // 4. Impasto Pelican pedaling the stars into motion!
    drawImpastoPelican(ctx, pose);

    // Subtle deadpan note in bottom-right corner
    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(13, 28, 56, 0.85)',
      border: '#f2cf4e',
      accent: '#f2cf4e',
      text: '#fff6d6',
      sub: '#9bc4e8',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['12-vangogh'] = { id: '12-vangogh', render };
})(window);
