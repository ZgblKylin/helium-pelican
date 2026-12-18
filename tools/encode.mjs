import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { ROOT_DIR } from './cdp.mjs';

const args = process.argv.slice(2);
const fpsIdx = args.indexOf('--fps');
const fps = fpsIdx >= 0 ? args[fpsIdx + 1] : '30';
const framesDir = path.resolve(path.join(ROOT_DIR, 'out', 'frames'));
const wavPath = path.resolve(path.join(ROOT_DIR, 'out', 'soundtrack.wav'));
const mp4Path = path.resolve(path.join(ROOT_DIR, 'out', 'pelican-test-1080p.mp4'));

if (!fs.existsSync(framesDir)) throw new Error(`Missing frames dir: ${framesDir}`);
if (!fs.existsSync(wavPath)) throw new Error(`Missing WAV file: ${wavPath}`);

const ff = spawn('ffmpeg', [
  '-y',
  '-framerate', fps,
  '-i', path.join(framesDir, 'f_%05d.png'),
  '-i', wavPath,
  '-c:v', 'libx264',
  '-preset', 'medium',
  '-crf', '18',
  '-pix_fmt', 'yuv420p',
  '-c:a', 'aac',
  '-b:a', '192k',
  '-shortest',
  mp4Path
], { stdio: 'inherit' });

ff.on('exit', (code) => {
  if (code === 0) console.log(`Encoded MP4 successfully -> ${mp4Path}`);
  else process.exit(code || 1);
});
