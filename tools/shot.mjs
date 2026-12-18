import path from 'node:path';
import { startStaticServer, openHeadlessPage } from './cdp.mjs';

const args = process.argv.slice(2);
const t = parseFloat(args[0] ?? '8.0');
const outPath = path.resolve(args[1] ?? `out/shot_${t.toFixed(2)}.png`);

const { server, url } = await startStaticServer();
const page = await openHeadlessPage({ url: `${url}/index.html?headless=1&t=${t}` });
try {
  await page.evaluate(`window.Pelican.renderAt(${t})`);
  await page.captureCanvasPNG(outPath);
  if (page.consoleErrors.length) {
    console.error('Console errors:', page.consoleErrors);
  }
  console.log(`Saved ${outPath} (t=${t}s)`);
} finally {
  await page.close();
  server.close();
}
