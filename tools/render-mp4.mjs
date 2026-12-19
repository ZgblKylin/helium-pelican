import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { startServer, DEFAULT_ROOT } from './serve.mjs';
import { launchBrowser, findFfmpegExecutable } from './browser.mjs';

function parseArgs(argv) {
  const opts = {
    fps: 30,
    from: 0,
    to: null,
    out: path.join(DEFAULT_ROOT, 'out', 'pelican-test.mp4'),
    wav: null,
    crf: 18,
    preset: 'medium',
    sampleRate: 48000,
    audioBitrate: '256k',
    format: 'png',
    jpegQuality: 0.94,
    audioOnly: false,
    skipAudio: false,
    keepWav: false,
    port: 0,
    timeout: 60000,
    allowErrors: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === '--fps') opts.fps = Number(next());
    else if (arg.startsWith('--fps=')) opts.fps = Number(arg.slice(6));
    else if (arg === '--from') opts.from = Number(next());
    else if (arg.startsWith('--from=')) opts.from = Number(arg.slice(7));
    else if (arg === '--to') opts.to = Number(next());
    else if (arg.startsWith('--to=')) opts.to = Number(arg.slice(5));
    else if (arg === '--out') opts.out = path.resolve(next());
    else if (arg.startsWith('--out=')) opts.out = path.resolve(arg.slice(6));
    else if (arg === '--wav') opts.wav = path.resolve(next());
    else if (arg.startsWith('--wav=')) opts.wav = path.resolve(arg.slice(6));
    else if (arg === '--crf') opts.crf = Number(next());
    else if (arg.startsWith('--crf=')) opts.crf = Number(arg.slice(6));
    else if (arg === '--preset') opts.preset = next();
    else if (arg.startsWith('--preset=')) opts.preset = arg.slice(9);
    else if (arg === '--sample-rate') opts.sampleRate = Number(next());
    else if (arg === '--audio-bitrate') opts.audioBitrate = next();
    else if (arg === '--format') opts.format = next();
    else if (arg === '--port') opts.port = Number(next());
    else if (arg === '--timeout') opts.timeout = Number(next());
    else if (arg === '--audio-only') opts.audioOnly = true;
    else if (arg === '--skip-audio') opts.skipAudio = true;
    else if (arg === '--keep-wav') opts.keepWav = true;
    else if (arg === '--allow-errors') opts.allowErrors = true;
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node tools/render-mp4.mjs [--fps 30|60] [--from 0] [--to 143] [--out out/pelican-test.mp4] [--crf 18] [--preset medium] [--format png|jpeg] [--audio-only|--skip-audio] [--keep-wav]',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!Number.isFinite(opts.fps) || opts.fps <= 0) throw new Error(`Invalid --fps: ${opts.fps}`);
  if (!Number.isFinite(opts.from) || opts.from < 0) throw new Error(`Invalid --from: ${opts.from}`);
  if (opts.to !== null && (!Number.isFinite(opts.to) || opts.to <= opts.from)) {
    throw new Error(`Invalid --to: ${opts.to} (must be > --from ${opts.from})`);
  }
  if (!['png', 'jpeg'].includes(opts.format)) throw new Error(`--format must be png or jpeg`);
  if (opts.audioOnly && opts.skipAudio) throw new Error('Cannot combine --audio-only and --skip-audio');
  return opts;
}

async function renderOfflineWavToFile(page, wavPath, sampleRate, fromT, duration) {
  console.log(`[render] Rendering offline audio WAV: from=${fromT.toFixed(2)}s, dur=${duration.toFixed(2)}s, sr=${sampleRate}Hz`);
  const info = await page.evaluate(`(async () => {
    let renderFn = window.PELICAN_AUDIO?.renderOfflineAudio;
    if (typeof renderFn !== 'function') {
      const mod = await import('/audio/engine.js');
      renderFn = mod.renderOfflineAudio;
    }
    if (typeof renderFn !== 'function') {
      throw new Error('renderOfflineAudio is not available on window.PELICAN_AUDIO or /audio/engine.js');
    }
    const audioBuf = await renderFn(${JSON.stringify(sampleRate)}, ${JSON.stringify(fromT)}, ${JSON.stringify(duration)});
    const channels = Math.min(2, audioBuf.numberOfChannels);
    const frames = audioBuf.length;
    const sr = audioBuf.sampleRate;
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = frames * blockAlign;
    const wav = new ArrayBuffer(44 + dataSize);
    const view = new DataView(wav);

    function writeStr(off, s) {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    }
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    const chData = [];
    for (let c = 0; c < channels; c++) chData.push(audioBuf.getChannelData(c));
    let offset = 44;
    let peak = 0;
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < channels; c++) {
        const s = chData[c][i];
        const a = Math.abs(s);
        if (a > peak) peak = a;
        const clamped = s < -1 ? -1 : (s > 1 ? 1 : s);
        view.setInt16(offset, Math.round(clamped * 32767), true);
        offset += 2;
      }
    }

    const bytes = new Uint8Array(wav);
    const chunkSize = 2 * 1024 * 1024;
    window.__PELICAN_WAV_BYTES = bytes;
    return {
      totalBytes: bytes.byteLength,
      chunkSize,
      numChunks: Math.ceil(bytes.byteLength / chunkSize),
      sampleRate: sr,
      channels,
      frames,
      peak,
    };
  })()`, { timeout: 300000 });

  fs.mkdirSync(path.dirname(wavPath), { recursive: true });
  const fd = fs.openSync(wavPath, 'w');
  try {
    for (let idx = 0; idx < info.numChunks; idx++) {
      const b64 = await page.evaluate(`(() => {
        const bytes = window.__PELICAN_WAV_BYTES;
        const start = ${idx * info.chunkSize};
        const end = Math.min(bytes.length, start + ${info.chunkSize});
        const slice = bytes.subarray(start, end);
        let bin = '';
        const step = 0x8000;
        for (let i = 0; i < slice.length; i += step) {
          bin += String.fromCharCode.apply(null, slice.subarray(i, Math.min(slice.length, i + step)));
        }
        return btoa(bin);
      })()`, { timeout: 60000 });
      fs.writeSync(fd, Buffer.from(b64, 'base64'));
    }
  } finally {
    fs.closeSync(fd);
    await page.evaluate('delete window.__PELICAN_WAV_BYTES');
  }

  console.log(
    `[render] Saved WAV ${wavPath} (${(info.totalBytes / (1024 * 1024)).toFixed(2)} MB, ${info.frames} frames, peak=${info.peak.toFixed(3)})`,
  );
  return info;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const ffmpegPath = opts.audioOnly ? null : findFfmpegExecutable();
  if (!opts.audioOnly && !ffmpegPath) {
    throw new Error('ffmpeg executable not found on PATH. Install ffmpeg or set FFMPEG_PATH.');
  }

  const startedAt = Date.now();
  const server = await startServer({ port: opts.port, quiet: true });
  const browser = await launchBrowser({ width: 1920, height: 1080, timeoutMs: opts.timeout });
  let tempWavPath = null;

  try {
    await browser.page.goto(`${server.url}/index.html?headless=1`, { timeout: opts.timeout });
    if (!opts.audioOnly) {
      await browser.page.waitForFunction(
        'document.querySelector("canvas") && (typeof window.renderAt === "function" || typeof window.PELICAN_STAGE?.renderAt === "function")',
        { timeout: opts.timeout },
      );
      await browser.page.evaluate('document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true');
    } else {
      await browser.page.waitForFunction('document.readyState === "complete"', { timeout: opts.timeout });
    }

    const totalDur = await browser.page.evaluate('window.PELICAN_STAGE?.getMeta?.()?.totalDur ?? 143.0');
    const toT = opts.to === null ? totalDur : opts.to;
    const duration = toT - opts.from;
    if (duration <= 0) {
      throw new Error(`Computed render duration is non-positive (${duration}s).`);
    }

    const wavTarget = opts.audioOnly
      ? (opts.wav || opts.out.replace(/\.mp4$/i, '.wav'))
      : (opts.wav || path.join(os.tmpdir(), `pelican-audio-${Date.now()}.wav`));

    if (!opts.skipAudio) {
      await renderOfflineWavToFile(browser.page, wavTarget, opts.sampleRate, opts.from, duration);
      if (!opts.wav && !opts.audioOnly && !opts.keepWav) {
        tempWavPath = wavTarget;
      }
    }

    if (opts.audioOnly) {
      console.log(`[render] Audio-only export complete in ${((Date.now() - startedAt) / 1000).toFixed(2)}s`);
      return;
    }

    const totalFrames = Math.max(1, Math.round(duration * opts.fps));
    fs.mkdirSync(path.dirname(opts.out), { recursive: true });

    const ffmpegArgs = [
      '-y',
      '-hide_banner',
      '-loglevel', 'warning',
      '-f', 'image2pipe',
      '-vcodec', opts.format === 'jpeg' ? 'mjpeg' : 'png',
      '-framerate', String(opts.fps),
      '-i', 'pipe:0',
    ];
    if (!opts.skipAudio) {
      ffmpegArgs.push('-i', wavTarget);
    }
    ffmpegArgs.push(
      '-c:v', 'libx264',
      '-preset', opts.preset,
      '-crf', String(opts.crf),
      '-pix_fmt', 'yuv420p',
      '-r', String(opts.fps),
      '-movflags', '+faststart',
    );
    if (!opts.skipAudio) {
      ffmpegArgs.push('-c:a', 'aac', '-b:a', opts.audioBitrate, '-ar', String(opts.sampleRate), '-shortest');
    } else {
      ffmpegArgs.push('-an');
    }
    ffmpegArgs.push(opts.out);

    console.log(`[render] Spawning ffmpeg: ${ffmpegPath}`);
    console.log(`[render] Encoding ${totalFrames} frames (${opts.from.toFixed(2)}s..${toT.toFixed(2)}s @ ${opts.fps}fps, CRF ${opts.crf}) -> ${opts.out}`);

    const ff = spawn(ffmpegPath, ffmpegArgs, { stdio: ['pipe', 'inherit', 'pipe'] });
    let ffStderr = '';
    let ffExitCode = null;
    ff.stdin.on('error', () => {});
    ff.stderr.on('data', (chunk) => { ffStderr += chunk.toString('utf8'); });
    const ffClosePromise = new Promise((resolve, reject) => {
      ff.once('error', reject);
      ff.once('close', (code) => {
        ffExitCode = code;
        resolve(code);
      });
    });

    const encStart = Date.now();
    for (let i = 0; i < totalFrames; i++) {
      if (ffExitCode !== null) {
        throw new Error(`ffmpeg exited unexpectedly with code ${ffExitCode} at frame ${i}.\n${ffStderr}`);
      }
      const t = opts.from + i / opts.fps;
      await browser.page.evaluate(`(() => {
        const fn = typeof window.renderAt === 'function' ? window.renderAt : window.PELICAN_STAGE.renderAt;
        fn(${t});
      })()`);
      const buf = await browser.page.getCanvasPngBuffer('canvas', {
        format: opts.format,
        quality: opts.jpegQuality,
      });
      if (!ff.stdin.write(buf)) {
        await Promise.race([once(ff.stdin, 'drain'), ffClosePromise]);
      }

      if ((i + 1) % Math.max(1, opts.fps) === 0 || i + 1 === totalFrames) {
        const elapsed = (Date.now() - encStart) / 1000;
        const rate = (i + 1) / Math.max(0.001, elapsed);
        const eta = (totalFrames - (i + 1)) / Math.max(0.001, rate);
        const pct = (((i + 1) / totalFrames) * 100).toFixed(1);
        console.log(`[render] Frame ${i + 1}/${totalFrames} (${pct}%) t=${t.toFixed(2)}s · ${rate.toFixed(1)} fps · ETA ${eta.toFixed(1)}s`);
      }
    }

    ff.stdin.end();
    const exitCode = await ffClosePromise;
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited with code ${exitCode}.\n${ffStderr}`);
    }
    if (ffStderr.trim()) {
      console.warn('[render] ffmpeg warnings:\n' + ffStderr.trim());
    }

    const stat = fs.statSync(opts.out);
    console.log(`[render] Exported ${opts.out} (${(stat.size / (1024 * 1024)).toFixed(2)} MB) in ${((Date.now() - startedAt) / 1000).toFixed(2)}s`);

    const errors = browser.page.getErrors();
    if (errors.length > 0) {
      console.error('[render] Browser errors detected:');
      for (const err of errors) console.error('  -', err);
      if (!opts.allowErrors) process.exitCode = 1;
    }
  } finally {
    await browser.close();
    await server.close();
    if (tempWavPath && fs.existsSync(tempWavPath)) {
      try {
        fs.unlinkSync(tempWavPath);
      } catch {
        // Ignore cleanup failure.
      }
    }
  }
}

main().catch((err) => {
  console.error('[render] Failed:', err.message);
  process.exit(1);
});
