/* Founder Mode: conversations. A painting, a person, their words, your choice and what came of it. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config, UI = FM.ui, H = UI.h;
  var doc = root.document, ui = UI.ui;
  var esc = H.esc, money = H.money, icon = H.icon;
  function st() { return UI.st(); }

  var KICK = { finale: 'Season finale', lifeline: 'Cash warning', offer: 'Term sheets', candidate: 'Candidate', note: 'Note', event: '' };

  // Hana's face follows how things stand between you: the answer's outcome first, then the bond.
  function moodOf(it) {
    var r = it.result;
    if (it.who !== 'cto') return null;
    if (!r) { var b = st().bond; return b >= 75 ? 'pleased' : b < 40 ? 'hurt' : null; }
    if (r.ok != null) return r.ok ? 'pleased' : 'hurt';
    var sc = 0;
    (r.ch || []).forEach(function (c) { if (c.d && c.k !== 'cash') sc += (H.INVERSE[c.k] ? -1 : 1) * Math.sign(c.d); if (c.k === 'bond' || (c.k === 'rel' && c.who === 'cto')) sc += 3 * Math.sign(c.d); });
    return sc > 0 ? 'pleased' : sc < 0 ? 'hurt' : null;
  }
  function sceneKey(it) { return H.sceneArt(it.art, it.who, moodOf(it)); }
  UI.sceneKey = sceneKey;

  /* ---------- Pieces ---------- */
  function oddsCell(p) {
    var n = Math.round(p * 100);
    return '<span class="odds' + (p < 0.35 ? ' low' : '') + '"><b class="num">' + n + '<small>%</small></b><span>' + (p < 0.35 ? 'long shot' : 'odds') + '</span></span>';
  }
  function choices(it) {
    return '<ol class="choices" aria-label="Your choices">' + it.opts.map(function (o, i) {
      return '<li><button class="choice" data-a="choose" data-v="' + it.id + '|' + i + '" data-k="ch-' + i + '"><span class="ch-txt"><span class="ch-t">' + esc(o.t) + '</span>' +
        (o.hint ? '<span class="ch-h">' + icon('flag') + esc(o.hint) + '</span>' : '') + '</span>' +
        (o.p != null ? oddsCell(o.p) : '<span class="ch-go" aria-hidden="true">' + icon('next') + '</span>') + '</button></li>';
    }).join('') + '</ol>';
  }
  function chRow(c) {
    if (c.k === 'note') return '<li class="chg note"><span class="chg-k">' + esc(c.text) + '</span></li>';
    if (c.k === 'rel') {
      var nm = H.first(H.castOf(c.who).name);
      return '<li class="chg ' + (c.d > 0 ? 'good' : 'bad') + '"><span class="chg-k">' + esc(nm) + (c.d > 0 ? ' thinks better of you' : ' thinks less of you') + '</span><b class="num">' + (c.d > 0 ? '+' : '−') + Math.abs(Math.round(c.d)) + '</b></li>';
    }
    if (!c.d) return '';
    return '<li class="chg ' + (H.good(c) ? 'good' : 'bad') + '"><span class="chg-k">' + esc(H.LABEL[c.k] || c.k) + '</span><b class="num">' + esc(H.changeVal(c)) + '</b></li>';
  }
  UI.chRow = chRow;
  function resultBlock(it) {
    var s = st(), r = it.result, h = '';
    if (r.auto) h += '<p class="res-h">' + esc(H.first(H.castOf('cto').name)) + ' decided this while you were out.</p>';
    else if (r.p != null) h += '<p class="res-h ' + (r.ok ? 'good' : 'bad') + '">' + icon(r.ok ? 'check' : 'cross') + (r.ok ? 'It worked.' : 'It didn’t work.') + '</p><p class="res-o">The odds were <b class="num">' + Math.round(r.p * 100) + '%</b>.</p>';
    var pick = it.opts[it.answered];
    if (pick) h += '<p class="res-pick"><span>You chose</span> ' + esc(pick.t) + '</p>';
    if (r.text) h += '<p class="res-t">' + esc(r.text) + '</p>';
    var rows = (r.ch || []).map(chRow).join('');
    if (rows) h += '<ul class="chgs res-ch">' + rows + '</ul>';
    var next = S.waiting(s).filter(function (x) { return x.id !== it.id; })[0];
    var btn;
    if (s.ending) btn = '<button class="btn primary" data-a="toEnd" data-k="res-next">See how it ends' + icon('arrow') + '</button>';
    else if (next && s.phase === 'week') {
      var nm = next.kind === 'news' ? 'the news' : next.who && next.who !== 'system' && next.who !== 'you' ? H.first(H.castOf(next.who).name) : 'next decision';
      btn = '<button class="btn primary" data-a="sceneNext" data-v="' + next.id + '" data-k="res-next">Next: ' + esc(nm) + icon('arrow') + '</button>';
    } else btn = '<button class="btn primary" data-a="closeScene" data-k="res-next">' + (s.phase === 'montage' ? 'Back to the break' : 'Back to the office') + icon('arrow') + '</button>';
    return '<div class="result" id="result" role="status" tabindex="-1">' + h + '<div class="sc-cta">' + btn + '</div></div>';
  }
  function offerTable(offers, sign) {
    var cols = offers.map(function (o) { return esc(o.name.split(' (')[0]); });
    function row(label, f, warn) {
      return '<tr><th scope="row">' + label + '</th>' + offers.map(function (o) { var v = f(o); return '<td class="num' + (warn && warn(o) ? ' warn' : '') + '">' + v + '</td>'; }).join('') + '</tr>';
    }
    var h = '<div class="terms-wrap"><table class="terms n' + offers.length + '"><caption class="sr">Term sheets side by side</caption><thead><tr><td></td>' + cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      row('Invests', function (o) { return esc(money(o.amount)); }) +
      row('Valuation', function (o) { return esc(money(o.post)); }) +
      row('They get', function (o) { return H.pct(o.amount / o.post, 1); }) +
      row('Preference', function (o) { return o.pref + '×' + (o.pref >= 2 ? '<span class="sr"> (paid twice over before anyone else)</span>' : ''); }, function (o) { return o.pref >= 2; }) +
      row('Board seat', function (o) { return o.board ? 'Yes' : 'No'; }, function (o) { return o.board; }) +
      row('Odds it closes', function (o) { return Math.round(o.close * 100) + '%'; }) +
      '</tbody>' + (sign ? '<tfoot><tr><td></td>' + offers.map(function (o, i) { return '<td><button class="btn primary small" data-a="revOffer" data-v="' + i + '" data-k="sign-' + i + '">Sign</button></td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div>' +
      '<p class="fine">A preference is paid before anyone else in a sale: 2× means twice their money back first. A board seat is a vote on your job.</p>';
    return h;
  }
  UI.offerTable = offerTable;
  function rangeBar(rr, max, label) {
    var a = rr[0] / max * 100, b = rr[1] / max * 100;
    return '<div class="range" role="img" aria-label="' + esc(label) + '"><span class="range-track"></span><i style="left:' + a.toFixed(1) + '%;width:' + Math.max(1.5, b - a).toFixed(1) + '%"></i></div>';
  }
  UI.rangeBar = rangeBar;

  /* ---------- News, on paper ---------- */
  function newsScene(it) {
    var n = C.news.concat(C.imagined).filter(function (x) { return x.h === it.title; })[0] || { h: it.title, game: it.body, d: null };
    var im = it.news && it.news.imagined;
    var date = n.d ? S.fmtDate(S.utc(n.d)) : '';
    return '<section class="screen s-scene s-news" aria-labelledby="sceneTitle">' +
      '<div class="sc-top"><button class="round" data-a="closeScene" data-k="sc-back" aria-label="Back to the office">' + icon('back') + '</button></div>' +
      '<div class="words" data-scroll="scene"><article class="clip">' +
      '<p class="clip-k ' + (im ? 'im' : 'real') + '">' + icon(im ? 'star' : 'news') + (im ? 'Imagined headline' : 'Real headline') + (date ? '<span class="num">' + esc(date) + '</span>' : '') + '</p>' +
      '<h1 id="sceneTitle" tabindex="-1">' + esc(n.h) + '</h1>' +
      (im ? '<p class="clip-src">Fictional: the world after 16 December 2026 is invented.</p>' : '<p class="clip-src">' + esc(n.src || '') + (n.url ? ' <a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer">Read the source' + icon('external') + '</a>' : '') + '</p>') +
      '<div class="clip-fx"><span>In the game</span><p>' + esc(n.game) + '</p></div></article>' +
      '<div class="sc-cta"><button class="btn primary" data-a="closeScene" data-k="sc-done">Back to the office' + icon('arrow') + '</button></div></div></section>';
  }
  UI.newsCard = function (n, im) {
    var date = n.d ? S.fmtDate(S.utc(n.d)) : n.date || '';
    return '<article class="clip small"><p class="clip-k ' + (im ? 'im' : 'real') + '">' + (im ? 'Imagined' : 'Real headline') + (date ? '<span class="num">' + esc(date) + '</span>' : '') + '</p>' +
      '<h3>' + esc(n.h) + '</h3>' + (im ? '<p class="clip-src">Fictional.</p>' : '<p class="clip-src">' + esc(n.src || '') + (n.url ? ' <a href="' + esc(n.url) + '" target="_blank" rel="noopener noreferrer">Read the source' + icon('external') + '</a>' : '') + '</p>') +
      '<div class="clip-fx"><span>In the game</span><p>' + esc(n.game) + '</p></div></article>';
  };

  // The speaker is already named above the words, so a leading "Name:" is dropped.
  function sayOf(it, c) {
    if (it.welcome) return 'Plan your five days, answer anyone who needs you, then end the week. Saturday and Sunday are overtime. They count, and so does your health.';
    var b = String(it.body || '');
    if (c && c.name) { var f = H.first(c.name) + ': '; if (b.indexOf(f) === 0) b = b.slice(f.length); }
    return b.replace(/^\s*[a-z]/, function (x) { return x.toUpperCase(); });
  }
  UI.sayOf = sayOf;

  /* ---------- The conversation ---------- */
  UI.views.scene = function () {
    var s = st(), it = H.itemById(ui.scene);
    if (it.kind === 'news') return newsScene(it);
    var key = sceneKey(it), x = key ? H.A().info(key) : null;
    var c = it.who && it.who !== 'system' ? H.castOf(it.who) : null;
    var need = it.need && it.opts.length && it.answered == null;
    var kick = KICK[it.kind] || '';
    if (it.kind === 'lifeline' && it.warnLevel && it.ev !== 'emergency') kick = 'Cash warning ' + Math.min(it.warnLevel, 3) + ' of 3';
    if (it.ev === 'emergency') kick = 'Emergency on landing';
    if (kick && String(it.title || '').toLowerCase().indexOf(kick.toLowerCase().split(' ')[0]) === 0) kick = '';
    // Each painting carries its own description in the art manifest; a portrait falls back to the speaker's name.
    var alt = it.art && key === it.art ? '' : c ? c.name + ', ' + c.role : '';
    var top = x ? H.calmTop(key) : 0;
    var h = '<section class="screen s-scene ' + (x ? 'has-paint' : 'no-paint') + ' k-' + it.kind + (ui.enter === 'scene' ? ' enter' : '') + '" aria-labelledby="sceneTitle"' + (x ? ' data-calm-key="' + esc(key) + '"' : '') + ' style="--ct:' + top.toFixed(3) + '">';
    if (x) h += '<div class="sc-art">' + H.paint(key, alt) + '</div>';
    h += '<div class="sc-top"><button class="back-pill" data-a="closeScene" data-k="sc-back">' + icon('back') + '<span>' + (need ? 'Decide later' : 'Back') + '</span></button></div>';
    h += '<div class="words" data-scroll="scene">' + (x ? '<div class="band" aria-hidden="true"></div>' : '') + '<div class="words-in">';
    if (kick) h += '<p class="sc-kick' + (it.kind === 'lifeline' ? ' danger' : '') + '">' + esc(kick) + '</p>';
    if (c) h += '<p class="sc-who"><b>' + esc(it.who === 'you' ? s.setup.founderName : c.name) + '</b>' + (c.role ? '<span>' + esc(c.role) + '</span>' : '') + '</p>';
    var subj = UI.subject ? UI.subject(it) : it.title, say = sayOf(it, c);
    // A note whose subject is its own first sentence does not say it twice.
    if (subj !== it.title && subj.slice(-1) !== '…' && say.indexOf(subj) === 0) say = say.slice(subj.length).trim();
    h += '<h1 id="sceneTitle" tabindex="-1">' + esc(subj) + '</h1>' + (say ? '<p class="say">' + esc(say) + '</p>' : '');
    if (it.kind === 'offer' && it.offers) h += offerTable(it.offers.slice(0, 2), false);
    if (it.kind === 'candidate' && it.cand) {
      var rr = it.cand.range;
      h += '<div class="cand"><p class="cand-l"><span>Rating so far</span><b class="num">' + (rr[0] === rr[1] ? rr[0] : rr[0] + '–' + rr[1]) + '<small> of 20</small></b></p>' + rangeBar(rr, 20, 'Rated between ' + rr[0] + ' and ' + rr[1] + ' out of 20') + '</div>';
    }
    if (it.result) h += resultBlock(it);
    else if (it.opts.length) h += choices(it);
    else h += '<div class="sc-cta"><button class="btn primary" data-a="closeScene" data-k="sc-done">' + (s.phase === 'montage' ? 'Back to the break' : 'Back to the office') + icon('arrow') + '</button></div>';
    h += '</div></div><button class="more-bar" data-a="moreDown" data-k="more" tabindex="-1" aria-hidden="true">More below' + icon('down') + '</button></section>';
    H.after(fitScene);
    return h;
  };
  // Lift the painting so its own flat lower ground meets the words exactly where they must start for the
  // speaker, their words and the first two choices to be on screen. Only if that would crop the face do the
  // words rise over the picture instead.
  // When the words run past the screen, "More below" gets a strip of its own and the words end above it.
  function reserveMore() {
    var sec = doc.querySelector('.s-scene'), w = sec && sec.querySelector('.words');
    if (!w) return;
    sec.classList.remove('reserve');
    if (sec.classList.contains('has-paint')) fitPaint();
    if (w.scrollHeight > w.clientHeight + 2) {
      sec.classList.add('reserve');
      if (sec.classList.contains('has-paint')) fitPaint();
    }
    var m = sec.querySelector(':scope > .more-bar');
    if (m) m.classList.toggle('show', w.scrollHeight - w.scrollTop - w.clientHeight > 24);
  }
  function fitPaint() {
    var sec = doc.querySelector('.s-scene.has-paint'), w = sec && sec.querySelector('.words'), wi = w && w.querySelector('.words-in');
    var img = sec && sec.querySelector('.sc-art .paint');
    if (!wi || !img) return;
    var key = sec.getAttribute('data-calm-key'), x = H.A().info(key);
    if (!x || !x.w || !x.h) return;
    var W = sec.clientWidth, H0 = w.clientHeight;
    if (H.split()) { img.removeAttribute('style'); wi.style.marginTop = ''; wi.style.minHeight = ''; sec.classList.remove('over-art'); return; }
    var cut = x.cut || (x.calm ? x.calm.y : 0.6);
    // As wide as the screen: below its edge the ground carries on, so it never needs to fill the height.
    var sc = W / x.w, Wd = x.w * sc, Hd = x.h * sc;
    var fx = x.focal ? x.focal[0] : 0.5, faceTop = x.face ? x.face.y : 0.2;
    wi.style.marginTop = '0px';
    // The person's words and at least two choices must be on screen at once.
    var stopEl = wi.querySelectorAll('.choice')[1] || wi.querySelector('.choice') || wi.querySelector('.sc-cta .btn, .result .btn') || wi.lastElementChild;
    var need = stopEl.getBoundingClientRect().bottom - wi.getBoundingClientRect().top + 16;
    var natural = cut * Hd, want = Math.max(72, H0 - need);
    // How far the painting may move up and keep the face clear of the top controls.
    var maxLift = Math.max(0, faceTop * Hd - 64);
    var lift = 0, top = natural;
    if (natural > want) { lift = Math.min(natural - want, maxLift); top = want; }
    var seam = natural - lift;
    top = Math.round(Math.min(top, seam));
    img.style.cssText = 'position:absolute;max-width:none;object-fit:fill;width:' + Wd.toFixed(1) + 'px;height:' + Hd.toFixed(1) + 'px;left:' + Math.min(0, Math.max(W - Wd, W / 2 - fx * Wd)).toFixed(1) + 'px;top:' + (-lift).toFixed(1) + 'px';
    // The painting fades into the ground at its own edge; if the words must start higher, their ground
    // rises over the painting with the same soft edge.
    H.softEdge(img, natural);
    sec.classList.toggle('over-art', top < seam - 2);
    wi.style.marginTop = top + 'px';
    wi.style.minHeight = (H0 - top) + 'px';
  }
  var fitScene = reserveMore;

  /* ---------- Actions ---------- */
  UI.act.choose = function (v) {
    var s = st(), p = v.split('|'), it = H.itemById(p[0]);
    if (!it || it.answered != null) return;
    var res = S.answer(s, it.id, Number(p[1]));
    if (res) {
      var closed = (res.ch || []).some(function (c) { return c.k === 'note' && /closed:/.test(c.text); });
      var money1 = (res.ch || []).some(function (c) { return (c.k === 'cash' || c.k === 'arr') && c.d > 0; });
      if (closed) H.snd('round-closed');
      else if (it.kind === 'candidate' && Number(p[1]) === 0 && res.ok) H.snd('hire');
      else if (res.ok === false) H.snd('bad-news', { gain: 0.7 });
      else if (money1) H.snd('money-in', { gain: 0.7 });
      else H.snd('paper', { gain: 0.6 });
      H.announce(res.ok == null ? 'Done.' : res.ok ? 'It worked.' : 'It did not work.');
    }
    UI.saveGame();
    UI.render({ focus: '#result' });
  };
  UI.act.closeScene = function () {
    var id = ui.scene;
    ui.scene = null; ui.react = null;
    UI.render({ focus: '[data-k="cta"], h1, h2' });
    if (id) { var mk = doc.querySelector('[data-mk="' + id + '"]'); if (mk && st().phase === 'week') { try { mk.focus({ preventScroll: true }); } catch (e) { /* ignore */ } } }
  };
  UI.act.sceneNext = function (v) {
    ui.scene = v; ui.enter = 'scene';
    var it = H.itemById(v);
    if (it && !it.read) { it.read = true; UI.saveGame(); }
    H.snd('message', { gain: 0.6 });
    UI.render({ top: 'scene', focus: '#sceneTitle' });
  };
  UI.act.toEnd = function () {
    var s = st();
    ui.scene = null; ui.sheet = null;
    s.phase = s.ending.type === 'ipo' ? 'ipo' : 'ended';
    ui.ipoStage = 'bell'; ui.ipoToken = (ui.ipoToken || 0) + 1; ui.ipoAnimating = false;
    UI.saveGame();
    UI.render({ top: true, focus: 'h1' });
  };
})(typeof window !== 'undefined' ? window : globalThis);
