(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  // Ordered Bayer 4x4 dithering pattern canvas for authentic 2000s 256-color GIF texture!
  function getDitherTile() {
    return K.bakeCanvas('bayer_dither_4x4', 8, 8, (c) => {
      const m = [
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5]
      ];
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const a = (m[y][x] / 16) * 0.1;
          c.fillStyle = `rgba(32, 48, 72, ${a})`;
          c.fillRect(x * 2, y * 2, 2, 2);
        }
      }
    });
  }

  function drawGifPelican(ctx, p) {
    // Low-color slightly crunchy 2000s web-illustration pelican inside GIF frame!
    ctx.save();
    ctx.lineCap = 'square';
    ctx.lineJoin = 'bevel';

    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.strokeStyle = '#1d2b44';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(axle.x, axle.y, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#b4c4d8';
      ctx.lineWidth = 2;
      R.traceWheelSpokes(ctx, axle, p.wheelR - 6, p.wheelAngle, 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0066cc';
    ctx.lineWidth = 7;
    R.traceBikeFrame(ctx, p); ctx.stroke();
    ctx.strokeStyle = '#1d2b44';
    ctx.lineWidth = 1.8;
    R.traceBikeFrame(ctx, p); ctx.stroke();

    ctx.strokeStyle = '#cc6600';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111122';
    ctx.lineWidth = 3;
    R.traceTailPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanBodyPath(ctx, p); ctx.fill(); ctx.stroke();
    R.tracePelicanNeckHeadPath(ctx, p); ctx.fill(); ctx.stroke();
    R.traceWingPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ff9900';
    R.tracePouchPath(ctx, p); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcc00';
    R.traceUpperBeakPath(ctx, p); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#ff6600';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y); ctx.stroke();
    ctx.fillStyle = '#ff6600';
    ctx.strokeStyle = '#111122';
    ctx.lineWidth = 2;
    R.traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#000';
    ctx.fillRect(p.eye.x - 3, p.eye.y - 3, 6, 6);
    ctx.restore();
  }

  P.scenes.register('chat', {
    render(ctx, t, local, env) {
      const era = B.ERAS[17];
      const dx = env.scrollDx;

      // TWO-STAGE SCROLL (Prompt Requirement!):
      // - local < 3.0: stage scrolls normally so desktop/window arrives & GIF rides into view
      // - local >= 3.0: PINNED! Cancel remaining scrollDx so desktop/IM window/GIF/nudge stay rock steady
      //   until Vaporwave slides in from the right!
      const pinnedOffset = local >= 3.0 ? -dx : 0;

      ctx.save();
      ctx.translate(pinnedOffset, 0);

      // Strong-beat "Window Nudge / Shake" gag!
      const nudgePulse = (Math.abs(local - 2.0) < 0.35 || Math.abs(local - 4.0) < 0.35 || Math.abs(local - 5.0) < 0.35)
        ? Math.exp(-Math.pow(Math.min(Math.abs(local - 2.0), Math.abs(local - 4.0), Math.abs(local - 5.0)) / 0.16, 2))
        : 0;
      const shakeX = nudgePulse > 0.05 ? Math.sin(t * 78) * 14 * nudgePulse : 0;
      const shakeY = nudgePulse > 0.05 ? Math.cos(t * 64) * 9 * nudgePulse : 0;

      // 1. Millennial gray-blue beveled desktop wallpaper (seamless wide bleed!)
      const deskG = ctx.createLinearGradient(0, 0, 0, B.LOGICAL_H);
      deskG.addColorStop(0, '#3a6ea5');
      deskG.addColorStop(1, '#1d4473');
      ctx.fillStyle = deskG;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80);

      // Crisp nostalgic fictional 2000s desktop icons far left (folder, notepad, recycle bin!)
      ctx.font = '14px "Tahoma", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      // 1) Folder icon ("我的鹅文档")
      ctx.fillStyle = '#f2c968'; ctx.strokeStyle = '#6c4d14'; ctx.lineWidth = 1.6;
      ctx.fillRect(-280, 168, 16, 6); ctx.strokeRect(-280, 168, 16, 6);
      ctx.fillRect(-280, 174, 40, 28); ctx.strokeRect(-280, 174, 40, 28);
      ctx.fillStyle = '#ffe59c'; ctx.fillRect(-277, 177, 34, 6);
      ctx.fillStyle = '#ffffff'; ctx.fillText('我的鹅文档', -260, 224);
      // 2) Notepad file icon ("骑行日记.txt")
      ctx.fillStyle = '#f8fbff'; ctx.strokeStyle = '#2d4568'; ctx.lineWidth = 1.6;
      ctx.fillRect(-276, 276, 32, 38); ctx.strokeRect(-276, 276, 32, 38);
      ctx.fillStyle = '#4a80c4'; ctx.fillRect(-276, 276, 32, 8);
      ctx.strokeStyle = '#6f85a6'; ctx.lineWidth = 1.3;
      for (const ly of [292, 299, 306]) {
        ctx.beginPath(); ctx.moveTo(-271, ly); ctx.lineTo(-249, ly); ctx.stroke();
      }
      ctx.fillStyle = '#ffffff'; ctx.fillText('骑行日记.txt', -260, 334);
      // 3) Recycle bin icon ("回收站")
      ctx.fillStyle = '#b9c8d8'; ctx.strokeStyle = '#2b3c52'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-276, 392); ctx.lineTo(-244, 392); ctx.lineTo(-248, 424); ctx.lineTo(-272, 424); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dde7f2'; ctx.fillRect(-278, 387, 36, 5); ctx.strokeRect(-278, 387, 36, 5);
      ctx.strokeStyle = '#2d8a4e'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(-260, 408, 7, 0.3, Math.PI * 1.65); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillText('回收站', -260, 444);

      // Desktop taskbar at bottom
      ctx.fillStyle = '#c4c7ce';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, 956, B.PANEL_WIDTH + B.BLEED_X * 2, 48);
      ctx.fillStyle = '#2d7a47';
      ctx.fillRect(B.LEFT_X + 12, 962, 118, 34);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px "Tahoma", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('开始  Start', B.LEFT_X + 71, 985);

      // 2. FICTIONAL 2000s INSTANT MESSENGER WINDOW ("PelicanChat 2004" — zero real logos!)
      // Positioned so embedded GIF pelican matches Vaporwave EXACTLY at (500, 842) scale=1.0 during pinned handoff!
      ctx.save();
      ctx.translate(shakeX, shakeY);
      const wx = -90;
      const wy = 112;
      const ww = 996;
      const wh = 840;

      // Drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.fillRect(wx + 8, wy + 8, ww, wh);

      // Beveled gray window chrome
      ctx.fillStyle = '#d4d0c8';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy); ctx.lineTo(wx + ww, wy); ctx.stroke();
      ctx.strokeStyle = '#5c5a55';
      ctx.beginPath(); ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh); ctx.stroke();

      // Classic blue gradient title bar
      const tbG = ctx.createLinearGradient(wx, wy, wx + ww, wy);
      tbG.addColorStop(0, '#0a246a');
      tbG.addColorStop(1, '#a6caf0');
      ctx.fillStyle = tbG;
      ctx.fillRect(wx + 4, wy + 4, ww - 8, 38);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 19px "Tahoma", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('PelicanChat 2004  —  与【一只骑车鹈鹕】对话中', wx + 18, wy + 29);

      // Generic window buttons [ _ ] [ □ ] [ X ]
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#d4d0c8';
        ctx.fillRect(wx + ww - 98 + i * 30, wy + 10, 24, 24);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(wx + ww - 98 + i * 30, wy + 10, 24, 24);
      }

      // Status typing banner ("对方正在输入…")
      ctx.fillStyle = '#ece9d8';
      ctx.fillRect(wx + 12, wy + 46, ww - 24, 30);
      ctx.fillStyle = '#335588';
      ctx.font = '16px "Tahoma", "Microsoft YaHei", sans-serif';
      const dots = '.'.repeat(1 + (Math.floor(t * 3) % 3));
      ctx.fillText(`状态：对方正在输入${dots}  (Online · 56K Modem)`, wx + 22, wy + 67);

      // Left contact sidebar (fictional friends!)
      ctx.fillStyle = '#eef3fa';
      ctx.fillRect(wx + 12, wy + 84, 174, 744);
      ctx.strokeStyle = '#8b99ad';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx + 12, wy + 84, 174, 744);
      ctx.fillStyle = '#1f3f6c';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.fillText('联系人 (3/8)', wx + 26, wy + 114);
      const friends = [
        { name: '● 骑车鹈鹕', col: '#007700' },
        { name: '● 史前牧人', col: '#007700' },
        { name: '● 梵高先生', col: '#007700' },
        { name: '○ 虹桥路人', col: '#777777' },
        { name: '○ 大理石雕像', col: '#777777' }
      ];
      ctx.font = '15px "Microsoft YaHei", sans-serif';
      friends.forEach((f, idx) => {
        ctx.fillStyle = idx === 0 ? '#cfe2ff' : 'transparent';
        ctx.fillRect(wx + 18, wy + 130 + idx * 36, 162, 30);
        ctx.fillStyle = f.col;
        ctx.fillText(f.name, wx + 26, wy + 150 + idx * 36);
      });

      // Main white chat message area containing the retro animated GIF frame!
      const msgX = wx + 200; // = 110
      const msgY = wy + 84;  // = 196
      const msgW = ww - 216; // = 780 => center = 500.0 exact!
      const msgH = 682;      // 196..878
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(msgX, msgY, msgW, msgH);
      ctx.strokeStyle = '#7f9db9';
      ctx.lineWidth = 2;
      ctx.strokeRect(msgX, msgY, msgW, msgH);

      ctx.fillStyle = '#0055aa';
      ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
      ctx.fillText('骑车鹈鹕 (19:22:08)', msgX + 18, msgY + 25);
      ctx.fillStyle = '#333333';
      ctx.font = '15px "Microsoft YaHei", sans-serif';
      ctx.fillText('发你一张刚才拍的动态图.gif', msgX + 196, msgY + 25);

      // GIF bubble frame aligned to x = 500.0 AND y_ground = 842.0 AT EXACT SCALE 1.0!
      const gifX = msgX + 36;  // = 146
      const gifY = msgY + 40;  // = 236
      const gifW = msgW - 72;  // = 708 => center = 500.0
      const gifH = 620;        // 236..856 (ground 842 inside -> 14px turf below wheels, 174px sky above head!)

      ctx.save();
      ctx.beginPath();
      ctx.rect(gifX, gifY, gifW, gifH);
      ctx.clip();

      // 256-color gradient sky + dithered horizon inside GIF (turf starts cleanly around y=784)
      const gSky = ctx.createLinearGradient(0, gifY, 0, gifY + gifH);
      const turfFrac = (784 - gifY) / gifH;
      gSky.addColorStop(0, '#99ccff');
      gSky.addColorStop(turfFrac, '#eef6ff');
      gSky.addColorStop(turfFrac, '#66cc66');
      gSky.addColorStop(1, '#339933');
      ctx.fillStyle = gSky;
      ctx.fillRect(gifX, gifY, gifW, gifH);

      // Scrolling GIF checkered road stripes aligned along turf band
      const gifScroll = (t * 240) % 64;
      ctx.fillStyle = '#227722';
      for (let rx = gifX - 64; rx < gifX + gifW + 64; rx += 64) {
        ctx.fillRect(rx - gifScroll, 784, 32, gifY + gifH - 784);
      }

      // Quantized 10 fps GIF pelican matched 1:1 to global screen coords (500, 842) for seamless 18->19 handoff!
      const qLocal = B.quantizeLocalTime(local, 10, 0.45);
      const gifPose = R.computePose(era.start + qLocal, { shiftX: 0 });
      drawGifPelican(ctx, gifPose);

      // Authentic ordered Bayer dithering overlay
      ctx.save();
      K.tileAcross(ctx, getDitherTile(), gifX, gifY, gifW, gifH, 0, 0);
      ctx.restore();

      // Corner GIF badge
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(gifX + 10, gifY + 10, 62, 24);
      ctx.fillStyle = '#ffff99';
      ctx.font = 'bold 14px "Consolas", monospace';
      ctx.fillText('GIF89a', gifX + 17, gifY + 27);
      ctx.restore();

      ctx.strokeStyle = '#9db2ce';
      ctx.lineWidth = 2;
      ctx.strokeRect(gifX, gifY, gifW, gifH);

      // Nudge alert message appears on shake beats!
      if (nudgePulse > 0.05) {
        ctx.fillStyle = '#cc2200';
        ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
        ctx.fillText('⚠ 您收到了一个窗口抖动！', msgX + 18, msgY + 675);
      } else {
        ctx.fillStyle = '#666666';
        ctx.font = '14px "Microsoft YaHei", sans-serif';
        ctx.fillText('我：等等你是怎么用脚蹼踩到踏板的……', msgX + 18, msgY + 675);
      }

      // Compact classic input box area (886..944)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(msgX, msgY + 690, msgW, 54);
      ctx.strokeStyle = '#7f9db9';
      ctx.strokeRect(msgX, msgY + 690, msgW, 54);
      ctx.fillStyle = '#333333';
      ctx.font = '16px "Microsoft YaHei", sans-serif';
      ctx.fillText('这画风太复古了 |', msgX + 16, msgY + 722);
      // Send button
      ctx.fillStyle = '#e0e0e0';
      ctx.fillRect(msgX + msgW - 110, msgY + 700, 94, 34);
      ctx.strokeStyle = '#444444';
      ctx.strokeRect(msgX + msgW - 110, msgY + 700, 94, 34);
      ctx.fillStyle = '#111111';
      ctx.textAlign = 'center';
      ctx.fillText('发送 (S)', msgX + msgW - 63, msgY + 723);

      ctx.restore(); // end nudge shake
      ctx.restore(); // end two-stage pinned transform

      // Screen-pinned title card
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        y: 26,
        bg: 'rgba(10, 36, 106, 0.9)',
        border: '#a6caf0',
        numColor: '#ffff88',
        titleColor: '#ffffff',
        subColor: '#d0e6ff',
        fontZh: '"Microsoft YaHei", sans-serif'
      });
      ctx.restore();
    }
  });
})(window);
