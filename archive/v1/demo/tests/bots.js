/* Founder Mode: bot simulator. Plays thousands of seeded games per strategy and
   prints a balance table against GAME_SPEC section 12.
   Usage: node demo/tests/bots.js [games=1000] [--write]   (--write updates demo/BALANCE.md) */
'use strict';
var path = require('path');
var fs = require('fs');
var JS = path.join(__dirname, '..', 'js');
['config.js', 'content.js', 'events.js', 'sim.js'].forEach(function (f) { require(path.join(JS, f)); });
var FM = globalThis.FM, S = FM.sim, C = FM.content;

var N = parseInt(process.argv[2], 10) || 1000;
var WRITE = process.argv.indexOf('--write') >= 0;
var ONLY = (process.argv.find(function (a) { return a.indexOf('--only=') === 0; }) || '').slice(7);

/* ---------- Choice evaluation ---------- */
var BAD_FLAGS = { fudged: 14, aiwash: 14, datause: 12, promise: 6, messyBooks: 6, noncompliant: 8, overspend: 6, scandal: 25, nda: 4, guarantee: 1 };
function scoreFx(st, fx, it) {
  if (!fx) return 0;
  var s = 0, Wk = Math.max(2000, S.costs(st).total), rw = S.runway(st);
  function amt(v) {
    if (typeof v === 'number') return v;
    var m = /^([+-]?\d*\.?\d+)(W|A|S|ACV)?$/.exec(String(v)); if (!m) return 0;
    var n = parseFloat(m[1]);
    return m[2] === 'W' ? n * Wk : m[2] === 'A' ? n * Math.max(st.arr, 20000) : m[2] === 'S' ? n * [1, 3, 9, 25][st.season] : m[2] === 'ACV' ? n * 60000 * (1 + st.season) : n;
  }
  if (fx.cash != null) s += amt(fx.cash) / Wk * (rw < 10 ? 3 : 1.2);
  if (fx.arr != null) s += amt(fx.arr) / Math.max(st.arr, 20000) * 40;
  var w = { fit: 1.0, product: 0.7, debt: -0.5, hype: 0.25, trust: 0.4, bond: 0.35, rep: 0.25, margin: 0.8, moat: 0.5, pipe: 0.25,
    health: st.health < 45 ? 1.0 : 0.35, morale: st.morale < 40 ? 0.8 : 0.3, friends: 0.1, fitUnc: -0.1 };
  Object.keys(w).forEach(function (k) { if (fx[k] != null) s += amt(fx[k]) * w[k]; });
  if (fx.rel) Object.keys(fx.rel).forEach(function (k) { s += fx.rel[k] * 0.05; });
  if (fx.flag) [].concat(fx.flag).forEach(function (f) { s -= BAD_FLAGS[f] || 0; });
  if (fx.unflag) s += 4;
  if (fx.later) s -= 2;
  [fx.fx, fx.fx2].forEach(function (x) { if (x) s += scoreSpecial(st, x, it); });
  return s;
}
function scoreSpecial(st, x, it) {
  var k = x.split(':')[0], a = x.split(':')[1], rw = S.runway(st);
  switch (k) {
    case 'removed': return -200;
    case 'firesale': return st.warn >= 3 && rw < 2 && st.cap.inv.length === 0 ? -20 : -120;
    case 'acquihire': return rw < 3 ? 30 : -60;
    case 'sellGiant': return st.bot.sellGiant ? 100 : -50;
    case 'refuseGiant': return st.bot.sellGiant ? -40 : 40;
    case 'generous': return a === 'sign' ? (rw < 25 ? 25 : 8) : a === 'counter' ? 14 : (rw < 25 ? -20 : 0);
    case 'bootstrap': return S.defaultAlive(st) ? 10 : -10;
    case 'bridge': return rw < 8 ? 30 : -5;
    case 'layoffs': return rw < 5 ? 18 : -15;
    case 'downround': return rw < 5 ? 22 : -15;
    case 'pivot': return st.fit < 50 ? 15 : -10;
    case 'hireKey': return 8;
    case 'hireCounts': return rw > 30 ? 6 : -8;
    case 'loseTarget': case 'loseHire': return -10;
    case 'split5050': return 3;
    case 'officeLease': return -8;
    case 'lifestyle': return a === 'house' ? 4 : -2;
    case 'path': return a === st.bot.path ? 100 : -100;
    case 'bank': return a === 'calloway' ? 1 : 0;
    case 'priceIpo': return a === 'mid' ? 1 : 0;
    case 'ipoQ': return Number(a) * 100;
    case 'signOffer': return 100 - Number(a);
    case 'stayPrivate': return st.bot.path === 'private' ? 50 : -50;
    case 'takeStanding': return st.bot.path === 'private' ? -50 : 50;
    case 'acceptOffer': return 50;
    case 'declineOffers': return -30;
    case 'buyback': return -3;
    case 'secondary': return 4;
    case 'killPipeline': return -15;
    case 'hirePace': return Number(a) >= 1 ? (rw > 40 && st.fit >= 45 ? 6 : -4) : Number(a) > 0 ? 2 : (rw < 30 ? 5 : -6);
    case 'ctoLeave': return -25;
    case 'ctoAdvisor': return -8;
    default: return 0;
  }
}
function scoreOpt(st, o, it) {
  if (o.p != null) return o.p * scoreFx(st, o.win, it) + (1 - o.p) * scoreFx(st, o.lose, it);
  return scoreFx(st, o.fx, it);
}
function bestChoice(st, it) {
  if (it.kind === 'offer') {
    var best = 0, bs = -1;
    it.offers.forEach(function (o, i) { var v = o.post * o.close * (o.pref >= 2 ? 0.75 : 1) * (o.board ? 0.97 : 1); if (v > bs) { bs = v; best = i; } });
    return best;
  }
  if (it.kind === 'candidate') {
    var r = it.cand.range, mid = (r[0] + r[1]) / 2, rw = S.runway(st);
    if (rw > 26 && mid >= 9) return 0;
    if (rw > 26 && r[1] - r[0] > 4) return 1;
    return 2;
  }
  var bi = 0, bv = -1e9;
  it.opts.forEach(function (o, i) { var v = scoreOpt(st, o, it) + st.rnd() * 0.5; if (v > bv) { bv = v; bi = i; } });
  return bi;
}

/* ---------- Plans ---------- */
function balancedPlan(st) {
  var p = [], has = st.unlocked, rw = S.runway(st), fr = S.fitRange(st);
  function add(a, n) { for (var i = 0; i < n; i++) if (has[a] && p.length < 5) p.push(a); }
  if (st.health < 38) add('rest', 2); else if (st.health < 55) add('rest', 1);
  // Each season is named for its round: raise it, unless the cash plainly lasts past the next break.
  var needRaise = st.rounds < 4 && st.roundSeason !== st.season && !st.bootstrap && st.season < 3 &&
    (st.season === 0 ? st.week >= 2 : (rw < 80 || st.week >= 1));
  if (st.setup.diff === 'ramen' && st.season < 2 && rw < 4) add('freelance', 2);
  if (needRaise) add('raise', 2);
  if (st.season === 0) {
    add('talk', fr[0] < 55 ? 2 : 1);
    add('build', 1);
    add('sell', 1);
  } else {
    if (st.fit < 60) add('talk', 1);
    add('sell', 2);
    if (st.hype < 35 && rw > 15) add('market', 1);
    if (S.KEY_ROLES.filter(function (r) { return st.keys[r]; }).length < 3 && rw > 30) add('hire', 1);
    if (st.season >= 2 && st.moat < 30) add('research', 1);
    add('build', 1);
  }
  add('sell', 3); add('build', 2);
  if (st.health > 68 && st.season > 0) p.push('sell');
  return p;
}
function randomPlan(st) {
  var acts = S.availableActions(st).map(function (a) { return a.id; }), p = [];
  var n = 5 + Math.floor(st.rnd() * 3);
  for (var i = 0; i < n; i++) p.push(acts[Math.floor(st.rnd() * acts.length)]);
  return p;
}
function singlePlan(action) { return function (st) { var p = []; for (var i = 0; i < 5; i++) p.push(st.unlocked[action] ? action : 'build'); return p; }; }

/* ---------- One game ---------- */
function play(o) {
  var st = S.newGame(o.setup);
  var botSeed = (o.setup.seed * 2654435761) >>> 0, bs = { rng: botSeed };
  st.rnd = function () { return S.rnd(bs); };
  var random = o.policy === 'random';
  st.bot = { path: null, sellGiant: false };
  var safety = 0;
  while (!st.ending && safety++ < 400) {
    if (st.phase === 'week') {
      if (o.onWeek) o.onWeek(st);
      // Answer everything, including items that answers add (a closed round brings a hiring plan).
      var skip = {}, guard = 0;
      for (;;) {
        var it = st.inbox.filter(function (x) { return x.answered == null && x.opts.length && !skip[x.id]; })[0];
        if (!it || st.ending || guard++ > 30) break;
        skip[it.id] = true;
        if (it.kind === 'candidate' && random && st.rnd() < 0.5) continue;
        if (it.ev === 'endgame') st.bot.path = S.ipoEligible(st).ok ? 'ipo' : (random ? ['sale', 'private'][Math.floor(st.rnd() * 2)] : 'sale');
        if (it.ev === 'giant-offer') st.bot.sellGiant = random ? st.rnd() < 0.5 : giantPolicy(st);
        var idx = random ? Math.floor(st.rnd() * it.opts.length) : bestChoice(st, it);
        S.answer(st, it.id, idx);
      }
      if (st.ending) break;
      S.setPlan(st, (random ? randomPlan : o.plan || balancedPlan)(st));
      st.dirty = random ? st.rnd() < 0.3 : (st.season === 0 && st.debt < 25);
      var r = S.endWeek(st);
      if (!r) { st.inbox.forEach(function (it) { if (it.need && it.answered == null && it.opts.length) S.answer(st, it.id, 0); }); continue; }
      S.ackResult(st);
    } else if (st.phase === 'review') {
      if (st.offers && st.offers.length) S.reviewOffer(st, 0);
      var plan;
      if (random) plan = ['lean', 'plan', 'aggr'][Math.floor(st.rnd() * 3)];
      else {
        var fc = S.forecast(st);
        // A sensible player reads the forecast: no plan that lands short of six weeks at average luck.
        plan = st.fit >= 68 && !fc.aggr.short ? 'aggr' : st.fit >= 50 && !fc.plan.short ? 'plan' : 'lean';
      }
      if (o.montage) plan = o.montage;
      if (st.rounds > 0 && !st.salaryAsked && !random) { st.salary = 1; st.salaryAsked = true; }
      S.montage(st, plan);
      var em = S.emergencyPending(st);
      if (em) S.answer(st, em.id, random ? Math.floor(st.rnd() * em.opts.length) : bestChoice(st, em));
      if (o.onLand) o.onLand(st);
      S.ackMontage(st);
      if (st.ending) break;
    } else if (st.phase === 'result') S.ackResult(st);
    else break;
  }
  return st;
}
function giantPolicy(st) {
  // Sell unless the company looks like it can list on its own.
  // Sell when the company looks unlikely to make it on its own.
  return S.runway(st) < 12 || !S.defaultAlive(st) && st.cash < 4e6 || st.fit < 45;
}

function base(i, extra) {
  var o = { seed: 1000 + i * 7919, founder: C.founders[i % C.founders.length].id, space: C.spaces[Math.floor(i / 6) % C.spaces.length].id,
    product: i % 3, motion: C.motions[Math.floor(i / 3) % 3].id, diff: 'acc' };
  Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
  return o;
}
module.exports = { play: play, base: base, bestChoice: bestChoice, balancedPlan: balancedPlan };
if (require.main === module) main();
function main() {
/* ---------- Runs ---------- */
function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[Math.floor(a.length / 2)] : 0; }
var LOSE = { bankrupt: 1, stepped: 1, removed: 1, quit: 1, firesale: 1 };
function runSet(name, makeOpts) {
  var res = { name: name, n: N, lose: 0, sale: 0, ipo: 0, priv: 0, weeks: [], score: [], types: {}, warnFail: 0, exitVal: [],
    rw: [[], [], [], []], endBond: [], endMorale: [], minBond: [], ctoGone: 0, keyQuit: 0, staffQuit: 0, emerg: 0, goalMet: 0, goalNear: 0, goalN: 0 };
  for (var i = 0; i < N; i++) {
    var o = makeOpts(i);
    o.onWeek = function (st) { var r = S.runway(st); res.rw[st.season].push(isFinite(r) ? r : Infinity); st._minBond = Math.min(st._minBond == null ? 100 : st._minBond, st.cto === 'gone' ? 100 : st.bond); };
    o.onLand = function (st) { if (st.montage && st.montage.emergencyId) st._emerg = true; };
    var st = play(o);
    res.endBond.push(st.cto === 'gone' ? 0 : st.bond); res.endMorale.push(st.morale); res.minBond.push(st._minBond == null ? st.bond : st._minBond);
    if (st.cto === 'gone' || st.cto === 'advisor') res.ctoGone++;
    if (st.stats.keyQuits) res.keyQuit++;
    if (st.stats.quits) res.staffQuit++;
    if (st._emerg) res.emerg++;
    var g = st.stats.goals; if (g) { res.goalMet += g.met; res.goalNear += g.near; res.goalN += g.n; }
    var e = st.ending || { type: 'none' };
    res.types[e.type] = (res.types[e.type] || 0) + 1;
    if (LOSE[e.type]) res.lose++;
    else if (e.type === 'acquired') res.sale++;
    else if (e.type === 'ipo') res.ipo++;
    else res.priv++;
    if (e.type === 'bankrupt' && (st.stats.warnings || []).length < 3) res.warnFail++;
    res.weeks.push(st.played);
    res.score.push((e.value || 0) + (e.take || 0));
    res.exitVal.push(e.take || 0);
  }
  res.pLose = res.lose / N; res.pSale = res.sale / N; res.pIpo = res.ipo / N; res.pPriv = res.priv / N;
  res.medWeeks = median(res.weeks); res.medScore = median(res.score); res.meanTake = res.exitVal.reduce(function (a, b) { return a + b; }, 0) / N;
  return res;
}
var sets = [];
function want(n) { return !ONLY || n.indexOf(ONLY) >= 0; }
if (want('random')) sets.push(runSet('random', function (i) { return { setup: base(i), policy: 'random' }; }));
if (want('balanced')) sets.push(runSet('balanced', function (i) { return { setup: base(i), policy: 'balanced' }; }));
['talk', 'build', 'sell', 'market', 'raise', 'rest'].forEach(function (a) {
  if (want('only-' + a)) sets.push(runSet('only-' + a, function (i) { return { setup: base(i), policy: 'single', plan: singlePlan(a) }; }));
});
C.founders.forEach(function (f) { if (want('founder-' + f.id)) sets.push(runSet('founder-' + f.id, function (i) { return { setup: base(i, { founder: f.id }), policy: 'balanced' }; })); });
C.spaces.forEach(function (s) { if (want('space-' + s.id)) sets.push(runSet('space-' + s.id, function (i) { return { setup: base(i, { space: s.id }), policy: 'balanced' }; })); });
['rich', 'acc', 'ramen'].forEach(function (d) { if (want('diff-' + d)) sets.push(runSet('diff-' + d, function (i) { return { setup: base(i, { diff: d }), policy: 'balanced' }; })); });

function pc(x) { return (x * 100).toFixed(1) + '%'; }
function money(x) { return S.money(x); }
var rows = sets.map(function (r) {
  return '| ' + r.name + ' | ' + r.n + ' | ' + pc(r.pLose) + ' | ' + pc(r.pSale) + ' | ' + pc(r.pIpo) + ' | ' + pc(r.pPriv) + ' | ' + r.medWeeks + ' | ' + money(r.medScore) + ' | ' + money(r.meanTake) + ' | ' + r.warnFail + ' |';
});
function qt(a, p) { a = a.filter(function (x) { return x != null; }).slice().sort(function (x, y) { return x - y; }); if (!a.length) return '–'; var v = a[Math.min(a.length - 1, Math.floor(a.length * p))]; return isFinite(v) ? Math.round(v) : 'profitable'; }
var pressSets = sets.filter(function (r) { return ['random', 'balanced', 'diff-ramen', 'diff-rich'].indexOf(r.name) >= 0; });
var pressHead = '| Strategy | Runway S1 (p10 / p50 / p90 weeks) | S2 | S3 | S4 | Bond at end (p10 / p50 / p90) | Morale at end | Co-founder left or stepped back | A key hire quit | Staff quit | Landed in an emergency | Weekly goals met (near miss) |\n|---|---|---|---|---|---|---|---|---|---|---|---|';
var pressRows = pressSets.map(function (r) {
  function trio(a) { return qt(a, 0.1) + ' / ' + qt(a, 0.5) + ' / ' + qt(a, 0.9); }
  return '| ' + r.name + ' | ' + trio(r.rw[0]) + ' | ' + trio(r.rw[1]) + ' | ' + trio(r.rw[2]) + ' | ' + trio(r.rw[3]) + ' | ' + trio(r.endBond) + ' | ' + trio(r.endMorale) + ' | ' +
    pc(r.ctoGone / r.n) + ' | ' + pc(r.keyQuit / r.n) + ' | ' + pc(r.staffQuit / r.n) + ' | ' + pc(r.emerg / r.n) + ' | ' + pc(r.goalMet / Math.max(1, r.goalN)) + ' (' + pc(r.goalNear / Math.max(1, r.goalN)) + ') |';
});
var head = '| Strategy | Games | Lose | Sell | IPO | Private | Median weeks | Median score | Mean take-home | Cash deaths without 3 warnings |\n|---|---|---|---|---|---|---|---|---|---|';
console.log(head + '\n' + rows.join('\n'));
sets.forEach(function (r) { console.log(r.name, JSON.stringify(r.types)); });

// Checks against section 12.
function get(n) { return sets.filter(function (r) { return r.name === n; })[0]; }
var checks = [];
var R = get('random'), B = get('balanced');
if (R) { checks.push(['Random: 55-75% lose', R.pLose >= 0.55 && R.pLose <= 0.75, pc(R.pLose)]); checks.push(['Random: under 3% IPO', R.pIpo < 0.03, pc(R.pIpo)]); }
if (B) {
  checks.push(['Balanced: 20-35% lose', B.pLose >= 0.2 && B.pLose <= 0.35, pc(B.pLose)]);
  checks.push(['Balanced: 45-60% sell', B.pSale >= 0.45 && B.pSale <= 0.6, pc(B.pSale)]);
  checks.push(['Balanced: 12-25% IPO', B.pIpo >= 0.12 && B.pIpo <= 0.25, pc(B.pIpo)]);
  checks.push(['Balanced: median run 22-26 weeks', B.medWeeks >= 22 && B.medWeeks <= 26, B.medWeeks]);
  ['talk', 'build', 'sell', 'market', 'raise', 'rest'].forEach(function (a) {
    var s = get('only-' + a); if (s) checks.push(['Only ' + a + ' clearly worse than balanced (median score under half, or 10+ points more losses)', s.medScore < B.medScore * 0.5 || s.pLose >= B.pLose + 0.1, 'lose ' + pc(s.pLose) + ' vs ' + pc(B.pLose) + ', median score ' + money(s.medScore) + ' vs ' + money(B.medScore)]);
  });
}
function spread(prefix) {
  var xs = sets.filter(function (r) { return r.name.indexOf(prefix) === 0; });
  if (xs.length < 2) return null;
  var v = xs.map(function (r) { return r.medScore; });
  return { max: Math.max.apply(null, v), min: Math.min.apply(null, v), xs: xs };
}
['founder-', 'space-'].forEach(function (p) {
  var s = spread(p); if (!s) return;
  var winR = s.xs.map(function (r) { return 1 - r.pLose; });
  var ratio = Math.max.apply(null, winR) / Math.max(0.01, Math.min.apply(null, winR));
  checks.push([p + 'no one wins more than ~1.6x the weakest (survival rate)', ratio <= 1.6, ratio.toFixed(2) + 'x']);
});
var Rr = get('diff-ramen'), Ra = get('diff-acc'), Rc = get('diff-rich');
if (Rr && Ra) checks.push(['Ramen clearly harder than Accelerator', Rr.pLose > Ra.pLose + 0.08, pc(Rr.pLose) + ' vs ' + pc(Ra.pLose)]);
if (Rc && Ra) checks.push(['Rich Uncle easier than Accelerator', Rc.pLose < Ra.pLose, pc(Rc.pLose) + ' vs ' + pc(Ra.pLose)]);
sets.forEach(function (r) { if (r.warnFail) checks.push(['No cash death without 3 warnings: ' + r.name, false, r.warnFail]); });
var chk = checks.map(function (c) { return '| ' + c[0] + ' | ' + (c[1] ? 'Pass' : 'Miss') + ' | ' + c[2] + ' |'; });
console.log('\n| Target | Result | Value |\n|---|---|---|\n' + chk.join('\n'));
console.log('\n' + pressHead + '\n' + pressRows.join('\n'));

if (WRITE) {
  var md = fs.readFileSync(path.join(__dirname, '..', 'BALANCE.md'), 'utf8');
  var block = '<!-- table -->\n' + head + '\n' + rows.join('\n') + '\n\n| Target (GAME_SPEC section 12) | Result | Value |\n|---|---|---|\n' + chk.join('\n') + '\n<!-- /table -->';
  md = md.replace(/<!-- table -->[\s\S]*<!-- \/table -->/, block);
  var pblock = '<!-- pressure -->\n' + pressHead + '\n' + pressRows.join('\n') + '\n<!-- /pressure -->';
  if (/<!-- pressure -->/.test(md)) md = md.replace(/<!-- pressure -->[\s\S]*<!-- \/pressure -->/, pblock); else md += '\n' + pblock + '\n';
  fs.writeFileSync(path.join(__dirname, '..', 'BALANCE.md'), md);
  console.log('BALANCE.md updated.');
}
}
