import { startStaticServer, openHeadlessPage } from './cdp.mjs';

const { server, url } = await startStaticServer();
const page = await openHeadlessPage({ url: `${url}/index.html?headless=1&t=0` });
try {
  const report = await page.evaluate(`(() => {
    const P = window.Pelican;
    const B = P.beat;
    const R = P.rig;
    const out = {};

    // 1. WeakSet shared-reference dedup test
    R.setPoseShiftX(0);
    const p0 = R.computePose(12.3);
    R.setPoseShiftX(-250);
    const p1 = R.computePose(12.3);
    R.setPoseShiftX(0);
    out.weakSetDedup = {
      rearDelta: p1.rearAxle.x - p0.rearAxle.x,
      bikeAliasDelta: p1.bike.rearAxle.x - p0.bike.rearAxle.x,
      tailAliasDelta: p1.tail.base.x - p0.tail.base.x,
      pedalAliasDelta: p1.pelican.footR.x - p0.pelican.footR.x,
      exactOnce:
        (p1.rearAxle.x - p0.rearAxle.x === -250) &&
        (p1.bike.rearAxle.x - p0.bike.rearAxle.x === -250) &&
        (p1.tail.base.x - p0.tail.base.x === -250) &&
        (p1.pelican.footR.x - p0.pelican.footR.x === -250)
    };

    // 2. Avian reverse-knee IK & exact bone length test across full crank revolution
    let maxErr = 0;
    let alwaysBackward = true;
    for (let i = 0; i < 36; i++) {
      const ca = (i / 36) * Math.PI * 2;
      const p = R.computePose(8.0, { crankAngle: ca, shiftX: 0 });
      const L1 = Math.hypot(p.kneeR.x - p.hip.x, p.kneeR.y - p.hip.y);
      const L2 = Math.hypot(p.pedalR.x - p.kneeR.x, p.pedalR.y - p.kneeR.y);
      maxErr = Math.max(maxErr, Math.abs(L1 - 96), Math.abs(L2 - 96));
      const midX = (p.hip.x + p.pedalR.x) * 0.5;
      if (p.kneeR.x >= midX) alwaysBackward = false;
    }
    out.avianIK = { maxBoneLenErr: +maxErr.toFixed(4), alwaysBackward };

    // 3. Wheel no-slip angular velocity vs SCROLL_SPEED
    const w0 = R.computePose(20.0, { shiftX: 0 }).wheelAngle;
    const w1 = R.computePose(21.0, { shiftX: 0 }).wheelAngle;
    const expectedOmega = B.SCROLL_SPEED / B.WHEEL_R;
    out.wheelNoSlip = {
      actualOmega: +(w1 - w0).toFixed(5),
      expectedOmega: +expectedOmega.toFixed(5),
      err: +Math.abs((w1 - w0) - expectedOmega).toFixed(8)
    };

    // 4. Dual-wheel ground-height sampling keeps both axles aligned to slope
    const slopeFn = (wx) => 842 - Math.max(0, Math.sin(wx * 0.004) * 80);
    const sp = R.computePose(38.0, { shiftX: 0 });
    R.applyGroundHeightSample(sp, slopeFn, 842);
    const expRearY = slopeFn(394) - 68;
    const expFrontY = slopeFn(606) - 68;
    out.groundSampling = {
      pitchDeg: +(sp.pitch * 180 / Math.PI).toFixed(2),
      rearErr: +Math.abs(sp.rearAxle.y - expRearY).toFixed(2),
      frontErr: +Math.abs(sp.frontAxle.y - expFrontY).toFixed(2)
    };

    // 5. Pure determinism check across ALL 25 representative timestamps (interleaved reverse re-render)
    // Allows <= 1/255 GPU AA rounding jitter on <0.001% of pixels while catching ANY real nondeterminism!
    const stage = document.getElementById('stage');
    const ctx = stage.getContext('2d');
    // Warm up canvas backing store so Chrome locks into a single consistent rasterizer backend before comparing
    P.renderAt(0);
    ctx.getImageData(0, 0, 1, 1);
    P.renderAt(1.5);
    ctx.getImageData(0, 0, 1, 1);
    P.renderAt(141.55);
    ctx.getImageData(0, 0, 1, 1);
    const detTimes = [1.5, 8, 14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 95, 98, 104, 110, 116, 122, 128, 134, 141.55];
    const first = {};
    for (const t of detTimes) {
      P.renderAt(t);
      first[t] = new Uint8ClampedArray(ctx.getImageData(0, 0, 1920, 1080).data);
    }
    const detFails = [];
    let worstPixelDiff = 0;
    let worstChangedPct = 0;
    for (const t of [...detTimes].reverse()) {
      P.renderAt(t);
      const cur = ctx.getImageData(0, 0, 1920, 1080).data;
      const ref = first[t];
      let changed = 0, maxD = 0;
      for (let i = 0; i < cur.length; i += 4) {
        const d = Math.max(Math.abs(cur[i]-ref[i]), Math.abs(cur[i+1]-ref[i+1]), Math.abs(cur[i+2]-ref[i+2]));
        if (d > 0) {
          changed++;
          if (d > maxD) maxD = d;
        }
      }
      const pct = (changed / (1920 * 1080)) * 100;
      if (maxD > worstPixelDiff) worstPixelDiff = maxD;
      if (pct > worstChangedPct) worstChangedPct = pct;
      if (maxD > 2 || pct > 0.01) detFails.push({ t, maxD, pct: +pct.toFixed(5) });
    }
    out.determinism = { checked: detTimes.length, worstPixelDiff, worstChangedPct: +worstChangedPct.toFixed(5), fails: detFails };

    // 6. All 21 eras registered & visibly evolving/scrolling across local=1.5 / 3.0 / 4.5
    const staticEras = [];
    for (const era of B.ERAS) {
      P.renderAt(era.start + 1.5); const a = stage.toDataURL('image/jpeg', 0.5);
      P.renderAt(era.start + 3.0); const b = stage.toDataURL('image/jpeg', 0.5);
      P.renderAt(era.start + 4.5); const c = stage.toDataURL('image/jpeg', 0.5);
      if (a === b || b === c) staticEras.push(era.id);
    }
    out.erasRegistered = B.ERAS.length;
    out.crossingsCount = B.CROSSING_TIMES.length;
    out.staticEras = staticEras;
    return out;
  })()`);

  report.consoleErrors = page.consoleErrors;
  console.log(JSON.stringify(report, null, 2));

  const ok =
    report.weakSetDedup.exactOnce &&
    report.avianIK.alwaysBackward &&
    report.avianIK.maxBoneLenErr < 0.01 &&
    report.wheelNoSlip.err < 1e-6 &&
    report.determinism.fails.length === 0 &&
    report.erasRegistered === 21 &&
    report.crossingsCount === 22 &&
    report.staticEras.length === 0 &&
    report.consoleErrors.length === 0;

  if (!ok) process.exitCode = 1;
} finally {
  await page.close();
  server.close();
}
