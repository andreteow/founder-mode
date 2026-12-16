/* Founder Mode: interface. Reads and drives FM.sim; owns no game rules. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config;
  var UI = FM.ui = {};
  var doc = root.document;
  var app, side, toastEl;
  var st = null;
  var ui = {
    screen: 'title', tab: 'inbox', sheet: null, hud: false,
    setup: { step: 0, founder: 'first', space: 'support', product: 0, motion: 'self', diff: 'acc', founderName: '', companyName: '' },
    plan: 'plan', ipoStage: 'bell', confirmQuit: false, copyText: null, scroll: {}, prevHud: null, react: null
  };
  var meta = { runs: 0, lessons: {}, unlocked: {}, settings: { sound: false, reduce: false } };

  /* ---------- Storage, wrapped so the game runs without it ---------- */
  var KEY = { save: 'founder-mode.save.v1', hof: 'founder-mode.hof.v1', meta: 'founder-mode.meta.v1' };
  var store = {
    ok: true,
    get: function (k) { try { var v = root.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { store.ok = false; return null; } },
    set: function (k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { store.ok = false; return false; } },
    del: function (k) { try { root.localStorage.removeItem(k); } catch (e) { store.ok = false; } }
  };
  function saveGame() { if (st) store.set(KEY.save, st); }
  function saveMeta() { store.set(KEY.meta, meta); }

  /* ---------- Helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  UI.esc = esc;
  var money = S.money;
  function sign(x, f) { return (x > 0 ? '+' : x < 0 ? '−' : '±') + f(Math.abs(x)); }
  function signMoney(x) { return sign(x, function (v) { return money(v); }); }
  function signNum(x) { return sign(Math.round(x), function (v) { return String(v); }); }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 0 : d) + '%'; }
  function art(n) { return 'art/' + n + '.webp'; }
  function founder() { return S.founderOf(st); }
  function attrN(a) { return founder().a[a]; }
  function first(n) { return String(n).split(' ')[0]; }
  function reduced() { return meta.settings.reduce || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  var OFFICE_ART = ['office-1-apartment', 'office-2-coworking', 'office-3-loft', 'office-4-hq'];
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var LABEL = { arr: 'ARR', cash: 'Cash', fit: 'Fit', product: 'Product', debt: 'Tech debt', hype: 'Hype', pipe: 'Pipeline', moat: 'Moat', health: 'Health', morale: 'Morale', churn: 'Churn', trust: 'Investor trust', bond: 'Hana', rep: 'Reputation', margin: 'Gross margin', friends: 'Friendships', fitUnc: 'Fit uncertainty' };
  var INVERSE = { debt: 1, fitUnc: 1, churn: 1 };

  function castOf(who) {
    if (who === 'you') return { name: st ? st.setup.founderName : 'You', role: 'Founder', art: st ? founder().art : 'founder-first-timer' };
    return C.cast[who] || { name: who || '', role: '', art: null };
  }
  function avatar(who, cls) {
    var c = castOf(who);
    var name = who === 'you' ? 'You' : c.name;
    if (c.art) return '<span class="av ' + (cls || '') + '"><img src="' + art(c.art) + '" alt="" loading="lazy"></span>';
    var ini = String(name).replace(/^(Your|The|A|State) /, '').split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    return '<span class="av ' + (cls || '') + '" aria-hidden="true">' + esc(ini) + '</span>';
  }
  function bar(v, cls) { return '<span class="bar ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></span>'; }
  function tone(v, good, bad) { return v >= good ? 'good' : v <= bad ? 'bad' : 'warn'; }

  /* ---------- Sound (off by default) ---------- */
  var actx = null;
  function beep(kind) {
    if (!meta.settings.sound) return;
    try {
      actx = actx || new (root.AudioContext || root.webkitAudioContext)();
      var notes = { tap: [[660, .04]], good: [[523, .08], [784, .12]], bad: [[220, .16], [165, .2]], bell: [[1046, .5], [1318, .7], [784, .9]], coin: [[988, .06], [1318, .16]] }[kind] || [[440, .05]];
      var t = actx.currentTime;
      notes.forEach(function (n, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bell' ? 'sine' : 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(0.12, t + i * .09 + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * .09 + n[1]);
        o.connect(g); g.connect(actx.destination); o.start(t + i * .09); o.stop(t + i * .09 + n[1] + .05);
      });
    } catch (e) { /* no audio */ }
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }
  function confetti() {
    if (reduced()) return;
    var box = doc.createElement('div'); box.className = 'confetti';
    var cols = ['#a98bff', '#2dd4bf', '#fbbf24', '#ff7a6b', '#f3eefb'];
    for (var i = 0; i < 60; i++) {
      var p = doc.createElement('i');
      p.style.left = (Math.random() * 100) + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDelay = (Math.random() * .6) + 's'; p.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
      box.appendChild(p);
    }
    app.appendChild(box); setTimeout(function () { box.remove(); }, 3800);
  }

  /* ---------- Rendering ---------- */
  function render() {
    var sc = doc.getElementById('scroll');
    if (sc) ui.scroll[ui.tab] = sc.scrollTop;
    var html;
    if (ui.screen === 'title') html = viewTitle();
    else if (ui.screen === 'setup') html = viewSetup();
    else if (!st) { ui.screen = 'title'; html = viewTitle(); }
    else if (st.phase === 'review') html = viewReview();
    else if (st.phase === 'montage') html = viewMontage();
    else if (st.phase === 'ipo') html = viewIpo();
    else if (st.phase === 'ended') html = viewEnd();
    else { if (st.phase === 'result' && !ui.sheet) ui.sheet = { type: 'result' }; html = viewGame(); }
    if (ui.sheet) html += viewSheet();
    app.innerHTML = html;
    app.classList.toggle('reduce', !!meta.settings.reduce);
    var sc2 = doc.getElementById('scroll');
    if (sc2 && ui.keepScroll !== false) sc2.scrollTop = ui.scroll[ui.tab] || 0;
    ui.keepScroll = true;
    renderSide();
    afterRender();
    if (st && st.phase === 'ipo' && ui.ipoStage && ui.ipoStage !== 'bell') animateIpo();
  }
  UI.render = render;

  function afterRender() {
    // Count numbers up from last values.
    var els = app.querySelectorAll('[data-count]');
    if (!reduced()) {
      Array.prototype.forEach.call(els, function (el) {
        var to = parseFloat(el.getAttribute('data-count')), from = parseFloat(el.getAttribute('data-from'));
        if (!isFinite(from) || !isFinite(to) || from === to) return;
        var t0 = null, fmt = el.getAttribute('data-fmt');
        function step(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / 650), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e;
          el.textContent = fmt === 'money' ? money(v) : String(Math.round(v));
          if (k < 1) root.requestAnimationFrame(step);
        }
        root.requestAnimationFrame(step);
      });
    }
    if (ui.focus) {
      var f = app.querySelector(ui.focus); ui.focus = null;
      if (f) try { f.focus({ preventScroll: false }); } catch (e) { f.focus(); }
    }
    if (ui.afterHook) { var h = ui.afterHook; ui.afterHook = null; h(); }
  }

  var ABOUT_NAMES = 'Real companies and authors are named for context only; they are not affiliated with this game and do not endorse it.';
  /* ---------- Title ---------- */
  function viewTitle() {
    var save = store.get(KEY.save);
    // A run whose ending is decided but not yet seen can still be opened: the sale or listing is not lost.
    var canResume = save && save.v === FM.SAVE_VERSION && !(save.ending && save.ending.recorded);
    var decided = canResume && !!save.ending;
    var hof = store.get(KEY.hof) || [];
    var daily = meta.unlocked.daily;
    var today = todayStr();
    return '<section class="title">' +
      '<div class="title-art"><img src="' + art('hero') + '" alt="A founder in a hoodie at a kitchen table, laptop open, late at night."></div>' +
      '<div class="title-body">' +
      '<h1>' + esc(FM.GAME_NAME) + '</h1>' +
      '<p class="tag">Run an AI startup from the kitchen table to a sale, a stock market listing or the end of the money. About twenty minutes.</p>' +
      '<div class="actions">' +
      (canResume ? '<button class="btn primary block" data-a="resume">' + (decided ? 'See how your run ended' : 'Continue your run') + '<small class="sr"> saved</small></button>' : '') +
      '<button class="btn ' + (canResume ? '' : 'primary ') + 'block" data-a="new">New run</button>' +
      '<button class="btn block" data-a="surprise">Surprise me: start now</button>' +
      (daily ? '<button class="btn block ghost" data-a="daily">Daily run for ' + esc(today) + '</button>' : '') +
      '</div>' +
      (hof.length ? '<div class="card hof"><div class="lbl">Hall of fame</div>' + hofList(hof.slice(0, 3)) + '</div>' : '') +
      '<p class="meta">' + ABOUT_NAMES + ' ' + (daily ? '' : 'Finish a run to unlock the daily run and the bear market. ') + (store.ok ? 'Progress saves on this device.' : 'Saving is off in this browser, so a run lasts until you close the page.') + '</p>' +
      '</div></section>';
  }
  function hofList(list) {
    return '<table class="table hoft"><colgroup><col style="width:44%"><col style="width:28%"><col style="width:28%"></colgroup><tbody>' + list.map(function (h) {
      return '<tr><td>' + esc(h.company) + '<br><small class="warnless" style="color:var(--dim)">' + esc(h.title) + '</small></td><td>' + esc(endingWord(h.type)) + '</td><td class="r num">' + esc(money(h.score)) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function endingWord(t) { return { ipo: 'Listed', acquired: 'Sold', private: 'Private', bankrupt: 'Bankrupt', stepped: 'Stepped down', removed: 'Removed', quit: 'Quit', firesale: 'Sold for parts' }[t] || t; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* ---------- Setup ---------- */
  function viewSetup() {
    var s = ui.setup, body = '', head, foot;
    if (s.step === 0) {
      head = 'Who are you?';
      body = '<div class="pick" role="list">' + C.founders.map(function (f) {
        var a = f.a;
        return '<button class="card-pick" role="listitem" aria-pressed="' + (s.founder === f.id) + '" data-a="pickFounder" data-v="' + f.id + '">' +
          '<span class="por"><img src="' + art(f.art) + '" alt=""></span><span><h3>' + esc(f.name) + '</h3><p>' + esc(f.line) + '</p>' +
          '<span class="attrs">' + C.attrs.map(function (k) { return '<span class="attr">' + k + ' <b>' + a[k] + '</b></span>'; }).join('') + '</span>' +
          '<span class="trait">' + esc(f.trait) + ': ' + esc(f.traitText) + '</span></span></button>';
      }).join('') + '</div><p class="help">Attributes are out of 20. They shift the odds on choices and how much each day achieves.</p>';
      foot = '<button class="btn" data-a="surprise">Surprise me</button><button class="btn primary" data-a="setupNext">Next</button>';
    } else if (s.step === 1) {
      head = 'Pick a market';
      body = '<div class="pick">' + C.spaces.map(function (sp) {
        var P = ['Cost', 'Competition', 'Speed', 'Upside'];
        return '<button class="card-pick" aria-pressed="' + (s.space === sp.id) + '" data-a="pickSpace" data-v="' + sp.id + '" style="grid-template-columns:1fr">' +
          '<span><h3>' + esc(sp.name) + '</h3><p>' + esc(sp.blurb || '') + '</p>' +
          '<span class="pips">' + P.map(function (n, i) { return '<span class="pip">' + n + ' <i aria-label="' + sp.pips[i] + ' of 5">' + [1, 2, 3, 4, 5].map(function (k) { return '<span class="' + (k <= sp.pips[i] ? 'on' : '') + '"></span>'; }).join('') + '</i></span>'; }).join('') + '</span>' +
          '<span class="inc">Incumbents: ' + esc(sp.incumbents) + '</span>' +
          (sp.warn ? '<span class="warnline">' + esc(sp.warn) + (sp.src ? ' <small>(' + esc(sp.src.n) + ')</small>' : '') + '</span>' : '') + '</span></button>';
      }).join('') + '</div><p class="help">Pips run from 1 to 5. Incumbents are real companies, named only as the market you walk into.</p>' +
        '<p class="help">Sources for the figures: ' + C.spaces.filter(function (sp) { return sp.src; }).map(function (sp) {
          return '<a href="' + esc(sp.src.u) + '" target="_blank" rel="noopener noreferrer">' + esc(sp.name) + ' (' + esc(sp.src.n) + ')</a>';
        }).join(', ') + '.</p>';
      foot = '<button class="btn" data-a="setupBack">Back</button><button class="btn primary" data-a="setupNext">Next</button>';
    } else {
      head = 'The company';
      var sp2 = C.spaces.filter(function (x) { return x.id === s.space; })[0];
      var f2 = C.founders.filter(function (x) { return x.id === s.founder; })[0];
      body = '<div class="sect">Product</div><div class="choicegrid">' + sp2.products.map(function (p, i) {
        return '<button class="opt" aria-pressed="' + (s.product === i) + '" data-a="pickProduct" data-v="' + i + '"><b>' + esc(p.name) + '</b><span>' + esc(p.blurb || modText(p.mod)) + '</span></button>';
      }).join('') + '</div>' +
        '<div class="sect">How you sell</div><div class="seg">' + C.motions.map(function (m) {
          return '<button aria-pressed="' + (s.motion === m.id) + '" data-a="pickMotion" data-v="' + m.id + '">' + esc(m.name) + '<small>' + esc(m.blurb.split('.')[0]) + '</small></button>';
        }).join('') + '</div>' +
        '<div class="sect">Starting money</div><div class="seg">' + ['rich', 'acc', 'ramen'].map(function (d) {
          var D = CFG.difficulties[d];
          return '<button aria-pressed="' + (s.diff === d) + '" data-a="pickDiff" data-v="' + d + '">' + esc(D.name) + '<small>' + esc(money(D.cash, true)) + '</small></button>';
        }).join('') + '</div><p class="help">' + esc(CFG.difficulties[s.diff].blurb) + '</p>' +
        '<div class="field"><label for="fname">Your name</label><input id="fname" maxlength="28" autocomplete="off" data-in="founderName" value="' + esc(s.founderName) + '" placeholder="' + esc(f2.defaultName) + '"></div>' +
        '<div class="field"><label for="cname">Company name</label><input id="cname" maxlength="28" autocomplete="off" data-in="companyName" value="' + esc(s.companyName) + '" placeholder="' + esc(defaultCompany(f2)) + '"></div>' +
        (meta.unlocked.bear ? '<button class="toggle" role="switch" aria-checked="' + (!!s.bear) + '" data-a="toggleBear"><span class="sw"></span>Bear market: investors are 15% stingier</button>' : '');
      foot = '<button class="btn" data-a="setupBack">Back</button><button class="btn primary" data-a="start">Start week one</button>';
    }
    return '<section class="setup"><div class="setup-head"><h2>' + head + '</h2><span class="steps">Step ' + (s.step + 1) + ' of 3</span></div>' +
      '<div class="setup-scroll" id="setupScroll">' + body + '</div><div class="setup-foot">' + foot + '</div></section>';
  }
  function modText(m) {
    var t = [];
    if (m[0] < 0) t.push('cheaper to run'); if (m[0] > 0) t.push('pricier to run');
    if (m[1] > 0) t.push('sells faster'); if (m[1] < 0) t.push('slower to sell');
    if (m[2] > 0) t.push('bigger upside'); if (m[2] < 0) t.push('smaller upside');
    return t.length ? t.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + '.' : 'Balanced.';
  }
  function defaultCompany() { return 'Name Pending'; }

  function startRun(opts) {
    var f = C.founders.filter(function (x) { return x.id === opts.founder; })[0];
    opts.founderName = (opts.founderName || '').trim() || f.defaultName;
    opts.companyName = (opts.companyName || '').trim() || defaultCompany(f);
    st = S.newGame(opts);
    ui.screen = 'game'; ui.tab = 'inbox'; ui.sheet = null; ui.scroll = {}; ui.prevHud = null; ui.keepScroll = false;
    saveGame();
    render();
  }
  function surprise() {
    var r = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var f = r(C.founders), sp = r(C.spaces);
    startRun({ founder: f.id, space: sp.id, product: Math.floor(Math.random() * 3), motion: r(C.motions).id, diff: 'acc' });
  }

  /* ---------- Game frame ---------- */
  function viewGame() {
    return '<section class="game">' + viewHud() +
      '<div class="scroll" id="scroll" tabindex="-1">' + viewTab() + '</div>' +
      '<div class="dock">' + viewContinue() + viewTabs() + '</div></section>';
  }
  // Week-on-week growth, hidden across a time skip where it means nothing.
  function wkGrowth() { return st.arrHist.length > 1 && (st.season === 0 || st.week >= 2) ? S.growthWeek(st) : null; }
  function fitTxt() { var f = S.fitRange(st); return f[0] === f[1] ? String(f[0]) : f[0] + '–' + f[1]; }
  function hudVals() {
    var rw = S.runway(st), g = wkGrowth();
    return { cash: st.cash - st.owed, rw: rw, arr: st.arr, g: g, health: st.health, morale: st.morale };
  }
  // One season goal and one run goal, always on screen, one line each.
  function goalsStrip() {
    var sg = S.seasonGoal(st), rg = S.runGoal(st);
    function row(lbl, g) {
      return '<div class="goal" title="' + esc(g.line) + '"><span class="gk">' + lbl + '</span><span class="gt">' + esc(g.t) + '</span><span class="gbar" role="img" aria-label="' + esc(g.line) + '"><i style="width:' + Math.round(g.p * 100) + '%"></i></span></div>';
    }
    return '<div class="goals" aria-label="Goals">' + row('Season', sg) + row('Run', rg) + '</div>';
  }
  function viewHud() {
    var v = hudVals(), p = ui.prevHud || v; ui.prevHud = v;
    var se = CFG.seasons[st.season];
    var rwTxt = !isFinite(v.rw) ? 'Profitable' : Math.floor(v.rw) + ' wks';
    var rwTone = !isFinite(v.rw) ? 'good' : v.rw < 8 ? 'bad' : v.rw < 16 ? 'warn' : '';
    var alive = S.defaultAlive(st);
    var gTxt = v.g != null && st.arr > 0 ? (v.g >= 0 ? '+' : '−') + Math.abs(v.g * 100).toFixed(v.g >= 1 ? 0 : 1) + '%' : '';
    var more = '';
    if (ui.hud) {
      var fr = S.fitRange(st), bm = S.burnMultiple(st), votes = st.cap.you;
      more = '<div class="hud-more" id="hudmore">' +
        kvh('Product', Math.round(st.product) + '/100') + kvh('Fit (range)', fitTxt()) +
        kvh('Tech debt', Math.round(st.debt) + '/100') + kvh('Hype', Math.round(st.hype)) +
        kvh('Investor trust', Math.round(st.trust)) + kvh('Bond with Hana', st.cto === 'gone' ? 'Gone' : Math.round(st.bond)) +
        kvh('Reputation', Math.round(st.rep)) + kvh('Gross margin', Math.round(st.margin) + '%') +
        kvh('Burn multiple', bm == null || (st.season > 0 && st.week < 5) ? 'Not yet' : !isFinite(bm) ? 'No growth' : bm === 0 ? 'Not burning' : bm.toFixed(1) + 'x') +
        kvh('You own', pct(votes, 1)) + '</div>';
    }
    return '<header class="hud">' +
      '<div class="hud-top"><b>' + esc(st.setup.companyName) + '</b><span>' + esc(se.name) + ' · wk ' + (st.week + 1) + '/' + se.weeks + ' · ' + esc(S.fmtDate(S.weekDate(st))) + '</span></div>' +
      '<button class="hud-grid" data-a="hud" aria-expanded="' + ui.hud + '" aria-controls="hudmore" aria-label="Company numbers. Tap for more.">' +
      stat('Cash', '<span data-count="' + Math.round(v.cash) + '" data-from="' + Math.round(p.cash) + '" data-fmt="money">' + esc(money(v.cash)) + '</span>', v.cash <= 0 ? 'bad' : '') +
      stat('Runway', esc(rwTxt), rwTone + (isFinite(v.rw) ? '' : ' word')) +
      stat('ARR' + (gTxt ? ' <small class="' + (v.g >= 0 ? 'good' : 'bad') + '">' + gTxt + '</small>' : ''), '<span data-count="' + Math.round(v.arr) + '" data-from="' + Math.round(p.arr) + '" data-fmt="money">' + esc(money(v.arr)) + '</span>') +
      stat('Health', '<span>' + Math.round(v.health) + '</span>' + bar(v.health, tone(v.health, 55, 30)), '') +
      stat('Morale', '<span>' + Math.round(v.morale) + '</span>' + bar(v.morale, tone(v.morale, 55, 30)), '') +
      '<span class="stat"><span class="k">Forecast</span><span class="v" style="font-family:var(--font);font-size:13px;padding-top:3px">' +
      (alive ? '<span class="badge solid-good">Default alive</span>' : '<span class="badge solid-bad">Default dead</span>') + '</span></span>' +
      '<span class="hud-hint">' + (ui.hud ? 'Fewer numbers ▴' : 'More numbers ▾') + '</span></button>' + more + goalsStrip() + '</header>';
  }
  function stat(k, v, cls, sub) { return '<span class="stat"><span class="k">' + k + '</span><span class="v ' + (cls || '') + '">' + v + '</span>' + (sub || '') + '</span>'; }
  function subDelta(d, f) { return d ? '<span class="sub ' + (d >= 0 ? 'good' : 'bad') + '">' + esc(f(d)) + '</span>' : ''; }
  function kvh(k, v) { return '<div><span>' + esc(k) + '</span><b>' + esc(String(v)) + '</b></div>'; }
  function viewTabs() {
    var waiting = S.waiting(st).length;
    var T = [['inbox', 'Inbox'], ['company', 'Company'], ['team', 'Team'], ['market', 'Market'], ['you', 'You']];
    return '<nav class="tabs" role="tablist">' + T.map(function (t) {
      return '<button role="tab" aria-selected="' + (ui.tab === t[0]) + '" data-a="tab" data-v="' + t[0] + '">' + t[1] + (t[0] === 'inbox' && waiting ? '<span class="dot" aria-label="' + waiting + ' waiting">' + waiting + '</span>' : '') + '</button>';
    }).join('') + '</nav>';
  }
  function viewContinue() {
    var w = S.waiting(st);
    if (w.length) return '<button class="continue blocked" data-a="openNext">Answer ' + w.length + ' decision' + (w.length > 1 ? 's' : '') + ' first <small>Tap to open</small></button>';
    var empty = st.plan.slice(0, 5).filter(function (x) { return !x; }).length;
    var last = st.week === CFG.seasons[st.season].weeks - 1;
    return '<button class="continue" data-a="continue">' + (last ? 'End the season' : 'End week ' + (st.played + 1)) + (empty ? ' <small>' + empty + ' day' + (empty > 1 ? 's' : '') + ' unplanned</small>' : '') + '</button>';
  }
  function viewTab() {
    if (ui.tab === 'company') return tabCompany();
    if (ui.tab === 'team') return tabTeam();
    if (ui.tab === 'market') return tabMarket();
    if (ui.tab === 'you') return tabYou();
    return tabInbox();
  }

  /* ---------- Inbox ---------- */
  function tabInbox() {
    var items = st.inbox;
    var html = st.weekGoal ? '<p class="goal-lines"><b>This week:</b> ' + esc(st.weekGoal.t) + '</p>' : '';
    html += '<div class="h2">This week<span>' + items.length + ' item' + (items.length === 1 ? '' : 's') + '</span></div>';
    html += items.map(mailCard).join('');
    html += '<div class="h2">Plan the week<span>Tap a day to change it</span></div>' + planner();
    return html;
  }
  function mailCard(it) {
    var need = it.need && it.opts.length && it.answered == null;
    var who = it.kind === 'news' ? (it.news.imagined ? 'Imagined' : 'Real headline') : it.who ? castOf(it.who).name : FM.GAME_NAME;
    var state = need ? '<span class="badge solid-v state">Decide</span>' : it.answered != null ? '<span class="state" style="color:var(--dim)">Done</span>' : it.read ? '' : '<span class="badge plain state">New</span>';
    if (it.kind === 'finale' && need) state = '<span class="badge solid-warn state">Finale</span>';
    if (it.kind === 'lifeline' && need) state = '<span class="badge solid-bad state">Warning</span>';
    var av = it.kind === 'news' ? '<span class="av" aria-hidden="true">' + (it.news.imagined ? 'IM' : 'RH') + '</span>' : avatar(it.who);
    return '<button class="card mail' + (need ? ' need' : '') + (it.answered != null || (it.read && !need) ? ' done' : '') + '" data-a="open" data-v="' + it.id + '">' + av +
      '<span style="min-width:0"><span class="who">' + esc(who) + '</span><span class="ttl">' + esc(it.title) + '</span>' + (it.kind !== 'news' ? '<span class="pre">' + esc(it.body) + '</span>' : '') + '</span>' + state + '</button>';
  }
  function planner() {
    var acts = {}; C.actions.forEach(function (a) { acts[a.id] = a; });
    var noOt = st.noOtUntil > st.played;
    var html = '<div class="card planner"><div class="days">' + st.plan.map(function (a, i) {
      var ot = i >= 5, dis = ot && noOt;
      return '<button class="day ' + (a ? 'act-' + a : 'empty') + (ot ? ' ot' : '') + '" data-a="day" data-v="' + i + '"' + (dis ? ' disabled aria-disabled="true"' : '') + ' aria-label="' + DAYS[i] + ': ' + (a ? acts[a].name : 'free') + (ot ? ', overtime' : '') + '">' +
        '<span class="dn">' + DAYS[i] + '</span><span class="an">' + (a ? esc(shortAct(a)) : (ot ? 'Off' : 'Free')) + '</span><span class="dn">' + (ot ? 'OT' : '&nbsp;') + '</span></button>';
    }).join('') + '</div>';
    var hasBuild = st.plan.indexOf('build') >= 0;
    html += '<div class="plan-meta"><span>' + (noOt ? 'No overtime this month: doctor’s orders.' : 'Sat and Sun are overtime: more done, less health.') + '</span>' +
      (hasBuild ? '<button class="toggle" role="switch" aria-checked="' + !!st.dirty + '" data-a="dirty"><span class="sw"></span>Ship it dirty</button>' : '') + '</div>';
    html += '<p class="help">The same action twice in a week works at 80%, then 55%. ' + (st.dirty && hasBuild ? 'Shipping dirty builds 50% faster and adds tech debt.' : '') + '</p></div>';
    return html;
  }
  function shortAct(a) { return { talk: 'Talk', build: 'Build', sell: 'Sell', market: 'Market', raise: 'Raise', rest: 'Rest', hire: 'Hire', research: 'R&D', network: 'Intros', freelance: 'Gig' }[a] || a; }

  /* ---------- Company ---------- */
  function tabCompany() {
    var c = S.costs(st), fr = S.fitRange(st), rw = S.runway(st), alive = S.defaultAlive(st);
    var rev = st.arr / 52 * st.margin / 100;
    var html = '<div class="h2">Revenue<span>' + esc(money(st.arr)) + ' ARR</span></div><div class="card">' + spark(st.arrHist) +
      '<div class="kv" style="margin-top:8px"><span>Growth last week</span><b>' + (wkGrowth() == null ? 'New season' : esc(pct(wkGrowth(), 1))) + '</b><span>Gross margin (after AI costs)</span><b>' + Math.round(st.margin) + '%</b></div></div>';
    html += '<div class="h2">Cash<span>' + (alive ? 'Default alive' : 'Default dead') + '</span></div><div class="card"><div class="kv">' +
      '<span>In the bank</span><b>' + esc(money(st.cash)) + '</b>' + (st.owed > 0 ? '<span class="bad">Unpaid bills</span><b class="bad">' + esc(money(st.owed)) + '</b>' : '') +
      '<span>Gross profit a week</span><b>+' + esc(money(rev)) + '</b>' +
      '<span>Living costs (founders)</span><b>−' + esc(money(c.living)) + '</b>' +
      '<span>Payroll</span><b>−' + esc(money(c.payroll)) + '</b>' +
      '<span>Office</span><b>−' + esc(money(c.office)) + '</b>' +
      '<span>Compute and tools</span><b>−' + esc(money(c.compute + c.tools)) + '</b>' +
      '<span>Net a week</span><b class="' + (rev - c.total >= 0 ? 'good' : 'bad') + '">' + esc(signMoney(rev - c.total)) + '</b>' +
      '<span>Runway</span><b>' + (isFinite(rw) ? Math.floor(rw) + ' weeks' : 'Profitable') + '</b></div>' +
      '<p class="help">Default alive means revenue would overtake costs before the money runs out, if nothing else changed.</p></div>';
    html += '<div class="h2">Product</div><div class="card">' +
      meter('Product quality', st.product) +
      '<div class="meter"><div class="top"><span>Product-market fit (range until you know)</span><b>' + fitTxt() + '</b></div><div class="range"><i style="left:' + fr[0] + '%;width:' + Math.max(2, fr[1] - fr[0]) + '%"></i></div></div>' +
      meter('Tech debt', st.debt, true) + meter('Moat', st.moat) +
      '<div class="kv" style="margin-top:8px"><span>Hype (attention)</span><b>' + Math.round(st.hype) + '</b><span>Investor trust</span><b>' + Math.round(st.trust) + '</b><span>Reputation</span><b>' + Math.round(st.rep) + '</b></div>' +
      '<p class="help">Hype brings sign-ups; trust keeps investors. High hype with low trust is how scandals start.</p></div>';
    html += '<div class="h2">Funding<span>' + (st.rounds ? st.roundHist.length + ' round' + (st.roundHist.length > 1 ? 's' : '') : 'None yet') + '</span></div><div class="card">' +
      meter('Investor pipeline', st.pipe, false, 'Term sheets arrive at 100. Only Raise days move it.') +
      (st.roundHist.length ? '<table class="table" style="margin-top:6px"><colgroup><col style="width:34%"><col style="width:33%"><col style="width:33%"></colgroup><thead><tr><th>Round</th><th class="r">Raised</th><th class="r">Valued at</th></tr></thead><tbody>' + st.roundHist.map(function (r) {
        return '<tr><td>' + esc(r.name) + (r.pref >= 2 ? ' <small class="warn">2x</small>' : '') + '</td><td class="r num">' + esc(money(r.amount)) + '</td><td class="r num">' + esc(money(r.post)) + '</td></tr>';
      }).join('') + '</tbody></table>' : '') +
      '<div class="lbl" style="margin-top:10px">Who owns the company</div>' + ownership() + '</div>';
    html += '<div class="office" style="margin-top:12px"><img src="' + art(OFFICE_ART[st.office]) + '" alt="Your office: ' + esc(CFG.officeNames[st.office]) + '" loading="lazy"><span class="cap badge solid-v">' + esc(CFG.officeNames[st.office]) + '</span></div>';
    return html;
  }
  function meter(k, v, inverse, help) {
    var t = inverse ? (v > 60 ? 'bad' : v > 35 ? 'warn' : 'good') : '';
    return '<div class="meter"><div class="top"><span>' + esc(k) + '</span><b>' + Math.round(v) + '</b></div>' + bar(v, t) + (help ? '<p class="help">' + esc(help) + '</p>' : '') + '</div>';
  }
  function ownership() {
    var rows = [['You', st.cap.you], ['Hana', st.cap.cto], ['Staff pool', st.cap.pool]];
    if (st.cap.acc) rows.push(['Accelerator', st.cap.acc]);
    st.cap.inv.forEach(function (i) { rows.push([i.name.split(' (')[0] + ' (' + i.round + ')', i.pct]); });
    return '<div class="kv">' + rows.map(function (r) { return '<span>' + esc(r[0]) + '</span><b>' + pct(r[1], 1) + '</b>'; }).join('') + '</div>';
  }
  function spark(hist) {
    var h = hist.slice(-16);
    if (h.length < 2) return '<p class="help">The chart fills in as the weeks go by.</p>';
    var mx = Math.max.apply(null, h) || 1, w = 300, H = 60;
    var pts = h.map(function (v, i) { return (i / (h.length - 1) * w).toFixed(1) + ',' + (H - v / mx * (H - 6) - 3).toFixed(1); }).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="ARR over the last ' + h.length + ' weeks"><polyline points="' + pts + '" fill="none" stroke="#a98bff" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>';
  }

  /* ---------- Team ---------- */
  function tabTeam() {
    var html = '<div class="h2">Co-founder</div>';
    var ctoTxt = { in: 'Full time', part: 'Part time', advisor: 'Advisor', gone: 'Left the company' }[st.cto];
    html += '<div class="card person">' + avatar('cto', 'lg') + '<div><h4>Hana Vos</h4><p>Co-founder and CTO · ' + esc(ctoTxt) + ' · owns ' + pct(st.cap.cto, 1) + '</p>' +
      (st.cto !== 'gone' ? '<div class="meter" style="margin:6px 0 0"><div class="top"><span>Bond</span><b>' + Math.round(st.bond) + '</b></div>' + bar(st.bond, tone(st.bond, 55, 35)) + '</div>' : '') + '</div></div>';
    var keys = S.KEY_ROLES.filter(function (r) { return st.keys[r]; });
    html += '<div class="h2">Key hires<span>' + keys.length + ' of 5</span></div>';
    if (!keys.length) html += '<div class="card empty">No key hires yet. ' + (st.unlocked.hire ? 'Plan a Hire day to find candidates.' : 'Hiring opens once there is money for it.') + '</div>';
    keys.forEach(function (r) {
      var k = st.keys[r], c = C.cast[r], rr = S.ratingRange(k), tr = C.keyHires[r].traits.filter(function (t) { return t.id === k.trait; })[0];
      html += '<div class="card person">' + avatar(r, 'lg') + '<div><h4>' + esc(c.name) + '</h4><p>' + esc(c.role) + ' · rated ' + (rr[0] === rr[1] ? rr[0] : rr[0] + '–' + rr[1]) + '/20 · ' + esc(money(k.salary)) + ' a year</p>' +
        '<p>' + (k.known ? '<b>' + esc(tr.name) + ':</b> ' + esc(tr.text) : 'You will learn their quirks in a few weeks.') + '</p>' +
        '<div class="meter" style="margin:6px 0 0"><div class="top"><span>Morale</span><b>' + Math.round(k.morale) + '</b></div>' + bar(k.morale, tone(k.morale, 55, 30)) + '</div></div></div>';
    });
    var cands = Object.keys(st.cand).filter(function (r) { return !st.cand[r].passed; });
    if (cands.length) {
      html += '<div class="h2">Candidates</div>';
      cands.forEach(function (r) {
        var cd = st.cand[r], rr = S.ratingRange(cd), it = st.inbox.filter(function (x) { return x.ev === 'cand-' + r && x.answered == null; })[0];
        html += '<div class="card person">' + avatar(r, 'lg') + '<div><h4>' + esc(C.cast[r].name) + '</h4><p>' + esc(C.cast[r].role) + ' · rated ' + rr[0] + '–' + rr[1] + '/20</p>' +
          (it ? '<button class="btn small" data-a="open" data-v="' + it.id + '">Decide</button>' : '<p>Plan a Hire day to meet them again.</p>') + '</div></div>';
      });
    }
    var staff = st.counts.eng + st.counts.sales + st.counts.ops + st.counts.growth;
    html += '<div class="h2">Everyone else<span>' + S.headcount(st) + ' people</span></div><div class="card"><div class="kv">' +
      '<span>Engineers</span><b>' + st.counts.eng + '</b><span>Sellers</span><b>' + st.counts.sales + '</b><span>Operations</span><b>' + st.counts.ops + '</b><span>Marketing</span><b>' + st.counts.growth + '</b>' +
      (st.bea ? '<span>Bea Ishikawa (' + (st.bea === 2 ? 'promoted' : 'intern') + ')</span><b>1</b>' : '') + '</div>' +
      '<p class="help">' + (staff ? 'Staff join during the breaks between seasons, following the hiring plan you choose.' : 'Most of the team joins during the breaks between seasons, following the hiring plan you choose.') + '</p></div>';
    return html;
  }

  /* ---------- Market ---------- */
  function tabMarket() {
    var sp = S.spaceOf(st), P = ['Cost', 'Competition', 'Speed', 'Upside'], pp = S.pips(st);
    var html = '<div class="h2">League table<span>Estimated value</span></div><div class="card" style="padding:6px 8px">' + league(12) + '</div>';
    html += '<div class="h2">Your market</div><div class="card"><h4 style="margin:0 0 4px">' + esc(sp.name) + ': ' + esc(S.productOf(st).name) + '</h4>' +
      '<div class="pips">' + P.map(function (n, i) { var v = [pp.cost, pp.comp, pp.speed, pp.up][i]; return '<span class="pip">' + n + ' <i aria-label="' + v + ' of 5">' + [1, 2, 3, 4, 5].map(function (k) { return '<span class="' + (k <= v ? 'on' : '') + '"></span>'; }).join('') + '</i></span>'; }).join('') + '</div>' +
      '<p class="inc">Incumbents: ' + esc(sp.incumbents) + '</p></div>';
    html += '<div class="h2">Rivals</div>';
    html += '<div class="card person">' + avatar('tate', 'lg') + '<div><h4>Tate Wexler, Firstly</h4><p>' + (st.rival.alive ? (st.rival.weak ? 'Wobbling after a stadium sponsorship.' : 'Launched first, raised more, posts daily.') : 'Shut down.') + ' Relationship ' + signNum(st.rel.tate || 0) + '.</p></div></div>';
    html += '<div class="card person">' + avatar('ingrid', 'lg') + '<div><h4>Ingrid Halloway, Omnilith</h4><p>The giant. Ships features for free inside a suite. ' + (st.flags.giantNews ? 'Watching your market now.' : 'Not looking your way, yet.') + '</p></div></div>';
    var seen = C.news.filter(function (n) { return st.newsSeen[n.id]; }).map(function (n) { return { n: n, im: false }; })
      .concat(C.imagined.filter(function (n) { return st.newsSeen[n.id]; }).map(function (n) { return { n: n, im: true }; }))
      .sort(function (a, b) { return S.utc(b.n.d) - S.utc(a.n.d); });
    html += '<div class="h2">News<span>' + seen.length + ' so far</span></div>';
    html += seen.length ? seen.map(function (x) { return newsCard(x.n, x.im); }).join('') : '<div class="card empty">Headlines arrive as the weeks pass.</div>';
    return html;
  }
  function league(n) {
    var rows = S.leagueTable(st).slice(0, n);
    return '<table class="table"><colgroup><col style="width:12%"><col style="width:50%"><col style="width:24%"><col style="width:14%"></colgroup><thead><tr><th>#</th><th>Startup</th><th class="r">Value</th><th class="r">Wk</th></tr></thead><tbody>' + rows.map(function (r) {
      var d = r.d, arrow = Math.abs(d) < 0.005 ? '–' : d > 0 ? '▲' : '▼';
      return '<tr class="' + (r.you ? 'you' : '') + (r.dead ? ' dead' : '') + '"><td class="num">' + r.rank + '</td><td>' + esc(r.name) + (r.rival && !r.dead ? ' <small style="color:var(--coral)">rival</small>' : '') + '</td><td class="r num">' + (r.dead ? 'Closed' : esc(money(r.v))) + '</td><td class="r ' + (d > 0.005 ? 'good' : d < -0.005 ? 'bad' : '') + '" aria-label="' + (d > 0 ? 'up' : d < 0 ? 'down' : 'flat') + '">' + arrow + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function newsCard(n, imagined) {
    return '<div class="news"><div class="newsbadges">' + (imagined ? '<span class="badge solid-warn">Imagined</span>' : '<span class="badge solid-v">Real headline</span>') + '<span class="src">' + esc(S.fmtDate(S.utc(n.d))) + '</span></div>' +
      '<h4>' + esc(n.h) + '</h4>' + (imagined ? '<p class="src">Fictional: the world after 16 December 2026 is invented.</p>' : '<p class="src">' + esc(n.src) + ' · <a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer">Read the source</a></p>') +
      '<p><span class="badge plain">In the game</span> ' + esc(n.game) + '</p></div>';
  }

  /* ---------- You ---------- */
  function tabYou() {
    var f = founder();
    var html = '<div class="card person">' + avatar('you', 'lg') + '<div><h4>' + esc(st.setup.founderName) + '</h4><p>' + esc(f.name) + ' · ' + esc(f.trait) + ': ' + esc(f.traitText) + '</p>' +
      '<div class="attrs">' + C.attrs.map(function (k) { return '<span class="attr">' + k + ' <b>' + f.a[k] + '</b></span>'; }).join('') + '</div></div></div>';
    html += '<div class="h2">You</div><div class="card">' +
      meter('Health', st.health, false, st.health < 30 ? 'Low health makes every day less effective and every choice riskier.' : 'Overtime costs health. At zero you collapse; a second collapse ends the run.') +
      meter('Morale', st.morale, false, 'At zero you walk away. Progress and rest lift it.') +
      meter('Friendships', st.friends, false, 'Nobody in a pitch meeting asks about these. They matter anyway.') +
      '<div class="kv" style="margin-top:8px"><span>You own</span><b>' + pct(st.cap.you, 1) + '</b><span>Taken home so far</span><b>' + esc(money(st.personal)) + '</b></div></div>';
    html += '<div class="h2">Home<span>' + esc(money(CFG.lifestyles[st.lifestyle].month)) + ' a month</span></div><div class="choicegrid">' + Object.keys(CFG.lifestyles).map(function (k) {
      var L = CFG.lifestyles[k];
      return '<button class="opt" aria-pressed="' + (st.lifestyle === k) + '" data-a="life" data-v="' + k + '"><b>' + esc(L.name) + ' · ' + esc(money(L.month, true)) + '/mo</b><span>' + esc(L.blurb) + '</span></button>';
    }).join('') + '</div>';
    if (st.rounds > 0) {
      html += '<div class="h2">Founder salary<span>For you and Hana</span></div><div class="choicegrid">' + CFG.salaries.map(function (s) {
        return '<button class="opt" aria-pressed="' + (st.salary === s.id) + '" data-a="salary" data-v="' + s.id + '"><b>' + esc(s.name) + '</b><span>' + esc(s.blurb) + '</span></button>';
      }).join('') + '</div>';
    }
    var known = Object.keys(st.lessons).length, ever = Object.keys(meta.lessons).length;
    html += '<div class="h2">Founder’s Handbook<span>' + known + ' this run · ' + Math.max(ever, known) + '/25 ever</span></div><div class="card">' + C.handbook.map(function (l) {
      var open = st.lessons[l.id] || meta.lessons[l.id];
      return open ? '<div class="lesson"><h4>' + esc(l.t) + '</h4><p>' + esc(l.x) + '</p><small><a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' + esc(l.s) + '</a></small></div>' : '<div class="lesson locked"><h4>Locked lesson</h4><small>Live through it to unlock.</small></div>';
    }).join('') + '</div>';
    var hof = store.get(KEY.hof) || [];
    if (hof.length) html += '<div class="h2">Hall of fame<span>On this device</span></div><div class="card">' + hofList(hof.slice(0, 5)) + '</div>';
    html += '<div class="h2">Settings</div><div class="card">' +
      '<button class="toggle" role="switch" aria-checked="' + !!meta.settings.sound + '" data-a="sound"><span class="sw"></span>Sound</button><br>' +
      '<button class="toggle" role="switch" aria-checked="' + !!meta.settings.reduce + '" data-a="reduce"><span class="sw"></span>Reduce motion</button>' +
      '<p class="help">Run seed ' + st.seed + (st.daily ? ' (daily run)' : '') + '.</p>' +
      (ui.confirmQuit ? '<p>Abandon this run? It will not count.</p><button class="btn small" data-a="quitYes">Yes, abandon it</button> <button class="btn small ghost" data-a="quitNo">Keep playing</button>' : '<button class="btn small ghost" data-a="quit">Abandon run</button>') + '</div>';
    return html;
  }

  /* ---------- Sheets ---------- */
  function viewSheet() {
    var s = ui.sheet, inner = '', full = false;
    if (s.type === 'item') inner = sheetItem(s.id);
    else if (s.type === 'day') inner = sheetDay(s.i);
    else if (s.type === 'result') { inner = sheetResult(); full = true; }
    return '<div class="sheet-wrap" data-a="sheetBg"><div class="sheet' + (full ? ' full' : '') + '" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" tabindex="-1" id="sheet">' + inner + '</div></div>';
  }
  function itemById(id) { return st.inbox.filter(function (x) { return x.id === id; })[0]; }
  function sheetItem(id) {
    var it = itemById(id);
    if (!it) return '';
    it.read = true;
    var who = it.who ? castOf(it.who) : null;
    var kick = { finale: 'Season finale', lifeline: 'Cash warning', offer: 'Term sheets', candidate: 'Candidate', news: it.news && it.news.imagined ? 'Imagined news' : 'Real headline', note: 'Note', event: 'Decision' }[it.kind] || '';
    var closeLbl = it.need && it.opts.length && it.answered == null ? 'Later' : 'Close';
    var h = '<div class="grab"><span class="kicker">' + esc(kick) + '</span><button class="close" data-a="close">' + closeLbl + '</button></div>';
    if (it.kind === 'news') {
      var n = C.news.concat(C.imagined).filter(function (x) { return x.h === it.title; })[0];
      return h + '<h3 id="sheetTitle" class="sr">' + esc(it.title) + '</h3>' + (n ? newsCard(n, it.news.imagined) : '') + '<button class="btn block" data-a="close">Back to the inbox</button>';
    }
    h += sceneFor(it);
    h += '<div class="ev-head">' + avatar(it.who, ui.react && ui.react.id === it.id ? 'react-' + ui.react.t : '') + '<div><div class="who">' + esc(who ? who.name + (who.role ? ', ' + who.role : '') : '') + '</div><h3 id="sheetTitle">' + esc(it.title) + '</h3></div></div>';
    h += '<p class="ev-body">' + esc(it.body) + '</p>';
    if (it.kind === 'offer' && it.offers) h += it.offers.map(offerCard).join('') + '<p class="help">A preference is paid before anyone else in a sale: 2x means twice their money back first. A board seat is a vote on your job.</p>';
    if (it.kind === 'candidate' && it.cand) {
      var rr = it.cand.range;
      h += '<div class="card" style="margin-bottom:12px"><div class="meter"><div class="top"><span>Rating so far (out of 20)</span><b>' + (rr[0] === rr[1] ? rr[0] : rr[0] + '–' + rr[1]) + '</b></div><div class="range"><i style="left:' + (rr[0] / 20 * 100) + '%;width:' + Math.max(3, (rr[1] - rr[0]) / 20 * 100) + '%"></i></div></div></div>';
    }
    if (it.opts.length) {
      h += '<div class="choices">' + it.opts.map(function (o, i) {
        var picked = it.answered === i, dim = it.answered != null && !picked;
        return '<button class="choice' + (picked ? ' picked' : '') + (dim ? ' dim' : '') + '" data-a="choose" data-v="' + it.id + '|' + i + '"' + (it.answered != null ? ' aria-disabled="true"' : '') + '>' +
          '<b>' + esc(o.t) + '</b>' + (o.p != null ? '<span class="odds">Odds ' + Math.round(o.p * 100) + '% ' + bar(o.p * 100, o.p >= 0.6 ? 'good' : o.p < 0.35 ? 'bad' : 'warn') + '</span>' : '') +
          (o.hint ? '<span class="hint">' + esc(o.hint) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    if (it.result) {
      var r = it.result;
      h += '<div class="result" role="status">' + (r.p != null ? '<span class="roll ' + (r.ok ? 'good' : 'bad') + '">' + (r.ok ? 'It worked' : 'It didn’t work') + ' (odds were ' + Math.round(r.p * 100) + '%)</span>' : '') +
        (r.auto ? '<span class="roll warn">Hana decided this while you were out.</span>' : '') +
        '<p>' + esc(r.text) + '</p><div class="chips">' + chips(r.ch) + '</div></div>';
      if (st.ending) h += '<button class="btn primary block" style="margin-top:12px" data-a="toEnd">See how it ends</button>';
      else h += '<button class="btn primary block" style="margin-top:12px" data-a="close">' + (nextWaiting(it.id) ? 'Next decision' : 'Done') + '</button>';
    } else if (!it.opts.length) h += '<button class="btn block" data-a="close">Back to the inbox</button>';
    return h;
  }
  function nextWaiting(exceptId) { return S.waiting(st).filter(function (x) { return x.id !== exceptId; })[0]; }
  function offerCard(o) {
    return '<div class="offer"><h4>' + esc(o.name) + '</h4><div class="terms">' +
      '<div><span>Invests</span><b>' + esc(money(o.amount)) + '</b></div><div><span>Valuation</span><b>' + esc(money(o.post)) + '</b></div>' +
      '<div><span>They get</span><b>' + pct(o.amount / o.post, 1) + '</b></div><div><span>Preference</span><b class="' + (o.pref >= 2 ? 'warn' : '') + '">' + o.pref + 'x</b></div>' +
      '<div><span>Board seat</span><b>' + (o.board ? 'Yes' : 'No') + '</b></div><div><span>Odds it closes</span><b>' + Math.round(o.close * 100) + '%</b></div></div></div>';
  }
  function chips(ch) {
    return (ch || []).filter(function (c) { return c.k !== 'roll' && (c.k === 'note' || c.k === 'rel' || c.d); }).map(function (c) {
      if (c.k === 'note') return '<span class="chip note">' + esc(c.text) + '</span>';
      if (c.k === 'rel') return '<span class="chip ' + (c.d > 0 ? 'good' : 'bad') + '">' + esc(first(castOf(c.who).name)) + ' ' + (c.d > 0 ? '▲' : '▼') + '</span>';
      var good = INVERSE[c.k] ? c.d < 0 : c.d > 0;
      var val = c.k === 'cash' || c.k === 'arr' ? signMoney(c.d) : signNum(c.d);
      return '<span class="chip ' + (good ? 'good' : 'bad') + '">' + esc(LABEL[c.k] || c.k) + ' ' + esc(val) + '</span>';
    }).join('');
  }
  // Focal point per illustration so faces stay in frame: [aspect ratio of the frame, vertical object-position %].
  var SCENE_FRAME = {
    'event-boardroom': ['16 / 10', 8], 'event-burnout': ['16 / 10', 32], 'event-cofounder-fight': ['16 / 10', 4],
    'event-demo-day': ['4 / 3', 14], 'event-giant-offer': ['6 / 5', 10], 'event-gpu-bill': ['16 / 10', 2],
    'event-launch-crash': ['16 / 10', 36], 'event-scandal': ['16 / 10', 8],
    'ending-acquired': ['5 / 4', 10], 'ending-bankrupt': ['5 / 4', 10], 'ending-ipo': ['5 / 4', 16]
  };
  function sceneImg(name, alt) {
    var f = SCENE_FRAME[name] || ['16 / 10', 25];
    return '<div class="scene" style="aspect-ratio:' + f[0] + '"><img src="' + art(name) + '" alt="' + esc(alt) + '" style="object-position:50% ' + f[1] + '%"></div>';
  }
  function sceneFor(it) {
    var isFinale = it.kind === 'finale' || it.kind === 'lifeline';
    if (!it.art && !isFinale) return '';
    if (it.art && st.setup.founder === 'first') return sceneImg(it.art, sceneAlt(it.art));
    var people = ['you'];
    if (it.who && it.who !== 'you' && castOf(it.who).art) people.push(it.who);
    return '<div class="scene composed"><img class="bg" src="' + art(OFFICE_ART[st.office]) + '" alt=""><div class="cast">' + people.map(function (p) {
      return '<span class="p' + (p === 'you' ? ' you' : '') + '"><img src="' + art(castOf(p).art) + '" alt="' + esc(p === 'you' ? 'You' : castOf(p).name) + '"></span>';
    }).join('') + '</div></div>';
  }
  function sceneAlt(a) {
    return { 'event-boardroom': 'A tense board meeting around a long table.', 'event-burnout': 'The founder asleep at a desk at 3am.', 'event-cofounder-fight': 'Two co-founders arguing across a desk.', 'event-demo-day': 'The founder on stage at demo day.', 'event-giant-offer': 'A folder slid across a very long table.', 'event-gpu-bill': 'An enormous compute invoice on a laptop screen.', 'event-launch-crash': 'A demo screen showing an error.', 'event-scandal': 'A reporter’s story about the company on a phone.' }[a] || '';
  }
  function sheetDay(i) {
    var cur = st.plan[i], nth = {};
    st.plan.forEach(function (a, j) { if (a && j !== i) nth[a] = (nth[a] || 0) + 1; });
    var h = '<div class="grab"><span class="kicker">' + DAYS[i] + (i >= 5 ? ' · overtime' : '') + '</span><button class="close" data-a="close">Close</button></div>';
    h += '<h3 id="sheetTitle" style="margin:0 0 10px">What do you do on ' + ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i] + '?</h3>';
    if (i >= 5) h += '<p class="help" style="margin-top:-4px">Overtime costs about ' + (st.setup.founder === 'hacker' ? (st.health >= 40 ? '4' : '12') : '7') + ' health a day.</p>';
    h += '<div class="acts">' + S.availableActions(st).map(function (a) {
      var n = (nth[a.id] || 0), w = CFG.dayWeights[Math.min(n, 6)];
      return '<button class="actbtn act-' + a.id + '" data-a="setDay" data-v="' + i + '|' + a.id + '"' + (cur === a.id ? ' aria-pressed="true" style="box-shadow:inset 0 0 0 2px var(--violet)"' : '') + '><b>' + esc(a.name) + '</b><em>' + (a.attr ? a.attr + ' ' + attrN(a.attr) + ' · ' : '') + Math.round(w * 100) + '%</em><span>' + esc(a.blurb) + (a.id === 'market' ? ' About ' + money(CFG.bal.marketCost[st.season]) + ' a day.' : '') + '</span></button>';
    }).join('') + '<button class="actbtn" data-a="setDay" data-v="' + i + '|"><b>' + (i >= 5 ? 'Take the day off' : 'Leave it free') + '</b><span>Nothing happens. That is the point.</span></button></div>';
    var locked = C.actions.filter(function (a) { return !st.unlocked[a.id]; });
    if (locked.length) h += '<p class="help">More actions open as the company grows: ' + esc(locked.map(function (a) { return a.name; }).join(', ')) + '.</p>';
    return h;
  }
  // How much a change matters this week, for the folded report.
  function weight(c) {
    var w = { fit: 3, product: 1.2, morale: 1.4, health: 1.4, churn: 6, pipe: 0.5, hype: 0.4, debt: 0.8, moat: 0.8, bond: 1.5, trust: 0.8 }[c.k] || 0.6;
    if (c.k === 'churn') return 3 + w * Math.abs(c.d) * 100;
    return Math.abs(c.d || 0) * w + (c.k === 'health' && st.health < 40 ? 6 : 0) + (c.k === 'morale' && st.morale < 45 ? 5 : 0);
  }
  function sheetResult() {
    var R = st.lastResult;
    if (!R) return '';
    var after = st.after;
    var btn = after === 'review' ? 'Season review' : after === 'ended' || after === 'ipo' ? 'See how it ends' : 'Next week';
    var h = '<div class="grab"><span class="kicker">' + esc(CFG.seasons[R.season].name) + '</span><span></span></div><div class="report">' +
      '<h2 id="sheetTitle">Week ' + (R.week + 1) + ' report</h2><p class="sub">' + esc(S.fmtRange(R.date, R.date + 6 * 864e5)) + '</p>';
    var dc = R.changes.filter(function (c) { return c.k === 'cash'; })[0], da = R.changes.filter(function (c) { return c.k === 'arr'; })[0];
    var rw = S.runway(st);
    h += '<div class="big3">' + stat('Cash', esc(money(st.cash - st.owed)), '', subDelta(dc && dc.d, signMoney)) +
      stat('ARR', esc(money(st.arr)), '', subDelta(da && da.d, signMoney)) +
      stat('Runway', isFinite(rw) ? Math.floor(rw) + ' wks' : 'Profitable', !isFinite(rw) ? 'good word' : rw < 8 ? 'bad' : '') + '</div>';
    if (R.goal) h += '<div class="goal-res ' + (R.goal.met ? 'g-good' : R.goal.near ? 'g-warn' : 'g-bad') + '"><b>' + (R.goal.met ? 'Goal met' : R.goal.near ? 'So close' : 'Goal missed') + '</b> · ' + esc(R.goal.text) + '</div>';
    // The two or three changes that matter most; the rest one tap away.
    function lineOf(c) {
      var good = INVERSE[c.k] ? c.d < 0 : c.d > 0;
      var val = c.k === 'cash' || c.k === 'arr' ? signMoney(c.d) : c.k === 'churn' ? pct(c.d, 1) : signNum(c.d);
      return '<div class="line"><span class="d ' + (c.k === 'churn' ? 'warn' : good ? 'good' : 'bad') + '">' + esc(val) + '</span><span class="t"><b>' + esc(LABEL[c.k] || c.k) + '</b> · ' + esc(c.text) + '</span></div>';
    }
    var ranked = R.changes.filter(function (c) { return c.k !== 'cash' && c.k !== 'arr'; }).map(function (c, i) { return { c: c, w: weight(c), i: i }; })
      .sort(function (a, b) { return b.w - a.w || a.i - b.i; });
    var top = ranked.slice(0, 3).map(function (x) { return x.c; }), rest = ranked.slice(3).map(function (x) { return x.c; });
    var moneyLines = R.changes.filter(function (c) { return c.k === 'cash' || c.k === 'arr'; });
    var notes = R.notes || [], keyNotes = notes.slice(0, 2), moreNotes = notes.slice(2);
    h += '<div class="lines">' + top.map(lineOf).join('') + '</div>';
    keyNotes.forEach(function (n) { h += '<div class="note-line">' + esc(n) + '</div>'; });
    var extra = moneyLines.concat(rest);
    if (extra.length || moreNotes.length) {
      h += '<details class="more-lines"><summary>All changes (' + (extra.length + moreNotes.length) + ')</summary><div class="lines">' + extra.map(lineOf).join('') + '</div>' +
        moreNotes.map(function (n) { return '<div class="note-line">' + esc(n) + '</div>'; }).join('') + '</details>';
    }
    (R.lessons || []).forEach(function (id) {
      var l = C.handbook.filter(function (x) { return x.id === id; })[0];
      if (l) h += '<div class="lesson-new"><b>New in your Handbook</b> · ' + esc(l.t) + '</div>';
    });
    h += '<button class="btn primary block" style="margin-top:14px" data-a="ackResult">' + btn + '</button></div>';
    return h;
  }

  /* ---------- Season review ---------- */
  function viewReview() {
    var r = st.review;
    if (!r) return '';
    var who = r.letterWho, sig = castOf(who);
    var h = '<section class="game"><div class="scroll" id="scroll"><div class="page">' +
      '<span class="badge solid-v">End of season ' + (r.season + 1) + '</span><h2 class="serif">' + esc(r.name) + '</h2>' +
      '<p class="help">' + esc(S.fmtDate(S.weekDate(st))) + '. ARR ' + esc(money(r.arr)) + ', cash ' + esc(money(st.cash - st.owed)) + ', fit ' + (r.fit[0] === r.fit[1] ? r.fit[0] : r.fit[0] + '–' + r.fit[1]) + '. ' + (r.alive ? 'Default alive.' : 'Default dead.') + '</p>' +
      '<div class="office"><img src="' + art(OFFICE_ART[st.office]) + '" alt="Your office: ' + esc(CFG.officeNames[st.office]) + '"><span class="cap badge solid-v">' + esc(CFG.officeNames[st.office]) + '</span></div>' +
      '<div class="letter"><small>Letter from ' + esc(sig.name) + '</small>' + esc(r.letter) + '<span class="sig">— ' + esc(first(sig.name)) + '</span></div>' +
      '<div class="clip"><small>The Weekly Burn</small><h3>' + esc(r.headline) + '</h3><span class="help">' + esc(r.dek) + '</span></div>' +
      (r.goal ? '<div class="goal-res ' + (r.goal.met ? 'g-good' : r.goal.p >= 0.8 ? 'g-warn' : 'g-bad') + '"><b>' + (r.goal.met ? 'Season goal met' : r.goal.p >= 0.8 ? 'Season goal: so close' : 'Season goal missed') + '</b> · ' + esc(r.goal.line) + '</div>' : '') +
      '<div class="h2">League table</div><div class="card" style="padding:6px 8px">' + league(12) + '</div>';
    if (r.offers && r.offers.length) {
      h += '<div class="h2">Term sheets on the table</div>' + r.offers.slice(0, 3).map(function (o, i) {
        return offerCard(o).replace('</div></div>', '</div><button class="btn small primary" style="margin-top:8px" data-a="revOffer" data-v="' + i + '">Sign with ' + esc(shortInv(o.name)) + '</button></div>');
      }).join('') + '<button class="btn small ghost" data-a="revOffer" data-v="-1">Decline them all</button>';
    } else if (r.offerResult) {
      h += '<div class="h2">Fundraising</div><div class="card"><div class="chips">' + chips(r.offerResult) + '</div></div>';
    }
    if (st.rounds > 0 && !st.salaryAsked) {
      h += '<div class="h2">Pay yourselves?<span>You and Hana</span></div><div class="choicegrid">' + CFG.salaries.map(function (s) {
        return '<button class="opt" aria-pressed="' + (st.salary === s.id) + '" data-a="salary" data-v="' + s.id + '"><b>' + esc(s.name) + '</b><span>' + esc(s.blurb) + '</span></button>';
      }).join('') + '</div>';
    }
    if (!ui.forecast) ui.forecast = S.forecast(st);
    var fc = ui.forecast, next = CFG.seasons[r.season + 1];
    // Until the player picks, suggest the plan that keeps the lights on.
    if (!ui.planPicked) ui.plan = fc.plan.ranOut == null ? 'plan' : 'lean';
    h += '<div class="h2">Hiring plan for the break<span>Until ' + esc(S.fmtDate(S.utc(next.start))) + '</span></div><div class="plans">' + Object.keys(S.PLANS).map(function (id) {
      var P = S.PLANS[id], f = fc[id];
      function landTxt(rw) { return !isFinite(rw) ? 'profitable' : Math.floor(rw) + ' wks runway'; }
      var raiseLine = f.raise ? '<br><span>' + esc(f.raise.name.replace(' SAFE', '')) + ' closes around ' + esc(f.raise.when) + '</span>' : '';
      var cashLine = f.ranOut != null ? '<span class="bad">Average luck: broke by ' + esc(f.ranOutDate) + '</span>' :
        '<span class="' + (f.short ? 'bad' : 'good') + '">Average luck: ' + esc(money(f.cash)) + ', ' + landTxt(f.landRw) + '</span>';
      var badLine = f.ranOut != null ? '' : f.badRanOut != null ? '<br><span class="warn">Bad luck: broke by ' + esc(f.badRanOutDate) + '</span>' :
        '<br><span class="' + (f.badShort ? 'warn' : 'good') + '">Bad luck: ' + esc(money(f.badCash)) + ', ' + landTxt(f.badLandRw) + '</span>';
      return '<button class="opt" aria-pressed="' + (ui.plan === id) + '" data-a="pickPlan" data-v="' + id + '"><b>' + esc(P.name) + ' · ' + f.staff + ' staff by the end</b><span>' + planBlurb(id) + '</span>' + raiseLine + '<br><span>' + cashLine + '</span>' + badLine + '</button>';
    }).join('') + '</div>' +
      '<p class="help">The team hires to plan, not to results. If growth disappoints, you are staffed for a bigger company.</p>' +
      (st.hire && st.hire.target > S.headcount(st) - 1 ? '<p class="help">Investors expect ' + (st.hire.target - S.headcount(st) + 1) + ' more hires. Lean does half.</p>' : '') +
      '<button class="btn primary block" style="margin-top:10px" data-a="montage">Skip ahead to ' + esc(next.name) + '</button></div></div></section>';
    return h;
  }
  function shortInv(n) { return n.split(' (')[0].replace(' and friends', '').replace('A syndicate of angels', 'the angels'); }
  function planBlurb(id) { return { lean: 'Hire slowly, keep cash. Growth a little slower.', plan: 'Hire to the plan your growth suggests.', aggr: 'Hire ahead of demand. Faster if fit is real, painful if it is not.' }[id]; }

  /* ---------- Montage ---------- */
  function viewMontage() {
    var m = st.montage;
    var next = CFG.seasons[m.nextSeason];
    var h = '<section class="game"><div class="scroll" id="scroll"><div class="page">' +
      '<span class="badge solid-v">' + esc(m.from) + ' to ' + esc(m.to) + '</span><h2 class="serif">' + m.weeks + ' weeks later</h2>' +
      (m.nextSeason === 1 ? '<p class="help">In the full game you play every one of these weeks. The demo skips ahead.</p>' : '') +
      '<div class="card"><div class="lbl">ARR</div><div class="mont-num"><span data-count="' + Math.round(m.arr1) + '" data-from="' + Math.round(m.arr0) + '" data-fmt="money">' + esc(money(m.arr1)) + '</span></div>' +
      '<span class="badge ' + (m.mult >= 3 ? 'solid-good' : m.mult < 1.8 ? 'solid-bad' : 'solid-warn') + '">×' + m.mult.toFixed(1) + ' since ' + esc(money(m.arr0)) + '</span>' +
      '<div class="reasons">' + m.reasons.map(function (x) { return '<div class="reason"><span class="m ' + (x.good ? 'good' : 'bad') + '">' + (x.good ? '+' : '−') + '</span><span>' + esc(x.t) + '</span></div>'; }).join('') + '</div></div>';
    h += '<div class="h2">The company now</div><div class="card"><div class="kv">' +
      '<span>Hiring plan</span><b>' + esc(m.plan) + '</b><span>People hired</span><b>' + m.added + '</b><span>Headcount</span><b>' + S.headcount(st) + '</b>' +
      '<span>Cash on landing</span><b class="' + (m.emergency ? 'bad' : '') + '">' + esc(money(st.cash - st.owed)) + '</b>' +
      '<span>Runway</span><b>' + (isFinite(S.runway(st)) ? Math.floor(S.runway(st)) + ' weeks' : 'Profitable') + '</b></div>' +
      (m.ranOutDate ? '<p class="bad" style="margin:8px 0 0">The money ran out around ' + esc(m.ranOutDate) + '. Bills went unpaid; growth slowed.</p>' : '') +
      '</div>';
    var em = m.emergencyId ? st.inbox.filter(function (x) { return x.id === m.emergencyId; })[0] : null;
    if (em) {
      h += '<div class="card emerg"><span class="badge solid-bad">Emergency on landing</span><p style="margin:8px 0">' + esc(em.body) + '</p>' +
        (em.answered == null ? '<button class="btn primary block" data-a="open" data-v="' + em.id + '">Decide now</button>' :
          '<p class="help" style="margin:0">You chose: ' + esc(em.opts[em.answered].t) + (em.result && em.result.ok === false ? ' (it did not work)' : '') + '. ' + esc(em.result ? em.result.text : '') + '</p>') + '</div>';
    }
    if (m.office > m.office0) h += '<div class="office"><img src="' + art(OFFICE_ART[m.office]) + '" alt="New office: ' + esc(CFG.officeNames[m.office]) + '"><span class="cap badge solid-good">New office: ' + esc(CFG.officeNames[m.office]) + '</span></div>';
    if (m.news.length) {
      h += '<div class="h2">While you were heads down</div>' + m.news.map(function (n) {
        return '<div class="news"><div class="newsbadges">' + (n.imagined ? '<span class="badge solid-warn">Imagined</span>' : '<span class="badge solid-v">Real headline</span>') + '<span class="src">' + esc(n.date) + '</span></div><h4>' + esc(n.h) + '</h4>' +
          (n.imagined ? '<p class="src">Fictional.</p>' : '<p class="src">' + esc(n.src) + ' · <a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer">Read the source</a></p>') + '<p><span class="badge plain">In the game</span> ' + esc(n.game) + '</p></div>';
      }).join('');
    }
    if (st.ending) h += '<button class="btn primary block" style="margin-top:12px" data-a="toEnd">See how it ends</button></div></div></section>';
    else if (S.emergencyPending(st)) h += '<p class="help" style="margin-top:12px">Decide the emergency above to start ' + esc(next.name) + '.</p></div></div></section>';
    else h += '<button class="btn primary block" style="margin-top:12px" data-a="land">Start ' + esc(next.name) + '</button></div></div></section>';
    return h;
  }

  /* ---------- IPO ---------- */
  function viewIpo() {
    var r = st.ending && st.ending.ipo;
    if (!r) { st.phase = 'ended'; return viewEnd(); }
    if (!ui.ipoStage) ui.ipoStage = 'bell';
    var h = '<section class="game"><div class="scroll" id="scroll"><div class="page" style="text-align:center">' +
      '<span class="badge solid-v">' + esc(S.fmtDate(S.weekDate(st))) + '</span><h2 class="serif">' + esc(st.setup.companyName) + ' goes public</h2>';
    if (ui.ipoStage === 'bell') {
      h += '<p class="help">Priced at ' + esc(money(r.offerVal)) + '. The opening bell is yours.</p><button class="bell" data-a="bell" aria-label="Ring the opening bell">Ring the bell</button>';
    } else {
      h += '<svg class="chart" id="ipoChart" viewBox="0 0 320 200" role="img" aria-label="Share price on day one, then the six months to lock-up expiry"></svg>' +
        '<p class="help" id="ipoCap">' + (ui.ipoStage === 'day' ? 'Day one.' : 'Six months later.') + '</p>' +
        '<div class="ipo-vals">' + stat('At offer', esc(money(r.offerVal))) + stat('Day one', ui.ipoStage === 'day' ? '…' : esc(money(r.closeVal)), r.day1 >= 0 ? 'good' : 'bad') + stat('Six months', ui.ipoStage === 'done' ? esc(money(r.sixVal)) : '…', r.sixVal >= r.offerVal ? 'good' : 'bad') + '</div>' +
        (ui.ipoStage === 'done' ? '<p>Lock-up over: you can finally sell. Your ' + pct(r.you, 1) + ' is worth ' + esc(money(r.you * r.sixVal)) + '.</p><button class="btn primary block" data-a="toScore">See your score</button>' : '<button class="btn ghost small" data-a="skipIpo">Skip the chart</button>');
    }
    h += '</div></div></section>';
    return h;
  }
  function animateIpo() {
    var r = st.ending && st.ending.ipo;
    if (!r || !doc.getElementById('ipoChart')) return;
    var W = 320, H = 200, MID = 160, TOP = 30, BOT = 186, pre = r.pre || 1;
    function scaleOf(vals) {
      var mx = Math.max.apply(null, vals.concat([1])), mn = Math.min.apply(null, vals.concat([1])), pad = (mx - mn) * 0.12 || 0.1;
      return { mx: mx + pad, mn: Math.max(0, mn - pad) };
    }
    var dayScale = scaleOf(r.intraday), allScale = scaleOf(r.intraday.concat(r.six));
    function yv(v, sc) { return BOT - (v - sc.mn) / (sc.mx - sc.mn) * (BOT - TOP); }
    function line(arr, x0, x1, sc, n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push((x0 + i / (arr.length - 1) * (x1 - x0)).toFixed(1) + ',' + yv(arr[i], sc).toFixed(1));
      return '<polyline points="' + out.join(' ') + '" fill="none" stroke="url(#ipoG)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    function txt(x, y, s, anchor, col) { return '<text x="' + x + '" y="' + y + '" fill="' + (col || '#b9adcf') + '" font-size="12" font-family="IBM Plex Sans, sans-serif"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
    function draw(k1, k2, sc) {
      // Look the chart up every frame: a re-render replaces it.
      var svg = doc.getElementById('ipoChart');
      if (!svg) return;
      var n1 = Math.max(1, Math.ceil(k1 * r.intraday.length)), n2 = Math.ceil(k2 * r.six.length);
      var oy = yv(1, sc), f = Math.max(0, Math.min(1, oy / H)).toFixed(4);
      var last = n2 > 0 ? r.six[n2 - 1] : r.intraday[n1 - 1];
      var lx = n2 > 0 ? MID + (n2 - 1) / (r.six.length - 1) * (W - MID) : (n1 - 1) / (r.intraday.length - 1) * MID;
      var ly = yv(last, sc), chg = Math.round((last - 1) * 100), up = last >= 1;
      var prev = n2 > 1 ? r.six[n2 - 2] : n2 === 1 ? r.intraday[r.intraday.length - 1] : r.intraday[Math.max(0, n1 - 2)];
      // Put the label on the side the line is not coming from.
      var labY = prev > last ? Math.min(BOT + 10, ly + 20) : Math.max(TOP - 6, ly - 10);
      var lab = (chg > 0 ? '+' : chg < 0 ? '\u2212' : '') + Math.abs(chg) + '% vs offer';
      svg.innerHTML = '<defs><linearGradient id="ipoG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + H + '"><stop offset="0" stop-color="#2dd4bf"/><stop offset="' + f + '" stop-color="#2dd4bf"/><stop offset="' + f + '" stop-color="#ff7a6b"/><stop offset="1" stop-color="#ff7a6b"/></linearGradient></defs>' +
        '<line x1="' + MID + '" x2="' + MID + '" y1="4" y2="' + (H - 4) + '" stroke="#3a2d52"/>' +
        txt(8, 17, 'Day one') + txt(MID + 8, 17, 'Six months') +
        '<line x1="0" x2="' + W + '" y1="' + oy.toFixed(1) + '" y2="' + oy.toFixed(1) + '" stroke="#948aa9" stroke-dasharray="4 4" opacity=".7"/>' +
        // The offer label sits just left of the divider, on the side of the dashed line the day-one trading is not on.
        txt(MID - 6, (r.day1 >= 0 ? (oy > H - 20 ? oy - 6 : oy + 14) : (oy < TOP ? oy + 14 : oy - 6)).toFixed(1), 'offer price', 'end', '#948aa9') +
        line(r.intraday, 0, MID, sc, n1) + (n2 > 1 ? line(r.six, MID, W, sc, n2) : '') +
        '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4.5" fill="' + (up ? '#2dd4bf' : '#ff7a6b') + '" stroke="#150f20" stroke-width="2"/>' +
        (n1 > pre || n2 > 0 ? txt(Math.min(Math.max(lx, 60), W - 4).toFixed(1), labY.toFixed(1), lab, lx > W - 70 ? 'end' : 'middle', up ? '#2dd4bf' : '#ff7a6b') : '');
    }
    var dur = reduced() ? 0 : 12000, t0 = null;
    if (ui.ipoStage === 'done' || !dur) {
      draw(1, 1, allScale);
      if (ui.ipoStage !== 'done' && !ui.ipoAnimating) {
        ui.ipoAnimating = true;
        setTimeout(function () { ui.ipoAnimating = false; if (st && st.phase === 'ipo') { ui.ipoStage = 'done'; render(); } }, 50);
      }
      return;
    }
    // One animation at a time; a re-render during it just gets redrawn on the next frame.
    if (ui.ipoAnimating) return;
    ui.ipoAnimating = true;
    var token = ui.ipoToken = (ui.ipoToken || 0) + 1;
    function live() { return token === ui.ipoToken && st && st.phase === 'ipo'; }
    if (ui.ipoStage === 'six') {
      var t1 = null;
      var stepSix = function (ts) {
        if (!live() || ui.ipoStage !== 'six') { if (token === ui.ipoToken) ui.ipoAnimating = false; return; }
        if (!t1) t1 = ts;
        var k = Math.min(1, (ts - t1) / 3500);
        draw(1, k, allScale);
        if (k < 1) root.requestAnimationFrame(stepSix); else { ui.ipoAnimating = false; ui.ipoStage = 'done'; render(); }
      };
      root.requestAnimationFrame(stepSix); return;
    }
    var step = function (ts) {
      if (!live() || ui.ipoStage !== 'day') { if (token === ui.ipoToken) ui.ipoAnimating = false; return; }
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      draw(k, 0, dayScale);
      var cap = doc.getElementById('ipoCap'), idx = Math.ceil(k * r.intraday.length) - 1;
      if (cap) {
        var mins = 570 + k * 390, hh = Math.floor(mins / 60), mm = Math.floor(mins % 60);
        cap.textContent = 'Day one, ' + ((hh - 1) % 12 + 1) + ':' + String(mm).padStart(2, '0') + (hh >= 12 ? 'pm' : 'am') + (idx < pre ? '. Waiting for the first trade.' : '. Trading.');
      }
      if (k < 1) root.requestAnimationFrame(step);
      else { ui.ipoAnimating = false; ui.ipoStage = 'six'; render(); }
    };
    root.requestAnimationFrame(step);
  }

  /* ---------- Ending and score card ---------- */
  function viewEnd() {
    var e = st.ending;
    recordEnd();
    var win = e.type === 'ipo' || e.type === 'acquired';
    var artName = { ipo: 'ending-ipo', acquired: 'ending-acquired', bankrupt: 'ending-bankrupt', firesale: 'ending-bankrupt' }[e.type];
    var pic = artName && st.setup.founder === 'first' ? sceneImg(artName, endAlt(e.type)) :
      '<div class="scene composed"><img class="bg" src="' + art(OFFICE_ART[st.office]) + '" alt=""><div class="cast"><span class="p you"><img src="' + art(founder().art) + '" alt="You"></span></div></div>';
    var h = '<section class="game"><div class="scroll" id="scroll"><div class="page">' + pic + '<div class="score">' +
      '<span class="badge ' + (win ? 'solid-good' : e.type === 'private' ? 'solid-v' : 'solid-bad') + '">' + esc(endingWord(e.type)) + ' · ' + esc(e.date) + '</span>' +
      '<span class="title">' + esc(e.title) + '</span><p class="epi">' + esc(e.epitaph) + '</p>' +
      '<div class="lbl">' + (e.type === 'ipo' ? 'Value at day-one close' : e.type === 'acquired' || e.type === 'firesale' ? 'Sale price' : e.type === 'bankrupt' ? 'Company value' : 'Estimated company value') + '</div>' +
      '<div class="big">' + esc(money(e.value)) + '</div></div>';
    h += '<div class="big3" style="margin-top:12px">' + stat('You took home', esc(money(e.take)), e.take > 0 ? 'good' : '') + stat('Share kept', pct(e.share, 1)) + stat('Weeks', String(e.week + (st.ending ? 0 : 0))) + '</div>';
    if (e.paper) h += '<p class="help" style="text-align:center">Plus ' + esc(money(e.paper)) + ' on paper, if anyone ever buys it.</p>';
    if (e.personal >= 1000 && e.take > e.personal) h += '<p class="help" style="text-align:center">' + (e.ipo ? 'Your ' + pct(e.ipo.you, 1) + ' at the six-month price, ' + esc(money(e.take - e.personal)) + ', plus ' : 'Includes ') + esc(money(e.personal)) + ' taken home earlier.</p>';
    if (e.cause) h += '<div class="card"><div class="lbl">' + (e.chosen ? 'Your call' : 'What really went wrong') + '</div><p style="margin:6px 0 0">' + esc(e.cause) + '</p></div>';
    if (e.stay) h += '<p class="help">Includes a stay bonus of ' + esc(money(e.stay)) + ' for two more years at ' + esc(e.buyer) + '.</p>';
    if (e.wf) {
      h += '<div class="h2">Who got what<span>The waterfall</span></div><div class="wf">' +
        (e.wf.notes ? '<div><span>Bridge notes, repaid first</span><b>' + esc(money(e.wf.notes)) + '</b></div>' : '') +
        e.wf.investors.map(function (i) { return '<div><span>' + esc(i.name) + (i.mode === 'preference' ? ' (took ' + i.pref + 'x preference)' : '') + '</span><b>' + esc(money(i.take)) + '</b></div>'; }).join('') +
        '<div><span>Staff option pool</span><b>' + esc(money(e.wf.staff)) + '</b></div>' + (e.wf.acc ? '<div><span>Accelerator</span><b>' + esc(money(e.wf.acc)) + '</b></div>' : '') + '<div><span>Hana</span><b>' + esc(money(e.wf.cto)) + '</b></div>' +
        '<div class="you"><span>You</span><b>' + esc(money(e.wf.you)) + '</b></div></div>';
    }
    h += '<div class="h2">What it cost</div><div class="card"><div class="kv">' +
      '<span>Lowest health</span><b>' + Math.round(100 - e.costs.health) + '/100</b><span>Friendships</span><b>' + Math.round(st.friends) + '/100</b><span>Morale at the end</span><b>' + e.costs.morale + '/100</b>' +
      '<span>Hana</span><b>' + (st.cto === 'gone' ? 'Left' : 'Bond ' + e.costs.bond) + '</b></div>' +
      (e.memory.length ? e.memory.map(function (m) { return '<p class="help">' + esc(m) + '</p>'; }).join('') : '') + '</div>';
    h += '<div class="h2">Your run, week by week</div><div class="card">' + weekGrid(e.grid) +
      '<div class="legend"><span><i class="g-g"></i>Growing</span><span><i class="g-y"></i>Tight</span><span><i class="g-r"></i>Shrinking</span><span><i class="g-v"></i>Raised</span><span><i class="g-o"></i>Recovering</span></div></div>';
    var unl = ui.unlockNote;
    if (unl) h += '<div class="lesson-new">' + esc(unl) + '</div>';
    h += '<div style="display:grid;gap:8px;margin-top:14px"><button class="btn primary block" data-a="copy">Copy result</button>' +
      (ui.copyText ? '<label class="sr" for="copybox">Result text</label><textarea class="copybox" id="copybox" readonly>' + esc(ui.copyText) + '</textarea><p class="help">Copying is blocked here. Select the text above and copy it.</p>' : '') +
      '<button class="btn block" data-a="again">New run</button><button class="btn block ghost" data-a="home">Title screen</button></div>';
    var hof = store.get(KEY.hof) || [];
    if (hof.length) h += '<div class="h2">Hall of fame</div><div class="card">' + hofList(hof.slice(0, 5)) + '</div>';
    h += '</div></div></section>';
    return h;
  }
  function endAlt(t) { return { ipo: 'The founder ringing the bell at a stock exchange.', acquired: 'The founder signing papers across a desk.', bankrupt: 'The founder carrying a box out of an empty office.', firesale: 'The founder carrying a box out of an empty office.' }[t] || ''; }
  function weekGrid(g) {
    var out = '', idx = 0;
    CFG.seasons.forEach(function (s, si) {
      var row = '';
      for (var i = 0; i < s.weeks; i++) { var c = g[idx++]; row += '<i class="' + (c ? 'g-' + c : 'g-m') + '" aria-label="' + (c ? gridWord(c) : 'not played') + '"></i>'; }
      out += '<div class="grid-w" role="img" aria-label="' + esc(s.name) + '">' + row + '</div>';
    });
    return out;
  }
  function gridWord(c) { return { g: 'growing', y: 'tight', r: 'shrinking', v: 'raised money', o: 'recovering' }[c]; }
  function shareText() {
    var e = st.ending, emo = { g: '🟩', y: '🟨', r: '🟥', v: '🟪', o: '⬜' };
    var idx = 0, rows = [];
    CFG.seasons.forEach(function (s) { var row = ''; for (var i = 0; i < s.weeks; i++) { var c = e.grid[idx++]; if (c) row += emo[c]; } if (row) rows.push(row); });
    return FM.GAME_NAME + ': ' + e.title + '\n' + st.setup.companyName + ' · ' + endingWord(e.type) + ' · ' + money(e.value) + '\nTook home ' + money(e.take) + ', kept ' + pct(e.share, 1) + '\n' + rows.join('\n') + '\n' + (st.daily ? 'Daily run ' + st.dailyDate : 'Seed ' + st.seed);
  }
  function recordEnd() {
    var e = st.ending;
    if (e.recorded) return;
    e.recorded = true;
    var firstRun = !meta.runs;
    meta.runs = (meta.runs || 0) + 1;
    var before = Object.keys(meta.lessons).length;
    Object.keys(st.lessons).forEach(function (k) { meta.lessons[k] = 1; });
    var gained = Object.keys(meta.lessons).length - before;
    var notes = [];
    if (firstRun) { meta.unlocked.daily = 1; meta.unlocked.bear = 1; notes.push('Unlocked: the daily run and the bear market.'); }
    if (gained > 0) notes.push(gained + ' new Handbook lesson' + (gained > 1 ? 's' : '') + ' kept for good (' + Object.keys(meta.lessons).length + '/25).');
    else {
      // Every run unlocks something: if this one taught nothing new, Hana leaves a note.
      var gift = C.handbook.filter(function (l) { return !meta.lessons[l.id]; })[0];
      if (gift) { meta.lessons[gift.id] = 1; notes.push('Hana left a note on your desk: \u201c' + gift.t + '\u201d. It is in your Handbook now (' + Object.keys(meta.lessons).length + '/25).'); }
      else notes.push('Your Handbook is complete: 25 of 25.');
    }
    ui.unlockNote = notes.join(' ');
    saveMeta();
    var hof = store.get(KEY.hof) || [];
    hof.push({ company: st.setup.companyName, title: e.title, type: e.type, score: (e.value || 0) + (e.take || 0), value: e.value, take: e.take, seed: st.seed, daily: !!st.daily, date: todayStr() });
    hof.sort(function (a, b) { return b.score - a.score; });
    store.set(KEY.hof, hof.slice(0, 20));
    store.del(KEY.save);
    if (e.type === 'ipo' || (e.type === 'acquired' && e.take > 5e6)) { ui.afterHook = function () { confetti(); beep(e.type === 'ipo' ? 'bell' : 'coin'); }; }
    else if (e.type !== 'private') beep('bad');
  }

  /* ---------- Desktop side panel ---------- */
  function renderSide() {
    if (!side) return;
    if (!st || ui.screen !== 'game') {
      side.innerHTML = '<div class="panel"><h3>' + esc(FM.GAME_NAME) + '</h3><p>Plan five days a week, answer the inbox and keep the company alive. Each season ends with one big decision; then time skips ahead.</p><p>Real headlines from 2025 and 2026 move the market. After 16 December 2026, the world is imagined.</p><p class="help">' + ABOUT_NAMES + '</p></div>';
      return;
    }
    side.innerHTML = '<div class="panel"><h3>League table</h3>' + league(12) + '</div>' +
      '<div class="panel"><h3>' + esc(st.setup.companyName) + '</h3><div class="kv"><span>Cash</span><b>' + esc(money(st.cash - st.owed)) + '</b><span>ARR</span><b>' + esc(money(st.arr)) + '</b><span>Fit</span><b>' + fitTxt() + '</b><span>Product</span><b>' + Math.round(st.product) + '</b><span>Pipeline</span><b>' + Math.round(st.pipe) + '/100</b><span>You own</span><b>' + pct(st.cap.you, 1) + '</b></div>' + spark(st.arrHist) + '</div>';
  }

  /* ---------- Actions ---------- */
  function onClick(ev) {
    var el = ev.target.closest('[data-a]');
    if (!el || !app.contains(el)) return;
    var a = el.getAttribute('data-a'), v = el.getAttribute('data-v');
    if (a === 'sheetBg') { if (ev.target === el) closeSheet(); return; }
    if (el.getAttribute('aria-disabled') === 'true' && a !== 'choose') return;
    beep('tap');
    // Remember what opened a sheet so focus can go back to it when the sheet closes.
    if (!ui.sheet && !el.closest('#sheet')) ui.opener = { a: a, v: v };
    switch (a) {
      case 'new': ui.screen = 'setup'; ui.setup.step = 0; render(); break;
      case 'resume': {
        var sv = store.get(KEY.save);
        try {
          st = S.deserialize(sv); ui.screen = 'game'; ui.tab = 'inbox'; ui.sheet = st.phase === 'result' ? { type: 'result' } : null;
          if (st.ending) { ui.sheet = null; st.phase = st.ending.type === 'ipo' ? 'ipo' : 'ended'; ui.ipoStage = 'bell'; ui.ipoAnimating = false; ui.ipoToken = (ui.ipoToken || 0) + 1; }
          render();
        } catch (e) { store.del(KEY.save); toast('That save could not be loaded.'); render(); }
        break;
      }
      case 'surprise': surprise(); break;
      case 'daily': {
        var d = todayStr(), seed = S.dailySeed(d), su = S.dailySetup(seed);
        su.seed = seed; su.daily = true; startRun(su); st.dailyDate = d; saveGame(); break;
      }
      case 'home': ui.screen = 'title'; st = null; ui.sheet = null; render(); break;
      case 'pickFounder': ui.setup.founder = v; render(); break;
      case 'pickSpace': ui.setup.space = v; ui.setup.product = 0; render(); break;
      case 'pickProduct': ui.setup.product = Number(v); render(); break;
      case 'pickMotion': ui.setup.motion = v; render(); break;
      case 'pickDiff': ui.setup.diff = v; render(); break;
      case 'toggleBear': ui.setup.bear = !ui.setup.bear; render(); break;
      case 'setupNext': ui.setup.step = Math.min(2, ui.setup.step + 1); render(); scrollTop('setupScroll'); break;
      case 'setupBack': ui.setup.step = Math.max(0, ui.setup.step - 1); render(); scrollTop('setupScroll'); break;
      case 'start': {
        var s = ui.setup;
        startRun({ founder: s.founder, space: s.space, product: s.product, motion: s.motion, diff: s.diff, founderName: s.founderName, companyName: s.companyName, bear: !!s.bear });
        break;
      }
      case 'hud': ui.hud = !ui.hud; render(); break;
      case 'tab': ui.tab = v; ui.confirmQuit = false; render(); var sc = doc.getElementById('scroll'); if (sc) sc.focus({ preventScroll: true }); break;
      case 'open': ui.sheet = { type: 'item', id: v }; ui.react = null; render(); focusSheet(); break;
      case 'openNext': { var w = S.waiting(st)[0]; if (w) { ui.sheet = { type: 'item', id: w.id }; render(); focusSheet(); } break; }
      case 'close': {
        var nw = ui.sheet && ui.sheet.type === 'item' && itemById(ui.sheet.id) && itemById(ui.sheet.id).answered != null ? nextWaiting(ui.sheet.id) : null;
        if (nw && el.textContent === 'Next decision') { ui.sheet = { type: 'item', id: nw.id }; ui.react = null; render(); focusSheet(); } else closeSheet();
        break;
      }
      case 'choose': {
        var parts = v.split('|'), it = itemById(parts[0]);
        if (!it || it.answered != null) return;
        var res = S.answer(st, it.id, Number(parts[1]));
        if (res) {
          var score = 0; (res.ch || []).forEach(function (c) { if (c.d) score += (INVERSE[c.k] ? -1 : 1) * Math.sign(c.d); });
          var good = res.ok != null ? res.ok : score >= 0;
          ui.react = { id: it.id, t: good ? 'good' : 'bad' };
          beep(good ? 'good' : 'bad');
          if (res.ch && res.ch.some(function (c) { return c.k === 'note' && /closed:/.test(c.text); })) ui.afterHook = confetti;
        }
        saveGame(); render(); focusSheet('.result');
        break;
      }
      case 'toEnd': ui.sheet = null; st.phase = st.ending.type === 'ipo' ? 'ipo' : 'ended'; ui.ipoStage = 'bell'; ui.ipoToken = (ui.ipoToken || 0) + 1; ui.ipoAnimating = false; saveGame(); render(); break;
      case 'day': ui.sheet = { type: 'day', i: Number(v) }; render(); focusSheet(); break;
      case 'setDay': {
        var p2 = v.split('|'), plan = st.plan.slice(); plan[Number(p2[0])] = p2[1] || null;
        S.setPlan(st, plan); if (st.plan.indexOf('build') < 0) st.dirty = false;
        ui.sheet = null; saveGame(); render(); returnFocus(); break;
      }
      case 'dirty': st.dirty = !st.dirty; render(); break;
      case 'continue': {
        var R = S.endWeek(st);
        if (!R) { var w2 = S.waiting(st)[0]; if (w2) { ui.sheet = { type: 'item', id: w2.id }; render(); } return; }
        ui.sheet = { type: 'result' }; ui.keepScroll = false; ui.scroll.inbox = 0; saveGame(); render(); focusSheet();
        break;
      }
      case 'ackResult': {
        S.ackResult(st); ui.sheet = null; ui.forecast = null; ui.keepScroll = false;
        if (st.phase === 'week') ui.tab = 'inbox';
        if (st.phase === 'ipo') ui.ipoStage = 'bell';
        saveGame(); render(); var sc3 = doc.getElementById('scroll'); if (sc3) sc3.scrollTop = 0;
        break;
      }
      case 'revOffer': { var ch = S.reviewOffer(st, Number(v)); ui.forecast = null; if (ch && ch.some(function (c) { return c.k === 'note' && /closed:/.test(c.text); })) { ui.afterHook = confetti; beep('coin'); } saveGame(); render(); break; }
      case 'salary': st.salary = Number(v); st.salaryAsked = true; ui.forecast = null; saveGame(); render(); break;
      case 'life': st.lifestyle = v; saveGame(); render(); break;
      case 'pickPlan': ui.plan = v; ui.planPicked = true; render(); break;
      case 'montage': S.montage(st, ui.plan); ui.forecast = null; ui.planPicked = false; ui.keepScroll = false; saveGame(); render(); scrollTop('scroll'); break;
      case 'land': S.ackMontage(st); ui.tab = 'inbox'; ui.prevHud = null; ui.keepScroll = false; saveGame(); render(); scrollTop('scroll'); break;
      case 'bell':
        // Ringing twice does nothing more.
        if (ui.ipoStage !== 'bell' || ui.bellRung) break;
        ui.bellRung = true; el.classList.add('rung'); beep('bell');
        setTimeout(function () { ui.bellRung = false; if (st && st.phase === 'ipo' && ui.ipoStage === 'bell') { ui.ipoStage = 'day'; render(); } }, reduced() ? 0 : 700); break;
      case 'skipIpo': ui.ipoToken = (ui.ipoToken || 0) + 1; ui.ipoAnimating = false; ui.ipoStage = 'done'; render(); break;
      case 'toScore': st.phase = 'ended'; render(); scrollTop('scroll'); break;
      case 'copy': copyResult(); break;
      case 'again': st = null; ui.copyText = null; ui.unlockNote = null; ui.screen = 'setup'; ui.setup.step = 0; render(); break;
      case 'sound': meta.settings.sound = !meta.settings.sound; saveMeta(); render(); if (meta.settings.sound) beep('good'); break;
      case 'reduce': meta.settings.reduce = !meta.settings.reduce; saveMeta(); render(); break;
      case 'quit': ui.confirmQuit = true; render(); break;
      case 'quitNo': ui.confirmQuit = false; render(); break;
      case 'quitYes': store.del(KEY.save); st = null; ui.confirmQuit = false; ui.screen = 'title'; render(); break;
    }
  }
  function scrollTop(id) { var e = doc.getElementById(id); if (e) e.scrollTop = 0; }
  function closeSheet() { ui.sheet = null; ui.react = null; render(); returnFocus(); }
  function returnFocus() {
    var o = ui.opener, t = null;
    ui.opener = null;
    if (o) {
      var sel = '[data-a="' + o.a + '"]' + (o.v != null ? '[data-v="' + String(o.v).replace(/["\\]/g, '') + '"]' : '');
      try { t = app.querySelector(sel); } catch (e) { t = null; }
    }
    if (!t) t = doc.getElementById('scroll');
    if (t) t.focus({ preventScroll: true });
  }
  function focusables(box) {
    return Array.prototype.filter.call(box.querySelectorAll('button, [href], input, textarea, select, summary, [tabindex]:not([tabindex="-1"])'), function (x) {
      return !x.disabled && x.offsetParent !== null;
    });
  }
  function focusSheet(sel) {
    var s = doc.getElementById('sheet');
    if (!s) return;
    var target = sel ? s.querySelector(sel) : null;
    if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: false }); target.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
    else s.focus({ preventScroll: true });
  }
  function copyResult() {
    var text = shareText();
    var done = function () { toast('Result copied'); };
    var fail = function () { ui.copyText = text; render(); var t = doc.getElementById('copybox'); if (t) { t.focus(); t.select(); } };
    try {
      if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text) ? done() : fail(); });
      else if (legacyCopy(text)) done(); else fail();
    } catch (e) { fail(); }
  }
  function legacyCopy(text) {
    try {
      var t = doc.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      doc.body.appendChild(t); t.select(); var ok = doc.execCommand && doc.execCommand('copy'); t.remove(); return !!ok;
    } catch (e) { return false; }
  }
  function onInput(ev) {
    var el = ev.target, k = el.getAttribute && el.getAttribute('data-in');
    if (!k) return;
    ui.setup[k] = el.value.slice(0, 28);
  }
  function onKey(ev) {
    if (ev.key === 'Escape' && ui.sheet && ui.sheet.type !== 'result') { closeSheet(); return; }
    // Keep keyboard focus inside an open sheet.
    if (ev.key === 'Tab' && ui.sheet) {
      var box = doc.getElementById('sheet');
      if (!box) return;
      var f = focusables(box);
      if (!f.length) { ev.preventDefault(); box.focus(); return; }
      var first = f[0], last = f[f.length - 1], cur = doc.activeElement;
      if (!box.contains(cur) || cur === box) { ev.preventDefault(); (ev.shiftKey ? last : first).focus(); }
      else if (ev.shiftKey && cur === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && cur === last) { ev.preventDefault(); first.focus(); }
    }
  }

  /* ---------- Boot ---------- */
  UI.start = function (data) {
    app = doc.getElementById('app'); side = doc.getElementById('side'); toastEl = doc.getElementById('toast');
    var m = store.get(KEY.meta);
    if (m && typeof m === 'object') { meta.runs = m.runs || 0; meta.lessons = m.lessons || {}; meta.unlocked = m.unlocked || {}; meta.settings = m.settings || meta.settings; }
    app.addEventListener('click', onClick);
    app.addEventListener('input', onInput);
    doc.addEventListener('keydown', onKey);
    if (data && data.st && data.st.v === FM.SAVE_VERSION) { st = data.st; ui.screen = data.screen || 'game'; ui.tab = data.tab || 'inbox'; }
    render();
  };
  UI.snapshot = function () { return { st: st, screen: ui.screen, tab: ui.tab }; };
  // Debug and screenshot hooks (no visible UI).
  UI.debug = {
    get state() { return st; },
    set: function (s) { st = s; ui.screen = 'game'; ui.sheet = null; render(); },
    ui: ui, meta: meta, render: render, store: store,
    start: startRun,
    open: function (sheet) { ui.sheet = sheet; render(); },
    tab: function (t) { ui.tab = t; ui.sheet = null; render(); },
    animateIpo: animateIpo
  };
})(typeof window !== 'undefined' ? window : globalThis);
