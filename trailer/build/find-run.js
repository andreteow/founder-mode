/* Founder Mode vertical trailer: find the bot run that carries the film.
   Usage: node find-run.js [--all]   (prints qualifying runs, best first; put the number in capture.js RUN)
   The film (docs/TRAILER.md v3) needs, in ONE run, with the player's forced choices
   ("The launch post": keep the doors open; "Open or closed": go enterprise):
     Maya founds it with Hana; the launch post; the compute bill; the fight with Hana;
     and Ingrid's folder at the end of Series A. Bonus beats, scored: Firstly launched first,
     Della's generous term sheet, the journalist, 3am, Hana going quiet / taking Omnilith's call. */
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const PW = process.env.PW_DIR || '/private/tmp/claude-501/s/433898538391/scratchpad/pw/node_modules/playwright-core';
const { chromium } = require(PW);
const DEMO = path.resolve(__dirname, '..', '..', 'demo');
const FORCE = { 'The launch post': 0, 'Open or closed': 1 };
const N = +(process.env.RUNS || 400);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let f = path.join(DEMO, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true }); const p = await b.newPage();
  await p.addInitScript({ path: path.join(__dirname, 'run-bot.js') });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForTimeout(800);
  const res = await p.evaluate(([N, FORCE]) => {
    const out = [], B = __trailerBot.load(), S = FM.sim;
    for (let i = 0; i < N; i++) {
      const setup = B.base(i); __fm.newGame(Object.assign({}, setup)); const st = __fm.state;
      const log = { i, founder: setup.founder, cto: !!st.cto, runway0: Math.round(S.runway(st)), cash0: st.cash, start: S.fmtDate(S.weekDate(st)), ev: [], offices: [] };
      const seen = {};
      const r = __trailerBot.playUntil(function (st, it) {
        if (it === null && st.week === 0 && log.offices.length === st.season) log.offices.push(st.office);
        if (it && typeof it === 'object' && !seen[it.id]) {
          seen[it.id] = 1;
          log.ev.push({ t: it.title, s: st.season, w: st.week, n: st.played, date: S.fmtDate(S.weekDate(st)) });
          if (it.title === 'The folder') { log.folder = { date: S.fmtDate(S.weekDate(st)), n: st.played, body: it.body, cash: Math.round(st.cash), runway: Math.round(S.runway(st)), bond: Math.round(st.bond) }; return 'folder'; }
        }
        if (st.season === 3) return 'past';
        return null;
      }, { force: FORCE });
      log.stop = r; log.end = st.ending && st.ending.type;
      out.push(log);
    }
    return out;
  }, [N, FORCE]);
  const has = (r, t) => r.ev.some(e => e.t === t);
  const need = ['The launch post', 'The invoice has a scroll bar', 'Open or closed'];
  const bonus = ['Firstly launched first', 'The generous term sheet', 'Comment by Thursday?', '3am', 'Quiet in stand-up', 'A call in the stairwell', 'Advisor'];
  const ok = res.filter(r => r.founder === 'first' && r.cto && r.folder && need.every(t => has(r, t)));
  ok.forEach(r => { r.score = bonus.filter(t => has(r, t)).length; r.bonus = bonus.filter(t => has(r, t)); });
  ok.sort((a, b) => b.score - a.score);
  for (const r of ok.slice(0, process.argv.includes('--all') ? 999 : 12)) {
    console.log(JSON.stringify({ i: r.i, score: r.score, bonus: r.bonus, runway0: r.runway0, start: r.start, folder: r.folder, offices: r.offices }));
    console.log('   ' + r.ev.map(e => `${e.n}:${e.t}`).join(' | '));
  }
  console.log(ok.length, 'qualifying runs of', res.length, '; with folder at all:', res.filter(r => r.folder).length, '; Maya:', res.filter(r => r.founder === 'first').length);
  await b.close(); srv.close();
});
