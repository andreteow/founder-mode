/* Founder Mode: home. The office model, the figures, who needs you, the week, Continue. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config, UI = FM.ui, H = UI.h;
  var doc = root.document, ui = UI.ui;
  var esc = H.esc, money = H.money, icon = H.icon;
  function st() { return UI.st(); }

  var FIG = [
    { k: 'cash', l: 'Cash', i: 'cash' }, { k: 'rw', l: 'Runway', i: 'runway' }, { k: 'arr', l: 'ARR', i: 'arr' },
    { k: 'health', l: 'Health', i: 'health' }, { k: 'morale', l: 'Morale', i: 'morale' }
  ];
  // The strip has room for about five characters a figure.
  function compact(v) {
    var a = Math.abs(v), sg = v < 0 ? '−' : '', n, u;
    if (a < 1000) return sg + '$' + Math.round(a);
    if (a < 1e6) { n = a / 1e3; u = 'k'; } else if (a < 1e9) { n = a / 1e6; u = 'M'; } else { n = a / 1e9; u = 'B'; }
    if (n >= 999.5 && u !== 'B') { n = n / 1000; u = u === 'k' ? 'M' : 'B'; }
    return sg + '$' + (n < 9.95 ? n.toFixed(1) : String(Math.round(n))) + u;
  }
  UI.compactMoney = compact;
  function figVal(k, v) {
    if (k === 'cash' || k === 'arr') return compact(v);
    // Profitable: the runway never ends.
    if (k === 'rw') return !isFinite(v) ? '∞' : v >= 104 ? Math.floor(v / 52) + '<small> yrs</small>' : Math.floor(v) + '<small> wks</small>';
    return String(Math.round(v));
  }
  function lastChange(k) {
    var s = st(), R = s.lastResult;
    if (!R || R.week !== s.played - 1) return null;
    var key = k === 'rw' ? null : k;
    return key ? R.changes.filter(function (c) { return c.k === key; })[0] || null : null;
  }
  function figSub(k) {
    var s = st();
    if (k === 'arr') { var g = H.wkGrowth(); return g != null && s.arr > 0 ? (g >= 0 ? '+' : '−') + Math.abs(g * 100).toFixed(Math.abs(g) >= 1 ? 0 : 1) + '%' : ''; }
    if (k === 'rw') return '';
    var c = lastChange(k);
    if (!c || !c.d || Math.abs(c.d) < 0.5) return '';
    return k === 'cash' ? H.signMoney(c.d) : H.signNum(c.d);
  }
  function figsStrip() {
    var s = st(), v = H.figs();
    return '<div class="figs on-ground" role="group" aria-label="Company figures. Tap one for its cause.">' + FIG.map(function (f) {
      var val = v[f.k], warn = f.k === 'rw' && isFinite(val) && val < 8 || f.k === 'cash' && val <= 0 || (f.k === 'health' || f.k === 'morale') && val < 30;
      var sub = figSub(f.k);
      var lab = f.l + ' ' + (f.k === 'rw' ? H.rwTxt(val, true) + (S.defaultAlive(s) ? ', default alive' : ', default dead') : f.k === 'cash' || f.k === 'arr' ? money(val) : Math.round(val));
      return '<button class="fig' + (warn ? ' warn' : '') + '" data-a="fig" data-v="' + f.k + '" data-k="fig-' + f.k + '" aria-label="' + esc(lab) + '">' +
        icon(f.i, 'fig-i') + '<span class="fig-l">' + f.l + '</span><span class="fig-v num' + (String(figVal(f.k, val)).replace(/<small[^>]*>.*?<\/small>/g, '').length > (warn ? 4 : 5) ? ' long' : '') + '" data-roll="' + f.k + '">' + figVal(f.k, val) + '</span>' +
        '<span class="fig-d num">' + (sub ? esc(sub) : '&nbsp;') + '</span></button>';
    }).join('') + '</div>';
  }
  UI.figsStrip = figsStrip;
  function header() {
    var s = st(), se = CFG.seasons[s.season], wk = Math.min(s.week + 1, se.weeks);
    var goal = s.weekGoal && s.phase === 'week' ? s.weekGoal.t : '';
    return '<header class="top on-ground"><div class="co"><h1 class="co-name' + (String(s.setup.companyName).length > 16 ? ' long' : '') + '">' + esc(s.setup.companyName) + '</h1>' +
      (goal ? '<p class="co-meta co-goal">' + icon('flag') + '<span><span class="sr">This week’s goal: </span>' + esc(goal.replace(/^./, function (c) { return c.toUpperCase(); })) + '</span></p>' :
        '<p class="co-meta">' + esc(se.name) + ' <span aria-hidden="true">·</span> ' + esc(S.fmtDate(S.weekDate(s))) + '</p>') + '</div>' +
      '<div class="wk"><span class="wk-t">Week <b class="num">' + wk + '</b> of ' + se.weeks + '</span><span class="wk-bar" aria-hidden="true"><i style="width:' + Math.round(wk / se.weeks * 100) + '%"></i></span></div></header>';
  }
  UI.header = header;

  /* ---------- Who needs you ---------- */
  function queue() {
    var s = st(), w = S.waiting(s);
    var rest = s.inbox.filter(function (it) { return w.indexOf(it) < 0 && !it.read && !(it.welcome && s.played > 0); });
    return w.concat(rest);
  }
  UI.queue = queue;
  function whoLine(it) {
    if (it.kind === 'news') return { name: it.news.imagined ? 'Imagined news' : 'Real headline', role: it.news.imagined ? 'Fictional' : (it.news.src || 'News'), tile: 'news' };
    var c = H.castOf(it.who || 'system');
    if (!it.who || it.who === 'system') return { name: FM.GAME_NAME, role: '', tile: 'letter' };
    return { name: c.name, role: c.role };
  }
  UI.whoLine = whoLine;
  // A note titled with its sender's own name gets a real subject: the first sentence of what they wrote.
  function subject(it) {
    var t = String(it.title || '').trim();
    if (it.kind === 'news' || !it.who || it.who === 'system') return t;
    var nm = whoLine(it).name || '', low = t.toLowerCase();
    if (low !== nm.toLowerCase() && low !== H.first(nm).toLowerCase()) return t;
    var b = UI.sayOf ? UI.sayOf(it, H.castOf(it.who)) : String(it.body || '');
    b = b.replace(/^[A-Z][\w’'.-]*(?: [A-Z][\w’'.-]*)?:\s+/, '').trim();
    var m = b.match(/^[\s\S]*?[.!?…](?=\s|$)/), out = (m ? m[0] : b).trim();
    if (out.length > 70) out = out.slice(0, 66).replace(/[\s,;:]+\S*$/, '') + '…';
    return out || t;
  }
  UI.subject = subject;
  function tileFor(it) {
    var w = whoLine(it);
    if (w.tile) return '<span class="ph ph-icon">' + icon(w.tile) + '</span>';
    return H.portrait(it.who);
  }
  UI.tileFor = tileFor;
  // The sheet's first row: who needs you, and the one button that moves the game on.
  function personBar() {
    var s = st(), q = queue();
    if (!q.length) return '<div class="who who-empty"><p class="who-calm">Nobody needs you.<span>Plan the days, then end the week.</span></p></div>';
    var it = q[0], w = whoLine(it), need = it.need && it.opts.length && it.answered == null;
    var tag = it.kind === 'lifeline' ? 'Warning' : it.kind === 'finale' ? 'Season finale' : it.kind === 'offer' ? 'Term sheets' : need ? 'Needs you' : it.kind === 'news' ? 'News' : 'Note';
    return '<div class="who">' +
      '<button class="who-main" data-a="open" data-v="' + it.id + '" data-k="who-main" aria-label="' + esc(w.name + ': ' + subject(it) + '. ' + tag) + '">' + tileFor(it) +
      '<span class="who-txt"><span class="who-n">' + esc(w.name) + '</span>' +
      '<span class="who-t">' + (need ? '<i class="dot" aria-hidden="true"></i> ' : '') + esc(subject(it)) + '</span></span></button></div>';
  }

  /* ---------- The week ---------- */
  function actName(a) { return H.SHORT[a] || a; }
  function dayLabel(a, ot) { return a ? C.actions.filter(function (x) { return x.id === a; })[0].name : ot ? 'off' : 'free'; }
  function daysRow(ro) {
    var s = st(), noOt = s.noOtUntil > s.played;
    var cells = s.plan.slice(0, 5).map(function (a, i) {
      var lab = H.DAYS_L[i] + ': ' + dayLabel(a, false) + '. Change';
      return '<button class="day' + (a ? ' set' : ' empty') + (a === 'build' && s.dirty ? ' dirty' : '') + '" style="--i:' + i + '" data-a="day" data-v="' + i + '" data-k="day-' + i + '"' + (ro ? ' aria-disabled="true"' : '') + ' aria-label="' + esc(lab) + '">' +
        '<span class="day-n">' + H.DAYS[i] + '</span>' + icon(a ? FM.icons.day[a] : 'free', 'day-i') + '<span class="day-a">' + (a ? actName(a) : 'Free') + '</span></button>';
    }).join('');
    // The weekend is overtime: one quieter control instead of two more cells.
    var we = s.plan.slice(5, 7), weTxt = noOt ? 'Weekend locked' : !we[0] && !we[1] ? 'Weekend off' : 'Weekend: ' + we.map(function (a) { return a ? actName(a) : 'off'; }).join(', ');
    var weBtn = '<button class="weekend' + (we[0] || we[1] ? ' on' : '') + '" data-a="day" data-v="5" data-k="day-5"' + (ro || noOt ? ' aria-disabled="true"' : '') + ' aria-label="' + esc(weTxt + (noOt ? ', not allowed this month' : '. Overtime. Change')) + '">' + icon(noOt ? 'lock' : 'calendar') + '<span>' + esc(weTxt) + '</span></button>';
    var total = s.inbox.length, wait = S.waiting(s).length;
    var inb = '<button class="inbox-btn" data-a="inbox" data-k="inbox-all" aria-label="This week: ' + total + ' message' + (total === 1 ? '' : 's') + (wait ? ', ' + wait + ' waiting' : '') + '">' + icon('letter') +
      '<span>' + (total ? '<span class="num">' + total + '</span> message' + (total === 1 ? '' : 's') : 'No messages') + '</span></button>';
    return '<div class="days"><h2 class="sr">Your week</h2><div class="days-row" role="group" aria-label="Your week, Monday to Friday">' + cells + '</div>' +
      '<div class="days-f">' + weBtn + inb + '</div></div>';
  }
  UI.daysRow = daysRow;

  /* ---------- The office model ---------- */
  var STAFF = ['ml', 'sales', 'design', 'growth', 'ops', 'bea'];
  // A marker belongs to a person in the picture: Hana over Hana, a key hire over one of the desks. Anyone who is
  // not in the picture (investors, the press, family, the news) is reached from the person bar and the inbox.
  function anchorFor(x, who) {
    var an = (x && x.anchors) || {}, s0 = st();
    if (who === 'you') return an.you ? { n: 'you', p: an.you } : null;
    if (who === 'cto') return an.cto && (s0.cto === 'in' || s0.cto === 'part') ? { n: 'cto', p: an.cto } : null;
    var si = STAFF.indexOf(who);
    if (si < 0) return null;
    var hired = STAFF.filter(function (k) { return k === 'bea' ? s0.bea : s0.keys && s0.keys[k]; });
    var idx = hired.indexOf(who);
    if (idx < 0) return null;
    var pn = 'p' + (idx + 1);
    return an[pn] ? { n: pn, p: an[pn] } : null;
  }
  UI.anchorFor = anchorFor;
  function boxOf(x) { var b = x && x.box; return b && b.w > 0 && b.h > 0 ? b : { x: 0, y: 0, w: 1, h: 1 }; }
  function model(opt) {
    opt = opt || {};
    var s = st(), key = H.officeKey(), x = H.A().info(key);
    if (!x) return '<div class="model model-none"></div>';
    var hc = S.headcount(s), b = boxOf(x), ar = (b.w * (x.w || 1)) / (b.h * (x.h || 1));
    var alt = 'Your office, ' + CFG.officeNames[s.office].toLowerCase() + ', with ' + hc + (hc === 1 ? ' person' : ' people') + '.';
    var q = queue(), seen = {}, list = [];
    if (!opt.noMarks) q.forEach(function (it) {
      if (list.length >= 3 || it.kind === 'news') return;
      var a = anchorFor(x, it.who);
      if (!a || seen[a.n]) return;
      seen[a.n] = 1; list.push({ it: it, a: a });
    });
    var marks = list.map(function (m, n) {
      var it = m.it, a = m.a, w = whoLine(it), need = it.need && it.opts.length && it.answered == null;
      var lx = (a.p[0] - b.x) / b.w * 100, ly = (a.p[1] - b.y) / b.h * 100;
      return '<button class="mk' + (it === q[0] ? ' next' : '') + (need ? ' need' : '') + '" style="left:' + lx.toFixed(2) + '%;top:' + ly.toFixed(2) + '%" data-ax="' + lx.toFixed(2) + '" data-ay="' + ly.toFixed(2) + '" data-a="open" data-v="' + it.id + '" data-mk="' + it.id + '" data-k="mk-' + n + '" aria-label="' + esc(w.name + (need ? ' needs you' : ' left a message') + ': ' + subject(it)) + '">' +
        '<span class="mk-b">' + icon('talk') + '</span></button>';
    }).join('');
    var place = 'style="width:' + (100 / b.w).toFixed(3) + '%;left:' + (-b.x / b.w * 100).toFixed(3) + '%;top:' + (-b.y / b.h * 100).toFixed(3) + '%"';
    var prevX = ui.lastOffice && ui.lastOffice !== key && !H.reduced() ? H.A().info(ui.lastOffice) : null;
    var prev = prevX ? '<img class="model-img model-prev" src="' + esc(prevX.src) + '" alt="" ' + place + '>' : '';
    var settle = prev ? ' settle' : '';
    ui.lastOffice = key;
    var abs = x.src;
    try { abs = new root.URL(x.src, doc.baseURI).href; } catch (e) { /* keep relative */ }
    if (marks) H.after(spaceMarkers);
    return '<div class="model' + settle + '" style="--ar:' + ar.toFixed(4) + ';--mask:url(\'' + esc(abs) + '\')">' + prev +
      '<img class="model-img" src="' + esc(x.src) + '" alt="' + esc(alt) + '" decoding="async" ' + place + '>' +
      '<span class="sweep" aria-hidden="true" ' + place + '></span>' + marks + '</div>';
  }
  // Two people side by side: their markers lean apart by a few pixels at most, so each tip still points at its
  // own head. In a short room a marker may also drop a little to stay clear of the figures above it.
  // A marker that would have to move further than that is left out.
  var LEAN = 12, DROP = 16;
  function spaceMarkers() {
    var m = doc.querySelector('.s-game .model'), st0 = m && m.parentNode;
    if (!m || !m.offsetWidth) return;
    var W = m.offsetWidth, Hh = m.offsetHeight, sr = st0.getBoundingClientRect(), mr = m.getBoundingClientRect();
    var pts = Array.prototype.map.call(m.querySelectorAll('.mk'), function (el) {
      var x = parseFloat(el.getAttribute('data-ax')) / 100 * W, y = parseFloat(el.getAttribute('data-ay')) / 100 * Hh;
      return { el: el, x: x, y: y, x0: x, r: el.classList.contains('next') ? 23 : 20 };
    });
    var minX = sr.left - mr.left + 26, maxX = sr.right - mr.left - 26, minY = sr.top - mr.top + 56 + 8;
    var kept = [];
    pts.forEach(function (p) {
      if (p.x < minX - LEAN || p.x > maxX + LEAN || p.y < minY - DROP) { p.el.remove(); return; }
      p.x = Math.max(minX, Math.min(maxX, p.x)); p.y = Math.max(minY, p.y);
      var ok = true;
      kept.forEach(function (q) {
        if (!ok || Math.abs(q.y - p.y) >= 48) return;
        var need = q.r + p.r + 4 - Math.abs(p.x - q.x);
        if (need <= 0) return;
        var dir = p.x0 >= q.x0 ? 1 : -1, room = LEAN * 2 - Math.abs(p.x - p.x0) - Math.abs(q.x - q.x0);
        if (need > room) { ok = false; return; }
        p.x += dir * need / 2; q.x -= dir * need / 2;
      });
      if (!ok) { p.el.remove(); return; }
      kept.push(p);
    });
    kept.forEach(function (q) { q.el.style.left = (q.x / W * 100).toFixed(2) + '%'; q.el.style.top = (q.y / Hh * 100).toFixed(2) + '%'; });
  }
  UI.model = model;

  /* ---------- Continue ---------- */
  function cta() {
    var s = st(), w = S.waiting(s);
    if (s.phase === 'result' && !ui.advancing) return '<div class="cta"><button class="btn primary" data-a="showResult" data-k="cta"><span class="cta-l">See the week</span>' + icon('arrow') + '</button></div>';
    if (w.length) {
      // Always says who: "Answer Hana".
      var lab0 = w[0].kind === 'news' ? 'Read the news' : w[0].who && w[0].who !== 'system' && w[0].who !== 'you' ? 'Answer ' + H.first(H.castOf(w[0].who).name) : 'Open the note';
      return '<div class="cta"><button class="btn primary need" data-a="continue" data-k="cta"' + (w.length > 1 ? ' aria-label="' + esc(lab0 + ', then ' + (w.length - 1) + ' more') + '"' : '') + '><span class="cta-l">' + esc(lab0) + '</span>' + icon('arrow') + '</button></div>';
    }
    var free = s.plan.slice(0, 5).filter(function (x) { return !x; }).length;
    var last = s.week === CFG.seasons[s.season].weeks - 1;
    var lab = last ? 'End the season' : 'End week ' + (s.week + 1);
    return '<div class="cta"><button class="btn primary" data-a="continue" data-k="cta"' + (free ? ' aria-label="' + lab + ', ' + free + ' day' + (free > 1 ? 's' : '') + ' still free"' : '') + '><span class="cta-l">' + lab + '</span>' + icon('arrow') + '</button></div>';
  }
  UI.cta = cta;
  function nav() {
    var w = S.waiting(st()).length;
    var T = [['office', 'Office', 'office'], ['company', 'Company', 'company'], ['team', 'Team', 'team'], ['market', 'Market', 'league'], ['you', 'You', 'you']];
    return '<nav class="nav" aria-label="Game sections">' + T.map(function (t) {
      var on = ui.tab === t[0];
      return '<button class="tab' + (on ? ' on' : '') + '" data-a="tab" data-v="' + t[0] + '" data-k="tab-' + t[0] + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-i">' + icon(t[2]) + (t[0] === 'office' && w ? '<i class="dot" aria-hidden="true"></i>' : '') + '</span><span class="tab-l">' + t[1] + '</span>' +
        (t[0] === 'office' && w ? '<span class="sr">, ' + w + ' waiting</span>' : '') + '</button>';
    }).join('') + '</nav>';
  }
  UI.nav = nav;

  /* ---------- Game view ---------- */
  UI.views.game = function () {
    var tab = UI.tabs[ui.tab] ? ui.tab : 'office', inner;
    ui.tab = tab;
    if (tab === 'office') inner = '<section class="desk" aria-label="This week">' + personBar() + daysRow() + '<div class="desk-more">' + inboxList(true) + '</div></section>';
    else inner = '<main class="ledger" id="main" tabindex="-1">' + UI.tabs[tab]() + '</main>';
    var adv = ui.advancing ? ' advancing' : '';
    return '<section class="screen s-game t-' + tab + adv + (ui.enter === 'land' ? ' enter' : '') + '">' + header() + figsStrip() +
      '<div class="stage">' + model() + '</div>' +
      '<div class="panel"><div class="panel-body" data-scroll="tab-' + tab + '">' + inner + '</div><div class="panel-cta">' + cta() + '</div>' + nav() + '</div></section>';
  };
  UI.tabs = UI.tabs || {};
  UI.tabs.office = function () { return ''; };
  /* ---------- Inbox list ---------- */
  function inboxList(compact) {
    var s = st(), w = S.waiting(s);
    if (!s.inbox.length) return compact ? '' : '<p class="empty">Nothing yet this week.</p>';
    var rows = s.inbox.map(function (it) {
      var wl = whoLine(it), need = w.indexOf(it) >= 0;
      var state = need ? '<span class="st need"><i class="dot" aria-hidden="true"></i>Decision</span>' : it.answered != null ? '<span class="st done">Done</span>' : it.read ? '<span class="st">Read</span>' : '<span class="st new">New</span>';
      return '<li><button class="msg' + (need ? ' need' : '') + '" data-a="open" data-v="' + it.id + '" data-k="msg-' + it.id + '">' + tileFor(it) +
        '<span class="msg-txt"><span class="msg-n">' + esc(wl.name) + '</span><span class="msg-t">' + esc(subject(it)) + '</span></span>' + state + '</button></li>';
    }).join('');
    return (compact ? '<h2 class="h-s">This week</h2>' : '') + '<ul class="msgs">' + rows + '</ul>';
  }
  UI.inboxList = inboxList;
  UI.sheets.inbox = function () {
    var s = st();
    return '<div class="sh-head"><h2 id="sheetTitle" class="h-m">This week</h2><button class="round" data-a="close" aria-label="Close">' + icon('close') + '</button></div>' +
      '<p class="sh-sub">' + esc(CFG.seasons[s.season].name) + ', week ' + (s.week + 1) + '. Decisions first; notes and news can wait.</p>' + inboxList(false);
  };

  /* ---------- Day picker ---------- */
  UI.sheets.day = function (sh) {
    var s = st(), i = sh.i, cur = s.plan[i], noOt = s.noOtUntil > s.played;
    var nth = {};
    s.plan.forEach(function (a, j) { if (a && j !== i) nth[a] = (nth[a] || 0) + 1; });
    var f = H.founder();
    var rows = S.availableActions(s).map(function (a) {
      var n = nth[a.id] || 0, w = CFG.dayWeights[Math.min(n, 6)], on = cur === a.id;
      var meta = (a.attr ? a.attr + ' ' + f.a[a.attr] + ' · ' : '') + (n ? (n + 1) + (n === 1 ? 'nd' : n === 2 ? 'rd' : 'th') + ' day: ' : '') + Math.round(w * 100) + '%';
      return '<li><button class="act' + (on ? ' on' : '') + '" data-a="setDay" data-v="' + i + '|' + a.id + '" data-k="act-' + a.id + '" aria-pressed="' + on + '">' +
        '<span class="act-i">' + icon(FM.icons.day[a.id]) + '</span><span class="act-txt"><span class="act-n">' + esc(a.name) + '</span>' +
        '<span class="act-m num">' + esc(meta) + '</span><span class="act-b">' + esc(a.blurb) + (a.id === 'market' ? ' About ' + money(CFG.bal.marketCost[s.season]) + ' a day.' : '') + '</span></span>' +
        '<span class="act-c" aria-hidden="true">' + (on ? icon('check') : '') + '</span></button></li>';
    }).join('');
    rows += '<li><button class="act act-free' + (!cur ? ' on' : '') + '" data-a="setDay" data-v="' + i + '|" data-k="act-free" aria-pressed="' + !cur + '"><span class="act-i">' + icon(i >= 5 ? 'off' : 'free') + '</span><span class="act-txt"><span class="act-n">' + (i >= 5 ? 'Take the day off' : 'Leave it free') + '</span><span class="act-b">Nothing happens. That is the point.</span></span><span class="act-c" aria-hidden="true">' + (!cur ? icon('check') : '') + '</span></button></li>';
    var note = i >= 5 ? (noOt ? 'No overtime this month: doctor’s orders.' : 'Overtime. More gets done; it costs about ' + (s.setup.founder === 'hacker' ? (s.health >= 40 ? '4' : '12') : '7') + ' health a day.') :
      'The same action twice in a week works at 80%, then 55%.';
    var hasBuild = s.plan.indexOf('build') >= 0;
    var locked = C.actions.filter(function (a) { return !s.unlocked[a.id]; });
    var pv = i > 0 ? i - 1 : null, nx = i < 6 && !(i === 4 && noOt) ? i + 1 : null;
    var stepBtn = function (j, dir) {
      var lab = dir === 'prev' ? 'Previous day' : 'Next day';
      return j == null ? '<button class="round ds-step" aria-disabled="true" aria-label="' + lab + '" data-k="ds-' + dir + '">' + icon(dir === 'prev' ? 'back' : 'next') + '</button>' :
        '<button class="round ds-step" data-a="dayTab" data-v="' + j + '" data-k="ds-' + dir + '" aria-label="' + lab + ': ' + H.DAYS_L[j] + '">' + icon(dir === 'prev' ? 'back' : 'next') + '</button>';
    };
    return '<div class="sh-head ds-head"><div class="ds-title"><h2 id="sheetTitle" class="h-m">' + H.DAYS_L[i] + '</h2><p class="ds-now">' + (i >= 5 ? 'Overtime · ' : '') + esc(cur ? actName(cur) : i >= 5 ? 'Off' : 'Free') + '</p></div>' +
      '<div class="ds-steps">' + stepBtn(pv, 'prev') + stepBtn(nx, 'next') + '</div>' +
      '<button class="btn quiet small" data-a="close" data-k="day-done">Done</button></div>' +
      '<p class="sh-sub">' + esc(note) + '</p>' +
      '<ul class="acts" aria-label="What you do on ' + H.DAYS_L[i] + '">' + rows + '</ul>' +
      (hasBuild ? '<button class="switch" role="switch" aria-checked="' + !!s.dirty + '" data-a="dirty" data-k="dirty"><span class="sw-txt"><span class="sw-n">' + icon('dirty') + 'Ship it dirty</span><span class="sw-b">Builds 50% faster and adds tech debt.</span></span><span class="sw" aria-hidden="true"><i></i></span></button>' : '') +
      (locked.length ? '<p class="sh-foot">More actions open as the company grows: ' + esc(locked.map(function (a) { return a.name; }).join(', ')) + '.</p>' : '');
  };

  /* ---------- Figure: the cause ---------- */
  UI.sheets.figure = function (sh) {
    var s = st(), k = sh.k, v = H.figs(), c = S.costs(s), rev = s.arr / 52 * s.margin / 100, rw = v.rw;
    var f = FIG.filter(function (x) { return x.k === k; })[0];
    var big = k === 'rw' ? H.rwTxt(rw, true) : k === 'cash' || k === 'arr' ? money(v[k]) : Math.round(v[k]) + '<small>/100</small>';
    var lc = lastChange(k === 'rw' ? 'cash' : k), lines = '';
    function row(a, b, cls) { return '<div class="row"><span>' + a + '</span><b class="num ' + (cls || '') + '">' + b + '</b></div>'; }
    var why = '';
    if (k === 'cash') {
      why = 'What is in the bank, less any unpaid bills.';
      lines = row('Gross profit a week', '+' + money(rev)) + row('Living costs', '−' + money(c.living)) + (c.payroll ? row('Payroll', '−' + money(c.payroll)) : '') + (c.office ? row('Office', '−' + money(c.office)) : '') +
        row('Compute and tools', '−' + money(c.compute + c.tools)) + row('Net a week', H.signMoney(rev - c.total), rev - c.total >= 0 ? 'good' : 'bad') + (s.owed > 0 ? row('Unpaid bills', money(s.owed), 'bad') : '');
    } else if (k === 'rw') {
      why = S.defaultAlive(s) ? 'Default alive: at this rate, revenue overtakes costs before the money runs out.' : 'Default dead: at this rate, the money runs out before revenue catches up. That is a forecast, not a verdict.';
      lines = row('Cash', money(v.cash)) + row('Net a week', H.signMoney(rev - c.total), rev - c.total >= 0 ? 'good' : 'bad') + row('Forecast', S.defaultAlive(s) ? 'Default alive' : 'Default dead', S.defaultAlive(s) ? 'good' : 'bad');
    } else if (k === 'arr') {
      var g = H.wkGrowth();
      why = 'Annual recurring revenue: what customers pay in a year, at this week’s rate.';
      lines = row('Growth last week', g == null ? 'New season' : H.pct(g, 1)) + row('Gross margin', Math.round(s.margin) + '%') + row('Product-market fit', H.fitTxt());
    } else if (k === 'health') {
      why = s.health < 30 ? 'Low health makes every day less effective and every choice riskier.' : 'Overtime costs health. At zero you collapse; a second collapse ends the run.';
      lines = row('Lowest so far', Math.round(s.stats.healthLow) + '/100') + row('Overtime days', String(s.stats.overtime || 0));
    } else {
      why = 'At zero you walk away. Progress and rest lift it.';
      lines = row('Friendships', Math.round(s.friends) + '/100') + row('Bond with Hana', s.cto === 'gone' ? 'Gone' : Math.round(s.bond) + '/100');
    }
    var lastLine = lc && lc.d ? '<p class="fg-last"><b class="num ' + (H.good(lc) ? 'good' : 'bad') + '">' + esc(H.changeVal(lc)) + '</b> last week: ' + esc(lc.text) + '</p>' : '<p class="fg-last muted">No change from last week yet.</p>';
    return '<div class="sh-head"><h2 id="sheetTitle" class="h-m">' + icon(f.i) + f.l + '</h2><button class="round" data-a="close" aria-label="Close">' + icon('close') + '</button></div>' +
      '<p class="fg-big num">' + big + '</p>' + lastLine + '<p class="fg-why">' + esc(why) + '</p><div class="rows">' + lines + '</div>' +
      '<button class="btn quiet" data-a="tab" data-v="company" data-k="fig-more">All company numbers' + icon('arrow') + '</button>';
  };

  /* ---------- Week report ---------- */
  function weight(c) {
    var s = st();
    var w = { fit: 3, product: 1.2, morale: 1.4, health: 1.4, churn: 6, pipe: 0.5, hype: 0.4, debt: 0.8, moat: 0.8, bond: 1.5, trust: 0.8 }[c.k] || 0.6;
    if (c.k === 'churn') return 3 + w * Math.abs(c.d) * 100;
    return Math.abs(c.d || 0) * w + (c.k === 'health' && s.health < 40 ? 6 : 0) + (c.k === 'morale' && s.morale < 45 ? 5 : 0);
  }
  function changeRow(c) {
    var tone = c.k === 'churn' ? 'bad' : H.good(c) ? 'good' : 'bad';
    return '<li class="chg ' + tone + '"><span class="chg-k">' + esc(H.LABEL[c.k] || c.k) + '<span class="chg-c">' + esc(c.text) + '</span></span><b class="num">' + esc(H.changeVal(c)) + '</b></li>';
  }
  UI.changeRow = changeRow;
  UI.sheets.result = function () {
    var s = st(), R = s.lastResult;
    if (!R) return '';
    var after = s.after;
    var btn = after === 'review' ? 'Season review' : after === 'ended' || after === 'ipo' ? 'See how it ends' : 'Next week';
    var dc = R.changes.filter(function (c) { return c.k === 'cash'; })[0], da = R.changes.filter(function (c) { return c.k === 'arr'; })[0];
    var rw = S.runway(s);
    function big(l, v, d, tone) { return '<div class="b3"><span class="b3-l">' + l + '</span><span class="b3-v num">' + v + '</span><span class="b3-d num ' + (tone || '') + '">' + (d || '&nbsp;') + '</span></div>'; }
    var h = '<div class="sh-head"><div><p class="sh-kick">' + esc(CFG.seasons[R.season].name) + '</p><h2 id="sheetTitle" class="h-l">Week ' + (R.week + 1 - (R.season ? sumWeeks(R.season) : 0)) + '</h2></div><p class="sh-date num">' + esc(S.fmtRange(R.date, R.date + 6 * 864e5)) + '</p></div>';
    h += '<div class="big3">' + big('Cash', money(s.cash - s.owed), dc && dc.d ? H.signMoney(dc.d) : '', dc && dc.d >= 0 ? 'good' : 'bad') +
      big('ARR', money(s.arr), da && da.d ? H.signMoney(da.d) : '', da && da.d >= 0 ? 'good' : 'bad') +
      big('Runway', H.rwTxt(rw), S.defaultAlive(s) ? 'Default alive' : 'Default dead', S.defaultAlive(s) ? 'good' : 'bad') + '</div>';
    if (R.goal) h += '<p class="goal-res ' + (R.goal.met ? 'good' : R.goal.near ? 'near' : 'bad') + '">' + icon(R.goal.met ? 'check' : 'cross') + '<span><b>' + (R.goal.met ? 'Goal met.' : R.goal.near ? 'So close.' : 'Goal missed.') + '</b> ' + esc(String(R.goal.text || '').replace(/^./, function (c) { return c.toUpperCase(); })) + '</span></p>';
    var ranked = R.changes.filter(function (c) { return c.k !== 'cash' && c.k !== 'arr'; }).map(function (c, i) { return { c: c, w: weight(c), i: i }; })
      .sort(function (a, b) { return b.w - a.w || a.i - b.i; });
    var top = ranked.slice(0, 3).map(function (x) { return x.c; }), rest = ranked.slice(3).map(function (x) { return x.c; });
    var moneyLines = R.changes.filter(function (c) { return c.k === 'cash' || c.k === 'arr'; });
    var notes = R.notes || [];
    h += '<h3 class="h-s">What moved</h3><ul class="chgs">' + (top.length ? top.map(changeRow).join('') : '<li class="chg"><span class="chg-k">A quiet week<span class="chg-c">Nothing else moved enough to mention.</span></span></li>') + '</ul>';
    notes.slice(0, 2).forEach(function (n) { h += '<p class="note">' + icon('letter') + '<span>' + esc(n) + '</span></p>'; });
    var extra = moneyLines.concat(rest), more = notes.slice(2);
    if (extra.length || more.length) {
      h += '<details class="more"><summary data-k="more-chg">All changes <span class="num">(' + (extra.length + more.length) + ')</span>' + icon('down') + '</summary><ul class="chgs">' + extra.map(changeRow).join('') + '</ul>' +
        more.map(function (n) { return '<p class="note">' + icon('letter') + '<span>' + esc(n) + '</span></p>'; }).join('') + '</details>';
    }
    (R.lessons || []).forEach(function (id) {
      var l = C.handbook.filter(function (x) { return x.id === id; })[0];
      if (l) h += '<p class="lesson-new">' + icon('book') + '<span><b>New in your Handbook</b> ' + esc(l.t) + '</span></p>';
    });
    h += '<div class="sh-cta"><button class="btn primary" data-a="ackResult" data-k="ack">' + btn + icon('arrow') + '</button></div>';
    return h;
  };
  function sumWeeks(si) { var n = 0; for (var i = 0; i < si; i++) n += CFG.seasons[i].weeks; return n; }

  /* ---------- Motion: the week advances ---------- */
  function rollFigures(prev) {
    var now = H.figs(), els = doc.querySelectorAll('[data-roll]'), dur = 900, t0 = null;
    Array.prototype.forEach.call(els, function (el) {
      var k = el.getAttribute('data-roll'), a = prev[k], b = now[k];
      if (!isFinite(a) || !isFinite(b) || a === b) return;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3), x = a + (b - a) * e;
        if (!el.isConnected) return;
        el.innerHTML = figVal(k, x);
        if (p < 1) root.requestAnimationFrame(step);
      }
      el.innerHTML = figVal(k, a);
      setTimeout(function () { root.requestAnimationFrame(step); }, 820);
    });
  }
  var advTimer = null;
  function finishAdvance() {
    clearTimeout(advTimer); advTimer = null;
    if (!ui.advancing) return;
    ui.advancing = null;
    ui.sheet = { type: 'result' }; ui.enter = 'sheet';
    H.snd('paper', { gain: 0.7 });
    UI.render({ top: 'sheet-result', focus: '#sheet' });
    var s = st(), R = s.lastResult;
    if (R) H.announce('Week ' + (R.week + 1) + ' done. Cash ' + money(s.cash - s.owed) + ', ARR ' + money(s.arr) + '.');
  }
  UI.finishAdvance = finishAdvance;
  UI.act['continue'] = function () {
    var s = st(), w = S.waiting(s);
    if (w.length) { UI.act.open(w[0].id); return; }
    var prev = H.figs();
    var R = S.endWeek(s);
    if (!R) return;
    UI.saveGame();
    ui.forecast = null;
    H.snd('week-advance');
    var dc = R.changes.filter(function (c) { return c.k === 'arr'; })[0];
    if (dc && dc.d > 0) H.snd('money-in', { delay: 0.9, gain: 0.6 });
    if (ui.tab !== 'office' || H.reduced()) { ui.sheet = { type: 'result' }; ui.enter = 'sheet'; UI.render({ top: 'sheet-result', focus: '#sheet' }); return; }
    ui.advancing = { prev: prev };
    ui.sheet = null;
    UI.render();
    rollFigures(prev);
    advTimer = setTimeout(finishAdvance, 2100);
  };
  UI.act.showResult = function () { ui.sheet = { type: 'result' }; ui.enter = 'sheet'; UI.render({ focus: '#sheet' }); };
  UI.act.ackResult = function () {
    var s = st();
    S.ackResult(s); ui.sheet = null; ui.forecast = null;
    if (s.phase === 'week') ui.tab = 'office';
    if (s.phase === 'ipo') ui.ipoStage = 'bell';
    UI.saveGame();
    if (s.phase === 'review') H.snd('season-turn', { gain: 0.8 });
    UI.render({ top: true, focus: s.phase === 'week' ? '[data-k="cta"]' : 'h1, h2' });
    if (s.phase === 'week') {
      var q = queue();
      if (q.length) H.snd('message', { gain: 0.6, delay: 0.25 });
      if (q.some(function (it) { return it.kind === 'lifeline'; })) H.snd('bad-news', { delay: 0.4 });
    }
  };
  // Any tap during the week's motion finishes it at once.
  UI.skipMotion = function (ev) {
    if (ui.advancing) { if (ev && ev.preventDefault) ev.preventDefault(); finishAdvance(); return true; }
    if (ui.zooming) { if (ev && ev.preventDefault) ev.preventDefault(); ui.zooming(); return true; }
    return false;
  };

  /* ---------- Motion: from the model into the painting ---------- */
  UI.act.open = function (id) {
    var s = st(), it = H.itemById(id);
    if (!it) return;
    var go = function () {
      ui.zooming = null;
      ui.scene = id; ui.sheet = null; ui.enter = 'scene'; ui.react = null;
      if (!it.read) { it.read = true; UI.saveGame(); }
      H.snd(it.kind === 'news' ? 'paper' : 'message', { gain: 0.7 });
      UI.render({ top: 'scene', focus: '#sceneTitle' });
    };
    var app = doc.getElementById('app');
    var m = app && app.querySelector('.s-game .model');
    if (m && !m.offsetParent) m = null;
    var mk = app && app.querySelector('[data-mk="' + id + '"]');
    if (!m || H.reduced() || ui.sheet) { go(); return; }
    var mr = m.getBoundingClientRect(), r = mk ? mk.getBoundingClientRect() : null;
    var ox = r ? ((r.left + r.width / 2 - mr.left) / mr.width * 100) : 50, oy = r ? ((r.top + r.height - mr.top) / mr.height * 100) : 45;
    m.style.transformOrigin = ox.toFixed(1) + '% ' + oy.toFixed(1) + '%';
    var screen = app.querySelector('.s-game');
    if (screen) screen.classList.add('zooming');
    var t = setTimeout(go, 520);
    ui.zooming = function () { clearTimeout(t); go(); };
  };

  /* ---------- Actions ---------- */
  UI.act.tab = function (v) {
    ui.tab = v; ui.confirmQuit = false; ui.sheet = null;
    UI.render({ top: 'tab-' + v, focus: v === 'office' ? '[data-k="tab-office"]' : '#main' });
  };
  UI.act.inbox = function () { UI.openSheet({ type: 'inbox' }); };
  UI.act.fig = function (v) { UI.openSheet({ type: 'figure', k: v }); };
  UI.act.day = function (v) { UI.openSheet({ type: 'day', i: Number(v) }, { focus: '.act.on, .act' }); };
  UI.act.dayTab = function (v) { var was = ui.sheet && ui.sheet.i; ui.sheet = { type: 'day', i: Number(v) }; UI.render({ focus: Number(v) > was ? '[data-k="ds-next"], [data-k="ds-prev"]' : '[data-k="ds-prev"], [data-k="ds-next"]' }); };
  UI.act.setDay = function (v) {
    var s = st(), p = v.split('|'), i = Number(p[0]), plan = s.plan.slice();
    plan[i] = p[1] || null;
    S.setPlan(s, plan);
    if (s.plan.indexOf('build') < 0) s.dirty = false;
    UI.saveGame();
    H.snd('place-day');
    // Move on to the next day, so a week can be planned in five taps.
    var noOt = s.noOtUntil > s.played;
    var next = i < 4 ? i + 1 : i;
    if (i === 4 || i === 6 || (i === 5 && noOt)) next = i;
    if (i === 5 && !noOt) next = 6;
    ui.sheet = { type: 'day', i: next };
    // Focus lands on the new day's current choice, so the next pick is one key away.
    UI.render({ focus: '[data-k="act-' + ((next !== i ? s.plan[next] : p[1]) || 'free') + '"]' });
  };
  UI.act.dirty = function () { var s = st(); s.dirty = !s.dirty; UI.saveGame(); UI.render({ focus: '[data-k="dirty"]' }); };
})(typeof window !== 'undefined' ? window : globalThis);
