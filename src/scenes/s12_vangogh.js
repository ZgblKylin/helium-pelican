(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawImpastoDash(ctx, x, y, len, angle, color, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    ctx.lineTo(len * 0.5, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Fast batched helper for baking thousands of thick directional oil dashes
  function strokeDash(ctx, x, y, len, angle, color, width) {
    const hw = len * 0.5;
    const dx = Math.cos(angle) * hw;
    const dy = Math.sin(angle) * hw;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x - dx, y - dy);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  }

  function mountainHeightAt(x) {
    return 650 + Math.sin(x * 0.004) * 58 + Math.cos(x * 0.01) * 28;
  }

  // Bake dense swirling Starry Night impasto sky currents & rolling ridge contours once!
  // Parallax range for dx in [-889, +889]: -dx*0.6 spans [-533, +533], visible [-389, +1389]
  // => safe horizontal span [-1150, +2350] (width = 3500, height = 920)
  const SKY_X0 = -1150;
  const SKY_Y0 = -40;
  const SKY_W = 3500;
  const SKY_H = 920;

  function getImpastoBackdrop() {
    return K.bakeCanvas('vangogh_impasto_sky_v3', SKY_W, SKY_H, (c) => {
      const rng = K.seededRandom(12123);
      // Deep nocturnal cobalt underpainting base
      const sky = c.createLinearGradient(0, 0, 0, 860);
      sky.addColorStop(0, '#0a1638');
      sky.addColorStop(0.55, '#132c63');
      sky.addColorStop(1, '#244a94');
      c.fillStyle = sky;
      c.fillRect(0, 0, SKY_W, SKY_H);

      c.lineCap = 'round';
      const vortices = [
        { x: 430, y: 320, r: 290 },
        { x: 1020, y: 250, r: 175 },
        { x: -340, y: 380, r: 195 }
      ];
      const lights = [
        { x: -60, y: 210, r: 115 },
        { x: 210, y: 150, r: 95 },
        { x: 760, y: 170, r: 105 },
        { x: 1340, y: 175, r: 185 }
      ];

      // Smooth tangent wind-current vector sweeping around vortices & rolling over the Alps!
      const flowAngleAt = (wx, wy) => {
        let vx = 1.0;
        let vy = Math.cos(wx * 0.0046) * 0.44 + Math.sin(wy * 0.011 + wx * 0.002) * 0.16;
        for (const v of vortices) {
          const dx = wx - v.x;
          const dy = wy - v.y;
          const d = Math.hypot(dx, dy) + 1;
          const w = Math.exp(-Math.pow(d / (v.r * 1.48), 2)) * 4.6;
          vx += (-dy / d) * w;
          vy += (dx / d) * w;
        }
        return Math.atan2(vy, vx);
      };

      const blues = ['#0d2052', '#17387d', '#2452ab', '#396ecc', '#5084de', '#6e9de8', '#204e8f'];
      // Three lush layered passes of directional oil brushstrokes (ZERO rigid crisscrossing wires!)
      for (let pass = 0; pass < 3; pass++) {
        const stepX = pass === 0 ? 34 : (pass === 1 ? 26 : 30);
        const stepY = pass === 0 ? 20 : (pass === 1 ? 18 : 22);
        for (let wy = SKY_Y0 + 10; wy < 700; wy += stepY) {
          for (let wx = SKY_X0 + 10; wx < SKY_X0 + SKY_W - 10; wx += stepX) {
            const jx = wx + (rng() - 0.5) * stepX * 0.85;
            const jy = wy + (rng() - 0.5) * stepY * 0.85;
            // Accent pass flows cleanly AROUND vortex cores as luminous pale-blue/cream eddies!
            if (pass === 2) {
              let insideV = false;
              let nearBand = false;
              for (const v of vortices) {
                const d = Math.hypot(jx - v.x, jy - v.y);
                if (d < v.r * 0.94) { insideV = true; break; }
                if (d < v.r * 1.48) nearBand = true;
              }
              if (insideV || (!nearBand && rng() > 0.28)) continue;
            }
            const ang = flowAngleAt(jx, jy) + (rng() - 0.5) * (pass === 2 ? 0.1 : 0.16);
            const len = (pass === 0 ? 32 : (pass === 1 ? 24 : 28)) + rng() * 16;
            const lw = (pass === 0 ? 11 : (pass === 1 ? 6.5 : 5.2)) + rng() * 3.8;

            let nearLight = 0;
            for (const l of lights) {
              const d = Math.hypot(jx - l.x, jy - l.y);
              if (d < l.r * 1.6) nearLight = Math.max(nearLight, 1 - d / (l.r * 1.6));
            }
            const horizonMix = B.clamp((jy - 460) / 210, 0, 1);
            let col;
            if (pass === 2) {
              col = rng() < 0.30 ? '#e6d37c' : (rng() < 0.65 ? '#b3cdf8' : '#7ba4ea');
            } else if (nearLight > 0.35 && rng() < nearLight * 0.72) {
              col = rng() < 0.45 ? '#e6d37c' : (rng() < 0.7 ? '#b7c9f2' : '#7ea5eb');
            } else if (horizonMix > 0.4 && rng() < 0.55) {
              col = rng() < 0.5 ? '#5b8de0' : (rng() < 0.75 ? '#87b0f0' : '#3a68bf');
            } else if (jy < 180 && rng() < 0.36) {
              col = rng() < 0.5 ? '#102459' : '#1b3e87';
            } else {
              col = blues[Math.floor(rng() * blues.length)];
            }
            // Curved short oil brushstroke following wind flow curvature
            const hx = Math.cos(ang) * len * 0.5;
            const hy = Math.sin(ang) * len * 0.5;
            const curveOff = (rng() - 0.5) * 6;
            const nx = -Math.sin(ang) * curveOff;
            const ny = Math.cos(ang) * curveOff;
            c.strokeStyle = col;
            c.lineWidth = lw;
            c.beginPath();
            c.moveTo(jx - SKY_X0 - hx, jy - SKY_Y0 - hy);
            c.quadraticCurveTo(jx - SKY_X0 + nx, jy - SKY_Y0 + ny, jx - SKY_X0 + hx, jy - SKY_Y0 + hy);
            c.stroke();
          }
        }
      }

      // Rolling indigo Alps silhouette filled with dense contour-following impasto brushstrokes!
      c.save();
      c.beginPath();
      c.moveTo(0, SKY_H);
      for (let wx = SKY_X0; wx <= SKY_X0 + SKY_W; wx += 30) {
        c.lineTo(wx - SKY_X0, mountainHeightAt(wx) - SKY_Y0);
      }
      c.lineTo(SKY_W, SKY_H);
      c.closePath();
      c.fillStyle = '#0c1a3c';
      c.fill();
      c.clip();

      const ridgeCols = ['#0f234f', '#173269', '#214480', '#2b4f78', '#11254a'];
      for (let band = 0; band < 12; band++) {
        const yOff = band * 20;
        for (let wx = SKY_X0; wx < SKY_X0 + SKY_W; wx += 28) {
          const my = mountainHeightAt(wx) + yOff + (rng() - 0.5) * 8;
          const slope = (mountainHeightAt(wx + 14) - mountainHeightAt(wx - 14)) / 28;
          const col = band === 0 ? '#5c83c4' : (band === 1 ? '#365da1' : ridgeCols[Math.floor(rng() * ridgeCols.length)]);
          strokeDash(c, wx - SKY_X0, my - SKY_Y0, 28 + rng() * 14, Math.atan(slope), col, band < 2 ? 7.5 : 9.5);
        }
      }
      c.restore();
    });
  }

  // Bake each rotating curved-spiral vortex & star halo once into an offscreen canvas!
  // Eliminates Skia GPU round-cap stroke MSAA non-determinism across frames AND preserves 1:1 wheel lock!
  function getVortexSprite(outerR, seed) {
    const pad = 40;
    const size = Math.ceil((outerR + pad) * 2);
    const half = size * 0.5;
    return K.bakeCanvas(`vg_vortex_v2_${outerR}_${seed}`, size, size, (c) => {
      const rng = K.seededRandom(seed + 7);
      c.translate(half, half);
      c.lineCap = 'round';
      // Soft glowing under-wash tying the vortex organically into the surrounding oil sky
      const ug = c.createRadialGradient(0, 0, outerR * 0.08, 0, 0, outerR * 1.05);
      ug.addColorStop(0, 'rgba(24, 58, 130, 0.55)');
      ug.addColorStop(0.65, 'rgba(34, 78, 162, 0.28)');
      ug.addColorStop(1, 'rgba(18, 42, 96, 0)');
      c.fillStyle = ug;
      c.beginPath(); c.arc(0, 0, outerR * 1.05, 0, Math.PI * 2); c.fill();

      // Intertwined swirling curved-brush spiral arms (reads painterly, NOT flat target rings!)
      const armCount = 4;
      const palette = ['#2d60bd', '#5f91ea', '#a8cbff', '#f2d363', '#1e4494'];
      for (let arm = 0; arm < armCount; arm++) {
        const baseA = (arm / armCount) * Math.PI * 2;
        const steps = 42;
        for (let i = 2; i < steps; i++) {
          const u = i / steps;
          const r = 14 + u * (outerR - 14);
          const a = baseA + u * Math.PI * 2.55;
          const da = 0.26 - u * 0.10;
          const a0 = a - da * 0.5 + (rng() - 0.5) * 0.05;
          const a1 = a + da * 0.5 + (rng() - 0.5) * 0.05;
          const rr = r + (rng() - 0.5) * 8;
          c.strokeStyle = arm % 2 === 0
            ? (i % 5 === 0 ? '#f6d869' : (i % 2 === 0 ? '#a8cbff' : '#4a7de0'))
            : (i % 6 === 0 ? '#fff0a8' : palette[(i + arm) % palette.length]);
          c.lineWidth = 8.5 + (rng() * 4.5);
          c.beginPath();
          c.arc(0, 0, rr, a0, a1);
          c.stroke();
          // Companion parallel oil ridge stroke for thick impasto depth
          if (i % 2 === 0) {
            c.strokeStyle = i % 4 === 0 ? '#18387d' : '#7ba6f0';
            c.lineWidth = 5.5;
            c.beginPath();
            c.arc(0, 0, rr + 11, a0 + 0.03, a1 - 0.02);
            c.stroke();
          }
        }
      }
      // Bright yellow swirling eye & 8 outer spoke-phase ticks making 1:1 clockwise rotation unmistakable!
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.strokeStyle = '#fff0a6';
        c.lineWidth = 6.2;
        c.beginPath();
        c.arc(0, 0, outerR * 0.48, a - 0.12, a + 0.12);
        c.stroke();
      }
      c.strokeStyle = '#ffd95e';
      c.lineWidth = 7.5;
      c.beginPath(); c.arc(0, 0, 18, 0.2, Math.PI * 1.85); c.stroke();
    });
  }

  function drawVortex(ctx, cx, cy, outerR, wheelAngle, seed) {
    // CRITICAL: Rotates CLOCKWISE at EXACT 1:1 angular velocity with the 16-spoke bicycle wheel!
    const sp = getVortexSprite(outerR, seed);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);
    ctx.drawImage(sp, -sp.width * 0.5, -sp.height * 0.5);
    ctx.restore();
  }

  function getStarHaloSprite(r, isMoon) {
    const outerR = r + 76;
    const size = Math.ceil(outerR * 2 + 20);
    const half = size * 0.5;
    return K.bakeCanvas(`vg_halo_v2_${r}_${isMoon ? 1 : 0}`, size, size, (c) => {
      c.translate(half, half);
      c.lineCap = 'round';
      const g = c.createRadialGradient(0, 0, r * 0.4, 0, 0, outerR);
      g.addColorStop(0, 'rgba(255, 232, 128, 0.52)');
      g.addColorStop(0.5, 'rgba(224, 182, 68, 0.18)');
      g.addColorStop(1, 'rgba(224, 182, 68, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, outerR, 0, Math.PI * 2); c.fill();

      for (let ring = 1; ring <= 4; ring++) {
        const rr = r + ring * 16;
        const n = 10 + ring * 4;
        const step = (Math.PI * 2) / n;
        for (let i = 0; i < n; i++) {
          const a = i * step + ring * 0.25;
          c.strokeStyle = ring === 1 ? '#fff099' : (ring === 2 ? '#ffe052' : '#e0a92d');
          c.lineWidth = ring === 4 ? 4.8 : 6.4;
          c.beginPath();
          c.arc(0, 0, rr, a, a + step * 0.62);
          c.stroke();
        }
      }
      if (!isMoon) {
        c.fillStyle = '#fff3b0';
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      }
    });
  }

  function drawStarHalo(ctx, cx, cy, r, wheelAngle, isMoon) {
    const sp = getStarHaloSprite(r, isMoon);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);
    ctx.drawImage(sp, -sp.width * 0.5, -sp.height * 0.5);
    ctx.restore();
    if (isMoon) {
      // Keep crescent moon body upright so it never spins into an eclipse!
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath(); cArcMoon(ctx, r); ctx.fill();
      ctx.fillStyle = '#142959';
      ctx.beginPath(); ctx.arc(-r * 0.34, -r * 0.12, r * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function cArcMoon(ctx, r) {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }

  function drawCypress(ctx, x, y, h, t) {
    ctx.save();
    ctx.translate(x, y);
    const sway = Math.sin(t * 2.5 + x * 0.01) * 14;
    // Undulating flickering flame-tongue silhouette!
    ctx.fillStyle = '#091911';
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.bezierCurveTo(-64, -h * 0.24, -44, -h * 0.44, -36 + sway * 0.3, -h * 0.62);
    ctx.bezierCurveTo(-24 + sway * 0.5, -h * 0.78, -14 + sway * 0.8, -h * 0.88, sway, -h);
    ctx.bezierCurveTo(18 + sway * 0.7, -h * 0.84, 34 + sway * 0.5, -h * 0.66, 38 + sway * 0.3, -h * 0.50);
    ctx.bezierCurveTo(54, -h * 0.30, 56, -h * 0.14, 44, 0);
    ctx.closePath();
    ctx.fill();

    // Dense upward-licking multi-hue emerald / olive / indigo-shadow impasto flame strokes
    const cols = ['#163b26', '#255233', '#091911', '#38572b', '#1c4034', '#4d6630'];
    const rng = K.seededRandom(1250 + Math.round(x));
    for (let i = 0; i < 110; i++) {
      const u = Math.pow(rng(), 0.9);
      const fy = -14 - u * (h - 28);
      const maxW = Math.sin(Math.min(1, u * 1.1) * Math.PI) * 34 * (1 - u * 0.55) + 6;
      const fx = (rng() - 0.5) * 2 * maxW + sway * u * 0.85;
      const ang = -Math.PI * 0.5 + (rng() - 0.5) * 0.42 + sway * 0.008;
      drawImpastoDash(ctx, fx, fy, 18 + rng() * 20, ang, cols[Math.floor(rng() * cols.length)], 5.5 + rng() * 3.5);
    }
    ctx.restore();
  }

  function drawImpastoPelicanBike(ctx, p) {
    ctx.save();
    const cobalt = '#2957b8';
    const gold = '#f5cb42';
    const cream = '#faf4dc';
    const prussian = '#0f1e47';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Thick impasto wheels (16 glowing yellow-white spokes!)
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = prussian;
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 4.5;
      ctx.setLineDash([14, 8]);
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, p.wheelAngle, p.wheelAngle + Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffe57f';
      ctx.lineWidth = 2.6;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 16);
      ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, 7, 0, Math.PI * 2); ctx.fill();
    }

    // Swirled cobalt & gold bike frame
    ctx.strokeStyle = prussian;
    ctx.lineWidth = 12;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 6.2;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = cobalt;
    ctx.lineWidth = 2.4;
    R.traceChain(ctx, p); ctx.stroke();

    // Far leg
    ctx.strokeStyle = '#c47b1e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    // Impasto painted pelican body
    ctx.fillStyle = cream;
    ctx.strokeStyle = prussian;
    ctx.lineWidth = 4.0;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();

    // Directional impasto dashes layered along body feathers
    ctx.save();
    R.tracePelicanBodyPath(ctx, p);
    ctx.clip();
    for (let i = 0; i < 20; i++) {
      const fx = p.torsoCenter.x - 48 + (i % 6) * 18;
      const fy = p.torsoCenter.y - 28 + Math.floor(i / 6) * 18;
      drawImpastoDash(ctx, fx, fy, 18, -0.22, i % 3 === 0 ? '#9ab6f2' : '#fff3b0', 6);
    }
    ctx.restore();

    // Directional impasto dashes along neck
    for (let i = 0; i < 5; i++) {
      const u = (i + 0.5) / 5;
      const nx = B.lerp(p.neckBase.x, p.head.x - 6, u);
      const ny = B.lerp(p.neckBase.y, p.head.y, u);
      drawImpastoDash(ctx, nx, ny, 16, -1.42, i % 2 === 0 ? '#c3d3f5' : '#fff4c2', 5);
    }

    ctx.fillStyle = '#e89d24';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    drawImpastoDash(ctx, p.pouchCtrl1.x + 12, p.pouchCtrl1.y - 16, 22, 0.25, '#ffd45e', 5);
    ctx.fillStyle = gold;
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();
    drawImpastoDash(ctx, (p.beakBaseTop.x + p.beakTip.x) * 0.5, (p.beakBaseTop.y + p.beakTip.y) * 0.5 + 3, 28, 0.2, '#fff5b8', 4.5);

    // Wing with cobalt-white impasto strokes
    ctx.fillStyle = '#e8eefc';
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();
    drawImpastoDash(ctx, p.shoulder.x - 8, p.shoulder.y + 4, 24, 0.25, '#2b5bbd', 6);
    drawImpastoDash(ctx, p.wingElbowR.x - 16, p.wingElbowR.y + 4, 24, 0.12, '#f5cb42', 5);

    // Near leg & webbed foot
    ctx.strokeStyle = prussian;
    ctx.lineWidth = 12.5;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 7.2;
    ctx.stroke();
    ctx.fillStyle = '#f29e2e';
    ctx.strokeStyle = prussian;
    ctx.lineWidth = 2.4;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = prussian;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff5be';
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  P.scenes.register('vangogh', {
    render(ctx, t, local, env) {
      const era = B.ERAS[11];
      const dx = env.scrollDx;
      const wheelAngle = env.pose.wheelAngle;

      // 1. Deep nocturnal cobalt canvas edge bleed
      ctx.fillStyle = '#0c1d4a';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // 2. FAR PARALLAX (0.4x): lush baked impasto swirling sky & Alps + 1:1 wheel-synced vortices!
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      ctx.drawImage(getImpastoBackdrop(), SKY_X0, SKY_Y0);
      // Giant nebula swirls cranked 1:1 by the pelican's bicycle wheel!
      drawVortex(ctx, 430, 320, 290, wheelAngle, 1201);
      drawVortex(ctx, 1020, 250, 175, wheelAngle, 1202);
      drawVortex(ctx, -340, 380, 195, wheelAngle, 1203);
      drawStarHalo(ctx, -60, 210, 22, wheelAngle, false);
      drawStarHalo(ctx, 1340, 175, 42, wheelAngle, true);
      drawStarHalo(ctx, 210, 150, 16, wheelAngle, false);
      drawStarHalo(ctx, 760, 170, 18, wheelAngle, false);
      ctx.restore();

      // 3. MIDGROUND (1.0x): Saint-Rémy steeple village with gable roofs, impasto walls & flame cypresses
      ctx.save();
      for (const vx of [-80, 190, 740, 1140]) {
        ctx.fillStyle = '#0c1936';
        ctx.fillRect(vx, 740, 74, 104);
        // Subtle textured stone wall dashes
        drawImpastoDash(ctx, vx + 22, 816, 22, 0.06, '#1a3264', 5);
        drawImpastoDash(ctx, vx + 52, 826, 24, -0.05, '#203c75', 5);
        // Pitched gable cottage roof + chimney
        ctx.fillStyle = '#182f61';
        ctx.beginPath();
        ctx.moveTo(vx - 8, 744); ctx.lineTo(vx + 37, 710); ctx.lineTo(vx + 82, 744); ctx.closePath();
        ctx.fill();
        drawImpastoDash(ctx, vx + 16, 728, 44, -0.62, '#3a62a8', 6.5);
        drawImpastoDash(ctx, vx + 58, 728, 44, 0.62, '#223e75', 6.5);
        ctx.fillStyle = '#0f2046'; ctx.fillRect(vx + 54, 704, 10, 22);
        // Warm amber glow around glowing cottage windows
        const wg = ctx.createRadialGradient(vx + 36, 774, 4, vx + 36, 774, 42);
        wg.addColorStop(0, 'rgba(255, 212, 82, 0.36)');
        wg.addColorStop(1, 'rgba(255, 212, 82, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(vx - 10, 736, 94, 78);
        ctx.fillStyle = '#f5cb42';
        ctx.fillRect(vx + 16, 766, 12, 16);
        ctx.fillRect(vx + 44, 766, 12, 16);
        ctx.fillStyle = '#13244a';
        ctx.fillRect(vx + 31, 808, 12, 34);
      }
      // Iconic needle spire piercing the swirling sky
      ctx.fillStyle = '#0d1a38';
      ctx.beginPath();
      ctx.moveTo(758, 740); ctx.lineTo(778, 515); ctx.lineTo(798, 740); ctx.closePath();
      ctx.fill();
      drawImpastoDash(ctx, 773, 668, 44, -1.5, '#3b5fa8', 5);
      drawImpastoDash(ctx, 782, 608, 42, -1.62, '#223e75', 4.5);
      drawImpastoDash(ctx, 776, 560, 32, -1.54, '#5a80c4', 4);

      drawCypress(ctx, -20, B.GROUND_Y + 20, 490, t);
      drawCypress(ctx, 1060, B.GROUND_Y + 20, 440, t + 1.4);
      ctx.restore();

      // 4. ROAD (1.0x): organically varied swirling blue-and-yellow impasto country lane strokes
      ctx.fillStyle = '#142a5c';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      const rCols = ['#4a76cc', '#f0c43b', '#264d9c', '#6893e6', '#d6a428', '#8ab0f0'];
      const rRng = K.seededRandom(1288);
      ctx.lineCap = 'round';
      for (let row = 0; row < 6; row++) {
        const ryBase = B.GROUND_Y + 14 + row * 24;
        for (let x = B.LEFT_X - 480; x <= B.RIGHT_X + 480; x += 36) {
          const j = Math.sin(x * 0.029 + row * 1.7);
          const ox = (rRng() - 0.5) * 14;
          const oy = (rRng() - 0.5) * 8;
          const col = rCols[Math.floor(rRng() * rCols.length)];
          const len = 20 + rRng() * 26;
          strokeDash(ctx, x + ox, ryBase + j * 5 + oy, len, j * 0.16 + (rRng() - 0.5) * 0.08, col, 7.5 + rRng() * 4.5);
        }
      }

      // 5. HERO PELICAN
      drawImpastoPelicanBike(ctx, env.pose);

      // 6. Title card
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(13, 27, 62, 0.88)',
        border: '#f5cb42',
        numColor: '#ffe066',
        titleColor: '#fff6d6',
        subColor: '#c9d7f5'
      });
      ctx.restore();
    }
  });
})(window);
