/* Founder Mode vertical trailer: capture the REAL game (demo/) for every gameplay slot.

   Each slot loads demo/index.html in Chrome at a 9:16 phone size (360x640 CSS px, device scale 3,
   so 1080x1920 pixels: full-bleed in the film, nothing cropped or boxed), drives it only through the
   game's own actions, its debug hook (window.__fm, FM.ui.act) and the project's own bot (run-bot.js),
   and records 30 fps frames under a virtual clock (vclock.js) so every frame is exactly where the
   game would be at that moment.

   Output per slot:  trailer/captures/<slot>.mp4    (H.264 crf 12, kept)
                     trailer/captures/<slot>.json   (per-frame ground colour, cue log, facts, element boxes)
                     <cache>/<slot>/f%04d.jpg       (frames for the renderer)

   Usage: node capture.js [slot ...]     (no args = all slots) */
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { execFileSync } = require('child_process');
const PW = process.env.PW_DIR || '/private/tmp/claude-501/s/433898538391/scratchpad/pw/node_modules/playwright-core';
const { chromium } = require(PW);

const TRAILER = path.resolve(__dirname, '..');
const DEMO = path.resolve(TRAILER, '..', 'demo');
const CAPS = path.join(TRAILER, 'captures');
const CACHE = process.env.TRAILER_CACHE || path.join(TRAILER, 'build', '.cache');
const FPS = 30, VW = 360, VH = 640, DSF = 3;

/* ---------- the run ----------
   Every slot replays ONE real run: the project's bot (demo/tests/bots.js) with its setup no. 120
   (founder Maya, co-founder Hana). The player's own choices: "Keep the doors open" on the launch
   post and "Go enterprise" when Hana wants to open-source; the bot plays everything else.
   Its course (find-run.js): start 5 Jan 2026 with $125k and 36 weeks of runway; Firstly launches
   first (Tate); the launch post; the compute bill; the fight with Hana; Della's generous term sheet;
   Omnilith copies the headline; Hana takes Omnilith's call in the stairwell; Firstly raises $80M;
   then, on 5 Apr 2027 (65 weeks, 15 months in), Ingrid's folder: $231.6M, counter at double 36%. */
const RUN = 120;
const FORCE = { 'The launch post': 0, 'Open or closed': 1 };
const NEW_RUN = `(function () { __fm.newGame(__trailerBot.setup(${RUN})); return true; })()`;
const until = (title) => `__trailerBot.playUntil(function (st, it) { return it && it.title === ${JSON.stringify(title)} ? it.id : null; }, { force: ${JSON.stringify(FORCE)} })`;
const HOME = `(function () { var u = FM.ui.debug.ui; u.card = null; u.sheet = null; u.scene = null; u.tab = 'office'; __fm.render(); return true; })()`;
const facts = () => { var st = __fm.state, S = __fm.sim; return { date: S.fmtDate(S.weekDate(st)), season: st.season, week: st.week, played: st.played, cash: Math.round(st.cash), runway: +S.runway(st).toFixed(1), arr: Math.round(st.arr) }; };

async function reach(p, title) {
  await p.evaluate(NEW_RUN);
  const id = await p.evaluate(until(title));
  if (typeof id !== 'string') throw new Error(`"${title}" not reached in run ${RUN}: ${id}`);
  return id;
}
// Answer the rest of this week's mail so the given item is the one waiting.
async function onlyWaiting(p, id) {
  await p.evaluate((id) => {
    var st = __fm.state, keep = st.inbox.find(function (x) { return x.id === id; }), saved = keep.answered; keep.answered = -1;
    __trailerBot.answerAll(st, {}); keep.answered = saved;
    st.inbox.splice(st.inbox.indexOf(keep), 1); st.inbox.unshift(keep);
  }, id);
}

const SLOTS = {
  /* Week 1, the home screen at three times the usual pixel density, so the film can fill the frame
     with one real figure (Runway 36 wks) and stay sharp. A still: a few frames, held by the edit. */
  'v-runway': {
    seconds: 0.2, dsf: 9,
    async setup(p) {
      await p.evaluate(NEW_RUN);
      await p.evaluate(() => { var st = __fm.state; __trailerBot.answerAll(st, {}); });
      await p.evaluate(HOME);
      return { preroll: 1.5, facts: await p.evaluate(facts) };
    },
    cues: []
  },
  /* Week 1 of the run: the home screen with the real cash and runway, then the five days placed
     with the game's own setDay action and End week. */
  'v-week1': {
    seconds: 4.2,
    async setup(p) {
      await p.evaluate(NEW_RUN);
      await p.evaluate(() => { var st = __fm.state; __trailerBot.answerAll(st, {}); __fm.sim.setPlan(st, [null, null, null, null, null, null, null]); });
      await p.evaluate(HOME);
      return { facts: await p.evaluate(facts) };
    },
    cues: [[1.40, 'setDay', '0|talk'], [1.62, 'setDay', '1|talk'], [1.84, 'setDay', '2|build'], [2.06, 'setDay', '3|sell'], [2.28, 'setDay', '4|build'], [2.70, 'click', '[data-k="cta"]']]
  },
  /* The launch post: Hana's marker, the zoom into her, the conversation ("4,000 sign-ups since
     lunch."), "Keep the doors open", the result. */
  'v-launch': {
    seconds: 4.6,
    async setup(p) {
      const id = await reach(p, 'The launch post'); await onlyWaiting(p, id); await p.evaluate(HOME);
      return { id, facts: await p.evaluate(facts) };
    },
    cues: (c) => [[0.25, 'click', `[data-mk="${c.id}"]`], [3.10, 'click', `[data-a="choose"][data-v="${c.id}|0"]`]]
  },
  /* The office through the run's seasons before the folder: the real home screen in the first week
     of Kitchen Table, Coworking and Loft (the game's own ground-colour turn between them). */
  'v-seasons': {
    seconds: 3.6,
    async setup(p) { await p.evaluate(NEW_RUN); await p.evaluate(() => { __trailerBot.answerAll(__fm.state, {}); }); await p.evaluate(HOME); },
    cues: [[1.10, 'season', 1], [2.30, 'season', 2]]
  },
  /* The compute bill: "Pay it and set alerts" (the bot's choice); the result shows what it cost. */
  'v-bill': {
    seconds: 2.6,
    async setup(p) {
      const id = await reach(p, 'The invoice has a scroll bar');
      await p.evaluate((id) => { var u = FM.ui.debug.ui; u.card = null; u.sheet = null; __fm.open({ type: 'item', id: id }); }, id);
      return { id, preroll: 1.0, facts: await p.evaluate(facts) };
    },
    cues: (c) => [[0.40, 'click', `[data-a="choose"][data-v="${c.id}|0"]`]]
  },
  /* Open or closed: the player picks "Go enterprise" against Hana; the result. */
  'v-enterprise': {
    seconds: 2.6,
    async setup(p) {
      const id = await reach(p, 'Open or closed');
      await p.evaluate((id) => { var u = FM.ui.debug.ui; u.card = null; u.sheet = null; __fm.open({ type: 'item', id: id }); }, id);
      return { id, preroll: 1.0, facts: await p.evaluate(facts) };
    },
    cues: (c) => [[0.40, 'click', `[data-a="choose"][data-v="${c.id}|1"]`]]
  },
  /* The folder: home in the last week of Loft with Ingrid's message waiting; Answer is pressed,
     the game opens The folder, the card scrolls to the three choices. Nothing is chosen. */
  'v-folder': {
    seconds: 7.0,
    async setup(p) {
      const id = await reach(p, 'The folder'); await onlyWaiting(p, id); await p.evaluate(HOME);
      return { id, facts: await p.evaluate(facts) };
    },
    cues: [[0.50, 'click', '[data-k="cta"]'], [1.90, 'scroll', '[data-scroll="scene"]|choices|1.1']]
  }
};

/* ---------- capture ---------- */
function serve(root) {
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.png': 'image/png' };
  const srv = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}

async function runSlot(browser, base, name) {
  const def = SLOTS[name];
  const dsf = def.dsf || DSF;
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: dsf, reducedMotion: 'no-preference' });
  await ctx.addInitScript({ path: path.join(__dirname, 'vclock.js') });
  await ctx.addInitScript({ path: path.join(__dirname, 'run-bot.js') });
  await ctx.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + 'index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => __vc.advance(1500));
  const c = (await def.setup(p)) || {};
  await p.evaluate((ms) => __vc.advance(ms), Math.round((c.preroll || 0.8) * 1000));
  const cues = (typeof def.cues === 'function' ? def.cues(c) : def.cues).slice().sort((a, b) => a[0] - b[0]);
  const dir = path.join(CACHE, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const n = Math.round(def.seconds * FPS), ground = [];
  let ci = 0, scroll = null;
  for (let i = 0; i < n; i++) {
    const t = i / FPS;
    while (ci < cues.length && cues[ci][0] <= t + 1e-6) {
      const [ct, kind, arg] = cues[ci++];
      if (kind === 'scroll') {
        // Scroll a container so the choices sit in view, eased over the given seconds.
        const [sel, what, dur] = String(arg).split('|');
        const r = await p.evaluate(([sel]) => {
          var sc = document.querySelector(sel); if (!sc) return 'missing ' + sel;
          var ch = sc.querySelector('[data-a="choose"]'); if (!ch) return 'no choices';
          var list = ch.parentElement, top = sc.scrollTop + list.getBoundingClientRect().top - sc.getBoundingClientRect().top;
          var target = Math.min(sc.scrollHeight - sc.clientHeight, top - 330);
          return { from: sc.scrollTop, to: Math.max(0, target) };
        }, [sel]);
        if (typeof r === 'string') throw new Error(`${name}: scroll ${r}`);
        scroll = { sel, t0: ct, dur: +dur, from: r.from, to: r.to };
        continue;
      }
      const ok = await p.evaluate(([kind, arg, force]) => {
        if (kind === 'click') { const el = document.querySelector(arg); if (!el) return 'missing ' + arg; el.click(); return true; }
        if (kind === 'setDay') { FM.ui.act.setDay(arg); FM.ui.debug.ui.sheet = null; FM.ui.debug.render(); return true; }
        if (kind === 'season') {
          var st = __fm.state;
          __trailerBot.playUntil(function (s, it) { return it === null && s.season === arg ? true : null; }, { force: force });
          __trailerBot.answerAll(st, {});
          var u = FM.ui.debug.ui; u.card = null; u.sheet = null; u.scene = null; u.tab = 'office'; __fm.render();
          return { season: st.season, ending: st.ending && st.ending.type, office: st.office, cash: Math.round(st.cash), arr: Math.round(st.arr) };
        }
        return 'unknown cue';
      }, [kind, arg, FORCE]);
      if (ok !== true && !(ok && ok.season != null)) throw new Error(`${name}: cue ${kind} ${arg} at ${ct}s: ${JSON.stringify(ok)}`);
      if (ok && ok.season != null) { if (ok.ending || ok.season !== arg) throw new Error(`${name}: run did not reach season ${arg}: ${JSON.stringify(ok)}`); c['season' + arg] = ok; }
    }
    if (i > 0) await p.evaluate(() => __vc.advance(1000 / 30));
    if (scroll) {
      const k = Math.max(0, Math.min(1, (t - scroll.t0) / scroll.dur)), e = -(Math.cos(Math.PI * k) - 1) / 2;
      await p.evaluate(([sel, y]) => { var sc = document.querySelector(sel); if (sc) sc.scrollTop = y; }, [scroll.sel, scroll.from + (scroll.to - scroll.from) * e]);
    }
    await p.evaluate(() => Promise.all(Array.from(document.images).map(im => im.complete ? (im.decode ? im.decode().catch(() => {}) : 0) : new Promise(r => { im.onload = im.onerror = r; }))));
    const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    fs.writeFileSync(path.join(dir, 'f' + String(i).padStart(4, '0') + '.jpg'), buf);
    ground.push(await p.evaluate(() => getComputedStyle(document.body).backgroundColor));
  }
  // Where the choices ended up (CSS px of the 360x640 screen), for the edit's press highlight.
  c.boxes = await p.evaluate(() => Array.from(document.querySelectorAll('[data-a="choose"]')).map(el => { const r = el.getBoundingClientRect(); return { text: el.innerText.replace(/\s+/g, ' ').trim(), x: r.x, y: r.y, w: r.width, h: r.height }; }));
  c.text = await p.evaluate(() => { const s = document.querySelector('[data-scroll="scene"]'); return s ? s.innerText.slice(0, 600) : null; });
  if (errs.length) console.warn(name, 'page errors:', errs);
  await ctx.close();
  fs.mkdirSync(CAPS, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(CAPS, name + '.mp4')]);
  fs.writeFileSync(path.join(CAPS, name + '.json'), JSON.stringify({ slot: name, fps: FPS, frames: n, viewport: [VW, VH], dsf: dsf, run: RUN, force: FORCE, captured: new Date().toISOString(), cues: cues.map(x => [x[0], x[1], String(x[2])]), info: c, ground }, null, 1));
  console.log('captured', name, n, 'frames', JSON.stringify(c.facts || ''));
}

(async () => {
  const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SLOTS);
  for (const w of want) if (!SLOTS[w]) throw new Error('unknown slot ' + w);
  const srv = await serve(DEMO);
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ channel: 'chrome' });
  try { for (const name of want) await runSlot(browser, base, name); }
  finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
