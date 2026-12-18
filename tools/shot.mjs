import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPelicanSession } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const t = Number(process.argv[2] ?? '8.0');
const outPath = path.resolve(process.argv[3] || path.join(ROOT, 'out', `shot_${t.toFixed(2)}.png`));

fs.mkdirSync(path.dirname(outPath), { recursive: true });
let session;
try {
  session = await openPelicanSession(ROOT);
  const dataUrl = await session.renderFrameDataUrl(t, 'image/png', 1.0);
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  fs.writeFileSync(outPath, buf);
  console.log(`Saved ${outPath} (${(buf.length / 1024).toFixed(1)} KB) at t=${t}s`);
  if (session.consoleErrors.length) {
    console.warn('Warnings/Errors:', session.consoleErrors);
  }
} finally {
  if (session) await session.close();
}
