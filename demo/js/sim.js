/* Founder Mode: simulation. Seeded, deterministic, no DOM. Runs in the browser and in Node. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var C = FM.content, CFG = FM.config, BAL = CFG.bal;
  var S = FM.sim = {};
  var DAY = 86400000;
  var KEY_ROLES = ['ml', 'sales', 'design', 'growth', 'ops'];

  /* ---------- Random ---------- */
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rnd(st) {
    st.rng = (st.rng + 0x6D2B79F5) >>> 0;
    var t = st.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rint(st, a, b) { return a + Math.floor(rnd(st) * (b - a + 1)); }
  function pick(st, arr) { return arr[Math.floor(rnd(st) * arr.length)]; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  S.hashStr = hashStr;
  S.clamp = clamp;

  /* ---------- Formatting (shared with UI) ---------- */
  function money(x, exact) {
    var neg = x < 0; x = Math.abs(x);
    var s;
    if (x >= 999500 && x < 1e6) x = 1e6;
    if (exact && x < 1e6) s = '$' + Math.round(x).toLocaleString('en-US');
    else if (x >= 1e12) s = '$' + (x / 1e12).toFixed(x >= 1e13 ? 1 : 2) + 'T';
    else if (x >= 1e9) s = '$' + (x / 1e9).toFixed(x >= 1e10 ? 1 : 2) + 'B';
    else if (x >= 1e6) s = '$' + (x / 1e6).toFixed(x >= 1e7 ? 1 : 2) + 'M';
    else if (x >= 1e4) s = '$' + Math.round(x / 1e3) + 'k';
    else if (x >= 1e3) s = '$' + (x / 1e3).toFixed(1) + 'k';
    else s = '$' + Math.round(x);
    return (neg ? '−' : '') + s;
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(ms) { var d = new Date(ms); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function fmtMonth(ms) { var d = new Date(ms); return MONTHS_L[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function utc(a) { return Date.UTC(a[0], a[1], a[2]); }
  function fmtRange(a, b) {
    var x = new Date(a), y = new Date(b);
    if (x.getUTCFullYear() !== y.getUTCFullYear()) return fmtDate(a) + ' – ' + fmtDate(b);
    if (x.getUTCMonth() !== y.getUTCMonth()) return x.getUTCDate() + ' ' + MONTHS[x.getUTCMonth()] + ' – ' + fmtDate(b);
    return x.getUTCDate() + '–' + fmtDate(b);
  }
  S.fmtRange = fmtRange;
  S.money = money; S.fmtDate = fmtDate; S.fmtMonth = fmtMonth; S.utc = utc;
  function pct(x, d) { return (x * 100).toFixed(d == null ? 0 : d) + '%'; }
  S.pct = pct;

  /* ---------- Lookups ---------- */
  function founderOf(st) { return C.founders.filter(function (f) { return f.id === st.setup.founder; })[0]; }
  function spaceOf(st) { return C.spaces.filter(function (s) { return s.id === st.setup.space; })[0]; }
  function motionOf(st) { return C.motions.filter(function (m) { return m.id === st.setup.motion; })[0]; }
  function productOf(st) { return spaceOf(st).products[st.setup.product]; }
  function attr(st, a) { return founderOf(st).a[a]; }
  function af(st, a) { return a ? 0.55 + attr(st, a) * 0.045 : 1; }
  function pips(st) {
    var p = spaceOf(st).pips.slice(), m = productOf(st).mod;
    return { cost: clamp(p[0] + m[0], 1, 5), comp: p[1], speed: clamp(p[2] + m[1], 1, 5), up: clamp(p[3] + m[2], 1, 5) };
  }
  S.founderOf = founderOf; S.spaceOf = spaceOf; S.motionOf = motionOf; S.productOf = productOf; S.pips = pips;
  function seasonStart(si) { return utc(CFG.seasons[si].start); }
  function weekDate(st) { return seasonStart(st.season) + st.week * 7 * DAY; }
  S.weekDate = weekDate;
  function seasonWeeks(si) { return CFG.seasons[si].weeks; }

  /* ---------- New game ---------- */
  S.newGame = function (o) {
    o = o || {};
    var seed = o.seed != null ? (o.seed >>> 0) : (Math.floor(Math.random() * 4294967295) >>> 0);
    var st = {
      v: FM.SAVE_VERSION, seed: seed, rng: seed ^ 0x9E3779B9, daily: !!o.daily, bear: !!o.bear,
      setup: {
        founder: o.founder || 'first', space: o.space || 'support', product: o.product || 0,
        motion: o.motion || 'self', diff: o.diff || 'acc',
        founderName: (o.founderName || '').slice(0, 28), companyName: (o.companyName || '').slice(0, 28)
      },
      season: 0, week: 0, played: 0, phase: 'week', after: null,
      cash: CFG.difficulties[o.diff || 'acc'].cash, owed: 0,
      arr: 0, arrHist: [], cashHist: [], netHist: [],
      product: 8, fit: 0, fitUnc: 22, fitOff: 0, debt: 5, hype: 10, trust: 50, bond: 70, rep: 50,
      margin: 0, moat: 0, pipe: 0, health: 85, morale: 72, friends: 70, favour: 0,
      lifestyle: o.diff === 'ramen' ? 'couch' : 'flat', salary: 0, rentExtra: 0,
      cto: 'in', office: 0, officeExtra: 0,
      keys: {}, cand: {}, counts: { eng: 0, sales: 0, ops: 0, growth: 0 }, bea: 0, hireProg: 0,
      cap: o.diff === 'acc' || !o.diff ? { you: 0.55 * 0.93, cto: 0.35 * 0.93, pool: 0.10 * 0.93, acc: 0.07, inv: [], notes: [] } : { you: 0.55, cto: 0.35, pool: 0.10, acc: 0, inv: [], notes: [] },
      rounds: 0, lastPost: 0, roundHist: [], offers: null, offerSrc: null,
      flags: {}, memory: [], rel: { cto: 0, walt: 0, della: 0, tate: 0, ingrid: 0, dev: 0, gordon: 0, bea: 0 },
      seen: {}, sched: [], inbox: [], nextId: 1, plan: null, dirty: false,
      warn: 0, mood: o.bear ? 0.85 : 1, spaceMood: {}, exitMood: 1, mods: [], newsSeen: {},
      league: [], grid: [], lessons: {}, stats: { days: {}, raisedTotal: 0, peakArr: 0, scandals: 0, healthLow: 100, overtime: 0, events: 0 },
      scar: {}, naive: {}, outWeeks: 0, collapses: 0, noOtUntil: -1, unlocked: {},
      path: null, ipo: null, saleOffers: null, giant: null, gAnn: 0, standing: null,
      ending: null, lastResult: null, review: null, montage: null, personal: 0, bootstrap: false,
      boardWarned: -1, rival: { alive: true, weak: false }, history: [], lifelines: {}, roundSeason: -1
    };
    var f = founderOf(st);
    st.setup.founderName = st.setup.founderName || f.defaultName;
    st.setup.companyName = st.setup.companyName || 'Name Pending';
    var mo = motionOf(st), pp = pips(st);
    st.fit = 24 + rnd(st) * 18 + (f.a.Vision - 10) * 0.4;
    st.fitOff = (rnd(st) - 0.5) * 1.2;
    st.fitCap = clamp(36 + rnd(st) * 60 + (f.a.Vision - 10) * 0.6, 30, 98);
    st.margin = 52 + mo.margin - (pp.cost - 3) * 3;
    if (st.setup.founder === 'bigtech') st.rentExtra = 1500;
    C.actions.forEach(function (a) { if (a.start) st.unlocked[a.id] = true; });
    if (st.setup.diff === 'ramen') st.unlocked.freelance = true;
    if (st.setup.founder === 'phd') st.unlocked.research = true;
    initLeague(st);
    st.plan = defaultPlan(st);
    startWeek(st);
    return st;
  };

  function defaultPlan(st) {
    if (st.setup.diff === 'ramen') return ['freelance', 'talk', 'build', 'build', 'sell', null, null];
    return ['talk', 'talk', 'build', 'build', 'sell', null, null];
  }

  /* ---------- Derived numbers ---------- */
  function keyCount(st) { return KEY_ROLES.filter(function (r) { return st.keys[r]; }).length; }
  function headcount(st) {
    var c = st.counts;
    return 1 + (st.cto === 'in' || st.cto === 'part' ? 1 : 0) + keyCount(st) + c.eng + c.sales + c.ops + c.growth + (st.bea ? 1 : 0);
  }
  S.headcount = headcount;
  function lifestyleMonth(st) { return CFG.lifestyles[st.lifestyle].month + st.rentExtra; }
  function costs(st) {
    var c = {}, wk = 12 / 52;
    if (st.salary === 0) {
      c.living = lifestyleMonth(st) * wk;
      c.living += (st.cto === 'in' ? CFG.cofounderDraw : st.cto === 'part' ? CFG.cofounderDraw * 0.5 : 0) * wk;
    } else {
      var y = CFG.salaries[st.salary].year;
      c.living = y / 52 * (1 + (st.cto === 'in' ? 1 : st.cto === 'part' ? 0.5 : 0));
    }
    var pay = 0;
    KEY_ROLES.forEach(function (r) { if (st.keys[r]) pay += st.keys[r].salary / 52; });
    Object.keys(st.counts).forEach(function (k) { pay += st.counts[k] * CFG.staffSalary[k] * BAL.loaded / 52; });
    if (st.bea === 1) pay += 750; else if (st.bea === 2) pay += 2300; else if (st.bea === 3) pay += 300;
    if (st.flags.coo) pay += 250000 / 52;
    c.payroll = pay;
    c.office = Math.max(CFG.officeRent[st.office], headcount(st) > 6 ? headcount(st) * BAL.deskCost : 0) * wk + st.officeExtra * wk;
    var pp = pips(st);
    var builders = 1 + st.counts.eng + (st.cto === 'in' ? 1 : st.cto === 'part' ? 0.5 : 0) + (st.keys.ml ? 1 : 0) + (st.bea ? 0.5 : 0);
    c.compute = (BAL.computeBase + BAL.computePerBuilder * builders) * [0, 0.6, 0.8, 1, 1.3, 1.8][pp.cost] * modVal(st, 'compute', 1);
    c.tools = BAL.toolsPerHead * headcount(st);
    c.total = c.living + c.payroll + c.office + c.compute + c.tools;
    return c;
  }
  S.costs = costs;
  function revenueWeek(st) { return st.arr / 52; }
  function grossProfitWeek(st) { return revenueWeek(st) * st.margin / 100; }
  function netWeek(st) { return grossProfitWeek(st) - costs(st).total; }
  S.netWeek = netWeek;
  // Runway counts the hires already committed to in the use-of-funds plan, as a finance lead would.
  var STAFF_MIX = { eng: 0.4, sales: 0.3, ops: 0.15, growth: 0.15 };
  function staffWeek() { var t = 0; Object.keys(STAFF_MIX).forEach(function (k) { t += STAFF_MIX[k] * CFG.staffSalary[k]; }); return t * BAL.loaded / 52; }
  function plannedHires(st) {
    if (!st.hire || !(st.hire.pace > 0)) return 0;
    return Math.max(0, Math.round((st.hire.target - staffCount(st)) * Math.min(1, st.hire.pace)));
  }
  S.plannedHires = plannedHires;
  // Freelance days in this week's plan pay bills too.
  function expectedFreelance(st) {
    if (!st.plan || !(BAL.freelance[st.season] > 0)) return 0;
    var w = 0, d = 0;
    st.plan.forEach(function (a) { if (a === 'freelance') { w += CFG.dayWeights[d]; d++; } });
    return w * BAL.freelance[st.season] * Math.max(af(st, 'Selling'), af(st, 'Coding'));
  }
  function runway(st) {
    var n = netWeek(st) + expectedFreelance(st) - plannedHires(st) * staffWeek();
    if (n >= 0) return Infinity;
    return Math.max(0, st.cash - st.owed) / -n;
  }
  S.runway = runway;
  function W(st) { return Math.max(2000 * BAL.stageScale[st.season], costs(st).total); }
  function growth4(st) {
    var h = st.arrHist, n = h.length;
    if (n < 2) return 0;
    var back = Math.min(4, n - 1), a = h[n - 1 - back], b = h[n - 1];
    if (a <= 0) return b > 0 ? 0.08 : 0;
    return clamp(Math.pow(b / a, 1 / back) - 1, -0.2, 0.25);
  }
  S.growth4 = growth4;
  function growthWeek(st) {
    var h = st.arrHist, n = h.length;
    if (n < 2 || h[n - 2] <= 0) return 0;
    return h[n - 1] / h[n - 2] - 1;
  }
  S.growthWeek = growthWeek;
  function gAnnual(st) {
    var inSeason = Math.pow(1 + Math.max(-0.05, growth4(st)), 52) - 1;
    var g = st.gAnn ? 0.55 * st.gAnn + 0.45 * Math.min(inSeason, 4) : Math.min(inSeason, 4);
    return clamp(g, -0.5, 4);
  }
  S.gAnnual = gAnnual;
  function defaultAlive(st) {
    var c = costs(st).total, r = revenueWeek(st) * st.margin / 100, cash = Math.max(0, st.cash);
    var g = clamp(growth4(st), 0, 0.06);
    for (var i = 0; i < 156; i++) {
      if (r >= c) return true;
      cash += r - c;
      if (cash < 0) return false;
      r *= 1 + g;
    }
    return false;
  }
  S.defaultAlive = defaultAlive;
  // Burn multiple: annualised net burn / annualised net new ARR, both from the last four weeks.
  S.burnMultiple = function (st) {
    var h = st.arrHist, n = h.length;
    if (n < 5) return null;
    var newArr = h[n - 1] - h[n - 5];
    var burn = -st.netHist.slice(-4).reduce(function (a, b) { return a + b; }, 0);
    if (burn <= 0) return 0;
    if (newArr <= 0) return Infinity;
    return burn / newArr;
  };
  function fitRange(st) {
    var c = st.fit + st.fitOff * st.fitUnc;
    var lo = clamp(Math.round(c - st.fitUnc), 0, 100), hi = clamp(Math.round(c + st.fitUnc), 0, 100);
    if (st.fitUnc <= 3) { lo = hi = Math.round(st.fit); }
    return [lo, hi];
  }
  S.fitRange = fitRange;
  function votes(st) { return st.cap.you + ((st.cto === 'in' || st.cto === 'part') && st.bond >= 35 ? st.cap.cto : 0); }
  function boardSeats(st) { return st.cap.inv.filter(function (i) { return i.board; }).length; }
  function lostMajority(st) { return votes(st) < 0.5 && boardSeats(st) > 0; }
  S.lostMajority = lostMajority;
  function invested(st, who) {
    return st.cap.inv.some(function (i) { return !who || i.who === who; });
  }
  function teamScore(st) {
    var t = st.cto === 'in' ? 0.28 : st.cto === 'part' ? 0.18 : st.cto === 'advisor' ? 0.1 : 0.03;
    KEY_ROLES.forEach(function (r) { if (st.keys[r]) t += 0.1 * st.keys[r].rating / 12; });
    var g = st.counts.eng + st.counts.sales + st.counts.ops + st.counts.growth;
    t += Math.min(0.2, Math.sqrt(g) * 0.04);
    if (st.bea) t += 0.05;
    t += (st.bond - 50) / 500;
    return clamp(t, 0, 1);
  }
  S.teamScore = teamScore;
  function markMultiple(st) {
    var g = gAnnual(st), pp = pips(st);
    var m = clamp(6 + 9 * g, 4, 32);
    m *= st.mood * st.exitMood * (0.8 + pp.up * 0.08) * (0.85 + st.moat / 300) * clamp(st.margin / 58, 0.6, 1.3);
    m *= 1 + (st.spaceMood[st.setup.space] || 0);
    return m;
  }
  function markValue(st) {
    var v = st.arr * markMultiple(st);
    if (st.rounds > 0) v = Math.max(v, st.lastPost * 0.6);
    return Math.max(v, st.arr * 2);
  }
  S.markValue = markValue;
  function modVal(st, k, base) {
    var v = base;
    st.mods.forEach(function (m) { if (m.k === k && m.until > st.played) v += m.v; });
    return v;
  }

  /* ---------- League table ---------- */
  var TYPICAL = [5e6, 25e6, 140e6, 900e6];
  function initLeague(st) {
    st.league = C.league.map(function (l) {
      return { id: l.id, name: l.name, f: l.f * (0.8 + rnd(st) * 0.4), v: 0, prev: 0, dead: false, rival: !!l.rival };
    });
    updateLeague(st, true);
  }
  function updateLeague(st, first) {
    var you = markValue(st);
    var T = TYPICAL[st.season];
    st.league.forEach(function (l) {
      l.prev = first ? 0 : l.v;
      if (l.dead) { l.v = 0; return; }
      l.f *= Math.exp((rnd(st) - 0.47) * 0.12);
      if (l.rival) {
        if (!st.rival.alive) { l.dead = true; l.v = 0; return; }
        var target = Math.max(you, T * 0.08) * (st.rival.weak ? 0.55 : 1.02 + (rnd(st) - 0.5) * 0.25);
        l.v = first ? target : l.v * 0.6 + target * 0.4;
      } else {
        l.v = T * l.f;
      }
      if (first) l.prev = l.v;
    });
  }
  S.leagueTable = function (st) {
    var rows = st.league.map(function (l) { return { id: l.id, name: l.name, v: l.v, d: l.prev ? l.v / l.prev - 1 : 0, rival: l.rival, dead: l.dead }; });
    var prevYou = st.history.length > 1 ? st.history[st.history.length - 2].value : markValue(st);
    var youV = markValue(st);
    rows.push({ id: 'you', name: st.setup.companyName, v: youV, d: prevYou ? youV / prevYou - 1 : 0, you: true });
    // Keep the rival one place away: just above you, or just below if they are struggling.
    var rv = rows.filter(function (r) { return r.rival && !r.dead; })[0];
    if (rv) {
      var others = rows.filter(function (r) { return !r.rival && !r.you && !r.dead; }).map(function (r) { return r.v; });
      var above = others.filter(function (v) { return v > youV; }), below = others.filter(function (v) { return v < youV; });
      if (rv.v >= youV) { var up = above.length ? Math.min.apply(null, above) : Infinity; if (rv.v >= up) rv.v = youV + (up - youV) * 0.5; if (rv.v <= youV) rv.v = youV * 1.01; }
      else { var dn = below.length ? Math.max.apply(null, below) : 0; if (rv.v <= dn) rv.v = dn + (youV - dn) * 0.5; }
    }
    rows.sort(function (a, b) { return b.v - a.v; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  };

  /* ---------- Goals: one for the run, one for the season, a light one for the week ---------- */
  var SEASON_ARR = [50000, 400000, 3e6];
  S.runGoal = function (st) {
    var d = st.setup.diff, arr = st.arr;
    var prog = clamp((Math.log(Math.max(arr, 1000)) / Math.LN10 - 3) / 5, 0, 1);
    if (d === 'ramen') return { t: 'Sell or list for $100M or more', p: clamp(markValue(st) / 100e6, 0, 1), line: 'Worth about ' + money(markValue(st)) + ' of $100M' };
    var own = d === 'rich' ? 0.2 : 0.15;
    return { t: 'List with ' + Math.round(own * 100) + '% still yours', p: prog, line: 'ARR ' + money(arr) + ' of $100M · you own ' + pct(st.cap.you, 0) + (st.cap.you < own ? ' (below ' + Math.round(own * 100) + '%)' : ''), own: own };
  };
  S.seasonGoal = function (st) {
    var si = st.season;
    if (si >= 3) {
      var e = st.ending, done = e && (e.type === 'ipo' || e.type === 'acquired');
      return { t: 'Exit on your terms: sell or list', p: done ? 1 : st.path ? 0.5 : 0, met: !!done, line: done ? 'Done' : st.path === 'ipo' ? 'Listing under way' : st.path === 'sale' ? 'Sale talks under way' : st.path === 'private' ? 'Staying private' : 'Pick a path this season' };
    }
    var raised = st.roundSeason === si, last = st.roundHist[st.roundHist.length - 1];
    var name = (raised && last ? last.name : roundFor(st).name).replace(' SAFE', '');
    var target = SEASON_ARR[si], met = raised && st.arr >= target;
    return { t: 'Close the ' + name + ' and reach ' + money(target) + ' ARR', p: (raised ? 0.5 : 0) + 0.5 * clamp(st.arr / target, 0, 1), met: met,
      line: (raised ? name + ' closed ✓' : name + ' not closed') + ' · ARR ' + money(st.arr) + ' of ' + money(target), target: target, raised: raised };
  };
  function weekGoal(st) {
    var rw = runway(st), g;
    if (st.season === 3) return null;
    if (isFinite(rw) && rw < 10 && st.cash > 0) g = { k: 'runway', t: 'Runway above 10 weeks', target: 10 };
    else if (st.health < 40) g = { k: 'health', t: 'Health back above 50', target: 50 };
    else if (st.hire && st.hire.pace > 0 && st.hire.target > staffCount(st)) g = { k: 'hire', t: 'Hire to plan: ' + (st.hire.target - staffCount(st)) + ' to go', target: staffCount(st) + 1 };
    else if (st.season === 0 && st.fitUnc > 12) g = { k: 'fit', t: 'Narrow the fit range', target: st.fitUnc - 5 };
    else if (st.roundSeason !== st.season && st.rounds < CFG.rounds.length && st.pipe < 100 && st.week < seasonWeeks(st.season) - 1 && !st.bootstrap && (st.plan || []).indexOf('raise') >= 0) {
      var rdays = (st.plan || []).filter(function (a) { return a === 'raise'; }).length, tgt = Math.min(100, Math.round(st.pipe) + Math.round(rdays * 7));
      g = { k: 'pipe', t: 'Pipeline to ' + tgt + ' of 100', target: tgt };
    }
    else if (st.arr <= 0) g = { k: 'first', t: 'Win your first paying customer', target: 1 };
    else { var gr = [0.08, 0.05, 0.04][st.season]; g = { k: 'grow', t: 'ARR to ' + money(st.arr * (1 + gr)), target: st.arr * (1 + gr), base: st.arr }; }
    return g;
  }
  function judgeWeekGoal(st, g) {
    if (!g) return null;
    var met, near = false, text;
    switch (g.k) {
      case 'runway': { var rw = runway(st); met = rw >= g.target; near = !met && rw >= g.target * 0.8; text = 'runway ' + (isFinite(rw) ? Math.floor(rw) + ' weeks' : 'unlimited') + ' (goal ' + g.target + ')'; break; }
      case 'health': met = st.health >= g.target; near = !met && st.health >= g.target - 6; text = 'health ' + Math.round(st.health) + ' (goal ' + g.target + ')'; break;
      case 'hire': met = staffCount(st) >= g.target; text = met ? 'new people started' : 'nobody started this week'; break;
      case 'fit': met = st.fitUnc <= g.target; near = !met && st.fitUnc <= g.target + 2; text = 'fit range now ' + fitRange(st).join('–'); break;
      case 'pipe': met = st.pipe >= g.target - 0.5 || !!st.offers; near = !met && st.pipe >= g.target - 4; text = st.offers ? 'term sheets arrived' : 'pipeline ' + Math.round(st.pipe) + ' (goal ' + Math.round(g.target) + ')'; break;
      case 'first': met = st.arr > 0; text = met ? 'first revenue, ' + money(st.arr) + ' ARR' : 'no paying customer yet'; break;
      default: { met = st.arr >= g.target; var need = g.target - (g.base || 0), got = st.arr - (g.base || 0); near = !met && need > 0 && got >= need * 0.7; text = 'ARR ' + money(st.arr) + ' (goal ' + money(g.target) + ')'; }
    }
    return { t: g.t, met: !!met, near: near, text: text };
  }

  /* ---------- Templating ---------- */
  function memOf(st, k) { for (var i = st.memory.length - 1; i >= 0; i--) if (st.memory[i].k === k) return st.memory[i]; return null; }
  S.memOf = memOf;
  function firstName(n) { return String(n).split(' ')[0]; }
  function castName(st, who) {
    if (who === 'target') { var t = targetOf(st); return t ? t.name : 'Hana'; }
    var c = C.cast[who];
    return c ? c.name : who;
  }
  S.castName = castName;
  function targetOf(st) {
    for (var i = 0; i < KEY_ROLES.length; i++) if (st.keys[KEY_ROLES[i]]) return { role: KEY_ROLES[i], name: C.cast[KEY_ROLES[i]].name };
    if (st.cto === 'in' || st.cto === 'part') return { role: 'cto', name: 'Hana' };
    return null;
  }
  var FEATURES = { transport: 'route planning', food: 'smart ordering', fashion: 'fit prediction', games: 'AI playtesting', health: 'automatic clinical notes', legal: 'contract review', devtools: 'test generation', support: 'an AI support agent' };
  function fill(st, text, extra) {
    extra = extra || {};
    var sp = spaceOf(st);
    var vars = {
      company: st.setup.companyName, founder: firstName(st.setup.founderName), product: lowerFirst(productOf(st).name),
      arr: money(st.arr), arr3: money(Math.max(st.arr * 2.6, 24000)), cash: money(st.cash), space: sp.name.toLowerCase(),
      feature: FEATURES[sp.id], acv: money(acv(st)), lowball: money(lowball(st)), price: st.giant ? money(st.giant.price) : '',
      pct: pct(st.cap.cto), investor: invested(st, 'della') ? 'Della Strand' : invested(st, 'walt') ? 'Walt' : 'a lead investor',
      sales: st.keys.sales ? 'Callum' : 'Bea', people: String(headcount(st))
    };
    Object.keys(extra).forEach(function (k) { vars[k] = extra[k]; });
    return String(text).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  S.fill = fill;
  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function acv(st) { return Math.round(Math.max(40000, st.arr * 0.07) * [1, 1.3, 1.8, 2.4][st.season] / 1000) * 1000; }
  function lowball(st) { return Math.max(st.arr * 2, 1.2e6 * BAL.stageScale[st.season]); }

  /* ---------- Effects ---------- */
  function evalAmt(st, v, ctx) {
    if (typeof v === 'number') return v;
    var m = /^([+-]?\d*\.?\d+)(W|A|S|ACV)?$/.exec(String(v));
    if (!m) return 0;
    var n = parseFloat(m[1]);
    if (m[2] === 'W') return n * W(st);
    if (m[2] === 'A') return n * Math.max(st.arr, 20000);
    if (m[2] === 'S') return n * BAL.stageScale[st.season];
    if (m[2] === 'ACV') return n * (ctx && ctx.acv || acv(st));
    return n;
  }
  var STATS = ['fit', 'fitUnc', 'product', 'debt', 'hype', 'trust', 'bond', 'rep', 'margin', 'moat', 'pipe', 'health', 'morale', 'friends'];
  var LIMITS = { fitUnc: [3, 30], margin: [10, 88], pipe: [0, 140] };
  // Apply an effect object. Returns a list of visible changes [{k, d}].
  function apply(st, fx, ctx) {
    var ch = [];
    if (!fx) return ch;
    ctx = ctx || {};
    if (fx.cash != null) {
      var c = Math.round(evalAmt(st, fx.cash, ctx));
      st.cash += c; ch.push({ k: 'cash', d: c });
    }
    if (fx.arr != null) {
      var a = Math.round(evalAmt(st, fx.arr, ctx) * (typeof fx.arr === 'number' && Math.abs(fx.arr) < 50000 ? BAL.revScale[st.season] : 1));
      if (st.arr + a < 0) a = -st.arr;
      st.arr += a; ch.push({ k: 'arr', d: a });
    }
    STATS.forEach(function (k) {
      if (fx[k] == null) return;
      var d = evalAmt(st, fx[k], ctx);
      if (k === 'morale' && d < 0 && st.setup.founder === 'first' && !st.naive[st.season]) {
        st.naive[st.season] = true; ch.push({ k: 'note', text: 'Naive optimism: that didn’t hurt. Yet.' }); return;
      }
      if (k === 'bond' && st.cto === 'gone') return;
      var lim = LIMITS[k] || [0, 100];
      var before = st[k];
      st[k] = clamp(st[k] + d, lim[0], lim[1]);
      var real = st[k] - before;
      if (Math.abs(real) >= 0.5) ch.push({ k: k, d: real });
    });
    if (fx.rel) Object.keys(fx.rel).forEach(function (w) { st.rel[w] = clamp((st.rel[w] || 0) + fx.rel[w], -100, 100); ch.push({ k: 'rel', who: w, d: fx.rel[w] }); });
    if (fx.flag) [].concat(fx.flag).forEach(function (f) { st.flags[f] = st.played + 1; });
    if (fx.unflag) [].concat(fx.unflag).forEach(function (f) { delete st.flags[f]; });
    if (fx.mem) {
      var q = fill(st, fx.mem.q, ctx.vars);
      st.memory.push({ k: fx.mem.k, who: fx.mem.who, q: q, at: weekDate(st), season: st.season });
    }
    if (fx.later) schedule(st, fx.later.id, fx.later.in, fx.later.season);
    if (fx.fx) ch = ch.concat(special(st, fx.fx, ctx) || []);
    if (fx.fx2) ch = ch.concat(special(st, fx.fx2, ctx) || []);
    return ch;
  }
  S.apply = apply;
  function schedule(st, id, inWeeks, season) {
    var at;
    if (season != null) {
      if (season <= st.season) at = st.played + 2;
      else at = { season: season, week: 1 };
    } else at = st.played + (inWeeks || 1);
    st.sched.push({ id: id, at: at });
  }

  function hireKey(st, role, cand) {
    var c = cand || st.cand[role] || newCandidate(st, role);
    st.keys[role] = { rating: c.rating, unc: c.unc, off: c.off, salary: c.salary, trait: c.trait, known: false, morale: 72, since: st.played };
    delete st.cand[role];
    // Their grant comes out of the employee pool, which already counts as the staff's share.
    if (C.keyHires[role] && c.trait === 'tinkerer') st.margin = clamp(st.margin + 3, 10, 88);
  }
  function loseKey(st, role) {
    if (role === 'cto') { special(st, 'ctoLeave'); return [{ k: 'note', text: 'Hana left.' }]; }
    if (!st.keys[role]) return [];
    delete st.keys[role];
    st.stats.keyQuits = (st.stats.keyQuits || 0) + 1;
    lesson(st, 'hireslow');
    return [{ k: 'note', text: C.cast[role].name + ' left.' }];
  }

  // Named special effects.
  function special(st, name, ctx) {
    var parts = String(name).split(':'), k = parts[0], arg = parts[1], arg2 = parts[2];
    var ch = [], t;
    switch (k) {
      case 'split5050': {
        var tot = st.cap.you + st.cap.cto; st.cap.you = st.cap.cto = tot / 2;
        ch.push({ k: 'note', text: 'You and Hana now own ' + pct(tot / 2, 1) + ' each.' }); break;
      }
      case 'ctoEquity': case 'ctoEquity3': {
        var x = k === 'ctoEquity' ? 0.05 : 0.03; x = Math.min(x, st.cap.you - 0.05);
        st.cap.you -= x; st.cap.cto += x; ch.push({ k: 'note', text: 'Hana now owns ' + pct(st.cap.cto, 1) + '. You own ' + pct(st.cap.you, 1) + '.' }); break;
      }
      case 'ctoPartTime': st.cto = 'part'; ch.push({ k: 'note', text: 'Hana is part-time. Her draw is halved, and so is her building.' }); break;
      case 'lifestyle': st.lifestyle = arg; ch.push({ k: 'note', text: 'Home: ' + CFG.lifestyles[arg].name + '.' }); break;
      case 'rentRise': st.rentExtra += 1560; ch.push({ k: 'note', text: 'Rent up $1,560 a month.' }); break;
      case 'rentDouble': st.officeExtra += 900; ch.push({ k: 'note', text: 'Desk rent doubled.' }); break;
      case 'remote': st.office = 0; st.officeExtra = 0; break;
      case 'officeLease': st.office = Math.min(3, Math.max(st.office + 1, 2)); st.officeExtra += 4000; ch.push({ k: 'note', text: 'New office: ' + CFG.officeNames[st.office] + '.' }); break;
      case 'hireBea': st.bea = 1; ch.push({ k: 'note', text: 'Bea joined as an intern.' }); break;
      case 'beaEquity': st.bea = 3; ch.push({ k: 'note', text: 'Bea joined for equity.' }); break;
      case 'promoteBea': st.bea = 2; break;
      case 'pivot': {
        var drop = Math.round(st.arr * 0.6);
        st.arr -= drop; st.fitCap = clamp(50 + rnd(st) * 46, 30, 98); st.fit = clamp(st.fitCap * (0.55 + rnd(st) * 0.2), 0, 100); st.fitUnc = 16; st.product = Math.round(st.product * 0.55);
        st.hype = Math.max(5, st.hype - 10); st.flags.pivoted = st.played + 1; st.arrHist.push(st.arr);
        ch.push({ k: 'arr', d: -drop }, { k: 'note', text: 'Pivoted. Fit re-rolled; product halved.' }); break;
      }
      case 'matchTarget': {
        t = targetOf(st); if (!t) break;
        if (t.role === 'cto') { st.cash -= 15000; st.bond = clamp(st.bond + 8, 0, 100); }
        else { st.keys[t.role].salary *= 1.4; st.keys[t.role].morale = 90; }
        ch.push({ k: 'note', text: t.name + ' stays, at 40% more.' }); break;
      }
      case 'targetEquity': {
        t = targetOf(st); if (!t) break;
        if (t.role === 'cto') { special(st, 'ctoEquity3'); } else { issueShares(st, 'pool', 0.008); st.keys[t.role].morale = 85; }
        break;
      }
      case 'loseTarget': { t = targetOf(st); if (t) ch = ch.concat(loseKey(st, t.role)); break; }
      case 'loseHire': ch = ch.concat(loseKey(st, arg)); break;
      case 'hireMorale': if (st.keys[arg]) { st.keys[arg].morale = clamp(st.keys[arg].morale + Number(arg2), 0, 100); } break;
      case 'hireCounts': {
        var n = Number(arg2); st.counts[arg] += n;
        ch.push({ k: 'note', text: '+' + n + ' ' + ({ eng: 'engineers', sales: 'sellers', ops: 'ops staff', growth: 'marketers' })[arg] + '.' }); break;
      }
      case 'hireCoo': st.flags.coo = st.played + 1; break;
      case 'hirePace': {
        var pc = Number(arg);
        if (!st.hire) st.hire = { target: staffCount(st) + Math.round(4 * BAL.stageScale[st.season] / 3), pace: 0, round: 'plan', add: 0, who: 'della' };
        if (pc > 0 && pc < 1) st.hire.target = staffCount(st) + Math.ceil((st.hire.target - staffCount(st)) * pc);
        st.hire.pace = pc > 0 ? 1 : 0;
        ch.push({ k: 'note', text: pc > 0 ? 'Hiring plan: ' + Math.max(0, st.hire.target - staffCount(st)) + ' people over the next weeks.' : 'Hiring paused.' });
        break;
      }
      case 'pool': issueShares(st, 'pool', Math.abs(Number(arg)) / 100); ch.push({ k: 'note', text: 'New shares for the staff pool: everyone else owns a little less.' }); break;
      case 'noOvertime': st.noOtUntil = st.played + 4; ch.push({ k: 'note', text: 'No overtime for four weeks.' }); break;
      case 'buyback': {
        var half = st.cap.cto / 2, cost = half * Math.max(markValue(st), 1e6) * 0.25;
        st.cash -= cost; st.cap.cto -= half; st.cap.pool += half; st.cto = 'advisor';
        ch.push({ k: 'cash', d: -Math.round(cost) }, { k: 'note', text: 'Hana advises now. Half her shares went back to the pool.' }); break;
      }
      case 'ctoAdvisor': st.cto = 'advisor'; ch.push({ k: 'note', text: 'Hana is an advisor now.' }); break;
      case 'ctoLeave': {
        if (st.flags.vesting) {
          var unv = st.cap.cto * clamp(1 - st.played / 30, 0.2, 0.75);
          st.cap.cto -= unv; st.cap.pool += unv;
          ch.push({ k: 'note', text: 'Vesting: ' + pct(unv, 1) + ' of the company returned to the pool.' });
        } else ch.push({ k: 'note', text: 'No vesting: Hana keeps all ' + pct(st.cap.cto, 1) + '.' });
        st.cto = 'gone'; st.bond = 0; lesson(st, 'cofounder'); break;
      }
      case 'secondary': {
        // Founder shares are sold to a secondary buyer, who now holds them.
        var amt = 1e6, vv = Math.max(st.lastPost, markValue(st)), sold = 0;
        if (arg === 'both') { st.personal += amt; st.cap.you -= amt / vv; sold += amt / vv; }
        st.cap.cto -= amt / vv; sold += amt / vv;
        var sb = st.cap.inv.filter(function (i) { return i.who === 'secondary'; })[0];
        if (sb) sb.pct += sold; else st.cap.inv.push({ who: 'secondary', name: 'Secondary buyers', round: 'Secondary', pct: sold, paid: 0, pref: 0, board: false });
        ch.push({ k: 'note', text: arg === 'both' ? 'You took $1M off the table.' : 'Hana took $1M off the table.' }); break;
      }
      case 'killPipeline': st.pipe = 0; st.offers = null; break;
      case 'noBridge': st.lifelines.bridge = true; break;
      case 'noDown': st.lifelines.downround = true; break;
      case 'rivalBoost': st.league.forEach(function (l) { if (l.rival) l.f *= 1.1; }); break;
      case 'rivalDead': st.rival.alive = false; break;
      case 'removed': endGame(st, 'removed'); break;
      case 'acquihire': endGame(st, 'acquired', { price: lowball(st) * Number(arg || 1) * (st.flags.licenceDeals ? 1.25 : 1), buyer: 'Firstly', acquihire: true }); break;
      case 'sellGiant': endGame(st, 'acquired', { price: st.giant.price * Number(arg || 1), buyer: 'Omnilith' }); break;
      case 'refuseGiant': st.flags.refusedGiant = st.played + 1; st.standing = { price: st.giant.price * 0.8, buyer: 'Omnilith' }; break;
      case 'generous': generous(st, arg, ch); break;
      case 'bootstrap': st.bootstrap = true; st.flags.bootstrap = st.played + 1; break;
      case 'bridge': ch = ch.concat(bridge(st, arg)); break;
      case 'layoffs': ch = ch.concat(layoffs(st)); break;
      case 'downround': ch = ch.concat(downRound(st)); break;
      case 'firesale': {
        // A buyer pays for the code and customers, and takes over the bank balance (net of unpaid bills).
        var codeVal = Math.max(st.arr * 0.6, 250000 * BAL.stageScale[st.season]) * (0.6 + st.product / 250);
        var net = Math.max(0, st.cash - st.owed);
        endGame(st, 'firesale', { price: net + codeVal, cashIn: net, codeVal: codeVal, chosen: true, buyer: pick(st, ['a former competitor', 'Omnilith', 'a private equity firm']) });
        break;
      }
      case 'path': st.path = arg; st.ipo = { bank: null, fee: 0.06, q: 0 };
        if (arg === 'sale') st.saleOffers = null;
        break;
      case 'bank': st.ipo.bank = arg; st.ipo.fee = arg === 'halberd' ? 0.07 : 0.05; st.ipo.reach = arg === 'halberd' ? 1.07 : 1; if (arg === 'halberd') st.ipo.q += 0.04; break;
      case 'ipoQ': st.ipo.q += Number(arg); break;
      case 'priceIpo': st.ipo.priceChoice = arg; ipoDay(st); break;
      case 'signOffer': { var o = st.saleOffers[Number(arg)]; endGame(st, 'acquired', { price: o.price, buyer: o.buyer }); break; }
      case 'walkAway': st.path = 'private'; ch.push({ k: 'note', text: 'You walked away from the table.' }); break;
      case 'stayPrivate': endGame(st, 'private'); break;
      case 'takeStanding': endGame(st, 'acquired', { price: st.standing.price, buyer: st.standing.buyer }); break;
      case 'lesson': lesson(st, arg); break;
      case 'unlockFreelance': st.unlocked.freelance = true; break;
      case 'freelanceMonth': {
        st.lifelines.freelance = true; st.unlocked.freelance = true;
        var fm = 4 * BAL.freelance[Math.min(1, st.season)] * 1.6;
        st.cash += fm; st.health = clamp(st.health - 6, 0, 100); st.product = clamp(st.product - 3, 0, 100); st.pipe = Math.max(0, st.pipe - 15);
        ch.push({ k: 'cash', d: Math.round(fm) }, { k: 'health', d: -6 }); break;
      }
      case 'hireKey': hireKey(st, arg); ch.push({ k: 'note', text: C.cast[arg].name + ' joined.' }); break;
      case 'passCand': if (st.cand[arg]) st.cand[arg].passed = true; break;
      case 'interview': if (st.cand[arg]) { st.cand[arg].unc = Math.max(1, st.cand[arg].unc - 3); st.cand[arg].kept = true; } break;
      case 'acceptOffer': ch = ch.concat(acceptOffer(st, Number(arg))); break;
      case 'declineOffers': st.offers = null; st.pipe = Math.min(st.pipe, 60); ch.push({ k: 'note', text: 'You declined. The pipeline cools to 60.' }); break;
      default: break;
    }
    return ch;
  }
  S.special = special;

  /* ---------- Lessons ---------- */
  function lesson(st, id) {
    if (!id || st.lessons[id]) return;
    st.lessons[id] = st.played + 1;
    st.newLessons = (st.newLessons || []).concat(id);
  }
  S.lesson = lesson;

  /* ---------- Candidates ---------- */
  function newCandidate(st, role) {
    var r = clamp(Math.round(6 + rnd(st) * 12 + (st.setup.founder === 'bigtech' ? 2 : 0) + modVal(st, 'hire', 0)), 4, 20);
    var tr = C.keyHires[role].traits;
    return { role: role, rating: r, unc: 5, off: (rnd(st) - 0.5) * 1.2, salary: C.cast[role].salary, trait: pick(st, tr).id, passed: false };
  }
  function ratingRange(o) {
    var c = o.rating + o.off * o.unc;
    return [clamp(Math.round(c - o.unc), 1, 20), clamp(Math.round(c + o.unc), 1, 20)];
  }
  S.ratingRange = ratingRange;
  function nextCandidateRole(st) {
    var need = [];
    var order = ['ml', 'sales', 'design', 'growth', 'ops'];
    if (st.setup.motion === 'ent') order = ['sales', 'ml', 'ops', 'design', 'growth'];
    if (st.setup.motion === 'self') order = ['ml', 'growth', 'design', 'sales', 'ops'];
    if (st.setup.motion === 'svc') order = ['ops', 'sales', 'ml', 'design', 'growth'];
    order.forEach(function (r) { if (!st.keys[r] && !(st.cand[r] && !st.cand[r].passed)) need.push(r); });
    return need[0] || null;
  }

  /* ---------- Funding ---------- */
  function roundFor(st) { return CFG.rounds[Math.min(st.rounds, CFG.rounds.length - 1)]; }
  function baseValuation(st) {
    var R = roundFor(st), pp = pips(st);
    var ratio = (st.arr + 1) / R.arr;
    var v = R.post * Math.pow(clamp(ratio, 0.15, 4), 0.5);
    v *= st.mood * (0.8 + pp.up * 0.06) * (0.82 + attr(st, 'Pitching') / 55) * (0.85 + st.trust / 320);
    v *= 1 + clamp(growth4(st) * 3, -0.2, 0.2);
    v *= 1 + (st.spaceMood[st.setup.space] || 0);
    if (st.flags.scandal) v *= 0.8;
    return v;
  }
  S.baseValuation = baseValuation;
  function makeOffers(st) {
    if (st.rounds >= CFG.rounds.length) return null;
    var R = roundFor(st), ratio = (st.arr + 1) / R.arr, base = baseValuation(st);
    if (ratio < (st.rounds >= 2 ? 0.55 : 0.35) && st.rounds > 0) return [];
    if (ratio < 0.08 && st.rounds === 0) return [];
    if (st.rounds === 0 && st.fit < 30 && st.arr < 5000 && rnd(st) < 0.5) return [];
    var fudge = st.flags.fudged ? 0.25 : 0;
    var list = [];
    list.push({ who: 'walt', name: st.rounds === 0 ? 'Walt Pemberly and friends' : 'Pemberly Fund (Walt)', post: base, dil: R.dil, pref: 1, board: st.rounds >= 1, close: clamp(BAL.closeOdds[0] - fudge, 0.4, 0.95) });
    if (st.rounds >= 1) list.push({ who: 'della', name: 'Kilnworth Capital (Della Strand)', post: base * 1.3, dil: R.dil, pref: 2, board: true, close: clamp(BAL.closeOdds[1] - fudge, 0.4, 0.95) });
    if (st.rounds <= 1) list.push({ who: 'angels', name: 'A syndicate of angels', post: base * 0.85, dil: R.dil * 0.6, pref: 1, board: false, close: BAL.closeOdds[2] - fudge });
    list.forEach(function (o) { o.amount = o.post * o.dil; o.round = R.name; });
    return list;
  }
  S.makeOffers = makeOffers;
  function closeRound(st, o) {
    var p = o.amount / o.post;
    // Convert notes at a 20% discount into this round.
    var conv = 0;
    st.cap.notes.forEach(function (n) { conv += n.amount / (o.post * 0.8); });
    var total = p + conv;
    var scale = 1 - total;
    st.cap.you *= scale; st.cap.cto *= scale; st.cap.pool *= scale; st.cap.acc = (st.cap.acc || 0) * scale;
    st.cap.inv.forEach(function (i) { i.pct *= scale; });
    if (conv > 0) st.cap.inv.push({ who: 'walt', name: 'Bridge noteholders', round: 'Bridge', pct: conv, paid: st.cap.notes.reduce(function (a, n) { return a + n.amount; }, 0), pref: 1, board: false });
    st.cap.notes = [];
    st.cap.inv.push({ who: o.who, name: o.name, round: o.round, pct: p, paid: o.amount, pref: o.pref, board: o.board });
    st.cash += o.amount; settle(st); st.rounds++; st.lastPost = o.post; st.stats.raisedTotal += o.amount; st.roundSeason = st.season;
    st.roundHist.push({ name: o.round, post: o.post, amount: o.amount, who: o.name, pref: o.pref, week: st.played, season: st.season });
    st.pipe = 0; st.offers = null;
    st.trust = clamp(st.trust + 7, 0, 100); st.morale = clamp(st.morale + 6, 0, 100); st.hype = clamp(st.hype + 5, 0, 100);
    if (st.cap.you + st.cap.cto < 0.5) lesson(st, 'richking');
    if (o.pref >= 2) st.flags.twox = st.played + 1;
    // The lead's money comes with a hiring plan.
    var rd = CFG.rounds.filter(function (x) { return x.name === o.round; })[0];
    var add = rd && BAL.hirePlan[rd.id];
    if (add) {
      st.hire = { target: staffCount(st) + add, pace: 1, round: rd.name, add: add, who: o.who === 'della' ? 'della' : 'walt' };
      if (st.phase === 'week' && add >= 3) st.inbox.push(useOfFundsItem(st));
    }
  }
  // New shares for one holder; everyone else is diluted so the table still adds up to 100%.
  function issueShares(st, holder, x) {
    var scale = 1 - x;
    st.cap.you *= scale; st.cap.cto *= scale; st.cap.pool *= scale; st.cap.acc = (st.cap.acc || 0) * scale;
    st.cap.inv.forEach(function (i) { i.pct *= scale; });
    st.cap[holder] += x;
  }
  function capTotal(st) { return st.cap.you + st.cap.cto + st.cap.pool + (st.cap.acc || 0) + st.cap.inv.reduce(function (a, i) { return a + i.pct; }, 0); }
  S.capTotal = capTotal;
  function settle(st) {
    if (st.owed > 0 && st.cash > 0) { var p = Math.min(st.owed, st.cash); st.owed -= p; st.cash -= p; }
  }
  function useOfFundsItem(st) {
    var h = st.hire, who = h.who;
    return makeItem(st, { id: 'use-of-funds', who: who, title: 'Use of funds',
      body: (who === 'della' ? 'Della' : 'Walt') + ': The ' + h.round + ' pays for ' + h.add + ' hires by your next review. That was the deck. Recruiters are ready when you are.',
      choices: [
        { t: 'Hire to the plan', fx: { fx: 'hirePace:1', trust: 4 }, r: 'Recruiters booked. Payroll will look different by next month.' },
        { t: 'Hire half, carefully', fx: { fx: 'hirePace:0.5', trust: -5 }, r: 'Half the plan. Your investor wrote “noted” and underlined it.' },
        { t: 'Stay lean for now', fx: { fx: 'hirePace:0', trust: -10, mem: { k: 'lean', who: who, q: 'Stay lean for now.' } }, r: 'The money stays in the bank. So, for now, does the growth.' }
      ] }, { kind: 'event' });
  }
  function acceptOffer(st, i) {
    var o = st.offers && st.offers[i];
    if (!o) return [];
    if (st.roundSeason === st.season) { st.offers = null; return [{ k: 'note', text: 'You already closed a round this season. These term sheets lapse.' }]; }
    var roll = rnd(st);
    if (roll < o.close) {
      closeRound(st, o);
      if (st.unlocked.hire !== true) st.unlocked.hire = true;
      return [{ k: 'cash', d: Math.round(o.amount) }, { k: 'note', text: o.round + ' closed: ' + money(o.amount) + ' at ' + money(o.post) + ' post-money.' }, { k: 'roll', p: o.close, ok: true }];
    }
    st.offers = null; st.pipe = 40; st.trust = clamp(st.trust - 6, 0, 100); st.morale = clamp(st.morale - 6, 0, 100);
    lesson(st, 'fallthrough');
    return [{ k: 'note', text: 'The term sheet collapsed in diligence. Pipeline back to 40.' }, { k: 'roll', p: o.close, ok: false }];
  }
  function generous(st, mode, ch) {
    var R = roundFor(st), base = baseValuation(st);
    if (mode !== 'decline' && st.roundSeason === st.season) { ch.push({ k: 'note', text: 'You already closed a round this season. Della’s offer lapses.' }); return; }
    if (mode === 'sign') closeRound(st, { who: 'della', name: 'Kilnworth Capital (Della Strand)', round: R.name, post: base * 1.4, amount: base * 1.4 * R.dil, pref: 2, board: true });
    else if (mode === 'counter') closeRound(st, { who: 'della', name: 'Kilnworth Capital (Della Strand)', round: R.name, post: base * 1.2, amount: base * 1.2 * R.dil, pref: 1, board: true });
    else { st.pipe = Math.min(st.pipe, 40); return; }
    ch.push({ k: 'note', text: R.name + ' closed: ' + money(st.roundHist[st.roundHist.length - 1].amount) + ' at ' + money(st.lastPost) + ' post-money.' });
  }
  function bridge(st, from) {
    st.lifelines.bridge = true;
    var burn = Math.max(0, -netWeek(st));
    // A bridge buys about three months. It pays old bills first, so a big hole stays a hole.
    var amt = from === 'lender' ? Math.min(st.arr * 0.3, 10 * W(st)) : Math.max(8 * W(st), 50000 * BAL.stageScale[st.season], 12 * burn);
    st.cap.notes.push({ amount: amt, who: from });
    st.cash += amt; settle(st); st.trust = clamp(st.trust - 5, 0, 100); st.flags.bridge = st.played + 1;
    return [{ k: 'cash', d: Math.round(amt) }, { k: 'note', text: 'Bridge note: ' + money(amt) + ', repaid first in any sale.' }];
  }
  function layoffs(st) {
    st.lifelines.layoffs = true;
    var cut = 0, sev = 0;
    Object.keys(st.counts).forEach(function (k) { var n = Math.ceil(st.counts[k] / 2); cut += n; st.counts[k] -= n; sev += n * CFG.staffSalary[k] * BAL.loaded / 52 * 3; });
    // Three weeks of severance each, paid now or owed.
    st.cash -= sev; if (st.cash < 0) { st.owed += -st.cash; st.cash = 0; }
    if (cut === 0) {
      var r = KEY_ROLES.filter(function (x) { return st.keys[x]; }).pop();
      if (r) { delete st.keys[r]; cut = 1; }
    }
    st.morale = clamp(st.morale - 12, 0, 100); st.bond = clamp(st.bond - 6, 0, 100); st.product = clamp(st.product - 3, 0, 100);
    // Customers notice when half the people they talk to are gone.
    var lostArr = st.arr * 0.1; st.arr -= lostArr;
    if (st.salary > 0) st.salary = 0;
    st.hire = null;
    return [{ k: 'note', text: 'Layoffs: ' + cut + ' people' + (sev > 0 ? ', ' + money(sev) + ' in severance' : '') + '. Founder salaries back to zero. Some customers left with their account managers.' }, { k: 'morale', d: -12 }, { k: 'arr', d: -lostArr }];
  }
  function downRound(st) {
    st.lifelines.downround = true;
    var post = Math.max(st.lastPost * 0.55, st.arr * 3, 3e6), amt = Math.max(10 * W(st), post * 0.12);
    closeRound(st, { who: 'della', name: 'Kilnworth Capital (down round)', round: 'Down round', post: post, amount: amt, pref: 1.5, board: true });
    st.rounds = Math.max(0, st.rounds - 1);
    st.trust = clamp(st.trust - 18, 0, 100); st.morale = clamp(st.morale - 14, 0, 100);
    return [{ k: 'cash', d: Math.round(amt) }, { k: 'note', text: 'Down round at ' + money(post) + '. Everyone owns less of more runway.' }];
  }

  /* ---------- Conditions ---------- */
  function cond(st, w) {
    if (!w) return true;
    if (w.s && w.s.indexOf(st.season) < 0) return false;
    if (w.afterWeek != null && st.week < w.afterWeek) return false;
    if (w.beforeWeek != null && st.week >= w.beforeWeek) return false;
    if (w.minArr != null && st.arr < w.minArr) return false;
    if (w.minProduct != null && st.product < w.minProduct) return false;
    if (w.minDebt != null && st.debt < w.minDebt) return false;
    if (w.minHype != null && st.hype < w.minHype) return false;
    if (w.maxHealth != null && st.health > w.maxHealth) return false;
    if (w.maxFit != null && st.fit > w.maxFit) return false;
    if (w.stuck && !(st.fitCap < 58 && st.fit > st.fitCap - 8)) return false;
    if (w.lifestyle && st.lifestyle !== w.lifestyle) return false;
    if (w.diff && st.setup.diff !== w.diff) return false;
    if (w.founder && st.setup.founder !== w.founder) return false;
    if (w.minWeeksPlayed != null && st.played < w.minWeeksPlayed) return false;
    if (w.hire && !st.keys[w.hire]) return false;
    if (w.intern && !(st.bea === 1 || st.bea === 3)) return false;
    if (w.inv) {
      var hw = invested(st, 'walt'), hd = invested(st, 'della');
      if (w.inv === 'walt' && !hw) return false;
      if (w.inv === 'della' && !hd) return false;
      if (w.inv === 'both' && !(hw && hd)) return false;
      if (w.inv === 'waltOnly' && !(hw && !hd)) return false;
    }
    if (w.invested && st.cap.inv.length === 0) return false;
    if (w.cto && !(st.cto === 'in' || st.cto === 'part')) return false;
    if (w.maxBond != null && st.bond > w.maxBond) return false;
    if (w.minTrust != null && st.trust < w.minTrust) return false;
    if (w.runwayBelow != null && !(runway(st) < w.runwayBelow)) return false;
    if (w.runwayAbove != null && !(runway(st) > w.runwayAbove && isFinite(runway(st)))) return false;
    if (w.maxMorale != null && st.morale > w.maxMorale) return false;
    if (w.minStaff != null && staffCount(st) < w.minStaff) return false;
    if (w.rivalAlive && !st.rival.alive) return false;
    if (w.rivalWeak && !(st.rival.alive && st.rival.weak)) return false;
    if (w.target && !targetOf(st)) return false;
    if (w.minKeys != null && keyCount(st) < w.minKeys) return false;
    if (w.office != null && st.office !== w.office) return false;
    if (w.noMem && memOf(st, w.noMem)) return false;
    if (w.noRoundAfter != null && !(st.rounds >= 1 && st.rounds <= 2)) return false;
    return true;
  }
  S.cond = cond;

  /* ---------- Inbox ---------- */
  function evById(id) {
    var all = C.events.concat(C.finales, C.exitEvents);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  S.evById = evById;
  function senderOf(st, ev) {
    var who = ev.who;
    if (who === 'target') { var t = targetOf(st); return t ? t.role : null; }
    if (KEY_ROLES.indexOf(who) >= 0 && !st.keys[who]) who = ev.fallback || null;
    if (who === 'della' && !invested(st, 'della') && ev.fallback) who = ev.fallback;
    if (who === 'bea' && !st.bea && ev.fallback && ev.id !== 'intern' && ev.id !== 'bea-rival') who = ev.fallback;
    if (who === 'cto' && st.cto === 'gone' && ev.id !== 'cto-step-back') who = 'walt';
    return who;
  }
  function oddsOf(st, p) {
    if (p == null) return null;
    if (typeof p === 'number') return p;
    var v = p.b;
    if (p.a) v += (attr(st, p.a) - 10) * p.k;
    if (p.st) v += statFor(st, p.st) * p.k;
    if (st.health < 30) v -= 0.08;
    return clamp(v, 0.05, 0.95);
  }
  function statFor(st, k) {
    if (k === 'arrK') return Math.min(100, st.arr / 1000);
    if (k === 'growthPct') return clamp(gAnnual(st) * 100, 0, 150);
    if (k === 'team') return teamScore(st) * 100;
    return st[k] || 0;
  }
  function makeItem(st, ev, extra) {
    extra = extra || {};
    var who = extra.who || senderOf(st, ev);
    var vars = extra.vars || {};
    var memK = ev.needMem;
    if (memK) {
      var m = memOf(st, memK) || (ev.altMem && memOf(st, ev.altMem));
      if (m) { vars.when = fmtMonth(m.at).replace(/ \d{4}$/, function (y) { return new Date(m.at).getUTCFullYear() === new Date(weekDate(st)).getUTCFullYear() ? '' : y; }).replace(/^/, 'In '); vars.quote = m.q; }
    } else if (ev.id === 'fudge-found') {
      var mf = memOf(st, 'fudge'); if (mf) { vars.when = 'In ' + fmtMonth(mf.at); vars.quote = mf.q; }
    } else if (ev.id === 'aiwash-found') {
      var ma = memOf(st, 'aiwash'); if (ma) { vars.when = 'In ' + fmtMonth(ma.at); vars.quote = ma.q; }
    }
    var tgt = targetOf(st);
    if (tgt) vars.name = tgt.name.split(' ')[0];
    if (who) vars.who = firstName(castName(st, who));
    vars.acv = vars.acv || money(acv(st));
    var it = {
      id: 'i' + (st.nextId++), kind: extra.kind || 'event', ev: ev.id, who: who, title: fill(st, ev.title, vars),
      body: fill(st, ev.body, vars), art: ev.art || null, need: extra.need !== false, answered: null, result: null,
      opts: [], week: st.played
    };
    var scarFree = st.setup.founder === 'repeat' && !st.scar[st.season];
    (extra.choices || ev.choices).forEach(function (c) {
      if (c.need === 'ipo' && !ipoEligible(st).ok) return;
      if (c.need === 'standing' && !st.standing) return;
      var o = { t: fill(st, c.t, vars), p: oddsOf(st, c.p), fx: c.fx, win: c.win, lose: c.lose, r: c.r && fill(st, c.r, vars), rw: c.rw && fill(st, c.rw, vars), rl: c.rl && fill(st, c.rl, vars), acv: extra.acv };
      var all = [c.fx, c.win, c.lose].filter(Boolean);
      var comes = all.some(function (f) { return f.later || (f.flag && ['fudged', 'aiwash', 'datause', 'promise', 'messyBooks', 'noncompliant', 'overspend'].indexOf([].concat(f.flag)[0]) >= 0); });
      if (scarFree && comes) { o.hint = 'Scar tissue: this one comes back.'; scarFree = false; it.scar = true; }
      it.opts.push(o);
    });
    it.vars = vars;
    return it;
  }
  S.makeItem = makeItem;
  function note(st, who, title, body, extra) {
    var it = { id: 'i' + (st.nextId++), kind: 'note', who: who, title: title, body: body, need: false, answered: null, opts: [], week: st.played };
    if (extra) Object.keys(extra).forEach(function (k) { it[k] = extra[k]; });
    return it;
  }

  function startWeek(st) {
    st.inbox = [];
    st.newLessons = [];
    var dec = 0, lastWeek = st.week === seasonWeeks(st.season) - 1;
    // Recovering: decisions go to Hana.
    // 1. Scheduled items due.
    var due = [];
    st.sched = st.sched.filter(function (s) {
      var isDue = typeof s.at === 'number' ? s.at <= st.played : (s.at.season < st.season || (s.at.season === st.season && st.week >= s.at.week - 1));
      if (isDue) { due.push(s); return false; }
      return true;
    });
    due.forEach(function (s) {
      var ev = evById(s.id);
      if (!ev || st.seen[s.id]) return;
      if (ev.needMem && !(memOf(st, ev.needMem) || (ev.altMem && memOf(st, ev.altMem)))) return;
      if (ev.when && !cond(st, ev.when)) return;
      if (s.id === 'fudge-found' && !st.flags.fudged) return;
      if (s.id === 'aiwash-found' && !st.flags.aiwash) return;
      if (s.id === 'data-leak' && !st.flags.datause) return;
      if (s.id === 'promise-due' && !st.flags.promise) return;
      if (s.id === 'books' && !st.flags.messyBooks) return;
      if (s.id === 'fine' && !st.flags.noncompliant) return;
      if (dec >= 3) { st.sched.push({ id: s.id, at: st.played + 1 }); return; }
      if (s.id === 'match-back' && !targetOf(st)) return;
      st.seen[s.id] = true; st.inbox.push(makeItem(st, ev)); dec++;
    });
    // 2. Finale or exit-path event.
    if (st.season === 3) exitWeek(st);
    else if (lastWeek) { var fi = finaleItem(st); if (fi) { st.inbox.unshift(fi); dec++; } }
    // 3. Lifeline when cash is short.
    var rw = runway(st);
    var lvl = st.owed > 0 || st.cash <= 0 ? 3 : rw < 3 ? 3 : rw < 5 ? 2 : rw < 8 ? 1 : 0;
    if (lvl > st.warn && st.season < 3 || (st.season === 3 && lvl > st.warn && st.path !== 'ipo')) {
      st.warn = Math.min(3, st.warn + 1);
      st.stats.warnings = (st.stats.warnings || []).concat(st.played);
      st.inbox.unshift(lifelineItem(st)); dec++;
    } else if (lvl === 0 && st.warn > 0 && rw > 14) {
      st.warn = Math.max(0, st.warn - 1);
    }
    // 4. Term sheets.
    if (st.offers && st.offers.length) { st.inbox.push(offerItem(st)); dec++; }
    else if (st.offers && st.offers.length === 0) {
      st.inbox.push(note(st, 'walt', 'They’ll pass', 'Walt: Everyone loved the meeting. Everyone will pass. They want more traction first. Translation: more customers, then call them.'));
      st.offers = null; st.pipe = 35;
    }
    // 5. Board trouble.
    if (lostMajority(st) && st.trust < 22 && st.boardWarned !== st.season && !st.ending && st.season < 3) {
      st.boardWarned = st.season; var bc = evById('board-ceo'); st.inbox.unshift(makeItem(st, bc)); dec++;
    }
    // 6. Random events.
    if (st.season < 3 || st.path !== 'ipo') {
      var nRand = (dec === 0 ? 1 : dec === 1 ? (rnd(st) < 0.3 ? 1 : 0) : 0);
      if (st.week === 0 && st.season === 0) nRand = 1;
      if (st.season === 3 && dec > 0) nRand = 0;
      for (var i = 0; i < nRand; i++) {
        var ev = pickEvent(st);
        if (ev) { st.seen[ev.id] = true; st.inbox.push(makeItem(st, ev)); dec++; }
      }
    }
    // 7. Candidates from hiring.
    Object.keys(st.cand).forEach(function (r) {
      var c = st.cand[r];
      if (c.passed || c.shown === st.played) return;
      if (c.fresh || c.kept) { st.inbox.push(candidateItem(st, r)); c.fresh = false; c.kept = false; c.shown = st.played; }
    });
    // 8. News.
    newsForWeek(st);
    // 9. Colour and teaching notes, to reach at least two items.
    teach(st);
    if (st.inbox.length < 2) colour(st);
    if (st.inbox.length < 2) colour(st);
    // Week one welcome.
    if (st.played === 0) st.inbox.unshift(note(st, 'cto', 'Week one', 'Hana: Plan your five days below, answer anything marked Decision, then Continue. Days 6 and 7 are overtime. They count, and so does your health.', { welcome: true }));
    // Recovering founder: Hana answers.
    if (st.outWeeks > 0) {
      st.inbox.forEach(function (it) {
        if (it.need && it.opts.length && it.kind !== 'finale') {
          var idx = safestChoice(st, it); answer(st, it.id, idx, true); it.auto = true;
        }
      });
    }
    st.weekGoal = weekGoal(st);
    // Pre-fill the plan from last week.
    if (!st.plan) st.plan = defaultPlan(st);
    st.plan = st.plan.map(function (a) { return a && st.unlocked[a] && actionAllowed(st, a) ? a : null; });
  }
  S.startWeek = startWeek;

  function safestChoice(st, it) {
    var best = 0, bs = -1e9;
    it.opts.forEach(function (o, i) {
      var s = (o.p == null ? 0.2 : -Math.abs(0.5 - o.p));
      if (o.fx && o.fx.fx && /removed|acquihire|sellGiant|firesale/.test(o.fx.fx)) s -= 10;
      if (s > bs) { bs = s; best = i; }
    });
    return best;
  }

  function pickEvent(st) {
    var pool = C.events.filter(function (e) {
      if (e.sched || st.seen[e.id]) return false;
      if (e.needMem) return false;
      if (!cond(st, e.when)) return false;
      var who = senderOf(st, e);
      if (!who) return false;
      return true;
    });
    if (!pool.length) return null;
    var ws = pool.map(function (e) {
      var w = e.w || 1;
      if (e.id === 'poach' && st.keys.ml && st.keys.ml.trait === 'flight') w *= 3;
      if (e.id === 'acquihire' && st.flags.licenceDeals) w *= 2;
      if (e.id === 'overpromise' && st.keys.sales && st.keys.sales.trait === 'overpromise') w *= 3;
      if (e.id === 'perfectionist' && st.keys.design && st.keys.design.trait === 'perfectionist') w *= 3;
      if (e.id === 'misfit' && st.keys.ops && st.keys.ops.trait === 'process') w *= 3;
      if (e.id === 'giant-copy' && st.flags.giantNews) w *= 2;
      return w;
    });
    var tot = ws.reduce(function (a, b) { return a + b; }, 0), r = rnd(st) * tot;
    for (var i = 0; i < pool.length; i++) { r -= ws[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }

  function finaleItem(st) {
    var it;
    if (st.season === 0) it = makeItem(st, evById('demo-day'));
    else if (st.season === 1) {
      var R = roundFor(st), ratio = (st.arr + 1) / R.arr;
      if (st.roundSeason === st.season) it = makeItem(st, evById('board-meeting'));
      else if (st.rounds < CFG.rounds.length && (ratio >= 0.45 || (st.pipe >= 60 && ratio >= 0.25))) {
        it = makeItem(st, evById('generous'), { vars: { gval: money(baseValuation(st) * 1.4) } });
      } else it = makeItem(st, evById('quiet-seed'));
    } else if (st.season === 2) {
      var price = Math.max(markValue(st) * (1.05 + rnd(st) * 0.3), st.lastPost * 1.1, st.arr * 6);
      if (st.arr < 1.2e6) { it = makeItem(st, evById('giant-shrug')); it.kind = 'finale'; return it; }
      st.giant = { price: price };
      it = makeItem(st, evById('giant-offer'), { vars: { price: money(price) } });
      if (st.cap.inv.length) {
        var f = makeItem(st, evById('sale-fight'), { vars: { fightLine: fightLine(st, price) } });
        st.inbox.push(f);
      }
    }
    if (it) it.kind = 'finale';
    return it;
  }
  function fightLine(st, price) {
    var w = waterfall(st, price);
    var d = w.investors.filter(function (x) { return x.pref >= 2; })[0];
    if (d) return 'With her 2x preference, ' + d.name.split(' (')[0] + ' takes ' + money(d.take) + ' of ' + money(price) + '. Walt wants to keep going.';
    return 'Investors would take ' + money(w.investors.reduce(function (a, x) { return a + x.take; }, 0)) + ' of ' + money(price) + '. Some want to sell; some want to wait.';
  }

  function runwayText(rw) {
    if (!isFinite(rw)) return 'no end in sight';
    if (rw < 1) return 'less than a week';
    var n = Math.floor(rw); return n + (n === 1 ? ' week' : ' weeks');
  }
  // Insiders bridge companies they still believe in; new money for a down round wants growth. Both show their odds.
  function bridgeOdds(st) {
    var p = 0.1 + st.trust * 0.004 + clamp(growth4(st), 0, 0.05) * 5 + (defaultAlive(st) ? 0.1 : 0);
    // Unpaid bills make insiders nervous: the bridge has to cover the past before the future.
    if (st.owed > 0) p -= 0.15;
    return Math.round(clamp(p, 0.1, 0.85) * 100) / 100;
  }
  function downChoice(st) {
    var p = Math.round(clamp(0.25 + clamp(growth4(st), 0, 0.05) * 6 + st.fit / 250 + (st.flags.scandal ? -0.2 : 0), 0.1, 0.85) * 100) / 100;
    return { t: 'Take a down round', p: p, win: { fx: 'downround' }, rw: 'Signed. Nobody celebrated.', lose: { trust: -4, morale: -4, fx: 'noDown' }, rl: 'Three funds took the meeting. None took the deal.' };
  }
  function lifelineItem(st) {
    var lvl = st.warn;
    var rw = runway(st);
    var body = C.lifeline.bodies[lvl - 1];
    var ch = [], used = st.lifelines;
    if (!used.bridge && st.cap.inv.length) ch.push({ t: 'Ask investors for a bridge', p: bridgeOdds(st), win: { fx: 'bridge:walt' }, rw: 'Bridge signed. It buys months, not answers.', lose: { trust: -6, fx: 'noBridge' }, rl: 'They passed. Politely, together, in one email.' });
    else if (!used.bridge && st.arr >= 40000 * BAL.stageScale[st.season]) ch.push({ t: 'Borrow against revenue', fx: { fx: 'bridge:lender' }, r: 'A lender advanced cash against future revenue. Future you will pay.' });
    var people = st.counts.eng + st.counts.sales + st.counts.ops + st.counts.growth + keyCount(st);
    if (!used.layoffs && people > 0) ch.push({ t: 'Lay off half the team', fx: { fx: 'layoffs' }, r: 'The worst Tuesday of your life. Burn fell by half.' });
    else if (!used.downround && st.cap.inv.length && st.arr >= 100000 * BAL.stageScale[st.season]) ch.push(downChoice(st));
    else if (!used.freelance && st.season < 2) ch.push({ t: 'Freelance hard for a month', fx: { fx: 'freelanceMonth' }, r: 'A month of client work. The rent is paid. The product waited.' });
    else if (st.lifestyle !== 'couch') ch.push({ t: 'Move onto the office couch', fx: { fx: 'lifestyle:couch', morale: -4 }, r: 'Your rent is now zero and so is your privacy.' });
    if (lvl >= 3) ch.push({ t: 'Sell the IP and stop', fx: { fx: 'firesale' }, r: 'The code found a buyer. The company did not.' });
    else ch.push({ t: 'Not yet', fx: {}, r: lvl === 1 ? 'Hana drew the runway on the whiteboard as a line. It is a short line.' : 'Hana rubbed out last week’s line and drew a shorter one. Nobody mentioned it.' });
    ch = ch.slice(-3);
    var it = makeItem(st, { id: 'lifeline', who: 'cto', title: lvl >= 3 ? 'Last warning' : 'Runway warning ' + lvl, body: body, choices: ch }, { kind: 'lifeline', vars: { runwayText: runwayText(rw) } });
    it.warnLevel = lvl;
    return it;
  }
  // Landing from a break short of cash: decide before the season starts.
  function emergencyItem(st) {
    var rw = runway(st), ch = [], used = st.lifelines;
    var people = staffCount(st) + keyCount(st);
    if (!used.bridge && st.cap.inv.length) ch.push({ t: 'Ask investors for a bridge', p: bridgeOdds(st), win: { fx: 'bridge:walt' }, rw: 'They wired it with a note: “last time”. It buys months, not answers.',
      lose: { trust: -6, morale: -4, fx: 'noBridge' }, rl: 'They passed. Politely, together, in one email.' });
    else if (!used.downround && st.cap.inv.length && st.arr >= 100000 * BAL.stageScale[st.season]) ch.push(downChoice(st));
    else if (!used.bridge && st.arr >= 40000 * BAL.stageScale[st.season]) ch.push({ t: 'Borrow against revenue', fx: { fx: 'bridge:lender' }, r: 'A lender advanced cash against future revenue. Future you will pay.' });
    if (!used.layoffs && people > 0) ch.push({ t: 'Lay off half the team', fx: { fx: 'layoffs' }, r: 'The worst Tuesday of your life. Burn fell by half.' });
    var lifelinesLeft = ch.length;
    if (ch.length < 2) ch.push({ t: 'Push on and raise fast', fx: { pipe: 20 }, r: 'Hana cleared every meeting for a fortnight and started a spreadsheet called “anyone”.' });
    // Selling up is on the table only when the usual lifelines are gone.
    if (lifelinesLeft < 2) ch.push({ t: 'Sell the IP and stop', fx: { fx: 'firesale' }, r: 'The code found a buyer. The company did not.' });
    var body = st.owed > 0 ? 'We landed with ' + money(st.owed) + ' of unpaid bills and no cash. Payroll is Friday. We decide today.' :
      'We landed with ' + runwayText(rw) + ' of cash. The break cost more than the plan. We decide today.';
    var it = makeItem(st, { id: 'emergency', who: 'cto', title: 'Emergency on landing', body: body, choices: ch }, { kind: 'lifeline' });
    it.warnLevel = 1;
    return it;
  }
  S.lifelineItem = lifelineItem;
  S.emergencyPending = function (st) {
    var m = st.montage;
    if (!m || !m.emergencyId) return null;
    var it = st.inbox.filter(function (x) { return x.id === m.emergencyId; })[0];
    return it && it.answered == null ? it : null;
  };
  function offerItem(st) {
    var o = st.offers;
    var ch = o.map(function (x, i) {
      return { t: firstWord(x.name) + ': ' + money(x.amount) + ' at ' + money(x.post), fx: { fx: 'acceptOffer:' + i } };
    }).slice(0, 2);
    ch.push({ t: 'Decline them all', fx: { fx: 'declineOffers' } });
    var it = makeItem(st, { id: 'offers', who: o[0].who === 'della' ? 'della' : 'walt', title: 'Term sheets: ' + o[0].round,
      body: [o.length + ' funds want in on your ' + o[0].round + '. The higher price comes with the harder terms. Each sheet shows its odds of closing.',
        'Term sheets for your ' + o[0].round + ', ' + o.length + ' of them. Compare the price, the preference and who gets a board seat before you sign.',
        'Your ' + o[0].round + ' is real: ' + o.length + ' offers. One pays more today; one costs less in a sale. Diligence can still sink either.'][st.rounds % 3], choices: ch }, { kind: 'offer' });
    it.offers = o.slice(0, 2).map(function (x) { return JSON.parse(JSON.stringify(x)); });
    it.opts.forEach(function (op, i) { if (o[i] && i < 2) op.p = null; });
    return it;
  }
  function firstWord(n) { return n.split(' (')[0].replace(' and friends', '').replace('A syndicate of angels', 'Angels'); }
  function candidateItem(st, role) {
    var c = st.cand[role], rr = ratingRange(c), cast = C.cast[role];
    var acc = clamp(0.5 + st.rep / 250 + st.hype / 500 + (runway(st) > 26 ? 0.12 : -0.1), 0.2, 0.95);
    var it = makeItem(st, { id: 'cand-' + role, who: role, title: 'Candidate: ' + cast.name,
      body: cast.name + ', ' + cast.role.toLowerCase() + '. Rated ' + rr[0] + '–' + rr[1] + ' out of 20 so far. Asks ' + money(c.salary) + ' a year and 0.4% equity. ' + C.keyHires[role].does,
      choices: [
        { t: 'Make an offer', p: acc, win: { fx: 'hireKey:' + role }, rw: cast.name + ' said yes.', lose: { fx: 'passCand:' + role }, rl: cast.name + ' took another offer.' },
        { t: 'Keep interviewing', fx: { fx: 'interview:' + role }, r: 'Another round. The range narrows.' },
        { t: 'Pass', fx: { fx: 'passCand:' + role }, r: 'Passed.' } ] }, { kind: 'candidate', need: false, who: role });
    it.cand = { role: role, range: rr };
    return it;
  }

  function newsForWeek(st) {
    var from = weekDate(st), to = from + 7 * DAY;
    var cutoff = utc(CFG.newsCutoff);
    var items = C.news.filter(function (n) { var d = utc(n.d); return d >= from && d < to && !st.newsSeen[n.id]; })
      .map(function (n) { return { n: n, imagined: false }; })
      .concat(C.imagined.filter(function (n) { var d = utc(n.d); return d > cutoff && d >= from && d < to && !st.newsSeen[n.id]; }).map(function (n) { return { n: n, imagined: true }; }));
    items.slice(0, 2).forEach(function (x) {
      st.newsSeen[x.n.id] = true;
      var fxText = applyNews(st, x.n);
      st.inbox.push(newsItem(st, x.n, x.imagined, fxText));
    });
  }
  function newsItem(st, n, imagined, fxText) {
    return { id: 'i' + (st.nextId++), kind: 'news', who: null, title: n.h, body: n.game, need: false, answered: null, opts: [], week: st.played,
      news: { imagined: imagined, src: n.src || null, url: n.url || null, date: fmtDate(utc(n.d)), game: n.game, fxText: fxText } };
  }
  function applyNews(st, n) {
    var fx = n.fx || {};
    if (fx.margin) st.margin = clamp(st.margin + fx.margin, 10, 88);
    if (fx.mood) st.mood = clamp(st.mood + fx.mood, 0.6, 1.5);
    if (fx.exit) st.exitMood = clamp(st.exitMood + fx.exit, 0.7, 1.5);
    if (fx.hype) st.hype = clamp(st.hype + fx.hype, 0, 100);
    if (fx.hireBoost) st.mods.push({ k: 'hire', v: 2, until: st.played + fx.hireBoost });
    if (fx.pipeMod) st.mods.push({ k: 'pipe', v: fx.pipeMod[0], until: st.played + fx.pipeMod[1] });
    if (fx.gpu) st.mods.push({ k: 'compute', v: 0.18, until: st.played + 8 });
    [fx.space, fx.space2].forEach(function (s) { if (s) st.spaceMood[s[0]] = (st.spaceMood[s[0]] || 0) + s[1]; });
    if (fx.exitSpace && fx.exitSpace[0] === st.setup.space) st.exitMood += fx.exitSpace[1];
    if (fx.platform && st.moat < 25 && st.arr > 0) { st.arr *= 0.92; }
    if (fx.giant) st.flags.giantNews = st.played + 1;
    if (fx.licence) st.flags.licenceDeals = true;
    if (fx.stayBonus) st.flags.stayBonus = true;
    if (fx.rivalHit) st.rival.weak = true;
    if (fx.lesson) lesson(st, fx.lesson);
    if (fx.event && st.phase !== 'montage') {
      var ev = evById(fx.event);
      if (ev && !st.seen[fx.event] && (fx.event !== 'regulation' || ['health', 'legal', 'transport', 'food'].indexOf(st.setup.space) >= 0 || true)) st.sched.push({ id: fx.event, at: st.played + 1 });
    }
    if (n.id === 'news-2026-09-claude-opus-5-5' || n.id === 'news-2026-05-gemini-3-5') st.sched.push({ id: 'price-cut', at: st.played + 1 });
    return n.game;
  }

  function teach(st) {
    var rw = runway(st);
    if (!st.flags.taughtRunway && isFinite(rw) && rw < 30 && st.played > 0) {
      st.flags.taughtRunway = 1;
      st.inbox.push(note(st, 'cto', 'How long the money lasts', 'Hana: At this burn, our cash lasts ' + Math.floor(rw) + ' weeks. That number is called runway. It is at the top of the screen, and it is the one that matters.'));
    }
    if (st.played === 1) lesson(st, 'default');
    if (!st.flags.taughtHire && st.unlocked.hire && st.played > 0) {
      st.flags.taughtHire = 1;
      st.inbox.push(note(st, 'cto', 'Hiring is open', 'Hana: We can afford to look for people now. A day on Hire finds a candidate and narrows their rating. Ratings are ranges until you have met them properly.'));
    }
  }
  function colour(st) {
    var pool = C.colour.filter(function (c) {
      if (c.s.indexOf(st.season) < 0 || st.seen['c' + c.t.length + c.who]) return false;
      if (c.inv && !invested(st, c.inv)) return false;
      if (c.hire === 'bea' && !st.bea) return false;
      if (c.hire && c.hire !== 'bea' && !st.keys[c.hire]) return false;
      if (c.who === 'cto' && st.cto === 'gone') return false;
      return true;
    });
    if (!pool.length) return;
    var c = pick(st, pool);
    st.seen['c' + c.t.length + c.who] = true;
    st.inbox.push(note(st, c.who, castName(st, c.who), fill(st, c.t)));
  }

  /* ---------- Exit season ---------- */
  function ipoEligible(st) {
    var why = [];
    // Bankers look at where ARR will be when the shares are priced, three weeks out.
    var left = st.season === 3 ? Math.max(0, 3 - st.week) : 3;
    var proj = st.arr * Math.pow(1 + clamp(growth4(st), 0, 0.08), left);
    if (proj < BAL.ipoArr) why.push('Going public needs about ' + money(BAL.ipoArr) + ' ARR by pricing. You are on course for ' + money(proj) + '.');
    if (gAnnual(st) < 0.25) why.push('Growth below 25% a year.');
    if (st.trust < 35) why.push('Investor trust too low.');
    if (st.flags.scandal || st.flags.fudged || st.flags.aiwash || st.flags.datause) why.push('An unresolved scandal.');
    if (st.flags.messyBooks) why.push('Books not clean.');
    return { ok: why.length === 0, why: why };
  }
  S.ipoEligible = ipoEligible;
  function exitWeek(st) {
    var it;
    if (st.week === 0) {
      var el = ipoEligible(st);
      it = makeItem(st, evById('endgame'), { vars: { ipoNote: el.ok ? 'You qualify to go public.' : el.why[0] } });
      it.kind = 'finale'; st.inbox.push(it); return;
    }
    if (st.path === 'ipo' || st.path === 'sale') {
      if (st.week === 1) { st.inbox.push(makeItem(st, evById('pick-bank'))); return; }
      if (st.week === 2) {
        var old = oldChoice(st);
        st.inbox.push(makeItem(st, evById(st.path === 'ipo' ? 'roadshow' : 'resurface'), { vars: { oldChoice: old } }));
        if (st.path === 'ipo') st.inbox.push(makeItem(st, evById('resurface'), { vars: { oldChoice: old } }));
        return;
      }
      if (st.week === 3) {
        if (st.path === 'ipo') {
          var cover = (2 + st.ipo.q * 8 + st.mood * 2 + rnd(st) * 3).toFixed(1);
          var px = ipoPriceRange(st);
          it = makeItem(st, evById('price'), { vars: { cover: cover, range: '$' + px[0] + '–$' + px[1] } });
          it.kind = 'finale'; st.inbox.push(it); return;
        }
        makeSaleOffers(st);
        var offs = st.saleOffers.slice(0, 2);
        var line = offs.map(function (o) { return o.buyer + ': ' + money(o.price) + '.'; }).join(' ');
        var ch = offs.map(function (o, i) { return { t: 'Sign with ' + o.short + ', ' + money(o.price), fx: { fx: 'signOffer:' + i } }; });
        ch.push({ t: 'Walk away, stay private', fx: { fx: 'stayPrivate' } });
        it = makeItem(st, evById('sign'), { vars: { offerLine: line }, choices: ch });
        it.kind = 'finale'; it.saleOffers = offs;
        st.inbox.push(it);
        if (st.cap.inv.length) st.inbox.push(makeItem(st, evById('sale-fight'), { vars: { fightLine: fightLine(st, offs[0].price) } }));
        return;
      }
    }
    if (st.path === 'private' && st.week === 3) {
      it = makeItem(st, evById('private-final'));
      it.kind = 'finale'; st.inbox.push(it);
    }
  }
  function oldChoice(st) {
    var m = memOf(st, 'fudge') || memOf(st, 'aiwash') || memOf(st, 'promise') || memOf(st, 'split') || memOf(st, 'wedding') || memOf(st, 'pilot');
    if (st.flags.nda) return 'a quiet settlement after a customer’s memo appeared in another customer’s output';
    if (m) return 'in ' + fmtMonth(m.at) + ' you chose “' + m.q + '”';
    if (st.flags.pivoted) return 'the pivot, and the customers it left behind';
    return 'the founder’s habit of replying all';
  }
  function makeSaleOffers(st) {
    var g = gAnnual(st), pp = pips(st);
    var base = st.arr * clamp(5 + 7 * g, 4, 18) * st.mood * st.exitMood * (0.82 + pp.up * 0.06) * (st.ipo.reach || 1) * (1 + st.ipo.q) * (0.9 + st.moat / 400);
    base = Math.max(base, st.lastPost * 0.7, st.arr * 3);
    // Buyers can tell when a company is out of cash: a distressed sale pays a few times revenue, not the last price.
    var distressed = st.owed > 0 || st.warn >= 2;
    if (distressed) base = st.arr * clamp(2 + 3 * g, 1.5, 4) * st.exitMood;
    st.saleDistressed = distressed;
    var list = [
      { buyer: 'Omnilith', short: 'Omnilith', price: base * (0.95 + rnd(st) * 0.22) * (st.flags.refusedGiant ? 0.88 : 1) },
      { buyer: C.pe, short: 'Brackwater', price: base * (0.82 + rnd(st) * 0.14) },
      { buyer: topLeague(st), short: topLeague(st), price: base * (0.85 + rnd(st) * 0.2) }
    ];
    list.sort(function (a, b) { return b.price - a.price; });
    st.saleOffers = list;
  }
  function topLeague(st) { var t = st.league.filter(function (l) { return !l.dead && !l.rival; }).sort(function (a, b) { return b.v - a.v; })[0]; return t ? t.name : 'Opaline'; }
  function ipoPriceRange(st) {
    var m = ipoMultiple(st), shares = 100e6 + st.arr / 400;
    var v = st.arr * m / shares;
    return [Math.max(8, Math.round(v * 0.92)), Math.max(10, Math.round(v * 1.06))];
  }
  // How the market greets the listing: growth sets the ceiling, the IPO window (luck and mood) can knock it down a class.
  function ipoClass(st) {
    if (st.ipo && st.ipo.cls) return st.ipo.cls;
    var g = gAnnual(st), base = g >= 0.8 ? 2 : g >= 0.3 ? 1 : 0;
    var w = rnd(st) + (st.mood - 1) * 0.5;
    if (w < 0.5) base -= 1;
    var cls = ['poor', 'typical', 'great'][clamp(base, 0, 2)];
    if (st.ipo) st.ipo.cls = cls;
    return cls;
  }
  function ipoMultiple(st) {
    // Revenue multiples at pricing: research/startup-reality.md section 6.4.
    var cls = ipoClass(st), r = { poor: [5, 8], typical: [10, 20], great: [30, 42] }[cls];
    var pos = clamp(0.3 + st.ipo.q * 1.2 + (st.mood - 1) + (st.margin - 55) / 100 + st.moat / 400, 0, 1);
    return r[0] + (r[1] - r[0]) * pos;
  }
  function ipoDay(st) {
    var cls = ipoClass(st), choice = st.ipo.priceChoice;
    var m = ipoMultiple(st) * (choice === 'low' ? 0.9 : choice === 'high' ? 1.1 : 1);
    var offerVal = st.arr * m;
    // Section 6.4 ranges; the position is skewed low, so a +250% day is rare.
    var d1r = { poor: [-0.2, 0], typical: [0.1, 0.3], great: [0.6, 2.5] }[cls];
    var pos = clamp(rnd(st) * 0.8 + 0.05 + st.ipo.q * 0.6 + (st.mood - 1) * 0.5 + (choice === 'low' ? 0.2 : choice === 'high' ? -0.25 : 0), 0, 1);
    var day1 = d1r[0] + (d1r[1] - d1r[0]) * pos * pos;
    if (choice === 'high' && rnd(st) < 0.3) day1 -= 0.12;
    var drr = { poor: [-0.7, -0.5], typical: [-0.3, -0.1], great: [0, 0.4] }[cls];
    var drift = drr[0] + (drr[1] - drr[0]) * clamp(rnd(st) * 0.8 + (st.mood - 1) + st.moat / 250, 0, 1);
    var closeVal = offerVal * (1 + day1), sixVal = closeVal * (1 + drift);
    // Day one: indicated at the offer price until the first trade, an opening jump, then a trading day with a shape.
    var close = 1 + day1;
    var open = 1 + day1 * (day1 > 0 ? 1.1 + rnd(st) * 0.4 : 0.5);
    var swing = (Math.abs(close - open) * 0.5 + 0.05 * close) * (rnd(st) < 0.5 ? 1 : -1), ph = rnd(st) * 6;
    var intraday = [], n = 64, pre = 8, i;
    for (i = 0; i <= n; i++) {
      if (i < pre) { intraday.push(1); continue; }
      var t = (i - pre) / (n - pre);
      var v = open + (close - open) * t + swing * Math.sin(Math.PI * t) * 0.6 + Math.sin(2 * Math.PI * t * 1.5 + ph) * 0.02 * close + (rnd(st) - 0.5) * 0.03 * close;
      intraday.push(Math.max(0.2, i === n ? close : v));
    }
    var six = [], wN = 26, fin = (1 + day1) * (1 + drift), dip = drift < 0 ? 0.08 : 0.03, pk = 22;
    for (i = 0; i <= wN; i++) {
      var b;
      // Up to week 22 the price drifts towards a level a little above where it ends; lock-up expiry then pulls it down to the final price.
      if (i <= pk) { var tt = i / pk; b = (1 + day1) + (fin * (1 + dip) - (1 + day1)) * Math.pow(tt, 1.2); }
      else b = fin * (1 + dip * (wN - i) / (wN - pk));
      var fade = Math.min(1, (wN - i) / 3);
      six.push(i === 0 ? 1 + day1 : i === wN ? fin : Math.max(0.15, b + (rnd(st) - 0.5) * 0.05 * (1 + day1) * fade));
    }
    var dil = 0.86;
    st.ipo.result = { cls: cls, multiple: m, offerVal: offerVal, closeVal: closeVal, sixVal: sixVal, day1: day1, drift: drift, intraday: intraday, six: six, open: open,
      you: st.cap.you * dil, raised: offerVal * (1 - dil), priceChoice: choice, pre: pre };
    lesson(st, 'lockup');
    endGame(st, 'ipo');
  }

  /* ---------- Answering ---------- */
  function answer(st, itemId, idx, auto) {
    var it = st.inbox.filter(function (x) { return x.id === itemId; })[0];
    if (!it || it.answered != null || !it.opts[idx]) return null;
    var o = it.opts[idx], ch = [], text = o.r || '', ok = null, roll = null;
    var ctx = { vars: it.vars, acv: o.acv };
    if (o.p != null) {
      roll = rnd(st); ok = roll < o.p;
      ch = apply(st, ok ? o.win : o.lose, ctx);
      text = ok ? o.rw : o.rl;
    } else ch = apply(st, o.fx, ctx);
    if (it.scar) st.scar[st.season] = true;
    var rollCh = ch.filter(function (c) { return c.k === 'roll'; })[0];
    it.answered = idx;
    it.result = { text: text || '', ch: ch.filter(function (c) { return c.k !== 'roll'; }), p: o.p != null ? o.p : rollCh ? rollCh.p : null, ok: o.p != null ? ok : rollCh ? rollCh.ok : null, auto: !!auto };
    st.stats.events++;
    var lessonMap = { clash: 'cofounder', 'giant-copy': 'competitors', 'founder-mode': 'foundermode', ghost: 'fallthrough', misfit: 'hireslow', 'gpu-bill': 'margin', pivot: 'love', 'fudge-found': 'mistakes' };
    if (lessonMap[it.ev]) lesson(st, lessonMap[it.ev]);
    if (st.ending) it.result.ending = true;
    return it.result;
  }
  S.answer = answer;
  S.waiting = function (st) { return st.inbox.filter(function (x) { return x.need && x.opts.length && x.answered == null; }); };

  /* ---------- Plan ---------- */
  function actionAllowed(st, a) {
    if (a === 'freelance' && st.season > 1) return false;
    return true;
  }
  S.actionAllowed = actionAllowed;
  S.availableActions = function (st) { return C.actions.filter(function (a) { return st.unlocked[a.id] && actionAllowed(st, a.id); }); };
  S.setPlan = function (st, plan) {
    var p = (plan || []).slice(0, 7);
    while (p.length < 7) p.push(null);
    st.plan = p.map(function (a, i) {
      if (!a || !st.unlocked[a] || !actionAllowed(st, a)) return null;
      if (i >= 5 && st.noOtUntil > st.played) return null;
      return a;
    });
    return st.plan;
  };

  /* ---------- The week ---------- */
  S.endWeek = function (st) {
    if (st.phase !== 'week') return null;
    if (S.waiting(st).length) return null;
    var R = { changes: [], notes: [], week: st.played, date: weekDate(st), season: st.season };
    var arr0 = st.arr, cash0 = st.cash, out = st.outWeeks > 0;
    var u = {}, days = {};
    var plan = out ? [] : st.plan;
    if (st.noOtUntil > st.played) plan = plan.slice(0, 5);
    var ot = 0;
    plan.forEach(function (a, i) {
      if (!a) return;
      days[a] = (days[a] || 0) + 1;
      u[a] = (u[a] || 0) + CFG.dayWeights[days[a] - 1];
      st.stats.days[a] = (st.stats.days[a] || 0) + 1;
      if (i >= 5) ot++;
    });
    var hf = st.health < 30 ? 0.78 : st.health < 50 ? 0.9 : 1;
    var fid = st.setup.founder, mo = motionOf(st), pp = pips(st);
    function U(a, at) { return (u[a] || 0) * af(st, at) * hf; }
    var causes = {};
    // Maker's schedule.
    var mk = 1;
    if (((days.network || 0) + (days.raise || 0)) >= 2 && days.build) { mk = 0.85; lesson(st, 'maker'); R.notes.push('Meetings broke up your build days (−15% building).'); }
    // Talk to users.
    if (u.talk) {
      var tg = BAL.talkGain * U('talk', 'Vision') * BAL.talkStage[st.season] * Math.max(0, 1 - st.fit / (st.fitCap + 8));
      st.fit = clamp(st.fit + tg, 0, 100); st.fitUnc = clamp(st.fitUnc - 5 * U('talk', 'Vision'), 3, 30);
      causes.fit = (causes.fit || 0) + tg;
      if (st.season === 0) st.arr += 700 * U('talk', 'Vision') * (st.fit / 100) * BAL.revScale[0];
      if ((st.stats.days.talk || 0) >= 3) lesson(st, 'listen');
      if ((st.stats.days.talk || 0) >= 6 && st.season === 0) lesson(st, 'unscalable');
    }
    // Build.
    var bm = (fid === 'banker' ? 0.8 : 1) * mk;
    var pg = 0;
    if (u.build) {
      pg += BAL.buildGain * U('build', 'Coding') * bm * (st.dirty ? 1.5 : 1);
      if (st.dirty) { st.debt = clamp(st.debt + 2.6 * u.build, 0, 100); st.flags.dirty = st.flags.dirty || st.played + 1; lesson(st, 'mvp'); }
      else st.debt = clamp(st.debt - 1.1 * u.build, 0, 100);
    }
    var ctoF = { in: 1, part: 0.5, advisor: 0.2, gone: 0 }[st.cto];
    pg += BAL.ctoBuild * ctoF * (0.6 + st.bond / 250);
    if (st.keys.ml) pg += 0.9 * st.keys.ml.rating / 12;
    if (st.keys.design) pg += 0.7 * st.keys.design.rating / 12;
    if (st.bea) pg += st.bea === 2 ? 1 : 0.6;
    pg += Math.sqrt(st.counts.eng) * 0.45;
    pg *= (1 - st.product / 108);
    if (st.debt > 60) pg *= 0.8;
    st.product = clamp(st.product + pg, 0, 100);
    causes.product = pg;
    st.debt = clamp(st.debt + 0.25 + st.counts.eng * 0.03 + (st.arr > 1e6 ? 0.2 : 0) - (st.keys.ops ? 0.4 : 0), 0, 100);
    // Research.
    if (u.research) {
      var rg = BAL.researchGain * U('research', 'Vision') * (fid === 'phd' ? 2 : 1) * (fid === 'banker' ? 0.8 : 1);
      st.moat = clamp(st.moat + rg, 0, 100); st.product = clamp(st.product + 0.5 * U('research', 'Vision'), 0, 100);
      st.fitUnc = clamp(st.fitUnc - U('research', 'Vision'), 3, 30);
      causes.moat = rg;
    }
    if (st.keys.ml) st.moat = clamp(st.moat + 0.3 * st.keys.ml.rating / 12, 0, 100);
    // Fit cannot stay far above what the market will bear.
    if (st.fit > st.fitCap + 6) st.fit -= Math.min(2, (st.fit - st.fitCap - 6) * 0.3);
    // Fit drifts with the team.
    if (st.bea) st.fit = clamp(st.fit + (st.bea === 2 ? 0.5 : 0.3), 0, 100);
    if (st.keys.design && st.keys.design.trait === 'listener') st.fit = clamp(st.fit + 0.4, 0, 100);
    // Revenue.
    var S_ = BAL.revScale[st.season];
    var fitT = st.fit / 100, prodT = st.product / 100;
    var conv = (0.2 + 0.8 * fitT) * (0.35 + 0.65 * prodT);
    var speedF = [0, 0.65, 0.82, 1, 1.12, 1.25][pp.speed] * (1 + (st.spaceMood[st.setup.space] || 0));
    var sellU = U('sell', 'Selling');
    if (st.keys.sales) sellU += 1.1 * st.keys.sales.rating / 12 * (st.keys.sales.trait === 'closer' ? 1.15 : 1);
    sellU += Math.sqrt(st.counts.sales) * 0.8;
    var newSell = sellU * BAL.sellBase * S_ * conv * mo.sell * speedF;
    var growthBoost = 1 + (st.keys.growth ? 0.35 * st.keys.growth.rating / 12 : 0) + st.counts.growth * 0.08;
    var inbound = Math.pow(st.hype / 100, 1.3) * BAL.inboundBase * S_ * conv * mo.inbound * growthBoost * speedF;
    if (st.hype < 15) inbound *= 0.3;
    var organic = st.arr * BAL.organic * Math.max(0, fitT - 0.38) / 0.62 * (0.5 + 0.5 * prodT) * mo.wom;
    var churnR = BAL.churnBase + Math.max(0, 0.55 - fitT) / 0.55 * BAL.churnFit + st.debt / 100 * BAL.churnDebt + (pp.comp - 3) * 0.0012;
    var supportGap = st.arr > 250000 * S_ && st.counts.ops === 0 && !st.keys.ops;
    if (supportGap) churnR += 0.004;
    churnR -= (st.keys.ops ? 0.003 * st.keys.ops.rating / 12 : 0) + Math.min(0.004, st.counts.ops * 0.0006);
    if (st.keys.design) churnR -= 0.0015 * st.keys.design.rating / 12;
    if (st.flags.giantNews && st.moat < 30 && st.season >= 2) churnR += 0.002;
    churnR = clamp(churnR, 0.001, 0.08);
    var churn = st.arr * churnR;
    st.arr = Math.max(0, st.arr + newSell + inbound + organic - churn);
    R.rev = { sell: newSell, inbound: inbound, organic: organic, churn: churn, churnR: churnR, supportGap: supportGap };
    // Market.
    var mcost = 0;
    if (u.market) {
      var hg = 6 * U('market', 'Vision') * (st.keys.growth ? 1.3 : 1);
      st.hype = clamp(st.hype + hg, 0, 100); mcost = (u.market) * BAL.marketCost[st.season];
      causes.hype = hg;
    }
    var hdecay = st.hype * (st.keys.growth && st.keys.growth.trait === 'steady' ? 0.03 : 0.055);
    st.hype = clamp(st.hype - hdecay + (st.keys.growth ? 1.8 * st.keys.growth.rating / 12 : 0) + st.counts.growth * 0.4, 0, 100);
    if (st.keys.growth && st.keys.growth.trait === 'viral' && rnd(st) < 0.15) st.hype = clamp(st.hype + (rnd(st) < 0.5 ? 12 : -12), 0, 100);
    // Raise.
    if (u.raise) {
      var ratioR = (st.arr + 1) / roundFor(st).arr;
      var traction = st.rounds === 0 ? clamp(0.3 + Math.sqrt(ratioR) * 0.7, 0.3, 1.6) : clamp(Math.sqrt(ratioR), 0.15, 1.6);
      var rgain = BAL.raiseGain * U('raise', 'Pitching') * traction * st.mood * (0.6 + st.trust / 125) * (0.7 + st.hype / 170) * modVal(st, 'pipe', 1);
      if (fid === 'banker') rgain *= 1.3;
      if (fid === 'phd') rgain *= 0.9;
      st.pipe = clamp(st.pipe + rgain, 0, 140); causes.pipe = rgain;
      if (days.raise >= 3) lesson(st, 'distraction');
    } else st.pipe = Math.max(0, st.pipe * 0.9);
    // Network.
    if (u.network) {
      var nu = U('network', 'Network');
      st.rep = clamp(st.rep + 1.5 * nu, 0, 100); st.pipe = clamp(st.pipe + 3 * nu, 0, 140); st.favour += 0.25 * nu;
      if (st.cap.inv.length) st.trust = clamp(st.trust + nu, 0, 100);
      if (rnd(st) < 0.35 * nu) R.notes.push(rumour(st));
    }
    // Hire.
    if (u.hire) {
      st.hireProg += U('hire', 'Network');
      Object.keys(st.cand).forEach(function (r) { st.cand[r].unc = Math.max(1, st.cand[r].unc - 1.5 * u.hire); });
      while (st.hireProg >= 0.8) {
        st.hireProg -= 0.8;
        var role = nextCandidateRole(st);
        if (!role) break;
        st.cand[role] = newCandidate(st, role); st.cand[role].fresh = true;
        R.notes.push('Hiring found a candidate: ' + C.cast[role].name + ', ' + C.cast[role].role.toLowerCase() + '.');
      }
    }
    // Freelance.
    var fl = 0;
    if (u.freelance) { fl = U('freelance', null) * BAL.freelance[st.season] * Math.max(af(st, 'Selling'), af(st, 'Coding')); }
    // Rest.
    var rest = u.rest || 0;
    // Use-of-funds hiring: new people start each week while the plan runs and the cash allows.
    var hired = 0;
    if (st.hire && st.hire.pace > 0 && !out) {
      var gap = st.hire.target - staffCount(st);
      var nh = Math.min(gap, Math.max(1, Math.round(gap * 0.3)));
      for (var hi = 0; hi < nh; hi++) {
        if (runway(st) < 16) break;
        var hk = pickMix(st, STAFF_MIX); st.counts[hk]++; hired++;
        st.cash -= CFG.staffSalary[hk] * BAL.recruitFee;
      }
      if (staffCount(st) >= st.hire.target) st.hire = null;
      if (hired) R.notes.push(hired + (hired > 1 ? ' new people' : ' new person') + ' started this week (hiring plan). Recruiting fees paid.');
    }
    // Costs and cash.
    var c = costs(st);
    var rev = st.arr / 52, gp = rev * st.margin / 100;
    var spend = c.total + mcost;
    var net = gp + fl - spend;
    st.cash += net;
    if (st.cash < 0) { st.owed += -st.cash; st.cash = 0; }
    else if (st.owed > 0) { var pay = Math.min(st.owed, st.cash); st.owed -= pay; st.cash -= pay; }
    if (st.salary > 0) st.personal += Math.max(0, CFG.salaries[st.salary].year / 52 - lifestyleMonth(st) * 12 / 52) * 0.6;
    st.netHist.push(net); if (st.netHist.length > 12) st.netHist.shift();
    R.cash = { rev: gp, freelance: fl, living: c.living, payroll: c.payroll, office: c.office, compute: c.compute + c.tools, marketing: mcost, net: net };
    if (gp >= c.living && st.arr > 0) lesson(st, 'ramen');
    if (st.margin < 45) lesson(st, 'margin');
    // Health and morale.
    var grit = attr(st, 'Grit');
    var dh = -BAL.healthWork * (1.3 - grit / 20 * 0.6);
    var otCost = BAL.overtime;
    if (fid === 'hacker') otCost = st.health >= 40 ? 3.5 : 12;
    dh -= ot * otCost; st.stats.overtime += ot;
    dh += rest * 11 + CFG.lifestyles[st.lifestyle].health;
    if (st.keys.ops) dh += st.keys.ops.trait === 'glue' ? 2 : 1;
    if (st.flags.coo) dh += 1.5;
    if (out) dh = 12;
    var dm = -0.8 + rest * 4 + CFG.lifestyles[st.lifestyle].morale;
    var gw = arr0 > 0 ? st.arr / arr0 - 1 : 0;
    var rwNow = runway(st), staffN = staffCount(st);
    if (gw > 0.03) dm += 1.4; else if (arr0 > 0 && gw < -0.005) dm -= 2.5;
    if (rwNow < 8) dm -= 2.5; else if (rwNow < 16) dm -= 1;
    if (st.health < 30) dm -= 2;
    if (st.friends < 30) dm -= 1;
    // The team keeps your hours, and every new face changes the place a little.
    dm -= ot * 1.1;
    if (hired) dm -= Math.min(3, hired * 4 / Math.max(4, staffN));
    if (staffN > 20) dm -= 0.4;
    if (st.cap.inv.length && st.trust < 30) dm -= 1;
    if (st.salary === 0 && st.rounds > 0 && staffN > 0) dm -= 0.3;
    dm += (60 - st.morale) * 0.025;
    st.friends = clamp(st.friends - 0.35 + rest * 1.5, 0, 100);
    var h0 = st.health, m0 = st.morale;
    st.health = clamp(st.health + dh, 0, 100);
    st.morale = clamp(st.morale + dm, 0, 100);
    st.stats.healthLow = Math.min(st.stats.healthLow, st.health);
    if (st.health < 40 || st.friends < 40) lesson(st, 'wholelife');
    if (st.morale < 30) lesson(st, 'giveup');
    // Trust.
    if (st.cap.inv.length) {
      var g4 = growth4(st);
      // Trust follows the numbers, and drifts back toward neutral: boards remember the last quarter, not the last year.
      // Trust follows growth but settles back: only a company growing fast keeps it near the top.
      st.trust = clamp(st.trust + clamp((g4 - 0.025) * 60, -2.5, 1.5) + (55 - st.trust) * 0.05, 0, 100);
    }
    // Sitting on cash: investors paid for growth, not for interest.
    if (st.cap.inv.length && !out && st.season < 3 && rwNow > BAL.idleRunway && isFinite(rwNow) && !(st.hire && st.hire.pace > 0)) {
      st.trust = clamp(st.trust - 1.2, 0, 100);
      st.idleWeeks = (st.idleWeeks || 0) + 1;
      if (st.idleWeeks === 2) R.notes.push('Your investors asked, politely, why the money is still in the bank.');
    } else st.idleWeeks = 0;
    // Co-founder bond: it needs time together, and it frays under pressure.
    if (st.cto === 'in' || st.cto === 'part') {
      var db = -0.9;
      if (days.build) db += 0.4;
      if (st.dirty && u.build) db -= 1.1;
      if (((days.raise || 0) + (days.network || 0)) >= 2) db -= 0.6;
      if (ot >= 2) db -= 0.4;
      if (hired >= 2) db -= 0.6;
      if (st.cap.cto < st.cap.you * 0.75) db -= 0.35;
      if (rwNow < 10) db -= 0.8;
      if (st.health < 35) db -= 0.6;
      if (rest) db += 0.3;
      st.bond = clamp(st.bond + db, 0, 100);
    }
    // Low morale costs people.
    if (st.morale < 40 && staffN > 0 && !out) {
      var leave = Math.min(staffN, Math.floor(staffN * (40 - st.morale) / 250 + rnd(st) * 0.9));
      if (leave > 0) {
        for (var li = 0; li < leave; li++) { var lk = Object.keys(st.counts).filter(function (k) { return st.counts[k] > 0; }); var lr = lk[Math.floor(rnd(st) * lk.length)]; st.counts[lr]--; }
        st.product = clamp(st.product - leave * 0.6, 0, 100);
        R.notes.push(leave + (leave > 1 ? ' people resigned' : ' person resigned') + '. Morale was ' + Math.round(st.morale) + '.');
        st.stats.quits = (st.stats.quits || 0) + leave;
      }
    }
    // Key hires: morale, traits revealed.
    KEY_ROLES.forEach(function (r) {
      var k = st.keys[r]; if (!k) return;
      k.morale = clamp(k.morale + (st.morale - k.morale) * 0.12 + (st.morale < 45 ? -1 : 0), 0, 100);
      k.unc = Math.max(0, k.unc - 1.5);
      if (!k.known && st.played - k.since >= 3) {
        k.known = true;
        var tr = C.keyHires[r].traits.filter(function (t) { return t.id === k.trait; })[0];
        R.notes.push('You have learned something about ' + C.cast[r].name + ': ' + tr.name.toLowerCase() + '. ' + tr.text);
      }
      if (k.morale < 32 && rnd(st) < 0.3) { R.notes.push(C.cast[r].name + ' resigned. Morale was low.'); delete st.keys[r]; lesson(st, 'hireslow'); st.stats.keyQuits = (st.stats.keyQuits || 0) + 1; }
    });
    // Mods expire.
    st.mods = st.mods.filter(function (m) { return m.until > st.played; });
    // Unlock actions when relevant.
    unlockActions(st);
    // Stats and record.
    st.arrHist.push(st.arr);
    st.stats.peakArr = Math.max(st.stats.peakArr, st.arr);
    if (growthWeek(st) >= 0.05 && st.arr > 10000) lesson(st, 'growth');
    if (st.fit >= 60) lesson(st, 'love');
    var bmul = S.burnMultiple(st);
    if (bmul != null && bmul > 2 && isFinite(bmul)) lesson(st, 'burnmult');
    // Funding: term sheets when the pipeline is full.
    var pipeNeed = st.season === 0 && st.week === seasonWeeks(0) - 1 ? 70 : 100;
    if (st.pipe >= pipeNeed && !st.offers && st.rounds < CFG.rounds.length && st.roundSeason !== st.season) { st.offers = makeOffers(st); }
    // Overspend warning for Rich Uncle and trust > 85.
    if (st.trust > 85 && invested(st, 'della')) st.flags.pushSpend = st.played + 1;
    // Changes list.
    R.changes = weekChanges(st, R, arr0, cash0, h0, m0, causes, u, days, ot, c, mcost, out);
    R.goal = judgeWeekGoal(st, st.weekGoal);
    if (R.goal) { st.stats.goals = st.stats.goals || { met: 0, near: 0, n: 0 }; st.stats.goals.n++; if (R.goal.met) st.stats.goals.met++; else if (R.goal.near) st.stats.goals.near++; }
    // Health collapse, morale, cash.
    var endType = null;
    if (st.health <= 0) {
      st.collapses++;
      if (st.collapses >= 2) endType = 'stepped';
      else { st.outWeeks = 3; st.health = 40; R.notes.unshift('You collapsed. Hana is running things for the next two weeks. Rest is not optional now.'); }
    }
    if (st.morale <= 0 && !endType) endType = 'quit';
    if ((st.owed > 0 || st.cash <= 0) && st.warn >= 3 && !endType) endType = 'bankrupt';
    // Grid.
    var code = 'g';
    if (out) code = 'o';
    else if (st.ending || endType) code = 'r';
    else if (st.roundHist.length && st.roundHist[st.roundHist.length - 1].week === st.played) code = 'v';
    else if (st.arr < arr0 * 0.995 && arr0 > 0) code = 'r';
    else if (runway(st) < 8 || st.health < 30) code = 'y';
    st.grid.push(code);
    st.history.push({ week: st.played, season: st.season, arr: st.arr, cash: st.cash, value: markValue(st), health: st.health, morale: st.morale });
    if (st.outWeeks > 0) st.outWeeks--;
    st.played++;
    st.week++;
    updateLeague(st);
    R.lessons = st.newLessons || [];
    st.lastResult = R;
    if (endType) { endGame(st, endType); }
    if (st.ending) { st.phase = 'result'; st.after = st.ending.type === 'ipo' ? 'ipo' : 'ended'; return R; }
    if (st.week >= seasonWeeks(st.season)) {
      if (st.season === 3) { endGame(st, 'private'); st.phase = 'result'; st.after = 'ended'; return R; }
      st.phase = 'result'; st.after = 'review';
      buildReview(st);
      return R;
    }
    st.phase = 'result'; st.after = 'week';
    startWeek(st);
    return R;
  };

  function rumour(st) {
    var opts = [
      'Rumour: Tate is raising again. His deck has your logo on the competition slide, smaller.',
      'Rumour: Omnilith has a team of six looking at your market. Six is a lot for them to notice.',
      'Rumour: Della’s fund needs a win this year. Funds that need a win push harder.',
      'Rumour: Pellbrook’s budget for next year was cut. Gordon has not told anyone yet.',
      'Rumour: two of Firstly’s engineers are unhappy. They complain on a public forum, under their own names.'
    ];
    return pick(st, opts);
  }
  function unlockActions(st) {
    var u = st.unlocked;
    if (!u.network && st.played >= 1) u.network = true;
    if (!u.hire && (st.played >= 3 || st.cash > 300000 || st.rounds > 0)) u.hire = true;
    if (!u.research && (st.played >= 4 || st.season > 0)) u.research = true;
    if (!u.freelance && st.season < 2 && runway(st) < 12) u.freelance = true;
  }
  function weekChanges(st, R, arr0, cash0, h0, m0, causes, u, days, ot, c, mcost, out) {
    var L = [];
    var dArr = st.arr - arr0;
    if (Math.abs(dArr) >= 1) {
      var parts = [];
      if (R.rev.sell > 1) parts.push('selling ' + money(R.rev.sell));
      if (R.rev.inbound > 1) parts.push('inbound from hype ' + money(R.rev.inbound));
      if (R.rev.organic > 1) parts.push('word of mouth ' + money(R.rev.organic));
      if (R.rev.churn > 1) parts.push('churn −' + money(R.rev.churn));
      L.push({ k: 'arr', d: dArr, text: parts.join(', ') || 'early design partners' });
    } else if (st.arr === 0) L.push({ k: 'arr', d: 0, text: days.sell ? 'no sales yet: fit and product are still low' : 'nobody is selling it yet' });
    if (R.rev.churnR > 0.012 && st.arr > 0) {
      var why = R.rev.supportGap ? 'nobody is answering support' : st.debt > 45 ? 'technical debt is showing in the product' : st.fit < 45 ? 'fit is low, so customers drift away' : 'competitors are close';
      L.push({ k: 'churn', d: R.rev.churnR, text: 'Churn ' + pct(R.rev.churnR, 1) + ' a week: ' + why });
    }
    var cp = [];
    if (R.cash.rev > 1) cp.push('revenue +' + money(R.cash.rev));
    if (R.cash.freelance > 1) cp.push('freelance +' + money(R.cash.freelance));
    cp.push('living ' + money(R.cash.living));
    if (R.cash.payroll > 1) cp.push('payroll ' + money(R.cash.payroll));
    if (R.cash.office > 1) cp.push('office ' + money(R.cash.office));
    cp.push('compute and tools ' + money(R.cash.compute));
    if (mcost) cp.push('marketing ' + money(mcost));
    L.push({ k: 'cash', d: st.cash - cash0 - (st.owed > 0 ? 0 : 0), text: cp.join(', ') });
    if (causes.fit) { var fr = fitRange(st); L.push({ k: 'fit', d: causes.fit, text: (days.talk) + ' day' + (days.talk > 1 ? 's' : '') + ' talking to users' + (fr[0] === fr[1] ? (st.flags.fitKnownSaid ? '' : '. Fit is now known: ' + fr[0]) : '. Range now ' + fr[0] + '–' + fr[1]) }); if (fr[0] === fr[1]) st.flags.fitKnownSaid = true; }
    if (causes.product > 0.4) L.push({ k: 'product', d: causes.product, text: (days.build ? days.build + ' day' + (days.build > 1 ? 's' : '') + ' building' + (st.dirty ? ', shipped dirty' : '') + ' plus ' : '') + 'the team' });
    if (st.dirty && days.build) L.push({ k: 'debt', d: 2.6 * u.build, text: 'Shipped it dirty' });
    if (causes.hype) L.push({ k: 'hype', d: causes.hype, text: days.market + ' day' + (days.market > 1 ? 's' : '') + ' marketing' });
    if (causes.pipe) L.push({ k: 'pipe', d: causes.pipe, text: days.raise + ' day' + (days.raise > 1 ? 's' : '') + ' raising: ' + Math.round(st.pipe) + ' of 100' });
    if (causes.moat) L.push({ k: 'moat', d: causes.moat, text: 'research' });
    var dh = st.health - h0;
    if (Math.abs(dh) >= 1) L.push({ k: 'health', d: dh, text: out ? 'recovering' : ot ? ot + ' overtime day' + (ot > 1 ? 's' : '') : days.rest ? 'rest' : 'the work itself' });
    var dm = st.morale - m0;
    if (Math.abs(dm) >= 1.5) L.push({ k: 'morale', d: dm, text: dm > 0 ? (days.rest ? 'rest and ' : '') + 'progress' : runway(st) < 8 ? 'the runway' : 'a slow week' });
    return L;
  }

  /* ---------- Season review and montage ---------- */
  function buildReview(st) {
    var si = st.season, fr = fitRange(st);
    var letterWho = invested(st, 'della') ? 'della' : invested(st, 'walt') ? 'walt' : 'cto';
    if (letterWho === 'cto' && st.cto === 'gone') letterWho = 'walt';
    var good = growth4(st) > 0.02, alive = defaultAlive(st);
    var letter;
    if (letterWho === 'della') letter = good ? 'Strong quarter. I want to see this curve keep its shape, and I want to see more people helping it. Let’s talk hiring.' : 'Disappointing quarter. I don’t need excuses; I need a plan with dates. Send one by Friday.';
    else if (letterWho === 'walt') letter = good ? 'Proud of you. Really. I told my partners this one was special and for once I was right on schedule.' : 'Tough stretch. Every company I loved had one. The ones that made it talked to customers through it.';
    else letter = alive ? 'We’re default alive. I checked twice. I would like to keep it that way, and I would like a weekend.' : 'We’re default dead. That is a forecast, not a verdict. We need customers or money before the break eats the runway.';
    var headline = pressHeadline(st);
    st.review = {
      season: si, name: CFG.seasons[si].name, letterWho: letterWho, letter: letter, headline: headline.h, dek: headline.d,
      office: st.office, arr: st.arr, cash: st.cash, fit: fr, alive: alive, offers: st.offers && st.offers.length ? st.offers : null,
      league: S.leagueTable(st).slice(0, 12), plan: null, goal: S.seasonGoal(st)
    };
  }
  function pressHeadline(st) {
    var co = st.setup.companyName, g = growth4(st);
    if (st.flags.scandal) return { h: co + '’s numbers do not add up, say people who added them', d: 'The Weekly Burn, Dev Raman' };
    if (st.season === 0) return st.arr > 30000 ? { h: co + ' is quietly signing customers', d: 'The Weekly Burn, Dev Raman' } : { h: 'Kitchen-table startups to watch, including ' + co + ', probably', d: 'The Weekly Burn, Dev Raman' };
    if (st.season === 1) return g > 0.03 ? { h: co + ' grows ' + pct(g) + ' a week and would like you to know', d: 'The Weekly Burn, Dev Raman' } : { h: 'Is ' + co + ' still a company? We asked. They said yes.', d: 'The Weekly Burn, Dev Raman' };
    return st.arr > 5e6 ? { h: 'Omnilith is watching ' + co + '. So is everyone else', d: 'The Weekly Burn, Dev Raman' } : { h: co + ' at ' + money(st.arr) + ': a steady company in a loud year', d: 'The Weekly Burn, Dev Raman' };
  }
  S.reviewOffer = function (st, i) {
    if (!st.review || !st.offers) return null;
    var ch = i < 0 ? special(st, 'declineOffers') : acceptOffer(st, i);
    st.review.offers = null;
    st.review.offerResult = ch;
    return ch;
  };
  var PLANS = {
    lean: { name: 'Lean', add: [0, 1, 3], perHead: 350000, mult: 0.88 },
    plan: { name: 'To plan', add: [1, 3, 8], perHead: 220000, mult: 1 },
    aggr: { name: 'Aggressive', add: [2, 6, 16], perHead: 150000, mult: 1.15 }
  };
  function staffCount(st) { return st.counts.eng + st.counts.sales + st.counts.ops + st.counts.growth; }
  S.PLANS = PLANS;
  // Close the season: skip time, multiply ARR, burn cash.
  S.montage = function (st, planId) {
    if (st.phase !== 'review' && !(st.phase === 'result' && st.after === 'review')) return null;
    var P = PLANS[planId] || PLANS.plan, si = st.season;
    var endDate = seasonStart(si) + seasonWeeks(si) * 7 * DAY, nextDate = seasonStart(si + 1);
    var weeks = Math.round((nextDate - endDate) / (7 * DAY));
    if (st.offers) st.offers = null;
    var fitT = st.fit / 100, prodT = st.product / 100, team = teamScore(st);
    var fitTerm = clamp((st.fit - 30) / 55, 0, 1);
    var s = 0.4 * fitTerm + 0.15 * prodT + 0.1 * (1 - st.debt / 100) + 0.13 * team + 0.1 * st.morale / 100 + 0.06 * st.hype / 100 + 0.06 * st.moat / 100;
    var K = BAL.montageK[si];
    var mult = 1 + K * Math.pow(clamp(s, 0, 1), BAL.montageExp);
    var reasons = [];
    reasons.push({ t: 'Product-market fit ' + Math.round(st.fit), good: st.fit >= 60 });
    reasons.push({ t: 'Product ' + Math.round(st.product), good: st.product >= 55 });
    reasons.push({ t: 'Technical debt ' + Math.round(st.debt), good: st.debt < 35 });
    reasons.push({ t: 'Team strength ' + Math.round(team * 100), good: team >= 0.45 });
    reasons.push({ t: 'Morale ' + Math.round(st.morale), good: st.morale >= 55 });
    reasons.push({ t: 'Hype ' + Math.round(st.hype) + ', moat ' + Math.round(st.moat), good: st.hype + st.moat >= 70 });
    var pm = P.mult;
    var rw0 = runway(st);
    if (planId === 'lean' && st.cap.inv.length && rw0 > BAL.idleRunway && isFinite(rw0)) {
      pm *= 0.92; st.trust = clamp(st.trust - 8, 0, 100);
      reasons.push({ t: 'Cash sat in the bank: investors expected the plan', good: false });
    }
    if (planId === 'aggr' && st.fit < 55) { pm = 0.92; st.debt = clamp(st.debt + 10, 0, 100); st.flags.premature = st.played; lesson(st, 'premature'); reasons.push({ t: 'Hired ahead of demand: fit was ' + Math.round(st.fit), good: false }); }
    if (st.flags.overspend) lesson(st, 'premature');
    var luck = st._forecast ? (st._luck || 1) : Math.exp((rnd(st) + rnd(st) - 1) * BAL.montageLuck);
    mult *= pm * clamp(st.mood, 0.8, 1.25) * (1 + (st.spaceMood[st.setup.space] || 0)) * luck;
    if (st.fit > st.fitCap - 3 && st.fitCap < 55) { mult = 1 + (mult - 1) * 0.5; reasons.push({ t: 'Customers like it, but not enough to tell friends', good: false }); }
    var multPlan = clamp(mult / luck, 1, BAL.montageMax[si]);
    mult = clamp(mult, 1, BAL.montageMax[si]);
    reasons.push({ t: luck >= 1 ? 'The market helped' : 'The market was slow', good: luck >= 1 });
    // News while you were heads down.
    var cutoff = utc(CFG.newsCutoff);
    var news = C.news.filter(function (n) { var d = utc(n.d); return d >= endDate && d < nextDate && !st.newsSeen[n.id]; }).map(function (n) { return { n: n, im: false }; })
      .concat(C.imagined.filter(function (n) { var d = utc(n.d); return d > cutoff && d >= endDate && d < nextDate && !st.newsSeen[n.id]; }).map(function (n) { return { n: n, im: true }; }));
    st.phase = 'montage';
    var newsOut = news.map(function (x) { st.newsSeen[x.n.id] = true; applyNews(st, x.n); return { h: x.n.h, date: fmtDate(utc(x.n.d)), src: x.n.src || null, url: x.n.url || null, game: x.n.game, imagined: x.im }; });
    // Simulate the skipped weeks.
    var arr0 = Math.max(st.arr, 2000 * (si + 1)), target = arr0 * mult;
    var g = Math.pow(target / arr0, 1 / weeks) - 1, gPlan = Math.pow(multPlan, 1 / weeks) - 1;
    var add = P.add[si], added = 0, starved = 0, autoRaise = null, laid = 0, staff0 = staffCount(st), ranOut = null;
    var mix = STAFF_MIX;
    // The investors' hiring plan comes first; the break plan sets how much of it you honour.
    var planGap = st.hire ? Math.max(0, st.hire.target - staff0) : 0, planFrac = { lean: 0.5, plan: 1, aggr: 1.25 }[planId] || 1;
    var arr = arr0, cash = st.cash;
    var bootLean = planId === 'lean' && !st.cap.inv.length;
    if (bootLean) { g *= 0.8; reasons.push({ t: 'No investors: you freelanced to cover rent, and the product moved slower', good: false }); }
    for (var w = 0; w < weeks; w++) {
      // Hiring follows the plan, not the actuals: bad luck leaves you staffed for a bigger company.
      var wantStaff = Math.round(staff0 + planGap * planFrac * Math.min(1, (w + 1) / 8) + add * (w + 1) / weeks + arr0 * Math.pow(1 + gPlan, w + 1) / P.perHead);
      var burnNow = Math.max(1, costs(st).total - arr / 52 * st.margin / 100);
      // Lean means lean: no hire unless half a year of cash is still in the bank.
      while (!starved && staffCount(st) < wantStaff && cash > burnNow * (planId === 'lean' ? 26 : 13)) {
        var k = pickMix(st, mix); st.counts[k]++; added++; cash -= CFG.staffSalary[k] * BAL.recruitFee;
      }
      // Out of cash with nobody to sign a cheque: people leave when pay is late, and nobody replaces them.
      if (cash < 0) {
        var unpaid = Math.floor(staffCount(st) * 0.06);
        for (var u = 0; u < unpaid; u++) { var kk = pickMix(st, { eng: 0.25, sales: 0.25, ops: 0.25, growth: 0.25 }); if (st.counts[kk] > 0) { st.counts[kk]--; laid++; } }
      }
      var cc = costs(st), c = cc.total;
      var gp = arr / 52 * st.margin / 100;
      var net = gp - c;
      // Bootstrapped and lean: the founders take side work that covers their own rent, and the product moves slower.
      if (bootLean) net += cc.living;
      cash += net;
      // Unpaid bills stop at about a quarter of costs: past that, the work simply stops happening.
      var stalled = cash < -BAL.owedCapWeeks * c;
      if (stalled) cash = -BAL.owedCapWeeks * c;
      // With no cash, selling stops and some customers drift away.
      var gw = cash < 0 ? -0.012 : starved ? g * 0.25 : g;
      arr *= 1 + gw;
      // Only a company that already has its Series A can raise the next round during the long break.
      // Early breaks: a company with real traction can still close its pre-seed or seed. The Series A is raised in play.
      var earlyRaise = si < 2 && st.rounds < 2 && st.roundSeason !== si;
      if (BAL.montageRaise[si] && net < 0 && cash < -net * 26 && !autoRaise && (st.rounds >= 3 || earlyRaise) && st.rounds < CFG.rounds.length) {
        st.arr = arr;
        var R = roundFor(st), ratio = arr / R.arr;
        if (ratio >= (earlyRaise ? 0.6 : 0.45)) {
          var post = baseValuation(st) * 0.95;
          var o = { who: invested(st, 'della') ? 'della' : 'walt', name: invested(st, 'della') ? 'Kilnworth Capital (Della Strand)' : 'Pemberly Fund (Walt)', round: R.name, post: post, amount: post * R.dil, pref: 1, board: true };
          var cashBefore = st.cash; st.cash = cash; closeRound(st, o); cash = st.cash; st.cash = cashBefore;
          autoRaise = { name: R.name, amount: o.amount, post: post, when: fmtMonth(endDate + w * 7 * DAY) };
          if (st.hire) planGap += st.hire.add;
        }
      }
      // Short of cash: hiring stops and growth slows. Cuts are the founder's call, on landing.
      if (net < 0 && cash < -net * 6 && !starved) starved = w + 1;
      if (cash < 0 && ranOut == null) ranOut = w;
    }
    var starvedWeeks = starved ? weeks - starved + 1 : 0;
    var finalMult = arr / arr0;
    st.arr = Math.max(0, arr);
    if (cash < 0) { st.owed += -cash; cash = 0; }
    st.cash = cash;
    st.gAnn = clamp(Math.pow(finalMult, 52 / weeks) - 1, -0.5, 4);
    // The team kept working.
    st.product = clamp(st.product + 6 + Math.sqrt(st.counts.eng) * 2, 0, 100);
    st.fit = clamp(st.fit + 2 + (st.keys.design ? 2 : 0), 0, 100);
    st.fitUnc = Math.max(3, st.fitUnc - 4);
    st.debt = clamp(st.debt + 5 + st.counts.eng * 0.15 - (st.keys.ops ? 4 : 0), 0, 100);
    st.hype = clamp(st.hype * 0.7 + 12, 0, 100);
    // Growing fast is hard on a team: new faces, new managers, less of the founders each.
    var growthShock = Math.min(14, added / Math.max(3, staff0 + 2) * 7);
    st.morale = clamp(st.morale * 0.6 + 24 - starvedWeeks * 0.5 - growthShock + (finalMult >= 3 ? 4 : finalMult < 1.6 ? -5 : 0), 0, 100);
    st.health = clamp(st.health * 0.5 + 40, 0, 100);
    st.friends = clamp(st.friends - 4, 0, 100);
    // Months apart in the trenches: longer breaks wear harder.
    if (st.cto === 'in' || st.cto === 'part') st.bond = clamp(st.bond - (({ lean: 3, plan: 6, aggr: 10 }[planId] || 6) + (starvedWeeks ? 5 : 0)) * Math.sqrt(weeks / 30) + (st.cap.cto >= st.cap.you * 0.9 ? 3 : 0), 0, 100);
    if (st.hire) { if (staffCount(st) >= st.hire.target * (planFrac < 1 ? 0.5 : 1) - 0.5) st.hire = null; else st.hire.pace = 1; }
    st.pipe = 0;
    // Office follows headcount.
    var hc = headcount(st), office0 = st.office;
    var want = hc >= 40 ? 3 : hc >= 9 ? 2 : hc >= 3 ? 1 : 0;
    if (want > st.office) st.office = want;
    if (st.salary > 0) st.personal += Math.max(0, CFG.salaries[st.salary].year / 52 - lifestyleMonth(st) * 12 / 52) * 0.6 * weeks;
    if (starvedWeeks) reasons.push({ t: 'Cash ran short for ' + starvedWeeks + ' weeks: growth slowed' + (laid ? ', and ' + laid + ' people left when pay was late' : ''), good: false });
    if (autoRaise) reasons.push({ t: autoRaise.name + ' raised in ' + autoRaise.when + ': ' + money(autoRaise.amount), good: true });
    st.montage = { from: fmtDate(endDate), to: fmtDate(nextDate), weeks: weeks, mult: finalMult, arr0: arr0, arr1: st.arr, reasons: reasons, news: newsOut, plan: P.name, added: added,
      laid: laid, starved: starvedWeeks, autoRaise: autoRaise, ranOut: ranOut, ranOutDate: ranOut != null ? fmtMonth(endDate + ranOut * 7 * DAY) : null, owed: st.owed, office0: office0, office: st.office, cash: st.cash, emergency: false, nextSeason: si + 1 };
    // History for the grid: one grey square per skipped season.
    st.history.push({ week: st.played, season: si, arr: st.arr, cash: st.cash, value: markValue(st), montage: true, health: st.health, morale: st.morale });
    // Landing: at least six weeks of runway, or an explicit emergency choice.
    st.season++; st.week = 0;
    var rw = runway(st);
    st.warn = 0;
    if (rw < 6 || st.owed > 0) {
      // An explicit choice on landing, counted as the first warning. The company gets at least two more weeks after it.
      st.montage.emergency = true; st.warn = 1;
      st.stats.warnings = (st.stats.warnings || []).concat(st.played - 0.5);
      if (!st._forecast) { var em = emergencyItem(st); st.inbox = [em]; st.montage.emergencyId = em.id; }
    }
    if (st.cash <= 0) st.cash = 0;
    lessonsOnSeason(st, si);
    return st.montage;
  };
  // What each hiring plan would do to cash over the break, with average luck.
  // Also at bad luck: the market a third weaker than the average (about one break in six is worse).
  S.forecast = function (st) {
    var out = {};
    Object.keys(PLANS).forEach(function (id) {
      var c = JSON.parse(JSON.stringify(st));
      c._forecast = true; c.phase = 'review';
      var m = S.montage(c, id);
      var b = JSON.parse(JSON.stringify(st));
      b._forecast = true; b._luck = Math.exp(-0.5 * BAL.montageLuck); b.phase = 'review';
      var mb = S.montage(b, id);
      var lr = runway(c), blr = runway(b);
      out[id] = { ranOut: m.ranOut, ranOutDate: m.ranOutDate, cash: m.cash - m.owed, arr: m.arr1, mult: m.mult, staff: staffCount(c), raise: m.autoRaise || null,
        landRw: isFinite(lr) ? lr : Infinity, short: m.ranOut != null || lr < 6,
        badRanOut: mb.ranOut, badRanOutDate: mb.ranOutDate, badCash: mb.cash - mb.owed, badLandRw: isFinite(blr) ? blr : Infinity, badShort: mb.ranOut != null || blr < 6 };
    });
    return out;
  };
  function pickMix(st, mix) {
    var keys = Object.keys(mix), best = keys[0], bd = -1, tot = 0;
    keys.forEach(function (k) { tot += st.counts[k]; });
    keys.forEach(function (k) { var d = mix[k] - (tot ? st.counts[k] / tot : 0); if (d > bd) { bd = d; best = k; } });
    return best;
  }
  function lessonsOnSeason(st, si) {
    if (si === 0 && ['legal', 'health', 'support'].indexOf(st.setup.space) >= 0) lesson(st, 'schlep');
  }
  S.ackMontage = function (st) {
    if (st.phase !== 'montage') return;
    if (S.emergencyPending(st)) return;
    if (st.ending) { st.phase = st.ending.type === 'ipo' ? 'ipo' : 'ended'; return; }
    st.phase = 'week';
    st.review = null;
    updateLeague(st);
    startWeek(st);
  };
  S.ackResult = function (st) {
    if (st.phase !== 'result') return;
    st.phase = st.after || 'week';
    st.after = null;
  };

  /* ---------- Endings ---------- */
  function waterfall(st, price) {
    var rem = price, out = { price: price, notes: 0, investors: [], staff: 0, you: 0, cto: 0, bea: 0 };
    var notes = st.cap.notes.reduce(function (a, n) { return a + n.amount * 1.2; }, 0);
    out.notes = Math.min(rem, notes); rem -= out.notes;
    var inv = st.cap.inv.map(function (i) { return { name: i.name, pct: i.pct, prefAmt: i.paid * i.pref, pref: i.pref, convert: true, take: 0 }; });
    var common = st.cap.you + st.cap.cto + st.cap.pool + (st.cap.acc || 0);
    for (var iter = 0; iter < 10; iter++) {
      var prefSum = inv.filter(function (i) { return !i.convert; }).reduce(function (a, i) { return a + i.prefAmt; }, 0);
      var pool = Math.max(0, rem - prefSum);
      var shares = common + inv.filter(function (i) { return i.convert; }).reduce(function (a, i) { return a + i.pct; }, 0);
      var per = shares > 0 ? pool / shares : 0;
      var changed = false;
      inv.forEach(function (i) { if (i.convert && i.prefAmt > i.pct * per) { i.convert = false; changed = true; } });
      if (!changed) break;
    }
    var prefs = inv.filter(function (i) { return !i.convert; });
    var pSum = prefs.reduce(function (a, i) { return a + i.prefAmt; }, 0);
    if (pSum >= rem) {
      prefs.forEach(function (i) { i.take = pSum > 0 ? rem * i.prefAmt / pSum : 0; });
      rem = 0;
    } else {
      prefs.forEach(function (i) { i.take = i.prefAmt; });
      rem -= pSum;
    }
    var convShares = common + inv.filter(function (i) { return i.convert; }).reduce(function (a, i) { return a + i.pct; }, 0);
    var perShare = convShares > 0 ? rem / convShares : 0;
    inv.forEach(function (i) { if (i.convert) i.take = i.pct * perShare; });
    out.you = st.cap.you * perShare; out.cto = st.cap.cto * perShare; out.staff = st.cap.pool * perShare; out.acc = (st.cap.acc || 0) * perShare;
    out.investors = inv.map(function (i) { return { name: i.name, take: i.take, mode: i.convert ? 'converted' : 'preference', pref: i.pref }; });
    return out;
  }
  S.waterfall = waterfall;

  function rootCause(st) {
    var c = [];
    if (st.flags.scandal) c.push({ s: 5, t: 'A shortcut became a scandal, and trust never came back.' });
    if (st.fit < 42) c.push({ s: 4.5 - st.fit / 20, t: 'Nobody needed it enough. Fit never got above ' + Math.round(st.fit) + ', and ' + (st.stats.days.talk || 0) + ' days went to talking with users.' });
    var hc = headcount(st);
    if (hc > 6 && st.arr < hc * 40000) c.push({ s: 3.2, t: 'Scaled before it worked: ' + hc + ' people on ' + money(st.arr) + ' of revenue.' });
    if (st.rounds === 0 && st.arr < 100000) c.push({ s: 2.8, t: 'It never paid for itself, and no round closed to buy time. ' + (st.stats.days.raise || 0) + ' days went to raising.' });
    if (st.product < 30) c.push({ s: 2.6, t: 'The product never got good enough to sell. Product ended at ' + Math.round(st.product) + '.' });
    if (st.debt > 60) c.push({ s: 2.4, t: 'Technical debt came due. Churn climbed every week it was ignored.' });
    if (st.flags.overspend || st.flags.premature) c.push({ s: 3, t: 'Spending ran ahead of demand: the hires and the office came before the customers.' });
    if (st.cto === 'gone') c.push({ s: 2.2, t: 'The founding team broke up, and the product slowed with it.' });
    c.push({ s: 1, t: 'Costs outran revenue, week after week, until the warnings ran out.' });
    c.sort(function (a, b) { return b.s - a.s; });
    return c[0].t;
  }
  S.rootCause = rootCause;

  function endGame(st, type, o) {
    if (st.ending) return;
    o = o || {};
    var e = { type: type, week: st.played, season: st.season, date: fmtDate(weekDate(st)) };
    var value = 0, take = st.personal, wf = null, paper = 0;
    var mv = markValue(st);
    if (type === 'acquired' || type === 'firesale') {
      value = o.price; wf = waterfall(st, value); take += wf.you; e.buyer = o.buyer; e.acquihire = !!o.acquihire;
      // After the Hugging Face deal, buyers add a stay bonus for founders who stay two years.
      if (type === 'acquired' && st.flags.stayBonus && !o.acquihire) { e.stay = Math.min(value * 0.01, 25e6); take += e.stay; }
      lesson(st, 'preference');
    } else if (type === 'ipo') {
      var r = st.ipo.result; value = r.closeVal; take += r.you * r.sixVal; e.ipo = r;
    } else if (type === 'private') { value = mv; paper = st.cap.you * mv; }
    else if (type === 'removed') { value = mv; var pay = st.cap.you * mv * 0.5; take += pay; e.payout = pay; }
    else if (type === 'bankrupt') { value = 0; lesson(st, 'symptom'); }
    else { value = mv; paper = st.cap.you * mv; }
    if (['bankrupt', 'stepped', 'quit', 'firesale', 'removed'].indexOf(type) >= 0) lesson(st, 'mistakes');
    if (type === 'bankrupt' || type === 'firesale' || type === 'quit' || type === 'stepped') e.cause = rootCause(st);
    if (type === 'firesale') {
      var rwF = runway(st);
      e.chosen = true; e.cashIn = o.cashIn || 0; e.codeVal = o.codeVal || value;
      e.cause = 'You chose to stop and sell. ' + (e.cashIn > 0 ? 'The buyer paid ' + money(e.codeVal) + ' for the code and took over ' + money(e.cashIn) + ' in the bank. ' : 'The buyer paid ' + money(e.codeVal) + ' for the code. ') +
        (rwF >= 8 && isFinite(rwF) ? 'There were still ' + Math.floor(rwF) + ' weeks of cash left.' : 'Behind it: ' + lowerFirst(rootCause(st)));
    }
    // Quitting is not a menu choice: it happens when morale reaches zero, so the cause says that.
    if (type === 'quit') e.cause = 'Morale reached zero. The team stopped believing, and by Tuesday so did you. Behind it: ' + lowerFirst(rootCause(st));
    e.value = value; e.take = take; e.paper = paper; e.personal = st.personal; e.share = type === 'ipo' ? st.ipo.result.you : st.cap.you; e.wf = wf;
    e.costs = { health: Math.round(100 - st.stats.healthLow), friends: Math.round(70 - st.friends), morale: Math.round(st.morale), bond: Math.round(st.bond), cto: st.cto };
    e.title = pick(st, C.titles[type === 'stepped' ? 'stepped' : type]);
    e.epitaph = epitaph(st, type, e);
    e.memory = memLines(st);
    e.grid = st.grid.slice();
    st.ending = e;
  }
  S.endGame = endGame;
  function memLines(st) {
    var L = [];
    var w = memOf(st, 'wedding'); if (w) L.push('You missed most of Sam’s wedding for a meeting. Sam still sends a card every year.');
    var k = memOf(st, 'kind'); if (k) L.push('Tate kept your note. He says so in every interview.');
    var s = memOf(st, 'split'); if (s && st.bond < 40) L.push('The sticky note about the split is still on Hana’s monitor.');
    return L;
  }
  function epitaph(st, type, e) {
    var co = st.setup.companyName, p = lowerFirst(productOf(st).name);
    var share = pct(e.share != null ? e.share : st.cap.you, 1);
    switch (type) {
      case 'ipo': return 'Built ' + p + ', rang a bell, and kept ' + share + ' of something the market now argues about daily.';
      case 'acquired': return e.acquihire ? 'Built ' + p + '. Firstly bought the team. The product went to a folder.' : 'Built ' + p + ' and sold it to ' + e.buyer + '. Kept ' + share + ' and most of a friendship.';
      case 'private': return co + ' is still private, still growing, and still yours, mostly. ' + share + ', to be exact.';
      case 'bankrupt': return 'Tried to build ' + p + '. The money ran out first. The lessons did not.';
      case 'stepped': return 'Built ' + p + ' until the body said stop. It was right.';
      case 'removed': return 'Founded ' + co + '. The board kept the company and gave you very nice cards.';
      case 'quit': return 'Walked away from ' + co + ' on a Tuesday. It was, honestly, a reasonable Tuesday to do it.';
      case 'firesale': return 'Sold the code for parts. Somewhere, ' + p + ' lives on inside someone else’s product.';
    }
    return '';
  }

  /* ---------- Save and load ---------- */
  S.serialize = function (st) { return JSON.stringify(st); };
  S.deserialize = function (json) {
    var st = typeof json === 'string' ? JSON.parse(json) : json;
    if (!st || st.v !== FM.SAVE_VERSION || !st.setup) throw new Error('Unsupported save');
    return st;
  };
  S.dailySeed = function (dateStr) { return hashStr('founder-mode-daily-' + dateStr); };
  S.dailySetup = function (seed) {
    var t = { rng: seed };
    var f = pick(t, C.founders).id, sp = pick(t, C.spaces), pr = Math.floor(rnd(t) * 3), m = pick(t, C.motions).id;
    return { founder: f, space: sp.id, product: pr, motion: m, diff: 'acc' };
  };
  S.KEY_ROLES = KEY_ROLES;
  S.PLAN_SLOTS = 7;
  S.rnd = rnd;
})(typeof window !== 'undefined' ? window : globalThis);
