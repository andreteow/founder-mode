/* Founder Mode: interface core. Reads and drives FM.sim; owns no game rules. Views live in ui-*.js. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config;
  var UI = FM.ui = { views: {}, sheets: {}, act: {}, h: {} };
  var doc = root.document;
  var app = null, toastEl = null, muteEl = null, liveEl = null;
  var st = null;
  var ui = {
    screen: 'title', tab: 'office', scene: null, sheet: null, card: null,
    setup: { step: 0, founder: 'first', space: 'support', product: 0, motion: 'self', diff: 'acc', founderName: '', companyName: '', bear: false },
    plan: 'plan', planPicked: false, ipoStage: 'bell', confirmQuit: false, copyText: null, scroll: {}, prevFig: null,
    enter: null, after: [], advancing: null, react: null, dayFocus: 0, unlockNote: null, forecast: null
  };
  var meta = { runs: 0, lessons: {}, unlocked: {}, settings: { mute: false, musicOff: false, reduce: false } };
  UI.ui = ui; UI.meta = meta;
  UI.st = function () { return st; };
  UI.setSt = function (s) { st = s; };

  /* ---------- Storage, wrapped so the game runs without it ---------- */
  var KEY = { save: 'founder-mode.save.v1', hof: 'founder-mode.hof.v1', meta: 'founder-mode.meta.v1', view: 'founder-mode.view.v2' };
  var store = {
    ok: true,
    get: function (k) { try { var v = root.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { store.ok = false; return null; } },
    set: function (k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { store.ok = false; return false; } },
    del: function (k) { try { root.localStorage.removeItem(k); } catch (e) { store.ok = false; } }
  };
  UI.store = store; UI.KEY = KEY;
  function saveGame() { if (st) store.set(KEY.save, st); }
  function saveMeta() { store.set(KEY.meta, meta); }
  UI.saveGame = saveGame; UI.saveMeta = saveMeta;
  function persistView() {
    if (!st || ui.screen !== 'game') return;
    store.set(KEY.view, { seed: st.seed, played: st.played, tab: ui.tab, scene: ui.scene, sheet: ui.sheet && ui.sheet.type === 'inbox' ? 'inbox' : null });
  }

  /* ---------- Helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  UI.esc = esc;
  var money = S.money;
  function sign(x, f) { return (x > 0 ? '+' : x < 0 ? '\u2212' : '\u00b1') + f(Math.abs(x)); }
  function signMoney(x) { return sign(x, function (v) { return money(v); }); }
  function signNum(x, d) { return sign(d ? Math.round(x * 10) / 10 : Math.round(x), function (v) { return d ? String(v) : String(Math.round(v)); }); }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 0 : d) + '%'; }
  // "Hana Vos" gives "Hana"; a role such as "Your landlord" gives "your landlord", never "Your".
  function first(n) {
    n = String(n);
    var role = /^(Your|The|A|An|State) (.+)$/.exec(n);
    if (role) return (role[1] === 'Your' ? 'your ' : 'the ') + (role[1] === 'State' ? n.toLowerCase() : role[2]);
    return n.split(' ')[0];
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function reduced() { return !!meta.settings.reduce || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // A wide screen, or a phone on its side: the picture and the words sit side by side (game.css uses the same test).
  var SPLIT = '(min-width: 1024px), (min-aspect-ratio: 3/2)';
  function split() { return !!(root.matchMedia && root.matchMedia(SPLIT).matches); }
  function icon(n, cls, label) { return FM.icons ? FM.icons.icon(n, cls, label) : ''; }
  function wordmark(kind, cls) { return FM.icons ? FM.icons.wordmark(kind, cls) : '<span class="wm-text">' + esc(FM.GAME_NAME) + '</span>'; }
  var A = function () { return FM.assets || { info: function () { return null; }, src: function () { return ''; }, calm: function (k, cb) { cb(null); }, lum: function () { return 1; } }; };
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var DAYS_L = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var LABEL = { arr: 'ARR', cash: 'Cash', fit: 'Fit', product: 'Product', debt: 'Tech debt', hype: 'Hype', pipe: 'Pipeline', moat: 'Moat', health: 'Health', morale: 'Morale', churn: 'Churn', trust: 'Investor trust', bond: 'Bond with Hana', rep: 'Reputation', margin: 'Gross margin', friends: 'Friendships', fitUnc: 'Fit uncertainty' };
  var INVERSE = { debt: 1, fitUnc: 1, churn: 1 };
  var OFFICE = ['office-1-apartment', 'office-2-coworking', 'office-3-loft', 'office-4-hq'];
  var SHORT = { talk: 'Talk', build: 'Build', sell: 'Sell', market: 'Market', raise: 'Raise', rest: 'Rest', hire: 'Hire', research: 'R&D', network: 'Network', freelance: 'Gig' };

  function founder() { return S.founderOf(st); }
  function castOf(who) {
    if (who === 'you') return { name: st ? st.setup.founderName : 'You', role: st ? founder().name : 'Founder', art: st ? founder().art : 'founder-first-timer' };
    return C.cast[who] || { name: who || '', role: '', art: null };
  }
  // Picture key for a person. Senders without a portrait in the cast list use their own key.
  function artKey(who, mood) {
    if (!who || who === 'system') return null;
    if (who === 'you') return st ? founder().art : 'founder-first-timer';
    var c = C.cast[who];
    var k = c && c.art ? c.art : who;
    if (who === 'cto' && mood) { var mk = k + '-' + mood; if (A().has && A().has(mk)) return mk; }
    if (!(c && c.art)) return A().has && A().has('minor-' + who) ? 'minor-' + who : A().has && A().has(who) ? who : null;
    return k;
  }
  // Who can be recognised in each story painting, by cast id ('you' means founder Maya Reyes, founder id 'first').
  // A painting is only shown for a speaker it actually depicts; anyone else is shown in their own portrait.
  var DEPICTS = {
    'event-launch-crash': ['gordon'], 'event-gpu-bill': ['ml'], 'event-scandal': ['dev'], 'event-burnout': ['cto'],
    'event-boardroom': ['della', 'walt'], 'event-cofounder-fight': ['cto'], 'event-demo-day': ['cto'], 'event-giant-offer': ['ingrid'],
    'ending-ipo': ['founder:first', 'cto'], 'ending-acquired': ['founder:first', 'ingrid'], 'ending-bankrupt': ['founder:first'],
    'ending-private': ['founder:first'], 'ending-walked': [], 'ending-ipo-any': [], 'ending-bankrupt-any': [], 'ending-private-any': []
  };
  function depicts(key, who) { var d = DEPICTS[key]; return !d || d.indexOf(who) >= 0; }
  // A story painting for this speaker, or their own portrait when the painting shows someone else.
  function sceneArt(art, who, mood) {
    if (art && (!who || who === 'system' || depicts(art, who))) return art;
    return artKey(who, mood);
  }
  // The ending painting. One that shows founder Maya is used only when the player is Maya; anyone else gets
  // a painting without her where one fits the ending, otherwise their own founder portrait.
  var END_ART = { ipo: 'ending-ipo', acquired: 'ending-acquired', private: 'ending-private', bankrupt: 'ending-bankrupt', firesale: 'ending-bankrupt-any', quit: 'ending-walked', stepped: 'ending-walked', removed: 'ending-walked' };
  // For every other founder: the same place with nobody in it (and Ingrid alone with her folder for a sale).
  var END_ART_OTHER = { ipo: 'ending-ipo-any', acquired: 'event-giant-offer', private: 'ending-private-any', bankrupt: 'ending-bankrupt-any' };
  function endArt(type, founderId) {
    var key = END_ART[type], d = key && DEPICTS[key];
    if (key && (founderId === 'first' || !d || d.indexOf('founder:first') < 0)) return key;
    if (END_ART_OTHER[type]) return END_ART_OTHER[type];
    var f = C.founders.filter(function (x) { return x.id === founderId; })[0];
    return f ? f.art : key;
  }
  function initials(name) {
    return String(name || '').replace(/^(Your|The|A|State) /, '').split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }
  // A face crop from a tall painting, framed by the face box in the manifest.
  function portrait(who, cls, mood) {
    var c = castOf(who), key = artKey(who, mood);
    var ini = '<span class="ph-ini" aria-hidden="true">' + esc(initials(who === 'you' ? c.name : c.name)) + '</span>';
    if (!key) return '<span class="ph ' + (cls || '') + '">' + ini + '</span>';
    return '<span class="ph ' + (cls || '') + '">' + ini + faceImg(key) + '</span>';
  }
  function faceImg(key, ta) {
    var x = A().info(key);
    if (!x) return '';
    ta = ta || 1;
    var ar = x.w && x.h ? x.h / x.w : 16 / 9;
    var f = x.face ? [x.face.x + x.face.w / 2, x.face.y + x.face.h / 2] : (x.focal || [0.5, 0.3]);
    var s = x.face && x.face.w ? clamp(0.42 / x.face.w, 1.2, 6) : 3.2;
    var L = clamp(0.5 - f[0] * s, 1 - s, 0) * 100;
    var T = clamp(0.5 - f[1] * s * ar / ta, 1 - s * ar / ta, 0) * 100;
    return '<img src="' + esc(x.src) + '" alt="" decoding="async" style="width:' + (s * 100).toFixed(2) + '%;left:' + L.toFixed(2) + '%;top:' + T.toFixed(2) + '%">';
  }
  function paint(key, alt, cls) {
    var x = A().info(key);
    if (!x) return '';
    var f = x.focal || [0.5, 0.3];
    return '<img class="paint ' + (cls || '') + '" src="' + esc(x.src) + '" alt="' + esc(x.alt || alt || '') + '" decoding="async" style="--fx:' + (f[0] * 100).toFixed(1) + '%;--fy:' + (f[1] * 100).toFixed(1) + '%">';
  }
  // Where the words begin under a full-screen painting: its own hand-set edge, else the top of its calm area.
  function calmTop(key) {
    var x = A().info(key);
    if (x && x.cut) return clamp(x.cut, 0.3, 0.76);
    return x && x.calm ? clamp(x.calm.y, 0.3, 0.72) : 0.5;
  }
  // The painting ends at its own edge and fades into the ground over a short distance, never a hard cut.
  var FADE = 36;
  function softEdge(img, y) {
    var m = 'linear-gradient(to bottom, #000 ' + Math.max(0, y - FADE).toFixed(1) + 'px, transparent ' + y.toFixed(1) + 'px)';
    img.style.webkitMaskImage = m; img.style.maskImage = m;
  }
  // For a painting drawn with object-fit: cover inside a box: find where its edge falls, fade it there and
  // tell the box (as --ct, a fraction of its height) where the words may begin.
  function fitCut(box, img, key) {
    var x = A().info(key);
    if (!box || !img || !x || !x.w || !x.h) return null;
    var W = box.clientWidth, Hh = box.clientHeight, cut = x.cut || (x.calm ? x.calm.y : 0.6);
    if (!W || !Hh) return null;
    var iw = img.clientWidth || W, ih = img.clientHeight || Hh;
    var sc = Math.max(iw / x.w, ih / x.h), Hd = x.h * sc;
    var py = parseFloat(root.getComputedStyle(img).objectPosition.split(' ')[1]);
    py = isFinite(py) ? py / 100 : 0.5;
    var y = (ih - Hd) * py + cut * Hd;
    softEdge(img, y);
    var top = img.getBoundingClientRect().top - box.getBoundingClientRect().top + y;
    box.style.setProperty('--ct', clamp(top / Hh, 0.2, 0.9).toFixed(4));
    return top;
  }
  function officeKey(s) {
    s = s || st;
    var stage = clamp(s.office || 0, 0, 3), hc = S.headcount(s);
    // The first flat shows the two of you from week one: the picture with one person is for a founder alone.
    var cuts = [[1, 4], [4, 6], [15, 27], [80, 150]][stage];
    var v = hc <= cuts[0] ? 'a' : hc <= cuts[1] ? 'b' : 'c';
    return OFFICE[stage] + '-' + v;
  }
  function wkGrowth() { return st.arrHist.length > 1 && (st.season === 0 || st.week >= 2) ? S.growthWeek(st) : null; }
  function fitTxt() { var f = S.fitRange(st); return f[0] === f[1] ? String(f[0]) : f[0] + '\u2013' + f[1]; }
  function rwTxt(rw, long) { return !isFinite(rw) ? 'Profitable' : Math.floor(rw) + (long ? (Math.floor(rw) === 1 ? ' week' : ' weeks') : ' wks'); }
  function figs() { return { cash: st.cash - st.owed, rw: S.runway(st), arr: st.arr, health: st.health, morale: st.morale }; }
  function endingWord(t) { return { ipo: 'Listed', acquired: 'Sold', private: 'Still private', bankrupt: 'Bankrupt', stepped: 'Stepped down', removed: 'Removed', quit: 'Walked away', firesale: 'Sold for parts' }[t] || t; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function itemById(id) { return st ? st.inbox.filter(function (x) { return x.id === id; })[0] : null; }
  function good(c) { return INVERSE[c.k] ? c.d < 0 : c.d > 0; }
  function changeVal(c) { return c.k === 'cash' || c.k === 'arr' ? signMoney(c.d) : c.k === 'churn' ? pct(c.d, 1) : c.k === 'margin' ? signNum(c.d) + ' pts' : signNum(c.d, Math.abs(c.d) < 1 && c.d !== 0); }

  UI.h = {
    esc: esc, money: money, sign: sign, signMoney: signMoney, signNum: signNum, pct: pct, first: first, clamp: clamp, reduced: reduced, split: split,
    icon: icon, wordmark: wordmark, A: A, DAYS: DAYS, DAYS_L: DAYS_L, LABEL: LABEL, INVERSE: INVERSE, SHORT: SHORT, OFFICE: OFFICE,
    founder: founder, castOf: castOf, artKey: artKey, portrait: portrait, DEPICTS: DEPICTS, depicts: depicts, sceneArt: sceneArt, endArt: endArt, faceImg: faceImg, paint: paint, calmTop: calmTop, softEdge: softEdge, fitCut: fitCut, initials: initials,
    officeKey: officeKey, wkGrowth: wkGrowth, fitTxt: fitTxt, rwTxt: rwTxt, figs: figs, endingWord: endingWord, todayStr: todayStr,
    itemById: itemById, good: good, changeVal: changeVal, snd: snd, toast: toast, announce: announce, after: after
  };

  /* ---------- Sound ---------- */
  function snd(k, o) { try { if (FM.sound) FM.sound.play(k, o); } catch (e) { /* no sound */ } }
  function syncMute() {
    var m = !!meta.settings.mute, mo = !!meta.settings.musicOff;
    if (FM.sound) { FM.sound.setMuted(m); if (FM.sound.setMusicOff) FM.sound.setMusicOff(mo); }
    if (muteEl) {
      muteEl.setAttribute('aria-label', 'Sound settings: music ' + (mo ? 'off' : 'on') + ', sound ' + (m ? 'off' : 'on'));
      muteEl.setAttribute('aria-haspopup', 'dialog');
      muteEl.innerHTML = icon(m && mo ? 'soundOff' : 'soundOn');
    }
  }
  var WIN = { ipo: 1, acquired: 1, private: 1 };
  var TENSE_ART = { 'event-scandal': 1, 'event-launch-crash': 1 };
  // The soundtrack follows the state of play: a theme on the title, two moods for the weeks,
  // tension for warnings, lifelines and scandals, and two endings.
  function musicFor(v) {
    if (v === 'title' || v === 'setup' || !st) return 'title';
    if (v === 'end') return st.ending && WIN[st.ending.type] ? 'ending-win' : 'ending-box';
    var weeks = st.season <= 1 ? 'weeks-early' : 'weeks-late';
    if (v === 'ipo' || v === 'review' || v === 'montage' || v === 'card') return weeks;
    var it = ui.scene ? itemById(ui.scene) : null;
    if (it) return it.kind === 'lifeline' || it.ev === 'emergency' || TENSE_ART[it.art] ? 'tension' : weeks;
    var rw = S.runway(st), w = st.phase === 'week' ? S.waiting(st) : [];
    if (w.some(function (x) { return x.kind === 'lifeline'; }) || st.phase === 'week' && isFinite(rw) && rw < 8 && !S.defaultAlive(st)) return 'tension';
    return weeks;
  }
  function ambience() {
    if (!FM.sound) return;
    // Room tone indoors; open air in the paintings, on the title and at the end.
    var v = app ? app.getAttribute('data-view') : '';
    var k = v === 'game' || v === 'review' || v === 'montage' ? 'ambience-office' : 'ambience-daylight';
    if (v === 'scene' && doc.querySelector('.s-scene.no-paint, .s-news')) k = 'ambience-office';
    FM.sound.ambience(FM.sound.has(k) ? k : null);
    if (FM.sound.music) { try { FM.sound.music(musicFor(v)); } catch (e) { /* no music */ } }
  }

  /* ---------- Messages ---------- */
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  function announce(msg) { if (liveEl) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = msg; }, 30); } }
  function after(fn) { ui.after.push(fn); }

  /* ---------- Rendering ---------- */
  function viewName() {
    if (ui.screen === 'title') return 'title';
    if (ui.screen === 'setup') return 'setup';
    if (!st) { ui.screen = 'title'; return 'title'; }
    if (ui.card) return 'card';
    if (ui.scene && itemById(ui.scene)) return 'scene';
    ui.scene = null;
    if (st.phase === 'review') return 'review';
    if (st.phase === 'montage') return 'montage';
    if (st.phase === 'ipo') return 'ipo';
    if (st.phase === 'ended') return 'end';
    return 'game';
  }
  UI.viewName = viewName;
  function groundSeason() {
    if (ui.card) return ui.card.season;
    if (!st || ui.screen !== 'game') return 0;
    return clamp(st.season, 0, 3);
  }
  function render(opt) {
    opt = opt || {};
    if (!app) return;
    var name = viewName();
    // Remember scroll positions so a re-render does not jump.
    var had = {};
    Array.prototype.forEach.call(app.querySelectorAll('[data-scroll]'), function (el) { var k0 = el.getAttribute('data-scroll'); had[k0] = 1; ui.scroll[k0] = el.scrollTop; });
    // A different conversation starts at its top.
    if (ui.scene !== ui.lastScene) { ui.scroll.scene = 0; ui.lastScene = ui.scene; }
    var act = doc.activeElement, focusKey = act && act !== doc.body && act.getAttribute ? act.getAttribute('data-k') : null;
    if (st && st.phase === 'result' && !ui.advancing && name === 'game') { if (!ui.sheet || ui.sheet.type !== 'result') ui.sheet = { type: 'result' }; }
    var html;
    try { html = UI.views[name] ? UI.views[name]() : ''; }
    catch (e) { html = errorView(e); }
    if (ui.sheet && UI.sheets[ui.sheet.type] && (name === 'game' || name === 'review' || name === 'montage' || name === 'end' || name === 'title' || name === 'setup')) {
      var inner = '';
      try { inner = UI.sheets[ui.sheet.type](ui.sheet); } catch (e2) { inner = ''; }
      if (inner) html += '<div class="scrim' + (ui.enter === 'sheet' ? ' enter' : '') + '" data-a="sheetBg"></div><div class="sheet s-' + ui.sheet.type + (ui.enter === 'sheet' ? ' enter' : '') + '" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" tabindex="-1" id="sheet" data-scroll="sheet-' + ui.sheet.type + '">' + inner + '</div>';
    }
    app.innerHTML = html;
    app.setAttribute('data-view', name);
    doc.body.setAttribute('data-season', String(groundSeason()));
    doc.body.setAttribute('data-view', name);
    doc.body.classList.toggle('reduce', reduced());
    doc.body.classList.toggle('has-sheet', !!(ui.sheet && doc.getElementById('sheet')));
    doc.body.classList.toggle('on-paint', !!app.querySelector('.s-founder, .s-title, .s-scene.has-paint, .s-end, .s-bell'));
    Array.prototype.forEach.call(app.querySelectorAll('[data-scroll]'), function (el) {
      var k = el.getAttribute('data-scroll');
      // A screen that was not on show starts at its top; the tabs keep their place.
      if (!had[k] && !/^tab-/.test(k)) ui.scroll[k] = 0;
      if (opt.top && opt.top !== true && k !== opt.top) el.scrollTop = ui.scroll[k] || 0;
      else if (!opt.top) el.scrollTop = ui.scroll[k] || 0;
      else { el.scrollTop = 0; ui.scroll[k] = 0; }
    });
    if (opt.focus) {
      var f = app.querySelector(opt.focus);
      if (f) { if (!f.hasAttribute('tabindex') && !/^(BUTTON|A|INPUT|TEXTAREA|SUMMARY)$/.test(f.tagName)) f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    } else if (focusKey) {
      var g = app.querySelector('[data-k="' + focusKey.replace(/["\\]/g, '') + '"]');
      if (g) try { g.focus({ preventScroll: true }); } catch (e) { g.focus(); }
    }
    ui.enter = null;
    tintAll();
    var hooks = ui.after; ui.after = [];
    hooks.forEach(function (fn) { try { fn(); } catch (e) { /* keep going */ } });
    Array.prototype.forEach.call(app.querySelectorAll('[data-scroll]'), function (sc) { bandFor(sc); moreFor(sc); });
    if (UI.afterRender) UI.afterRender(name);
    persistView();
    ambience();
  }
  UI.render = render;
  // Text sits on a painting's own calm ground: sample that colour, then pick ink or paper for contrast.
  function tintAll() {
    Array.prototype.forEach.call(app.querySelectorAll('[data-calm-key]'), function (el) {
      var k = el.getAttribute('data-calm-key'), pn = A().panel && A().panel(k);
      if (pn) { el.style.setProperty('--calm', 'rgb(' + pn.rgb.join(',') + ')'); el.classList.toggle('calm-dark', pn.light); return; }
      A().calm(k, function (col) {
        if (!col || !el.isConnected) return;
        el.style.setProperty('--calm', 'rgb(' + col.join(',') + ')');
        el.classList.toggle('calm-dark', A().lum(col) < 0.22);
      });
    });
  }
  // A strip of the page colour fades in behind the floating buttons once words scroll up under them.
  function bandFor(sc) {
    var b = sc && sc.firstElementChild;
    if (!b || !b.classList || !b.classList.contains('band') || !b.nextElementSibling) return;
    var gap = b.nextElementSibling.getBoundingClientRect().top - sc.getBoundingClientRect().top;
    b.classList.toggle('on', gap < 60 && sc.scrollTop > 0);
  }
  // A quiet "more below" control while choices run past the fold.
  function moreFor(sc) {
    var sec = sc && sc.parentNode, m = sec && sec.querySelector && sec.querySelector(':scope > .more-bar');
    if (!m) return;
    m.classList.toggle('show', sc.scrollHeight - sc.scrollTop - sc.clientHeight > 24);
  }
  function onScroll(e) { var t = e.target; if (t && t.nodeType === 1 && t.hasAttribute('data-scroll')) { bandFor(t); moreFor(t); } }
  UI.act.moreDown = function () { var sc = app.querySelector('.words'); if (sc) sc.scrollBy({ top: sc.clientHeight * 0.6, behavior: reduced() ? 'auto' : 'smooth' }); };
  function errorView(e) {
    if (root.console) root.console.error(e);
    return '<section class="screen s-error"><div class="err"><h1>Something went wrong on this screen.</h1><p>Your run is saved at the start of each week. Going back to the title keeps it.</p><button class="btn primary" data-a="home">Back to the title</button></div></section>';
  }

  /* ---------- Sheets ---------- */
  UI.openSheet = function (sheet, opt) {
    ui.sheet = sheet; ui.enter = 'sheet';
    snd('paper', { gain: 0.6 });
    render({ top: 'sheet-' + sheet.type, focus: (opt && opt.focus) || '#sheet' });
  };
  function closeSheet() {
    if (!ui.sheet || ui.sheet.type === 'result') return;
    var t = ui.sheet.type;
    ui.sheet = null;
    render();
    returnFocus(t);
  }
  UI.closeSheet = closeSheet;
  function returnFocus() {
    var o = ui.opener, t = null;
    ui.opener = null;
    if (o) { try { t = app.querySelector('[data-k="' + String(o).replace(/["\\]/g, '') + '"]'); } catch (e) { t = null; } }
    if (!t) t = app.querySelector('main, [data-scroll]');
    if (t) { if (!t.hasAttribute('tabindex') && t.tagName !== 'BUTTON') t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
  }
  UI.returnFocus = returnFocus;
  function focusables(box) {
    return Array.prototype.filter.call(box.querySelectorAll('button, [href], input, textarea, select, summary, [tabindex]:not([tabindex="-1"])'), function (x) {
      return !x.disabled && (x.offsetWidth || x.offsetHeight || x.getClientRects().length);
    });
  }

  /* ---------- Events ---------- */
  function onClick(ev) {
    var el = ev.target.closest ? ev.target.closest('[data-a]') : null;
    if (UI.skipMotion && UI.skipMotion(ev)) return;
    if (!el || !app.contains(el)) return;
    var a = el.getAttribute('data-a'), v = el.getAttribute('data-v');
    if (a === 'sheetBg') { closeSheet(); return; }
    if (el.getAttribute('aria-disabled') === 'true') return;
    if (!ui.sheet && el.getAttribute('data-k')) ui.opener = el.getAttribute('data-k');
    var fn = UI.act[a];
    if (fn) {
      if (!/^(choose|setDay|bell|continue)$/.test(a)) snd('tap', { gain: 0.5 });
      fn(v, el, ev);
    }
  }
  function onInput(ev) {
    var el = ev.target, k = el.getAttribute && el.getAttribute('data-in');
    if (!k) return;
    ui.setup[k] = el.value.slice(0, 28);
    var pv = doc.querySelector('[data-preview="' + k + '"]');
    if (pv) pv.textContent = ui.setup[k].trim() || pv.getAttribute('data-ph') || '';
  }
  function onKey(ev) {
    if (ev.key === 'Escape') {
      if (UI.skipMotion && UI.skipMotion(ev)) return;
      if (ui.sheet && ui.sheet.type !== 'result') { ev.preventDefault(); closeSheet(); return; }
      if (ui.scene && UI.act.closeScene) { ev.preventDefault(); UI.act.closeScene(); return; }
    }
    if (ev.key === 'Tab' && ui.sheet) {
      var box = doc.getElementById('sheet');
      if (!box) return;
      var f = focusables(box);
      if (!f.length) { ev.preventDefault(); box.focus(); return; }
      var a = f[0], z = f[f.length - 1], cur = doc.activeElement;
      if (!box.contains(cur) || cur === box) { ev.preventDefault(); (ev.shiftKey ? z : a).focus(); }
      else if (ev.shiftKey && cur === a) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && cur === z) { ev.preventDefault(); a.focus(); }
    }
    if (UI.onKey) UI.onKey(ev);
  }
  // Missing pictures fail quietly: the tile keeps its flat colour and initials.
  function onError(ev) {
    var t = ev.target;
    if (t && t.tagName === 'IMG') { t.classList.add('is-missing'); if (t.parentNode && t.parentNode.classList) t.parentNode.classList.add('no-img'); }
  }
  function unlockSound() {
    if (FM.sound && !FM.sound.ready()) { FM.sound.unlock(); syncMute(); ambience(); }
  }

  /* ---------- Shared actions ---------- */
  UI.act.home = function () { ui.screen = 'title'; st = null; ui.sheet = null; ui.scene = null; ui.card = null; render({ top: true }); };
  UI.act.close = function () { closeSheet(); };
  UI.act.mute = function () { openSound(); };
  function openSound() { unlockSound(); UI.openSheet({ type: 'sound' }, { focus: '[data-k="sw-musicSw"]' }); }
  function toggleMute() {
    meta.settings.mute = !meta.settings.mute; saveMeta();
    unlockSound(); syncMute();
    if (!meta.settings.mute) snd('tap');
  }
  function toggleMusic() {
    meta.settings.musicOff = !meta.settings.musicOff; saveMeta();
    unlockSound(); syncMute();
  }
  UI.toggleMute = toggleMute;
  UI.toggleMusic = toggleMusic;
  UI.act.musicSw = function () { toggleMusic(); render({ focus: '[data-k="sw-musicSw"]' }); };
  UI.act.sfxSw = function () { toggleMute(); render({ focus: '[data-k="sw-sfxSw"]' }); };
  UI.sheets.sound = function () {
    var sw = function (label, sub, on, act) {
      return '<button class="switch" role="switch" aria-checked="' + on + '" data-a="' + act + '" data-k="sw-' + act + '"><span class="sw-txt"><span class="sw-n">' + label + '</span><span class="sw-b">' + sub + '</span></span><span class="sw" aria-hidden="true"><i></i></span></button>';
    };
    return '<div class="sh-head"><h2 id="sheetTitle" class="h-m">Sound</h2><button class="btn quiet small" data-a="close" data-k="sound-done">Done</button></div>' +
      '<div class="switches">' + sw('Music', 'The soundtrack, changing with the game.', !meta.settings.musicOff, 'musicSw') + sw('Sound', 'Taps, paper, the room, the bell.', !meta.settings.mute, 'sfxSw') + '</div>' +
      (UI.store && UI.store.ok ? '<p class="sh-foot">Kept on this device.</p>' : '');
  };

  /* ---------- Boot ---------- */
  UI.start = function (data) {
    app = doc.getElementById('app'); toastEl = doc.getElementById('toast'); muteEl = doc.getElementById('mute'); liveEl = doc.getElementById('live');
    var m = store.get(KEY.meta);
    if (m && typeof m === 'object') {
      meta.runs = m.runs || 0; meta.lessons = m.lessons || {}; meta.unlocked = m.unlocked || {};
      var s = m.settings || {};
      meta.settings = { mute: !!s.mute, musicOff: !!s.musicOff, reduce: !!s.reduce };
    }
    app.addEventListener('click', onClick);
    app.addEventListener('input', onInput);
    doc.addEventListener('keydown', onKey);
    doc.addEventListener('scroll', onScroll, true);
    doc.addEventListener('error', onError, true);
    doc.addEventListener('pointerdown', unlockSound, true);
    // Focus rings follow the keyboard: a key shows them, a tap or click puts them away.
    var html = doc.documentElement;
    doc.addEventListener('keydown', function (e) { if (!e.metaKey && !e.ctrlKey && e.key !== 'Shift' && e.key !== 'Alt') html.classList.add('kbd'); }, true);
    doc.addEventListener('pointerdown', function () { html.classList.remove('kbd'); }, true);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') unlockSound(); }, true);
    if (muteEl) muteEl.addEventListener('click', openSound);
    syncMute();
    if (data && data.st && data.st.v === FM.SAVE_VERSION) { st = data.st; ui.screen = data.screen || 'game'; ui.tab = data.tab || 'office'; }
    render();
  };
  UI.snapshot = function () { return { st: st, screen: ui.screen, tab: ui.tab }; };
  UI.debug = {
    get state() { return st; },
    set: function (s) { st = s; ui.screen = 'game'; ui.sheet = null; ui.scene = null; ui.card = null; render(); },
    ui: ui, meta: meta, render: render, store: store,
    start: function (o) { return UI.startRun ? UI.startRun(o, { quiet: true }) : null; },
    open: function (sheet) { if (sheet && sheet.type === 'item') { ui.scene = sheet.id; ui.sheet = null; } else ui.sheet = sheet; render(); },
    tab: function (t) { ui.tab = t === 'inbox' ? 'office' : t; ui.sheet = null; ui.scene = null; render(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
