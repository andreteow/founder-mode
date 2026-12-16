/* Founder Mode trailer: WebVTT text track, built from edit.js. On-screen text cues come straight
   from the captions in the edit; sound cues describe what is heard, in brackets.
   Usage: node make-vtt.js <out.vtt> */
'use strict';
const fs = require('fs');
const E = require('./edit.js');
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node make-vtt.js out.vtt'); process.exit(1); }
const ts = t => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };

const cues = [];
// Caption times in the edit are relative to their shot.
for (const sh of E.shots) for (const c of sh.caps || []) cues.push({ t0: sh.t0 + c.t0, t1: sh.t0 + c.t1, text: c.text.replace(/\n/g, ' '), line: 'text' });
// The end card's lockup is a picture; give it its words.
const END = E.shots.find(sh => sh.src === 'end');
cues.push({ t0: END.t0 + (END.markAt || 0), t1: END.t1, text: 'FOUNDER MODE', line: 'text' });
// What is heard (the edit's sound plan, in words). Descriptions follow audio/v2/manifest.json.
const SOUND = [
  [0.0, 3.4, '[A low, slow pulse. Paper slides across a table.]'],
  [3.4, 5.3, '[Silence. A breeze, far birds.]'],
  [5.3, 14.65, '[A small, warm piano and marimba theme, lifting.]'],
  [7.65, 8.15, '[A wooden token set down.]'],
  [8.15, 9.5, '[A soft marimba roll: the week advances.]'],
  [11.5, 13.9, '[Felt piano chords: the seasons turn.]'],
  [14.65, 15.7, '[The music stops dead. Silence.]'],
  [15.7, 25.1, '[A low hit on every cut, each one sooner and louder.]'],
  [25.1, 29.8, '[Almost nothing. Room tone.]'],
  [29.8, 37.5, '[The pulse returns, faster and louder. Taps on the screen.]'],
  [37.5, 38.1, '[Silence.]'],
  [38.4, 42.3, '[One low piano note rings out.]']
];
for (const [t0, t1, text] of SOUND) cues.push({ t0, t1, text, line: 'sound' });
cues.sort((a, b) => a.t0 - b.t0 || (a.line === 'sound' ? 1 : -1));
let out = 'WEBVTT\n\nNOTE Founder Mode trailer (vertical). On-screen text and the sound, generated from trailer/build/edit.js.\n\n';
cues.forEach((c, i) => { out += `${i + 1}\n${ts(c.t0)} --> ${ts(c.t1)}${c.line === 'sound' ? ' line:15%' : ''}\n${c.text}\n\n`; });
fs.writeFileSync(OUT, out);
console.log('wrote', cues.length, 'cues');
