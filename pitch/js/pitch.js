/* Founder Mode: pitch page behaviour. No libraries. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');

  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MEDIA = window.FOUNDER_MEDIA || {};

  /* ---------- Play the demo: a frame on desktop, the full game on phones ---------- */
  var DEMO = 'play/index.html';
  var dlg = $('#demo'), screen = $('#demo-screen');
  var roomy = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  /* The trailer, when the page has one, stops for the demo and picks up again only if it was playing. */
  var trailerHold = { pause: function () {}, resume: function () {} };

  function openDemo() {
    trailerHold.pause();
    if (!screen.querySelector('iframe')) {
      var f = doc.createElement('iframe');
      f.src = DEMO;
      f.title = 'Founder Mode, playable demo';
      f.allow = 'fullscreen; autoplay';
      screen.appendChild(f);
    }
    dlg.showModal();
    setBar();
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.play');
    if (!a || !dlg || typeof dlg.showModal !== 'function' || !roomy.matches) return;
    e.preventDefault();
    openDemo();
  });
  if (dlg) {
    $('#demo-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { screen.textContent = ''; setBar(); trailerHold.resume(); });
  }

  /* ---------- Fit text to the calm parts of the paintings ---------- */
  var hero = $('.hero'), tall = window.matchMedia('(max-aspect-ratio: 4/5)');
  var CYPRESS = 0.37; /* the tall painting is calm sky above this fraction of its height */
  function fitHero() {
    if (!hero) return;
    hero.style.minHeight = '';
    if (!tall.matches) return;
    var top = hero.getBoundingClientRect().top, imgH = hero.clientWidth * 16 / 9;
    var need = $('.hero-meta').getBoundingClientRect().bottom - top + 14;
    var calm = hero.offsetHeight - imgH + CYPRESS * imgH;
    if (need > calm) hero.style.minHeight = Math.ceil(hero.offsetHeight + need - calm) + 'px';
  }
  /* Each painting's own edge and ground (data attributes; the page's policy allows no style attributes). */
  $$('.slide').forEach(function (sl) {
    if (sl.dataset.edge) sl.style.setProperty('--c', sl.dataset.edge);
    if (sl.dataset.gr) sl.style.setProperty('--gr', sl.dataset.gr);
  });
  function fitAll() { fitHero(); }
  fitAll();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitAll);
  window.addEventListener('resize', fitAll);

  /* ---------- Sticky play bar ---------- */
  var bar = $('#bar'), barBtn = bar && $('a', bar);
  var hidden = { hero: true, trailer: false, seasons: false, close: false };
  function setBar() {
    if (!bar) return;
    var on = !hidden.hero && !hidden.trailer && !hidden.seasons && !hidden.close && !(dlg && dlg.open);
    bar.classList.toggle('is-on', on);
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    barBtn.tabIndex = on ? 0 : -1;
  }
  if (bar && 'IntersectionObserver' in window) {
    var watch = function (el, key, margin) {
      if (!el) return;
      new IntersectionObserver(function (en) { hidden[key] = en[0].isIntersecting; setBar(); }, { rootMargin: margin || '0px' }).observe(el);
    };
    watch($('.hero'), 'hero', '0px 0px -30% 0px');
    watch($('#trailer'), 'trailer');
    watch($('.ss-track'), 'seasons');
    watch($('.close'), 'close');
  }

  /* ---------- Seasons ---------- */
  var SEASONS = [
    { name: 'Kitchen Table', office: 'Kitchen table', rent: 0 },
    { name: 'Seed', office: 'Coworking desk', rent: 900 },
    { name: 'Series A', office: 'Brick loft', rent: 14000 },
    { name: 'The Exit', office: 'Headquarters', rent: 70000 }
  ];
  /* Points just above each head, as fractions of the 1024px office image. */
  var ANCHOR = [
    { you: [0.495, 0.415], cto: [0.619, 0.459] },
    { you: [0.311, 0.400], cto: [0.405, 0.400] },
    { you: [0.404, 0.502], cto: [0.504, 0.494] },
    { you: [0.325, 0.604], cto: [0.396, 0.618] }
  ];
  var CROP_TOP = 0.06, CROP_H = 0.83;
  var ICON = {
    talk: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5Z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/>',
    letter: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.6"/><path d="m4 6.5 8 6.5 8-6.5"/>',
    cash: '<ellipse cx="12" cy="6.5" rx="7" ry="2.6"/><path d="M5 6.5v4.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6.5M5 11.1v4.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4.6"/>'
  };

  var sec = $('#seasons'), steps = $$('.ss-step'), stage = $('.ss-stage');
  var imgs = $$('.ss-img'), mk = $('#ss-mk'), mkIcon = mk && $('svg', mk);

  /* Only the first office ships in the page. The later three load when the reader reaches the section. */
  var LATER = [[1, 'win', 'office-2-coworking-a'], [1, 'bill', 'office-2-coworking-c'], [2, 'win', 'office-3-loft-a'],
    [2, 'bill', 'office-3-loft-c'], [3, 'win', 'office-4-hq-a'], [3, 'bill', 'office-4-hq-c']];
  var laterIn = false;
  function loadLater() {
    if (laterIn || !mk) return;
    laterIn = true;
    LATER.forEach(function (o) {
      var im = doc.createElement('img');
      im.className = 'ss-img'; im.dataset.o = o[0]; im.dataset.k = o[1];
      im.alt = ''; im.width = 1024; im.height = 1024; im.decoding = 'async';
      im.sizes = '(min-width: 900px) 50vw, 92vw';
      im.srcset = 'art/' + o[2] + '-640.webp 640w, art/' + o[2] + '.webp 1024w';
      im.src = 'art/' + o[2] + '-640.webp';
      mk.parentNode.insertBefore(im, mk);
    });
    imgs = $$('.ss-img');
  }
  var track = $('.ss-track');
  if (track && 'IntersectionObserver' in window) {
    var lio = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { loadLater(); lio.disconnect(); }
    }, { rootMargin: '0px 0px 25% 0px' });
    lio.observe(track);
  } else loadLater();
  var plName = $('#pl-name'), plN = $('#pl-n'), plRent = $('#pl-rent'), plOffice = $('#pl-office');
  var prog = $$('.pl-prog i');
  var cur = -1, curSeason = -1, rentShown = 0, rentRaf = 0;
  var money0 = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };

  function rollRent(to) {
    cancelAnimationFrame(rentRaf);
    var from = rentShown;
    if (reduce.matches || from === to) { rentShown = to; plRent.textContent = money0(to); return; }
    var t0 = performance.now(), dur = 650;
    (function tick(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      rentShown = from + (to - from) * e;
      plRent.textContent = money0(p < 1 ? Math.round(rentShown / 10) * 10 : to);
      if (p < 1) rentRaf = requestAnimationFrame(tick); else rentShown = to;
    })(t0);
  }

  function officeLabel(S) {
    return S.office.toLowerCase() === S.name.toLowerCase() ? 'Rent a month' : S.office + ', rent a month';
  }

  /* The plaque keeps the height of its tallest season, so the stage never changes size mid-scroll
     (a size change moves the steps under the reader and can flip the season back). */
  var plaque = $('.ss-plaque');
  function fitPlaque() {
    if (!plaque) return;
    var keep = [plName.textContent, plN.textContent, plOffice.textContent, plRent.textContent], tallest = 0;
    plaque.style.minHeight = '';
    SEASONS.forEach(function (S, s) {
      plName.textContent = S.name; plN.textContent = 'Season ' + (s + 1) + ' of 4';
      plOffice.textContent = officeLabel(S); plRent.textContent = money0(S.rent);
      tallest = Math.max(tallest, plaque.getBoundingClientRect().height);
    });
    plName.textContent = keep[0]; plN.textContent = keep[1]; plOffice.textContent = keep[2]; plRent.textContent = keep[3];
    plaque.style.minHeight = Math.ceil(tallest) + 'px';
  }

  function show(i) {
    if (i === cur || !steps[i]) return;
    cur = i;
    var st = steps[i], s = +st.dataset.s, k = st.dataset.k;
    if (s > 0) loadLater();
    steps.forEach(function (el, j) { el.classList.toggle('is-on', j === i); });
    sec.dataset.s = String(s);
    imgs.forEach(function (im) {
      var on = +im.dataset.o === s && im.dataset.k === k;
      if (on && !im.classList.contains('is-on') && s !== curSeason && curSeason !== -1 && !reduce.matches) {
        im.classList.remove('settle'); void im.offsetWidth; im.classList.add('settle');
      }
      im.classList.toggle('is-on', on);
    });
    var a = ANCHOR[s][st.dataset.who] || ANCHOR[s].you;
    mk.style.left = (a[0] * 100) + '%';
    mk.style.top = ((a[1] - CROP_TOP) / CROP_H * 100) + '%';
    mk.classList.toggle('need', k === 'bill');
    mkIcon.innerHTML = ICON[st.dataset.icon] || ICON.talk;
    if (!reduce.matches) { mk.classList.remove('pop'); void mk.offsetWidth; mk.classList.add('pop'); }
    if (s !== curSeason) {
      curSeason = s;
      var S = SEASONS[s];
      plName.textContent = S.name;
      plN.textContent = 'Season ' + (s + 1) + ' of 4';
      plOffice.textContent = officeLabel(S);
      rollRent(S.rent);
    }
    prog.forEach(function (p, j) { p.style.setProperty('--f', j < s ? 1 : j > s ? 0 : (k === 'win' ? 0.5 : 1)); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var vh = window.innerHeight, line;
      if (window.innerWidth < 900) {
        var sb = stage.getBoundingClientRect().bottom;
        line = sb + (vh - sb) * 0.36;
      } else line = vh * 0.56;
      var idx = 0;
      for (var j = 0; j < steps.length; j++) if (steps[j].getBoundingClientRect().top < line) idx = j;
      show(idx);
    });
  }
  if (sec && steps.length && stage) {
    fitPlaque();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitPlaque);
    window.addEventListener('resize', fitPlaque);
    show(0);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  /* ---------- Who gets paid ---------- */
  var PAID = 60, OWN = 0.4, ME = 0.3, pref = 2;
  var range = $('#price');
  var fmtM = function (n) { return n >= 1000 ? '$' + (n / 1000).toFixed(2).replace(/\.?0+$/, '') + 'B' : '$' + Math.round(n) + 'M'; };
  function calc() {
    var P = +range.value;
    var back = Math.min(P, PAID * pref), conv = OWN * P, inv = Math.max(back, conv);
    var rest = P - inv, me = rest * ME / (1 - OWN), oth = rest - me;
    $('#price-out').textContent = fmtM(P);
    range.setAttribute('aria-valuetext', '$' + P + ' million');
    range.style.setProperty('--fill', ((P - range.min) / (range.max - range.min) * 100) + '%');
    $('#out-inv').textContent = fmtM(inv);
    $('#out-you').textContent = fmtM(me);
    $('#out-team').textContent = fmtM(oth);
    [['.sb-inv', inv], ['.sb-you', me], ['.sb-team', oth]].forEach(function (b) {
      var el = $(b[0]);
      el.style.width = (b[1] / P * 100) + '%';
      el.hidden = b[1] <= 0.01;
    });
    var why;
    if (rest <= 0.0001) why = 'At ' + fmtM(P) + ', investors take their ' + pref + 'x preference first: all ' + fmtM(P) + '. You get nothing, and the headline still says “acquired”.';
    else if (conv >= back) why = 'At ' + fmtM(P) + ', investors do better taking their 40% (' + fmtM(conv) + ') than their money back, so everyone shares in proportion.';
    else why = 'At ' + fmtM(P) + ', investors take their ' + pref + 'x preference (' + fmtM(back) + ') before anyone else. Your 30% stake becomes ' + Math.round(me / P * 100) + '% of the price.';
    $('#why').textContent = why;
  }
  if (range) {
    range.addEventListener('input', calc);
    $$('.pref button').forEach(function (b) {
      b.addEventListener('click', function () {
        pref = +b.dataset.pref;
        $$('.pref button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        calc();
      });
    });
    calc();
  }

  /* ---------- Sideways strips: arrows, count and arrow keys ---------- */
  var stripNav = function (strip, prev, next, count) {
    var items = $$(':scope > li', strip);
    if (items.length < 2) return;
    var stepW = function () { return items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left; };
    var update = function () {
      var w = stepW(), i = Math.round(strip.scrollLeft / w), max = strip.scrollWidth - strip.clientWidth - 2;
      count.textContent = Math.min(items.length, i + 1) + ' of ' + items.length;
      prev.disabled = strip.scrollLeft <= 2;
      next.disabled = strip.scrollLeft >= max;
    };
    var go = function (d) { strip.scrollBy({ left: d * stepW(), behavior: reduce.matches ? 'auto' : 'smooth' }); };
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    strip.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', update);
    update();
  };

  /* ---------- Screens from the demo (only the ones that exist) ---------- */
  var SHOTS = [
    ['home', 'The home screen in week 1: cash, runway, sales, health and morale across the top, the office with Hana, and her message waiting.',
      'Home: your office, your numbers and who needs you.'],
    ['conversation', 'Hana asks how to split the company between you. Two of the answers show: make it 50/50, or keep 55/35 and both vest.',
      'A conversation. Hana asks; you pick the answer.'],
    ['week-plan', 'Choosing Monday: talk to users, build, sell, market or raise money, each with how well it will work that day.',
      'The week plan. You choose what each day goes to.'],
    ['term-sheets', 'Two term sheets side by side, from Walt Pemberly and friends and from a syndicate of angels: how much each invests, the valuation, their share, preference, board seat and the odds it closes.',
      'Two term sheets side by side: valuation, preference, board seat and the odds it closes.'],
    ['league-table', 'The market screen: a league table of companies ranked by estimated value, each with an arrow up or down.',
      'The league table. Every company’s estimated value, and which way it moved.'],
    ['ipo-chart', 'Listing day: the share price from the offer price to day one and six months later, and what your stake is worth when the lock-up ends.',
      'Going public: the offer price, day one and six months later.']
  ];
  var have = MEDIA.shots || {}, row = $('#shots-row'), any = false;
  SHOTS.forEach(function (s) {
    if (!have[s[0]] || !row) return;
    any = true;
    var li = doc.createElement('li'), fig = doc.createElement('figure'), im = doc.createElement('img'), cap = doc.createElement('figcaption');
    im.src = 'shots/' + s[0] + '.webp'; im.alt = s[1]; im.loading = 'lazy'; im.decoding = 'async'; im.width = 780; im.height = 1688;
    cap.textContent = s[2];
    fig.appendChild(im); fig.appendChild(cap); li.appendChild(fig); row.appendChild(li);
  });
  if (any) {
    $('#shots').hidden = false;
    if (row.children.length > 1) stripNav(row, $('#sh-prev'), $('#sh-next'), $('#sh-count'));
    else $('.pp-nav', $('#shots')).hidden = true;
  }

  /* ---------- People strip ---------- */
  var strip = $('#strip');
  if (strip) stripNav(strip, $('#pp-prev'), $('#pp-next'), $('#pp-count'));

  /* ---------- Trailer (shown only when the file exists) ---------- */
  var T = MEDIA.trailer || {};
  var trSec = $('#trailer'), video = $('#tr-video');
  if (T.video && trSec && video) {
    trSec.hidden = false;
    $('#watch').hidden = false;
    if (T.poster) video.poster = 'media/trailer-poster.webp';
    video.preload = 'metadata';
    video.src = 'media/trailer.mp4';
    var playBtn = $('#tr-play'), soundBtn = $('#tr-sound'), ccBtn = $('#tr-cc'), big = $('#tr-big');
    var endCard = $('#tr-end'), again = $('#tr-again');
    var userPaused = false, inView = false, finished = false;

    var sync = function () {
      var paused = video.paused || video.ended;
      playBtn.classList.toggle('is-paused', paused);
      $('span', playBtn).textContent = paused ? 'Play' : 'Pause';
      soundBtn.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
      big.hidden = !(paused && !video.ended && video.currentTime === 0 && (reduce.matches || !inView));
      endCard.hidden = !video.ended;
    };
    var start = function () { finished = false; var p = video.play(); if (p && p.catch) p.catch(function () { sync(); }); };
    /* The film ends on a question; the answer is the demo. */
    var capTrack = null, ccOn = function () { return ccBtn.getAttribute('aria-pressed') === 'true'; };
    video.addEventListener('ended', function () {
      finished = true;
      if (capTrack) capTrack.track.mode = 'hidden'; /* the end card replaces the last line */
      var hadFocus = trSec.contains(doc.activeElement);
      sync();
      if (hadFocus) $('#tr-demo').focus({ preventScroll: true });
    });
    again.addEventListener('click', function () {
      userPaused = false; video.currentTime = 0; start(); playBtn.focus({ preventScroll: true });
    });
    video.addEventListener('play', function () { if (capTrack && ccOn()) capTrack.track.mode = 'showing'; });
    ['play', 'pause', 'ended', 'volumechange', 'timeupdate'].forEach(function (ev) { video.addEventListener(ev, sync); });
    $('span', soundBtn).textContent = 'Sound';
    video.addEventListener('loadedmetadata', function () {
      var d = Math.round(video.duration || 0);
      if (d) $('#tr-dur').textContent = ', ' + Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0');
    });
    playBtn.addEventListener('click', function () {
      if (video.paused || video.ended) { userPaused = false; start(); } else { userPaused = true; video.pause(); }
    });
    big.addEventListener('click', function () { userPaused = false; start(); });
    video.addEventListener('click', function () { playBtn.click(); });
    soundBtn.addEventListener('click', function () { video.muted = !video.muted; if (!video.muted && video.paused) { userPaused = false; start(); } });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].intersectionRatio >= 0.5;
        if (inView && !userPaused && !finished && !reduce.matches && !(dlg && dlg.open)) start();
        else if (!inView && !video.paused) video.pause();
        sync();
      }, { threshold: [0, 0.5] }).observe(video);
    }
    var playingAtDemo = false;
    trailerHold.pause = function () {
      playingAtDemo = !video.paused && !video.ended;
      if (playingAtDemo) video.pause();
    };
    trailerHold.resume = function () {
      if (playingAtDemo && inView && !userPaused) start();
      playingAtDemo = false;
    };
    $('#watch').addEventListener('click', function (e) {
      e.preventDefault();
      trSec.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      userPaused = false; video.muted = false; video.currentTime = 0; start();
    });

    if (T.captions) {
      var tr = doc.createElement('track');
      tr.kind = 'captions'; tr.srclang = 'en'; tr.label = 'English'; tr.src = 'media/trailer.vtt';
      video.appendChild(tr);
      capTrack = tr;
      ccBtn.hidden = false;
      ccBtn.addEventListener('click', function () {
        var on = ccBtn.getAttribute('aria-pressed') !== 'true';
        ccBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        tr.track.mode = on ? 'showing' : 'hidden';
      });
      tr.addEventListener('load', function () {
        var cues = tr.track.cues, out = $('#tr-lines');
        if (!cues || !cues.length || out.childNodes.length) return;
        var words = [];
        for (var c = 0; c < cues.length; c++) {
          var line = cues[c].text.replace(/<[^>]+>/g, '');
          var p = doc.createElement('p'); p.textContent = line; out.appendChild(p);
          /* The text version keeps every line. On the film, the words are already burned in, so the
             captions show only the sound in words, on the bottom line, clear of the film's own text. */
          if (!/^\s*\[/.test(line)) words.push(cues[c]);
          else if ('line' in cues[c]) { cues[c].snapToLines = true; cues[c].line = -1; }
        }
        words.forEach(function (q) { try { tr.track.removeCue(q); } catch (e) { q.text = ''; } });
        $('#tr-text').hidden = false;
      });
      /* Captions start off: the film carries its own words. */
      tr.track.mode = 'hidden';
    }
    sync();
  }
})();
