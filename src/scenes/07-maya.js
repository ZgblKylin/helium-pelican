(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 07: Maya Codex (c. 1200 CE)
  // Amate bark-paper accordion book with vertical fold creases & cinnabar red column dividers.
  // Palette: Maya blue (#1b8a9b), cinnabar red (#b83227), ochre yellow (#d8a43e), charcoal (#1e1812).
  // GAG: Right Codex column records live pedal revolutions using authentic Maya vigesimal DOT (1) & BAR (5) numerals!

  function drawMayaNumeral(ctx, cx, cy, n) {
    // Maya base-20 single digit (0..19) using authentic shell (0), dots (1), bars (5)
    const val = Math.max(0, n % 20);
    ctx.save();
    ctx.fillStyle = '#1e1812';
    ctx.strokeStyle = '#1e1812';
    if (val === 0) {
      // Stylized shell zero
      ctx.fillStyle = '#b83227';
      ctx.beginPath(); ctx.ellipse(cx, cy, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e1812'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 12, cy - 8); ctx.lineTo(cx - 6, cy + 10); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx, cy + 11); ctx.moveTo(cx + 12, cy - 8); ctx.lineTo(cx + 6, cy + 10); ctx.stroke();
      ctx.restore();
      return;
    }
    const bars = Math.floor(val / 5);
    const dots = val % 5;
    let yCur = cy + 32;
    for (let b = 0; b < bars; b++) {
      K.roundRect(ctx, cx - 38, yCur - 12, 76, 15, 6);
      ctx.fill();
      ctx.strokeStyle = '#b83227'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cx - 28, yCur - 4.5); ctx.lineTo(cx + 28, yCur - 4.5); ctx.stroke();
      yCur -= 22;
    }
    if (dots > 0) {
      const spacing = 20;
      const x0 = cx - ((dots - 1) * spacing) * 0.5;
      for (let d = 0; d < dots; d++) {
        ctx.fillStyle = '#1e1812';
        ctx.beginPath(); ctx.arc(x0 + d * spacing, yCur - 6, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawMayaGlyphBlock(ctx, x, y, s, seed) {
    const rng = K.seededRandom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = rng() > 0.5 ? '#1b8a9b' : '#b83227';
    K.roundRect(ctx, -s * 0.5, -s * 0.5, s, s, s * 0.28);
    ctx.fill();
    ctx.strokeStyle = '#1e1812'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#e5d5b1';
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e1812';
    ctx.beginPath(); ctx.arc(rng() > 0.5 ? 4 : -4, -s * 0.08, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.26, s * 0.2, s * 0.52, s * 0.12);
    ctx.restore();
  }

  function drawStepPyramid(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(130, 108, 72, 0.34)';
    for (let i = 0; i < 6; i++) {
      const w = 240 - i * 32;
      ctx.fillRect(-w / 2, -i * 28 - 28, w, 28);
    }
    ctx.fillRect(-34, -206, 68, 38);
    ctx.restore();
  }

  function drawMayaRig(ctx, p) {
    const ink = '#1c1510';
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Far leg & crank
    ctx.strokeStyle = ink; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#b83227', outline: ink, outlineW: 3.6, scale: p.scale, thighColor: '#1b8a9b',
    });

    // Geometric codex wheels
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = ink; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#1b8a9b'; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR - 1, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < p.spokes.length; i++) {
        const a = p.spokes[i];
        ctx.strokeStyle = i % 2 === 0 ? ink : '#d8a43e';
        ctx.lineWidth = i % 2 === 0 ? 3.2 : 2;
        ctx.beginPath();
        ctx.moveTo(hub.x + Math.cos(a) * 8, hub.y + Math.sin(a) * 8);
        ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 7), hub.y + Math.sin(a) * (p.wheelR - 7));
        ctx.stroke();
      }
      ctx.fillStyle = '#b83227';
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
    }

    R.drawBikeChain(ctx, p, ink, 3.4);
    R.drawBikeFrame(ctx, p, { frame: '#b83227', frameW: 9.5, metal: '#d8a43e', metalW: 5.5, bar: ink, barW: 7, saddle: '#1b8a9b' });

    // Ornate Mayan feathered crest behind head!
    for (let f = 0; f < 5; f++) {
      ctx.save();
      ctx.translate(p.crest1.x, p.crest1.y);
      ctx.rotate(-2.4 + f * 0.28);
      ctx.fillStyle = f % 2 === 0 ? '#1b8a9b' : '#b83227';
      ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, -34, 8, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8a43e';
      ctx.beginPath(); ctx.arc(0, -56, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Sacred totem pelican with even rounded brush contour
    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#1b8a9b'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = '#f2e8cd'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke();

    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = '#b83227'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.8; ctx.stroke();
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = '#d8a43e'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.8; ctx.stroke();

    // Stylized geometric glyph wing
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#1b8a9b'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = '#d8a43e';
    ctx.fillRect(p.wingBack.x - 10, p.torso.y - 4, 160, 14);
    ctx.fillStyle = '#b83227';
    ctx.beginPath(); ctx.arc(p.torso.x - 6, p.torso.y - 6, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = ink; ctx.lineWidth = 4.2; ctx.stroke();

    // Big sacred Maya eye with blue ring
    ctx.fillStyle = '#1b8a9b';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#f6efd8';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y, 4, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    ctx.strokeStyle = ink; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.moveTo(p.bb.x, p.bb.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#d8a43e', outline: ink, outlineW: 3.6, scale: p.scale, thighColor: '#f2e8cd',
    });

    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[6];
    const bark = K.makeGrainTile('maya-amate', 512, {
      base: '#e5d5b1',
      dark: 'rgba(98, 72, 34, 0.14)',
      light: 'rgba(255, 246, 222, 0.22)',
      specks: 2600,
      fibers: 380,
      fiberWidth: 1.1,
      seed: 'amate-codex',
    });

    ctx.save();
    K.fillTiled(ctx, bark, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): stepped temple silhouettes & subtle feathered serpent bands
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    drawStepPyramid(ctx, -180, B.GROUND_Y, 1.0);
    drawStepPyramid(ctx, 320, B.GROUND_Y, 1.35);
    drawStepPyramid(ctx, 1180, B.GROUND_Y, 1.1);
    ctx.restore();

    // 2. Accordion Codex vertical fold creases & cinnabar framing bands
    for (const fx of [-220, 260, 760, 1260]) {
      const fg = ctx.createLinearGradient(fx - 18, 0, fx + 18, 0);
      fg.addColorStop(0, 'rgba(65,44,18,0)');
      fg.addColorStop(0.5, 'rgba(65,44,18,0.18)');
      fg.addColorStop(1, 'rgba(65,44,18,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(fx - 18, 0, 36, 1000);
    }
    ctx.fillStyle = '#b83227';
    ctx.fillRect(-1000, 28, 3000, 16);
    ctx.fillRect(-1000, 956, 3000, 16);
    ctx.strokeStyle = '#1e1812'; ctx.lineWidth = 3;
    ctx.strokeRect(-1000, 44, 3000, 912);

    // Cinnabar vertical column dividers + Maya glyph stacks
    for (let r = 0; r < 5; r++) {
      drawMayaGlyphBlock(ctx, -120, 210 + r * 92, 68, 800 + r);
      drawMayaGlyphBlock(ctx, 145, 210 + r * 92, 68, 820 + r);
    }

    // 3. GAG: Right Codex column live-incrementing Maya DOT (1) / BAR (5) pedal revolution counter!
    const dx = env.scrollDx || 0;
    const revCount = Math.max(0, Math.floor(B.crankAngleAt(t) / (Math.PI * 2))) % 20;
    ctx.save();
    ctx.translate(-dx, 0); // Keep counter panel calmly readable on right side of screen!
    const cx = 1140, cy = 175, cw = 185, ch = 265;
    ctx.fillStyle = 'rgba(232, 214, 176, 0.94)';
    ctx.fillRect(cx - cw / 2, cy, cw, ch);
    ctx.strokeStyle = '#b83227'; ctx.lineWidth = 5;
    ctx.strokeRect(cx - cw / 2, cy, cw, ch);
    ctx.strokeStyle = '#1e1812'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - cw / 2 + 8, cy + 8, cw - 16, ch - 16);
    ctx.fillStyle = '#b83227';
    ctx.font = '700 20px "Noto Serif SC", "STSong", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('踏板历法计数', cx, cy + 36);
    ctx.fillStyle = '#1b8a9b';
    ctx.font = '700 14px "Georgia", serif';
    ctx.fillText('MAYA REV COUNT', cx, cy + 58);
    drawMayaNumeral(ctx, cx, cy + 162, revCount);
    ctx.fillStyle = '#1e1812';
    ctx.font = '700 18px "Georgia", monospace';
    ctx.fillText(`= ${revCount} 圈`, cx, cy + 236);
    ctx.restore();

    // 4. Red/Black geometric Maya baseline
    ctx.fillStyle = '#1e1812';
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 14);
    for (let x = -1000; x < 2000; x += 64) {
      ctx.fillStyle = (Math.floor((x + 1000) / 64) % 2 === 0) ? '#b83227' : '#1b8a9b';
      ctx.fillRect(x, B.GROUND_Y + 14, 64, 24);
      ctx.fillStyle = '#d8a43e';
      ctx.beginPath(); ctx.arc(x + 32, B.GROUND_Y + 26, 6, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Sacred Maya Codex Pelican!
    drawMayaRig(ctx, pose);

    K.drawTitleCard(ctx, env, era, {
      y: 66,
      bg: 'rgba(30, 24, 18, 0.88)',
      border: '#d8a43e',
      accent: '#1b8a9b',
      text: '#f5e8c8',
      sub: '#d8a43e',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['07-maya'] = { id: '07-maya', render };
})(window);
