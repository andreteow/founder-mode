/* Founder Mode: sound and music. Silent until the first tap, each switchable at any time, quiet when files are missing. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var SND = FM.sound = {};
  var ctx = null, master = null, musicBus = null, bufs = {}, loading = {}, els = {};
  var muted = false, musicOff = false, unlocked = false, amb = { key: null, node: null, gain: null, el: null };
  var mus = { want: null, key: null, node: null, gain: null }, mbufs = {}, mload = {}, duckUntil = 0;

  function manifest() {
    var raw = FM.audioManifest, out = {};
    if (!raw) return out;
    var arr = Array.isArray(raw) ? raw : Array.isArray(raw.sounds) ? raw.sounds : null;
    if (arr) arr.forEach(function (x) { if (x && (x.key || x.name)) out[x.key || x.name] = x; });
    else { var o = raw.sounds || raw; Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') out[k] = o[k]; else if (typeof o[k] === 'string') out[k] = { src: o[k] }; }); }
    Object.keys(out).forEach(function (k) {
      var x = out[k];
      x.src = x.src || x.file || x.web || ('audio/' + k + '.mp3');
      if (!/^(audio\/|https?:|data:)/.test(x.src)) x.src = 'audio/' + String(x.src).replace(/^.*\//, '');
      x.gain = x.gain != null ? +x.gain : x.volume != null ? +x.volume : 1;
    });
    return out;
  }
  var M = {};
  SND.reload = function () { M = manifest(); return Object.keys(M).length; };
  SND.has = function (k) { return !!M[k]; };

  function load(k) {
    var x = M[k];
    if (!x || bufs[k] || loading[k] || !ctx || !root.fetch) return;
    loading[k] = true;
    try {
      root.fetch(x.src).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); })
        .then(function (b) { bufs[k] = b; if (amb.key === k && !amb.node) startAmb(); })
        .catch(function () { bufs[k] = null; });
    } catch (e) { /* no sound */ }
  }
  SND.unlock = function () {
    if (unlocked) return;
    unlocked = true;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
        musicBus = ctx.createGain(); musicBus.gain.value = musicOff ? 0 : MUSIC_LEVEL; musicBus.connect(ctx.destination);
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        Object.keys(M).forEach(load);
      }
    } catch (e) { ctx = null; }
    if (amb.key) startAmb();
    if (mus.want) SND.music(mus.want);
  };
  SND.play = function (k, opt) {
    if (muted || !unlocked || !M[k]) return;
    opt = opt || {};
    var g0 = (M[k].gain || 1) * (opt.gain == null ? 1 : opt.gain);
    try {
      if (ctx && bufs[k]) {
        var s = ctx.createBufferSource(), g = ctx.createGain();
        s.buffer = bufs[k]; g.gain.value = g0;
        if (opt.rate) s.playbackRate.value = opt.rate;
        s.connect(g); g.connect(master); s.start(ctx.currentTime + (opt.delay || 0));
        if (M[k].duck || k === 'bell') SND.duck(b0(k) + (opt.delay || 0));
        return;
      }
      if (ctx && bufs[k] === undefined) { load(k); }
      // Without Web Audio, fall back to a plain element.
      if (!ctx && root.Audio) {
        var el = els[k] || (els[k] = new root.Audio(M[k].src));
        el.volume = Math.max(0, Math.min(1, g0));
        el.currentTime = 0; var p = el.play(); if (p && p.catch) p.catch(function () {});
      }
    } catch (e) { /* no sound */ }
  };
  function stopAmb(fade) {
    try {
      if (amb.node && ctx) {
        var n = amb.node, g = amb.gain;
        g.gain.setTargetAtTime(0, ctx.currentTime, (fade || 0.6) / 3);
        setTimeout(function () { try { n.stop(); } catch (e) {} }, (fade || 0.6) * 1000 + 200);
      }
      if (amb.el) { amb.el.pause(); }
    } catch (e) { /* no sound */ }
    amb.node = null; amb.gain = null; amb.el = null;
  }
  function startAmb() {
    var k = amb.key;
    if (!k || !unlocked || !M[k] || amb.node || amb.el) return;
    try {
      if (ctx) {
        if (!bufs[k]) { load(k); return; }
        var s = ctx.createBufferSource(), g = ctx.createGain();
        var b = bufs[k], L = M[k].loop || b.duration;
        s.buffer = b; s.loop = true; g.gain.value = 0;
        // Loop on the exact cycle; skip any encoder delay at the start of the file.
        s.loopStart = Math.max(0, b.duration - L); s.loopEnd = b.duration;
        s.connect(g); g.connect(master); s.start(0, s.loopStart);
        g.gain.setTargetAtTime((M[k].gain || 1) * 0.55, ctx.currentTime, 0.35);
        amb.node = s; amb.gain = g;
      }
    } catch (e) { /* no sound */ }
  }
  SND.ambience = function (k) {
    if (k && !M[k]) k = null;
    if (amb.key === k) return;
    stopAmb(1.2);
    amb.key = k;
    if (k) startAmb();
  };
  function b0(k) { return bufs[k] ? bufs[k].duration : 2; }

  /* ---------- Music: one track per state, crossfaded, intro once then looped on its marked points ---------- */
  // The list lives in audio/music/manifest.json, so a track can be swapped by editing that file alone.
  // Nothing is fetched until music is first wanted after a tap, each track only when it is first needed,
  // and the game never waits for any of it.
  var MUSIC_LEVEL = 0.6, FADE = 1.6, MUSIC_DIR = 'audio/music/';
  var MU = null, muState = 0; // 0 not asked, 1 asking, 2 ready, 3 none
  function normTrack(x) {
    var k = x.key || x.name;
    if (!k) return null;
    var ls = x.loop_start_s != null ? x.loop_start_s : x.loopStart, le = x.loop_end_s != null ? x.loop_end_s : x.loopEnd;
    var f = x.file || x.src || (k + '.mp3');
    return { key: k, src: /^(audio\/|https?:|data:)/.test(f) ? f : MUSIC_DIR + String(f).replace(/^.*\//, ''), gain: x.gain != null ? +x.gain : 1,
      loopStart: ls != null && isFinite(+ls) ? +ls : null, loopEnd: le != null && isFinite(+le) ? +le : null };
  }
  function setList(raw) {
    MU = {};
    var list = raw && (raw.tracks || raw);
    if (Array.isArray(list)) list.forEach(function (x) { var t = x && normTrack(x); if (t) MU[t.key] = t; });
    else if (list && typeof list === 'object') Object.keys(list).forEach(function (k) { var x = list[k]; if (x && typeof x === 'object') { x.key = x.key || k; var t = normTrack(x); if (t) MU[k] = t; } });
    muState = Object.keys(MU).length ? 2 : 3;
  }
  function askList(then) {
    if (muState === 2) return then();
    if (muState !== 0) return;
    if (FM.musicManifest) { setList(FM.musicManifest); return then(); }
    if (!root.fetch) { muState = 3; return; }
    muState = 1;
    try {
      root.fetch(MUSIC_DIR + 'manifest.json').then(function (r) { if (!r.ok) throw new Error('none'); return r.json(); })
        .then(function (j) { setList(j); if (muState === 2) then(); })
        .catch(function () { muState = 3; });
    } catch (e) { muState = 3; }
  }
  SND.hasMusic = function () { return muState !== 3; };
  function mfetch(k, then) {
    var x = MU && MU[k];
    if (!x || !ctx || !root.fetch) return;
    if (mbufs[k]) return then();
    if (mload[k]) return;
    mload[k] = true;
    try {
      root.fetch(x.src).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); })
        .then(function (b) { mbufs[k] = b; mload[k] = false; then(); })
        .catch(function () { mload[k] = false; if (MU) delete MU[k]; });
    } catch (e) { /* no music */ }
  }
  function fadeOut(node, gain, t) {
    try {
      node.onended = null;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + t);
      setTimeout(function () { try { node.stop(); node.disconnect(); gain.disconnect(); } catch (e) {} }, t * 1000 + 300);
    } catch (e) { /* no music */ }
  }
  var replay = null;
  function startTrack(k, fade) {
    if (mus.want !== k || mus.node || musicOff) return;
    try {
      var x = MU[k], b = mbufs[k], s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b;
      if (x.loopEnd != null && x.loopStart != null && x.loopEnd > x.loopStart && x.loopEnd <= b.duration + 0.01) {
        // Plays from the top once; on reaching loopEnd it jumps back to loopStart for good.
        s.loop = true; s.loopStart = x.loopStart; s.loopEnd = Math.min(x.loopEnd, b.duration);
      } else {
        // Played once. The title comes round again after two seconds of quiet.
        s.onended = function () {
          if (mus.node !== s) return;
          mus.node = null; mus.gain = null;
          if (k === 'title' && mus.want === k) { clearTimeout(replay); replay = setTimeout(function () { if (mus.want === k && !mus.node) startTrack(k, 0.05); }, 2000); }
        };
      }
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(x.gain, ctx.currentTime + fade);
      s.connect(g); g.connect(musicBus); s.start(0);
      mus.node = s; mus.gain = g; mus.key = k; mus.done = false;
    } catch (e) { /* no music */ }
  }
  SND.music = function (k, opt) {
    mus.want = k || null;
    if (!unlocked || !ctx || musicOff) return;
    askList(function () {
      var want = mus.want;
      if (want && !MU[want]) want = null;
      // Same track: leave it alone, including a play-once track that has finished.
      if (mus.key === want) return;
      var fade = (opt && opt.fade) || (want === 'tension' || mus.key === 'tension' ? 1 : FADE);
      clearTimeout(replay);
      if (mus.node) { fadeOut(mus.node, mus.gain, fade); mus.node = null; mus.gain = null; }
      mus.key = want;
      if (!want) return;
      mfetch(want, function () { startTrack(want, fade); });
    });
  };
  // Duck the music under a moment such as the bell, then bring it back.
  SND.duck = function (secs) {
    if (!ctx || !musicBus || musicOff) return;
    try {
      var t = ctx.currentTime, end = t + Math.max(0.5, secs || 2);
      duckUntil = Math.max(duckUntil, end);
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setValueAtTime(musicBus.gain.value, t);
      musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL * 0.2, t + 0.15);
      musicBus.gain.setValueAtTime(MUSIC_LEVEL * 0.2, duckUntil);
      musicBus.gain.linearRampToValueAtTime(MUSIC_LEVEL, duckUntil + 1.2);
    } catch (e) { /* no music */ }
  };
  SND.setMusicOff = function (m) {
    var was = musicOff;
    musicOff = !!m;
    try { if (musicBus && ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(musicOff ? 0 : MUSIC_LEVEL, ctx.currentTime, 0.15); } } catch (e) { /* no music */ }
    if (musicOff && mus.node && ctx) { fadeOut(mus.node, mus.gain, 0.4); mus.node = null; mus.gain = null; mus.key = null; }
    if (was && !musicOff && mus.want) { if (!mus.node) mus.key = null; SND.music(mus.want); }
  };
  SND.musicOff = function () { return musicOff; };
  SND.musicKey = function () { return mus.node ? mus.key : null; };

  SND.setMuted = function (m) {
    muted = !!m;
    try {
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
      if (amb.el) amb.el.volume = muted ? 0 : 0.5;
    } catch (e) { /* no sound */ }
  };
  SND.muted = function () { return muted; };
  SND.ready = function () { return unlocked; };
  // Stop the room tone while the page is hidden.
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('visibilitychange', function () {
      try { if (!ctx) return; if (root.document.hidden) ctx.suspend(); else if (unlocked) ctx.resume(); } catch (e) { /* no sound */ }
    });
  }
  SND.reload();
})(typeof window !== 'undefined' ? window : globalThis);
