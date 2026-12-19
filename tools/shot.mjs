import fs from 'node:fs';
import path from 'node:path';
import { startServer, DEFAULT_ROOT } from './serve.mjs';
import { launchBrowser } from './browser.mjs';

function parseArgs(argv) {
  const opts = {
    t: null,
    out: path.join(DEFAULT_ROOT, 'out', 'shot.png'),
    width: 1920,
    height: 1080,
    source: 'canvas',
    port: 0,
    timeout: 30000,
    selector: 'canvas',
    scene: null,
    local: 3.0,
    allowErrors: false,
    headlessQuery: true,
    url: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === '--t') opts.t = Number(next());
    else if (arg.startsWith('--t=')) opts.t = Number(arg.slice(4));
    else if (arg === '--out') opts.out = path.resolve(next());
    else if (arg.startsWith('--out=')) opts.out = path.resolve(arg.slice(6));
    else if (arg === '--width') opts.width = Number(next());
    else if (arg.startsWith('--width=')) opts.width = Number(arg.slice(8));
    else if (arg === '--height') opts.height = Number(next());
    else if (arg.startsWith('--height=')) opts.height = Number(arg.slice(9));
    else if (arg === '--source') opts.source = next();
    else if (arg.startsWith('--source=')) opts.source = arg.slice(9);
    else if (arg === '--port') opts.port = Number(next());
    else if (arg.startsWith('--port=')) opts.port = Number(arg.slice(7));
    else if (arg === '--timeout') opts.timeout = Number(next());
    else if (arg.startsWith('--timeout=')) opts.timeout = Number(arg.slice(10));
    else if (arg === '--selector') opts.selector = next();
    else if (arg === '--scene') opts.scene = Number(next());
    else if (arg.startsWith('--scene=')) opts.scene = Number(arg.slice(8));
    else if (arg === '--local') opts.local = Number(next());
    else if (arg.startsWith('--local=')) opts.local = Number(arg.slice(8));
    else if (arg === '--url') opts.url = next();
    else if (arg === '--allow-errors') opts.allowErrors = true;
    else if (arg === '--show-ui') opts.headlessQuery = false;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node tools/shot.mjs --t 8.0 --out out/test.png [--width 1920] [--height 1080] [--source canvas|page] [--scene N --local S] [--show-ui]');
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (opts.scene !== null) {
    if (!Number.isInteger(opts.scene) || opts.scene < 1 || opts.scene > 21) {
      throw new Error(`--scene must be 1..21, got ${opts.scene}`);
    }
    if (opts.t === null) {
      opts.t = 5.0 + (opts.scene - 1) * 6.0 + opts.local;
    }
  }
  if (opts.t === null) opts.t = 0;
  if (!Number.isFinite(opts.t)) throw new Error(`Invalid --t value: ${opts.t}`);
  if (!['canvas', 'page'].includes(opts.source)) {
    throw new Error(`--source must be canvas or page, got ${opts.source}`);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const startedAt = Date.now();
  const server = opts.url ? null : await startServer({ port: opts.port, quiet: true });
  const browser = await launchBrowser({
    width: opts.width,
    height: opts.height,
    timeoutMs: opts.timeout,
  });

  try {
    const targetUrl = opts.url || `${server.url}/index.html${opts.headlessQuery ? '?headless=1' : ''}`;
    await browser.page.goto(targetUrl, { timeout: opts.timeout });
    await browser.page.waitForFunction(
      'document.querySelector("canvas") && (typeof window.renderAt === "function" || typeof window.PELICAN_STAGE?.renderAt === "function")',
      { timeout: opts.timeout },
    );
    await browser.page.evaluate('document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true');

    const renderInfo = await browser.page.evaluate(`(async () => {
      const fn = typeof window.renderAt === 'function' ? window.renderAt : window.PELICAN_STAGE.renderAt;
      fn(${JSON.stringify(opts.t)});
      await new Promise((r) => requestAnimationFrame(() => r()));
      const c = document.querySelector(${JSON.stringify(opts.selector)});
      return {
        canvasWidth: c ? c.width : 0,
        canvasHeight: c ? c.height : 0,
        meta: window.PELICAN_STAGE?.getMeta ? window.PELICAN_STAGE.getMeta() : null,
      };
    })()`);

    let buf;
    if (opts.source === 'canvas') {
      buf = await browser.page.getCanvasPngBuffer(opts.selector);
    } else {
      buf = await browser.page.captureScreenshot({
        format: 'png',
        clip: { x: 0, y: 0, width: opts.width, height: opts.height, scale: 1 },
      });
    }

    fs.mkdirSync(path.dirname(opts.out), { recursive: true });
    fs.writeFileSync(opts.out, buf);

    const errors = browser.page.getErrors();
    const elapsedMs = Date.now() - startedAt;
    console.log(
      `[shot] Saved ${opts.out} (${buf.length} bytes, t=${opts.t.toFixed(3)}s, canvas=${renderInfo.canvasWidth}x${renderInfo.canvasHeight}, source=${opts.source}, ${elapsedMs}ms)`,
    );
    if (errors.length > 0) {
      console.error('[shot] Browser errors detected:');
      for (const err of errors) console.error('  -', err);
      if (!opts.allowErrors) process.exitCode = 1;
    }
  } finally {
    await browser.close();
    await server?.close();
  }
}

main().catch((err) => {
  console.error('[shot] Failed:', err.message);
  process.exit(1);
});
