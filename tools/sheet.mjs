import fs from 'node:fs';
import path from 'node:path';
import { startStaticServer, openHeadlessPage, ROOT_DIR } from './cdp.mjs';

const outDir = path.join(ROOT_DIR, 'out', 'sheets');
fs.mkdirSync(outDir, { recursive: true });

const mode = process.argv[2] || 'all';

const { server, url } = await startStaticServer();
const page = await openHeadlessPage({ url: `${url}/index.html?headless=1&t=0` });

async function buildSheet(title, tiles, cols, tileW, tileH, outFile) {
  const dataUrl = await page.evaluate(`(async () => {
    const tiles = ${JSON.stringify(tiles)};
    const cols = ${cols};
    const tw = ${tileW};
    const th = ${tileH};
    const rows = Math.ceil(tiles.length / cols);
    const pad = 10;
    const header = 42;
    const c = document.createElement('canvas');
    c.width = cols * tw + (cols + 1) * pad;
    c.height = rows * (th + 22) + (rows + 1) * pad + header;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#f2e4c2';
    ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
    ctx.fillText(${JSON.stringify(title)}, pad, 28);

    const stage = document.getElementById('stage');
    for (let i = 0; i < tiles.length; i++) {
      const tile = tiles[i];
      window.Pelican.renderAt(tile.t);
      const r = Math.floor(i / cols);
      const col = i % cols;
      const x = pad + col * (tw + pad);
      const y = header + pad + r * (th + 22 + pad);
      ctx.drawImage(stage, x, y, tw, th);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, tw, th);
      ctx.fillStyle = '#e7edf5';
      ctx.font = 'bold 13px "Consolas", "Microsoft YaHei", monospace';
      ctx.fillText(tile.label, x + 4, y + th + 16);
    }
    return c.toDataURL('image/jpeg', 0.9);
  })()`);
  const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  fs.writeFileSync(outFile, Buffer.from(b64, 'base64'));
  console.log(`Saved ${path.relative(ROOT_DIR, outFile)}`);
}

try {
  const eras = await page.evaluate('window.Pelican.beat.ERAS.map(e => ({ num: e.num, id: e.id, zh: e.zh, start: e.start, mid: e.mid, end: e.end }))');

  if (mode === 'all' || mode === 'overview') {
    const tiles = [
      { t: 1.5, label: 'Intro t=1.5s' },
      { t: 2.8, label: 'Intro->1 t=2.8s' },
      ...eras.map((e) => ({ t: e.mid, label: `${String(e.num).padStart(2, '0')} ${e.zh} (${e.mid}s)` })),
      { t: 133.5, label: 'Outro Wall t=133.5s' },
      { t: 138.0, label: 'Outro Flash t=138.0s' },
      { t: 141.7, label: 'Outro Zip t=141.7s' }
    ];
    await buildSheet('Pelican Test — Overview (Intro + 21 Eras + Outro)', tiles, 5, 384, 216, path.join(outDir, 'overview.jpg'));
  }

  if (mode === 'all' || mode === 'scroll') {
    const localPts = [0.15, 1.5, 3.0, 4.5, 5.85];
    for (let grp = 0; grp < 3; grp++) {
      const slice = eras.slice(grp * 7, grp * 7 + 7);
      const tiles = [];
      for (const e of slice) {
        for (const lp of localPts) {
          tiles.push({ t: +(e.start + lp).toFixed(2), label: `#${e.num} ${e.id} +${lp}s` });
        }
      }
      await buildSheet(
        `Scroll 5-Frame Audit — Eras ${slice[0].num}-${slice[slice.length - 1].num}`,
        tiles, 5, 320, 180,
        path.join(outDir, `scroll_${slice[0].num}_${slice[slice.length - 1].num}.jpg`)
      );
    }
  }

  if (mode === 'all' || mode === 'transitions') {
    const crossings = await page.evaluate('window.Pelican.beat.CROSSING_TIMES');
    const tiles = [];
    for (let i = 0; i < crossings.length; i++) {
      const ct = crossings[i];
      tiles.push({ t: +(ct - 0.35).toFixed(2), label: `C${i} ${ct - 0.35}s` });
      tiles.push({ t: ct, label: `C${i} PEAK ${ct}s` });
      tiles.push({ t: +(ct + 0.35).toFixed(2), label: `C${i} ${ct + 0.35}s` });
    }
    const half = Math.ceil(tiles.length / 2);
    await buildSheet('Transitions Triplets Part 1 (Intro->1 .. 10->11)', tiles.slice(0, half), 6, 288, 162, path.join(outDir, 'transitions_1.jpg'));
    await buildSheet('Transitions Triplets Part 2 (11->12 .. 21->Outro)', tiles.slice(half), 6, 288, 162, path.join(outDir, 'transitions_2.jpg'));
  }

  if (mode === 'all' || mode === 'gags') {
    const tiles = [
      { t: 5 + 1 * 6 + 2.8, label: '02 Egypt Freeze' },
      { t: 5 + 4 * 6 + 2.8, label: '05 Song 1:3:1 Far' },
      { t: 5 + 5 * 6 + 2.9, label: '06 Qingming Bridge' },
      { t: 5 + 6 * 6 + 3.2, label: '07 Maya Counter' },
      { t: 5 + 8 * 6 + 3.0, label: '09 Bada Tail/Eye' },
      { t: 5 + 9 * 6 + 3.0, label: '10 Wayang Rods' },
      { t: 5 + 11 * 6 + 3.0, label: '12 Starry Vortex' },
      { t: 5 + 12 * 6 + 2.8, label: '13 Munch Scream' },
      { t: 5 + 13 * 6 + 2.8, label: '14 Bauhaus Explode' },
      { t: 5 + 14 * 6 + 3.2, label: '15 Nosferatu Climb' },
      { t: 94.85, label: '15->16 Electrify L/R' },
      { t: 95.15, label: '15->16 Electrify R' },
      { t: 5 + 15 * 6 + 2.8, label: '16 Lissajous Twist' },
      { t: 5 + 16 * 6 + 3.0, label: '17 8bit Coin+1UP' },
      { t: 5 + 17 * 6 + 4.0, label: '18 Chat Nudge Pin' },
      { t: 5 + 18 * 6 + 2.6, label: '19 Vapor TapeSkip' },
      { t: 5 + 19 * 6 + 4.5, label: '20 9:16 Video' },
      { t: 5 + 20 * 6 + 3.0, label: '21 SVG Scan Reveal' },
      { t: 134.0, label: 'Outro 22-Cell Wall' },
      { t: 141.7, label: 'Outro Pelican Zip' }
    ];
    await buildSheet('Signature Gags & Special Mechanics Audit', tiles, 4, 420, 236, path.join(outDir, 'gags.jpg'));
  }

  if (page.consoleErrors.length) {
    console.error('Console errors detected:', page.consoleErrors);
    process.exitCode = 1;
  } else {
    console.log('Zero console errors during sheet capture!');
  }
} finally {
  await page.close();
  server.close();
}
