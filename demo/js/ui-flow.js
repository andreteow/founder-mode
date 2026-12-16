/* Founder Mode: the run's shape. Title, setup, season cards, reviews, time skips, the listing and every ending. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config, UI = FM.ui, H = UI.h;
  var doc = root.document, ui = UI.ui, store = UI.store, KEY = UI.KEY;
  var esc = H.esc, money = H.money, icon = H.icon, pct = H.pct;
  function st() { return UI.st(); }
  var ABOUT = 'Real companies and authors are named for context only; they are not affiliated with this game and do not endorse it.';
  var NUM = ['one', 'two', 'three', 'four'];

  /* ---------- Title ---------- */
  UI.views.title = function () {
    var save = store.get(KEY.save);
    var canResume = save && save.v === FM.SAVE_VERSION && !(save.ending && save.ending.recorded);
    var decided = canResume && !!save.ending;
    var hof = store.get(KEY.hof) || [];
    var meta = UI.meta, daily = meta.unlocked.daily;
    var heroKey = H.A().has && H.A().has('hero-tall') ? 'hero-tall' : 'hero';
    var wideKey = H.A().has && H.A().has('hero-wide') ? 'hero-wide' : null;
    var h = '<section class="screen s-title" aria-labelledby="titleH" data-calm-key="' + esc(heroKey) + '">' +
      '<div class="t-art">' + H.paint(heroKey, '', 'tall') + '<div class="t-floor" aria-hidden="true"></div>' + (wideKey ? H.paint(wideKey, '', 'wide') : '') + '</div>' +
      '<div class="t-words"><h1 id="titleH" class="t-mark">' + H.wordmark('stack', 'wm') + '</h1>' +
      '<p class="t-tag">Run an AI startup from the kitchen table to a sale, a stock market listing or the end of the money. About twenty minutes.</p>' +
      (daily ? '' : '<p class="t-fine">Finish a run to unlock the daily run and the bear market.</p>') +
      (store.ok ? '' : '<p class="t-fine">Saving is off in this browser, so a run lasts until you close the page.</p>') + '</div>' +
      '<div class="t-acts"><div class="t-btns">' +
      (canResume ? '<button class="btn primary" data-a="resume" data-k="resume">' + (decided ? 'See how your run ended' : 'Continue your run') + icon('arrow') + '</button>' : '') +
      '<button class="btn ' + (canResume ? 'secondary' : 'primary') + '" data-a="new" data-k="new">New run' + (canResume ? '' : icon('arrow')) + '</button>' +
      '</div><div class="t-links">' +
      '<button class="btn secondary small" data-a="surprise" data-k="surprise">' + icon('dice') + 'Surprise me</button>' +
      (daily ? '<button class="btn secondary small" data-a="daily" data-k="daily">' + icon('calendar') + 'Daily run</button>' : '') +
      '<button class="btn secondary small" data-a="bookSheet" data-k="book">' + icon('book') + 'Handbook</button>' +
      (hof.length ? '<button class="btn secondary small" data-a="hofSheet" data-k="hof">' + icon('star') + 'Hall of fame</button>' : '') +
      '</div></div></section>';
    H.after(titleGround);
    return h;
  };
  // On a phone the painting is fitted so its people and the bicycle stand clear above the buttons: its top is flat sky,
  // which runs on into the sky-coloured ground above it, and its flat pavement runs on, as one block, under the buttons.
  // In a short window the two heads come first: the painting moves down until both are clear of the words.
  // The words sit on the sky; where they run past it, the sky's colour goes on behind them and fades out below.
  var standOf = {};
  function standScan(img, key) {
    // Read from the picture itself: the colour of its floor, and the lowest point of anything dark standing on it
    // (shoes, tyres), so the scene can be lifted just clear of the buttons.
    try {
      var w = 108, h = 192, cv = doc.createElement('canvas'); cv.width = w; cv.height = h;
      var g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      var d = g.getImageData(0, 0, w, h).data, base = [0, 0, 0], y, x, i, stand = 0.9;
      for (x = 0; x < w; x++) { i = ((h - 1) * w + x) * 4; base[0] += d[i]; base[1] += d[i + 1]; base[2] += d[i + 2]; }
      base = base.map(function (v) { return v / w; });
      for (y = h - 1; y > h * 0.5; y--) {
        var dark = 0;
        for (x = 0; x < w; x++) { i = (y * w + x) * 4; if (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] < 60) dark++; }
        if (dark >= 2) { stand = (y + 1) / h; break; }
      }
      standOf[key] = { y: stand, c: 'rgb(' + base.map(Math.round).join(',') + ')' };
    } catch (e) { standOf[key] = { y: 0.9, c: '' }; }
  }
  function titleGround() {
    var sec = doc.querySelector('.s-title'), tw = sec && sec.querySelector('.t-words'), acts = sec && sec.querySelector('.t-acts');
    var img = sec && sec.querySelector('.t-art .paint.tall'), fl = sec && sec.querySelector('.t-floor');
    var key = sec && sec.getAttribute('data-calm-key'), x = key && H.A().info(key);
    if (!tw || !x || !x.calm || !x.w) return;
    var W = sec.clientWidth, H0 = sec.clientHeight, side = H.split(), skyEnd;
    if (!side && img && acts) {
      if (!standOf[key]) {
        if (img.complete && img.naturalWidth) standScan(img, key);
        else { img.addEventListener('load', function () { standScan(img, key); titleGround(); }, { once: true }); }
      }
      var f = standOf[key] || { y: 0.9, c: '' };
      // Exactly as wide as the screen, or as tall as half of it; its scene ends 20px above the buttons,
      // unless that would put the heads behind the words: then the heads decide, 40px below the words.
      var Hd = Math.max(H0 * 0.5, W * x.h / x.w), Wd = Hd * x.w / x.h;
      var headY = x.face ? x.face.y : 0.55, chinY = x.face ? x.face.y + x.face.h : 0.65, wordsEnd = tw.offsetTop + tw.offsetHeight;
      var top = Math.max(Math.min(0.25 * H0, acts.offsetTop - 20 - f.y * Hd), wordsEnd + 40 - headY * Hd);
      // With little room, the heads keep clear of the buttons first and may meet the fading edge of the words.
      if (top + chinY * Hd > acts.offsetTop - 8) top = Math.max(acts.offsetTop - 8 - chinY * Hd, wordsEnd + 8 - headY * Hd);
      var left = Math.min(0, (W - Wd) * (x.focal ? x.focal[0] : 0.5));
      img.style.position = 'absolute'; img.style.objectFit = 'fill';
      img.style.width = Wd.toFixed(1) + 'px'; img.style.height = Hd.toFixed(1) + 'px';
      img.style.left = left.toFixed(1) + 'px'; img.style.top = top.toFixed(1) + 'px';
      if (fl) { fl.style.top = (top + Hd - 1).toFixed(1) + 'px'; if (f.c) fl.style.background = f.c; }
      skyEnd = top + (x.calm.y + x.calm.h) * Hd;
    } else {
      if (img) ['position', 'objectFit', 'width', 'height', 'left', 'top'].forEach(function (p) { img.style[p] = ''; });
      skyEnd = Infinity;
    }
    sec.classList.toggle('t-over', !side && tw.offsetTop + tw.offsetHeight > skyEnd + 2);
  }
  // Keep the title fitted when the window changes size or the phone turns.
  root.addEventListener('resize', function () { if (doc.querySelector('.s-title')) titleGround(); });
  UI.sheets.hof = function () {
    var hof = store.get(KEY.hof) || [];
    return '<div class="sh-head"><h2 id="sheetTitle" class="h-m">Hall of fame</h2><button class="round" data-a="close" aria-label="Close">' + icon('close') + '</button></div><p class="sh-sub">Your best runs on this device, by value plus what you took home.</p>' +
      (hof.length ? UI.hofList(hof.slice(0, 20)) : '<p class="empty">No finished runs yet.</p>');
  };
  UI.sheets.book = function () {
    return '<div class="sh-head"><h2 id="sheetTitle" class="h-m">Founder’s Handbook</h2><button class="round" data-a="close" aria-label="Close">' + icon('close') + '</button></div><p class="sh-sub">Lessons stay unlocked between runs. ' + Object.keys(UI.meta.lessons).length + ' of ' + C.handbook.length + ' kept.</p>' + UI.handbook(true) +
      '<p class="sh-foot">' + (store.ok ? 'Progress saves on this device. ' : '') + ABOUT + '</p>';
  };
  UI.act.hofSheet = function () { UI.openSheet({ type: 'hof' }); };
  UI.act.bookSheet = function () { UI.openSheet({ type: 'book' }); };

  /* ---------- Starting a run ---------- */
  function startRun(opts, o) {
    var f = C.founders.filter(function (x) { return x.id === opts.founder; })[0] || C.founders[0];
    opts.founderName = (opts.founderName || '').trim() || f.defaultName;
    opts.companyName = (opts.companyName || '').trim() || 'Name Pending';
    var s = S.newGame(opts);
    UI.setSt(s);
    ui.screen = 'game'; ui.tab = 'office'; ui.sheet = null; ui.scene = null; ui.scroll = {}; ui.lastOffice = null; ui.forecast = null; ui.planPicked = false;
    ui.card = o && o.quiet ? null : { season: 0 };
    store.del(KEY.view);
    UI.saveGame();
    if (!(o && o.quiet)) H.snd('season-turn', { gain: 0.8 });
    UI.render({ top: true, focus: ui.card ? '#cardBegin' : '[data-k="cta"]' });
    return s;
  }
  UI.startRun = startRun;
  UI.act.new = function () { ui.screen = 'setup'; ui.setup.step = 0; UI.render({ top: true, focus: 'h1' }); };
  UI.act.surprise = function () {
    var r = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var f = r(C.founders), sp = r(C.spaces);
    startRun({ founder: f.id, space: sp.id, product: Math.floor(Math.random() * 3), motion: r(C.motions).id, diff: 'acc' });
  };
  UI.act.daily = function () {
    var d = H.todayStr(), seed = S.dailySeed(d), su = S.dailySetup(seed);
    su.seed = seed; su.daily = true;
    var s = startRun(su);
    s.dailyDate = d; UI.saveGame();
  };
  UI.act.resume = function () {
    var sv = store.get(KEY.save), s;
    try {
      s = S.deserialize(sv);
      UI.setSt(s);
      ui.screen = 'game'; ui.tab = 'office'; ui.scene = null; ui.card = null; ui.lastOffice = null;
      ui.sheet = s.phase === 'result' ? { type: 'result' } : null;
      if (s.ending) { ui.sheet = null; s.phase = s.ending.type === 'ipo' ? 'ipo' : 'ended'; ui.ipoStage = 'bell'; ui.ipoAnimating = false; ui.ipoToken = (ui.ipoToken || 0) + 1; }
      // Put the player back where they were: the same tab, the same conversation.
      var vw = store.get(KEY.view);
      if (vw && vw.seed === s.seed && vw.played === s.played && !s.ending) {
        if (vw.tab && UI.tabs[vw.tab] || vw.tab === 'office') ui.tab = vw.tab;
        if (vw.scene && H.itemById(vw.scene)) ui.scene = vw.scene;
        else if (vw.sheet === 'inbox' && s.phase === 'week') ui.sheet = { type: 'inbox' };
      }
      H.snd('paper', { gain: 0.6 });
      UI.render({ top: true, focus: ui.scene ? '#sceneTitle' : ui.sheet ? '#sheet' : '[data-k="cta"], h1' });
    } catch (e) { store.del(KEY.save); H.toast('That save could not be loaded.'); UI.render(); }
  };

  /* ---------- Setup ---------- */
  function modText(m) {
    var t = [];
    if (m[0] < 0) t.push('cheaper to run'); if (m[0] > 0) t.push('pricier to run');
    if (m[1] > 0) t.push('sells faster'); if (m[1] < 0) t.push('slower to sell');
    if (m[2] > 0) t.push('bigger upside'); if (m[2] < 0) t.push('smaller upside');
    return t.length ? t.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + '.' : 'Balanced.';
  }
  function stepHead(n, title, sub) {
    return '<header class="su-head"><button class="round" data-a="setupBack" data-k="su-back" aria-label="Back">' + icon('back') + '</button>' +
      '<div class="su-prog" role="img" aria-label="Step ' + (n + 1) + ' of 4">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }).join('') + '</div></header>' +
      '<div class="su-title"><p class="kick">Step ' + (n + 1) + ' of 4</p><h1 tabindex="-1">' + title + '</h1>' + (sub ? '<p class="su-sub">' + sub + '</p>' : '') + '</div>';
  }
  // Short enough for the narrowest phone at 130% text: "Choose Marcus".
  function pickLabel(f, full) { return 'Choose ' + (full ? f.defaultName + ', ' + f.name.toLowerCase() : H.first(f.defaultName)); }
  function founderStep() {
    var s = ui.setup, idx = Math.max(0, C.founders.map(function (f) { return f.id; }).indexOf(s.founder));
    var slides = C.founders.map(function (f, i) {
      return '<div class="slide' + (i === idx ? ' active' : '') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + C.founders.length + ': ' + esc(f.name) + '" data-i="' + i + '" data-calm-key="' + esc(f.art) + '" style="--ct:' + H.calmTop(f.art).toFixed(3) + '">' +
        '<div class="slide-art">' + H.paint(f.art, f.name + ', ' + f.line) + '</div>' +
        '<div class="slide-words"><div class="sw-in" data-scroll="fw-' + i + '"><p class="kick">Who are you?</p><h2 class="slide-n">' + esc(f.name) + '</h2><p class="slide-l">' + esc(f.line) + '</p>' +
        '<dl class="attrs">' + C.attrs.map(function (k) { return '<div><dt>' + k + '</dt><dd class="num">' + f.a[k] + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="slide-t"><b>' + esc(f.trait) + '.</b> ' + esc(f.traitText) + '</p></div></div></div>';
    }).join('');
    return '<section class="screen s-setup s-founder" aria-labelledby="suH">' +
      '<header class="su-head on-paint"><button class="round" data-a="home" data-k="su-home" aria-label="Back to the title">' + icon('back') + '</button>' +
      '<div class="su-prog" role="img" aria-label="Step 1 of 4"><i class="on"></i><i></i><i></i><i></i></div></header><h1 id="suH" class="sr">Who are you?</h1>' +
      '<div class="carousel" id="carousel" tabindex="0" aria-label="Founders. Swipe or use the arrow keys." aria-roledescription="carousel">' + slides + '</div>' +
      '<div class="su-foot"><div class="dots" aria-hidden="true">' + C.founders.map(function (f, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<span class="sr" id="pagerN" aria-live="polite">' + (idx + 1) + ' of ' + C.founders.length + '</span>' +
      '<div class="pager"><button class="round" data-a="slide" data-v="-1" data-k="prev" aria-label="Previous founder">' + icon('back') + '</button>' +
      '<button class="btn primary" data-a="setupNext" data-k="su-next" id="pickF" aria-label="' + esc(pickLabel(C.founders[idx], true)) + '"><span>' + esc(pickLabel(C.founders[idx])) + '</span>' + icon('arrow') + '</button>' +
      '<button class="round" data-a="slide" data-v="1" data-k="next" aria-label="Next founder">' + icon('next') + '</button></div>' +
      '<button class="link" data-a="surprise" data-k="su-surprise">' + icon('dice') + 'Surprise me: start now</button></div></section>';
  }
  function spaceStep() {
    var s = ui.setup;
    var rows = C.spaces.map(function (sp) {
      var on = s.space === sp.id;
      return '<button class="radio big' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-a="pickSpace" data-v="' + sp.id + '" data-k="sp-' + sp.id + '"><span class="rd" aria-hidden="true"></span><span class="radio-txt"><b>' + esc(sp.name) + '</b>' +
        '<span class="pips-grid mini">' + UI.pipsRow('Cost', sp.pips[0]) + UI.pipsRow('Competition', sp.pips[1]) + UI.pipsRow('Speed', sp.pips[2]) + UI.pipsRow('Upside', sp.pips[3]) + '</span>' +
        (sp.warn ? '<span class="radio-warn">' + esc(sp.warn) + '</span>' : '') + '<span class="radio-inc">Incumbents: ' + esc(sp.incumbents) + '</span></span></button>';
    }).join('');
    var srcs = C.spaces.filter(function (sp) { return sp.src; }).map(function (sp) { return '<a href="' + esc(sp.src.u) + '" target="_blank" rel="noopener noreferrer">' + esc(sp.name) + ', ' + esc(sp.src.n) + icon('external') + '</a>'; }).join('');
    return '<section class="screen s-setup s-form">' + stepHead(1, 'Pick a market', 'Each market is scored from 1 to 5 on four things. The incumbents are real companies, named only as the market you walk into.') +
      '<div class="su-body" data-scroll="su-1"><div class="radios" role="radiogroup" aria-label="Markets">' + rows + '</div>' + (srcs ? '<p class="fine su-src">Sources for the figures: ' + srcs + '</p>' : '') + '</div>' +
      '<div class="su-foot"><button class="btn primary" data-a="setupNext" data-k="su-next">Next' + icon('arrow') + '</button></div></section>';
  }
  function productStep() {
    var s = ui.setup, sp = C.spaces.filter(function (x) { return x.id === s.space; })[0];
    return '<section class="screen s-setup s-form">' + stepHead(2, 'What you build', esc(sp.name) + '.') +
      '<div class="su-body" data-scroll="su-2"><h2 class="h-s">Product</h2>' + UI.radioRows(sp.products.map(function (p, i) { return { id: i, name: p.name, blurb: p.blurb || modText(p.mod) }; }), s.product, 'pickProduct') +
      '<h2 class="h-s">How you sell</h2>' + UI.radioRows(C.motions.map(function (m) { return { id: m.id, name: m.name, blurb: m.blurb }; }), s.motion, 'pickMotion') + '</div>' +
      '<div class="su-foot"><button class="btn primary" data-a="setupNext" data-k="su-next">Next' + icon('arrow') + '</button></div></section>';
  }
  function nameStep() {
    var s = ui.setup, f = C.founders.filter(function (x) { return x.id === s.founder; })[0];
    return '<section class="screen s-setup s-form">' + stepHead(3, 'Name it', '') +
      '<div class="su-body" data-scroll="su-3"><p class="preview" aria-hidden="true"><span class="pv-c" data-preview="companyName" data-ph="Name Pending">' + esc(s.companyName.trim() || 'Name Pending') + '</span><span class="pv-f">Founded by <span data-preview="founderName" data-ph="' + esc(f.defaultName) + '">' + esc(s.founderName.trim() || f.defaultName) + '</span></span></p>' +
      '<div class="field"><label for="cname">Company name</label><input id="cname" maxlength="28" autocomplete="off" spellcheck="false" data-in="companyName" data-default="Name Pending" value="' + esc(s.companyName || 'Name Pending') + '" placeholder="Name Pending"></div>' +
      '<div class="field"><label for="fname">Your name</label><input id="fname" maxlength="28" autocomplete="off" spellcheck="false" data-in="founderName" data-default="' + esc(f.defaultName) + '" value="' + esc(s.founderName || f.defaultName) + '" placeholder="' + esc(f.defaultName) + '"></div>' +
      '<h2 class="h-s">Starting money</h2>' + UI.radioRows(['rich', 'acc', 'ramen'].map(function (d) { var D = CFG.difficulties[d]; return { id: d, name: D.name, blurb: D.blurb, aside: money(D.cash, true) }; }), s.diff, 'pickDiff') +
      (UI.meta.unlocked.bear ? '<button class="switch" role="switch" aria-checked="' + !!s.bear + '" data-a="toggleBear" data-k="bear"><span class="sw-txt"><span class="sw-n">Bear market</span><span class="sw-b">Investors are 15% stingier.</span></span><span class="sw" aria-hidden="true"><i></i></span></button>' : '') +
      '</div><div class="su-foot"><button class="btn primary" data-a="start" data-k="su-start">Start week one' + icon('arrow') + '</button></div></section>';
  }
  // The suggested names are real text in the fields; the first tap selects them so typing replaces them.
  doc.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t && t.tagName === 'INPUT' && t.hasAttribute('data-default') && t.value === t.getAttribute('data-default')) { try { t.select(); } catch (er) { /* keep */ } }
  });
  UI.views.setup = function () {
    var n = ui.setup.step;
    if (n === 0) { H.after(bindCarousel); H.after(fitSlides); return founderStep(); }
    return n === 1 ? spaceStep() : n === 2 ? productStep() : nameStep();
  };
  function bindCarousel() {
    var c = doc.getElementById('carousel');
    if (!c) return;
    var idx = Math.max(0, C.founders.map(function (f) { return f.id; }).indexOf(ui.setup.founder));
    c.scrollLeft = idx * c.clientWidth;
    var t = null;
    function sync() {
      var i = H.clamp(Math.round(c.scrollLeft / Math.max(1, c.clientWidth)), 0, C.founders.length - 1);
      var f = C.founders[i];
      if (ui.setup.founder !== f.id) { ui.setup.founder = f.id; H.snd('paper', { gain: 0.35 }); }
      var n = doc.getElementById('pagerN'); if (n) n.textContent = (i + 1) + ' of ' + C.founders.length + ': ' + f.name;
      var b = doc.getElementById('pickF'); if (b) { b.firstChild.textContent = pickLabel(f); b.setAttribute('aria-label', pickLabel(f, true)); }
      Array.prototype.forEach.call(doc.querySelectorAll('.dots i'), function (d, j) { d.classList.toggle('on', j === i); });
      Array.prototype.forEach.call(c.querySelectorAll('.slide'), function (d, j) { d.classList.toggle('active', j === i); });
    }
    c.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sync, 90); }, { passive: true });
    c.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); UI.act.slide(e.key === 'ArrowRight' ? 1 : -1); }
    });
  }
  UI.act.slide = function (v) {
    var c = doc.getElementById('carousel');
    if (!c) return;
    var i = H.clamp(Math.round(c.scrollLeft / Math.max(1, c.clientWidth)) + Number(v), 0, C.founders.length - 1);
    c.scrollTo({ left: i * c.clientWidth, behavior: H.reduced() ? 'auto' : 'smooth' });
  };
  UI.act.pickSpace = function (v) { ui.setup.space = v; ui.setup.product = 0; UI.render({ focus: '[data-k="sp-' + v + '"]' }); };
  UI.act.pickProduct = function (v) { ui.setup.product = Number(v); UI.render({ focus: '[data-k="pickProduct-' + v + '"]' }); };
  UI.act.pickMotion = function (v) { ui.setup.motion = v; UI.render({ focus: '[data-k="pickMotion-' + v + '"]' }); };
  UI.act.pickDiff = function (v) { ui.setup.diff = v; UI.render({ focus: '[data-k="pickDiff-' + v + '"]' }); };
  UI.act.toggleBear = function () { ui.setup.bear = !ui.setup.bear; UI.render({ focus: '[data-k="bear"]' }); };
  UI.act.setupNext = function () { ui.setup.step = Math.min(3, ui.setup.step + 1); UI.render({ top: true, focus: 'h1' }); };
  UI.act.setupBack = function () { if (ui.setup.step === 0) { UI.act.home(); return; } ui.setup.step = Math.max(0, ui.setup.step - 1); UI.render({ top: true, focus: ui.setup.step ? 'h1' : '#carousel' }); };
  UI.act.start = function () {
    var s = ui.setup;
    startRun({ founder: s.founder, space: s.space, product: s.product, motion: s.motion, diff: s.diff, founderName: s.founderName, companyName: s.companyName, bear: !!s.bear });
  };

  /* ---------- Season title card ---------- */
  UI.views.card = function () {
    var s = st(), si = ui.card.season, se = CFG.seasons[si];
    var end = S.utc(se.start) + (se.weeks * 7 - 1) * 864e5;
    var g = S.seasonGoal(s);
    return '<section class="screen s-card' + (ui.enter === 'card' || si === 0 ? ' enter' : '') + '" aria-labelledby="cardH" data-a="cardGo">' +
      '<div class="card-mark" aria-hidden="true">' + H.wordmark('line', 'wm') + '</div>' + cardModel(s) + '<div class="card-in"><p class="kick">Season ' + NUM[si] + ' of four</p><h1 id="cardH" class="card-h">' + esc(se.name) + '</h1><p class="card-theme">' + esc(se.theme) + '.</p>' +
      '<div class="card-rule" aria-hidden="true"></div><p class="card-meta num">' + esc(S.fmtRange(S.utc(se.start), end)) + ' · ' + se.weeks + ' weeks</p>' +
      '<p class="card-goal"><span>Goal</span> ' + esc(g.t) + '</p></div>' +
      '<div class="card-foot"><button class="btn primary" id="cardBegin" data-a="cardGo" data-k="card-go">' + (si === 0 ? 'Begin' : 'Back to work') + icon('arrow') + '</button></div></section>';
  };
  // The office the season is played in, as a quiet preview above the title.
  function cardModel(s) {
    var x = H.A().info(H.officeKey(s));
    if (!x || !x.w) return '';
    var b = x.box && x.box.w > 0 ? x.box : { x: 0, y: 0, w: 1, h: 1 }, ar = (b.w * x.w) / (b.h * x.h);
    return '<div class="card-stage" aria-hidden="true"><div class="model" style="--ar:' + ar.toFixed(4) + '"><img class="model-img" src="' + esc(x.src) + '" alt="" decoding="async" style="width:' + (100 / b.w).toFixed(3) + '%;left:' + (-b.x / b.w * 100).toFixed(3) + '%;top:' + (-b.y / b.h * 100).toFixed(3) + '%"></div></div>';
  }
  UI.act.cardGo = function () {
    if (!ui.card) return;
    ui.card = null; ui.tab = 'office';
    UI.render({ top: true, focus: '[data-k="cta"]' });
    var q = UI.queue ? UI.queue() : [];
    if (q.length) H.snd('message', { gain: 0.6, delay: 0.3 });
  };

  /* ---------- Page frame for review, break, listing and ending ---------- */
  function page(cls, stage, body, label) {
    return '<section class="screen s-page ' + cls + '" aria-labelledby="pageH">' + (stage ? '<div class="stage">' + stage + '</div>' : '') +
      '<main class="page" data-scroll="page-' + cls + '" id="main" tabindex="-1" aria-label="' + esc(label || '') + '"><div class="page-in">' + body + '</div></main></section>';
  }
  function head(kick, title, sub) { return '<header class="pg-head"><p class="kick">' + kick + '</p><h1 id="pageH" tabindex="-1">' + title + '</h1>' + (sub ? '<p class="pg-sub">' + sub + '</p>' : '') + '</header>'; }
  function figRow(items) { return '<div class="figrow">' + items.map(function (x) { return '<div class="fr"><span class="fr-l">' + x[0] + '</span><span class="fr-v num ' + (x[2] || '') + '">' + x[1] + '</span></div>'; }).join('') + '</div>'; }
  function sec(t, aside, body) { return '<section class="lg-sec"><div class="lg-h"><h2 class="h-s">' + t + '</h2>' + (aside ? '<span class="lg-aside">' + aside + '</span>' : '') + '</div>' + body + '</section>'; }

  /* ---------- Season review ---------- */
  function planBlurb(id) { return { lean: 'Hire slowly, keep cash. Growth a little slower.', plan: 'Hire to the plan your growth suggests.', aggr: 'Hire ahead of demand. Faster if fit is real, painful if it is not.' }[id]; }
  UI.views.review = function () {
    var s = st(), r = s.review;
    if (!r) return '';
    var sig = H.castOf(r.letterWho), next = CFG.seasons[r.season + 1];
    var b = head('End of season ' + NUM[r.season], esc(r.name), esc(S.fmtDate(S.weekDate(s))) + '. ' + (r.alive ? 'Default alive.' : 'Default dead.'));
    b += figRow([['ARR', esc(money(r.arr))], ['Cash', esc(money(s.cash - s.owed)), s.cash - s.owed <= 0 ? 'bad' : ''], ['Fit', r.fit[0] === r.fit[1] ? r.fit[0] : r.fit[0] + '–' + r.fit[1]]]);
    b += '<figure class="letter"><div class="letter-who">' + H.portrait(r.letterWho, 'ph-m') + '<figcaption><span>A letter from</span><b>' + esc(sig.name) + '</b></figcaption></div><blockquote>' + esc(r.letter) + '</blockquote><p class="letter-sig">' + esc(H.first(sig.name)) + '</p></figure>';
    b += '<article class="clip"><p class="clip-k press">The Weekly Burn</p><h2 class="clip-h">' + esc(r.headline) + '</h2><p class="clip-src">' + esc(r.dek) + '</p></article>';
    if (r.goal) b += '<p class="goal-res ' + (r.goal.met ? 'good' : r.goal.p >= 0.8 ? 'near' : 'bad') + '">' + icon(r.goal.met ? 'check' : 'cross') + '<span><b>' + (r.goal.met ? 'Season goal met.' : r.goal.p >= 0.8 ? 'Season goal: so close.' : 'Season goal missed.') + '</b> ' + esc(r.goal.line) + '</span></p>';
    b += sec('League table', 'Estimated value', UI.league(12));
    if (r.offers && r.offers.length) {
      b += sec('Term sheets on the table', '', UI.offerTable(r.offers.slice(0, 3), true) + '<button class="btn quiet small" data-a="revOffer" data-v="-1" data-k="decline">Decline them all</button>');
    } else if (r.offerResult) {
      b += sec('Fundraising', '', '<ul class="chgs">' + r.offerResult.map(UI.chRow).join('') + '</ul>');
    }
    if (s.rounds > 0 && !s.salaryAsked) b += sec('Pay yourselves?', 'You and ' + esc(H.first(H.castOf('cto').name)), UI.radioRows(CFG.salaries, s.salary, 'salary'));
    if (!ui.forecast) ui.forecast = S.forecast(s);
    var fc = ui.forecast;
    if (!ui.planPicked) ui.plan = fc.plan.ranOut == null ? 'plan' : 'lean';
    function landTxt(rw) { return !isFinite(rw) ? 'profitable' : Math.floor(rw) + ' weeks of runway'; }
    var plans = '<div class="radios plans" role="radiogroup" aria-label="Hiring plan">' + Object.keys(S.PLANS).map(function (id) {
      var P = S.PLANS[id], f = fc[id], on = ui.plan === id;
      var avg = f.ranOut != null ? '<span class="bad">Broke by ' + esc(f.ranOutDate) + '</span>' : '<span class="' + (f.short ? 'bad' : '') + '">' + esc(money(f.cash)) + ', ' + landTxt(f.landRw) + '</span>';
      var bad = f.ranOut != null ? '<span class="bad">Broke either way</span>' : f.badRanOut != null ? '<span class="bad">Broke by ' + esc(f.badRanOutDate) + '</span>' : '<span class="' + (f.badShort ? 'bad' : '') + '">' + esc(money(f.badCash)) + ', ' + landTxt(f.badLandRw) + '</span>';
      return '<button class="radio big' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-a="pickPlan" data-v="' + id + '" data-k="plan-' + id + '"><span class="rd" aria-hidden="true"></span><span class="radio-txt"><b>' + esc(P.name) + '</b><span>' + planBlurb(id) + '</span>' +
        '<span class="fc"><span class="fc-r"><i>Staff by the end</i><b class="num">' + f.staff + '</b></span><span class="fc-r"><i>Average luck</i><b class="num">' + avg + '</b></span><span class="fc-r"><i>Bad luck</i><b class="num">' + bad + '</b></span>' +
        (f.raise ? '<span class="fc-r"><i>' + esc(f.raise.name.replace(' SAFE', '')) + '</i><b>closes around ' + esc(f.raise.when) + '</b></span>' : '') + '</span></span></button>';
    }).join('') + '</div>';
    b += sec('Hiring plan for the break', 'Until ' + esc(S.fmtDate(S.utc(next.start))), plans + '<p class="fine">The team hires to plan, not to results. If growth disappoints, you are staffed for a bigger company.</p>' +
      (s.hire && s.hire.target > S.headcount(s) - 1 ? '<p class="fine">Investors expect ' + (s.hire.target - S.headcount(s) + 1) + ' more hires. Lean does half.</p>' : ''));
    b += '<div class="pg-cta"><button class="btn primary" data-a="montage" data-k="skip">Skip ahead to ' + esc(next.name) + icon('arrow') + '</button></div>';
    return page('p-review', UI.model({ noMarks: true }), b, 'Season review');
  };
  UI.act.revOffer = function (v) {
    var s = st(), ch = S.reviewOffer(s, Number(v));
    ui.forecast = null;
    if (ch && ch.some(function (c) { return c.k === 'note' && /closed:/.test(c.text); })) H.snd('round-closed');
    UI.saveGame(); UI.render({ focus: 'h1' });
  };
  UI.act.pickPlan = function (v) { ui.plan = v; ui.planPicked = true; UI.render({ focus: '[data-k="plan-' + v + '"]' }); };
  UI.act.montage = function () {
    var s = st();
    ui.prevOffice = s.office;
    S.montage(s, ui.plan); ui.forecast = null; ui.planPicked = false;
    UI.saveGame();
    H.snd('season-turn', { gain: 0.7 });
    ui.enter = 'montage';
    UI.render({ top: true, focus: 'h1' });
  };

  /* ---------- The break: time skips ahead ---------- */
  UI.views.montage = function () {
    var s = st(), m = s.montage, next = CFG.seasons[m.nextSeason];
    var b = head(esc(m.from) + ' to ' + esc(m.to), '<span class="num">' + m.weeks + '</span> weeks later', m.nextSeason === 1 ? 'In the full game you play every one of these weeks. This one skips ahead.' : '');
    b += '<div class="skip"><span class="fr-l">ARR</span><p class="skip-v num" data-count="' + Math.round(m.arr1) + '" data-from="' + Math.round(m.arr0) + '">' + esc(money(m.arr1)) + '</p>' +
      '<p class="skip-x"><b class="num ' + (m.mult >= 3 ? 'good' : m.mult < 1 ? 'bad' : '') + '">×' + m.mult.toFixed(1) + '</b> since ' + esc(money(m.arr0)) + '</p></div>';
    b += '<ul class="reasons">' + m.reasons.map(function (x) { return '<li class="' + (x.good ? 'good' : 'bad') + '"><span class="rs-m" aria-label="' + (x.good ? 'helped' : 'hurt') + '">' + (x.good ? '+' : '−') + '</span><span>' + esc(x.t) + '</span></li>'; }).join('') + '</ul>';
    var rw = S.runway(s);
    b += sec('The company now', '', '<div class="rows">' +
      '<div class="row"><span>Hiring plan</span><b>' + esc(m.plan) + '</b></div><div class="row"><span>People hired</span><b class="num">' + m.added + '</b></div><div class="row"><span>Headcount</span><b class="num">' + S.headcount(s) + '</b></div>' +
      '<div class="row"><span>Cash on landing</span><b class="num ' + (m.emergency ? 'bad' : '') + '">' + esc(money(s.cash - s.owed)) + '</b></div><div class="row"><span>Runway</span><b class="num">' + H.rwTxt(rw, true) + '</b></div></div>' +
      (m.ranOutDate ? '<p class="warnline">' + icon('warn') + 'The money ran out around ' + esc(m.ranOutDate) + '. Bills went unpaid; growth slowed.</p>' : ''));
    var em = m.emergencyId ? H.itemById(m.emergencyId) : null;
    if (em) {
      b += '<section class="emerg"><p class="sc-kick danger">Emergency on landing</p><p class="say">' + esc(em.body) + '</p>' +
        (em.answered == null ? '<button class="btn primary" data-a="open" data-v="' + em.id + '" data-k="emerg">Decide now' + icon('arrow') + '</button>' :
          '<p class="fine">You chose: ' + esc(em.opts[em.answered].t) + (em.result && em.result.ok === false ? ' (it did not work)' : '') + '. ' + esc(em.result ? em.result.text : '') + '</p>') + '</section>';
    }
    if (m.office > m.office0) b += '<p class="newoffice">' + icon('office') + '<span><b>New office:</b> ' + esc(CFG.officeNames[m.office]) + '. ' + S.headcount(s) + ' people moved in.</span></p>';
    if (m.news.length) b += sec('While you were heads down', '', m.news.map(function (n) { return UI.newsCard(n, n.imagined); }).join(''));
    if (s.ending) b += '<div class="pg-cta"><button class="btn primary" data-a="toEnd" data-k="toEnd">See how it ends' + icon('arrow') + '</button></div>';
    else if (S.emergencyPending(s)) b += '<p class="fine pg-cta">Decide the emergency above to start ' + esc(next.name) + '.</p>';
    else b += '<div class="pg-cta"><button class="btn primary" data-a="land" data-k="land">Start ' + esc(next.name) + icon('arrow') + '</button></div>';
    if (ui.enter === 'montage') H.after(countUp);
    return page('p-skip', UI.model({ noMarks: true }), b, 'Time skip');
  };
  function countUp() {
    var els = doc.querySelectorAll('[data-count]');
    if (H.reduced()) return;
    Array.prototype.forEach.call(els, function (el) {
      var to = parseFloat(el.getAttribute('data-count')), from = parseFloat(el.getAttribute('data-from'));
      if (!isFinite(from) || !isFinite(to) || from === to) return;
      var t0 = null;
      el.textContent = money(from);
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
        if (!el.isConnected) return;
        el.textContent = money(from + (to - from) * e);
        if (k < 1) root.requestAnimationFrame(step);
      }
      setTimeout(function () { root.requestAnimationFrame(step); }, 350);
    });
  }
  UI.act.land = function () {
    var s = st();
    S.ackMontage(s);
    ui.tab = 'office'; ui.scene = null; ui.sheet = null;
    UI.saveGame();
    if (s.phase === 'week') { ui.card = { season: s.season }; ui.enter = 'card'; H.snd('season-turn'); }
    UI.render({ top: true, focus: ui.card ? '#cardBegin' : 'h1' });
  };

  /* ---------- The listing ---------- */
  UI.views.ipo = function () {
    var s = st(), r = s.ending && s.ending.ipo;
    if (!r) { s.phase = 'ended'; return UI.views.end(); }
    if (!ui.ipoStage) ui.ipoStage = 'bell';
    var b = '<header class="pg-head center"><p class="kick">' + esc(S.fmtDate(S.weekDate(s))) + '</p><h1 id="pageH" tabindex="-1">' + esc(s.setup.companyName) + ' goes public</h1></header>';
    if (ui.ipoStage === 'bell') {
      // The moment itself: the empty terrace at golden hour, the words in its sky, the bell on the warm floor.
      var bk = 'ending-ipo-any', bx = H.A().info(bk);
      if (bx) return '<section class="screen s-ipo s-bell" aria-labelledby="pageH"><div class="bell-art">' + H.paint(bk, '') + '</div>' +
        '<div class="bell-words">' + b + '<p class="pg-sub center">Priced at <b class="num">' + esc(money(r.offerVal)) + '</b>. The opening bell is yours.</p></div>' +
        '<button class="bell" data-a="bell" data-k="bell" aria-label="Ring the opening bell">' + icon('bell') + '<span>Ring the bell</span></button></section>';
      b += '<p class="pg-sub center">Priced at <b class="num">' + esc(money(r.offerVal)) + '</b>. The opening bell is yours.</p>' +
        '<button class="bell" data-a="bell" data-k="bell" aria-label="Ring the opening bell">' + icon('bell') + '<span>Ring the bell</span></button>';
    } else {
      b += '<svg class="chart" id="ipoChart" viewBox="0 0 320 200" role="img" aria-label="Share price on day one, then the six months to lock-up expiry"></svg>' +
        '<p class="chart-cap num" id="ipoCap" aria-live="polite">' + (ui.ipoStage === 'day' ? 'Day one.' : 'Six months later.') + '</p>' +
        figRow([['At offer', esc(money(r.offerVal))], ['Day one', ui.ipoStage === 'day' ? '…' : esc(money(r.closeVal)), ui.ipoStage === 'day' ? '' : r.day1 >= 0 ? 'good' : 'bad'], ['Six months', ui.ipoStage === 'done' ? esc(money(r.sixVal)) : '…', ui.ipoStage === 'done' ? (r.sixVal >= r.offerVal ? 'good' : 'bad') : '']]) +
        (ui.ipoStage === 'done' ? '<p class="pg-sub center">Lock-up over: you can finally sell. Your ' + pct(r.you, 1) + ' is worth <b class="num">' + esc(money(r.you * r.sixVal)) + '</b>.</p><div class="pg-cta"><button class="btn primary" data-a="toScore" data-k="toScore">See your score' + icon('arrow') + '</button></div>' :
          '<div class="pg-cta"><button class="btn quiet small" data-a="skipIpo" data-k="skipIpo">' + icon('skip') + 'Skip the chart</button></div>');
      H.after(animateIpo);
    }
    return '<section class="screen s-ipo" aria-labelledby="pageH"><div class="ipo-in" data-scroll="ipo">' + b + '</div></section>';
  };
  function animateIpo() {
    var s = st(), r = s && s.ending && s.ending.ipo;
    if (!r || !doc.getElementById('ipoChart')) return;
    var W = 320, Ht = 200, MID = 160, TOP = 30, BOT = 186, pre = r.pre || 1;
    function scaleOf(vals) {
      var mx = Math.max.apply(null, vals.concat([1])), mn = Math.min.apply(null, vals.concat([1])), pad = (mx - mn) * 0.12 || 0.1;
      return { mx: mx + pad, mn: Math.max(0, mn - pad) };
    }
    var dayScale = scaleOf(r.intraday), allScale = scaleOf(r.intraday.concat(r.six));
    function yv(v, sc) { return BOT - (v - sc.mn) / (sc.mx - sc.mn) * (BOT - TOP); }
    function line(arr, x0, x1, sc, n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push((x0 + i / (arr.length - 1) * (x1 - x0)).toFixed(1) + ',' + yv(arr[i], sc).toFixed(1));
      return '<polyline points="' + out.join(' ') + '" class="ln" mask="url(#ipoM)"/><polyline points="' + out.join(' ') + '" class="ln under" mask="url(#ipoU)"/>';
    }
    function txt(x, y, t, anchor, cls) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || '') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + t + '</text>'; }
    function draw(k1, k2, sc) {
      var svg = doc.getElementById('ipoChart');
      if (!svg) return;
      var n1 = Math.max(1, Math.ceil(k1 * r.intraday.length)), n2 = Math.ceil(k2 * r.six.length);
      var oy = yv(1, sc);
      var last = n2 > 0 ? r.six[n2 - 1] : r.intraday[n1 - 1];
      var lx = n2 > 0 ? MID + (n2 - 1) / (r.six.length - 1) * (W - MID) : (n1 - 1) / (r.intraday.length - 1) * MID;
      var ly = yv(last, sc), chg = Math.round((last - 1) * 100), up = last >= 1;
      var prev = n2 > 1 ? r.six[n2 - 2] : n2 === 1 ? r.intraday[r.intraday.length - 1] : r.intraday[Math.max(0, n1 - 2)];
      var lab = (chg > 0 ? '+' : chg < 0 ? '−' : '') + Math.abs(chg) + '% vs offer';
      // Keep the label clear of the line: look at the drawn points under its width, then go above or below them.
      var lw = lab.length * 7.6, lEnd = lx > W - 70, lx0 = lEnd ? lx - lw : lx - lw / 2, lx1 = lEnd ? lx : lx + lw / 2, hi = ly, lo = ly;
      function scan(arr, x0, x1, n) { for (var i = 0; i < n; i++) { var x = x0 + i / (arr.length - 1) * (x1 - x0); if (x >= lx0 - 4 && x <= lx1 + 4) { var y = yv(arr[i], sc); hi = Math.min(hi, y); lo = Math.max(lo, y); } } }
      scan(r.intraday, 0, MID, n1); if (n2 > 0) scan(r.six, MID, W, n2);
      var above = hi - 9, below = lo + 19;
      var labY = above - 12 >= 16 && (prev <= last || below > Ht - 2) ? above : below <= Ht - 2 ? below : Math.max(above, 28);
      svg.innerHTML = '<defs><mask id="ipoM"><rect x="0" y="0" width="' + W + '" height="' + oy.toFixed(1) + '" fill="#fff"/></mask><mask id="ipoU"><rect x="0" y="' + oy.toFixed(1) + '" width="' + W + '" height="' + Ht + '" fill="#fff"/></mask></defs>' +
        '<line x1="' + MID + '" x2="' + MID + '" y1="4" y2="' + (Ht - 4) + '" class="div"/>' + txt(0, 14, 'Day one', '', 'lab') + txt(MID + 8, 14, 'Six months', '', 'lab') +
        '<line x1="0" x2="' + W + '" y1="' + oy.toFixed(1) + '" y2="' + oy.toFixed(1) + '" class="offer"/>' +
        txt(MID - 6, (r.day1 >= 0 ? (oy > Ht - 20 ? oy - 6 : oy + 14) : (oy < TOP ? oy + 14 : oy - 6)).toFixed(1), 'offer price', 'end', 'lab dim') +
        line(r.intraday, 0, MID, sc, n1) + (n2 > 1 ? line(r.six, MID, W, sc, n2) : '') +
        '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4.5" class="pt' + (up ? '' : ' under') + '"/>' +
        (n1 > pre || n2 > 0 ? txt(Math.min(Math.max(lx, 60), W - 4).toFixed(1), labY.toFixed(1), lab, lx > W - 70 ? 'end' : 'middle', 'val' + (up ? '' : ' under')) : '');
    }
    var dur = H.reduced() ? 0 : 12000, t0 = null;
    if (ui.ipoStage === 'done' || !dur) {
      draw(1, 1, allScale);
      if (ui.ipoStage !== 'done' && !ui.ipoAnimating) {
        ui.ipoAnimating = true;
        setTimeout(function () { ui.ipoAnimating = false; if (st() && st().phase === 'ipo') { ui.ipoStage = 'done'; UI.render(); } }, 50);
      }
      return;
    }
    if (ui.ipoAnimating) return;
    ui.ipoAnimating = true;
    var token = ui.ipoToken = (ui.ipoToken || 0) + 1;
    function live() { return token === ui.ipoToken && st() && st().phase === 'ipo'; }
    if (ui.ipoStage === 'six') {
      var t1 = null;
      var stepSix = function (ts) {
        if (!live() || ui.ipoStage !== 'six') { if (token === ui.ipoToken) ui.ipoAnimating = false; return; }
        if (!t1) t1 = ts;
        var k = Math.min(1, (ts - t1) / 3500);
        draw(1, k, allScale);
        if (k < 1) root.requestAnimationFrame(stepSix); else { ui.ipoAnimating = false; ui.ipoStage = 'done'; UI.render({ focus: '[data-k="toScore"]' }); }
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
      else { ui.ipoAnimating = false; ui.ipoStage = 'six'; UI.render(); }
    };
    root.requestAnimationFrame(step);
  }
  UI.animateIpo = animateIpo;
  UI.act.bell = function (v, el) {
    if (ui.ipoStage !== 'bell' || ui.bellRung) return;
    ui.bellRung = true; el.classList.add('rung'); H.snd('bell');
    setTimeout(function () { ui.bellRung = false; if (st() && st().phase === 'ipo' && ui.ipoStage === 'bell') { ui.ipoStage = 'day'; UI.render({ focus: '[data-k="skipIpo"]' }); } }, H.reduced() ? 0 : 900);
  };
  UI.act.skipIpo = function () { ui.ipoToken = (ui.ipoToken || 0) + 1; ui.ipoAnimating = false; ui.ipoStage = 'done'; UI.render({ focus: '[data-k="toScore"]' }); };
  UI.act.toScore = function () { st().phase = 'ended'; ui.enter = 'end'; UI.render({ top: true, focus: 'h1' }); };

  /* ---------- Endings ---------- */
  var END_ALT = { ipo: 'The founder ringing the bell at a stock exchange.', acquired: 'The founder signing papers across a desk.', private: 'The founder on the office roof at dusk, the company still running below.', bankrupt: 'The founder carrying a box out of an empty office.', firesale: 'The founder carrying a box out of an empty office.', quit: 'The founder walking away down a quiet street.', stepped: 'The founder walking away down a quiet street.', removed: 'The founder walking away down a quiet street.' };
  var GRID = { g: 'Growing', y: 'Tight', r: 'Shrinking', v: 'Raised money', o: 'Recovering' };
  function weekGrid(g) {
    var out = '', idx = 0;
    CFG.seasons.forEach(function (se) {
      var row = '';
      for (var i = 0; i < se.weeks; i++) { var c = g[idx++]; row += '<i class="' + (c ? 'g-' + c : 'g-m') + '" title="' + (c ? GRID[c] : 'Not played') + '"></i>'; }
      var said = [];
      for (var j = idx - se.weeks; j < idx; j++) if (g[j]) said.push(GRID[g[j]].toLowerCase());
      out += '<div class="wg-row"><span class="wg-l">' + esc(se.name) + '</span><span class="wg-c" role="img" aria-label="' + esc(se.name + ': ' + (said.length ? said.join(', ') : 'not played')) + '">' + row + '</span></div>';
    });
    return '<div class="wg">' + out + '</div><div class="wg-key">' + Object.keys(GRID).map(function (k) { return '<span><i class="g-' + k + '" aria-hidden="true"></i>' + GRID[k] + '</span>'; }).join('') + '</div>';
  }
  function waterfall(wf, price) {
    var parts = [];
    if (wf.notes) parts.push(['Bridge notes, repaid first', wf.notes, 'n']);
    wf.investors.forEach(function (i) { parts.push([i.name + (i.mode === 'preference' ? ', took ' + i.pref + '× preference' : ''), i.take, 'i']); });
    parts.push(['Staff option pool', wf.staff, 's']);
    if (wf.acc) parts.push(['Accelerator', wf.acc, 'a']);
    parts.push([H.castOf('cto').name, wf.cto, 'c']);
    parts.push(['You', wf.you, 'y']);
    var total = parts.reduce(function (a, p) { return a + Math.max(0, p[1]); }, 0) || 1, acc = 0;
    return '<ol class="wf" aria-label="Who got what from ' + esc(money(price || total)) + '">' + parts.map(function (p) {
      var l = acc / total * 100, w = Math.max(0, p[1]) / total * 100; acc += Math.max(0, p[1]);
      return '<li class="wf-' + p[2] + '"><span class="wf-k">' + esc(p[0]) + '</span><b class="num">' + esc(money(p[1])) + '</b><span class="wf-bar" aria-hidden="true"><i style="left:' + l.toFixed(2) + '%;width:' + Math.max(0.6, w).toFixed(2) + '%"></i></span></li>';
    }).join('') + '</ol>';
  }
  function shareText() {
    var s = st(), e = s.ending, emo = { g: '🟩', y: '🟨', r: '🟥', v: '🟪', o: '⬜' };
    var idx = 0, rows = [];
    CFG.seasons.forEach(function (se) { var row = ''; for (var i = 0; i < se.weeks; i++) { var c = e.grid[idx++]; if (c) row += emo[c]; } if (row) rows.push(row); });
    return FM.GAME_NAME + ': ' + e.title + '\n' + s.setup.companyName + ' · ' + H.endingWord(e.type) + ' · ' + money(e.value) + '\nTook home ' + money(e.take) + ', kept ' + pct(e.share, 1) + '\n' + rows.join('\n') + '\n' + (s.daily ? 'Daily run ' + s.dailyDate : 'Seed ' + s.seed);
  }
  function recordEnd() {
    var s = st(), e = s.ending, meta = UI.meta;
    if (e.recorded) return;
    e.recorded = true;
    var firstRun = !meta.runs;
    meta.runs = (meta.runs || 0) + 1;
    var before = Object.keys(meta.lessons).length;
    Object.keys(s.lessons).forEach(function (k) { meta.lessons[k] = 1; });
    var gained = Object.keys(meta.lessons).length - before;
    var notes = [];
    if (firstRun) { meta.unlocked.daily = 1; meta.unlocked.bear = 1; notes.push('Unlocked: the daily run and the bear market.'); }
    if (gained > 0) notes.push(gained + ' new Handbook lesson' + (gained > 1 ? 's' : '') + ' kept for good (' + Object.keys(meta.lessons).length + '/' + C.handbook.length + ').');
    else {
      var gift = C.handbook.filter(function (l) { return !meta.lessons[l.id]; })[0];
      if (gift) { meta.lessons[gift.id] = 1; notes.push(H.first(H.castOf('cto').name) + ' left a note on your desk: “' + gift.t + '”. It is in your Handbook now (' + Object.keys(meta.lessons).length + '/' + C.handbook.length + ').'); }
      else notes.push('Your Handbook is complete: ' + C.handbook.length + ' of ' + C.handbook.length + '.');
    }
    ui.unlockNote = notes.join(' ');
    UI.saveMeta();
    var hof = store.get(KEY.hof) || [];
    hof.push({ company: s.setup.companyName, title: e.title, type: e.type, score: (e.value || 0) + (e.take || 0), value: e.value, take: e.take, seed: s.seed, daily: !!s.daily, date: H.todayStr() });
    hof.sort(function (a, b) { return b.score - a.score; });
    store.set(KEY.hof, hof.slice(0, 20));
    store.del(KEY.save); store.del(KEY.view);
    var k = e.type === 'ipo' ? 'bell' : e.type === 'acquired' ? 'money-in' : e.type === 'private' ? 'season-turn' : 'box';
    H.after(function () { H.snd(k, { delay: 0.2 }); });
  }
  UI.views.end = function () {
    var s = st(), e = s.ending;
    recordEnd();
    var win = e.type === 'ipo' || e.type === 'acquired';
    var key = H.endArt(e.type, s.setup.founder), x = key && H.A().info(key);
    if (!x) key = H.founder().art;
    var valLbl = e.type === 'ipo' ? 'Value at day-one close' : e.type === 'acquired' || e.type === 'firesale' ? 'Sale price' : e.type === 'bankrupt' ? 'Company value' : 'Estimated company value';
    var b = '<header class="end-head"><p class="kick ' + (win ? 'win' : e.type === 'private' ? '' : 'loss') + '">' + esc(H.endingWord(e.type)) + ' · <span class="num">' + esc(e.date) + '</span></p><h1 id="pageH" tabindex="-1">' + esc(e.title) + '</h1><p class="end-epi">' + esc(e.epitaph) + '</p></header>';
    b += '<section class="score" aria-label="Score card"><p class="sc-co">' + esc(s.setup.companyName) + '</p><p class="fr-l">' + valLbl + '</p><p class="score-v num">' + esc(money(e.value)) + '</p>' +
      figRow([['You took home', esc(money(e.take)), e.take > 0 ? 'good' : ''], ['Share kept', pct(e.share, 1)], ['Weeks', String(e.week)]]) +
      (e.paper ? '<p class="fine">Plus ' + esc(money(e.paper)) + ' on paper, if anyone ever buys it.</p>' : '') +
      (e.personal >= 1000 && e.take > e.personal ? '<p class="fine">' + (e.ipo ? 'Your ' + pct(e.ipo.you, 1) + ' at the six-month price, ' + esc(money(e.take - e.personal)) + ', plus ' : 'Includes ') + esc(money(e.personal)) + ' taken home earlier.</p>' : '') +
      (e.stay ? '<p class="fine">Includes a stay bonus of ' + esc(money(e.stay)) + ' for two more years at ' + esc(e.buyer) + '.</p>' : '') + '</section>';
    if (e.cause) b += '<section class="cause"><p class="kick">' + (e.chosen ? 'Your call' : 'What really went wrong') + '</p><p class="cause-t">' + esc(e.cause) + '</p></section>';
    if (e.wf) b += sec('Who got what', 'The waterfall', waterfall(e.wf, e.value));
    b += sec('What it cost', '', '<div class="rows"><div class="row"><span>Lowest health</span><b class="num">' + Math.round(100 - e.costs.health) + '/100</b></div><div class="row"><span>Friendships</span><b class="num">' + Math.round(s.friends) + '/100</b></div>' +
      '<div class="row"><span>Morale at the end</span><b class="num">' + e.costs.morale + '/100</b></div><div class="row"><span>' + esc(H.first(H.castOf('cto').name)) + '</span><b class="num">' + (s.cto === 'gone' ? 'Left' : 'Bond ' + e.costs.bond) + '</b></div></div>' +
      (e.memory.length ? '<ul class="memory">' + e.memory.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : ''));
    b += sec('Your run, week by week', '', weekGrid(e.grid));
    if (ui.unlockNote) b += '<p class="lesson-new">' + icon('book') + '<span>' + esc(ui.unlockNote) + '</span></p>';
    b += '<div class="pg-cta stack"><button class="btn primary" data-a="copy" data-k="copy">' + icon('copy') + 'Copy result</button>' +
      (ui.copyText ? '<label class="fine" for="copybox">Copying is blocked here. Select the text and copy it.</label><textarea class="copybox" id="copybox" readonly>' + esc(ui.copyText) + '</textarea>' : '') +
      '<button class="btn secondary" data-a="again" data-k="again">New run</button><button class="btn quiet" data-a="home" data-k="toTitle">Title screen</button></div>';
    var hof = store.get(KEY.hof) || [];
    if (hof.length) b += sec('Hall of fame', 'On this device', UI.hofList(hof.slice(0, 5)));
    var art = '<div class="end-art">' + H.paint(key, END_ALT[e.type] || '') + '</div>';
    H.after(fitEnd);
    return '<section class="screen s-page s-end t-' + e.type + (ui.enter === 'end' ? ' enter' : '') + '" aria-labelledby="pageH" data-calm-key="' + esc(key) + '" style="--ct:' + H.calmTop(key).toFixed(3) + '">' + art +
      '<main class="page" data-scroll="page-end" id="main" tabindex="-1"><div class="band" aria-hidden="true"></div><div class="page-in">' + b + '</div></main></section>';
  };
  // Each full-screen painting ends at its own edge and fades into its ground; on a wide screen it has a column of its own.
  function wide() { return root.innerWidth >= 1024; }
  function clearEdge(img) { if (img) { img.style.webkitMaskImage = ''; img.style.maskImage = ''; } }
  function fitEnd() {
    var sec = doc.querySelector('.s-end'), img = sec && sec.querySelector('.end-art .paint');
    if (!sec || !img) return;
    if (wide()) { clearEdge(img); sec.style.removeProperty('--ct'); return; }
    H.fitCut(sec, img, sec.getAttribute('data-calm-key'));
  }
  function fitSlides() {
    Array.prototype.forEach.call(doc.querySelectorAll('.s-founder .slide'), function (sl) {
      var img = sl.querySelector('.slide-art .paint'), key = sl.getAttribute('data-calm-key');
      if (H.split()) { clearEdge(img); sl.style.removeProperty('--wmax'); return; }
      H.fitCut(sl, img, key);
      // The words may rise as far as just under the chin, so in a short window they need not scroll.
      var x = H.A().info(key), Hh = sl.clientHeight, sin = sl.querySelector('.sw-in');
      if (!img || !x || !x.face || !x.w || !Hh) return;
      var ih = img.clientHeight || Hh, sc = Math.max((img.clientWidth || sl.clientWidth) / x.w, ih / x.h), Hd = x.h * sc;
      var py = parseFloat(root.getComputedStyle(img).objectPosition.split(' ')[1]);
      py = isFinite(py) ? py / 100 : 0.5;
      var chin = img.getBoundingClientRect().top - sl.getBoundingClientRect().top + (ih - Hd) * py + (x.face.y + x.face.h) * Hd;
      sl.style.setProperty('--wmax', Math.round(Math.max(0.64 * Hh, Hh - chin - 12)) + 'px');
      // If they still run on, they fade out at the foot of their space rather than stop at a hard line.
      if (sin) sin.classList.toggle('runs-on', sin.scrollHeight > sin.clientHeight + 1);
    });
  }
  root.addEventListener('resize', function () { if (doc.querySelector('.s-end')) fitEnd(); if (doc.querySelector('.s-founder')) fitSlides(); });
  UI.act.copy = function () {
    var text = shareText();
    var done = function () { H.toast('Result copied'); };
    var fail = function () { ui.copyText = text; UI.render(); var t = doc.getElementById('copybox'); if (t) { t.focus(); t.select(); } };
    try {
      if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text) ? done() : fail(); });
      else if (legacyCopy(text)) done(); else fail();
    } catch (e) { fail(); }
  };
  function legacyCopy(text) {
    try {
      var t = doc.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      doc.body.appendChild(t); t.select(); var ok = doc.execCommand && doc.execCommand('copy'); t.remove(); return !!ok;
    } catch (e) { return false; }
  }
  UI.act.again = function () { UI.setSt(null); ui.copyText = null; ui.unlockNote = null; ui.screen = 'setup'; ui.setup.step = 0; UI.render({ top: true, focus: 'h1' }); };
})(typeof window !== 'undefined' ? window : globalThis);
