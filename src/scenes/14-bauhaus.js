(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const K = P.KIT;
  const B = P.BEAT;
  const R = P.RIG;

  // Era 14: Bauhaus Geometric Modernism (1919–1920s)
  // STRICT PALETTE: Red (#d72621), Yellow (#f0be1c), Blue (#1b4f9c), Black (#141414), Off-white paper (#f4efe2).
  // Exact circles, triangles, rectangles rebuild pelican, bike & Constructivist background.
  // GAG: Bar 2 (local 2.0..4.0) briefly explodes/disassembles pelican & bike into a crisp
  //      "Form Follows Function" parts grid, then SNAPS precisely back together on the downbeat (local = 4.0)!

  const RED = '#d72621';
  const YEL = '#f0be1c';
  const BLU = '#1b4f9c';
  const BLK = '#141414';
  const WHT = '#f4efe2';

  function drawBauhausParts(ctx, p, u, t) {
    // Smooth disassembly -> tidy parts matrix -> exact snap-back on downbeat!
    const anchorX = p.groundCenter.x;
    const anchorY = 630;
    const partDefs = [
      // [type, cx0, cy0, gridX, gridY, size, color, rot0]
      { type: 'circle', x0: p.rearHub.x, y0: p.rearHub.y, gx: anchorX - 180, gy: anchorY - 40, r: p.wheelR, col: BLK, fill: 'none', lw: 10 },
      { type: 'circle', x0: p.frontHub.x, y0: p.frontHub.y, gx: anchorX - 20, gy: anchorY - 40, r: p.wheelR, col: BLU, fill: 'none', lw: 10 },
      { type: 'tri', x0: p.bb.x, y0: p.bb.y - 45, gx: anchorX + 140, gy: anchorY - 40, r: 58, col: RED },
      { type: 'circle', x0: p.torso.x, y0: p.torso.y, gx: anchorX - 180, gy: anchorY + 120, r: 48, col: WHT, stroke: BLK },
      { type: 'rect', x0: p.neckMid1.x, y0: p.neckMid1.y - 20, gx: anchorX - 20, gy: anchorY + 120, w: 30, h: 112, col: BLK },
      { type: 'tri', x0: p.beakTip.x - 48, y0: p.beakTip.y - 8, gx: anchorX + 140, gy: anchorY + 120, r: 52, col: YEL },
      { type: 'semi', x0: p.pouchMid.x, y0: p.pouchMid.y - 16, gx: anchorX + 260, gy: anchorY + 120, r: 42, col: RED },
      { type: 'circle', x0: p.eye.x, y0: p.eye.y, gx: anchorX + 260, gy: anchorY - 40, r: 16, col: BLK },
    ];

    ctx.save();
    // Design-class drafting grid box during exploded view
    ctx.globalAlpha = u;
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.25)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(anchorX - 275, anchorY - 135, 625, 345);
    ctx.setLineDash([]);
    K.drawNoteTag(ctx, anchorX + 36, anchorY - 168, 'FORM FOLLOWS FUNCTION · 零件拆解', {
      align: 'center', bg: BLK, color: WHT, size: 17, font: '700 17px "Bahnschrift", "Source Han Sans SC", sans-serif',
    });
    ctx.restore();

    const labels = ['01 轮', '02 轮', '03 架', '04 身', '05 颈', '06 喙', '07 囊', '08 眼'];
    for (let idx = 0; idx < partDefs.length; idx++) {
      const d = partDefs[idx];
      const cx = K.lerp(d.x0, d.gx, u);
      const cy = K.lerp(d.y0, d.gy, u);
      ctx.save();
      ctx.translate(cx, cy);
      if (d.type === 'circle') {
        if (d.fill === 'none') {
          ctx.strokeStyle = d.col; ctx.lineWidth = d.lw;
          ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.fillStyle = d.col;
          ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI * 2); ctx.fill();
          if (d.stroke) { ctx.strokeStyle = d.stroke; ctx.lineWidth = 4; ctx.stroke(); }
        }
      } else if (d.type === 'tri') {
        ctx.fillStyle = d.col;
        ctx.beginPath(); ctx.moveTo(-d.r, d.r * 0.6); ctx.lineTo(d.r, 0); ctx.lineTo(-d.r * 0.6, -d.r * 0.8); ctx.closePath(); ctx.fill();
      } else if (d.type === 'rect') {
        ctx.fillStyle = d.col;
        ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      } else if (d.type === 'semi') {
        ctx.fillStyle = d.col;
        ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      if (u > 0.65) {
        ctx.save();
        ctx.globalAlpha = (u - 0.65) / 0.35;
        ctx.fillStyle = BLK;
        ctx.font = '700 13px "Bahnschrift", "Source Han Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labels[idx], d.gx, d.gy + (idx < 3 || idx === 7 ? 84 : 74));
        ctx.restore();
      }
    }
  }

  function drawBauhausRig(ctx, p) {
    ctx.save();
    // Exact circle wheels with pure geometric cross-spokes rotating at wheelAngle
    for (const hub of [p.rearHub, p.frontHub]) {
      ctx.strokeStyle = BLK; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, p.wheelR, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < p.spokes.length; i += 2) {
        const a = p.spokes[i];
        ctx.strokeStyle = i % 4 === 0 ? BLU : BLK;
        ctx.lineWidth = i % 4 === 0 ? 3.5 : 1.6;
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(hub.x + Math.cos(a) * (p.wheelR - 5), hub.y + Math.sin(a) * (p.wheelR - 5)); ctx.stroke();
      }
      ctx.fillStyle = YEL;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = BLK; ctx.lineWidth = 3; ctx.stroke();
    }

    // Pure red triangle frame!
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(p.rearHub.x, p.rearHub.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.lineTo(p.seatCluster.x, p.seatCluster.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BLK; ctx.lineWidth = 7; ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y);
    ctx.lineTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.moveTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.frontHub.x, p.frontHub.y);
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y);
    ctx.lineTo(p.saddle.x, p.saddle.y);
    ctx.moveTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.stemTop.x, p.stemTop.y);
    ctx.lineTo(p.barGrip.x + 12, p.barGrip.y);
    ctx.stroke();

    // Saddle block
    ctx.fillStyle = BLK;
    ctx.fillRect(p.saddle.x - 24, p.saddle.y - 6, 48, 10);

    // Legs (pure crisp black geometric rods + triangular webbed feet)
    ctx.strokeStyle = BLU; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockFar.x, p.hockFar.y); ctx.lineTo(p.pFar.x, p.pFar.y); ctx.stroke();
    ctx.strokeStyle = BLK; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.hockNear.x, p.hockNear.y); ctx.lineTo(p.pNear.x, p.pNear.y); ctx.stroke();
    ctx.fillStyle = YEL;
    ctx.beginPath(); ctx.moveTo(p.pNear.x - 8, p.pNear.y + 3); ctx.lineTo(p.pNear.x + 26, p.pNear.y + 3); ctx.lineTo(p.pNear.x + 8, p.pNear.y - 10); ctx.closePath(); ctx.fill();

    // Geometric Pelican: circle torso + black bar neck + triangle bill + semicircle pouch!
    ctx.fillStyle = WHT; ctx.strokeStyle = BLK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(p.torso.x, p.torso.y, 54, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Quarter-circle blue wing
    ctx.fillStyle = BLU;
    ctx.beginPath(); ctx.moveTo(p.torso.x - 6, p.torso.y - 6); ctx.arc(p.torso.x - 6, p.torso.y - 6, 52, Math.PI * 0.48, Math.PI * 1.18); ctx.closePath(); ctx.fill();
    // Tail triangle
    ctx.fillStyle = BLK;
    ctx.beginPath(); ctx.moveTo(p.tailBase.x + 8, p.tailBase.y - 16); ctx.lineTo(p.tailTip.x - 10, p.tailTip.y); ctx.lineTo(p.tailBase.x + 8, p.tailBase.y + 18); ctx.closePath(); ctx.fill();

    // Neck cylinder bar
    ctx.strokeStyle = BLK; ctx.lineWidth = 28; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(p.neckBase.x, p.neckBase.y); ctx.lineTo(p.head.x - 6, p.head.y + 4); ctx.stroke();
    ctx.strokeStyle = WHT; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(p.neckBase.x, p.neckBase.y); ctx.lineTo(p.head.x - 6, p.head.y + 4); ctx.stroke();

    // Head circle
    ctx.fillStyle = WHT; ctx.strokeStyle = BLK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Semicircle RED gular pouch!
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(p.beakBaseBot.x, p.beakBaseBot.y);
    ctx.lineTo(p.beakTip.x - 10, p.beakTip.y);
    ctx.quadraticCurveTo(p.pouchMid.x, p.pouchMid.y + 12, p.beakBaseBot.x, p.beakBaseBot.y + 4);
    ctx.closePath(); ctx.fill();

    // Sharp YELLOW triangle upper beak!
    ctx.fillStyle = YEL;
    ctx.beginPath();
    ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.lineTo(p.beakTip.x + 8, p.beakTip.y);
    ctx.lineTo(p.beakBaseBot.x, p.beakBaseBot.y + 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BLK; ctx.lineWidth = 3.5; ctx.stroke();

    // Bold black dot eye
    ctx.fillStyle = BLK;
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render(ctx, pose, t, local, env) {
    const era = env.era || B.ERAS[13];
    const paper = K.makeGrainTile('bauhaus-paper', 512, {
      base: WHT,
      dark: 'rgba(20, 20, 20, 0.04)',
      light: 'rgba(255, 255, 255, 0.25)',
      specks: 1200,
      fibers: 60,
      seed: 'bauhaus-offset',
    });

    ctx.save();
    K.fillTiled(ctx, paper, -1100, -40, 3200, 1080);

    // 1. Far parallax (0.4x): Constructivist Red/Yellow/Blue facade & concentric arcs
    ctx.save();
    K.applyParallax(ctx, env, 0.4);
    ctx.fillStyle = BLU; ctx.fillRect(-340, 180, 180, 662);
    ctx.fillStyle = YEL; ctx.fillRect(1040, 260, 260, 140);
    ctx.fillStyle = RED; ctx.fillRect(1040, 420, 120, 422);
    ctx.strokeStyle = BLK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(500, 500, 360, Math.PI, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(500, 500, 290, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    ctx.restore();

    // 2. Midground (1.0x): Clean modular design grid & sans-serif geometric typography
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.14)'; ctx.lineWidth = 1.5;
    for (let x = -1000; x <= 2000; x += 100) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, B.GROUND_Y); ctx.stroke();
    }
    for (let y = 100; y < B.GROUND_Y; y += 100) {
      ctx.beginPath(); ctx.moveTo(-1000, y); ctx.lineTo(2000, y); ctx.stroke();
    }
    ctx.fillStyle = BLK;
    ctx.font = '700 44px "Bahnschrift", "Source Han Sans SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('1919', -220, 285);
    ctx.fillStyle = RED;
    ctx.fillRect(-220, 300, 130, 12);
    ctx.fillStyle = BLK;
    ctx.font = '700 22px "Bahnschrift", sans-serif';
    ctx.fillText('WEIMAR · DESSAU', -220, 336);

    // 3. Crisp uniform black baseline with ruler tick marks!
    ctx.fillStyle = BLK;
    ctx.fillRect(-1000, B.GROUND_Y, 3000, 8);
    for (let x = -1000; x <= 2000; x += 25) {
      const major = x % 100 === 0;
      ctx.fillRect(x, B.GROUND_Y + 8, major ? 3 : 1.5, major ? 28 : 14);
    }

    // 4. Bar 2 GAG: Explode into "Form Follows Function" parts array, snap back on beat local = 4.0!
    let explodeU = 0;
    if (!env.thumbnail) {
      if (local >= 2.0 && local < 2.38) explodeU = K.easeOutCubic((local - 2.0) / 0.38);
      else if (local >= 2.38 && local < 3.68) explodeU = 1.0;
      else if (local >= 3.68 && local < 4.0) explodeU = 1.0 - K.easeInOutCubic((local - 3.68) / 0.32);
    }

    if (explodeU > 0.02) {
      drawBauhausParts(ctx, pose, explodeU, t);
    } else {
      drawBauhausRig(ctx, pose);
    }

    K.drawTitleCard(ctx, env, era, {
      bg: BLK,
      border: BLK,
      accent: YEL,
      text: WHT,
      sub: YEL,
      radius: 0,
      shadow: false,
      zhFont: '"Source Han Sans SC", "Microsoft YaHei", sans-serif',
      enFont: '"Bahnschrift", "Arial", sans-serif',
    });

    ctx.restore();
  }

  P.SCENES = P.SCENES || {};
  P.SCENES['14-bauhaus'] = { id: '14-bauhaus', render };
})(window);
