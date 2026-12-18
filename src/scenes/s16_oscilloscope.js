(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  const PHOSPHOR = '#39ff14';
  const DIM_GREEN = '#125c0b';

  function drawPhosphorPelican(ctx, p, jitterSeed, lissajousAmt, t) {
    // Glowing green CRT electron-beam trace — morphs smoothly into a spinning Lissajous curve when the knob is twisted!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = p.torsoCenter.x + 12;
    const cy = p.torsoCenter.y + 72;
    const rng = K.seededRandom(jitterSeed);

    const drawGlowStroke = (drawFn, width) => {
      // Soft outer phosphor bloom + crisp inner core
      ctx.save();
      ctx.strokeStyle = 'rgba(57, 255, 20, 0.28)';
      ctx.lineWidth = width * 2.8;
      ctx.shadowColor = PHOSPHOR;
      ctx.shadowBlur = 18;
      drawFn(); ctx.stroke();
      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#9bff87';
      ctx.lineWidth = width;
      drawFn(); ctx.stroke();
      ctx.restore();
    };

    if (lissajousAmt < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - lissajousAmt * 0.92;
      const jit = (rng() - 0.5) * 1.4;
      ctx.translate(jit, (rng() - 0.5) * 1.4);

      drawGlowStroke(() => {
        ctx.beginPath();
        for (const axle of [p.rearAxle, p.frontAxle]) {
          ctx.moveTo(axle.x + p.wheelR - 5, axle.y);
          ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2);
        }
        for (const axle of [p.rearAxle, p.frontAxle]) {
          for (let i = 0; i < 12; i++) {
            const a = p.wheelAngle + (i / 12) * Math.PI * 2;
            ctx.moveTo(axle.x, axle.y);
            ctx.lineTo(axle.x + Math.cos(a) * (p.wheelR - 6), axle.y + Math.sin(a) * (p.wheelR - 6));
          }
        }
      }, 2.4);

      drawGlowStroke(() => R.traceBikeFrame(ctx, p), 3.0);
      drawGlowStroke(() => {
        ctx.beginPath();
        ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
        ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
      }, 2.8);

      drawGlowStroke(() => R.traceTailPath(ctx, p), 2.4);
      drawGlowStroke(() => R.tracePelicanBodyPath(ctx, p), 2.8);
      drawGlowStroke(() => R.tracePelicanNeckHeadPath(ctx, p), 2.8);
      drawGlowStroke(() => R.tracePouchPath(ctx, p), 2.6);
      drawGlowStroke(() => R.traceUpperBeakPath(ctx, p), 2.6);
      drawGlowStroke(() => R.traceWingPath(ctx, p), 2.4);
      drawGlowStroke(() => {
        ctx.beginPath();
        ctx.arc(p.eye.x, p.eye.y, 4.5, 0, Math.PI * 2);
      }, 2.2);
      ctx.restore();
    }

    // Spinning Lissajous knot figure on Bar 2 knob-twist gag!
    if (lissajousAmt > 0.04) {
      ctx.save();
      ctx.globalAlpha = lissajousAmt;
      const rx = 215 * (0.4 + lissajousAmt * 0.6);
      const ry = 185 * (0.4 + lissajousAmt * 0.6);
      const delta = t * 5.2;
      drawGlowStroke(() => {
        ctx.beginPath();
        const steps = 180;
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * Math.PI * 2;
          const x = cx + Math.sin(3 * u + delta) * rx;
          const y = cy + Math.sin(4 * u + delta * 0.7) * ry;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }, 3.4);

      ctx.fillStyle = PHOSPHOR;
      ctx.font = 'bold 20px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FREQ X:Y = 3:4  //  LISSAJOUS MODE', cx, cy + 235);
      ctx.restore();
    }

    ctx.restore();
  }

  P.scenes.register('oscilloscope', {
    render(ctx, t, local, env) {
      const era = B.ERAS[15];
      const dx = env.scrollDx;

      // PINNED CRT MODE! Cancel stage translate(dx, 0) & restore centered screen pose!
      // Enter/exit transitions happen strictly via the sliding vertical Canvas clip() divider!
      ctx.save();
      ctx.translate(-dx, 0);
      const screenPose = R.computePose(t, { shiftX: 0 });

      // 1. Dark retro laboratory metal oscilloscope chassis
      const chassisG = ctx.createLinearGradient(0, 0, 0, B.LOGICAL_H);
      chassisG.addColorStop(0, '#1e2422');
      chassisG.addColorStop(0.5, '#151a18');
      chassisG.addColorStop(1, '#0d1110');
      ctx.fillStyle = chassisG;
      ctx.fillRect(B.LEFT_X - 40, -40, B.PANEL_WIDTH + 80, B.LOGICAL_H + 80);

      // Brushed metal side panels & screw heads
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      ctx.strokeRect(B.LEFT_X + 34, 34, B.PANEL_WIDTH - 68, B.LOGICAL_H - 68);

      // Subtle glowing CRT bezel centered around screenPose!
      const crtX = 500;
      const crtY = 515;
      const crtR = 428;

      // Outer molded dark rubber CRT bezel
      ctx.fillStyle = '#090d0a';
      ctx.beginPath(); ctx.arc(crtX, crtY, crtR + 28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334038';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Clip interior of circular phosphor CRT glass screen
      ctx.save();
      ctx.beginPath();
      ctx.arc(crtX, crtY, crtR, 0, Math.PI * 2);
      ctx.clip();

      // Deep dark phosphor green CRT background
      const scrG = ctx.createRadialGradient(crtX, crtY, 60, crtX, crtY, crtR);
      scrG.addColorStop(0, '#07220b');
      scrG.addColorStop(0.75, '#031205');
      scrG.addColorStop(1, '#010702');
      ctx.fillStyle = scrG;
      ctx.fillRect(crtX - crtR, crtY - crtR, crtR * 2, crtR * 2);

      // Precision graticule calibration grid
      ctx.strokeStyle = DIM_GREEN;
      ctx.lineWidth = 1.4;
      for (let gx = crtX - 420; gx <= crtX + 420; gx += 60) {
        ctx.beginPath(); ctx.moveTo(gx, crtY - crtR); ctx.lineTo(gx, crtY + crtR); ctx.stroke();
      }
      for (let gy = crtY - 420; gy <= crtY + 420; gy += 60) {
        ctx.beginPath(); ctx.moveTo(crtX - crtR, gy); ctx.lineTo(crtX + crtR, gy); ctx.stroke();
      }
      // Crosshair tick marks
      ctx.strokeStyle = 'rgba(57, 255, 20, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(crtX - crtR, crtY); ctx.lineTo(crtX + crtR, crtY);
      ctx.moveTo(crtX, crtY - crtR); ctx.lineTo(crtX, crtY + crtR);
      ctx.stroke();

      // Ambient reference sine wave gliding across top of screen
      ctx.strokeStyle = 'rgba(57, 255, 20, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = crtX - crtR; x <= crtX + crtR; x += 12) {
        const y = crtY - 260 + Math.sin(x * 0.025 - t * 6.5) * 32;
        if (x === crtX - crtR) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Vibrating glowing scan baseline road line!
      ctx.strokeStyle = PHOSPHOR;
      ctx.lineWidth = 3;
      ctx.shadowColor = PHOSPHOR;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let x = crtX - crtR; x <= crtX + crtR; x += 10) {
        const ripple = Math.sin(x * 0.06 + t * 28) * 1.6;
        if (x === crtX - crtR) ctx.moveTo(x, B.GROUND_Y + ripple); else ctx.lineTo(x, B.GROUND_Y + ripple);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Bar 2 knob-twist Lissajous gag!
      const twistIn = B.easeInOutCubic(B.clamp((local - 1.95) / 0.25, 0, 1));
      const twistOut = 1 - B.easeOutCubic(B.clamp((local - 3.92) / 0.22, 0, 1));
      const lissajousAmt = local < 3.92 ? twistIn : twistOut;

      // Phosphor persistence afterglow trails!
      for (let g = 3; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.08 * (4 - g);
        const ghostPose = R.computePose(t - g * 0.032, { shiftX: 0 });
        drawPhosphorPelican(ctx, ghostPose, 1600 + g, lissajousAmt * 0.85, t - g * 0.032);
        ctx.restore();
      }
      drawPhosphorPelican(ctx, screenPose, 1600 + Math.floor(t * 24), lissajousAmt, t);

      // Subtle curved glass reflection arc
      const glassG = ctx.createLinearGradient(crtX - 300, crtY - 350, crtX + 180, crtY + 120);
      glassG.addColorStop(0, 'rgba(200, 255, 200, 0.08)');
      glassG.addColorStop(0.4, 'rgba(200, 255, 200, 0)');
      glassG.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
      ctx.fillStyle = glassG;
      ctx.fillRect(crtX - crtR, crtY - crtR, crtR * 2, crtR * 2);

      ctx.restore(); // end CRT circular clip

      // Right-hand oscilloscope hardware knobs & engraved panel markings
      const panelX = 1135;
      ctx.fillStyle = '#19201d';
      ctx.strokeStyle = '#33423a';
      ctx.lineWidth = 3;
      K.roundRect(ctx, panelX - 135, 92, 270, 816, 16);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#9be890';
      ctx.font = 'bold 20px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PELICAN-SCOPE 54', panelX, 146);
      ctx.font = '14px "Consolas", monospace';
      ctx.fillStyle = '#6da865';
      ctx.fillText('SYNC  ·  120 BPM  ·  CH-1', panelX, 174);

      const knobs = [
        { y: 290, label: 'VOLTS / DIV', angle: -0.6 },
        { y: 470, label: 'TIME / BASE', angle: 0.45 },
        { y: 650, label: 'PHASE / X-Y', angle: -0.4 + lissajousAmt * 2.25 }
      ];
      for (const k of knobs) {
        // Dial scale ticks
        ctx.strokeStyle = '#6da865';
        ctx.lineWidth = 2;
        for (let i = -5; i <= 5; i++) {
          const a = -Math.PI * 0.5 + i * 0.42;
          ctx.beginPath();
          ctx.moveTo(panelX + Math.cos(a) * 58, k.y + Math.sin(a) * 58);
          ctx.lineTo(panelX + Math.cos(a) * 68, k.y + Math.sin(a) * 68);
          ctx.stroke();
        }
        // Bakelite knob body
        ctx.fillStyle = '#101412';
        ctx.strokeStyle = '#4e6357';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(panelX, k.y, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // White pointer bar
        ctx.strokeStyle = PHOSPHOR;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(panelX, k.y);
        ctx.lineTo(panelX + Math.cos(k.angle - Math.PI * 0.5) * 38, k.y + Math.sin(k.angle - Math.PI * 0.5) * 38);
        ctx.stroke();
        ctx.fillStyle = '#9be890';
        ctx.font = 'bold 16px "Consolas", monospace';
        ctx.fillText(k.label, panelX, k.y + 92);
      }

      // Silhouette hand reaching in to accidentally twist the PHASE knob on Bar 2!
      if (lissajousAmt > 0.05) {
        ctx.save();
        const reach = Math.sin(Math.min(1, lissajousAmt) * Math.PI * 0.5);
        ctx.translate(B.lerp(240, 0, reach), 0);
        ctx.fillStyle = '#0f1612';
        ctx.strokeStyle = '#6bff4f';
        ctx.lineWidth = 3.2;
        ctx.shadowColor = PHOSPHOR;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(panelX + 260, 622);
        ctx.quadraticCurveTo(panelX + 120, 610, panelX + 26, 634);
        ctx.arc(panelX + 12, 650, 28, -Math.PI * 0.5, Math.PI * 0.72);
        ctx.quadraticCurveTo(panelX + 120, 692, panelX + 260, 708);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Power indicator LED left side
      ctx.fillStyle = PHOSPHOR;
      ctx.shadowColor = PHOSPHOR;
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(-265, 860, 10, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#9be890';
      ctx.font = 'bold 16px "Consolas", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('PWR ON', -242, 866);

      // Title card
      K.drawTitleCard(ctx, era, {
        bg: 'rgba(4, 18, 7, 0.9)',
        border: PHOSPHOR,
        numColor: PHOSPHOR,
        titleColor: '#cbffc0',
        subColor: '#77c76b',
        fontEn: '"Consolas", monospace'
      });

      ctx.restore();
    }
  });
})(window);
