/* Founder Mode: the ledger. Company, team, market and you: numbers, hairlines, no pictures but faces. */
(function (root) {
  'use strict';
  var FM = root.FM, S = FM.sim, C = FM.content, CFG = FM.config, UI = FM.ui, H = UI.h;
  var ui = UI.ui;
  var esc = H.esc, money = H.money, icon = H.icon, pct = H.pct;
  function st() { return UI.st(); }

  function sec(title, aside, body, id) {
    return '<section class="lg-sec"' + (id ? ' id="' + id + '"' : '') + '><div class="lg-h"><h2 class="h-s">' + title + '</h2>' + (aside ? '<span class="lg-aside">' + aside + '</span>' : '') + '</div>' + body + '</section>';
  }
  function row(k, v, cls) { return '<div class="row"><span>' + k + '</span><b class="num ' + (cls || '') + '">' + v + '</b></div>'; }
  function meter(k, v, o) {
    o = o || {};
    var bad = o.inverse ? v > 60 : v < 30;
    return '<div class="meter' + (bad ? ' bad' : '') + '"><div class="meter-top"><span>' + esc(k) + '</span><b class="num">' + (o.text || Math.round(v)) + '</b></div>' +
      '<span class="track" aria-hidden="true"><i style="width:' + H.clamp(v, 0, 100) + '%"></i></span>' + (o.help ? '<p class="fine">' + esc(o.help) + '</p>' : '') + '</div>';
  }
  function big(v, sub, cls) { return '<p class="lg-big num ' + (cls || '') + '">' + v + (sub ? '<small>' + sub + '</small>' : '') + '</p>'; }
  function goalLine(lbl, g) {
    return '<div class="goal"><div class="goal-top"><span class="goal-k">' + lbl + '</span><span class="goal-t">' + esc(g.t) + '</span></div>' +
      '<span class="track" aria-hidden="true"><i style="width:' + Math.round(g.p * 100) + '%"></i></span><p class="fine">' + esc(g.line) + '</p></div>';
  }
  UI.goalLine = goalLine;
  function spark(hist) {
    var h = hist.slice(-16);
    if (h.length < 2) return '<p class="fine">The line fills in as the weeks go by.</p>';
    var mx = Math.max.apply(null, h) || 1, w = 320, Ht = 72;
    var pts = h.map(function (v, i) { return [(i / (h.length - 1) * w), (Ht - v / mx * (Ht - 8) - 4)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    var last = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + Ht + '" preserveAspectRatio="none" role="img" aria-label="ARR over the last ' + h.length + ' weeks, from ' + esc(money(h[0])) + ' to ' + esc(money(h[h.length - 1])) + '">' +
      '<path d="M0 ' + (Ht - 0.5) + 'H' + w + '" class="base"/><path d="' + d + '" class="line"/><circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="3.5" class="dot"/></svg>';
  }
  UI.spark = spark;
  function pipsRow(label, v) {
    return '<div class="pips-row"><span>' + label + '</span><span class="pips" role="img" aria-label="' + v + ' of 5">' + [1, 2, 3, 4, 5].map(function (k) { return '<i class="' + (k <= v ? 'on' : '') + '"></i>'; }).join('') + '</span></div>';
  }
  UI.pipsRow = pipsRow;
  function hofList(list) {
    return '<ol class="hof">' + list.map(function (h, i) {
      return '<li><span class="hof-n num">' + (i + 1) + '</span><span class="hof-c"><b>' + esc(h.company) + '</b><span>' + esc(h.title) + ' · ' + esc(H.endingWord(h.type)) + '</span></span><b class="num">' + esc(money(h.score)) + '</b></li>';
    }).join('') + '</ol>';
  }
  UI.hofList = hofList;
  function league(n) {
    var rows = S.leagueTable(st()).slice(0, n);
    return '<ol class="league" aria-label="League table by estimated value">' + rows.map(function (r) {
      var d = r.d, dir = Math.abs(d) < 0.005 ? 'flat' : d > 0 ? 'up' : 'down';
      return '<li class="' + (r.you ? 'you' : '') + (r.dead ? ' dead' : '') + '"><span class="lg-rank num">' + r.rank + '</span><span class="lg-name">' + esc(r.name) +
        (r.you ? '<em>You</em>' : '') + (r.rival && !r.dead ? '<em class="rival">Rival</em>' : '') + '</span><b class="num">' + (r.dead ? 'Closed' : esc(money(r.v))) + '</b>' +
        '<span class="lg-d ' + dir + '" aria-label="' + (dir === 'flat' ? 'flat this week' : dir + ' this week') + '">' + (dir === 'flat' ? '<i class="flatline"></i>' : icon(dir)) + '</span></li>';
    }).join('') + '</ol>';
  }
  UI.league = league;
  function radioRows(list, cur, act) {
    return '<div class="radios" role="radiogroup">' + list.map(function (o) {
      var on = String(cur) === String(o.id);
      return '<button class="radio' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-a="' + act + '" data-v="' + o.id + '" data-k="' + act + '-' + o.id + '"><span class="rd" aria-hidden="true"></span><span class="radio-txt"><b>' + esc(o.name) + '</b><span>' + esc(o.blurb) + '</span></span>' + (o.aside ? '<span class="radio-aside num">' + esc(o.aside) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  UI.radioRows = radioRows;

  /* ---------- Company ---------- */
  function company() {
    var s = st(), c = S.costs(s), rw = S.runway(s), alive = S.defaultAlive(s), rev = s.arr / 52 * s.margin / 100, g = H.wkGrowth();
    var h = '<h1 class="lg-title">Company</h1>';
    h += sec('Goals', '', goalLine('This season', S.seasonGoal(s)) + goalLine('The run', S.runGoal(s)));
    h += sec('Revenue', 'ARR', big(esc(money(s.arr)), g != null && s.arr > 0 ? (g >= 0 ? '+' : '−') + Math.abs(g * 100).toFixed(1) + '% last week' : '') + spark(s.arrHist) +
      '<div class="rows">' + row('Growth last week', g == null ? 'New season' : pct(g, 1)) + row('Gross margin, after AI costs', Math.round(s.margin) + '%') + '</div>');
    var bm = S.burnMultiple(s);
    h += sec('Cash', alive ? 'Default alive' : 'Default dead', big(esc(money(s.cash - s.owed)), H.rwTxt(rw, true) + (isFinite(rw) ? ' of runway' : ''), (s.cash - s.owed) <= 0 ? 'bad' : '') +
      '<div class="rows">' + row('In the bank', esc(money(s.cash))) + (s.owed > 0 ? row('Unpaid bills', esc(money(s.owed)), 'bad') : '') +
      row('Gross profit a week', '+' + esc(money(rev))) + row('Living costs, founders', '−' + esc(money(c.living))) + row('Payroll', '−' + esc(money(c.payroll))) +
      row('Office', '−' + esc(money(c.office))) + row('Compute and tools', '−' + esc(money(c.compute + c.tools))) +
      row('Net a week', esc(H.signMoney(rev - c.total)), rev - c.total >= 0 ? 'good' : 'bad') +
      row('Burn multiple', bm == null || (s.season > 0 && s.week < 5) ? 'Not yet' : !isFinite(bm) ? 'No growth' : bm === 0 ? 'Not burning' : bm.toFixed(1) + '×') + '</div>' +
      '<p class="fine">Default alive means revenue would overtake costs before the money runs out, if nothing else changed.</p>');
    var fr = S.fitRange(s);
    h += sec('Product', '', meter('Product quality', s.product) +
      '<div class="meter"><div class="meter-top"><span>Product-market fit, a range until you know</span><b class="num">' + H.fitTxt() + '</b></div>' + UI.rangeBar(fr, 100, 'Fit between ' + fr[0] + ' and ' + fr[1] + ' out of 100') + '</div>' +
      meter('Tech debt', s.debt, { inverse: true }) + meter('Moat', s.moat) +
      '<div class="rows">' + row('Hype, attention', Math.round(s.hype)) + row('Investor trust', Math.round(s.trust)) + row('Reputation', Math.round(s.rep)) + '</div>' +
      '<p class="fine">Hype brings sign-ups; trust keeps investors. High hype with low trust is how scandals start.</p>');
    var fund = meter('Investor pipeline', s.pipe, { text: Math.round(s.pipe) + '<small>/100</small>', help: 'Term sheets arrive at 100. Only Raise days move it.' });
    if (s.roundHist.length) {
      fund += '<table class="tbl"><thead><tr><th scope="col">Round</th><th scope="col" class="r">Raised</th><th scope="col" class="r">Valued at</th></tr></thead><tbody>' + s.roundHist.map(function (r) {
        return '<tr><th scope="row">' + esc(r.name) + (r.pref >= 2 ? ' <span class="flag">2× pref</span>' : '') + '</th><td class="r num">' + esc(money(r.amount)) + '</td><td class="r num">' + esc(money(r.post)) + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    var own = [['You', s.cap.you], [H.first(H.castOf('cto').name), s.cap.cto], ['Staff option pool', s.cap.pool]];
    if (s.cap.acc) own.push(['Accelerator', s.cap.acc]);
    s.cap.inv.forEach(function (i) { own.push([i.name.split(' (')[0] + ', ' + i.round, i.pct]); });
    fund += '<h3 class="h-xs">Who owns the company</h3><div class="own" role="img" aria-label="Ownership">' + own.map(function (r, i) { return '<i class="o' + Math.min(i, 4) + '" style="flex:' + Math.max(0.001, r[1]) + '"></i>'; }).join('') + '</div>' +
      '<div class="rows">' + own.map(function (r, i) { return row('<i class="key o' + Math.min(i, 4) + '" aria-hidden="true"></i>' + esc(r[0]), pct(r[1], 1)); }).join('') + '</div>';
    h += sec('Funding', s.roundHist.length ? s.roundHist.length + (s.roundHist.length > 1 ? ' rounds' : ' round') : 'None yet', fund);
    h += sec('Office', '', '<div class="rows">' + row('Where you work', esc(CFG.officeNames[s.office])) + row('People', String(S.headcount(s))) + '</div>');
    return h;
  }

  /* ---------- Team ---------- */
  function person(who, title, lines, extra) {
    return '<div class="person">' + H.portrait(who, 'ph-l') + '<div class="person-txt"><p class="person-n">' + esc(title) + '</p>' + lines.map(function (l) { return '<p class="person-l">' + l + '</p>'; }).join('') + (extra || '') + '</div></div>';
  }
  function team() {
    var s = st(), hc = S.headcount(s);
    var h = '<h1 class="lg-title">Team <span class="num">' + hc + '</span></h1>';
    var cto = H.castOf('cto');
    var ctoTxt = { in: 'Full time', part: 'Part time', advisor: 'Advisor', gone: 'Left the company' }[s.cto];
    h += sec('Co-founder', '', person('cto', cto.name, [esc(cto.role) + ' · ' + esc(ctoTxt) + ' · owns ' + pct(s.cap.cto, 1)], s.cto !== 'gone' ? meter('Bond', s.bond) : ''));
    var keys = S.KEY_ROLES.filter(function (r) { return s.keys[r]; });
    var kh = keys.length ? keys.map(function (r) {
      var k = s.keys[r], c = C.cast[r], rr = S.ratingRange(k), tr = C.keyHires[r].traits.filter(function (t) { return t.id === k.trait; })[0];
      return person(r, c.name, [esc(c.role) + ' · rated <span class="num">' + (rr[0] === rr[1] ? rr[0] : rr[0] + '–' + rr[1]) + '</span>/20 · <span class="num">' + esc(money(k.salary)) + '</span> a year',
        k.known && tr ? '<b>' + esc(tr.name) + '.</b> ' + esc(tr.text) : 'You will learn their quirks in a few weeks.'], meter('Morale', k.morale));
    }).join('') : '<p class="empty">No key hires yet. ' + (s.unlocked.hire ? 'Plan a Hire day to find candidates.' : 'Hiring opens once there is money for it.') + '</p>';
    h += sec('Key hires', '<span class="num">' + keys.length + '</span> of 5', kh);
    var cands = Object.keys(s.cand).filter(function (r) { return !s.cand[r].passed; });
    if (cands.length) {
      h += sec('Candidates', '', cands.map(function (r) {
        var cd = s.cand[r], rr = S.ratingRange(cd), it = s.inbox.filter(function (x) { return x.ev === 'cand-' + r && x.answered == null; })[0];
        return person(r, C.cast[r].name, [esc(C.cast[r].role) + ' · rated <span class="num">' + rr[0] + '–' + rr[1] + '</span>/20'],
          UI.rangeBar(rr, 20, 'Rated between ' + rr[0] + ' and ' + rr[1] + ' out of 20') + (it ? '<button class="btn small" data-a="open" data-v="' + it.id + '" data-k="cand-' + r + '">Decide</button>' : '<p class="fine">Plan a Hire day to meet them again.</p>'));
      }).join(''));
    }
    var staff = s.counts.eng + s.counts.sales + s.counts.ops + s.counts.growth;
    h += sec('Everyone else', '', '<div class="rows">' + row('Engineers', s.counts.eng) + row('Sellers', s.counts.sales) + row('Operations', s.counts.ops) + row('Marketing', s.counts.growth) +
      (s.bea ? row(esc(H.castOf('bea').name) + (s.bea === 2 ? ', promoted' : ', intern'), '1') : '') + '</div>' +
      '<p class="fine">' + (staff ? 'Staff join during the breaks between seasons, following the hiring plan you choose.' : 'Most of the team joins during the breaks between seasons, following the hiring plan you choose.') + '</p>');
    return h;
  }

  /* ---------- Market ---------- */
  function market() {
    var s = st(), sp = S.spaceOf(s), pp = S.pips(s);
    var h = '<h1 class="lg-title">Market</h1>';
    h += sec('League table', 'Estimated value', league(12));
    h += sec('Your market', '', '<p class="lg-lead"><b>' + esc(sp.name) + '.</b> ' + esc(S.productOf(s).name) + '</p>' +
      '<div class="pips-grid">' + pipsRow('Cost', pp.cost) + pipsRow('Competition', pp.comp) + pipsRow('Speed', pp.speed) + pipsRow('Upside', pp.up) + '</div>' +
      '<p class="fine">Incumbents: ' + esc(sp.incumbents) + '. Real companies, named only as the market you walk into.</p>');
    var tate = H.castOf('tate'), ingrid = H.castOf('ingrid');
    h += sec('Rivals', '', person('tate', tate.name + ', ' + C.rivalCo, [(s.rival.alive ? (s.rival.weak ? 'Wobbling after a stadium sponsorship.' : 'Launched first, raised more, posts daily.') : 'Shut down.') + ' Relationship <span class="num">' + H.signNum(s.rel.tate || 0) + '</span>.']) +
      person('ingrid', ingrid.name + ', ' + C.giant, ['The giant. Ships features for free inside a suite. ' + (s.flags.giantNews ? 'Watching your market now.' : 'Not looking your way, yet.')]));
    var seen = C.news.filter(function (n) { return s.newsSeen[n.id]; }).map(function (n) { return { n: n, im: false }; })
      .concat(C.imagined.filter(function (n) { return s.newsSeen[n.id]; }).map(function (n) { return { n: n, im: true }; }))
      .sort(function (a, b) { return S.utc(b.n.d) - S.utc(a.n.d); });
    h += sec('News', '<span class="num">' + seen.length + '</span> so far', seen.length ? seen.map(function (x) { return UI.newsCard(x.n, x.im); }).join('') : '<p class="empty">Headlines arrive as the weeks pass.</p>');
    return h;
  }

  /* ---------- You ---------- */
  function you() {
    var s = st(), f = H.founder();
    var h = '<h1 class="lg-title">You</h1>';
    h += '<div class="person you-head">' + H.portrait('you', 'ph-xl') + '<div class="person-txt"><p class="person-n">' + esc(s.setup.founderName) + '</p><p class="person-l">' + esc(f.name) + '</p><p class="person-l"><b>' + esc(f.trait) + '.</b> ' + esc(f.traitText) + '</p></div></div>';
    h += '<dl class="attrs">' + C.attrs.map(function (k) { return '<div><dt>' + k + '</dt><dd class="num">' + f.a[k] + '</dd></div>'; }).join('') + '</dl><p class="fine">Attributes are out of 20. They shift the odds on choices and how much each day achieves.</p>';
    h += sec('How you are', '', meter('Health', s.health, { help: s.health < 30 ? 'Low health makes every day less effective and every choice riskier.' : 'Overtime costs health. At zero you collapse; a second collapse ends the run.' }) +
      meter('Morale', s.morale, { help: 'At zero you walk away. Progress and rest lift it.' }) +
      meter('Friendships', s.friends, { help: 'Nobody in a pitch meeting asks about these. They matter anyway.' }) +
      '<div class="rows">' + row('You own', pct(s.cap.you, 1)) + row('Taken home so far', esc(money(s.personal))) + '</div>');
    h += sec('Home', '<span class="num">' + esc(money(CFG.lifestyles[s.lifestyle].month)) + '</span> a month', radioRows(Object.keys(CFG.lifestyles).map(function (k) {
      var L = CFG.lifestyles[k]; return { id: k, name: L.name, blurb: L.blurb, aside: money(L.month, true) + '/mo' };
    }), s.lifestyle, 'life'));
    if (s.rounds > 0) h += sec('Founder salary', 'For you and ' + esc(H.first(H.castOf('cto').name)), radioRows(CFG.salaries, s.salary, 'salary'));
    h += handbook(false);
    var hof = UI.store.get(UI.KEY.hof) || [];
    if (hof.length) h += sec('Hall of fame', 'On this device', hofList(hof.slice(0, 5)));
    h += sec('Settings', '', switchRow('Music', !UI.meta.settings.musicOff, 'musicSw') + switchRow('Sound', !UI.meta.settings.mute, 'soundSw') + switchRow('Reduce motion', !!UI.meta.settings.reduce, 'reduce') +
      '<p class="fine">Run seed <span class="num">' + s.seed + '</span>' + (s.daily ? ', daily run' : '') + '. ' + (UI.store.ok ? 'Progress saves on this device at the start of each week.' : 'Saving is off in this browser, so a run lasts until you close the page.') + '</p>' +
      (ui.confirmQuit ? '<div class="confirm" role="group" aria-label="Abandon this run?"><p>Abandon this run? It will not count.</p><div class="btns"><button class="btn danger small" data-a="quitYes" data-k="quitYes">Abandon it</button><button class="btn quiet small" data-a="quitNo" data-k="quitNo">Keep playing</button></div></div>' :
        '<button class="btn quiet small" data-a="quit" data-k="quit">Abandon this run</button>'));
    return h;
  }
  function switchRow(label, on, act) {
    return '<button class="switch" role="switch" aria-checked="' + on + '" data-a="' + act + '" data-k="sw-' + act + '"><span class="sw-txt"><span class="sw-n">' + esc(label) + '</span></span><span class="sw" aria-hidden="true"><i></i></span></button>';
  }
  function handbook(standalone) {
    var s = st(), meta = UI.meta;
    var known = s ? Object.keys(s.lessons).length : 0, ever = Object.keys(meta.lessons).length;
    var list = '<ol class="lessons">' + C.handbook.map(function (l, i) {
      var open = (s && s.lessons[l.id]) || meta.lessons[l.id];
      return open ? '<li class="lesson"><span class="ls-n num">' + (i + 1) + '</span><div><h3>' + esc(l.t) + '</h3><p>' + esc(l.x) + '</p><a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' + esc(l.s) + icon('external') + '</a></div></li>' :
        '<li class="lesson locked"><span class="ls-n num">' + (i + 1) + '</span><div><h3>Not yet learned</h3><p>Live through it to unlock.</p></div></li>';
    }).join('') + '</ol>';
    var aside = (s ? '<span class="num">' + known + '</span> this run · ' : '') + '<span class="num">' + Math.max(ever, known) + '</span>/' + C.handbook.length + ' kept';
    return standalone ? list : sec('Founder’s Handbook', aside, list, 'handbook');
  }
  UI.handbook = handbook;

  UI.tabs = UI.tabs || {};
  UI.tabs.company = company; UI.tabs.team = team; UI.tabs.market = market; UI.tabs.you = you;

  /* ---------- Actions ---------- */
  UI.act.life = function (v) { st().lifestyle = v; UI.saveGame(); UI.render({ focus: '[data-k="life-' + v + '"]' }); };
  UI.act.salary = function (v) { var s = st(); s.salary = Number(v); s.salaryAsked = true; ui.forecast = null; UI.saveGame(); UI.render({ focus: '[data-k="salary-' + v + '"]' }); };
  UI.act.soundSw = function () { UI.toggleMute(); UI.render({ focus: '[data-k="sw-soundSw"]' }); };
  UI.act.reduce = function () { UI.meta.settings.reduce = !UI.meta.settings.reduce; UI.saveMeta(); UI.render({ focus: '[data-k="sw-reduce"]' }); };
  UI.act.quit = function () { ui.confirmQuit = true; UI.render({ focus: '[data-k="quitNo"]' }); };
  UI.act.quitNo = function () { ui.confirmQuit = false; UI.render({ focus: '[data-k="quit"]' }); };
  UI.act.quitYes = function () { UI.store.del(UI.KEY.save); UI.store.del(UI.KEY.view); UI.setSt(null); ui.confirmQuit = false; ui.screen = 'title'; ui.sheet = null; ui.scene = null; UI.render({ top: true, focus: 'h1' }); };
})(typeof window !== 'undefined' ? window : globalThis);
