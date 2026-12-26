import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const require = createRequire('/tmp/mocap-render/package.json');
const puppeteer = require('puppeteer-core');

const modulesLink = path.join(root, 'modules');
if (!fs.existsSync(modulesLink)) {
  fs.symlinkSync('/tmp/mocap-render/node_modules', modulesLink);
}

const rawDir = path.join(root, 'raw');
fs.mkdirSync(rawDir, { recursive: true });

const port = 8765;
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
  cwd: root,
  stdio: 'ignore',
});

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
  ],
});

const page = await browser.newPage();
page.on('console', (msg) => console.log('PAGE', msg.text()));
page.on('pageerror', (err) => console.log('PAGEERROR', err.message));
await page.setViewport({ width: 480, height: 640, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/render/index.html`, { waitUntil: 'networkidle0' });

for (let i = 0; i < 80; i++) {
  const ok = await page.evaluate(() => window.__ready && window.__ready());
  if (ok) break;
  await sleep(100);
  if (i === 79) throw new Error('model did not load');
}
const clips = await page.evaluate(() => window.__clips);
console.log('clips', clips);

async function capture(clip, count) {
  const meta = [];
  for (let i = 0; i < count; i++) {
    const frame = await page.evaluate(
      (name, index, n) => window.renderClipFrame(name, index, n),
      clip,
      i,
      count,
    );
    if (!frame) throw new Error('render failed ' + clip + ' ' + i);
    const png = Buffer.from(frame.png.split(',')[1], 'base64');
    const file = path.join(rawDir, `${clip.toLowerCase()}-${i}.png`);
    fs.writeFileSync(file, png);
    meta.push({
      index: i,
      neck: frame.neck,
      head: frame.head,
      helmet: frame.helmet,
      groundY: frame.groundY,
      time: frame.time,
      duration: frame.duration,
    });
    console.log(clip, i, 'neck', frame.neck.x.toFixed(1), frame.neck.y.toFixed(1));
  }
  fs.writeFileSync(path.join(rawDir, `${clip.toLowerCase()}-meta.json`), JSON.stringify(meta, null, 2));
}

await capture('walk', 8);
await capture('run', 8);
const fit = await page.evaluate(() => window.__fit);
console.log('fit', JSON.stringify(fit));

await browser.close();
server.kill();
console.log('captured');
