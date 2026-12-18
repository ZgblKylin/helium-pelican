(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const I = P.INK;
  const R = P.RIG;

  // Era 04: Tang Dynasty Baimiao Fine-Line Ink (c. 750 CE, "吴带当风")
  // Shared P.INK.getXuanPaper('tang', 'silk') with silk warp/weft grain!
  // Monochrome ink baimiao combining orchid-leaf (兰叶描) & iron-wire/gossamer (高古游丝描) line modulation.
  // Gag: ordinary bicycle rides with divine flying ribbons & billowing celestial energy!

  function drawTangPalace(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(42, 34, 24, 0.42)';
    ctx.lineWidth = 2;
    // Lower pavilion
    ctx.beginPath();
    ctx.moveTo(-140, 0); ctx.lineTo(-140, -110); ctx.lineTo(140, -110); ctx.lineTo(140, 0);
    ctx.stroke();
    // Upturned sweeping eaves (飞檐)
    ctx.beginPath();
    ctx.moveTo(-195, -104);
    ctx.quadraticCurveTo(-130, -124, -105, -158);
    ctx.lineTo(105, -158);
    ctx.quadraticCurveTo(130, -124, 195, -104);
    ctx.quadraticCurveTo(140, -108, -195, -104);
    ctx.stroke();
    // Second tier
    ctx.strokeRect(-90, -212, 180, 54);
    ctx.beginPath();
    ctx.moveTo(-135, -206);
    ctx.quadraticCurveTo(-80, -228, -50, -258);
    ctx.lineTo(50, -258);
    ctx.quadraticCurveTo(80, -228, 135, -206);
    ctx.closePath();
    ctx.stroke();
    // Columns
    for (let cx = -110; cx <= 110; cx += 55) {
      ctx.beginPath(); ctx.moveTo(cx, -110); ctx.lineTo(cx, 0); ctx.stroke();
    }
    ctx.restore();
  }

  function drawWillow(ctx, x, y, s, t, seed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Trunk in modulated orchid-leaf ink
    I.brushStroke(ctx, [
      [0, 0], [18, -120], [5, -240], [-36, -340], [-88, -400]
    ], { color: '#2a2219', width: 18, dry: 0.3, seed });
    I.brushStroke(ctx, [
      [10, -200], [58, -290], [116, -335]
    ], { color: '#2a2219', width: 10, dry: 0.25, seed: seed + 1 });

    // Swaying fine-line willow tendrils in the breeze
    ctx.strokeStyle = 'rgba(42, 36, 26, 0.55)';
    ctx.lineWidth = 1.6;
    const rng = K.seededRandom(seed + 10);
    for (let i = 0; i < 16; i++) {
      const bx = -96 + i * 16;
      const by = -310 - rng() * 90;
      const len = 140 + rng() * 140;
      const sway = Math.sin(t * 2.8 + i * 0.6) * 26 - 24; // wind blows left from bike speed!
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.5, by + len * 0.5, bx + sway, by + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCelestialRibbon(ctx, sx, sy, t, phase, amp, len, color) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const rx = sx - u * len;
      const ry = sy + Math.sin(u * 6.5 - t * 6.2 + phase) * amp * (0.3 + u * 0.9) - u * 18;
      pts.push([rx, ry]);
    }
    I.brushStroke(ctx, pts, { color: color || '#1e1913', width: 3.4, dry: 0.12, seed: 300 + Math.round(phase * 10) });
    const pts2 = pts.map(([x, y], i) => [x, y + 11 + Math.sin(i * 0.6) * 4]);
    I.brushStroke(ctx, pts2, { color: color || '#1e1913', width: 2.2, dry: 0.1, seed: 320 + Math.round(phase * 10) });
    // Faint silk tint wash between edges
    ctx.save();
    ctx.fillStyle = 'rgba(182, 130, 88, 0.08)';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    for (let i = pts2.length - 1; i >= 0; i--) ctx.lineTo(pts2[i][0], pts2[i][1]);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawTangBaimiaoRig(ctx, p, t) {
    const ink = '#1a1510';
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Flowing Tang celestial ribbons tied to handlebar & neck ("吴带当风"!)
    drawCelestialRibbon(ctx, p.barGrip.x - 4, p.barGrip.y + 8, t, 0.0, 26, 360, 'rgba(38,28,18,0.82)');
    drawCelestialRibbon(ctx, p.neckMid1.x - 10, p.neckMid1.y + 12, t, 1.9, 34, 420, 'rgba(32,22,14,0.92)');
    drawCelestialRibbon(ctx, p.saddle.x - 8, p.saddle.y + 8, t, 3.6, 20, 290, 'rgba(54,38,24,0.68)');

    // Far leg & crank
    ctx.strokeStyle = 'rgba(28,22,16,0.65)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#e0d3b6', outline: ink, outlineW: 2.2, scale: p.scale, thighColor: '#e7dbc0',
    });

    // Wheels in crisp ink gossamer line with faint trailing ink clouds
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = ink; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR - 6, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.strokeStyle = 'rgba(30,24,18,0.6)'; ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 6, hub.y + Math.sin(a) * 6);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 6), hub.y + Math.sin(a) * (p.wheelR - 6));
        ctx.stroke();
      }
      // Swirling auspicious cloud ink curl kicked up behind rear wheel!
      if (hub === p.rearHub) {
        ctx.strokeStyle = 'rgba(42,34,24,0.42)'; ctx.lineWidth = 2.2;
        for (let k = 0; k < 2; k++) {
          const cx = hub.x - 86 - k * 54;
          const cy = B.GROUND_Y - 14 - k * 14 + Math.sin(t * 7 + k) * 6;
          ctx.beginPath();
          ctx.arc(cx, cy, 18 - k * 3, 0.2, Math.PI * 1.65);
          ctx.stroke();
        }
      }
    }

    R.drawBikeChain(ctx, p, ink, 1.8);
    R.drawBikeFrame(ctx, p, { frame: '#2a2219', frameW: 5.8, metal: '#5a4d3c', metalW: 3.6, bar: ink, barW: 4.5, saddle: ink });

    // Fluffy wind-swept baimiao pelican (pure silk fill + modulated orchid-leaf ink lines!)
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#efe6cf'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f3ead4'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2; ctx.stroke();

    // Pouch & Beak (ultra subtle warm wash only — true baimiao!)
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = 'rgba(182, 134, 88, 0.16)'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = 'rgba(202, 162, 102, 0.18)'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();

    // Flowing layered orchid-leaf wing feathers
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#f1e7cf'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    for (let k = 0; k < 6; k++) {
      I.brushStroke(ctx, [
        [p.torso.x + 26 - k * 14, p.torso.y - 24],
        [p.torso.x - k * 18, p.torso.y + 8],
        [p.wingBack.x + k * 8, p.torso.y + 28 + Math.sin(t * 6 + k) * 3],
      ], { color: ink, width: 2.6, dry: 0.15, seed: 400 + k });
    }
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.stroke();

    // Serene Tang phoenix-like ink eye
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p.eye.x - 10, p.eye.y + 1);
    ctx.quadraticCurveTo(p.eye.x, p.eye.y - 7, p.eye.x + 11, p.eye.y - 1);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x + 1, p.eye.y, 3.3, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    ctx.strokeStyle = ink; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#e5d8bc', outline: ink, outlineW: 2.2, scale: p.scale, thighColor: '#f3ead4',
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[3];
    const silk = I.getXuanPaper('tang', 'silk');

    ctx.save();
    K.fillTiled(ctx, silk, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): faint ink Tang palace eaves & drifting silk clouds
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawTangPalace(ctx, 210, 620, 1.05);
    drawTangPalace(ctx, 1180, 630, 0.85);
    ctx.strokeStyle = 'rgba(54, 42, 28, 0.25)'; ctx.lineWidth = 2;
    for (const cx of [-180, 480, 880, 1460]) {
      const cy = 220 + Math.sin(cx * 0.01) * 35;
      ctx.beginPath();
      ctx.moveTo(cx - 120, cy);
      ctx.bezierCurveTo(cx - 40, cy - 30, cx + 10, cy + 20, cx + 110, cy - 12);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Midground (1.0x): swaying weeping willows & vertical classical poem gag
    drawWillow(ctx, -180, B.GROUND_Y, 1.15, t, 101);
    drawWillow(ctx, 1060, B.GROUND_Y, 1.18, t, 202);
    I.drawVerticalText(ctx, 845, 220, '吴带当风骑车去', {
      size: 28, color: 'rgba(32, 24, 16, 0.78)', font: '"STKaiTi", "SimKai", serif',
    });
    I.drawVerticalText(ctx, 800, 250, '满壁飞絮追双轮', {
      size: 28, color: 'rgba(32, 24, 16, 0.72)', font: '"STKaiTi", "SimKai", serif',
    });
    I.drawSeal(ctx, 800, 488, 34, '吴风', { color: '#a6382b', paper: '#e6d8b8' });

    // 3. Undulating gossamer-ink slope stones road
    const rpts = [];
    for (let x = -1000; x <= 2000; x += 65) {
      rpts.push([x, B.GROUND_Y + Math.sin(x * 0.014) * 3.5]);
    }
    I.brushStroke(ctx, rpts, { color: '#241d15', width: 4.5, dry: 0.25, seed: 55 });
    I.brushStroke(ctx, rpts.map(([x, y]) => [x, y + 18 + Math.sin(x * 0.028) * 5]), {
      color: 'rgba(65,52,36,0.35)', width: 2.2, dry: 0.4, seed: 56,
    });
    // Sparse ink rocks along road verge
    for (const rx of [-360, 140, 620, 1180, 1520]) {
      ctx.strokeStyle = 'rgba(42,34,24,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx - 32, B.GROUND_Y + 6); ctx.quadraticCurveTo(rx, B.GROUND_Y - 14, rx + 36, B.GROUND_Y + 6); ctx.stroke();
    }

    // 4. Tang Baimiao Pelican + billowing ribbons!
    drawTangBaimiaoRig(ctx, pose, t);

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(232, 218, 186, 0.88)',
      border: '#5a4932',
      accent: '#a6382b',
      text: '#1c1814',
      sub: '#544636',
      stamp: '唐',
      stampBg: '#a6382b',
      zhFont: '"STKaiTi", "SimKai", "Noto Serif SC", serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['04-tang'] = { id: '04-tang', render };
})(window);
