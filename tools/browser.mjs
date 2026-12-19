import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function existingFile(candidates) {
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    } catch {
      // Ignore unreadable paths and keep probing.
    }
  }
  return null;
}

function lookupCommand(names) {
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  for (const name of names) {
    try {
      const res = spawnSync(cmd, [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      if (res.status === 0 && res.stdout) {
        const lines = res.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        const found = existingFile(lines);
        if (found) return found;
      }
    } catch {
      // Continue trying remaining names.
    }
  }
  return null;
}

export function findBrowserExecutable(overridePath = null) {
  const envCandidates = [
    overridePath,
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.EDGE_PATH,
  ];
  const fromEnv = existingFile(envCandidates);
  if (fromEnv) return fromEnv;

  const platform = process.platform;
  let candidates = [];

  if (platform === 'win32') {
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const local = process.env.LocalAppData || path.join(os.homedir(), 'AppData', 'Local');
    candidates = [
      path.join(pf, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(pf, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(local, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(pf, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      path.join(pf86, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      path.join(local, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
      path.join(pf, 'Chromium', 'Application', 'chrome.exe'),
      path.join(local, 'Chromium', 'Application', 'chrome.exe'),
      path.join(local, 'Vivaldi', 'Application', 'vivaldi.exe'),
    ];
  } else if (platform === 'darwin') {
    const home = os.homedir();
    candidates = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
      path.join(home, 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
      path.join(home, 'Applications/Chromium.app/Contents/MacOS/Chromium'),
      path.join(home, 'Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'),
    ];
  } else {
    candidates = [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge',
      '/usr/bin/microsoft-edge-stable',
      '/usr/bin/brave-browser',
    ];
  }

  return existingFile(candidates) || lookupCommand(
    platform === 'win32'
      ? ['chrome.exe', 'msedge.exe', 'chromium.exe', 'brave.exe']
      : ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'],
  );
}

export function findFfmpegExecutable(overridePath = null) {
  const fromOverride = existingFile([overridePath, process.env.FFMPEG_PATH]);
  if (fromOverride) return fromOverride;
  return lookupCommand(process.platform === 'win32' ? ['ffmpeg.exe', 'ffmpeg'] : ['ffmpeg']);
}

export function createCdpClient(wsUrl, { defaultTimeoutMs = 30000 } = {}) {
  if (typeof globalThis.WebSocket !== 'function') {
    throw new Error('Built-in WebSocket is required (Node 22+).');
  }

  const ws = new globalThis.WebSocket(wsUrl);
  let nextId = 1;
  let closed = false;
  const pending = new Map();
  const listeners = new Map();

  function emit(method, params) {
    const handlers = listeners.get(method);
    if (!handlers || handlers.size === 0) return;
    for (const fn of Array.from(handlers)) {
      try {
        fn(params);
      } catch {
        // Keep CDP dispatch loop healthy.
      }
    }
  }

  function rejectAll(err) {
    for (const entry of pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(err);
    }
    pending.clear();
  }

  const openPromise = new Promise((resolve, reject) => {
    const onOpen = () => {
      cleanup();
      resolve();
    };
    const onError = (ev) => {
      cleanup();
      reject(new Error(`CDP WebSocket connection failed: ${ev?.message || String(ev)}`));
    };
    const onClose = () => {
      cleanup();
      reject(new Error('CDP WebSocket closed before opening.'));
    };
    function cleanup() {
      ws.removeEventListener('open', onOpen);
      ws.removeEventListener('error', onError);
      ws.removeEventListener('close', onClose);
    }
    ws.addEventListener('open', onOpen);
    ws.addEventListener('error', onError);
    ws.addEventListener('close', onClose);
  });

  ws.addEventListener('message', (event) => {
    let msg;
    try {
      const raw = typeof event.data === 'string' ? event.data : Buffer.from(event.data).toString('utf8');
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (typeof msg.id === 'number') {
      const entry = pending.get(msg.id);
      if (!entry) return;
      pending.delete(msg.id);
      clearTimeout(entry.timer);
      if (msg.error) {
        entry.reject(new Error(`CDP ${entry.method} error (${msg.error.code}): ${msg.error.message}`));
      } else {
        entry.resolve(msg.result);
      }
    } else if (msg.method) {
      emit(msg.method, msg.params || {});
    }
  });

  ws.addEventListener('close', () => {
    closed = true;
    rejectAll(new Error('CDP WebSocket closed.'));
    emit('__close__', {});
  });

  ws.addEventListener('error', (ev) => {
    if (!closed) {
      emit('__error__', { message: ev?.message || 'WebSocket error' });
    }
  });

  function on(method, fn) {
    if (!listeners.has(method)) listeners.set(method, new Set());
    listeners.get(method).add(fn);
    return () => off(method, fn);
  }

  function off(method, fn) {
    const handlers = listeners.get(method);
    if (!handlers) return;
    handlers.delete(fn);
    if (handlers.size === 0) listeners.delete(method);
  }

  function waitForEvent(method, predicate = () => true, timeoutMs = defaultTimeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        unsubscribe();
        reject(new Error(`Timed out waiting for CDP event "${method}" after ${timeoutMs}ms.`));
      }, timeoutMs);
      const unsubscribe = on(method, (params) => {
        let matched = false;
        try {
          matched = Boolean(predicate(params));
        } catch (err) {
          clearTimeout(timer);
          unsubscribe();
          reject(err);
          return;
        }
        if (matched) {
          clearTimeout(timer);
          unsubscribe();
          resolve(params);
        }
      });
    });
  }

  async function send(method, params = {}, timeoutMs = defaultTimeoutMs) {
    await openPromise;
    if (closed) {
      throw new Error(`Cannot send CDP command "${method}": socket closed.`);
    }
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP command "${method}" timed out after ${timeoutMs}ms.`));
      }, timeoutMs);
      pending.set(id, { method, resolve, reject, timer });
      try {
        ws.send(JSON.stringify({ id, method, params }));
      } catch (err) {
        clearTimeout(timer);
        pending.delete(id);
        reject(err);
      }
    });
  }

  async function close() {
    if (closed) return;
    closed = true;
    try {
      ws.close();
    } catch {
      // Already closing/closed.
    }
    rejectAll(new Error('CDP client closed.'));
  }

  return { ready: openPromise, send, on, off, waitForEvent, close };
}

function waitForDevToolsEndpoint(child, timeoutMs) {
  return new Promise((resolve, reject) => {
    let stderrBuf = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Timed out waiting for DevTools endpoint after ${timeoutMs}ms.\nStderr:\n${stderrBuf}`));
    }, timeoutMs);

    const onData = (chunk) => {
      stderrBuf += chunk.toString('utf8');
      const match = /DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)[^\s\r\n]*)/.exec(stderrBuf);
      if (match && !settled) {
        settled = true;
        cleanup();
        resolve({ wsUrl: match[1], port: Number(match[2]) });
      }
    };

    const onExit = (code, signal) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Browser exited early (code=${code}, signal=${signal}).\nStderr:\n${stderrBuf}`));
    };

    const onError = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    };

    function cleanup() {
      clearTimeout(timer);
      child.stderr?.off('data', onData);
      child.off('exit', onExit);
      child.off('error', onError);
    }

    child.stderr?.on('data', onData);
    child.on('exit', onExit);
    child.on('error', onError);
  });
}

async function createPageTarget(port) {
  const endpoint = `http://127.0.0.1:${port}/json/new?about:blank`;
  const res = await fetch(endpoint, { method: 'PUT' });
  if (res.ok) {
    return res.json();
  }
  const fallback = await fetch(`http://127.0.0.1:${port}/json/list`);
  if (!fallback.ok) {
    throw new Error(`Failed to open CDP page target (HTTP ${res.status}/${fallback.status}).`);
  }
  const list = await fallback.json();
  const pageTarget = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pageTarget) {
    throw new Error('No CDP page target available.');
  }
  return pageTarget;
}

function removeDirQuietly(dirPath) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      return;
    } catch {
      // On Windows Chrome may briefly hold lock files right after exit.
      const end = Date.now() + 80;
      while (Date.now() < end) {
        // Brief sync wait only during final teardown.
      }
    }
  }
}

export async function launchBrowser({
  executablePath = null,
  width = 1920,
  height = 1080,
  deviceScaleFactor = 1,
  headless = true,
  extraArgs = [],
  timeoutMs = 25000,
  preferPuppeteer = false,
} = {}) {
  const browserPath = findBrowserExecutable(executablePath);
  if (!browserPath) {
    throw new Error(
      'No Chromium/Chrome/Edge executable found. Set CHROME_PATH to your browser binary.',
    );
  }

  // Optional puppeteer-core note: built-in raw CDP over Node WebSocket is preferred
  // for zero-dependency speed; preferPuppeteer is only honored when explicitly requested
  // and puppeteer-core is installed.
  if (preferPuppeteer) {
    try {
      const mod = await import('puppeteer-core');
      const puppeteer = mod.default || mod;
      const browser = await puppeteer.launch({
        executablePath: browserPath,
        headless: headless ? 'new' : false,
        defaultViewport: { width, height, deviceScaleFactor },
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio', ...extraArgs],
      });
      const pPage = await browser.newPage();
      const errors = [];
      pPage.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
      pPage.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
      });
      return {
        mode: 'puppeteer-core',
        browserPath,
        pid: browser.process()?.pid ?? null,
        port: null,
        page: {
          goto: (url, opts) => pPage.goto(url, { waitUntil: 'load', timeout: timeoutMs, ...opts }),
          evaluate: (exprOrFn, ...args) => pPage.evaluate(exprOrFn, ...args),
          setViewport: (w, h, dsf = 1) => pPage.setViewport({ width: w, height: h, deviceScaleFactor: dsf }),
          waitForFunction: (expr, opts = {}) => pPage.waitForFunction(expr, { timeout: timeoutMs, ...opts }),
          captureScreenshot: async (opts = {}) => Buffer.from(await pPage.screenshot({ type: opts.format || 'png', ...opts })),
          getCanvasPngBuffer: async (selector = 'canvas') => {
            const dataUrl = await pPage.evaluate((sel) => {
              const c = document.querySelector(sel);
              if (!c) throw new Error(`Canvas not found: ${sel}`);
              return c.toDataURL('image/png');
            }, selector);
            return Buffer.from(dataUrl.split(',')[1], 'base64');
          },
          getErrors: () => errors.slice(),
          clearErrors: () => { errors.length = 0; },
        },
        close: () => browser.close(),
      };
    } catch {
      // Fall through seamlessly to built-in raw CDP client.
    }
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pelican-cdp-'));
  const args = [
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-component-update',
    '--disable-extensions',
    '--disable-sync',
    '--disable-dev-shm-usage',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--mute-audio',
    '--hide-scrollbars',
    '--ignore-gpu-blocklist',
    ...(headless ? ['--headless=new'] : []),
    ...extraArgs,
    'about:blank',
  ];

  const child = spawn(browserPath, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  });

  let browserClient = null;
  let pageClient = null;
  let closed = false;

  async function close() {
    if (closed) return;
    closed = true;
    try {
      if (browserClient) {
        await browserClient.send('Browser.close', {}, 2500).catch(() => {});
      }
    } finally {
      await pageClient?.close().catch(() => {});
      await browserClient?.close().catch(() => {});
      if (child.exitCode === null && !child.killed) {
        child.kill();
        await new Promise((resolve) => {
          const t = setTimeout(() => {
            try {
              child.kill('SIGKILL');
            } catch {
              // Ignore.
            }
            resolve();
          }, 2000);
          child.once('exit', () => {
            clearTimeout(t);
            resolve();
          });
        });
      }
      removeDirQuietly(userDataDir);
    }
  }

  try {
    const { wsUrl: browserWsUrl, port } = await waitForDevToolsEndpoint(child, timeoutMs);
    browserClient = createCdpClient(browserWsUrl, { defaultTimeoutMs: timeoutMs });
    await browserClient.ready;

    const target = await createPageTarget(port);
    pageClient = createCdpClient(target.webSocketDebuggerUrl, { defaultTimeoutMs: timeoutMs });
    await pageClient.ready;

    const errors = [];
    pageClient.on('Runtime.exceptionThrown', (params) => {
      const desc = params?.exceptionDetails?.exception?.description
        || params?.exceptionDetails?.text
        || 'Unknown runtime exception';
      errors.push(`exception: ${desc}`);
    });
    pageClient.on('Runtime.consoleAPICalled', (params) => {
      if (params?.type === 'error') {
        const text = (params.args || [])
          .map((a) => a.value ?? a.description ?? a.type)
          .join(' ');
        errors.push(`console.error: ${text}`);
      }
    });
    pageClient.on('Log.entryAdded', (params) => {
      const entry = params?.entry;
      if (entry?.level === 'error') {
        const urlPart = entry.url ? ` (${entry.url})` : '';
        errors.push(`log.error: ${entry.text}${urlPart}`);
      }
    });

    await pageClient.send('Page.enable');
    await pageClient.send('Runtime.enable');
    await pageClient.send('Log.enable');
    await pageClient.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor,
      mobile: false,
    });

    async function evaluate(exprOrFn, ...rest) {
      let expression = exprOrFn;
      let options = rest[0];
      if (typeof exprOrFn === 'function') {
        const fnArgs = rest.map((a) => JSON.stringify(a === undefined ? null : a)).join(', ');
        expression = `(${exprOrFn.toString()})(${fnArgs})`;
        options = undefined;
      }
      const { awaitPromise = true, timeout = timeoutMs } = options || {};
      const res = await pageClient.send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise,
      }, timeout);
      if (res.exceptionDetails) {
        const detail = res.exceptionDetails.exception?.description || res.exceptionDetails.text;
        throw new Error(`Browser evaluate failed: ${detail}`);
      }
      return res.result?.value;
    }

    async function goto(url, { timeout = timeoutMs } = {}) {
      const loaded = pageClient.waitForEvent('Page.loadEventFired', () => true, timeout);
      const nav = await pageClient.send('Page.navigate', { url }, timeout);
      if (nav.errorText) {
        loaded.catch(() => {});
        throw new Error(`Navigation to ${url} failed: ${nav.errorText}`);
      }
      await loaded;
    }

    async function waitForFunction(predicateExpression, { timeout = timeoutMs, intervalMs = 50 } = {}) {
      const deadline = Date.now() + timeout;
      while (Date.now() < deadline) {
        const ok = await evaluate(`Boolean(${predicateExpression})`, { awaitPromise: false, timeout: 5000 }).catch(() => false);
        if (ok) return true;
        await new Promise((r) => setTimeout(r, intervalMs));
      }
      throw new Error(`Timed out waiting for condition: ${predicateExpression}`);
    }

    async function setViewport(w, h, dsf = 1) {
      await pageClient.send('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: dsf,
        mobile: false,
      });
    }

    async function captureScreenshot({ format = 'png', quality, clip, fromSurface = true, timeout = timeoutMs } = {}) {
      const params = { format, fromSurface };
      if (format === 'jpeg' && typeof quality === 'number') params.quality = quality;
      if (clip) params.clip = clip;
      const res = await pageClient.send('Page.captureScreenshot', params, timeout);
      return Buffer.from(res.data, 'base64');
    }

    async function getCanvasPngBuffer(selector = 'canvas', { format = 'png', quality = 0.92 } = {}) {
      const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
      const dataUrl = await evaluate(`(() => {
        const c = document.querySelector(${JSON.stringify(selector)});
        if (!c) throw new Error('Canvas not found: ' + ${JSON.stringify(selector)});
        return c.toDataURL(${JSON.stringify(mime)}, ${JSON.stringify(quality)});
      })()`);
      const comma = dataUrl.indexOf(',');
      if (comma === -1) throw new Error('Invalid canvas data URL');
      return Buffer.from(dataUrl.slice(comma + 1), 'base64');
    }

    return {
      mode: 'cdp',
      browserPath,
      pid: child.pid ?? null,
      port,
      page: {
        send: (method, params, timeout) => pageClient.send(method, params, timeout),
        on: (event, fn) => pageClient.on(event, fn),
        waitForEvent: (event, pred, timeout) => pageClient.waitForEvent(event, pred, timeout),
        goto,
        evaluate,
        setViewport,
        waitForFunction,
        captureScreenshot,
        getCanvasPngBuffer,
        getErrors: () => errors.slice(),
        clearErrors: () => { errors.length = 0; },
      },
      close,
    };
  } catch (err) {
    await close();
    throw err;
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const browser = findBrowserExecutable();
  const ffmpeg = findFfmpegExecutable();
  console.log(JSON.stringify({ browser, ffmpeg, node: process.version, platform: process.platform }, null, 2));
}
