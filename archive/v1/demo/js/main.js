/* Founder Mode: boot, hot reload and a hidden debug hook for screenshots. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, UI = FM.ui, D = UI.debug;

  function start(data) { UI.start(data || {}); }
  if (root.document && FM.GAME_NAME) root.document.title = FM.GAME_NAME;

  try { if (root.claude && root.claude.hot && root.claude.hot.snapshot) root.claude.hot.snapshot(function () { return UI.snapshot(); }); } catch (e) { /* not hosted */ }
  var hot = root.claude && root.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data != null ? hot.data : {});

  /* Hidden hook: window.__fm. No visible UI. Used for screenshots and browser checks. */
  var nextSeed = null;
  function autoAnswer(st) {
    var w;
    while ((w = S.waiting(st)).length && !st.ending) {
      S.answer(st, w[0].id, 0, true);
    }
  }
  function autoWeek(st) {
    autoAnswer(st);
    if (st.ending) return;
    var plan = st.season === 0 ? (st.week < 3 ? ['talk', 'talk', 'build', 'sell', 'build', null, null] : ['talk', 'build', 'sell', 'raise', 'raise', null, null]) : ['talk', 'build', 'sell', 'sell', st.roundSeason === st.season ? 'rest' : 'raise', null, null];
    S.setPlan(st, root.__fm.autoPlan || plan);
    S.endWeek(st);
    S.ackResult(st);
    if (st.phase === 'review') {
      if (st.review && st.review.offers) S.reviewOffer(st, 0);
      S.montage(st, 'plan');
      var em = S.emergencyPending(st);
      if (em) S.answer(st, em.id, 0);
      if (st.ending) return;
      S.ackMontage(st);
    }
  }
  function cur() { return D.state; }
  root.__fm = {
    sim: S, ui: D.ui, meta: D.meta,
    get state() { return D.state; },
    seed: function (n) { nextSeed = n >>> 0; return nextSeed; },
    newGame: function (o) {
      o = o || {};
      if (o.seed == null && nextSeed != null) o.seed = nextSeed;
      D.start(o);
      return D.state;
    },
    // Play automatically until the given season (0-3) starts.
    jump: function (season, o) {
      var st = cur();
      if (!st || o) { root.__fm.newGame(o || {}); st = cur(); }
      var guard = 0;
      while (st.season < season && !st.ending && guard++ < 60) autoWeek(st);
      D.ui.sheet = null; D.ui.screen = 'game'; D.ui.tab = 'inbox';
      D.render();
      return { season: st.season, week: st.week, ending: st.ending && st.ending.type };
    },
    weeks: function (n) { var st = cur(); for (var i = 0; i < n && !st.ending && st.phase === 'week'; i++) autoWeek(st); D.render(); return st.played; },
    // Put an event card in the inbox and open it.
    event: function (id) {
      var st = cur(), ev = S.evById(id);
      if (!st || !ev) return false;
      var it = S.makeItem(st, ev, ev.kind ? { kind: ev.kind } : {});
      if (C_isFinale(id)) it.kind = 'finale';
      st.inbox.unshift(it);
      D.ui.screen = 'game'; D.ui.tab = 'inbox';
      D.open({ type: 'item', id: it.id });
      return it.id;
    },
    // Force an ending. type: ipo, acquired, bankrupt, private, stepped, removed, quit, firesale.
    ending: function (type, o) {
      var st = cur();
      if (!st) return false;
      o = o || {};
      st.ending = null; D.ui.unlockNote = null;
      if (type === 'ipo') {
        var target = Math.max(st.arr, o.arr || 130e6);
        for (var i = 4; i >= 0; i--) st.arrHist.push(target / Math.pow(1.03, i));
        st.arr = target;
        st.ipo = st.ipo || { bank: 'Halberd & Finch', fee: 0.06, q: 0.1 };
        S.special(st, 'priceIpo:' + (o.price || 'mid'));
        st.phase = 'ipo'; D.ui.ipoStage = 'bell';
      } else {
        S.endGame(st, type, { price: o.price || Math.max(st.arr * 6, 30e6), buyer: o.buyer || 'Omnilith' });
        st.phase = 'ended';
      }
      D.ui.sheet = null;
      D.render();
      return st.ending && st.ending.type;
    },
    result: function () { var st = cur(); if (st && st.lastResult) { st.phase = 'result'; D.open({ type: 'result' }); } },
    tab: function (t) { D.tab(t); },
    open: function (s) { D.open(s); },
    render: function () { D.render(); },
    store: D.store
  };
  function C_isFinale(id) { return FM.content.finales.some(function (f) { return f.id === id; }); }
})(typeof window !== 'undefined' ? window : globalThis);
