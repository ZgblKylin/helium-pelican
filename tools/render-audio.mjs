import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPelicanSession } from './cdp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outWav = path.resolve(process.argv[2] || path.join(ROOT, 'out', 'soundtrack.wav'));
const sr = Number(process.argv[3] || 44100);
fs.mkdirSync(path.dirname(outWav), { recursive: true });

let session;
try {
  console.log(`Rendering full 143s OfflineAudioContext soundtrack (${sr} Hz stereo PCM)...`);
  session = await openPelicanSession(ROOT);
  const b64 = await session.evalJs(`(async function(){
    const wav = await window.Pelican.AUDIO.renderFullWavBase64(${sr});
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < wav.length; i += chunk) {
      bin += String.fromCharCode.apply(null, wav.subarray(i, i + chunk));
    }
    return btoa(bin);
  })()`, true);
  const buf = Buffer.from(b64, 'base64');
  fs.writeFileSync(outWav, buf);
  console.log(`✓ Saved ${outWav} (${(buf.length / 1048576).toFixed(2)} MB)`);
} finally {
  if (session) await session.close();
}
