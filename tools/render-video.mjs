import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openPelicanSession } from './cdp.mjs';

// Usage:
//   node tools/render-video.mjs [fps=30] [outMp4=out/pelican.mp4] [startSec=0] [durSec=143]
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fps = Number(process.argv[2] || 30);
const outMp4 = path.resolve(process.argv[3] || path.join(ROOT, 'out', 'pelican_test_1080p.mp4'));
const startSec = Number(process.argv[4] || 0);
const durSec = Number(process.argv[5] || 143);
const wavPath = path.join(ROOT, 'out', 'soundtrack.wav');

fs.mkdirSync(path.dirname(outMp4), { recursive: true });

let session;
try {
  session = await openPelicanSession(ROOT);

  // Render soundtrack WAV first if missing and rendering full video
  if (!fs.existsSync(wavPath)) {
    console.log('Soundtrack WAV missing — rendering via OfflineAudioContext...');
    const b64 = await session.evalJs(`(async function(){
      const wav = await window.Pelican.AUDIO.renderFullWavBase64(44100);
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < wav.length; i += chunk) {
        bin += String.fromCharCode.apply(null, wav.subarray(i, i + chunk));
      }
      return btoa(bin);
    })()`, true);
    fs.writeFileSync(wavPath, Buffer.from(b64, 'base64'));
    console.log('✓ Soundtrack WAV generated.');
  }

  const totalFrames = Math.round(durSec * fps);
  console.log(`Encoding ${totalFrames} frames (${durSec}s @ ${fps}fps, 1920x1080) -> ${outMp4}`);

  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(fps),
    '-i', '-',
    '-ss', String(startSec),
    '-t', String(durSec),
    '-i', wavPath,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-movflags', '+faststart',
    '-shortest',
    outMp4,
  ];
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr += d.toString('utf8'); });

  const t0Wall = Date.now();
  for (let i = 0; i < totalFrames; i++) {
    const t = startSec + i / fps;
    const dataUrl = await session.renderFrameDataUrl(t, 'image/jpeg', 0.94);
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
    if (i > 0 && i % Math.max(30, fps * 5) === 0) {
      const elapsed = (Date.now() - t0Wall) / 1000;
      const pct = ((i / totalFrames) * 100).toFixed(1);
      const rate = (i / elapsed).toFixed(1);
      console.log(`  frame ${i}/${totalFrames} (${pct}%) — ${rate} fps`);
    }
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on('close', r));
  if (code !== 0) {
    throw new Error(`ffmpeg exited with ${code}:\n${ffErr}`);
  }
  const sz = fs.statSync(outMp4).size;
  console.log(`✓ Done! ${outMp4} (${(sz / 1048576).toFixed(2)} MB)`);
} finally {
  if (session) await session.close();
}
