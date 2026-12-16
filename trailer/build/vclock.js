/* Virtual clock for frame-exact captures of the real game.
   Injected before any game script. Replaces timers, requestAnimationFrame and the
   clocks with a virtual time that only moves when the capture script calls
   __vc.advance(ms). CSS animations and transitions are paused and seeked to the
   same virtual time, so every captured frame is exactly where the game would be
   at that moment, independent of how slow the screenshot is. Nothing in the game
   code is changed. */
(function () {
  'use strict';
  var realPerfNow = performance.now.bind(performance);
  var realDateNow = Date.now;
  var base = realPerfNow(), baseDate = realDateNow();
  var vnow = 0; // virtual ms since install
  var timers = new Map(), nextId = 1;
  var rafs = new Map(), nextRaf = 1;
  var births = new WeakMap();

  performance.now = function () { return base + vnow; };
  Date.now = function () { return baseDate + vnow; };
  var RealDate = Date;
  function VDate(a, b, c, d, e, f, g) {
    if (!(this instanceof VDate)) return new RealDate(baseDate + vnow).toString();
    if (arguments.length === 0) return new RealDate(baseDate + vnow);
    return new (Function.prototype.bind.apply(RealDate, [null].concat([].slice.call(arguments))))();
  }
  VDate.prototype = RealDate.prototype; VDate.now = Date.now; VDate.UTC = RealDate.UTC; VDate.parse = RealDate.parse;
  window.Date = VDate;

  window.setTimeout = function (fn, ms) {
    var id = nextId++, args = [].slice.call(arguments, 2);
    timers.set(id, { fn: fn, at: vnow + Math.max(0, +ms || 0), args: args, every: 0 });
    return id;
  };
  window.setInterval = function (fn, ms) {
    var id = nextId++, args = [].slice.call(arguments, 2), every = Math.max(1, +ms || 0);
    timers.set(id, { fn: fn, at: vnow + every, args: args, every: every });
    return id;
  };
  window.clearTimeout = window.clearInterval = function (id) { timers.delete(id); };
  window.requestAnimationFrame = function (fn) { var id = nextRaf++; rafs.set(id, fn); return id; };
  window.cancelAnimationFrame = function (id) { rafs.delete(id); };

  function runTimersUpTo(t) {
    for (var guard = 0; guard < 10000; guard++) {
      var best = null, bestId = 0;
      timers.forEach(function (tm, id) { if (tm.at <= t && (!best || tm.at < best.at || (tm.at === best.at && id < bestId))) { best = tm; bestId = id; } });
      if (!best) return;
      vnow = Math.max(vnow, best.at);
      if (best.every) best.at += best.every; else timers.delete(bestId);
      try { typeof best.fn === 'function' ? best.fn.apply(window, best.args) : (0, eval)(best.fn); } catch (e) { console.error(e); }
    }
  }
  function runRafs() {
    var list = Array.from(rafs.entries()); rafs.clear();
    var ts = base + vnow;
    list.forEach(function (e) { try { e[1](ts); } catch (err) { console.error(err); } });
  }
  function syncAnimations() {
    var all = document.getAnimations ? document.getAnimations() : [];
    all.forEach(function (a) {
      if (!births.has(a)) births.set(a, vnow);
      try { if (a.playState !== 'paused') a.pause(); a.currentTime = vnow - births.get(a); } catch (e) { /* ignore */ }
    });
  }
  // Step in small slices so timers and frames interleave like the real thing.
  function advance(ms, step) {
    step = step || 1000 / 60;
    var end = vnow + ms;
    while (vnow < end - 1e-6) {
      var t = Math.min(end, vnow + step);
      runTimersUpTo(t);
      vnow = t;
      runRafs();
      syncAnimations();
    }
    syncAnimations();
    return vnow;
  }
  window.__vc = { advance: advance, get now() { return vnow; }, sync: syncAnimations, pending: function () { return { timers: timers.size, rafs: rafs.size }; } };
})();
