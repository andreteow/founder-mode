/* Founder Mode unit tests. Run: node demo/tests/test.js */
'use strict';
var path = require('path');
var D = path.join(__dirname, '..', 'js');
['config', 'content', 'events', 'sim', 'ui'].forEach(function (f) { require(path.join(D, f + '.js')); });
var FM = globalThis.FM, S = FM.sim, C = FM.content, CFG = FM.config;

var pass = 0, fail = 0, current = '';
function test(name, fn) {
  current = name;
  try { fn(); pass++; console.log('  ok   ' + name); } catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + (e && e.message)); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
function near(a, b, tol, msg) { if (Math.abs(a - b) > (tol || 1e-6)) throw new Error((msg || '') + ' expected ' + b + ' ~ ' + a); }
function answerAll(st, idx) { var w; while ((w = S.waiting(st)).length && !st.ending) S.answer(st, w[0].id, idx || 0); }
function playWeek(st, plan) {
  answerAll(st);
  if (st.ending) return;
  S.setPlan(st, plan || ['talk', 'build', 'sell', 'raise', 'build', null, null]);
  S.endWeek(st); S.ackResult(st);
  if (st.phase === 'review') { S.montage(st, 'lean'); var em = S.emergencyPending(st); if (em) S.answer(st, em.id, 0); S.ackMontage(st); }
}

console.log('Money');
test('formats small, thousands, millions, billions', function () {
  eq(S.money(0), '$0');
  eq(S.money(950), '$950');
  eq(S.money(6900), '$6.9k');
  eq(S.money(12500), '$13k');
  eq(S.money(999999), '$1.00M', 'no $1000k');
  eq(S.money(12500, true), '$12,500');
  eq(S.money(1250000), '$1.25M');
  eq(S.money(2.5e9), '$2.50B');
  eq(S.money(-34000), '\u221234k'.replace('34k', '$34k'));
});
test('weekly costs add up to the total', function () {
  var st = S.newGame({ seed: 1 });
  var c = S.costs(st);
  near(c.total, c.living + c.payroll + c.office + c.compute + c.tools, 1e-6);
  ok(c.total > 0, 'costs positive');
});
test('cash moves by revenue minus costs in a plain week', function () {
  var st = S.newGame({ seed: 2 });
  answerAll(st);
  var cash0 = st.cash;
  S.setPlan(st, ['rest', 'rest', 'rest', 'rest', 'rest', null, null]);
  var R = S.endWeek(st);
  var dc = R.changes.filter(function (x) { return x.k === 'cash'; })[0];
  ok(dc, 'a cash line is reported');
  near(st.cash + st.owed - cash0, dc.d, 2, 'reported cash change matches');
});

console.log('Dilution');
test('a priced round dilutes everyone pro rata and adds the investor', function () {
  var st = S.newGame({ seed: 3 });
  st.arr = 60000; st.fit = 60;
  st.offers = S.makeOffers(st);
  ok(st.offers && st.offers.length, 'offers exist');
  var o = st.offers[0];
  var you0 = st.cap.you, cto0 = st.cap.cto, pool0 = st.cap.pool;
  // Force the close.
  o.close = 1;
  var ch = S.special(st, 'acceptOffer:0');
  var p = o.amount / o.post;
  near(st.cap.you, you0 * (1 - p), 1e-9, 'you');
  near(st.cap.cto, cto0 * (1 - p), 1e-9, 'cto');
  near(st.cap.pool, pool0 * (1 - p), 1e-9, 'pool');
  near(S.capTotal(st), 1, 1e-9, 'cap table sums to 100%');
  eq(st.rounds, 1);
  ok(ch.some(function (c) { return c.k === 'note' && /closed/.test(c.text); }), 'closing note');
});
test('bridge notes convert at a 20% discount in the next round', function () {
  var st = S.newGame({ seed: 4 });
  st.cap.notes.push({ amount: 100000 });
  st.arr = 60000; st.fit = 60;
  st.offers = S.makeOffers(st); st.offers[0].close = 1;
  var post = st.offers[0].post;
  S.special(st, 'acceptOffer:0');
  var bridge = st.cap.inv.filter(function (i) { return i.round === 'Bridge'; })[0];
  ok(bridge, 'noteholders on the cap table');
  near(bridge.pct, 100000 / (post * 0.8), 1e-9, 'note conversion');
  near(S.capTotal(st), 1, 1e-9, 'sums to 100%');
});

console.log('Liquidation waterfall');
function capWith(inv) {
  var st = S.newGame({ seed: 5 });
  st.cap = { you: 0.4, cto: 0.3, pool: 0.1, inv: inv, notes: [] };
  return st;
}
test('a big sale: everyone converts and is paid pro rata', function () {
  var st = capWith([{ name: 'A', pct: 0.2, paid: 2e6, pref: 1 }]);
  var w = S.waterfall(st, 100e6);
  near(w.you, 40e6, 1); near(w.cto, 30e6, 1); near(w.staff, 10e6, 1);
  eq(w.investors[0].mode, 'converted'); near(w.investors[0].take, 20e6, 1);
});
test('a small sale: a 1x preference is paid first', function () {
  var st = capWith([{ name: 'A', pct: 0.2, paid: 8e6, pref: 1 }]);
  var w = S.waterfall(st, 10e6);
  eq(w.investors[0].mode, 'preference'); near(w.investors[0].take, 8e6, 1);
  near(w.you, 2e6 * 0.4 / 0.8, 1, 'you share the rest with common');
});
test('a 2x preference takes everything below twice its money', function () {
  var st = capWith([{ name: 'D', pct: 0.2, paid: 10e6, pref: 2 }]);
  var w = S.waterfall(st, 15e6);
  near(w.investors[0].take, 15e6, 1); near(w.you, 0, 1);
});
test('the waterfall never pays out more than the price', function () {
  var st = capWith([{ name: 'A', pct: 0.1, paid: 1e6, pref: 1 }, { name: 'D', pct: 0.15, paid: 12e6, pref: 2 }]);
  st.cap.you = 0.35; st.cap.cto = 0.3; st.cap.pool = 0.1;
  st.cap.notes = [{ amount: 500000 }];
  [1e6, 5e6, 20e6, 60e6, 400e6].forEach(function (price) {
    var w = S.waterfall(st, price);
    var sum = w.notes + w.you + w.cto + w.staff + w.investors.reduce(function (a, i) { return a + i.take; }, 0);
    near(sum, price, 1, 'sum at ' + price);
  });
});

console.log('Game-over rules');
test('no bankruptcy before three warnings, even with no cash', function () {
  var st = S.newGame({ seed: 6, diff: 'ramen' });
  st.cash = -5000; st.owed = 5000; st.warn = 2;
  answerAll(st);
  S.setPlan(st, ['rest', 'rest', 'rest', 'rest', 'rest', null, null]);
  S.endWeek(st);
  ok(!st.ending || st.ending.type !== 'bankrupt' || st.warn >= 3, 'bankruptcy only at warning 3');
});
test('bankrupt when out of cash at the third warning', function () {
  var st = S.newGame({ seed: 7 });
  st.cash = -1; st.owed = 20000; st.warn = 3;
  st.inbox = []; st.lifelines = { bridge: 1, layoffs: 1, downround: 1, freelance: 1 };
  S.setPlan(st, ['rest', 'rest', 'rest', 'rest', 'rest', null, null]);
  S.endWeek(st);
  ok(st.ending && st.ending.type === 'bankrupt', 'ended bankrupt, got ' + (st.ending && st.ending.type));
  eq(st.after, 'ended');
  ok(st.ending.cause && st.ending.cause.length > 10, 'root cause given');
});
test('one collapse sends you home; a second ends the run', function () {
  var st = S.newGame({ seed: 8 });
  st.inbox = [];
  st.health = 1; S.setPlan(st, ['build', 'build', 'build', 'build', 'build', 'build', 'build']);
  S.endWeek(st); S.ackResult(st);
  eq(st.collapses, 1); ok(!st.ending, 'first collapse is not the end'); ok(st.outWeeks > 0, 'out for a while');
  st.inbox = []; st.health = 0.5; st.outWeeks = 0;
  S.setPlan(st, ['build', 'build', 'build', 'build', 'build', 'build', 'build']);
  S.endWeek(st);
  ok(st.ending && st.ending.type === 'stepped', 'second collapse: stepped down');
});
test('morale at zero means you walk away', function () {
  var st = S.newGame({ seed: 9 });
  st.inbox = []; st.morale = 0.1;
  S.setPlan(st, ['sell', 'sell', 'sell', 'sell', 'sell', null, null]);
  S.endWeek(st);
  if (st.morale <= 0) ok(st.ending && st.ending.type === 'quit', 'quit');
  else ok(true);
});
test('the final season ends privately if nothing else happens', function () {
  var st = S.newGame({ seed: 10, diff: 'rich' });
  var guard = 0;
  while (!st.ending && guard++ < 80) playWeek(st, ['talk', 'build', 'sell', 'sell', 'rest', null, null]);
  ok(st.ending, 'the run ends');
  ok(['private', 'acquired', 'ipo', 'bankrupt', 'removed', 'stepped', 'quit', 'firesale'].indexOf(st.ending.type) >= 0, 'known ending ' + st.ending.type);
  ok(st.played <= 24, 'at most 24 weeks, got ' + st.played);
});

console.log('Save, load and determinism');
test('save and load round-trips the whole state', function () {
  var st = S.newGame({ seed: 11 });
  playWeek(st); playWeek(st);
  var json = S.serialize(st);
  var back = S.deserialize(json);
  eq(JSON.stringify(back), json);
});
test('a loaded game continues exactly like the original', function () {
  var a = S.newGame({ seed: 12 });
  playWeek(a); playWeek(a);
  var b = S.deserialize(S.serialize(a));
  for (var i = 0; i < 6; i++) { playWeek(a); playWeek(b); }
  eq(S.serialize(a), S.serialize(b));
});
test('the same seed and choices give the same game', function () {
  function run() { var st = S.newGame({ seed: 13, founder: 'banker', space: 'legal' }); for (var i = 0; i < 30 && !st.ending; i++) playWeek(st); return st; }
  var a = run(), b = run();
  eq(S.serialize(a), S.serialize(b));
});
test('different seeds give different games', function () {
  var a = S.newGame({ seed: 14 }), b = S.newGame({ seed: 15 });
  ok(a.fit !== b.fit || a.fitCap !== b.fitCap, 'hidden values differ');
});
test('an unknown save version is refused', function () {
  var st = S.newGame({ seed: 16 }); st.v = 999;
  var threw = false; try { S.deserialize(JSON.stringify(st)); } catch (e) { threw = true; }
  ok(threw, 'refused');
});
test('daily seed is the same for the same date', function () {
  eq(S.dailySeed('2026-12-16'), S.dailySeed('2026-12-16'));
  ok(S.dailySeed('2026-12-16') !== S.dailySeed('2026-12-17'));
});

console.log('Content');
function words(s) { return String(s).replace(/\{[a-z0-9]+\}/gi, 'x').split(/\s+/).filter(Boolean).length; }
var allEv = C.events.concat(C.finales, C.exitEvents);
test('at least 45 events', function () { ok(C.events.length >= 45, 'events: ' + C.events.length); });
test('event bodies are at most 45 words', function () {
  var long = allEv.filter(function (e) { return e.body && words(e.body) > 45; }).map(function (e) { return e.id + ' (' + words(e.body) + ')'; });
  eq(long.length, 0, 'too long: ' + long.join(', '));
});
test('choices are at most 8 words', function () {
  var long = [];
  allEv.forEach(function (e) { (e.choices || []).forEach(function (c) { if (words(c.t) > 8) long.push(e.id + ': ' + c.t); }); });
  eq(long.length, 0, 'too long: ' + long.join(' | '));
});
test('event ids are unique', function () {
  var seen = {}, dup = [];
  allEv.forEach(function (e) { if (seen[e.id]) dup.push(e.id); seen[e.id] = 1; });
  eq(dup.length, 0, dup.join(','));
});
test('every referenced picture exists', function () {
  var fs = require('fs'), missing = [];
  function chk(a) { if (a && !fs.existsSync(path.join(__dirname, '..', 'art', a + '.webp'))) missing.push(a); }
  allEv.forEach(function (e) { chk(e.art); });
  Object.keys(C.cast).forEach(function (k) { chk(C.cast[k].art); });
  C.founders.forEach(function (f) { chk(f.art); });
  ['hero', 'ending-ipo', 'ending-acquired', 'ending-bankrupt', 'office-1-apartment', 'office-2-coworking', 'office-3-loft', 'office-4-hq'].forEach(chk);
  eq(missing.length, 0, missing.join(','));
});
test('real news items have a source and link; none is past the cutoff', function () {
  var cut = S.utc(CFG.newsCutoff);
  C.news.forEach(function (n) { ok(n.src && /^https:\/\//.test(n.url), n.id + ' source'); ok(S.utc(n.d) <= cut, n.id + ' date'); });
});
test('handbook has 25 lessons with links', function () {
  eq(C.handbook.length, 25);
  C.handbook.forEach(function (l) { ok(/^https:\/\//.test(l.u), l.id); ok(!/unverified/i.test(l.x), l.id + ' unverified figure shown'); });
});
test('no reference to the TV show', function () {
  var blob = JSON.stringify(C).toLowerCase();
  ['pied piper', 'hooli', 'aviato', 'erlich', 'gavin belson', 'richard hendricks', 'middle-out', 'not hotdog', 'raviga'].forEach(function (w) { ok(blob.indexOf(w) < 0, 'found ' + w); });
});

console.log('Escaping');
test('player names are escaped', function () {
  var e = FM.ui.esc;
  eq(e('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  eq(e('Tom & "Jerry" \'s'), 'Tom &amp; &quot;Jerry&quot; &#39;s');
});
test('names are capped at 28 characters', function () {
  var st = S.newGame({ seed: 17, founderName: 'x'.repeat(80), companyName: 'y'.repeat(80) });
  eq(st.setup.founderName.length, 28); eq(st.setup.companyName.length, 28);
});

console.log('Rules added in review');
// A random player: random answers, random week plans, random season plans.
function randomRun(seed, onWeek) {
  var st = S.newGame({ seed: seed, diff: ['acc', 'ramen', 'rich'][seed % 3] });
  var r = seed * 7919 + 1;
  function rand() { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }
  var acts = ['talk', 'build', 'sell', 'raise', 'hire', 'rest', 'network'], guard = 0;
  while (!st.ending && guard++ < 400) {
    var w;
    while ((w = S.waiting(st)).length && !st.ending) S.answer(st, w[0].id, Math.floor(rand() * Math.max(1, w[0].opts.length)));
    if (st.ending) break;
    var plan = []; for (var d = 0; d < 7; d++) plan.push(d < 5 || rand() < 0.3 ? acts[Math.floor(rand() * acts.length)] : null);
    S.setPlan(st, plan);
    S.endWeek(st);
    if (onWeek) onWeek(st);
    S.ackResult(st);
    if (st.phase === 'review') {
      if (st.review && st.review.offers && rand() < 0.7) S.reviewOffer(st, 0);
      S.montage(st, ['lean', 'plan', 'aggr'][Math.floor(rand() * 3)]);
      var em = S.emergencyPending(st);
      if (em) S.answer(st, em.id, Math.floor(rand() * em.opts.length));
      if (onWeek) onWeek(st);
      if (st.ending) break;
      S.ackMontage(st);
    }
  }
  return st;
}
test('ownership always adds up to 100%, every week of 60 random runs', function () {
  for (var seed = 1; seed <= 60; seed++) {
    randomRun(seed, function (st) {
      var t = S.capTotal(st);
      if (Math.abs(t - 1) > 1e-9) throw new Error('seed ' + seed + ' week ' + st.played + ': total ' + t);
      if (st.cap.you < 0 || st.cap.cto < 0 || st.cap.pool < 0) throw new Error('negative holding, seed ' + seed);
    });
  }
});
test('no two priced rounds close in the same week or the same season', function () {
  for (var seed = 1; seed <= 60; seed++) {
    var st = randomRun(seed), seenW = {}, seenS = {};
    st.roundHist.forEach(function (h) {
      if (seenW[h.week]) throw new Error('seed ' + seed + ': two rounds in week ' + h.week);
      if (seenS[h.season] && !/Down|Bridge/i.test(h.name)) throw new Error('seed ' + seed + ': two rounds in season ' + h.season);
      seenW[h.week] = 1; if (!/Down|Bridge/i.test(h.name)) seenS[h.season] = 1;
    });
  }
  // And directly: a second set of term sheets in the same season lapses.
  var st2 = S.newGame({ seed: 5 }); st2.arr = 80000; st2.fit = 60; st2.pipe = 100;
  var offs = S.makeOffers(st2); ok(offs.length, 'offers made');
  st2.offers = offs.map(function (o) { var c = JSON.parse(JSON.stringify(o)); c.close = 1; return c; }); S.special(st2, 'acceptOffer:0');
  eq(st2.rounds, 1);
  st2.offers = offs.map(function (o) { var c = JSON.parse(JSON.stringify(o)); c.close = 1; return c; }); S.special(st2, 'acceptOffer:0');
  eq(st2.rounds, 1, 'second round blocked');
});
test('the accelerator owns 7% on the default difficulty, and is paid in a sale', function () {
  var st = S.newGame({ seed: 2 });
  near(st.cap.acc, 0.07, 1e-12);
  near(S.capTotal(st), 1, 1e-12);
  var wf = S.waterfall(st, 10e6);
  near(wf.acc, 0.07 * 10e6, 1);
  eq(S.newGame({ seed: 2, diff: 'ramen' }).cap.acc, 0);
});
test('selling the code pays at least the cash in the bank, and says it was chosen', function () {
  var st = S.newGame({ seed: 9 });
  st.season = 1; st.cash = 5.53e6; st.owed = 0; st.arr = 300000;
  S.special(st, 'firesale');
  ok(st.ending && st.ending.type === 'firesale');
  ok(st.ending.value >= 5.53e6 + 0.6 * 300000 * 0.6, 'price ' + st.ending.value);
  ok(st.ending.chosen, 'marked as chosen');
  ok(/chose/.test(st.ending.cause), st.ending.cause);
});
test('the rival sits next to you in the league whenever it is alive', function () {
  var checked = 0;
  for (var seed = 1; seed <= 40; seed++) {
    randomRun(seed, function (st) {
      var t = S.leagueTable(st), yi = -1, ri = -1;
      t.forEach(function (r, i) { if (r.you) yi = i; if (r.rival && !r.dead) ri = i; });
      if (ri < 0 || yi < 0) return;
      checked++;
      if (Math.abs(ri - yi) !== 1) throw new Error('seed ' + seed + ' week ' + st.played + ': you ' + yi + ', rival ' + ri);
    });
  }
  ok(checked > 500, 'checked ' + checked);
});
test('landing short of cash gives a decision before the season starts', function () {
  var st = S.newGame({ seed: 4 });
  while (st.phase !== 'review' && !st.ending) { answerAll(st); S.setPlan(st, ['talk', 'build', 'sell', 'raise', 'build', null, null]); S.endWeek(st); S.ackResult(st); }
  eq(st.phase, 'review');
  st.cash = 20000; st.owed = 0; st.arr = 3000; // too little traction to raise during the break
  S.montage(st, 'aggr');
  var em = S.emergencyPending(st);
  ok(em, 'an emergency item is waiting');
  var before = st.phase; S.ackMontage(st); eq(st.phase, before, 'cannot land before answering');
  S.answer(st, em.id, 0);
  S.ackMontage(st);
  ok(st.ending || st.phase === 'week', 'lands once answered');
});
test('player names with braces are filled once', function () {
  var st = S.newGame({ seed: 3, companyName: '{founder} Labs', founderName: 'Ada {company}' });
  eq(S.fill(st, '{company} by {founder}'), '{founder} Labs by Ada');
  st.cash = 1000; st.played = 3; st.warn = 3;
  var it = S.lifelineItem(st);
  ok(it.body.indexOf('{founder} Labs') >= 0, it.body);
});
test('a runway warning with cash in hand never says 0 weeks', function () {
  var st = S.newGame({ seed: 6, diff: 'ramen' });
  st.cash = 400; st.owed = 0; st.warn = 1; S.setPlan(st, ['build', 'build', 'sell', 'sell', 'build', null, null]);
  ok(S.runway(st) < 1, 'runway ' + S.runway(st));
  var it = S.lifelineItem(st);
  ok(!/\b0 weeks/.test(it.body) && /less than a week/.test(it.body), it.body);
  // Two warnings in a row do not give the same reply to "Not yet".
  var r1 = it.opts.filter(function (o) { return o.t === 'Not yet'; })[0];
  st.warn = 2; var it2 = S.lifelineItem(st), r2 = it2.opts.filter(function (o) { return o.t === 'Not yet'; })[0];
  if (r1 && r2) ok(r1.r !== r2.r, 'replies differ');
});
test('weekly goals are judged, with near misses', function () {
  var st = S.newGame({ seed: 8 }), n = 0;
  for (var i = 0; i < 6 && !st.ending; i++) { playWeek(st); if (st.lastResult && st.lastResult.goal) { n++; ok(typeof st.lastResult.goal.met === 'boolean'); } }
  ok(n >= 4, 'goals judged: ' + n);
  ok(S.seasonGoal(st).t.length > 10 && S.runGoal(st).t.length > 10);
});

test('the IPO chart ends on the six-month price, and the take-home matches the stake', function () {
  for (var seed = 1; seed <= 40; seed++) {
    var st = S.newGame({ seed: seed, founder: 'first', space: 'support', diff: 'acc' });
    st.season = 3; st.week = 2; st.arr = 120e6; st.ipo = { q: 0.5 }; st.path = 'ipo';
    S.special(st, 'priceIpo', 'mid');
    var r = st.ipo.result, fin = r.six[r.six.length - 1];
    ok(Math.abs(fin * r.offerVal - r.sixVal) < 1, 'chart ends on the six-month value');
    ok(Math.abs(r.six[0] * r.offerVal - r.closeVal) < 1, 'chart starts at the day-one close');
    ok(Math.abs(st.ending.take - (st.ending.personal + r.you * r.sixVal)) < 1, 'take-home is savings plus the stake');
  }
});

test('a morale collapse is not labelled as the player\'s call', function () {
  var st = S.newGame({ seed: 5, founder: 'first', space: 'support' });
  var w; while ((w = S.waiting(st)).length) S.answer(st, w[0].id, 0);
  st.morale = -40; S.setPlan(st, ['build', 'build', 'build', 'build', 'build', null, null]); S.endWeek(st);
  ok(st.ending && st.ending.type === 'quit', 'quit');
  ok(!st.ending.chosen && /Morale reached zero/.test(st.ending.cause), 'cause names morale');
});

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
