(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 18: Early 2000s Instant Messenger Chat Window (fictional "PelicanTalk 2003" — ZERO real logos!)
  // Y2K blue-grey beveled desktop, contact sidebar, white chat area, input box, "对方正在输入…".
  // Embedded GIF frame: 8-12fps quantized + ordered Bayer 4x4 dithering on 256-color horizon!
  // TWO-STAGE SCROLL (exact prompt specification!):
  //   - First half (local < 3): retains scroll entrance so GIF bubble slides cleanly into chat window!
  //   - Second half (local >= 3): ENTIRE desktop/window/GIF/nudge pins fixed in screen center!
  //     Exit happens as Vaporwave (19) wipes in across the left-moving frame divider!
  // GAG: Strong beats trigger classic Y2K "WINDOW NUDGE" (`窗口抖动`)!

  const BAYER_TILE = K.cached('bayer-4x4-tile', 16, 16, (ctx) => {
    const m = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const v = m[y % 4][x % 4] / 16;
        ctx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,40,0.14)';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  function bevelRect(ctx, x, y, w, h, face, light, dark) {
    ctx.fillStyle = face || '#d4d0c8';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light || '#ffffff';
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = dark || '#6e6a62';
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillRect(x + w - 2, y, 2, h);
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[17];
    const dx = env.scrollDx || 0;
    const isThumb = !!env.thumbnail;

    // Two-stage scroll:
    //   local < 3 => window pins subtly while GIF bubble scrolls in;
    //   local >= 3 => ENTIRE desktop, window, GIF & nudge pinned fixed in screen center!
    const pinSecondHalf = isThumb || local >= 3.0;
    const winDx = pinSecondHalf ? 0 : dx * 0.25;
    const gifSlideX = isThumb || local >= 3.0 ? 0 : (3.0 - local) * 140;

    // Classic Y2K Window Nudge shake on strong beats (local ≈ 2.0..2.45 and 4.0..4.45)!
    let nudgeX = 0, nudgeY = 0;
    if (!isThumb) {
      for (const nt of [2.0, 4.0]) {
        if (local >= nt && local < nt + 0.42) {
          const decay = 1 - (local - nt) / 0.42;
          nudgeX = Math.sin((local - nt) * 85) * 20 * decay;
          nudgeY = Math.cos((local - nt) * 105) * 12 * decay;
        }
      }
    }

    ctx.save();
    // Always keep Y2K desktop wallpaper locked cleanly across viewport behind window
    ctx.translate(-dx + winDx, 0);

    // Classic Y2K teal-blue wallpaper gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 1000);
    bg.addColorStop(0, '#3a6ea5');
    bg.addColorStop(1, '#204572');
    ctx.fillStyle = bg;
    ctx.fillRect(B.VIS_X_MIN - 260, -40, B.PANEL_WIDTH + 520, 1080);

    // Fictional desktop shortcut icons on left margin
    for (let i = 0; i < 3; i++) {
      const ix = -280, iy = 215 + i * 112;
      bevelRect(ctx, ix, iy, 48, 48, ['#6ea8dc', '#e8c454', '#c8c4bc'][i], '#fff', '#222');
      ctx.fillStyle = '#fff';
      ctx.font = '14px "Tahoma", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(['我的测试', '鹈鹕.gif', '回收站'][i], ix + 24, iy + 68);
    }

    // Bottom Y2K Taskbar
    ctx.fillStyle = '#d4d0c8';
    ctx.fillRect(B.VIS_X_MIN - 260, 948, B.PANEL_WIDTH + 520, 56);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(B.VIS_X_MIN - 260, 948, B.PANEL_WIDTH + 520, 2);
    bevelRect(ctx, -365, 956, 118, 36, '#3c8a44', '#7ed482', '#1b4720');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px "Tahoma", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('开始', -306, 974);
    ctx.fillStyle = '#222';
    ctx.font = '15px "Tahoma", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('2004-06-12  PM 14:23', 1350, 976);

    // Main fictional IM Client Window ("PelicanTalk 2003" — ZERO real brands/logos!)
    ctx.save();
    ctx.translate(nudgeX, nudgeY);

    const wx = 40, wy = 104, ww = 920, wh = 790;
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 24, 0.36)';
    ctx.fillRect(wx + 8, wy + 10, ww, wh);
    bevelRect(ctx, wx, wy, ww, wh, '#d4d0c8', '#ffffff', '#525252');

    // Classic blue gradient title bar
    const tb = ctx.createLinearGradient(wx, wy, wx + ww, wy);
    tb.addColorStop(0, '#0a246a');
    tb.addColorStop(1, '#a6caf0');
    ctx.fillStyle = tb;
    ctx.fillRect(wx + 5, wy + 5, ww - 10, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Tahoma", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('PelicanTalk 2003 — 与 艺术史课代表 聊天中', wx + 20, wy + 25);

    // Window buttons (_ [] X)
    for (let i = 0; i < 3; i++) {
      bevelRect(ctx, wx + ww - 92 + i * 28, wy + 11, 24, 24, '#d4d0c8', '#fff', '#444');
      ctx.fillStyle = '#111';
      ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
      ctx.fillText(['_', '□', '×'][i], wx + ww - 80 + i * 28, wy + 23);
    }

    // Top status strip: "对方正在输入…"
    ctx.fillStyle = '#ece9e2';
    ctx.fillRect(wx + 12, wy + 52, ww - 24, 34);
    ctx.fillStyle = '#335588';
    ctx.font = '15px "Tahoma", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    const dots = '.'.repeat(1 + (Math.floor(t * 3) % 3));
    ctx.fillText(`● 正在通信中  ·  对方正在输入${dots}`, wx + 26, wy + 69);

    // Right fictional contact sidebar
    const sx = wx + ww - 208;
    bevelRect(ctx, sx, wy + 96, 194, wh - 114, '#e6eef8', '#fff', '#808898');
    ctx.fillStyle = '#1b3f6b';
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.fillText('在线好友 (3/3)', sx + 14, wy + 118);
    const friends = ['● 艺术史课代表', '● 梵高(在线)', '● 鹈鹕本人(隐身)'];
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    for (let i = 0; i < friends.length; i++) {
      ctx.fillStyle = i === 2 ? '#667' : '#1f5a2c';
      ctx.fillText(friends[i], sx + 14, wy + 158 + i * 32);
    }

    // Main white chat history box
    const cx = wx + 16, cy = wy + 96, cw = ww - 238, ch = 505;
    bevelRect(ctx, cx, cy, cw, ch, '#ffffff', '#666', '#fff');
    ctx.fillStyle = '#333';
    ctx.font = '16px "Microsoft YaHei", sans-serif';
    ctx.fillText('艺术史课代表  14:22:08', cx + 18, cy + 28);
    ctx.fillStyle = '#111';
    ctx.fillText('快看我刚做的超清动图：鹈鹕骑车.gif！', cx + 18, cy + 56);
    if (Math.abs(nudgeX) > 2) {
      ctx.fillStyle = '#b82820';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.fillText('★ 对方给您发送了一个窗口抖动！', cx + 18, cy + 478);
    }

    // Embedded 256-color BAYER-DITHERED Retro GIF Frame (8-12fps quantized!)
    const gx = cx + 24 + gifSlideX;
    const gy = cy + 82;
    const gw = cw - 48;
    const gh = 368;
    ctx.save();
    ctx.beginPath(); ctx.rect(cx + 4, cy + 4, cw - 8, ch - 8); ctx.clip();
    // 256-color sunset/horizon sky + Bayer 4x4 dithering overlay!
    const gSky = ctx.createLinearGradient(0, gy, 0, gy + gh);
    gSky.addColorStop(0, '#4488cc');
    gSky.addColorStop(0.55, '#99ccff');
    gSky.addColorStop(0.76, '#ffcc66');
    gSky.addColorStop(0.77, '#44aa44');
    gSky.addColorStop(1, '#227733');
    ctx.fillStyle = gSky;
    ctx.fillRect(gx, gy, gw, gh);
    // Ordered Bayer dithering grid pattern
    ctx.fillStyle = ctx.createPattern(BAYER_TILE, 'repeat');
    ctx.fillRect(gx, gy, gw, gh);

    // GIF quantized pose (10 fps!)
    const qLocal = isThumb ? 3.0 : B.quantizeLocal(local, 10, 0.35);
    const qPose = R.computePose(era.start + qLocal, { scale: 0.68 });
    R.shiftPose(qPose, gx + gw * 0.5 - 500, gy + 312 - B.GROUND_Y);
    R.drawStandardRig(ctx, qPose, { body: '#ffffff', stroke: '#000044', lineWidth: 2.6 });

    // GIF frame border & badge
    ctx.strokeStyle = '#336699'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy, gw, gh);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(gx + 8, gy + 8, 96, 22);
    ctx.fillStyle = '#00ff66';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GIF · 10 FPS', gx + 56, gy + 19);
    ctx.restore();

    // Message input box & Send button
    const iy = cy + ch + 18;
    bevelRect(ctx, cx, iy, cw, 118, '#ffffff', '#666', '#fff');
    ctx.fillStyle = '#555';
    ctx.font = '15px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('哈哈哈哈哈这也太像测试图了吧', cx + 18, iy + 32);
    bevelRect(ctx, cx + cw - 110, iy + 128, 104, 34, '#d4d0c8', '#fff', '#444');
    ctx.fillStyle = '#111';
    ctx.font = 'bold 15px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('发送 (S)', cx + cw - 58, iy + 145);

    ctx.restore();

    // Un-shifted crisp Title Card
    K.drawTitleCard(ctx, { ...env, scrollDx: 0 }, era, {
      x: -328, y: 72,
      bg: 'rgba(18, 42, 82, 0.9)',
      border: '#a6caf0',
      accent: '#a6caf0',
      text: '#ffffff',
      sub: '#c6e0fa',
      zhFont: '"Microsoft YaHei", "Source Han Sans SC", sans-serif',
      enFont: '"Tahoma", sans-serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['18-chat'] = { id: '18-chat', render };
})(window);
