(function (global) {
  'use strict';

  const P = (global.Pelican = global.Pelican || {});
  const B = P.beat;

  const WHEEL_R = B.WHEEL_R; // 68
  const WHEEL_Y = B.GROUND_Y - WHEEL_R; // 774
  const REAR_AXLE_X = 394;
  const FRONT_AXLE_X = 606;
  const CRANK_X = 486;
  const CRANK_Y = 766;
  const CRANK_LEN = 28;
  const CHAINRING_R = 19;
  const COGS_R = 9;
  const LEG_L1 = 96; // tibiotarsus (upper visible leg)
  const LEG_L2 = 96; // tarsometatarsus (lower leg)
  const WING_L1 = 56;
  const WING_L2 = 58;

  let _poseShiftX = 0;

  // 2-bone analytical 2D IK solver.
  // bendSign = +1 rotates perpendicular clockwise in Canvas Y-down: (-uy, +ux)
  // For a downward vector (hip -> pedal) facing right (+X), (-uy, +ux) points BACKWARD (-X) = avian reverse knee!
  function solveIK2(ax, ay, bx, by, L1, L2, bendSign) {
    let dx = bx - ax;
    let dy = by - ay;
    let d = Math.hypot(dx, dy);
    const maxD = L1 + L2 - 0.5;
    const minD = Math.abs(L1 - L2) + 0.5;
    if (d < 1e-5) {
      dx = 0; dy = 1; d = minD;
    }
    const cd = B.clamp(d, minD, maxD);
    const ux = dx / d;
    const uy = dy / d;
    const a = (L1 * L1 - L2 * L2 + cd * cd) / (2 * cd);
    const hSq = Math.max(0, L1 * L1 - a * a);
    const h = Math.sqrt(hSq);
    const px = ax + a * ux;
    const py = ay + a * uy;
    const s = bendSign >= 0 ? 1 : -1;
    return {
      x: px + s * h * (-uy),
      y: py + s * h * (ux)
    };
  }

  // Deduplicated WeakSet point traversal — guarantees shared {x, y} objects are transformed ONCE
  function visitPoints(root, fn) {
    const seen = new WeakSet();
    function walk(obj) {
      if (!obj || typeof obj !== 'object') return;
      if (seen.has(obj)) return;
      seen.add(obj);
      if (typeof obj.x === 'number' && typeof obj.y === 'number' && Object.keys(obj).length <= 4) {
        fn(obj);
      }
      if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) walk(obj[i]);
      } else {
        for (const k in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, k)) {
            const val = obj[k];
            if (val && typeof val === 'object') walk(val);
          }
        }
      }
    }
    walk(root);
  }

  function shiftPoseX(pose, dx) {
    if (!pose || !dx) return pose;
    visitPoints(pose, (pt) => {
      pt.x += dx;
    });
    return pose;
  }

  function translatePose(pose, dx, dy) {
    if (!pose || (!dx && !dy)) return pose;
    visitPoints(pose, (pt) => {
      pt.x += dx;
      pt.y += dy;
    });
    return pose;
  }

  function rotatePoseAround(pose, cx, cy, angle) {
    if (!pose || !angle) return pose;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    visitPoints(pose, (pt) => {
      const rx = pt.x - cx;
      const ry = pt.y - cy;
      pt.x = cx + rx * cos - ry * sin;
      pt.y = cy + rx * sin + ry * cos;
    });
    return pose;
  }

  function scalePoseAround(pose, cx, cy, sx, sy) {
    const scaleY = sy == null ? sx : sy;
    visitPoints(pose, (pt) => {
      pt.x = cx + (pt.x - cx) * sx;
      pt.y = cy + (pt.y - cy) * scaleY;
    });
    return pose;
  }

  // Dual-wheel ground-height sampling: rotates & lifts rig so BOTH tires rest flush on curved bridges / slopes
  function applyGroundHeightSample(pose, sampleFn, baseGroundY) {
    const gy = baseGroundY == null ? B.GROUND_Y : baseGroundY;
    const rX = pose.rearAxle.x;
    const fX = pose.frontAxle.x;
    const yR = sampleFn(rX);
    const yF = sampleFn(fX);
    const pitch = Math.atan2(yF - yR, fX - rX);
    const midX = (rX + fX) * 0.5;
    const avgY = (yR + yF) * 0.5;
    const liftY = avgY - gy;
    rotatePoseAround(pose, midX, gy, pitch);
    translatePose(pose, 0, liftY);
    pose.pitch = pitch;
    pose.groundLiftY = liftY;
    pose.groundRearY = yR;
    pose.groundFrontY = yF;
    return pose;
  }

  function setPoseShiftX(shiftX) {
    _poseShiftX = shiftX || 0;
  }

  function getPoseShiftX() {
    return _poseShiftX;
  }

  function withPoseShift(shiftX, fn) {
    const prev = _poseShiftX;
    _poseShiftX = shiftX || 0;
    try {
      return fn();
    } finally {
      _poseShiftX = prev;
    }
  }

  function computePose(t, opts) {
    const o = opts || {};
    const crankAngle = (o.crankAngle != null ? o.crankAngle : (t - B.ERAS_START) * B.CRANK_OMEGA);
    const wheelAngle = (o.wheelAngle != null ? o.wheelAngle : (t - B.ERAS_START) * B.WHEEL_OMEGA) + (o.wheelAngleDelta || 0);
    const bobAmp = o.bobAmp != null ? o.bobAmp : 1.0;

    // Gentle pedaling body bob (2x crank frequency)
    const bobY = Math.sin(crankAngle * 2 - 0.55) * 4.2 * bobAmp;
    const swayX = Math.cos(crankAngle) * 2.2 * bobAmp;
    const headBob = Math.sin(crankAngle * 2 - 1.25) * 5.0 * bobAmp;
    const pouchJiggle = Math.sin(crankAngle * 2 - 1.9) * 5.5 * bobAmp;
    const beakTilt = Math.sin(crankAngle * 2 - 1.1) * 3.0 * bobAmp;

    // Shared bike points
    const rearAxle = { x: REAR_AXLE_X, y: WHEEL_Y };
    const frontAxle = { x: FRONT_AXLE_X, y: WHEEL_Y };
    const crank = { x: CRANK_X, y: CRANK_Y };
    const seatTubeTop = { x: 448, y: 660 };
    const saddle = { x: 438, y: 642 + bobY * 0.25 };
    const headTubeTop = { x: 564, y: 632 };
    const headTubeBottom = { x: 578, y: 678 };
    const stemTop = { x: 578, y: 602 };
    const gripR = { x: 560, y: 594 };
    const gripL = { x: 571, y: 588 };
    const handlebarDrop = { x: 586, y: 609 };

    // Pedals (right = near, left = far)
    const pedalR = {
      x: crank.x + Math.cos(crankAngle) * CRANK_LEN,
      y: crank.y + Math.sin(crankAngle) * CRANK_LEN
    };
    const pedalL = {
      x: crank.x + Math.cos(crankAngle + Math.PI) * CRANK_LEN,
      y: crank.y + Math.sin(crankAngle + Math.PI) * CRANK_LEN
    };

    // Pelican core skeleton points
    const hip = { x: 446 + swayX, y: 625 + bobY };
    const hipL = { x: hip.x + 4, y: hip.y - 3 };
    const torsoCenter = { x: hip.x + 36, y: hip.y - 46 };
    const breast = { x: hip.x + 68, y: hip.y - 48 };
    const backMid = { x: hip.x + 20, y: hip.y - 78 };
    const shoulder = { x: hip.x + 56, y: hip.y - 78 };
    const shoulderL = { x: shoulder.x + 8, y: shoulder.y - 6 };

    // Tail feathers derived strictly from moving hip/torso (NEVER static world coords!)
    const tailBase = { x: hip.x - 24, y: hip.y - 26 };
    const tailTip = { x: hip.x - 76, y: hip.y - 48 + bobY * 0.4 };
    const tailFeathers = [
      { x: hip.x - 78, y: hip.y - 58 + bobY * 0.5 },
      { x: hip.x - 86, y: hip.y - 44 + bobY * 0.35 },
      { x: hip.x - 72, y: hip.y - 30 + bobY * 0.2 }
    ];

    // S-curved graceful pelican neck
    const neckBase = { x: shoulder.x + 12, y: shoulder.y - 6 };
    const neckMid = { x: neckBase.x + 20, y: neckBase.y - 54 + headBob * 0.45 };
    const neckTop = { x: neckBase.x + 6, y: neckBase.y - 102 + headBob };
    const head = { x: neckTop.x + 12, y: neckTop.y - 8 };
    const crest = { x: head.x - 24, y: head.y - 14 + bobY * 0.2 };
    const eye = { x: head.x + 14, y: head.y - 5 };

    // Long iconic upper bill + sagging gular pouch
    const beakBaseTop = { x: head.x + 20, y: head.y - 11 };
    const beakTip = { x: head.x + 142, y: head.y + 18 + beakTilt };
    const beakHook = { x: beakTip.x - 2, y: beakTip.y + 11 };
    const beakBaseBot = { x: head.x + 13, y: head.y + 11 };
    const pouchCtrl1 = { x: head.x + 48, y: head.y + 62 + pouchJiggle };
    const pouchCtrl2 = { x: head.x + 104, y: head.y + 46 + pouchJiggle * 0.55 };

    // Avian REVERSED-KNEE (intertarsal) 2D IK legs: bendSign = +1 => bends BACKWARD (-X)
    const kneeR = solveIK2(hip.x, hip.y, pedalR.x, pedalR.y, LEG_L1, LEG_L2, 1);
    const kneeL = solveIK2(hipL.x, hipL.y, pedalL.x, pedalL.y, LEG_L1, LEG_L2, 1);

    // Subtle ankle tilt so webbed feet stay flat on pedal with gentle heel-up push
    const ankleTiltR = Math.sin(crankAngle) * 0.16;
    const ankleTiltL = Math.sin(crankAngle + Math.PI) * 0.16;
    const toeR = { x: pedalR.x + Math.cos(ankleTiltR) * 28, y: pedalR.y + Math.sin(ankleTiltR) * 28 };
    const heelR = { x: pedalR.x - Math.cos(ankleTiltR) * 9, y: pedalR.y - Math.sin(ankleTiltR) * 9 };
    const toeL = { x: pedalL.x + Math.cos(ankleTiltL) * 28, y: pedalL.y + Math.sin(ankleTiltL) * 28 };
    const heelL = { x: pedalL.x - Math.cos(ankleTiltL) * 9, y: pedalL.y - Math.sin(ankleTiltL) * 9 };

    // Wing 2D IK holding handlebars (elbow bends slightly upward/rearward: -1 bends toward -X / +Y or +1?)
    // Vector shoulder -> grip is (+46, +52), (+uy, -ux) points (+0.75, -0.66) upward-right; (-uy, +ux) points (-0.75, +0.66) backward-down.
    // Backward-down looks like a naturally folded pelican wing elbow!
    const wingElbowR = solveIK2(shoulder.x, shoulder.y, gripR.x, gripR.y, WING_L1, WING_L2, 1);
    const wingElbowL = solveIK2(shoulderL.x, shoulderL.y, gripL.x, gripL.y, WING_L1, WING_L2, 1);

    // Shared tail object alias for convenient access across scenes
    const tail = { base: tailBase, tip: tailTip, feathers: tailFeathers };

    const pose = {
      t,
      crankAngle,
      wheelAngle,
      wheelR: WHEEL_R,
      crankLen: CRANK_LEN,
      chainringR: CHAINRING_R,
      cogsR: COGS_R,
      bobY,
      headBob,
      pouchJiggle,
      pitch: 0,
      groundLiftY: 0,
      groundCenter: { x: B.CENTER_X, y: B.GROUND_Y },

      // Top-level convenient aliases (WeakSet deduplicates these automatically!)
      rearAxle,
      frontAxle,
      crank,
      seatTubeTop,
      saddle,
      headTubeTop,
      headTubeBottom,
      stemTop,
      gripR,
      gripL,
      handlebarDrop,
      pedalR,
      pedalL,
      hip,
      hipL,
      kneeR,
      kneeL,
      toeR,
      heelR,
      toeL,
      heelL,
      torsoCenter,
      breast,
      backMid,
      shoulder,
      shoulderL,
      wingElbowR,
      wingElbowL,
      tail,
      tailBase,
      tailTip,
      tailFeathers,
      neckBase,
      neckMid,
      neckTop,
      head,
      crest,
      eye,
      beakBaseTop,
      beakTip,
      beakHook,
      beakBaseBot,
      pouchCtrl1,
      pouchCtrl2,

      // Grouped structured views referencing the exact same point objects
      bike: {
        rearAxle, frontAxle, crank, seatTubeTop, saddle,
        headTubeTop, headTubeBottom, stemTop, gripR, gripL, handlebarDrop,
        pedalR, pedalL, wheelR: WHEEL_R, chainringR: CHAINRING_R, cogsR: COGS_R
      },
      pelican: {
        hip, hipL, kneeR, kneeL, footR: pedalR, footL: pedalL,
        toeR, heelR, toeL, heelL,
        torsoCenter, breast, backMid, shoulder, shoulderL,
        wingElbowR, wingElbowL,
        tail, neckBase, neckMid, neckTop, head, crest, eye,
        beakBaseTop, beakTip, beakHook, beakBaseBot, pouchCtrl1, pouchCtrl2
      }
    };

    const shiftX = o.shiftX != null ? o.shiftX : _poseShiftX;
    if (shiftX !== 0) {
      shiftPoseX(pose, shiftX);
    }
    return pose;
  }

  // ===== SHARED GEOMETRY TRACE HELPERS (styles call these to trace exact skeleton shapes!) =====
  function traceWheelSpokes(ctx, axle, r, angle, count) {
    const n = count || 16;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angle + (i / n) * Math.PI * 2;
      ctx.moveTo(axle.x, axle.y);
      ctx.lineTo(axle.x + Math.cos(a) * r, axle.y + Math.sin(a) * r);
    }
  }

  function traceBikeFrame(ctx, p) {
    ctx.beginPath();
    // Rear triangle
    ctx.moveTo(p.rearAxle.x, p.rearAxle.y);
    ctx.lineTo(p.seatTubeTop.x, p.seatTubeTop.y);
    ctx.lineTo(p.crank.x, p.crank.y);
    ctx.closePath();
    // Main triangle
    ctx.moveTo(p.seatTubeTop.x, p.seatTubeTop.y);
    ctx.lineTo(p.headTubeTop.x, p.headTubeTop.y);
    ctx.lineTo(p.headTubeBottom.x, p.headTubeBottom.y);
    ctx.lineTo(p.crank.x, p.crank.y);
    // Seatpost
    ctx.moveTo(p.seatTubeTop.x, p.seatTubeTop.y);
    ctx.lineTo(p.saddle.x, p.saddle.y);
    // Fork
    ctx.moveTo(p.headTubeBottom.x, p.headTubeBottom.y);
    ctx.lineTo(p.frontAxle.x, p.frontAxle.y);
    // Head tube + stem + handlebar
    ctx.moveTo(p.headTubeTop.x, p.headTubeTop.y);
    ctx.lineTo(p.stemTop.x, p.stemTop.y);
    ctx.quadraticCurveTo(p.stemTop.x + 12, p.stemTop.y - 6, p.gripR.x, p.gripR.y);
  }

  function traceChain(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.rearAxle.x, p.rearAxle.y - p.cogsR);
    ctx.lineTo(p.crank.x, p.crank.y - p.chainringR);
    ctx.moveTo(p.rearAxle.x, p.rearAxle.y + p.cogsR);
    ctx.lineTo(p.crank.x, p.crank.y + p.chainringR);
  }

  function tracePelicanBodyPath(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.tailBase.x, p.tailBase.y);
    // Smooth back up toward neckBase
    ctx.bezierCurveTo(
      p.backMid.x - 14, p.backMid.y + 4,
      p.backMid.x + 14, p.backMid.y - 10,
      p.neckBase.x, p.neckBase.y
    );
    // Front breast curving down to hip
    ctx.bezierCurveTo(
      p.breast.x + 18, p.breast.y - 10,
      p.breast.x + 8, p.breast.y + 38,
      p.hip.x + 14, p.hip.y + 18
    );
    ctx.quadraticCurveTo(
      p.hip.x - 18, p.hip.y + 14,
      p.tailBase.x, p.tailBase.y + 16
    );
    ctx.closePath();
  }

  function tracePelicanNeckHeadPath(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.neckBase.x - 15, p.neckBase.y + 6);
    ctx.bezierCurveTo(
      p.neckMid.x - 24, p.neckMid.y + 4,
      p.neckTop.x - 20, p.neckTop.y + 22,
      p.crest.x, p.crest.y
    );
    ctx.quadraticCurveTo(p.head.x - 6, p.head.y - 26, p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.lineTo(p.beakBaseBot.x, p.beakBaseBot.y);
    ctx.bezierCurveTo(
      p.neckTop.x + 16, p.neckTop.y + 28,
      p.neckMid.x + 16, p.neckMid.y + 8,
      p.neckBase.x + 16, p.neckBase.y + 18
    );
    ctx.closePath();
  }

  function traceUpperBeakPath(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.quadraticCurveTo(
      (p.beakBaseTop.x + p.beakTip.x) * 0.52,
      (p.beakBaseTop.y + p.beakTip.y) * 0.5 - 5,
      p.beakTip.x,
      p.beakTip.y
    );
    ctx.quadraticCurveTo(
      p.beakTip.x + 4,
      p.beakTip.y + 8,
      p.beakHook.x,
      p.beakHook.y
    );
    ctx.lineTo(p.beakBaseBot.x + 6, p.beakBaseBot.y - 5);
    ctx.lineTo(p.beakBaseTop.x, p.beakBaseTop.y);
    ctx.closePath();
  }

  function tracePouchPath(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(p.beakBaseBot.x + 5, p.beakBaseBot.y - 6);
    ctx.lineTo(p.beakHook.x - 3, p.beakHook.y - 2);
    ctx.bezierCurveTo(
      p.pouchCtrl2.x, p.pouchCtrl2.y,
      p.pouchCtrl1.x, p.pouchCtrl1.y,
      p.beakBaseBot.x, p.beakBaseBot.y + 6
    );
    ctx.closePath();
  }

  function traceWingPath(ctx, p) {
    const sh = p.shoulder;
    const el = p.wingElbowR;
    const gr = p.gripR;
    ctx.beginPath();
    ctx.moveTo(sh.x - 22, sh.y - 6);
    ctx.quadraticCurveTo(sh.x + 18, sh.y - 16, gr.x + 4, gr.y - 4);
    ctx.lineTo(gr.x - 2, gr.y + 7);
    ctx.quadraticCurveTo(el.x + 6, el.y + 18, el.x - 28, el.y + 12);
    // Scalloped flight feather tips sweeping backward
    ctx.lineTo(el.x - 42, el.y + 2);
    ctx.lineTo(sh.x - 36, sh.y + 12);
    ctx.closePath();
  }

  function traceTailPath(ctx, p) {
    const b = p.tailBase;
    const f = p.tailFeathers;
    ctx.beginPath();
    ctx.moveTo(b.x + 8, b.y - 8);
    ctx.lineTo(f[0].x, f[0].y);
    ctx.lineTo(f[0].x + 14, f[0].y + 9);
    ctx.lineTo(f[1].x, f[1].y);
    ctx.lineTo(f[1].x + 16, f[1].y + 10);
    ctx.lineTo(f[2].x, f[2].y);
    ctx.lineTo(b.x + 10, b.y + 16);
    ctx.closePath();
  }

  function traceWebbedFoot(ctx, ankle, toe, heel) {
    const dx = toe.x - heel.x;
    const dy = toe.y - heel.y;
    ctx.beginPath();
    ctx.moveTo(ankle.x - 3, ankle.y - 4);
    ctx.lineTo(heel.x, heel.y + 2);
    ctx.lineTo(toe.x, toe.y + 4);
    ctx.lineTo(toe.x - dx * 0.25, toe.y - dy * 0.25 - 6);
    ctx.closePath();
  }

  // Clean classic full-color pelican + bike renderer (used directly by Intro sketch variations,
  // modern baseline scenes, or adapted by style renderers with palette/stroke overrides)
  function drawStandardPelicanBike(ctx, p, opts) {
    const o = opts || {};
    const stroke = o.stroke || '#1c2026';
    const frameColor = o.frameColor || '#c84232';
    const tireColor = o.tireColor || '#22262c';
    const rimColor = o.rimColor || '#d8dde3';
    const bodyColor = o.bodyColor || '#fbf7ee';
    const shadowColor = o.shadowColor || '#dfd5c3';
    const beakColor = o.beakColor || '#f2ad36';
    const pouchColor = o.pouchColor || '#e38d2b';
    const footColor = o.footColor || '#e07a24';
    const legColor = o.legColor || '#d97622';
    const eyeColor = o.eyeColor || '#15181d';
    const lw = o.lineWidth || 2.6;
    const spokeCount = o.spokeCount || 16;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Far leg (behind frame)
    ctx.strokeStyle = o.farLegColor || '#b55f1c';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y);
    ctx.lineTo(p.kneeL.x, p.kneeL.y);
    ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();

    // Far webbed foot
    ctx.fillStyle = o.farFootColor || '#b85f1b';
    traceWebbedFoot(ctx, p.pedalL, p.toeL, p.heelL);
    ctx.fill();

    // Far crank arm & pedal
    ctx.strokeStyle = '#555b66';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.crank.x, p.crank.y);
    ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.stroke();
    ctx.fillStyle = tireColor;
    ctx.fillRect(p.pedalL.x - 10, p.pedalL.y - 3, 20, 6);

    // Wheels
    for (const axle of [p.rearAxle, p.frontAxle]) {
      // Spokes
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.6;
      traceWheelSpokes(ctx, axle, p.wheelR - 5, p.wheelAngle, spokeCount);
      ctx.stroke();

      // Tire
      ctx.strokeStyle = tireColor;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2);
      ctx.stroke();

      // Rim highlight
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 9.5, 0, Math.PI * 2);
      ctx.stroke();

      // Hub
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chain & chainring
    ctx.strokeStyle = '#40454e';
    ctx.lineWidth = 2.4;
    traceChain(ctx, p);
    ctx.stroke();
    ctx.fillStyle = '#adb4be';
    ctx.beginPath();
    ctx.arc(p.crank.x, p.crank.y, p.chainringR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bike frame
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 7;
    traceBikeFrame(ctx, p);
    ctx.stroke();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    traceBikeFrame(ctx, p);
    ctx.stroke();

    // Saddle
    ctx.fillStyle = o.saddleColor || '#3c2e25';
    ctx.beginPath();
    ctx.moveTo(p.saddle.x - 20, p.saddle.y - 3);
    ctx.quadraticCurveTo(p.saddle.x + 2, p.saddle.y - 8, p.saddle.x + 20, p.saddle.y - 1);
    ctx.quadraticCurveTo(p.saddle.x + 6, p.saddle.y + 7, p.saddle.x - 18, p.saddle.y + 5);
    ctx.closePath();
    ctx.fill();

    // Tail
    ctx.fillStyle = shadowColor;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    traceTailPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = bodyColor;
    tracePelicanBodyPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    // Underbelly shading
    ctx.save();
    tracePelicanBodyPath(ctx, p);
    ctx.clip();
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(p.torsoCenter.x - 6, p.torsoCenter.y + 38, 62, 26, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck & head
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    tracePelicanNeckHeadPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    // Pouch & upper bill
    ctx.fillStyle = pouchColor;
    tracePouchPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = beakColor;
    traceUpperBeakPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#f8f2d8';
    ctx.beginPath();
    ctx.arc(p.eye.x, p.eye.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(p.eye.x + 2, p.eye.y, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Near leg (in front of frame)
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(p.hip.x, p.hip.y);
    ctx.lineTo(p.kneeR.x, p.kneeR.y);
    ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.strokeStyle = legColor;
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Near foot
    ctx.fillStyle = footColor;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR);
    ctx.fill();
    ctx.stroke();

    // Near crank & pedal
    ctx.strokeStyle = '#c8cfd8';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(p.crank.x, p.crank.y);
    ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.fillStyle = tireColor;
    ctx.fillRect(p.pedalR.x - 11, p.pedalR.y - 3.5, 22, 7);

    // Wing gripping handlebar
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    traceWingPath(ctx, p);
    ctx.fill();
    ctx.stroke();

    // Primary dark wing tips
    ctx.fillStyle = '#333740';
    ctx.beginPath();
    ctx.moveTo(p.wingElbowR.x - 18, p.wingElbowR.y + 8);
    ctx.lineTo(p.wingElbowR.x - 42, p.wingElbowR.y + 2);
    ctx.lineTo(p.shoulder.x - 36, p.shoulder.y + 12);
    ctx.lineTo(p.shoulder.x - 16, p.shoulder.y + 16);
    ctx.closePath();
    ctx.fill();

    // Optional custom hat/accessory slot
    if (o.afterDraw) o.afterDraw(ctx, p);

    ctx.restore();
  }

  // Draws unified pelican+bike silhouette (for shadows, Nosferatu, electrification outline, masks)
  function drawPelicanBikeSilhouette(ctx, p, fillStyle, strokeStyle, lineWidth) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (fillStyle) ctx.fillStyle = fillStyle;
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth || 2.5;
    }

    const doShape = () => {
      if (fillStyle) ctx.fill();
      if (strokeStyle) ctx.stroke();
    };

    // Wheels
    const isSolidSilhouette = !!fillStyle;
    for (const axle of [p.rearAxle, p.frontAxle]) {
      ctx.save();
      ctx.lineWidth = isSolidSilhouette ? Math.max(8, (lineWidth || 2.5) * 3.8) : (lineWidth || 8);
      ctx.strokeStyle = strokeStyle || fillStyle;
      ctx.beginPath();
      ctx.arc(axle.x, axle.y, p.wheelR - 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = isSolidSilhouette ? 2.4 : Math.max(1.5, (lineWidth || 2.5) * 0.45);
      traceWheelSpokes(ctx, axle, p.wheelR - 5, p.wheelAngle, 12);
      ctx.stroke();
      ctx.restore();
    }

    // Frame
    ctx.save();
    ctx.lineWidth = isSolidSilhouette ? 6.5 : (strokeStyle ? Math.max(2, (lineWidth || 3) * 1.4) : 6.5);
    ctx.strokeStyle = strokeStyle || fillStyle;
    traceBikeFrame(ctx, p);
    ctx.stroke();
    ctx.restore();

    // Legs
    ctx.save();
    ctx.lineWidth = isSolidSilhouette ? 9 : (strokeStyle ? Math.max(2, (lineWidth || 3) * 1.5) : 9);
    ctx.strokeStyle = strokeStyle || fillStyle;
    ctx.beginPath();
    ctx.moveTo(p.hipL.x, p.hipL.y); ctx.lineTo(p.kneeL.x, p.kneeL.y); ctx.lineTo(p.pedalL.x, p.pedalL.y);
    ctx.moveTo(p.hip.x, p.hip.y); ctx.lineTo(p.kneeR.x, p.kneeR.y); ctx.lineTo(p.pedalR.x, p.pedalR.y);
    ctx.stroke();
    ctx.restore();

    traceWebbedFoot(ctx, p.pedalL, p.toeL, p.heelL); doShape();
    traceWebbedFoot(ctx, p.pedalR, p.toeR, p.heelR); doShape();
    traceTailPath(ctx, p); doShape();
    tracePelicanBodyPath(ctx, p); doShape();
    tracePelicanNeckHeadPath(ctx, p); doShape();
    tracePouchPath(ctx, p); doShape();
    traceUpperBeakPath(ctx, p); doShape();
    traceWingPath(ctx, p); doShape();

    ctx.restore();
  }

  P.rig = {
    WHEEL_R,
    WHEEL_Y,
    REAR_AXLE_X,
    FRONT_AXLE_X,
    CRANK_X,
    CRANK_Y,
    CRANK_LEN,
    solveIK2,
    visitPoints,
    shiftPoseX,
    translatePose,
    rotatePoseAround,
    scalePoseAround,
    applyGroundHeightSample,
    setPoseShiftX,
    getPoseShiftX,
    withPoseShift,
    computePose,
    traceWheelSpokes,
    traceBikeFrame,
    traceChain,
    tracePelicanBodyPath,
    tracePelicanNeckHeadPath,
    traceUpperBeakPath,
    tracePouchPath,
    traceWingPath,
    traceTailPath,
    traceWebbedFoot,
    drawStandardPelicanBike,
    drawPelicanBikeSilhouette
  };
})(window);
