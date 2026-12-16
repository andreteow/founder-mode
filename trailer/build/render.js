/* Founder Mode vertical trailer: render the picture frame by frame with Chrome (1080x1920).
   Usage: node render.js [--from 0] [--to 42.5] [--every 1] [--out picture.mp4 | --frames dir]
   Env:   STILLS=1  show each animated painting's still (trailer/art/) with the shot's camera move
                    instead of its HappyWan clip (the animatic, and the fallback for a missing clip). */
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { execFileSync, spawn } = require('child_process');
const PW = process.env.PW_DIR || '/private/tmp/claude-501/s/433898538391/scratchpad/pw/node_modules/playwright-core';
const { chromium } = require(PW);
const E = require('./edit.js');

const TRAILER = path.resolve(__dirname, '..'), ROOT = path.resolve(TRAILER, '..');
const CACHE = process.env.TRAILER_CACHE || path.join(TRAILER, 'build', '.cache');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const FROM = parseFloat(arg('from', 0)), TO = parseFloat(arg('to', E.duration)), EVERY = parseInt(arg('every', 1), 10);
const OUT = arg('out', null), FRAMES = arg('frames', null);


function prepare() {
  const counts = {}, grounds = {};
  for (const sh of E.shots) {
    const [kind, name] = sh.src.split(':');
    if (kind === 'clip') {
      const mp4 = path.join(TRAILER, 'clips', name + '.mp4');
      if (process.env.STILLS === '1' || !fs.existsSync(mp4)) {
        console.warn(`shot ${sh.n}: using the still fallback for ${name}` + (fs.existsSync(mp4) ? '' : ' (clip missing)'));
        sh.src = 'still:' + sh.still;
        continue;
      }
      const dir = path.join(CACHE, 'clips', name), stamp = path.join(dir, '.src');
      const st = fs.statSync(mp4), key = st.size + ':' + st.mtimeMs;
      if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== key) {
        fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
        execFileSync('ffmpeg', ['-v', 'error', '-i', mp4, '-q:v', '1', '-qmin', '1', '-start_number', '0', path.join(dir, 'f%04d.jpg')]);
        fs.writeFileSync(stamp, key);
      }
      counts['clips/' + name] = fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).length;
    } else if (kind === 'cap') {
      const dir = path.join(CACHE, name), mp4 = path.join(TRAILER, 'captures', name + '.mp4'), meta = path.join(TRAILER, 'captures', name + '.json');
      if (!fs.existsSync(mp4)) throw new Error(`missing capture ${name}: run node capture.js ${name}`);
      const m = JSON.parse(fs.readFileSync(meta, 'utf8'));
      const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.jpg')).length : 0;
      if (have !== m.frames) {
        fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
        execFileSync('ffmpeg', ['-v', 'error', '-i', mp4, '-q:v', '1', '-qmin', '1', '-start_number', '0', path.join(dir, 'f%04d.jpg')]);
      }
      counts[name] = m.frames; grounds[name] = m.ground;
    }
  }
  return { counts, grounds };
}

function serve() {
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    const f = u.startsWith('/cache/') ? path.join(CACHE, u.slice(7)) : path.join(ROOT, u);
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); r.end(d); });
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}

(async () => {
  const { counts, grounds } = prepare();
  const srv = await serve();
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--window-size=1080,1920', '--hide-scrollbars'] });
  const page = await browser.newPage({ viewport: { width: E.w, height: E.h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error', e.message));
  // Patched shots (still fallbacks) are passed into the page.
  await page.goto(`http://127.0.0.1:${srv.address().port}/trailer/build/composition.html`);
  await page.evaluate((srcs) => { window.EDIT.shots.forEach((s, i) => { s.src = srcs[i]; }); }, E.shots.map(s => s.src));
  await page.evaluate(([c, g]) => window.setup(c, g), [counts, grounds]);
  const cdp = await page.context().newCDPSession(page);
  let ff = null;
  if (OUT) {
    ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(E.fps / EVERY), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '10', '-pix_fmt', 'yuv420p', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  }
  if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
  const f0 = Math.round(FROM * E.fps), f1 = Math.min(Math.round(TO * E.fps), Math.round(E.duration * E.fps));
  const t0 = Date.now();
  for (let f = f0; f < f1; f += EVERY) {
    const t = f / E.fps;
    await page.evaluate((t) => window.renderAt(t), t);
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: E.w, height: E.h, scale: 1 }, captureBeyondViewport: true, optimizeForSpeed: true });
    const buf = Buffer.from(shot.data, 'base64');
    if (ff) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    if (FRAMES) fs.writeFileSync(path.join(FRAMES, 'f' + String(f).padStart(4, '0') + '.png'), buf);
    if ((f - f0) % 150 === 0) console.log(`frame ${f} (${t.toFixed(2)} s), ${((Date.now() - t0) / 1000).toFixed(0)} s elapsed`);
  }
  if (ff) { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close(); srv.close();
  console.log('rendered', Math.ceil((f1 - f0) / EVERY), 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's');
})().catch(e => { console.error(e); process.exit(1); });
