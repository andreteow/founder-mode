/* The person in a picture is always the person named. Run: node demo/tests/art-people.js */
'use strict';
var path = require('path');
var D = path.join(__dirname, '..', 'js');
['config', 'content', 'events', 'sim', 'art-manifest', 'assets', 'ui', 'ui-home', 'ui-scene'].forEach(function (f) { require(path.join(D, f + '.js')); });
var FM = globalThis.FM, S = FM.sim, C = FM.content, H = FM.ui.h;

var pass = 0, fail = 0;
function check(ok, msg) { if (ok) pass++; else { fail++; console.log('  FAIL ' + msg); } }

// The portrait painted for each speaker: their own art, or minor-<id> for people with no art of their own.
var own = {};
Object.keys(C.cast).forEach(function (id) { own[id] = H.artKey(id, null); });
function shows(key, who) {
  if (H.DEPICTS[key]) return H.DEPICTS[key].indexOf(who) >= 0;
  return key === own[who] || key.indexOf(own[who] + '-') === 0;
}
function has(key) { return !!(H.A().info && H.A().info(key)); }

// Every scene list in events.js: ordinary events, season finales, exit events and the runway warning.
var ALL = [].concat(C.events || [], C.finales || [], C.exitEvents || [], C.lifeline ? [Object.assign({ id: 'lifeline' }, C.lifeline)] : []);
console.log('Every scene in events.js (' + ALL.length + '), for every speaker it can have');
var seen = 0;
ALL.forEach(function (ev) {
  var speakers = [ev.who].concat(ev.fallback ? [ev.fallback] : []);
  speakers.forEach(function (who) {
    if (!who || who === 'system' || who === 'target' || !C.cast[who]) return;
    seen++;
    if (ev.art) check(!!H.DEPICTS[ev.art], ev.id + ': painting ' + ev.art + ' has no entry saying who it shows');
    ['pleased', 'hurt', null].forEach(function (mood) {
      var key = H.sceneArt(ev.art, who, mood);
      if (!key) return; // a speaker with no picture at all shows none
      check(has(key), ev.id + ' (' + who + '): ' + key + ' is not in the art manifest');
      check(shows(key, who), ev.id + ': labelled ' + C.cast[who].name + ' but shows ' + key);
    });
  });
});
console.log('  ' + seen + ' event and speaker pairs checked');

console.log('Scenes as the engine makes them, with and without the key hires');
['first', 'repeat', 'bigtech', 'phd', 'banker', 'hacker'].forEach(function (f) {
  [false, true].forEach(function (hired) {
    var st = S.newGame({ seed: 7, founder: f });
    if (hired) Object.keys(C.cast).forEach(function (id) { if (C.cast[id].key) { st.keys = st.keys || {}; st.keys[id] = st.keys[id] || { w: 0 }; } });
    ALL.forEach(function (ev) {
      var it;
      try { it = S.makeItem(st, ev, ev.kind ? { kind: ev.kind } : {}); } catch (e) { return; }
      if (!it || !it.who || !C.cast[it.who] || it.who === 'system') return;
      var key = H.sceneArt(it.art, it.who, null);
      if (!key) return;
      check(shows(key, it.who), ev.id + ' (' + f + (hired ? ', team hired' : '') + '): labelled ' + C.cast[it.who].name + ' but shows ' + key);
    });
  });
});

console.log('Endings never show founder Maya Reyes for another founder');
['ipo', 'acquired', 'private', 'bankrupt', 'firesale', 'quit', 'stepped', 'removed'].forEach(function (type) {
  C.founders.forEach(function (f) {
    var key = H.endArt(type, f.id), d = H.DEPICTS[key];
    check(has(key), type + ' for ' + f.id + ': ' + key + ' is not in the art manifest');
    if (f.id !== 'first') check(!(d && d.indexOf('founder:first') >= 0), type + ' for ' + f.id + ' shows Maya Reyes (' + key + ')');
    if (!d) check(key === f.art, type + ' for ' + f.id + ': ' + key + ' shows a founder who is not the player');
  });
});

console.log('Other founders end in the empty places; the fire sale is the empty kerb');
C.founders.forEach(function (f) {
  if (f.id !== 'first') {
    check(H.endArt('ipo', f.id) === 'ending-ipo-any', 'listing for ' + f.id + ' uses ' + H.endArt('ipo', f.id));
    check(H.endArt('private', f.id) === 'ending-private-any', 'still private for ' + f.id + ' uses ' + H.endArt('private', f.id));
    check(H.endArt('bankrupt', f.id) === 'ending-bankrupt-any', 'bankrupt for ' + f.id + ' uses ' + H.endArt('bankrupt', f.id));
  }
  check(H.endArt('firesale', f.id) === 'ending-bankrupt-any', 'fire sale for ' + f.id + ' uses ' + H.endArt('firesale', f.id));
});
['ending-ipo-any', 'ending-private-any', 'ending-bankrupt-any'].forEach(function (k) { check(has(k) && H.A().info(k).noPeople !== false, k + ' is missing or shows people'); });

console.log('Speech markers belong to people in the office picture');
var UIx = FM.ui, cur = null;
UIx.st = function () { return cur; };
C.founders.forEach(function (f) {
  cur = S.newGame({ seed: 7, founder: f.id });
  var key = H.officeKey(cur), x = H.A().info(key);
  check(key === 'office-1-apartment-b', f.id + ': week one shows ' + key + ', not the flat with Hana in it');
  var a = UIx.anchorFor(x, 'cto');
  check(!!a && a.n === 'cto' && x.anchors.cto && a.p === x.anchors.cto, f.id + ': Hana has no marker over her head in ' + key);
  Object.keys(C.cast).forEach(function (id) {
    if (id === 'cto') return;
    check(UIx.anchorFor(x, id) === null, f.id + ': ' + id + ' gets a marker in ' + key + ' but is not in the picture');
  });
});
// A hire in a bigger office gets a desk of their own; Hana leaving takes her marker with her.
cur = S.newGame({ seed: 7 });
cur.office = 1; cur.keys = cur.keys || {}; cur.keys.ml = true;
var x1 = H.A().info(H.officeKey(cur)), a1 = UIx.anchorFor(x1, 'ml');
check(!!a1 && /^p\d+$/.test(a1.n), 'the ML hire has no marker in ' + H.officeKey(cur));
check(UIx.anchorFor(x1, 'sales') === null, 'a sales lead who was never hired gets a marker');
cur.cto = 'gone';
check(UIx.anchorFor(x1, 'cto') === null, 'Hana gets a marker after she has gone');

console.log('A note titled with its sender\'s name gets a real subject');
cur = S.newGame({ seed: 7 });
var nm = H.castOf('cto').name;
check(UIx.subject({ kind: 'note', who: 'cto', title: nm, body: H.first(nm) + ': Coffee is on me today. The build is green.' }) === 'Coffee is on me today.', 'subject from the first sentence');
check(UIx.subject({ kind: 'note', who: 'cto', title: 'Week one', body: 'Hana: Plan your days.' }) === 'Week one', 'a real title is kept');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
