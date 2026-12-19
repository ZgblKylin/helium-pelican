// Scene 10: 爪哇皮影戏 / Wayang Kulit / 约1800
// Pure deterministic Canvas 2D renderer. Zero Math.random(). Zero external assets.
// Uses quantized 10fps time (env.animLocal) for puppet stop-motion snap.
// ALL bamboo manipulation rods (cempurit) track env.pose horizontally in real time!

const WORLD_MIN_X = -1500;
const WORLD_MAX_X = 2500;
const WORLD_W = WORLD_MAX_X - WORLD_MIN_X;

const PALETTE = {
  screenCore: '#fff1c4',
  screenMid: '#f5e4bc',
  screenWarm: '#e0ad58',
  screenAmber: '#985620',
  screenEdge: '#271209',
  hideEdge: '#1e0d04',
  hideDark: '#361808',
  hideMid: '#5a2b0f',
  hideGlow: '#914f18',
  goldTrim: '#d89a3b',
  brass: '#e8bc54',
  pinhole: '#ffe9a8',
  bamboo: '#3f220c',
  bambooHi: '#9e6828',
  trunkTop: '#5b391a',
  trunkMid: '#2e1a0a',
  trunkDark: '#170b04',
};

function drawPinholeRow(ctx, pts, r, col = PALETTE.pinhole) {
  ctx.fillStyle = col;
  for (let i = 0; i < pts.length; i++) {
    ctx.beginPath();
    ctx.arc(pts[i][0], pts[i][1], r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGununganSilhouette(ctx, cx, baseY, w, h, alpha = 0.42) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.globalAlpha *= alpha;

  // Ornate pointed sacred leaf / mountain silhouette
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(w * 0.16, -h * 0.72, w * 0.56, -h * 0.48, w * 0.48, -h * 0.18);
  ctx.quadraticCurveTo(w * 0.42, -h * 0.04, w * 0.24, 0);
  ctx.lineTo(-w * 0.24, 0);
  ctx.quadraticCurveTo(-w * 0.42, -h * 0.04, -w * 0.48, -h * 0.18);
  ctx.bezierCurveTo(-w * 0.56, -h * 0.48, -w * 0.16, -h * 0.72, 0, -h);
  ctx.closePath();
  ctx.fillStyle = '#5c2d10';
  ctx.fill();
  ctx.strokeStyle = '#9c5c1e';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Central Tree of Life trunk & branching filigree
  ctx.strokeStyle = PALETTE.screenWarm;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.24);
  ctx.lineTo(0, -h * 0.9);
  ctx.stroke();

  for (let tier = 0; tier < 5; tier++) {
    const ty = -h * (0.34 + tier * 0.11);
    const span = w * (0.36 - tier * 0.06);
    ctx.lineWidth = 2.2;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, ty + 14);
      ctx.bezierCurveTo(sgn * span * 0.45, ty + 8, sgn * span * 0.72, ty - 8, sgn * span, ty - 22);
      ctx.stroke();

      // Backlit leaf lacework cutout dots along branch
      ctx.fillStyle = PALETTE.screenCore;
      for (let d = 1; d <= 3; d++) {
        const u = d / 3.4;
        ctx.beginPath();
        ctx.arc(sgn * span * u, ty + 10 - u * 28, 3.8 - tier * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Tiered sacred gateway pavilion cutout at base
  ctx.fillStyle = PALETTE.screenWarm;
  ctx.fillRect(-w * 0.11, -h * 0.22, w * 0.22, h * 0.22);
  ctx.fillStyle = '#4f240b';
  ctx.fillRect(-w * 0.08, -h * 0.18, w * 0.16, h * 0.18);
  ctx.fillStyle = PALETTE.screenCore;
  ctx.beginPath();
  ctx.arc(0, -h * 0.27, w * 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Outer lacy pinhole scallop edge
  ctx.fillStyle = PALETTE.screenCore;
  for (let i = 1; i < 11; i++) {
    const u = i / 11;
    const ey = -h * (0.14 + u * 0.76);
    const ex = Math.sin(u * Math.PI) * w * 0.41;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.0, 0, Math.PI * 2);
    ctx.arc(-ex, ey, 3.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSupportingWayangPuppet(ctx, x, baseY, facing, swayAngle, kind) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.rotate(swayAngle);
  ctx.scale(facing, 1);

  // Subtle translucent shadow puppet standing in side simpingan rack
  ctx.globalAlpha = 0.62;

  // Support bamboo stake pressed into banana trunk
  ctx.strokeStyle = PALETTE.bamboo;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(0, -180);
  ctx.stroke();

  if (kind === 'garuda') {
    // Stylized ornamental Wayang bird silhouette on edge of screen
    ctx.fillStyle = PALETTE.hideDark;
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-48, -120);
    ctx.quadraticCurveTo(-86, -185, -30, -238);
    ctx.quadraticCurveTo(-8, -210, 6, -186);
    ctx.lineTo(28, -225);
    ctx.quadraticCurveTo(46, -245, 76, -238); // sharp wayang beak
    ctx.lineTo(48, -220);
    ctx.quadraticCurveTo(32, -172, 18, -122);
    ctx.quadraticCurveTo(60, -90, 82, -148);
    ctx.quadraticCurveTo(42, -55, -24, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lacy backlit perforations inside Garuda wing
    const dots = [
      [-32, -175], [-20, -195], [-16, -155], [2, -142], [28, -140], [42, -122],
      [22, -212], [0, -110], [-14, -95], [14, -84],
    ];
    drawPinholeRow(ctx, dots, 3.2, PALETTE.pinhole);
  } else {
    // Traditional stylized Wayang court attendant / guardian figure
    ctx.fillStyle = PALETTE.hideDark;
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.6;

    // Ornate curved skirt (dodot)
    ctx.beginPath();
    ctx.moveTo(-30, -20);
    ctx.lineTo(36, -20);
    ctx.quadraticCurveTo(28, -112, 16, -162);
    ctx.lineTo(-16, -162);
    ctx.quadraticCurveTo(-30, -112, -30, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Elongated slender arm angled stiffly outward
    ctx.strokeStyle = PALETTE.hideDark;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -152);
    ctx.lineTo(42, -126);
    ctx.lineTo(66, -172);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(42, -126, 4, 0, Math.PI * 2);
    ctx.stroke();

    // Iconic tiered Wayang crown headdress (gelung) & sharp profile nose
    ctx.fillStyle = PALETTE.hideDark;
    ctx.beginPath();
    ctx.moveTo(-14, -162);
    ctx.lineTo(-22, -218);
    ctx.quadraticCurveTo(-18, -264, 4, -278);
    ctx.quadraticCurveTo(18, -252, 14, -220);
    ctx.lineTo(36, -205); // long sharp noble nose
    ctx.lineTo(14, -195);
    ctx.lineTo(14, -162);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Perforated filigree pinholes across skirt & headdress
    const lace = [
      [-10, -52], [4, -52], [18, -52], [-6, -82], [8, -82], [-2, -112],
      [10, -112], [-4, -142], [-6, -226], [2, -244], [6, -205],
    ];
    drawPinholeRow(ctx, lace, 2.8, PALETTE.pinhole);
  }
  ctx.restore();
}

function drawBananaTrunkBeam(ctx, x0, x1, groundY) {
  ctx.save();
  // Stage bottom wooden support rail below banana log (gedebog)
  const beamTop = groundY - 2;
  const beamH = 74;

  // Curved fibrous banana-trunk body
  const tg = ctx.createLinearGradient(0, beamTop, 0, beamTop + beamH);
  tg.addColorStop(0, PALETTE.trunkTop);
  tg.addColorStop(0.18, '#462910');
  tg.addColorStop(0.62, PALETTE.trunkMid);
  tg.addColorStop(1, PALETTE.trunkDark);
  ctx.fillStyle = tg;
  ctx.fillRect(x0, beamTop, x1 - x0, beamH);

  // Subtle top backlit rim gleam along banana stem where oil lamp grazes it
  ctx.fillStyle = 'rgba(248, 212, 128, 0.36)';
  ctx.fillRect(x0, beamTop, x1 - x0, 4);

  // Organic layered horizontal bark sheath striations
  ctx.strokeStyle = 'rgba(18, 9, 4, 0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const sy = beamTop + 12 + i * 10;
    ctx.beginPath();
    ctx.moveTo(x0, sy);
    for (let sx = x0; sx <= x1; sx += 160) {
      ctx.lineTo(sx, sy + Math.sin(sx * 0.012 + i * 1.4) * 2.2);
    }
    ctx.stroke();
  }

  // Vertical bamboo joint rings along trunk
  for (let sx = Math.floor(x0 / 480) * 480; sx < x1 + 480; sx += 480) {
    ctx.fillStyle = 'rgba(20, 10, 4, 0.35)';
    ctx.fillRect(sx, beamTop, 6, beamH);
    ctx.fillStyle = 'rgba(214, 154, 72, 0.16)';
    ctx.fillRect(sx + 6, beamTop, 2.5, beamH);
  }

  // Carved dark teak box frame (kotak) lower base below gedebog
  ctx.fillStyle = '#120803';
  ctx.fillRect(x0, beamTop + beamH, x1 - x0, 1000 - (beamTop + beamH));
  ctx.fillStyle = PALETTE.goldTrim;
  ctx.fillRect(x0, beamTop + beamH, x1 - x0, 2.5);
  ctx.strokeStyle = 'rgba(216, 154, 59, 0.25)';
  ctx.lineWidth = 1.2;
  for (let px = Math.floor(x0 / 64) * 64; px < x1 + 64; px += 64) {
    ctx.beginPath();
    ctx.moveTo(px + 32, beamTop + beamH + 10);
    ctx.lineTo(px + 52, beamTop + beamH + 26);
    ctx.lineTo(px + 32, beamTop + beamH + 42);
    ctx.lineTo(px + 12, beamTop + beamH + 26);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawWayangRivet(ctx, x, y, r = 4.2) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.pinhole;
  ctx.fill();
  ctx.restore();
}

function drawWayangWheel(ctx, hub, r, angle) {
  ctx.save();
  ctx.translate(hub.x, hub.y);

  // Carved perforated buffalo-hide outer rim
  ctx.beginPath();
  ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 9.5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.hideGlow;
  ctx.lineWidth = 5.4;
  ctx.stroke();

  ctx.save();
  ctx.rotate(angle);
  // Perforated pinhole dots marching around leather tire rim
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.fillStyle = PALETTE.pinhole;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r - 3.5), Math.sin(a) * (r - 3.5), 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Ornate carved S-scroll chakra spoke
    ctx.strokeStyle = PALETTE.hideDark;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.16) * (r * 0.52),
      Math.sin(a + 0.16) * (r * 0.52),
      Math.cos(a) * (r - 8),
      Math.sin(a) * (r - 8)
    );
    ctx.stroke();

    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  // Glowing golden crescent notch marker for unmistakable jerky 10fps wheel rotation!
  ctx.fillStyle = PALETTE.pinhole;
  ctx.beginPath();
  ctx.arc(r - 14, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brass axle pivot rivet
  drawWayangRivet(ctx, 0, 0, 7.2);
  ctx.restore();
}

function drawWayangLeg(ctx, leg, isFar, s, rattleX, rattleY) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const hipX = leg.hip.x + rattleX * 0.4;
  const hipY = leg.hip.y + rattleY * 0.4;
  const ankX = leg.ankle.x + rattleX;
  const ankY = leg.ankle.y + rattleY;
  const ftX = leg.foot.x;
  const ftY = leg.foot.y;

  // Stylized articulated hide leg segments
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 10.5 * s;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY + 5 * s);
  ctx.lineTo(ankX, ankY);
  ctx.lineTo(ftX, ftY - 1 * s);
  ctx.stroke();

  ctx.strokeStyle = isFar ? PALETTE.hideDark : PALETTE.hideMid;
  ctx.lineWidth = 6.8 * s;
  ctx.stroke();

  // Pinhole carve marks along tibia & tarsus
  ctx.fillStyle = PALETTE.pinhole;
  for (const frac of [0.3, 0.55, 0.8]) {
    ctx.beginPath();
    ctx.arc(hipX + (ankX - hipX) * frac, hipY + 5 + (ankY - hipY - 5) * frac, 1.5 * s, 0, Math.PI * 2);
    ctx.arc(ankX + (ftX - ankX) * frac, ankY + (ftY - ankY) * frac, 1.3 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized sharp-clawed Wayang foot silhouette
  ctx.beginPath();
  ctx.moveTo(ftX - 11 * s, ftY + 2 * s);
  ctx.quadraticCurveTo(ftX, ftY - 8 * s, ftX + 16 * s, ftY + 1 * s);
  ctx.lineTo(ftX + 6 * s, ftY + 5 * s);
  ctx.closePath();
  ctx.fillStyle = isFar ? PALETTE.hideDark : PALETTE.hideMid;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Brass pivot rivets at ankle, hip, and foot
  drawWayangRivet(ctx, ankX, ankY, 4.4 * s);
  drawWayangRivet(ctx, ftX, ftY, 3.3 * s);
  ctx.restore();
}

function drawTrackingBambooRods(ctx, qPose, animLocal, groundY, gongPulse) {
  const b = qPose.bike;
  const p = qPose.pelican;

  // ALL bamboo manipulation rods (cempurit) strictly track the moving puppet joints horizontally!
  // rodBottomX = joint.x + slightSway — NEVER fixed to a world background coordinate!
  const beamSocketY = groundY + 46;
  const rodDefs = [
    {
      name: 'torso_gapit',
      topX: p.belly.x - 4,
      topY: p.belly.y + 4,
      sway: Math.sin(animLocal * 4.4) * 3.2,
      w: 5.4,
      main: true,
    },
    {
      name: 'beak_head',
      topX: p.beakMidTop.x - 6,
      topY: p.beakMidTop.y + 10,
      sway: Math.sin(animLocal * 6.0 + 1.1) * 5.2,
      w: 3.1,
      main: false,
    },
    {
      name: 'wing_elbow',
      topX: p.wingRight.elbow.x + 2,
      topY: p.wingRight.elbow.y + 2,
      sway: Math.sin(animLocal * 5.3 + 2.2) * 4.0,
      w: 3.0,
      main: false,
    },
    {
      name: 'pedal_right',
      topX: b.pedalRight.x,
      topY: b.pedalRight.y + 1,
      sway: Math.sin(animLocal * 7.2 + 0.5) * 4.4,
      w: 2.7,
      main: false,
    },
    {
      name: 'tail_rear',
      topX: p.tailBase.x - 10,
      topY: p.tailBase.y + 4,
      sway: Math.cos(animLocal * 4.8 + 1.8) * 3.6,
      w: 2.8,
      main: false,
    },
  ];

  // Draw percussive gong/knock resonance rings radiating from tracking sockets during Bar 2
  if (gongPulse > 0.02) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const rPhase = (gongPulse + i * 0.31) % 1;
      const alpha = (1 - rPhase) * 0.48;
      ctx.strokeStyle = `rgba(255, 224, 134, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.6 - rPhase * 1.4;
      ctx.beginPath();
      ctx.ellipse(rodDefs[0].topX + rodDefs[0].sway, beamSocketY - 8, 22 + rPhase * 190, 8 + rPhase * 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const rod of rodDefs) {
    const botX = rod.topX + rod.sway;
    const ctrlX = (rod.topX + botX) * 0.5 + rod.sway * 0.65;
    const ctrlY = (rod.topY + beamSocketY) * 0.5;

    ctx.save();
    // Soft sliding socket notch carved along banana-trunk beam at rodBottomX
    ctx.fillStyle = PALETTE.trunkDark;
    ctx.beginPath();
    ctx.ellipse(botX, beamSocketY, rod.w * 2.1, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 200, 108, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Subtle translucent slender bamboo rod shadow curving slightly under puppet tension
    ctx.strokeStyle = PALETTE.bamboo;
    ctx.lineWidth = rod.w + 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rod.topX, rod.topY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, botX, beamSocketY + 42);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.bambooHi;
    ctx.lineWidth = Math.max(1.0, rod.w * 0.34);
    ctx.stroke();

    // Tiny carved bamboo node rings along the shaft
    for (const frac of [0.35, 0.68]) {
      const nx = (1 - frac) * (1 - frac) * rod.topX + 2 * (1 - frac) * frac * ctrlX + frac * frac * botX;
      const ny = (1 - frac) * (1 - frac) * rod.topY + 2 * (1 - frac) * frac * ctrlY + frac * frac * (beamSocketY + 42);
      ctx.fillStyle = PALETTE.hideEdge;
      ctx.fillRect(nx - rod.w * 0.75, ny - 1.5, rod.w * 1.5, 3);
    }

    // Small brass horn clamp sleeve at rod-top joint
    drawWayangRivet(ctx, rod.topX, rod.topY, rod.main ? 4.8 : 3.4);

    // Subtle dalang hand silhouette gripping the main central spine handle below beam
    if (rod.main) {
      ctx.fillStyle = 'rgba(18, 8, 3, 0.7)';
      ctx.beginPath();
      ctx.ellipse(botX, beamSocketY + 34, 11, 14, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawWayangPelicanBike(ctx, qPose, animLocal, groundY, gongPulse) {
  const s = qPose.bodyScale ?? 1;
  const b = qPose.bike;
  const p = qPose.pelican;

  ctx.save();

  // Quantized 10fps puppet micro-rattle on internal joints
  const rattleX = Math.sin(animLocal * 37.3) * 1.1;
  const rattleY = Math.cos(animLocal * 43.1) * 1.1;

  // 1. Subtle soft translucent shadow onto the banana-trunk top rim
  ctx.save();
  ctx.fillStyle = 'rgba(20, 8, 2, 0.5)';
  ctx.beginPath();
  ctx.ellipse(
    (qPose.rearContact.x + qPose.frontContact.x) * 0.5,
    groundY + 2,
    98 * s,
    7 * s,
    qPose.slopeAngle,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // 2. Bamboo control rods mounted behind/aligned with the buffalo-hide puppet
  drawTrackingBambooRods(ctx, qPose, animLocal, groundY, gongPulse);

  // 3. Far pedal & leg
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalLeft.x, b.pedalLeft.y);
  ctx.stroke();
  drawWayangLeg(ctx, p.legLeft, true, s, -rattleX * 0.7, rattleY * 0.7);

  // 4. Far wing
  ctx.beginPath();
  ctx.moveTo(p.wingLeft.shoulder.x, p.wingLeft.shoulder.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x + 8 * s, p.wingLeft.elbow.y - 6 * s, p.wingLeft.hand.x, p.wingLeft.hand.y);
  ctx.quadraticCurveTo(p.wingLeft.elbow.x - 4 * s, p.wingLeft.elbow.y + 8 * s, p.wingLeft.shoulder.x - 8 * s, p.wingLeft.shoulder.y + 12 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.hideDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // 5. Lacy chakra-style perforated wheels (jerky 10fps rotation!)
  drawWayangWheel(ctx, b.rearHub, qPose.wheelR, qPose.wheelAngle);
  drawWayangWheel(ctx, b.frontHub, qPose.wheelR, qPose.wheelAngle);

  // 6. Perforated hide bicycle frame with scrollwork spandrels
  const drawHideTube = (a, c, w) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.hideEdge;
    ctx.lineWidth = (w + 3.4) * s;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.hideMid;
    ctx.lineWidth = w * s;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 0.9 * s;
    ctx.stroke();
  };

  // Ornate carved chainring disc with pinhole ring
  ctx.beginPath();
  ctx.arc(b.bb.x, b.bb.y, 15 * s, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.hideDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = qPose.crankAngle + (i / 8) * Math.PI * 2;
    ctx.fillStyle = PALETTE.pinhole;
    ctx.beginPath();
    ctx.arc(b.bb.x + Math.cos(a) * 9.5 * s, b.bb.y + Math.sin(a) * 9.5 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHideTube(b.rearHub, b.bb, 4.6);
  drawHideTube(b.rearHub, b.seatCluster, 4.2);
  drawHideTube(b.bb, b.seatCluster, 5.4);
  drawHideTube(b.seatCluster, b.headTop, 5.0);
  drawHideTube(b.bb, b.headBottom, 5.6);
  drawHideTube(b.headTop, b.headBottom, 6.2);
  drawHideTube(b.headBottom, b.frontHub, 5.0);

  // Brass rivets on bicycle joints
  drawWayangRivet(ctx, b.bb.x, b.bb.y, 4.5 * s);
  drawWayangRivet(ctx, b.seatCluster.x, b.seatCluster.y, 3.6 * s);
  drawWayangRivet(ctx, b.headTop.x, b.headTop.y, 3.6 * s);

  // Seatpost, stem, and Javanese-swept curved handlebars
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 6.2 * s;
  ctx.beginPath();
  ctx.moveTo(b.seatCluster.x, b.seatCluster.y);
  ctx.lineTo(b.seatPostTop.x, b.seatPostTop.y);
  ctx.moveTo(b.headTop.x, b.headTop.y);
  ctx.lineTo(b.stemTop.x, b.stemTop.y);
  ctx.quadraticCurveTo(b.stemTop.x - 10 * s, b.stemTop.y - 6 * s, b.handlebarGrip.x, b.handlebarGrip.y);
  ctx.lineTo(b.handlebarTip.x - 5 * s, b.handlebarTip.y - 6 * s);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();

  // Carved hide saddle
  ctx.beginPath();
  ctx.moveTo(b.saddleRear.x - 4 * s, b.saddleRear.y - 2 * s);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y - 5 * s, b.saddleFront.x + 2 * s, b.saddleFront.y);
  ctx.quadraticCurveTo(b.saddleMid.x, b.saddleMid.y + 10 * s, b.saddleRear.x + 2 * s, b.saddleRear.y + 7 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.hideDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  // 7. Perforated serrated tail fan
  for (let i = 0; i < p.tailFeathers.length; i++) {
    const tip = p.tailFeathers[i];
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 12 * s, p.tailBase.y + (i - 1.5) * 4.5 * s);
    ctx.quadraticCurveTo(
      (p.tailBase.x + tip.x) * 0.5,
      (p.tailBase.y + tip.y) * 0.5 - 5 * s,
      tip.x - 6 * s,
      tip.y - 2 * s
    );
    ctx.quadraticCurveTo(
      (p.tailBase.x + tip.x) * 0.45,
      (p.tailBase.y + tip.y) * 0.45 + 7 * s,
      p.tailBase.x + 8 * s,
      p.tailBase.y + (i - 1.5) * 5.2 * s + 6 * s
    );
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? PALETTE.hideDark : PALETTE.hideMid;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.15 * s;
    ctx.stroke();

    // Glowing backlit perforation along each tail plume
    ctx.fillStyle = PALETTE.pinhole;
    ctx.beginPath();
    ctx.arc(p.tailBase.x * 0.42 + tip.x * 0.58, p.tailBase.y * 0.42 + tip.y * 0.58, 2.0 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Stylized elongated buffalo-hide Wayang pelican body, neck & sharp-beak head
  const headSnapY = gongPulse > 0 ? -Math.sin(gongPulse * Math.PI * 4) * 3.5 : 0;

  ctx.beginPath();
  ctx.moveTo(p.tailBase.x + 2 * s, p.tailBase.y + 4 * s);
  ctx.bezierCurveTo(
    p.back.x - 10 * s, p.back.y - 4 * s,
    p.shoulder.x - 8 * s, p.shoulder.y - 8 * s,
    p.neckBase.x - 8 * s, p.neckBase.y - 6 * s
  );
  // Gracefully elongated angular S-neck
  ctx.bezierCurveTo(
    p.neckMid.x - 24 * s, p.neckMid.y + 12 * s,
    p.head.x - 20 * s, p.head.y + 2 * s + headSnapY,
    p.crown.x - 5 * s, p.crown.y + 1 * s + headSnapY
  );
  ctx.quadraticCurveTo(p.head.x + 10 * s, p.crown.y - 3 * s + headSnapY, p.beakBaseTop.x, p.beakBaseTop.y + headSnapY);
  ctx.lineTo(p.beakBaseBottom.x, p.beakBaseBottom.y + headSnapY);
  ctx.bezierCurveTo(
    p.neckMid.x + 10 * s, p.neckMid.y - 4 * s,
    p.breast.x + 20 * s, p.breast.y - 14 * s,
    p.breast.x + 11 * s, p.breast.y + 8 * s
  );
  ctx.bezierCurveTo(
    p.breast.x + 4 * s, p.belly.y + 17 * s,
    p.pelvis.x + 6 * s, p.belly.y + 19 * s,
    p.tailBase.x + 2 * s, p.tailBase.y + 4 * s
  );
  ctx.closePath();

  const hideGrad = ctx.createLinearGradient(p.back.x, p.crown.y, p.breast.x + 18, p.belly.y + 16);
  hideGrad.addColorStop(0, PALETTE.hideGlow);
  hideGrad.addColorStop(0.45, PALETTE.hideMid);
  hideGrad.addColorStop(1, PALETTE.hideDark);
  ctx.fillStyle = hideGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.65 * s;
  ctx.stroke();

  // Intricate backlit lacework pinhole patterns carved across torso & S-neck!
  const torsoDots = [
    [p.belly.x - 16, p.belly.y - 10],
    [p.belly.x - 6, p.belly.y - 14],
    [p.belly.x + 6, p.belly.y - 12],
    [p.belly.x - 12, p.belly.y + 2],
    [p.belly.x, p.belly.y],
    [p.belly.x + 12, p.belly.y - 2],
    [p.breast.x - 2, p.breast.y - 2],
    [p.breast.x - 10, p.breast.y + 6],
    [p.neckMid.x - 2, p.neckMid.y + 6],
    [p.neckMid.x + 2, p.neckMid.y - 6],
    [p.neckMid.x + 6, p.neckMid.y - 18],
  ];
  drawPinholeRow(ctx, torsoDots, 2.2 * s, PALETTE.pinhole);

  // Ornamental Javanese carved scalloped crown crest plumes (gelung)
  for (let i = 0; i < 3; i++) {
    const ct = p.crestTips[i];
    ctx.beginPath();
    ctx.moveTo(p.crown.x - 2 * s, p.crown.y + 2 * s + headSnapY);
    ctx.quadraticCurveTo(p.crown.x - 14 * s, ct.y - 8 * s + headSnapY, ct.x - 10 * s, ct.y + headSnapY);
    ctx.quadraticCurveTo(p.crown.x - 6 * s, ct.y + 6 * s + headSnapY, p.crown.x - 4 * s, p.crown.y + 7 * s + headSnapY);
    ctx.closePath();
    ctx.fillStyle = PALETTE.hideDark;
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldTrim;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Translucent amber perforated lacework gular pouch
  ctx.beginPath();
  ctx.moveTo(p.beakBaseBottom.x, p.beakBaseBottom.y + headSnapY);
  ctx.lineTo(p.beakTip.x + 8 * s, p.beakTip.y + 1 * s + headSnapY);
  ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 4 * s + headSnapY, p.pouchMid.x, p.pouchMid.y + 8 * s + headSnapY);
  ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 4 * s + headSnapY, p.beakBaseBottom.x, p.beakBaseBottom.y + headSnapY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(176, 98, 28, 0.84)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.45 * s;
  ctx.stroke();

  // Diamond lacework cutouts letting oil-lamp glow shine right through the pouch!
  ctx.fillStyle = PALETTE.pinhole;
  for (let i = 0; i < 6; i++) {
    const px = p.beakBaseBottom.x + 12 + i * 10;
    const py = p.beakBaseBottom.y + 9 + Math.sin((i / 5) * Math.PI) * 14 + headSnapY;
    ctx.beginPath();
    ctx.moveTo(px, py - 3.6);
    ctx.lineTo(px + 2.8, py);
    ctx.lineTo(px, py + 3.6);
    ctx.lineTo(px - 2.8, py);
    ctx.closePath();
    ctx.fill();
  }

  // Elongated razor-sharp stylized Wayang beak profile
  ctx.beginPath();
  ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y + headSnapY);
  ctx.quadraticCurveTo(p.beakMidTop.x, p.beakMidTop.y - 2 * s + headSnapY, p.beakTip.x + 14 * s, p.beakTip.y - 1 * s + headSnapY);
  ctx.lineTo(p.beakNail.x + 12 * s, p.beakNail.y + 2 * s + headSnapY);
  ctx.quadraticCurveTo(p.beakTip.x - 4 * s, p.beakTip.y + 4 * s + headSnapY, p.beakBaseBottom.x, p.beakBaseBottom.y + headSnapY);
  ctx.closePath();
  ctx.fillStyle = PALETTE.hideDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.45 * s;
  ctx.stroke();

  // Perforated beak spine ridge dots
  for (let i = 1; i <= 5; i++) {
    const u = i / 6;
    ctx.fillStyle = PALETTE.pinhole;
    ctx.beginPath();
    ctx.arc(
      p.beakBaseTop.x + (p.beakTip.x + 8 - p.beakBaseTop.x) * u,
      p.beakBaseTop.y + (p.beakTip.y - p.beakBaseTop.y) * u + 3 + headSnapY,
      1.6 * s,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Glowing iconic slit almond Wayang eye
  ctx.fillStyle = PALETTE.pinhole;
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 1.3 * s;
  ctx.beginPath();
  ctx.ellipse(p.eye.x, p.eye.y + headSnapY, 5.6 * s, 2.5 * s, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.hideEdge;
  ctx.beginPath();
  ctx.arc(p.pupil.x, p.pupil.y + headSnapY, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Articulated near wing with perforated scrollwork & brass pivot rivets
  ctx.beginPath();
  ctx.moveTo(p.wingRight.shoulder.x - 16 * s, p.wingRight.shoulder.y + 2 * s);
  ctx.quadraticCurveTo(p.wingRight.elbow.x + 6 * s, p.wingRight.elbow.y - 10 * s, p.wingRight.hand.x + 2 * s, p.wingRight.hand.y);
  ctx.quadraticCurveTo(p.wingRight.elbow.x - 14 * s, p.wingRight.elbow.y + 18 * s, p.tailBase.x + 18 * s, p.tailBase.y + 2 * s);
  ctx.closePath();
  ctx.fillStyle = PALETTE.hideDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldTrim;
  ctx.lineWidth = 1.5 * s;
  ctx.stroke();

  // Intricate glowing backlit feather lacework cutouts on near wing
  ctx.strokeStyle = PALETTE.pinhole;
  ctx.lineWidth = 1.45 * s;
  for (let i = 0; i < 4; i++) {
    const u = i / 3;
    ctx.beginPath();
    ctx.moveTo(p.wingRight.shoulder.x - 8 + u * 14, p.wingRight.shoulder.y + 4 + u * 5);
    ctx.quadraticCurveTo(p.wingRight.elbow.x - 12 + u * 12, p.wingRight.elbow.y + 6, p.wingRight.hand.x - 26 + u * 18, p.wingRight.hand.y + 2);
    ctx.stroke();
  }
  drawPinholeRow(
    ctx,
    [
      [p.wingRight.elbow.x - 14, p.wingRight.elbow.y - 6],
      [p.wingRight.elbow.x - 6, p.wingRight.elbow.y],
      [p.wingRight.elbow.x + 2, p.wingRight.elbow.y + 4],
    ],
    2.1 * s,
    PALETTE.pinhole
  );

  // Brass pivot rivets at all key Wayang joints!
  drawWayangRivet(ctx, p.neckBase.x, p.neckBase.y, 4.3 * s);
  drawWayangRivet(ctx, p.neckMid.x, p.neckMid.y, 3.6 * s);
  drawWayangRivet(ctx, p.wingRight.shoulder.x, p.wingRight.shoulder.y, 4.8 * s);
  drawWayangRivet(ctx, p.wingRight.elbow.x, p.wingRight.elbow.y, 4.2 * s);
  drawWayangRivet(ctx, p.hipNear.x, p.hipNear.y, 4.4 * s);

  // Near crank, pedal, and articulated hide leg
  ctx.strokeStyle = PALETTE.hideEdge;
  ctx.lineWidth = 6.2 * s;
  ctx.beginPath();
  ctx.moveTo(b.bb.x, b.bb.y);
  ctx.lineTo(b.pedalRight.x, b.pedalRight.y);
  ctx.stroke();
  drawWayangLeg(ctx, p.legRight, false, s, rattleX, rattleY);

  ctx.restore();
}

function drawWayangTitlePlaque(ctx, env) {
  ctx.save();
  ctx.translate(-env.scrollDx, 0);
  const x = env.minX + 44;
  const y = 52;
  const w = 312;
  const h = 104;

  // Soft amber shadow halo
  ctx.fillStyle = 'rgba(18, 8, 2, 0.42)';
  ctx.fillRect(x + 4, y + 5, w, h);

  // Carved dark leather/brass plaque with stepped Javanese corners
  ctx.beginPath();
  ctx.moveTo(x + 12, y);
  ctx.lineTo(x + w - 12, y);
  ctx.lineTo(x + w, y + 12);
  ctx.lineTo(x + w, y + h - 12);
  ctx.lineTo(x + w - 12, y + h);
  ctx.lineTo(x + 12, y + h);
  ctx.lineTo(x, y + h - 12);
  ctx.lineTo(x, y + 12);
  ctx.closePath();
  ctx.fillStyle = 'rgba(30, 14, 6, 0.9)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 188, 84, 0.48)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);

  // Backlit corner pinhole rivets
  drawPinholeRow(
    ctx,
    [
      [x + 14, y + 14],
      [x + w - 14, y + 14],
      [x + 14, y + h - 14],
      [x + w - 14, y + h - 14],
    ],
    2.6,
    PALETTE.pinhole
  );

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 15px "Segoe UI", Georgia, serif';
  ctx.fillStyle = PALETTE.brass;
  ctx.fillText('10 · 约1800', x + 26, y + 16);

  ctx.font = '700 31px "Microsoft YaHei", "SimSun", "KaiTi", serif';
  ctx.fillStyle = PALETTE.screenCore;
  ctx.fillText('爪哇皮影戏', x + 26, y + 36);

  ctx.font = '500 17px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.screenWarm;
  ctx.fillText('Wayang Kulit', x + 26, y + 72);
  ctx.restore();
}

export default {
  id: 'wayang',
  index: 10,
  zh: '爪哇皮影戏',
  en: 'Wayang Kulit',
  era: '约1800',

  // Supply quantized wheel & crank angle overrides so env.pose itself snaps at 10fps mid-scene
  // while blending smoothly back to continuous at frame crossings (local = 0 and 6).
  getPoseOpts(t, local, env) {
    const animLocal = env?.animLocal ?? local;
    const qT = t + (animLocal - local);
    const wheelR = env?.rig?.WHEEL_R ?? 56;
    const scrollSpeed = env?.scrollSpeed ?? (16000 / 9 / 6);
    return {
      wheelAngleOverride: qT * (scrollSpeed / wheelR),
      crankAngleOverride: qT * (Math.PI * 2),
    };
  },

  render(ctx, env) {
    const { kit, rig, local, animLocal, groundY, pose } = env;
    const safeAnimLocal = animLocal ?? local;
    const qT = env.t + (safeAnimLocal - local);

    // Recompute puppet pose from quantized animLocal so breath/bob/pouch/legs/wheels ALL snap at 10fps,
    // aligned identically to env.pose's horizontal tracking position!
    const qPose = rig.computePose(qT, {
      centerX: env.centerX,
      groundY,
    });
    const trackDx = (pose?.centerX ?? env.centerX) - env.centerX;
    rig.setPoseShiftX(qPose, trackDx);

    // 1. Warm backlit stretched cotton screen (kelir) with deterministic flickering blencong oil lamp!
    const flicker =
      1 +
      Math.sin(local * 13.7) * 0.03 +
      Math.sin(local * 29.3 + 1.2) * 0.018 +
      Math.cos(local * 7.1) * 0.014;

    ctx.fillStyle = PALETTE.screenMid;
    ctx.fillRect(WORLD_MIN_X, 0, WORLD_W, 1000);

    // Soft cotton weave fiber texture
    if (typeof document !== 'undefined' || typeof OffscreenCanvas !== 'undefined') {
      const cloth = kit.createSilkTexture(512, 512, {
        seed: 1010,
        baseColor: '#f5e4bc',
      });
      kit.tileTexture(ctx, cloth, WORLD_MIN_X, 0, WORLD_W, groundY + 12, 0.34, 0, 0);
    }

    // Glowing radial oil lamp backlight centered behind the moving hero silhouette
    const lampX = (pose?.centerX ?? env.centerX) + Math.sin(local * 5.7) * 6;
    const lampY = 560 + Math.cos(local * 4.9) * 5;
    const lampGrad = ctx.createRadialGradient(lampX, lampY, 24, lampX, lampY, 1020 * flicker);
    lampGrad.addColorStop(0, PALETTE.screenCore);
    lampGrad.addColorStop(0.24, PALETTE.screenMid);
    lampGrad.addColorStop(0.56, PALETTE.screenWarm);
    lampGrad.addColorStop(0.84, PALETTE.screenAmber);
    lampGrad.addColorStop(1, PALETTE.screenEdge);
    ctx.fillStyle = lampGrad;
    ctx.fillRect(WORLD_MIN_X, 0, WORLD_W, groundY + 12);

    // Upper dark batik valance shadow strip framing top of cotton screen
    ctx.fillStyle = 'rgba(28, 13, 5, 0.85)';
    ctx.fillRect(WORLD_MIN_X, 0, WORLD_W, 30);
    ctx.fillStyle = PALETTE.goldTrim;
    ctx.fillRect(WORLD_MIN_X, 28, WORLD_W, 2);

    // 2. Far parallax (0.38x): lacy shadow-puppet Tree of Life (Gunungan) silhouettes behind the screen
    kit.drawParallaxLayer(
      ctx,
      env,
      0.38,
      (pCtx, b) => {
        const gStep = 640;
        const startX = Math.floor((b.minX - 200) / gStep) * gStep;
        for (let gx = startX; gx < b.maxX + 200; gx += gStep) {
          const idx = Math.round(gx / gStep);
          const cx = gx + gStep * 0.5;
          const sway = Math.sin(local * 0.7 + idx * 1.6) * 0.015;
          pCtx.save();
          pCtx.translate(cx, groundY + 10);
          pCtx.rotate(sway);
          drawGununganSilhouette(pCtx, 0, 0, 310 + (idx & 1) * 44, 590 + (idx & 1) * 55, 0.28);
          pCtx.restore();
        }
      },
      { bleed: 260 }
    );

    // Bar 2 gamelan knock / gong resonance envelope (peaks on strong beats local ~ 2.0..4.0s)
    const bar2In = kit.smoothstep(1.9, 2.08, local);
    const bar2Out = 1 - kit.smoothstep(3.85, 4.15, local);
    const gongBeat = ((safeAnimLocal * 2) % 1);
    const gongPulse = bar2In * bar2Out > 0.05 ? Math.max(0.05, gongBeat) * bar2In * bar2Out : 0;

    // 3. Midground (1.0x world-locked): ornate carved shadow-puppet supporting figures at wing bays
    const wingStep = 940;
    const baseCenter = 500;
    for (let k = -2; k <= 2; k++) {
      const bayX = baseCenter + k * wingStep;
      const swayL = Math.sin(safeAnimLocal * 2.1 + k) * 0.025;
      const swayR = Math.cos(safeAnimLocal * 1.9 + k * 1.3) * 0.025;
      drawSupportingWayangPuppet(ctx, bayX - 365, groundY - 2, 1, swayL, k % 2 === 0 ? 'guardian' : 'garuda');
      drawSupportingWayangPuppet(ctx, bayX + 365, groundY - 2, -1, swayR, k % 2 === 0 ? 'garuda' : 'guardian');
    }

    // Subtle floating oil-lamp dust motes across the glowing cotton screen
    const rng = kit.rngFrom(1042);
    ctx.fillStyle = 'rgba(255, 240, 190, 0.42)';
    for (let i = 0; i < 38; i++) {
      const mx = WORLD_MIN_X + rng.float(0, WORLD_W);
      const my = rng.float(60, groundY - 40) + Math.sin(local * 1.1 + i) * 14;
      const mr = rng.float(1.2, 2.8);
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Ground (GROUND_Y = 842): wooden stage-edge banana-trunk beam (gedebog)
    drawBananaTrunkBeam(ctx, WORLD_MIN_X, WORLD_MAX_X, groundY);

    // 5. Hero carved buffalo-hide pelican & bike + tracking bamboo manipulation rods!
    drawWayangPelicanBike(ctx, qPose, safeAnimLocal, groundY, gongPulse);

    // 6. Soft deterministic vignette anchored on screen-space viewport edges (inside split clip)
    ctx.save();
    ctx.translate(-env.scrollDx, 0);
    const vig = ctx.createRadialGradient(500, 480, 440, 500, 500, 1180);
    vig.addColorStop(0, 'rgba(30, 12, 4, 0)');
    vig.addColorStop(1, 'rgba(20, 8, 2, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(env.minX - 20, 0, env.maxX - env.minX + 40, 1000);
    ctx.restore();

    // 7. Carved brass/shadow title plaque
    drawWayangTitlePlaque(ctx, env);
  },
};
