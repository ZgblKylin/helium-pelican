(function (root) {
  'use strict';

  const P = (root.Pelican = root.Pelican || {});
  const B = P.BEAT;

  // High-precision parametric 2D IK skeleton for a White Pelican riding a modern bicycle.
  // Anchor: centered horizontally around x = 500, tires resting on GROUND_Y = 842.
  // Includes:
  //   - Front & rear spoked wheels (16 spokes, exact zero-slip rotation angle)
  //   - Diamond bicycle frame, fork, chainstay, seatstay, seatpost, saddle
  //   - Drop/commuter handlebar stem, bar & grips
  //   - Crankset, chainring, pedals (1 rev per 2 beats = 1.0s), chain upper/lower tangents
  //   - Pelican: avian reverse-joint legs (hip -> femur -> knee/ankle-joint bent forward/backward accurately!)
  //     solved with exact 2-bone analytical IK so webbed feet ALWAYS stay locked onto pedals!
  //   - Tail feathers (pose.tail), plump body, layered wing (flapping gently with pedal cadence),
  //     graceful S-curve neck, head, crest, eye, long upper mandible, hooked tip, elastic gular pouch!
  //
  // Also exposes setPoseShiftX(pose, dx) using a WeakSet so shared point objects are NEVER double-shifted!

  const BASE_X = B.SCREEN_CENTER_X; // 500
  const GROUND_Y = B.GROUND_Y; // 842
  const WHEEL_R = B.WHEEL_R; // 68

  // Standard 2-bone inverse kinematics solver
  // bendSign: +1 or -1 chooses knee bend side relative to hip->foot vector
  function solveIK(ax, ay, bx, by, L1, L2, bendSign) {
    const dx = bx - ax;
    const dy = by - ay;
    const rawD = Math.hypot(dx, dy) || 0.0001;
    const maxD = L1 + L2 - 0.05;
    const minD = Math.abs(L1 - L2) + 0.05;
    const d = Math.max(minD, Math.min(maxD, rawD));
    const baseA = Math.atan2(dy, dx);
    const cosA = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
    const clampedCos = Math.max(-1, Math.min(1, cosA));
    const angOffset = Math.acos(clampedCos);
    const jAngle = baseA + bendSign * angOffset;
    return {
      x: ax + Math.cos(jAngle) * L1,
      y: ay + Math.sin(jAngle) * L1,
    };
  }

  function pt(x, y) {
    return { x, y };
  }

  function computePose(t, opts) {
    const o = opts || {};
    const crankAngle = o.crankAngle != null ? o.crankAngle : B.crankAngleAt(t);
    const wheelAngle = o.wheelAngle != null ? o.wheelAngle : B.wheelAngleAt(t);
    const scale = o.scale == null ? 1 : o.scale;
    const liftY = o.liftY || 0;
    const pitch = o.pitch || 0; // radians around bike center (positive = nose down)

    // Subtle pedaling cadence bob (twice per pedal rev — each downstroke lifts rider slightly)
    const bob = Math.sin(crankAngle * 2 - Math.PI * 0.45) * 4.5 * (o.bobScale == null ? 1 : o.bobScale);
    const lean = Math.sin(crankAngle) * 0.028 * (o.leanScale == null ? 1 : o.leanScale);
    const pouchBounce = Math.sin(crankAngle * 2 - 1.1) * 8.5 + Math.cos(crankAngle * 4) * 1.5;

    // Bike geometry in local un-shifted coordinates anchored at (BASE_X, GROUND_Y)
    const rearHub = pt(BASE_X - 122, GROUND_Y - WHEEL_R);
    const frontHub = pt(BASE_X + 126, GROUND_Y - WHEEL_R);
    const bb = pt(BASE_X - 14, GROUND_Y - WHEEL_R + 10); // Bottom bracket
    const seatCluster = pt(BASE_X - 58, GROUND_Y - 196);
    const headTop = pt(BASE_X + 80, GROUND_Y - 216);
    const headBottom = pt(BASE_X + 94, GROUND_Y - 166);
    const saddle = pt(BASE_X - 66, GROUND_Y - 226);
    const stemTop = pt(BASE_X + 74, GROUND_Y - 262);
    const barGrip = pt(BASE_X + 96, GROUND_Y - 252);
    const barDrop = pt(BASE_X + 108, GROUND_Y - 226);

    const crankR = 36;
    const rearCogR = 12;
    const chainringR = 23;

    // Pedals (left/right 180 deg out of phase)
    const pNear = pt(
      bb.x + Math.cos(crankAngle) * crankR,
      bb.y + Math.sin(crankAngle) * crankR
    );
    const pFar = pt(
      bb.x + Math.cos(crankAngle + Math.PI) * crankR,
      bb.y + Math.sin(crankAngle + Math.PI) * crankR
    );

    // Pelican hip sits on saddle with slight pedaling bob
    const hip = pt(saddle.x + 8, saddle.y - 10 + bob * 0.7);

    // Bird-like reverse-joint legs:
    // Upper visible segment = tibiotarsus angled forward-down; lower segment = tarsometatarsus angled to pedal!
    // In 2D side profile facing right, bendSign = -1 puts the intertarsal ("knee-look") joint forward-up or +1 backward!
    // Real cycling pelicans facing right have their knee bend forward (bendSign = -1 puts hip->knee going forward-down,
    // knee->foot going down-backwards toward pedal — visually unmistakably bird-like AND mechanically crisp!).
    // Wait: check angle signs in canvas (+y is down!):
    // hip = (442, 606), pedal = (486, 784) -> dx=+44, dy=+178 -> baseA ≈ +1.33 rad (down-right).
    // baseA - angOffset rotates COUNTER-CLOCKWISE = MORE RIGHT/UP (forward knees!).
    // baseA + angOffset rotates CLOCKWISE = LEFT/DOWN (backward/avian heel bend!).
    // A bird's visible knee-like intertarsal ankle bends BACKWARD (+1) while sitting tucked forward:
    // let's compute hip->knee->ankle->foot or crisp avian 2-bone IK bending backward (like real wading birds!)
    // Actually let's check both visually later: bendSign = -1 bends knee forward toward handlebar (classic readable cycling posture),
    // bendSign = +1 bends backward (authentic avian intertarsal angle).
    // Let's provide exact 3-joint avian leg: hip -> knee(forward, tucked) -> hock/ankle(reverse joint bending back!) -> webbed foot on pedal!
    // Even better: solve thigh/tibiotarsus with slight forward tuck to hock & tarsometatarsus cleanly onto pedal!
    const L1 = 104;
    const L2 = 106;
    // Slight forward shift so thigh exits breast cleanly; intertarsal joint bends backward (+1) for authentic avian reverse joint
    const hockNear = solveIK(hip.x, hip.y, pNear.x, pNear.y, L1, L2, +1);
    const hockFar = solveIK(hip.x + 8, hip.y + 4, pFar.x, pFar.y, L1, L2, +1);
    // Mid-thigh hint (for scenes drawing feathered drumstick)
    const kneeHintNear = pt(
      hip.x * 0.5 + hockNear.x * 0.5 + 22,
      hip.y * 0.5 + hockNear.y * 0.5 - 6
    );
    const kneeHintFar = pt(
      (hip.x + 8) * 0.5 + hockFar.x * 0.5 + 22,
      (hip.y + 4) * 0.5 + hockFar.y * 0.5 - 6
    );

    // Webbed foot orientation (stays nearly horizontal, rocking slightly with crank)
    const footAngleNear = Math.sin(crankAngle) * 0.16;
    const footAngleFar = Math.sin(crankAngle + Math.PI) * 0.16;

    // Torso & posture (slightly leaned forward reaching handlebar with wingtip!)
    const torso = pt(hip.x + 22, hip.y - 60 + bob * 0.85);
    const shoulder = pt(torso.x + 30, torso.y - 24 + Math.sin(crankAngle * 2) * 2.5);
    const breast = pt(torso.x + 56, torso.y + 10);
    const tailBase = pt(hip.x - 42, hip.y - 16 + bob * 0.65);
    const tailTip = pt(tailBase.x - 52, tailBase.y - 14 + Math.sin(crankAngle * 2 + 0.8) * 6);
    const tailUpper = pt(tailBase.x - 46, tailBase.y - 30 + Math.sin(crankAngle * 2 + 0.5) * 5);
    const tailLower = pt(tailBase.x - 44, tailBase.y + 4 + Math.sin(crankAngle * 2 + 1.1) * 7);

    // Wing reaching playfully toward the handlebar grip (with subtle pump)
    const wingWrist = pt(
      (shoulder.x + barGrip.x) * 0.5 + 4,
      (shoulder.y + barGrip.y) * 0.5 + 16 + Math.sin(crankAngle * 2 - 0.5) * 4
    );
    const wingTip = pt(barGrip.x - 2, barGrip.y - 2);
    const wingBack = pt(torso.x - 48, torso.y - 16 + Math.sin(crankAngle * 2) * 5);

    // Graceful S-curve neck
    const neckBase = pt(shoulder.x + 14, shoulder.y - 14);
    const neckMid1 = pt(neckBase.x - 16, neckBase.y - 54 + bob * 0.4);
    const neckMid2 = pt(neckBase.x + 2, neckBase.y - 118 + bob * 0.35);

    // Head & massive signature pelican bill + gular pouch
    const head = pt(neckBase.x + 34, neckBase.y - 146 + bob * 0.45 + Math.sin(crankAngle * 2) * 3);
    const headAngle = (o.headAngle || 0) + lean * 0.8 + Math.sin(crankAngle * 2 - 0.3) * 0.03;
    const cosH = Math.cos(headAngle);
    const sinH = Math.sin(headAngle);
    const rotHead = (ox, oy) => pt(head.x + ox * cosH - oy * sinH, head.y + ox * sinH + oy * cosH);

    const eye = rotHead(18, -8);
    const crest1 = rotHead(-22, -20);
    const crest2 = rotHead(-36, -6);
    const beakBaseTop = rotHead(24, -18);
    const beakBaseBot = rotHead(16, 12);
    const beakTip = rotHead(148, 28);
    const beakHook = rotHead(144, 42);
    const pouchMid = rotHead(78, 66 + pouchBounce);
    const pouchBack = rotHead(28, 48 + pouchBounce * 0.45);
    const pouchFront = rotHead(128, 38 + pouchBounce * 0.35);

    // Streamline wind scarf tip (useful for Tang, Ukiyo-e, Vaporwave, Short Video)
    const scarf1 = pt(neckBase.x - 52, neckBase.y - 10 + Math.sin(t * 9.5) * 14);
    const scarf2 = pt(neckBase.x - 120, neckBase.y + 4 + Math.sin(t * 9.5 - 1.2) * 22);
    const scarf3 = pt(neckBase.x - 188, neckBase.y - 8 + Math.sin(t * 9.5 - 2.5) * 28);

    // Compute 16 wheel spoke tip offsets
    const spokes = [];
    for (let i = 0; i < 16; i++) {
      const a = wheelAngle + (i / 16) * Math.PI * 2;
      spokes.push(a);
    }

    const pose = {
      t,
      crankAngle,
      wheelAngle,
      wheelR: WHEEL_R * scale,
      crankR: crankR * scale,
      rearCogR: rearCogR * scale,
      chainringR: chainringR * scale,
      scale,
      bob,
      lean,
      pouchBounce,
      headAngle,
      footAngleNear,
      footAngleFar,
      spokes,
      // Anchor
      groundCenter: pt(BASE_X, GROUND_Y),
      // Bike
      rearHub,
      frontHub,
      bb,
      seatCluster,
      headTop,
      headBottom,
      saddle,
      stemTop,
      barGrip,
      barDrop,
      pNear,
      pFar,
      // Pelican skeleton
      hip,
      hockNear,
      hockFar,
      kneeHintNear,
      kneeHintFar,
      torso,
      shoulder,
      breast,
      tailBase,
      tailTip,
      tailUpper,
      tailLower,
      tail: { base: tailBase, tip: tailTip, upper: tailUpper, lower: tailLower },
      wingWrist,
      wingTip,
      wingBack,
      neckBase,
      neckMid1,
      neckMid2,
      head,
      eye,
      crest1,
      crest2,
      beakBaseTop,
      beakBaseBot,
      beakTip,
      beakHook,
      pouchMid,
      pouchBack,
      pouchFront,
      scarf1,
      scarf2,
      scarf3,
      // Internal metadata
      _shiftX: 0,
    };

    // Apply optional uniform scale / pitch / vertical lift around groundCenter
    if (scale !== 1 || liftY !== 0 || pitch !== 0) {
      transformPose(pose, BASE_X, GROUND_Y, scale, pitch, 0, liftY);
    }

    return pose;
  }

  // Recursively collect all {x,y} point objects with WeakSet deduping
  function forEachPoint(obj, fn, seen) {
    if (!obj || typeof obj !== 'object') return;
    if (seen.has(obj)) return;
    seen.add(obj);
    if (typeof obj.x === 'number' && typeof obj.y === 'number') {
      fn(obj);
      return;
    }
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === 'spokes' || k.charAt(0) === '_') continue;
      const v = obj[k];
      if (v && typeof v === 'object') forEachPoint(v, fn, seen);
    }
  }

  // Shift every point in pose horizontally by deltaX with WeakSet deduplication!
  // Safe even when pose.tail references pose.tailBase/tailTip etc.
  function setPoseShiftX(pose, targetShiftX) {
    const delta = targetShiftX - (pose._shiftX || 0);
    if (Math.abs(delta) < 1e-9) return pose;
    const seen = new WeakSet();
    forEachPoint(pose, (p) => {
      p.x += delta;
    }, seen);
    pose._shiftX = targetShiftX;
    return pose;
  }

  function shiftPose(pose, dx, dy) {
    if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) return pose;
    const seen = new WeakSet();
    forEachPoint(pose, (p) => {
      p.x += dx;
      p.y += dy;
    }, seen);
    pose._shiftX = (pose._shiftX || 0) + dx;
    return pose;
  }

  function transformPose(pose, ax, ay, scale, pitch, tx, ty) {
    const c = Math.cos(pitch || 0);
    const s = Math.sin(pitch || 0);
    const seen = new WeakSet();
    forEachPoint(pose, (p) => {
      const ox = (p.x - ax) * scale;
      const oy = (p.y - ay) * scale;
      p.x = ax + ox * c - oy * s + (tx || 0);
      p.y = ay + ox * s + oy * c + (ty || 0);
    }, seen);
    return pose;
  }

  // Build exact smooth closed body/neck/head/beak/pouch paths for reuse or stylization
  function tracePelicanBody(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x, p.tailBase.y);
    ctx.bezierCurveTo(p.torso.x - 52, p.torso.y - 36, p.shoulder.x - 18, p.shoulder.y - 26, p.neckBase.x, p.neckBase.y);
    ctx.bezierCurveTo(p.neckMid1.x + 12, p.neckMid1.y, p.neckMid2.x + 14, p.neckMid2.y + 8, p.head.x + 16, p.head.y - 18);
    ctx.quadraticCurveTo(p.head.x - 18, p.head.y - 34, p.crest1.x, p.crest1.y);
    ctx.quadraticCurveTo(p.head.x - 32, p.head.y + 4, p.neckMid2.x - 24, p.neckMid2.y + 12);
    ctx.bezierCurveTo(p.neckMid1.x - 34, p.neckMid1.y + 8, p.torso.x - 74, p.torso.y - 8, p.tailBase.x, p.tailBase.y);
    ctx.closePath();
  }

  function tracePelicanBodyFull(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 4, p.tailBase.y + 16);
    ctx.quadraticCurveTo(p.hip.x - 20, p.hip.y + 26, p.hip.x + 28, p.hip.y + 22);
    ctx.bezierCurveTo(p.breast.x + 16, p.breast.y + 38, p.breast.x + 22, p.breast.y - 24, p.neckBase.x + 12, p.neckBase.y + 2);
    ctx.bezierCurveTo(p.neckMid1.x + 18, p.neckMid1.y + 4, p.neckMid2.x + 18, p.neckMid2.y + 8, p.beakBaseBot.x + 6, p.beakBaseBot.y);
    ctx.lineTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.quadraticCurveTo(p.head.x - 6, p.head.y - 34, p.crest1.x, p.crest1.y);
    ctx.lineTo(p.crest2.x, p.crest2.y);
    ctx.quadraticCurveTo(p.neckMid2.x - 28, p.neckMid2.y, p.neckMid1.x - 34, p.neckMid1.y + 10);
    ctx.bezierCurveTo(p.torso.x - 76, p.torso.y - 16, p.tailBase.x - 10, p.tailBase.y - 10, p.tailBase.x + 4, p.tailBase.y + 16);
    ctx.closePath();
  }

  function tracePelicanBeak(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.quadraticCurveTo(
      (p.beakBaseTop.x + p.beakTip.x) * 0.5,
      (p.beakBaseTop.y + p.beakTip.y) * 0.5 - 6,
      p.beakTip.x, p.beakTip.y
    );
    ctx.quadraticCurveTo(p.beakTip.x + 6, p.beakHook.y, p.beakHook.x - 6, p.beakHook.y - 2);
    ctx.lineTo(p.beakBaseBot.x, p.beakBaseBot.y);
    ctx.closePath();
  }

  function tracePelicanPouch(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.beakBaseBot.x, p.beakBaseBot.y);
    ctx.lineTo(p.beakHook.x - 8, p.beakHook.y - 4);
    ctx.quadraticCurveTo(p.pouchFront.x, p.pouchFront.y + 16, p.pouchMid.x, p.pouchMid.y);
    ctx.quadraticCurveTo(p.pouchBack.x, p.pouchBack.y + 8, p.beakBaseBot.x - 8, p.beakBaseBot.y + 14);
    ctx.closePath();
  }

  function tracePelicanWing(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.shoulder.x - 12, p.shoulder.y - 8);
    ctx.quadraticCurveTo(p.torso.x - 24, p.torso.y - 38, p.wingBack.x, p.wingBack.y);
    ctx.quadraticCurveTo(p.torso.x - 22, p.torso.y + 38, p.hip.x + 26, p.hip.y + 12);
    ctx.quadraticCurveTo(p.wingWrist.x - 10, p.wingWrist.y + 20, p.wingTip.x, p.wingTip.y + 5);
    ctx.quadraticCurveTo(p.wingWrist.x + 6, p.wingWrist.y - 10, p.shoulder.x + 8, p.shoulder.y + 4);
    ctx.closePath();
  }

  function tracePelicanTail(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x + 8, p.tailBase.y - 10);
    ctx.lineTo(p.tailUpper.x, p.tailUpper.y);
    ctx.lineTo(p.tailBase.x - 30, p.tailBase.y - 16);
    ctx.lineTo(p.tailTip.x, p.tailTip.y);
    ctx.lineTo(p.tailBase.x - 28, p.tailBase.y + 2);
    ctx.lineTo(p.tailLower.x, p.tailLower.y);
    ctx.lineTo(p.tailBase.x + 6, p.tailBase.y + 14);
    ctx.closePath();
  }

  // Standard clean vector bike & pelican helper (also customizable by palette/stroke callback
  // for scenes that build a distinct visual medium on top of the exact same IK skeleton!)
  function drawWheel(ctx, hub, r, spokes, opts) {
    const o = opts || {};
    ctx.save();
    // Outer tire
    ctx.strokeStyle = o.tire || '#1c1d20';
    ctx.lineWidth = o.tireW || 9;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, r, 0, Math.PI * 2); ctx.stroke();

    // Inner rim
    if (o.rim !== false) {
      ctx.strokeStyle = o.rim || '#cfd6de';
      ctx.lineWidth = o.rimW || 3.2;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, r - 6, 0, Math.PI * 2); ctx.stroke();
    }

    // 16 Spokes
    ctx.strokeStyle = o.spoke || 'rgba(180,190,200,0.75)';
    ctx.lineWidth = o.spokeW || 1.4;
    for (let i = 0; i < spokes.length; i++) {
      const a = spokes[i];
      ctx.beginPath();
      ctx.moveTo(hub.x + Math.cos(a) * 6, hub.y + Math.sin(a) * 6);
      ctx.lineTo(hub.x + Math.cos(a) * (r - 6), hub.y + Math.sin(a) * (r - 6));
      ctx.stroke();
    }

    // Hub
    ctx.fillStyle = o.hub || '#343a42';
    ctx.beginPath(); ctx.arc(hub.x, hub.y, o.hubR || 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBikeChain(ctx, p, color, width) {
    ctx.save();
    ctx.strokeStyle = color || '#2a2e34';
    ctx.lineWidth = width || 2.6;
    ctx.beginPath();
    ctx.moveTo(p.rearHub.x, p.rearHub.y - p.rearCogR);
    ctx.lineTo(p.bb.x, p.bb.y - p.chainringR);
    ctx.moveTo(p.rearHub.x, p.rearHub.y + p.rearCogR);
    ctx.lineTo(p.bb.x, p.bb.y + p.chainringR);
    ctx.stroke();
    ctx.restore();
  }

  function drawBikeFrame(ctx, p, opts) {
    const o = opts || {};
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Rear & front tubes
    ctx.strokeStyle = o.frame || '#c94534';
    ctx.lineWidth = o.frameW || 8;
    ctx.beginPath();
    ctx.moveTo(p.rearHub.x, p.rearHub.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.lineTo(p.seatCluster.x, p.seatCluster.y);
    ctx.lineTo(p.rearHub.x, p.rearHub.y);
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y);
    ctx.lineTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.headBottom.x, p.headBottom.y);
    ctx.lineTo(p.bb.x, p.bb.y);
    ctx.moveTo(p.headBottom.x, p.headBottom.y);
    ctx.lineTo(p.frontHub.x, p.frontHub.y);
    ctx.stroke();

    // Seatpost & stem
    ctx.strokeStyle = o.metal || '#bfc6cf';
    ctx.lineWidth = o.metalW || 5.2;
    ctx.beginPath();
    ctx.moveTo(p.seatCluster.x, p.seatCluster.y);
    ctx.lineTo(p.saddle.x, p.saddle.y);
    ctx.moveTo(p.headTop.x, p.headTop.y);
    ctx.lineTo(p.stemTop.x, p.stemTop.y);
    ctx.stroke();

    // Handlebar
    ctx.strokeStyle = o.bar || '#23262b';
    ctx.lineWidth = o.barW || 6.5;
    ctx.beginPath();
    ctx.moveTo(p.stemTop.x, p.stemTop.y);
    ctx.quadraticCurveTo(p.barGrip.x + 8, p.stemTop.y - 6, p.barGrip.x, p.barGrip.y);
    ctx.quadraticCurveTo(p.barDrop.x + 8, p.barGrip.y + 8, p.barDrop.x, p.barDrop.y);
    ctx.stroke();

    // Saddle
    ctx.fillStyle = o.saddle || '#3b2416';
    ctx.beginPath();
    ctx.ellipse(p.saddle.x, p.saddle.y - 2, 24 * p.scale, 7 * p.scale, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Chainring
    ctx.strokeStyle = o.metal || '#9aa3ad';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(p.bb.x, p.bb.y, p.chainringR, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.rearHub.x, p.rearHub.y, p.rearCogR, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawCrankAndPedal(ctx, p, which, opts) {
    const o = opts || {};
    const pedal = which === 'far' ? p.pFar : p.pNear;
    ctx.save();
    ctx.strokeStyle = o.crank || (which === 'far' ? '#58606b' : '#262a30');
    ctx.lineWidth = o.crankW || 5.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.bb.x, p.bb.y);
    ctx.lineTo(pedal.x, pedal.y);
    ctx.stroke();

    ctx.strokeStyle = o.pedal || '#181a1e';
    ctx.lineWidth = o.pedalW || 6.5;
    ctx.beginPath();
    ctx.moveTo(pedal.x - 13 * p.scale, pedal.y);
    ctx.lineTo(pedal.x + 13 * p.scale, pedal.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawAvianLeg(ctx, hip, hock, pedal, footAngle, opts) {
    const o = opts || {};
    const s = o.scale || 1;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Feathered upper thigh (short tapering cone)
    if (o.thigh !== false) {
      ctx.strokeStyle = o.thighColor || '#e8e2d5';
      ctx.lineWidth = (o.thighW || 16) * s;
      ctx.beginPath();
      ctx.moveTo(hip.x, hip.y);
      ctx.lineTo(hip.x + (hock.x - hip.x) * 0.42, hip.y + (hock.y - hip.y) * 0.42);
      ctx.stroke();
    }
    // Leg outline
    if (o.outline) {
      ctx.strokeStyle = o.outline;
      ctx.lineWidth = (o.legW || 8) * s + (o.outlineW || 3.4);
      ctx.beginPath();
      ctx.moveTo(hip.x + (hock.x - hip.x) * 0.25, hip.y + (hock.y - hip.y) * 0.25);
      ctx.lineTo(hock.x, hock.y);
      ctx.lineTo(pedal.x, pedal.y - 3 * s);
      ctx.stroke();
    }
    ctx.strokeStyle = o.color || '#df8a32';
    ctx.lineWidth = (o.legW || 8) * s;
    ctx.beginPath();
    ctx.moveTo(hip.x + (hock.x - hip.x) * 0.25, hip.y + (hock.y - hip.y) * 0.25);
    ctx.lineTo(hock.x, hock.y);
    ctx.lineTo(pedal.x, pedal.y - 3 * s);
    ctx.stroke();

    // Webbed foot resting flat on pedal
    ctx.translate(pedal.x, pedal.y - 2 * s);
    ctx.rotate(footAngle || 0);
    ctx.fillStyle = o.footColor || o.color || '#d97824';
    ctx.beginPath();
    ctx.moveTo(-10 * s, 2 * s);
    ctx.lineTo(24 * s, 3 * s);
    ctx.quadraticCurveTo(22 * s, -4 * s, 10 * s, -6 * s);
    ctx.lineTo(-8 * s, -4 * s);
    ctx.closePath();
    ctx.fill();
    if (o.outline) {
      ctx.strokeStyle = o.outline;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp classic illustrated Pelican+Bike (used for reference, Short Video, Outro fallback, Intro pencil basis)
  function drawStandardRig(ctx, p, opts) {
    const o = opts || {};
    const farLegColor = o.farLeg || '#c27124';
    const nearLegColor = o.nearLeg || '#e68c32';
    const bodyFill = o.body || '#f7f3e8';
    const bodyShade = o.bodyShade || '#dfd8c8';
    const wingDark = o.wingDark || '#262b30';
    const beakFill = o.beak || '#f2ad3d';
    const pouchFill = o.pouch || '#e38436';
    const stroke = o.stroke || '#1c1915';
    const sw = o.lineWidth || 2.8;

    ctx.save();
    // 1. Far leg & far crank
    drawCrankAndPedal(ctx, p, 'far', o.bike);
    drawAvianLeg(ctx, p.hip, p.hockFar, p.pFar, p.footAngleFar, {
      color: farLegColor, outline: stroke, outlineW: sw * 0.9, scale: p.scale, thighColor: bodyShade,
    });
    // 2. Bicycle
    drawBikeChain(ctx, p, o.chainColor || '#2c3038', 2.6);
    drawWheel(ctx, p.rearHub, p.wheelR, p.spokes, o.wheel);
    drawWheel(ctx, p.frontHub, p.wheelR, p.spokes, o.wheel);
    drawBikeFrame(ctx, p, o.bike);
    // 3. Tail
    tracePelicanTail(ctx, p);
    ctx.fillStyle = bodyShade; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke();
    // 4. Body + Neck + Head
    tracePelicanBodyFull(ctx, p);
    ctx.fillStyle = bodyFill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke();
    // Soft belly shading
    ctx.save();
    tracePelicanBodyFull(ctx, p); ctx.clip();
    ctx.fillStyle = bodyShade;
    ctx.beginPath();
    ctx.ellipse(p.torso.x - 16, p.torso.y + 34, 72 * p.scale, 38 * p.scale, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // 5. Pouch & Beak
    tracePelicanPouch(ctx, p);
    ctx.fillStyle = pouchFill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = sw * 0.9; ctx.stroke();
    tracePelicanBeak(ctx, p);
    ctx.fillStyle = beakFill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = sw * 0.9; ctx.stroke();
    // 6. Wing (with dark primary tips)
    tracePelicanWing(ctx, p);
    ctx.fillStyle = bodyFill; ctx.fill();
    ctx.save();
    tracePelicanWing(ctx, p); ctx.clip();
    ctx.fillStyle = wingDark;
    ctx.beginPath();
    ctx.moveTo(p.wingBack.x - 10, p.wingBack.y - 10);
    ctx.lineTo(p.torso.x - 4, p.torso.y + 4);
    ctx.lineTo(p.hip.x + 36, p.hip.y + 30);
    ctx.lineTo(p.wingBack.x - 10, p.hip.y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    tracePelicanWing(ctx, p);
    ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.stroke();
    // 7. Eye
    ctx.fillStyle = o.eyeRing || '#f2c14e';
    ctx.beginPath(); ctx.arc(p.eye.x, p.eye.y, 7.5 * p.scale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = stroke;
    ctx.beginPath(); ctx.arc(p.eye.x + 1.5 * p.scale, p.eye.y, 3.8 * p.scale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.eye.x + 2.8 * p.scale, p.eye.y - 1.4 * p.scale, 1.4 * p.scale, 0, Math.PI * 2); ctx.fill();
    // 8. Near crank & near leg
    drawCrankAndPedal(ctx, p, 'near', o.bike);
    drawAvianLeg(ctx, p.hip, p.hockNear, p.pNear, p.footAngleNear, {
      color: nearLegColor, outline: stroke, outlineW: sw * 0.9, scale: p.scale, thighColor: bodyFill,
    });
    ctx.restore();
  }

  P.RIG = {
    BASE_X,
    GROUND_Y,
    WHEEL_R,
    solveIK,
    computePose,
    setPoseShiftX,
    shiftPose,
    transformPose,
    forEachPoint,
    tracePelicanBody,
    tracePelicanBodyFull,
    tracePelicanBeak,
    tracePelicanPouch,
    tracePelicanWing,
    tracePelicanTail,
    drawWheel,
    drawBikeChain,
    drawBikeFrame,
    drawCrankAndPedal,
    drawAvianLeg,
    drawStandardRig,
  };
})(window);
