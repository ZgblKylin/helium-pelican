import fs from 'node:fs';
import path from 'node:path';
import { startStaticServer, openHeadlessPage, ROOT_DIR } from './cdp.mjs';

const outFile = path.resolve(process.argv[2] || path.join(ROOT_DIR, 'out', 'soundtrack.wav'));
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const { server, url } = await startStaticServer();
const page = await openHeadlessPage({ url: `${url}/index.html?headless=1&t=0` });
try {
  console.log('Rendering full 143s procedural soundtrack via OfflineAudioContext...');
  const info = await page.evaluate(`(async () => {
    const wavBytes = await window.Pelican.audio.renderOfflineWav(window.Pelican.beat.TOTAL_DUR, 44100);
    // Compute peak & RMS check from PCM samples
    const dv = new DataView(wavBytes.buffer, wavBytes.byteOffset + 44, wavBytes.byteLength - 44);
    let peak = 0, sumSq = 0;
    const count = Math.floor(dv.byteLength / 2);
    const step = 16;
    let sampled = 0;
    for (let i = 0; i < count; i += step) {
      const s = dv.getInt16(i * 2, true) / 32768;
      const a = Math.abs(s);
      if (a > peak) peak = a;
      sumSq += s * s;
      sampled++;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, sampled));
    // Encode base64 in chunks
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < wavBytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, wavBytes.subarray(i, i + chunk));
    }
    return { bytes: wavBytes.length, peak, rms, b64: btoa(bin) };
  })()`);

  const buf = Buffer.from(info.b64, 'base64');
  fs.writeFileSync(outFile, buf);
  console.log(`Saved ${outFile}: ${(buf.length / 1024 / 1024).toFixed(2)} MB | peak=${info.peak.toFixed(3)} | rms=${info.rms.toFixed(3)}`);
  if (page.consoleErrors.length) {
    console.error('Console errors:', page.consoleErrors);
    process.exitCode = 1;
  }
} finally {
  await page.close();
  server.close();
}
