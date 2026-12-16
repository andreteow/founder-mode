/* Founder Mode: pictures by key. Reads the art manifest and never throws; a missing picture is simply left out. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var A = FM.assets = {};
  var list = {};

  // Accepts the manifest as an object keyed by name, or as { images: [ { name, file, ... } ] }.
  function norm(raw) {
    var out = {};
    if (!raw) return out;
    var arr = Array.isArray(raw) ? raw : Array.isArray(raw.images) ? raw.images : null;
    var obj = raw.assets || raw.images || raw;
    if (arr) arr.forEach(function (x) { if (x && (x.key || x.name)) out[x.key || x.name] = x; });
    else Object.keys(obj).forEach(function (k) { var x = obj[k]; if (x && typeof x === 'object' && !Array.isArray(x)) out[k] = x; });
    Object.keys(out).forEach(function (k) {
      var x = out[k];
      x.key = k;
      x.src = x.src || x.web || x.file || ('art/' + k + '.webp');
      if (!/^(art\/|https?:|data:)/.test(x.src)) x.src = 'art/' + String(x.src).replace(/^.*\//, '');
      x.w = x.w || x.width || 0; x.h = x.h || x.height || 0;
      x.focal = pt(x.focal || x.face_center || (x.face && center(x.face))) || [0.5, 0.3];
      x.face = box(x.face || x.faceBox);
      x.calm = box(x.calm || x.text_area || x.calmArea);
      x.middleCalm = box(x.middleCalm);
      x.box = box(x.box);
      x.faceSquare = box(x.faceSquare);
      if (typeof x.ground === 'string') x.ground = hex(x.ground);
      else if (!x.ground && typeof x.calmColour === 'string') x.ground = hex(x.calmColour);
      x.light = x.text === 'white' || x.text === 'light';
      var an = x.anchors || x.markers || {};
      x.anchors = {};
      Object.keys(an).forEach(function (n) { var p = pt(an[n]); if (p) x.anchors[n] = p; });
    });
    return out;
  }
  function hex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function frac(v, d) { v = Number(v); if (!isFinite(v)) return null; return v > 1.001 && d ? v / d : v; }
  function pt(p) {
    if (!p) return null;
    if (Array.isArray(p)) return p.length >= 2 ? [Number(p[0]), Number(p[1])] : null;
    if (typeof p === 'object' && p.x != null) return [Number(p.x), Number(p.y)];
    return null;
  }
  function box(b) {
    if (!b) return null;
    if (Array.isArray(b)) return { x: +b[0], y: +b[1], w: +b[2], h: +b[3] };
    if (typeof b === 'object' && b.x != null) return { x: +b.x, y: +b.y, w: +(b.w != null ? b.w : b.width), h: +(b.h != null ? b.h : b.height), tone: b.tone };
    return null;
  }
  function center(b) { b = box(b); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; }
  function scaleTo(x) {
    // Pixel coordinates become fractions of the picture.
    var W = x.w, H = x.h;
    if (!W || !H) return x;
    if (x.focal && (x.focal[0] > 1.001 || x.focal[1] > 1.001)) x.focal = [x.focal[0] / W, x.focal[1] / H];
    ['face', 'calm'].forEach(function (k) { var b = x[k]; if (b && (b.x > 1.001 || b.w > 1.001 || b.y > 1.001)) x[k] = { x: b.x / W, y: b.y / H, w: b.w / W, h: b.h / H, tone: b.tone }; });
    Object.keys(x.anchors).forEach(function (n) { var p = x.anchors[n]; if (p[0] > 1.001 || p[1] > 1.001) x.anchors[n] = [p[0] / W, p[1] / H]; });
    return x;
  }
  // Hand-set grounds (see art-manifest.js) win over the colour sampled from the painting's flat foot.
  function grounds(out) {
    var g = FM.artGrounds || {};
    Object.keys(g).forEach(function (k) {
      var x = out[k], v = g[k];
      if (!x || !v) return;
      if (v.ground) x.ground = hex(v.ground);
      if (v.cut != null) x.cut = Number(v.cut);
      x.light = !!v.dark;
    });
    return out;
  }
  A.load = function () {
    list = grounds(norm(FM.artManifest));
    Object.keys(list).forEach(function (k) { scaleTo(list[k]); });
    return Object.keys(list).length;
  };
  A.has = function (k) { return !!list[k]; };
  A.keys = function () { return Object.keys(list); };

  A.info = function (k) { return k && list[k] ? list[k] : null; };
  A.src = function (k) { var x = A.info(k); return x ? x.src : ''; };

  // The flat colour at the foot of a painting, so text can sit on the painting's own calm ground.
  var calmCache = {};
  A.calm = function (k, cb) {
    var x = A.info(k);
    if (!x) return cb(null);
    if (calmCache[x.src]) return cb(calmCache[x.src]);
    if (x.ground) { calmCache[x.src] = x.ground; return cb(x.ground); }
    try {
      var img = new root.Image();
      img.onload = function () {
        try {
          var c = root.document.createElement('canvas'), w = 48, h = 48;
          c.width = w; c.height = h;
          var g = c.getContext('2d');
          var cy = x.calm ? x.calm.y + x.calm.h * 0.5 : 0.82;
          var sy = Math.max(0, Math.min(img.naturalHeight - 2, img.naturalHeight * cy));
          g.drawImage(img, img.naturalWidth * 0.1, sy, img.naturalWidth * 0.8, img.naturalHeight * 0.06, 0, 0, w, h);
          var d = g.getImageData(0, 0, w, h).data, r = 0, gg = 0, b = 0, n = 0;
          for (var i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
          var col = [Math.round(r / n), Math.round(gg / n), Math.round(b / n)];
          calmCache[x.src] = col; cb(col);
        } catch (e) { cb(null); }
      };
      img.onerror = function () { cb(null); };
      img.src = x.src;
    } catch (e) { cb(null); }
  };
  // The ground under words: the painting's own lower colour, nudged just enough for 4.5:1 with its ink.
  var INK = [22, 38, 31], PAPER = [250, 251, 248];
  function ratio(a, b) { var x = A.lum(a), y = A.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  A.ratio = ratio;
  A.panel = function (k) {
    var x = A.info(k);
    if (!x || !x.ground) return null;
    var light = x.light, c = x.ground.slice(), ink = light ? PAPER : INK, tgt = light ? [0, 0, 0] : [255, 255, 255];
    for (var i = 0; i < 40 && ratio(c, ink) < 4.7; i++) c = c.map(function (v, j) { return Math.round(v + (tgt[j] - v) * 0.06); });
    return { rgb: c, light: !!light };
  };
  A.lum = function (c) {
    if (!c) return 1;
    var f = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  };
  A.load();
})(typeof window !== 'undefined' ? window : globalThis);
