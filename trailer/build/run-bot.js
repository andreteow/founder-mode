/* In-page helper: loads the project's own bot (demo/tests/bots.js) into the running game and
   plays a run with it, so captures show a sensibly played real game. Injected by capture.js. */
window.__trailerBot = (function () {
  'use strict';
  var mod = null;
  function load() {
    if (mod) return mod;
    var x = new XMLHttpRequest(); x.open('GET', 'tests/bots.js', false); x.send();
    var shim = { join: function () { return ''; } };
    var module = { exports: {} }, req = function () { return shim; };
    req.main = null;
    var process = { argv: [] };
    (new Function('require', 'module', 'process', 'globalThis', '__dirname', x.responseText))(req, module, process, window, '');
    mod = module.exports; return mod;
  }
  function prep(st) {
    var S = FM.sim;
    if (!st._botRnd) { var bs = { rng: ((st.setup && st.setup.seed || 1) * 2654435761) >>> 0 }; st.rnd = function () { return S.rnd(bs); }; st._botRnd = true; }
    st.bot = st.bot || { path: null, sellGiant: false };
  }
  // Answer every open item the way the bot does (forced titles get the given choice).
  function answerAll(st, force, stop) {
    var B = load(), S = FM.sim; force = force || {}; prep(st);
    var skip = {}, guard = 0;
    for (;;) {
      var it = st.inbox.filter(function (x) { return x.answered == null && x.opts.length && !skip[x.id]; })[0];
      if (!it || st.ending || guard++ > 30) break;
      if (stop) { var r1 = stop(st, it); if (r1) return r1; }
      skip[it.id] = true;
      if (it.ev === 'endgame') st.bot.path = S.ipoEligible(st).ok ? 'ipo' : 'sale';
      if (it.ev === 'giant-offer') st.bot.sellGiant = false;
      S.answer(st, it.id, force[it.title] != null ? force[it.title] : B.bestChoice(st, it));
    }
    return null;
  }
  // Step the current UI state with the bot until stop(st, item) returns truthy.
  // Choices for named events can be forced (a player's choice): force = { 'The launch post': 0 }.
  function playUntil(stop, opt) {
    var B = load(), S = FM.sim, st = __fm.state; opt = opt || {};
    var force = opt.force || {};
    prep(st);
    for (var safety = 0; safety < 400 && !st.ending; safety++) {
      if (st.phase === 'week') {
        var r0 = stop(st, null); if (r0) return r0;
        var r1 = answerAll(st, force, stop); if (r1) return r1;
        if (st.ending) break;
        S.setPlan(st, B.balancedPlan(st));
        st.dirty = st.season === 0 && st.debt < 25;
        var r = S.endWeek(st);
        if (!r) { st.inbox.forEach(function (it) { if (it.need && it.answered == null && it.opts.length) S.answer(st, it.id, 0); }); continue; }
        S.ackResult(st);
      } else if (st.phase === 'review') {
        var r2 = stop(st, 'review'); if (r2) return r2;
        if (st.review && st.review.offers && st.review.offers.length) S.reviewOffer(st, 0);
        var fc = S.forecast(st);
        var plan = st.fit >= 68 && !fc.aggr.short ? 'aggr' : st.fit >= 50 && !fc.plan.short ? 'plan' : 'lean';
        if (st.rounds > 0 && !st.salaryAsked) { st.salary = 1; st.salaryAsked = true; }
        S.montage(st, plan);
        var em = S.emergencyPending(st);
        if (em) S.answer(st, em.id, B.bestChoice(st, em));
        S.ackMontage(st);
        if (st.ending) break;
      } else if (st.phase === 'result') S.ackResult(st);
      else break;
    }
    return stop(st, 'end') || null;
  }
  return { load: load, playUntil: playUntil, answerAll: answerAll, setup: function (i) { return Object.assign({}, load().base(i)); } };
})();
