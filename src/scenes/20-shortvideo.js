(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 20: 2020s Vertical Short Video (9:16 Phone Frame)
  // WHOLE-PHONE PINNED SCREEN!
  // Cancels stage translate(dx, 0) and uses centered pose so the entire 9:16 phone frame & fictional
  // app UI sit rock-solid in screen center; entry & exit happen purely via sliding vertical clip()!
  // Completely fictional UI ("@大嘴骑行日记", "#人类迷惑行为", "#鹈鹕测试", generic heart/comment/share buttons).
  // Bottom video progress bar reaches 100% right as pelican exits across the frame!

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[19];
    const dx = env.scrollDx || 0;
    const isThumb = !!env.thumbnail;

    ctx.save();
    // WHOLE-PHONE PINNED: Cancel stage scrollDx!
    ctx.translate(-dx, 0);

    // Pure cinema black sidebars framing the narrow centered 9:16 vertical viewport!
    ctx.fillStyle = '#09090b';
    ctx.fillRect(B.VIS_X_MIN - 60, -40, B.PANEL_WIDTH + 120, 1080);

    // Centered 9:16 viewport (562 x 1000 exact 9:16 ratio!)
    const pw = 562;
    const px0 = 500 - pw * 0.5;
    const py0 = 0;

    ctx.save();
    K.roundRect(ctx, px0, py0, pw, 1000, 12);
    ctx.clip();

    // Bright modern vector daylight sky
    const sky = ctx.createLinearGradient(0, 0, 0, 740);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.65, '#bae6fd');
    sky.addColorStop(1, '#fef9c3');
    ctx.fillStyle = sky;
    ctx.fillRect(px0, 0, pw, 1000);

    // Scrolling bright modern city skyline & street trees inside the 9:16 phone feed!
    const cityShift = -((local * 110) % 420);
    ctx.fillStyle = '#7dd3fc';
    for (let x = px0 - 420; x < px0 + pw + 420; x += 140) {
      const bx = x + cityShift;
      const bh = 240 + ((Math.abs(Math.round(x)) * 37) % 160);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(bx, 680 - bh, 112, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let wy = 680 - bh + 22; wy < 650; wy += 32) {
        ctx.fillRect(bx + 16, wy, 20, 14);
        ctx.fillRect(bx + 54, wy, 20, 14);
      }
    }

    // Lush modern street trees scrolling fast (1.0x street speed!)
    const treeShift = -((local * B.SCROLL_SPEED) % 340);
    for (let x = px0 - 340; x < px0 + pw + 340; x += 340) {
      const tx = x + treeShift;
      ctx.fillStyle = '#78512d';
      ctx.fillRect(tx - 10, 620, 20, 130);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(tx, 595, 58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.arc(tx - 14, 578, 30, 0, Math.PI * 2); ctx.fill();
    }

    // Clean modern asphalt road with crisp dashed lane stripes!
    const roadY = 740;
    ctx.fillStyle = '#334155';
    ctx.fillRect(px0, roadY, pw, 260);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px0, roadY, pw, 8);
    const dashShift = -((local * B.SCROLL_SPEED) % 90);
    ctx.fillStyle = '#facc15';
    for (let x = px0 - 90; x < px0 + pw + 90; x += 90) {
      ctx.fillRect(x + dashShift, roadY + 48, 50, 8);
    }

    // Stylish centered influencer Pelican riding a sleek road bike!
    const svPose = R.computePose(t, { scale: 0.92 });
    R.shiftPose(svPose, 500 - 500, roadY + 12 - B.GROUND_Y);
    R.drawStandardRig(ctx, svPose, {
      body: '#ffffff',
      bodyShade: '#e2e8f0',
      wingDark: '#1e293b',
      beak: '#fb923c',
      pouch: '#f97316',
      stroke: '#0f172a',
      lineWidth: 2.8,
      bike: { frame: '#ec4899', frameW: 8.5, metal: '#f8fafc', metalW: 4.5, bar: '#0f172a', saddle: '#0f172a' },
      wheel: { tire: '#0f172a', rim: '#22d3ee', spoke: 'rgba(15,23,42,0.45)', hub: '#ec4899' },
    });

    // Subtle soft glow filter vignette inside phone feed
    const vTop = ctx.createLinearGradient(0, 0, 0, 150);
    vTop.addColorStop(0, 'rgba(0,0,0,0.35)'); vTop.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vTop; ctx.fillRect(px0, 0, pw, 150);
    const vBot = ctx.createLinearGradient(0, 760, 0, 1000);
    vBot.addColorStop(0, 'rgba(0,0,0,0)'); vBot.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = vBot; ctx.fillRect(px0, 760, pw, 240);

    // Floating red heart reactions rising upward!
    const rng = K.seededRandom('sv-hearts');
    for (let i = 0; i < 8; i++) {
      const cycle = ((local * 0.72 + rng()) % 1);
      const hx = px0 + pw - 68 + Math.sin(cycle * 8 + i) * 24;
      const hy = 690 - cycle * 340;
      ctx.save();
      ctx.globalAlpha = 1 - cycle;
      ctx.fillStyle = i % 2 === 0 ? '#ff2d55' : '#fb7185';
      ctx.font = `bold ${22 + (i % 3) * 8}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('♥', hx, hy);
      ctx.restore();
    }

    // Hilarious fictional danmaku / bullet comments floating cleanly ABOVE the pelican!
    const comments = [
      { txt: '它蹬车真的好努力哈哈哈', y: 92, speed: 120, off: 0 },
      { txt: '这嘴能装下一整个车筐吧', y: 146, speed: 150, off: 1.4 },
      { txt: '人类交卷第 20 期打卡', y: 202, speed: 105, off: 0.7 },
    ];
    ctx.font = 'bold 20px "Microsoft YaHei", "Source Han Sans SC", sans-serif';
    for (const cm of comments) {
      const cx = px0 + pw + 180 - ((local + cm.off) * cm.speed) % (pw + 540);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(cm.txt, cx + 2, cm.y + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cm.txt, cx, cm.y);
    }

    // Right-side fictional interaction icons (zero real app trademarks!)
    const ix = px0 + pw - 56;
    const btns = [
      { sym: '♥', lbl: '21.4万', y: 550, col: '#ff2d55' },
      { sym: '💬', lbl: '6000+', y: 650, col: '#ffffff' },
      { sym: '↗', lbl: '分享', y: 745, col: '#ffffff' },
    ];
    for (const b of btns) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.arc(ix, b.y, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = b.col;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.sym, ix, b.y + 1);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
      ctx.fillText(b.lbl, ix, b.y + 42);
    }

    // Bottom-left fictional account handle & hashtags
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Microsoft YaHei", "Source Han Sans SC", sans-serif';
    ctx.fillText('@大嘴骑行日记', px0 + 26, 868);
    ctx.font = '18px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText('早高峰通勤实拍，别问为什么没戴头盔', px0 + 26, 902);
    ctx.fillStyle = '#facc15';
    ctx.fillText('#人类迷惑行为  #鹈鹕测试  #骑行日记', px0 + 26, 936);

    // Bottom video playback progress bar hitting EXACTLY 100% as pelican crosses exit frame!
    const prog = isThumb ? 0.55 : K.clamp(local / 6.0, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(px0 + 18, 974, pw - 36, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px0 + 18, 974, (pw - 36) * prog, 6);
    ctx.beginPath(); ctx.arc(px0 + 18 + (pw - 36) * prog, 977, 7, 0, Math.PI * 2); ctx.fill();

    ctx.restore();

    // Subtle glowing glass border framing the 9:16 screen
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    K.roundRect(ctx, px0, py0, pw, 1000, 12);
    ctx.stroke();

    // Title card neatly inside left black sidebar so 9:16 video feed stays completely clean!
    K.drawTitleCard(ctx, { ...env, scrollDx: 0 }, era, {
      x: -328, y: 72,
      bg: 'rgba(22, 22, 26, 0.92)',
      border: '#ff2d55',
      accent: '#22d3ee',
      text: '#ffffff',
      sub: '#facc15',
      zhFont: '"Source Han Sans SC", "Microsoft YaHei", sans-serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['20-shortvideo'] = { id: '20-shortvideo', render, pinned: true };
})(window);
