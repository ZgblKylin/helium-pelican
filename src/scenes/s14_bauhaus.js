(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;
  const K = P.kit;
  const R = P.rig;

  const RED = '#d9291c';
  const YEL = '#f0c419';
  const BLU = '#15499c';
  const BLK = '#141414';
  const WHT = '#f4efe3';

  function drawBauhausPelicanBike(ctx, p, explodeAmt) {
    ctx.save();
    const e = explodeAmt; // 0 = assembled, 1 = neat Bauhaus exploded geometric kit!

    // Helper to interpolate between assembled pos and exploded blueprint grid slot!
    const ex = (ox, oy, gx, gy, drawFn) => {
      const x = B.lerp(ox, gx, e);
      const y = B.lerp(oy, gy, e);
      ctx.save();
      ctx.translate(x, y);
      drawFn();
      ctx.restore();
    };

    // Subtle blueprint grid overlay during explosion!
    if (e > 0.05) {
      ctx.save();
      ctx.globalAlpha = e * 0.72;
      ctx.strokeStyle = BLU;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(p.crank.x - 270, 290, 560, 495);
      ctx.setLineDash([]);
      ctx.fillStyle = BLK;
      ctx.font = 'bold 21px "Bahnschrift", "Arial", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FORM  FOLLOWS  FUNCTION  —  MODULAR KIT', p.crank.x + 10, 266);
      ctx.restore();
    }

    const cx = p.crank.x;

    // Rear wheel (pure circle + cross spokes!)
    ex(p.rearAxle.x, p.rearAxle.y, cx - 170, 680, () => {
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 3;
      R.traceWheelSpokes(ctx, { x: 0, y: 0 }, p.wheelR - 6, p.wheelAngle, 8);
      ctx.stroke();
      ctx.fillStyle = RED;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    });

    // Front wheel
    ex(p.frontAxle.x, p.frontAxle.y, cx + 190, 680, () => {
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(0, 0, p.wheelR - 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 3;
      R.traceWheelSpokes(ctx, { x: 0, y: 0 }, p.wheelR - 6, p.wheelAngle, 8);
      ctx.stroke();
      ctx.fillStyle = YEL;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    });

    // Frame triangle (pure Bauhaus primary blue triangle!)
    ex(p.crank.x, p.crank.y, cx + 10, 675, () => {
      ctx.strokeStyle = BLU;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(p.rearAxle.x - p.crank.x, p.rearAxle.y - p.crank.y);
      ctx.lineTo(p.seatTubeTop.x - p.crank.x, p.seatTubeTop.y - p.crank.y);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.moveTo(p.seatTubeTop.x - p.crank.x, p.seatTubeTop.y - p.crank.y);
      ctx.lineTo(p.headTubeTop.x - p.crank.x, p.headTubeTop.y - p.crank.y);
      ctx.lineTo(0, 0);
      ctx.stroke();
      // Fork
      ctx.strokeStyle = RED;
      ctx.beginPath();
      ctx.moveTo(p.headTubeTop.x - p.crank.x, p.headTubeTop.y - p.crank.y);
      ctx.lineTo(p.frontAxle.x - p.crank.x, p.frontAxle.y - p.crank.y);
      ctx.stroke();
    });

    // Legs (pure black angled bars, smoothly fading during exploded kit!)
    if (e < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - B.smoothstep(0.05, 0.95, e);
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
      ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
      ctx.stroke();
      ctx.fillStyle = RED;
      ctx.fillRect(p.pedalR.x - 6, p.pedalR.y - 6, 30, 12);
      ctx.restore();
    }

    // Pelican torso (bold geometric semicircle!)
    ex(p.torsoCenter.x, p.torsoCenter.y + 8, cx - 90, 515, () => {
      ctx.fillStyle = WHT;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    // Wing (primary blue right triangle!)
    ex(p.shoulder.x - 10, p.shoulder.y + 18, cx + 80, 530, () => {
      ctx.fillStyle = BLU;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-42, -20); ctx.lineTo(48, 22); ctx.lineTo(-42, 26); ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    // Tail (sharp black triangle!)
    ex(p.tailBase.x - 18, p.tailBase.y - 4, cx - 210, 515, () => {
      ctx.fillStyle = BLK;
      ctx.beginPath(); ctx.moveTo(18, 12); ctx.lineTo(-34, -22); ctx.lineTo(-26, 22); ctx.closePath(); ctx.fill();
    });

    // Neck (clean vertical red rectangle!)
    ex(p.neckMid.x - 6, p.neckMid.y, cx - 40, 405, () => {
      ctx.fillStyle = WHT;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 5;
      ctx.fillRect(-14, -48, 28, 96);
      ctx.strokeRect(-14, -48, 28, 96);
    });

    // Head circle + eye dot
    ex(p.head.x, p.head.y, cx + 38, 390, () => {
      ctx.fillStyle = WHT;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = BLK;
      ctx.beginPath(); ctx.arc(9, -4, 6.5, 0, Math.PI * 2); ctx.fill();
    });

    // Triangular upper beak (pure YELLOW!)
    ex(p.beakBaseTop.x + 60, p.beakBaseTop.y + 10, cx + 165, 382, () => {
      ctx.fillStyle = YEL;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-62, -12); ctx.lineTo(64, 6); ctx.lineTo(-62, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    // Semicircular gular pouch (pure RED!)
    ex(p.beakBaseBot.x + 48, p.beakBaseBot.y + 16, cx + 160, 434, () => {
      ctx.fillStyle = RED;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -10, 44, 0, Math.PI); ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    ctx.restore();
  }

  P.scenes.register('bauhaus', {
    render(ctx, t, local, env) {
      const era = B.ERAS[13];
      const dx = env.scrollDx;

      // 1. Matte warm offset printing paper base
      const paper = K.makeGrainTile('bauhaus_paper', 256, WHT, 'rgba(20,20,20,0.03)', 'rgba(255,255,255,0.05)', 30, 1401, 'rgba(20,20,20,0.04)');
      K.tileAcross(ctx, paper, B.LEFT_X - B.BLEED_X, -40, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H + 80, 0, 0);

    // 2. FAR PARALLAX (0.4x): Constructivist geometric primary-color architecture blocks (repeated wide so balanced across ALL scroll frames!)
      ctx.save();
      ctx.translate(-dx * 0.6, 0);
      for (const rep of [-1420, 0, 1420]) {
        ctx.fillStyle = BLU; ctx.fillRect(rep - 380, 160, 210, 680);
        ctx.fillStyle = YEL; ctx.fillRect(rep - 170, 390, 175, 450);
        ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(rep + 1050, 270, 122, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = BLU; ctx.fillRect(rep + 1180, 260, 230, 580);
        ctx.fillStyle = YEL; ctx.fillRect(rep + 360, 130, 420, 22);
      }
      ctx.restore();

      // 3. MIDGROUND (1.0x): precision grid lines, concentric arcs, minimalist Bauhaus typography
      ctx.save();
      ctx.strokeStyle = 'rgba(20,20,20,0.16)';
      ctx.lineWidth = 1.6;
      for (let gx = B.LEFT_X - 480; gx <= B.RIGHT_X + 480; gx += 120) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, B.GROUND_Y); ctx.stroke();
      }
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(500, B.GROUND_Y, 440, Math.PI, Math.PI * 1.48); ctx.stroke();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(500, B.GROUND_Y, 360, Math.PI * 1.52, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = BLK;
      ctx.font = 'bold 54px "Bahnschrift", "Century Gothic", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('1919', -120, 340);
      ctx.fillStyle = RED;
      ctx.fillRect(880, 310, 160, 16);
      ctx.restore();

      // 4. ROAD (1.0x): pure black geometric baseline with drafting ruler ticks!
      ctx.fillStyle = BLK;
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y, B.PANEL_WIDTH + B.BLEED_X * 2, 12);
      ctx.fillStyle = '#e8e0cf';
      ctx.fillRect(B.LEFT_X - B.BLEED_X, B.GROUND_Y + 12, B.PANEL_WIDTH + B.BLEED_X * 2, B.LOGICAL_H - B.GROUND_Y + 40);
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 2.4;
      for (let x = B.LEFT_X - 500; x <= B.RIGHT_X + 500; x += 40) {
        const tall = (Math.round(x / 40) % 4 === 0);
        ctx.beginPath(); ctx.moveTo(x, B.GROUND_Y + 12); ctx.lineTo(x, B.GROUND_Y + (tall ? 52 : 28)); ctx.stroke();
      }

      // 5. HERO PELICAN — Bar 2 disassembles into modular Bauhaus shapes, snapping back sharply on Bar 3 (local=4.0)!
      const explodeIn = B.easeInOutCubic(B.clamp((local - 2.0) / 0.35, 0, 1));
      const snapBack = 1 - B.easeOutBack(B.clamp((local - 3.92) / 0.24, 0, 1));
      const explodeAmt = local < 3.92 ? explodeIn : Math.max(0, snapBack);

      drawBauhausPelicanBike(ctx, env.pose, explodeAmt);

      // 6. Clean geometric Bauhaus title card
      ctx.save();
      ctx.translate(-dx, 0);
      K.drawTitleCard(ctx, era, {
        bg: BLK,
        border: RED,
        borderWidth: 3,
        numColor: YEL,
        titleColor: WHT,
        subColor: '#d7d1c3',
        fontZh: '"Microsoft YaHei", "Noto Sans SC", sans-serif',
        fontEn: '"Bahnschrift", "Century Gothic", sans-serif'
      });
      ctx.restore();
    }
  });
})(window);
