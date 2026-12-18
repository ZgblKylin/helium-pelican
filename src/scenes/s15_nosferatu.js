(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawNosferatuShadow(ctx, p, color, glowBlur, lineOnly) {
    ctx.save();
    const pivotX = (p.rearAxle.x + p.frontAxle.x) * 0.5;
    const pivotY = B.GROUND_Y + (p.groundLiftY || 0);
    ctx.translate(pivotX, pivotY);
    // Subtle eerie gothic elongation while keeping tire contact locked cleanly onto ground/steps!
    ctx.transform(1.0, 0, -0.09, 1.12, 0, 0);
    ctx.translate(-pivotX, -pivotY);

    if (glowBlur) {
      ctx.shadowColor = color;
      ctx.shadowBlur = glowBlur;
    }

    if (lineOnly) {
      R.drawPelicanBikeSilhouette(ctx, p, null, color, 4.0);
    } else {
      R.drawPelicanBikeSilhouette(ctx, p, color, color, 1.8);
    }
    ctx.restore();
  }

  P.drawNosferatuShadow = drawNosferatuShadow;

  function drawGothicArch(ctx, x, baseY, w, h, fill) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, baseY);
    ctx.lineTo(x - w / 2, baseY - h * 0.56);
    ctx.quadraticCurveTo(x - w * 0.45, baseY - h * 0.9, x, baseY - h);
    ctx.quadraticCurveTo(x + w * 0.45, baseY - h * 0.9, x + w / 2, baseY - h * 0.56);
    ctx.lineTo(x + w / 2, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Exact stair surface slope in world coordinates:
  // x <= 140: flat lower stone floor at GROUND_Y (842)
  // 140 < x < 860: ascending stone stairs rising from 842 UP to 612 (-230 px!)
  // x >= 860: flat upper gothic doorway landing at 612!
  const STAIR_X0 = 140;
  const STAIR_X1 = 860;
  const STAIR_RISE = 230;
  function rawStairY(wx) {
    if (wx <= STAIR_X0) return B.GROUND_Y;
    if (wx >= STAIR_X1) return B.GROUND_Y - STAIR_RISE;
    const u = (wx - STAIR_X0) / (STAIR_X1 - STAIR_X0);
    return B.GROUND_Y - u * STAIR_RISE;
  }

  P.scenes.register('nosferatu', {
    render(ctx, t, local, env) {
      const era = B.ERAS[14];
      const dx = env.scrollDx;

      // Silent-film silver-halide base
      ctx.fillStyle = '#d8d8cf';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // KEY MATHEMATICAL TRICK:
      // The camera vertically tracks the centered rider's stair height rawStairY(500 - dx)!
      // Therefore:
      //   - Before stairs: lower floor sits at y = 842, shadow wheels ride flat at 842!
      //   - On stairs: stone steps scroll smoothly DOWNWARD beneath the centered shadow while BOTH wheels kiss the exact step slope!
      //   - After stairs (exit): upper landing arrives AT y = 842! The shadow NEVER drops back down AND aligns pixel-for-pixel at y = 842 with Era 16 Oscilloscope!
      const riderWorldX = B.CENTER_X - dx;
      const stairCamLift = B.GROUND_Y - rawStairY(riderWorldX); // 0 -> +230 px smoothly!

      // Gentle progressive background enlargement starting when climbing to simulate receding into the deep castle archway
      const climbT = B.smoothstep(1.1, 4.9, local);
      const wallZoom = B.lerp(1.0, 1.24, climbT);

      ctx.save();
      ctx.translate(riderWorldX, B.GROUND_Y);
      ctx.scale(wallZoom, wallZoom);
      ctx.translate(-riderWorldX, -B.GROUND_Y);

      // Translate entire castle stairwell & doorway DOWN by stairCamLift so current tread sits at GROUND_Y (842)!
      ctx.save();
      ctx.translate(0, stairCamLift);

      // Stark chiaroscuro spotlight wall
      const spot = ctx.createRadialGradient(540 - dx * 0.12, 480 - stairCamLift * 0.35, 110, 500 - dx * 0.12, 460 - stairCamLift * 0.2, 980);
      spot.addColorStop(0, '#eae9dd');
      spot.addColorStop(0.55, '#b8b7aa');
      spot.addColorStop(1, '#262929');
      ctx.fillStyle = spot;
      ctx.fillRect(-1400, -700, 4000, 2200);

      // Stone ashlar masonry grid (shifted horizontally so vertical seams avoid centering through the rider)
      ctx.strokeStyle = 'rgba(30, 32, 32, 0.16)';
      ctx.lineWidth = 2;
      for (let row = -10; row < 20; row++) {
        const y = row * 74;
        ctx.beginPath(); ctx.moveTo(-1400, y); ctx.lineTo(2600, y); ctx.stroke();
        const off = 32 + (row % 2) * 70;
        for (let x = -1400 + off; x < 2600; x += 140) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 74); ctx.stroke();
        }
      }

      // Gothic lancet windows rising naturally as rider ascends!
      for (const [wx, wy] of [[-100, 580], [340, 490], [790, 360]]) {
        drawGothicArch(ctx, wx, wy, 128, 370, 'rgba(38, 42, 42, 0.34)');
        drawGothicArch(ctx, wx, wy - 20, 88, 310, 'rgba(245, 244, 232, 0.62)');
        ctx.strokeStyle = '#191b1b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(wx, wy - 325); ctx.lineTo(wx, wy - 20);
        ctx.moveTo(wx - 44, wy - 175); ctx.lineTo(wx + 44, wy - 175);
        ctx.stroke();
      }

      // Towering exit gothic doorway sitting flush on the UPPER LANDING (y = GROUND_Y - STAIR_RISE = 612!)
      drawGothicArch(ctx, 1140, B.GROUND_Y - STAIR_RISE, 320, 560, '#101212');
      drawGothicArch(ctx, 1140, B.GROUND_Y - STAIR_RISE - 4, 232, 470, 'rgba(240, 238, 224, 0.24)');

      // Delicate vertical balustrade rail BEHIND the steps (never cuts over wheels!)
      ctx.strokeStyle = 'rgba(20, 22, 22, 0.34)';
      ctx.lineWidth = 4;
      for (let bx = STAIR_X0 + 25; bx <= STAIR_X1; bx += 60) {
        const by = rawStairY(bx);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 95); ctx.stroke();
      }
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(STAIR_X0, B.GROUND_Y - 95);
      ctx.lineTo(STAIR_X1, B.GROUND_Y - STAIR_RISE - 95);
      ctx.stroke();

      // Solid black ascending stone staircase slab & crisp individual treads!
      // Each step's outer nosing kisses rawStairY so tires roll cleanly over nosings without sinking into risers!
      const stepCount = 12;
      ctx.fillStyle = '#141616';
      ctx.beginPath();
      ctx.moveTo(-1400, B.GROUND_Y);
      ctx.lineTo(STAIR_X0, B.GROUND_Y);
      for (let i = 0; i < stepCount; i++) {
        const sx0 = B.lerp(STAIR_X0, STAIR_X1, i / stepCount);
        const sx1 = B.lerp(STAIR_X0, STAIR_X1, (i + 1) / stepCount);
        const syStep = B.lerp(B.GROUND_Y, B.GROUND_Y - STAIR_RISE, i / stepCount);
        ctx.lineTo(sx0, syStep);
        ctx.lineTo(sx1, syStep);
      }
      ctx.lineTo(STAIR_X1, B.GROUND_Y - STAIR_RISE);
      ctx.lineTo(2600, B.GROUND_Y - STAIR_RISE);
      ctx.lineTo(2600, 1800);
      ctx.lineTo(-1400, 1800);
      ctx.closePath();
      ctx.fill();

      // Subtle pale stone tread highlights so every ascending step reads sharply!
      ctx.strokeStyle = 'rgba(220, 218, 204, 0.28)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < stepCount; i++) {
        const sx0 = B.lerp(STAIR_X0, STAIR_X1, i / stepCount);
        const sx1 = B.lerp(STAIR_X0, STAIR_X1, (i + 1) / stepCount);
        const syStep = B.lerp(B.GROUND_Y, B.GROUND_Y - STAIR_RISE, i / stepCount);
        ctx.beginPath(); ctx.moveTo(sx0, syStep + 1.5); ctx.lineTo(sx1, syStep + 1.5); ctx.stroke();
      }

      ctx.restore(); // end stairCamLift
      ctx.restore(); // end wallZoom

      // Dual-wheel sampled shadow pose strictly resting on the exact zoomed visible stair slope!
      // Maps worldX back through the wallZoom transform around (riderWorldX, GROUND_Y)!
      const nPose = R.computePose(t, { shiftX: -dx });
      const visibleStairY = (wx) => {
        const unscaledWx = riderWorldX + (wx - riderWorldX) / wallZoom;
        const yInWall = rawStairY(unscaledWx) + stairCamLift;
        return B.GROUND_Y + (yInWall - B.GROUND_Y) * wallZoom;
      };
      R.applyGroundHeightSample(nPose, visibleStairY, B.GROUND_Y);

      drawNosferatuShadow(ctx, nPose, '#0d0f0f', 4, false);

      // Authentic silent-film scratches, dust flecks & flickering vignette (screen space)
      ctx.save();
      ctx.translate(-dx, 0);
      const frameIdx = Math.floor(t * 16);
      const rng = K.seededRandom(1500 + frameIdx);
      ctx.strokeStyle = 'rgba(245, 245, 232, 0.24)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        if (rng() > 0.35) {
          const sx = B.LEFT_X + rng() * B.PANEL_WIDTH;
          ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + (rng() - 0.5) * 6, B.LOGICAL_H); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(18, 18, 16, 0.3)';
      for (let i = 0; i < 24; i++) {
        ctx.fillRect(B.LEFT_X + rng() * B.PANEL_WIDTH, rng() * B.LOGICAL_H, 1.5 + rng() * 3, 1.5 + rng() * 2);
      }

      K.drawTitleCard(ctx, era, {
        bg: 'rgba(14, 15, 15, 0.92)',
        border: '#dfded2',
        borderWidth: 3,
        numColor: '#ecebe0',
        titleColor: '#f5f4ea',
        subColor: '#bfbfb4'
      });

      K.drawVignette(ctx, 0.58, 0.35);
      ctx.restore();
    }
  });
})(window);
