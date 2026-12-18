(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 21: Modern Minimalist SVG Vector & Code Wireframe (2020s, LLM Era Benchmark!)
  // The finest, most refined answer in the entire film!
  // Dark minimalist IDE/editor canvas with coordinate grid & scrolling syntax-highlighted SVG source.
  // CRITICAL: Scanning reveal window tracks the centered `pose`, while outer world coordinate axes
  //           and horizontal cyan baseline scroll with the panel!
  // Shows glowing cyan Bézier control points, tangent handles & wireframe transitioning smoothly
  // into a razor-clean, silky-smooth modern minimalist vector artwork!

  const SVG_CODE = [
    '<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">',
    '  <!-- Benchmark: Pelican Riding a Bicycle -->',
    '  <g id="bicycle-wheels" stroke="#22e6f3" stroke-width="6">',
    '    <circle cx="378" cy="774" r="68" fill="none" />',
    '    <circle cx="626" cy="774" r="68" fill="none" />',
    '  </g>',
    '  <g id="diamond-frame" stroke="#f43f5e" stroke-width="8">',
    '    <path d="M378 774 L486 784 L442 646 Z" />',
    '    <path d="M442 646 L580 626 L594 676 L486 784" />',
    '    <line x1="594" y1="676" x2="626" y2="774" />',
    '  </g>',
    '  <g id="pelican-rig" stroke-linecap="round">',
    '    <path id="body" d="M412 610 C420 530 488 498 524 446"',
    '          fill="#f8fafc" stroke="#0f172a" />',
    '    <path id="beak" d="M572 418 Q634 426 696 462"',
    '          fill="#fbbf24" />',
    '    <path id="pouch" d="M564 448 Q626 516 692 476"',
    '          fill="#f97316" />',
    '    <polyline id="ik-leg-near" points="442,636 410,718 486,784"',
    '          stroke="#ea580c" stroke-width="8" />',
    '  </g>',
    '  <text x="500" y="910" fill="#22e6f3">',
    '    <!-- Pass: 100% IK aligned & zero slip -->',
    '  </text>',
    '</svg>',
  ];

  function drawWireframeHandle(ctx, ax, ay, hx, hy) {
    ctx.strokeStyle = 'rgba(34, 230, 243, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = '#22e6f3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(ax - 4, ay - 4, 8, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22e6f3';
    ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill();
  }

  function drawCyanWireframe(ctx, p) {
    const cyan = '#22e6f3';
    ctx.save();
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 2;
    ctx.shadowColor = cyan; ctx.shadowBlur = 10;

    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i < p.spokes.length; i += 2) {
        const a = p.spokes[i];
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(hub.x + Math.cos(a) * p.wheelR, hub.y + Math.sin(a) * p.wheelR); ctx.stroke();
      }
      ctx.lineWidth = 2;
    }
    ctx.beginPath();
    ctx.moveTo(p.rearHub.x, p.rearHub.y); ctx.lineTo(p.bb.x, p.bb.y);
    ctx.lineTo(p.seatCluster.x, p.seatCluster.y); ctx.closePath();
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y); ctx.lineTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.moveTo(p.headTop.x, p.headTop.y); ctx.lineTo(p.frontHub.x, p.frontHub.y);
    ctx.moveTo(p.headTop.x, p.headTop.y); ctx.lineTo(p.stemTop.x, p.stemTop.y); ctx.lineTo(p.barGrip.x, p.barGrip.y);
    ctx.stroke();

    R.tracePelicanTail(ctx, p); ctx.stroke();
    R.tracePelicanBodyFull(ctx, p); ctx.stroke();
    R.tracePelicanPouch(ctx, p); ctx.stroke();
    R.tracePelicanBeak(ctx, p); ctx.stroke();
    R.tracePelicanWing(ctx, p); ctx.stroke();

    ctx.shadowBlur = 0;
    // Live Bézier control point tangent handles!
    drawWireframeHandle(ctx, p.beakTip.x, p.beakTip.y, p.beakTip.x - 42, p.beakTip.y - 34);
    drawWireframeHandle(ctx, p.pouchMid.x, p.pouchMid.y, p.pouchMid.x + 36, p.pouchMid.y + 8);
    drawWireframeHandle(ctx, p.neckMid1.x, p.neckMid1.y, p.neckMid1.x - 38, p.neckMid1.y - 26);
    drawWireframeHandle(ctx, p.wingBack.x, p.wingBack.y, p.wingBack.x - 24, p.wingBack.y - 28);
    drawWireframeHandle(ctx, p.hip.x, p.hip.y, p.hockNear.x, p.hockNear.y);
    drawWireframeHandle(ctx, p.pNear.x, p.pNear.y, p.bb.x, p.bb.y);
    ctx.restore();
  }

  function drawPolishedVectorHero(ctx, p) {
    // Ultra-refined, silky modern minimalist vector illustration (the crown jewel answer!)
    ctx.save();
    // Subtle soft aura glow beneath bike
    const glow = ctx.createRadialGradient(p.groundCenter.x, p.groundCenter.y - 120, 40, p.groundCenter.x, p.groundCenter.y - 120, 290);
    glow.addColorStop(0, 'rgba(34, 230, 243, 0.14)');
    glow.addColorStop(1, 'rgba(34, 230, 243, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.groundCenter.x, p.groundCenter.y - 120, 290, 0, Math.PI * 2); ctx.fill();

    // Far crank & leg
    R.drawCrankAndPedal(ctx, p, 'far', { crank: '#64748b', pedal: '#334155' });
    R.drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: '#c2410c', outline: '#0f172a', outlineW: 2.2, scale: p.scale, thighColor: '#cbd5e1',
    });

    // Sleek minimal alloy wheels & coral-red carbon frame
    R.drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, { tire: '#0f172a', tireW: 8.5, rim: '#22e6f3', rimW: 2.6, spoke: 'rgba(148,163,184,0.65)', spokeW: 1.2, hub: '#22e6f3', hubR: 7 });
    R.drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, { tire: '#0f172a', tireW: 8.5, rim: '#22e6f3', rimW: 2.6, spoke: 'rgba(148,163,184,0.65)', spokeW: 1.2, hub: '#22e6f3', hubR: 7 });
    R.drawBikeChain(ctx, p, '#94a3b8', 2.2);
    R.drawBikeFrame(ctx, p, { frame: '#f43f5e', frameW: 8, metal: '#e2e8f0', metalW: 4.5, bar: '#0f172a', barW: 5.5, saddle: '#0f172a' });

    // Silky smooth layered white-to-slate vector pelican
    const bg = ctx.createLinearGradient(0, p.head.y - 30, 0, p.hip.y + 40);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.65, '#f1f5f9');
    bg.addColorStop(1, '#cbd5e1');

    R.tracePelicanTail(ctx, p);
    ctx.fillStyle = '#cbd5e1'; ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4; ctx.stroke();

    R.tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.6; ctx.stroke();

    // Pouch & bill gradients
    const pg = ctx.createLinearGradient(p.beakBaseBot.x, p.beakBaseBot.y, p.pouchMid.x, p.pouchMid.y + 20);
    pg.addColorStop(0, '#fb923c'); pg.addColorStop(1, '#ea580c');
    R.tracePelicanPouch(ctx, p);
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2; ctx.stroke();

    const kg = ctx.createLinearGradient(p.beakBaseTop.x, p.beakBaseTop.y, p.beakTip.x, p.beakTip.y);
    kg.addColorStop(0, '#fde047'); kg.addColorStop(1, '#f59e0b');
    R.tracePelicanBeak(ctx, p);
    ctx.fillStyle = kg; ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2; ctx.stroke();

    // Two-tone sculpted minimalist wing
    R.tracePelicanWing(ctx, p);
    ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.save();
    R.tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(p.wingBack.x - 10, p.wingBack.y - 10); ctx.lineTo(p.torso.x - 6, p.torso.y + 4); ctx.lineTo(p.hip.x + 28, p.hip.y + 30); ctx.lineTo(p.wingBack.x - 10, p.hip.y + 30); ctx.closePath(); ctx.fill();
    ctx.restore();
    R.tracePelicanWing(ctx, p);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4; ctx.stroke();

    // Crisp gleaming eye
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5, p.eye.y, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.eye.x + 2.8, p.eye.y - 1.4, 1.5, 0, Math.PI * 2); ctx.fill();

    // Near crank & leg
    R.drawCrankAndPedal(ctx, p, 'near', { crank: '#e2e8f0', pedal: '#0f172a' });
    R.drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: '#f97316', outline: '#0f172a', outlineW: 2.2, scale: p.scale, thighColor: '#f8fafc',
    });
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[20];
    const dx = env.scrollDx || 0;
    const isThumb = !!env.thumbnail;

    ctx.save();
    // Dark minimalist IDE canvas background (full scroll bleed!)
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(-1100, -40, 3200, 1080);

    // 1. Far world coordinate grid (0.4x parallax)
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    ctx.strokeStyle = 'rgba(34, 230, 243, 0.08)';
    ctx.lineWidth = 1;
    for (let x = -1000; x <= 2000; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1000); ctx.stroke();
    }
    for (let y = 0; y <= 1000; y += 64) {
      ctx.beginPath(); ctx.moveTo(-1000, y); ctx.lineTo(2000, y); ctx.stroke();
    }
    ctx.restore();

    // 2. Outer world coordinate axis ticks & glowing cyan baseline (scrolls at 1.0x!)
    ctx.strokeStyle = '#22e6f3';
    ctx.shadowColor = '#22e6f3'; ctx.shadowBlur = 10;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-1100, B.GROUND_Y); ctx.lineTo(2100, B.GROUND_Y); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = '13px "Consolas", monospace';
    ctx.fillStyle = 'rgba(34, 230, 243, 0.65)';
    ctx.textAlign = 'center';
    for (let x = -900; x <= 1900; x += 200) {
      ctx.fillRect(x - 1, B.GROUND_Y - 7, 2, 14);
      ctx.fillText(`x=${x}`, x, B.GROUND_Y + 26);
    }

    // 3. Syntax-highlighted SVG code panel quietly tucked on the left edge (screen-anchored, never obscuring pelican!)
    ctx.save();
    ctx.translate(-dx, 0);
    const codeX = -325, codeY = 198, codeW = 505, codeH = 590;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    K.roundRect(ctx, codeX, codeY, codeW, codeH, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 230, 243, 0.35)'; ctx.lineWidth = 1.6; ctx.stroke();

    // IDE tab bar dots
    ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(codeX + 20, codeY + 18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(codeX + 36, codeY + 18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(codeX + 52, codeY + 18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px "Consolas", monospace'; ctx.textAlign = 'left';
    ctx.fillText('pelican_bicycle.svg  ·  LIVE', codeX + 76, codeY + 22);

    const visibleLines = isThumb ? SVG_CODE.length : Math.min(SVG_CODE.length, Math.floor(2 + local * 5.2));
    ctx.font = '13px "Source Han Mono SC", "Consolas", monospace';
    for (let i = 0; i < visibleLines; i++) {
      const line = SVG_CODE[i];
      const ly = codeY + 52 + i * 21;
      ctx.fillStyle = 'rgba(100,116,139,0.68)';
      ctx.fillText(String(i + 1).padStart(2, '0'), codeX + 14, ly);
      const shown = line.slice(0, 52);
      if (shown.includes('<!--')) {
        ctx.fillStyle = '#64748b';
      } else if (shown.includes('#22e6f3') || shown.includes('svg')) {
        ctx.fillStyle = '#22e6f3';
      } else if (shown.includes('fill=') || shown.includes('stroke=')) {
        ctx.fillStyle = '#fbbf24';
      } else if (shown.includes('id=')) {
        ctx.fillStyle = '#fb7185';
      } else {
        ctx.fillStyle = '#e2e8f0';
      }
      ctx.fillText(shown, codeX + 42, ly);
    }
    // Live blinking cursor
    if (Math.floor(t * 4) % 2 === 0 && visibleLines < SVG_CODE.length) {
      ctx.fillStyle = '#22e6f3';
      ctx.fillRect(codeX + 42, codeY + 52 + visibleLines * 21 - 12, 8, 15);
    }

    // Live IK telemetry readout right side
    const rx = 980, ry = 100;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    K.roundRect(ctx, rx, ry, 340, 128, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(34,230,243,0.32)'; ctx.stroke();
    ctx.fillStyle = '#22e6f3';
    ctx.font = 'bold 14px "Consolas", monospace';
    ctx.fillText('RUNTIME TELEMETRY', rx + 18, ry + 28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px "Consolas", monospace';
    ctx.fillText(`crankAngle : ${pose.crankAngle.toFixed(2)} rad`, rx + 18, ry + 56);
    ctx.fillText(`wheelAngle : ${pose.wheelAngle.toFixed(2)} rad`, rx + 18, ry + 80);
    ctx.fillText(`frameTime  : ${t.toFixed(2)} s (120 BPM)`, rx + 18, ry + 104);
    ctx.restore();

    // 4. Scanning reveal window centered on `pose`: LEFT = silky final vector, RIGHT = glowing cyan wireframe!
    const scanFrac = isThumb ? 0.65 : K.clamp(0.18 + (local / 4.8) * 0.88, 0, 1.05);
    const scanX = pose.groundCenter.x - 245 + scanFrac * 540;

    // Right side of scan line: Cyan Bézier Wireframe & Handles
    ctx.save();
    ctx.beginPath();
    ctx.rect(scanX, 0, 2200, 1000);
    ctx.clip();
    drawCyanWireframe(ctx, pose);
    ctx.restore();

    // Left side of scan line: Crown-jewel silky modern vector artwork!
    ctx.save();
    ctx.beginPath();
    ctx.rect(-1200, 0, scanX + 1200, 1000);
    ctx.clip();
    drawPolishedVectorHero(ctx, pose);
    ctx.restore();

    // Vertical laser scan beam separating wireframe -> finished vector!
    if (scanFrac < 1.02 && !isThumb) {
      ctx.save();
      ctx.strokeStyle = '#22e6f3';
      ctx.shadowColor = '#22e6f3'; ctx.shadowBlur = 18;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(scanX, 260); ctx.lineTo(scanX, B.GROUND_Y); ctx.stroke();
      ctx.restore();
    }

    K.drawTitleCard(ctx, env, era, {
      bg: 'rgba(11, 18, 32, 0.90)',
      border: '#22e6f3',
      accent: '#22e6f3',
      text: '#f8fafc',
      sub: '#22e6f3',
      zhFont: '"Source Han Sans SC", "Microsoft YaHei", sans-serif',
      enFont: '"Consolas", monospace',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['21-svg'] = { id: '21-svg', render };
})(window);
