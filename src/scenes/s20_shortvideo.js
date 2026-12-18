(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  function drawModernCity(ctx, t, scrollShift) {
    // Bright vibrant sunlit modern street scrolling swiftly inside the 9:16 frame
    const sky = ctx.createLinearGradient(0, 0, 0, 680);
    sky.addColorStop(0, '#44b8ff');
    sky.addColorStop(0.6, '#9fe3ff');
    sky.addColorStop(1, '#fff3d6');
    ctx.fillStyle = sky;
    ctx.fillRect(190, 0, 620, 1000);

    // Warm sun glow
    const sunG = ctx.createRadialGradient(640, 190, 12, 640, 190, 160);
    sunG.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    sunG.addColorStop(1, 'rgba(255, 252, 224, 0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(460, 20, 320, 340);

    // Far pastel skyscrapers (0.4x scroll, positive modulo wrap)
    const farOff = -(((scrollShift * 0.4) % 420 + 420) % 420);
    for (let x = farOff - 120; x < 920; x += 105) {
      const h = 290 + ((Math.abs(Math.round((x - farOff) / 105)) * 73) % 210);
      ctx.fillStyle = '#7ec4e8';
      ctx.fillRect(x, 700 - h, 86, h);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let wy = 716 - h; wy < 680; wy += 32) {
        ctx.fillRect(x + 14, wy, 20, 16);
        ctx.fillRect(x + 48, wy, 20, 16);
      }
    }

    // Midground storefronts & leafy street trees (1.0x scroll, positive modulo wrap)
    const midOff = -(((scrollShift) % 360 + 360) % 360);
    for (let x = midOff - 180; x < 1080; x += 180) {
      // Cafe facade
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(x, 540, 150, 260);
      ctx.fillStyle = '#ff6b57';
      ctx.fillRect(x - 6, 540, 162, 28);
      ctx.fillStyle = '#9be0ff';
      ctx.fillRect(x + 20, 610, 110, 88);
      // Street tree
      ctx.fillStyle = '#73533d';
      ctx.fillRect(x + 158, 635, 14, 165);
      ctx.fillStyle = '#2ec47c';
      ctx.beginPath(); ctx.arc(x + 165, 615, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5ee39a';
      ctx.beginPath(); ctx.arc(x + 155, 602, 24, 0, Math.PI * 2); ctx.fill();
    }

    // Crisp sunlit asphalt bike lane
    ctx.fillStyle = '#f2ede4';
    ctx.fillRect(190, 778, 620, 64);
    ctx.fillStyle = '#383e47';
    ctx.fillRect(190, B.GROUND_Y - 12, 620, 200);
    // Green bike lane stripe + scrolling dashed road marks
    ctx.fillStyle = '#2ec47c';
    ctx.fillRect(190, B.GROUND_Y - 6, 620, 14);
    ctx.fillStyle = '#ffd94a';
    const dashOff = -(((scrollShift % 96) + 96) % 96);
    for (let x = 140 + dashOff; x < 860; x += 96) {
      ctx.fillRect(x, B.GROUND_Y + 42, 52, 8);
    }

    // Soft floating lens flare dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath(); ctx.arc(340 + Math.sin(t) * 20, 280, 32, 0, Math.PI * 2); ctx.fill();
  }

  function drawModernPelicanBike(ctx, p) {
    // Sleek high-saturation modern creator road-bike & influencer pelican with tiny sunglasses!
    R.drawStandardPelicanBike(ctx, p, {
      stroke: '#18212b',
      frameColor: '#ff476e',
      tireColor: '#202630',
      rimColor: '#edf2f7',
      bodyColor: '#ffffff',
      shadowColor: '#dce6f2',
      beakColor: '#ffc83d',
      pouchColor: '#ff9038',
      footColor: '#ff7d30',
      legColor: '#ff8a38',
      eyeColor: '#111827',
      lineWidth: 2.8,
      afterDraw(c, pose) {
        // Trendy white-rimmed sunglasses!
        c.fillStyle = '#111827';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2.4;
        K.roundRect(c, pose.eye.x - 10, pose.eye.y - 7, 26, 13, 5);
        c.fill(); c.stroke();
        // Little creator sweatband / action vibe
        c.fillStyle = '#2ec47c';
        c.fillRect(pose.head.x - 18, pose.head.y - 22, 34, 6);
      }
    });
  }

  P.scenes.register('shortvideo', {
    render(ctx, t, local, env) {
      const era = B.ERAS[19];
      const dx = env.scrollDx;

      // PINNED 9:16 VERTICAL PHONE MODE! Cancel translate(dx, 0) & restore centered screenPose!
      ctx.save();
      ctx.translate(-dx, 0);

      // Matte black pillarbox bars filling full 16:9 canvas
      ctx.fillStyle = '#07080a';
      ctx.fillRect(B.LEFT_X - 40, -40, B.PANEL_WIDTH + 80, B.LOGICAL_H + 80);

      const vw = B.LOGICAL_H * (9 / 16); // 562.5 logical px centered at x = 500!
      const vx = B.CENTER_X - vw / 2;   // 218.75 .. 781.25

      // Soft outer phone ambient glow
      const glow = ctx.createRadialGradient(500, 500, 120, 500, 500, 480);
      glow.addColorStop(0, 'rgba(68, 184, 255, 0.25)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(vx - 180, 0, vw + 360, B.LOGICAL_H);

      // Clip cleanly inside vertical 9:16 short-video viewport!
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, 0, vw, B.LOGICAL_H);
      ctx.clip();

      const scrollShift = local * B.SCROLL_SPEED;
      drawModernCity(ctx, t, scrollShift);

      // Crisp centered modern pelican & bike!
      const screenPose = R.computePose(t, { shiftX: 0 });
      drawModernPelicanBike(ctx, screenPose);

      // Floating red heart reactions rising on the right!
      const hearts = ['#ff3b6b', '#ff6b8b', '#ff9944', '#ff4488'];
      for (let i = 0; i < 8; i++) {
        const hp = ((t * 0.72 + i * 0.14) % 1);
        const hx = vx + vw - 66 + Math.sin(hp * 6 + i) * 20;
        const hy = 720 - hp * 430;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.scale(0.65 + (i % 3) * 0.2, 0.65 + (i % 3) * 0.2);
        ctx.globalAlpha = (1 - hp) * 0.92;
        ctx.fillStyle = hearts[i % hearts.length];
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(-18, -6, -12, -24, 0, -10);
        ctx.bezierCurveTo(12, -24, 18, -6, 0, 10);
        ctx.fill();
        ctx.restore();
      }

      // Funny fictional scrolling barrage comments!
      const comments = [
        '前排围观！这是哪家大模型？',
        '反关节踩踏板太细节了哈哈哈',
        '给美术加鸡腿 🍗',
        '这帧率丝滑得像真的',
        '已三连！求完整源码'
      ];
      ctx.font = 'bold 17px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      for (let i = 0; i < comments.length; i++) {
        const cp = (((local * 0.26 + i * 0.2) % 1) + 1) % 1;
        const cy = 460 - cp * 290;
        const alpha = Math.sin(cp * Math.PI);
        if (alpha > 0.05) {
          ctx.save();
          ctx.globalAlpha = alpha * 0.92;
          const tw = ctx.measureText(comments[i]).width;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          K.roundRect(ctx, vx + 18, cy - 20, tw + 26, 30, 15);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillText(comments[i], vx + 31, cy);
          ctx.restore();
        }
      }

      // Fictional Short-Video App UI Overlay ("啾啾短视频" — zero real logos!)
      const topG = ctx.createLinearGradient(0, 0, 0, 110);
      topG.addColorStop(0, 'rgba(0,0,0,0.48)');
      topG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topG;
      ctx.fillRect(vx, 0, vw, 110);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('关注    |    推荐    ·    啾啾', 500, 50);

      // Right-side fictional interaction stack
      const iconX = vx + vw - 52;
      const likeCount = (12.4 + Math.max(0, local) * 0.35).toFixed(1) + 'w';
      const buttons = [
        { y: 540, sym: '♥', col: '#ff3b6b', lbl: likeCount },
        { y: 635, sym: '💬', col: '#ffffff', lbl: '2048' },
        { y: 730, sym: '★', col: '#ffd94a', lbl: '9861' },
        { y: 825, sym: '↗', col: '#ffffff', lbl: '分享' }
      ];
      for (const b of buttons) {
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.beginPath(); ctx.arc(iconX, b.y, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.col;
        ctx.font = '24px "Segoe UI Symbol", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.sym, iconX, b.y + 8);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px "Consolas", monospace';
        ctx.fillText(b.lbl, iconX, b.y + 42);
      }

      // Bottom fictional caption gradient & hashtags
      const botG = ctx.createLinearGradient(0, 820, 0, 1000);
      botG.addColorStop(0, 'rgba(0,0,0,0)');
      botG.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = botG;
      ctx.fillRect(vx, 820, vw, 180);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
      ctx.fillText('@pelican_daily  ·  骑行日常', vx + 22, 916);
      ctx.font = '16px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#eef4ff';
      ctx.fillText('一口气穿越 21 个艺术时代！#鹈鹕测试 #代码动画', vx + 22, 948);

      // Video progress bar reaching 100% right at local = 6.0 (exact frame crossing!)
      const prog = B.clamp(local / B.ERA_DUR, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(vx, 992, vw, 8);
      ctx.fillStyle = '#ff3b6b';
      ctx.fillRect(vx, 992, vw * prog, 8);

      ctx.restore(); // end 9:16 viewport clip

      // Crisp thin phone border frame
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(vx, 0, vw, B.LOGICAL_H);

      // Title card placed cleanly in the left matte pillarbox (100% legible, zero overlap with 9:16 feed!)
      K.drawTitleCard(ctx, era, {
        x: -356,
        y: 44,
        bg: 'rgba(18, 22, 28, 0.92)',
        border: '#ff476e',
        numColor: '#ff7092',
        titleColor: '#ffffff',
        subColor: '#b8c4d4'
      });

      ctx.restore();
    }
  });
})(window);
