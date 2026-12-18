import fs from 'node:fs';
import path from 'node:path';
import { startStaticServer, openHeadlessPage, ROOT_DIR } from './cdp.mjs';

const args = process.argv.slice(2);
const fpsIdx = args.indexOf('--fps');
const fps = fpsIdx >= 0 ? parseInt(args[fpsIdx + 1], 10) : 30;
const fromIdx = args.indexOf('--from');
const fromF = fromIdx >= 0 ? parseInt(args[fromIdx + 1], 10) : 0;
const toIdx = args.indexOf('--to');
const outDir = path.join(ROOT_DIR, 'out', 'frames');
fs.mkdirSync(outDir, { recursive: true });

const { server, url } = await startStaticServer();
const page = await openHeadlessPage({ url: `${url}/index.html?headless=1&t=0` });
try {
  const totalDur = await page.evaluate('window.Pelican.beat.TOTAL_DUR');
  const totalFrames = Math.ceil(totalDur * fps);
  const toF = toIdx >= 0 ? Math.min(totalFrames - 1, parseInt(args[toIdx + 1], 10)) : totalFrames - 1;
  console.log(`Rendering frames ${fromF}..${toF} (${fps} fps, ${totalDur}s total) -> ${outDir}`);
  const t0 = Date.now();
  for (let f = fromF; f <= toF; f++) {
    const t = f / fps;
    const fname = path.join(outDir, `f_${String(f).padStart(5, '0')}.png`);
    await page.evaluate(`window.Pelican.renderAt(${t.toFixed(6)})`);
    await page.captureCanvasPNG(fname);
    if ((f - fromF) % 60 === 0 || f === toF) {
      const elapsed = (Date.now() - t0) / 1000;
      const done = f - fromF + 1;
      console.log(`Frame ${f}/${toF} (${(done / Math.max(0.01, elapsed)).toFixed(1)} fps)`);
    }
  }
} finally {
  await page.close();
  server.close();
}
