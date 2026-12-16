/* Founder Mode vertical trailer: the sound mix, built from edit.js (music segments + effects).
   Usage: node mix.js <out.wav>
   1. Places every music segment (a piece of an approved track in audio/v2/music: from, at, to,
      gain, an optional gain ramp, fades, low-pass) and every effect on the timeline; the music
      dips a few dB under each point effect.
   2. Measures the sum (EBU R128) and applies one static gain to reach the target loudness.
   3. Catches peaks with a limiter run at 4x the sample rate so the true peak stays under target.
   4. Measures again and fails if the result is off target. No dynamic loudness processing. */
'use strict';
const path = require('path'), { execFileSync } = require('child_process');
const E = require('./edit.js');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node mix.js out.wav'); process.exit(1); }
const SR = 48000, DUR = E.duration;

function parse(txt) {
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(txt), TP = /Peak:\s+(-?[\d.]+) dBFS/.exec(txt), LRA = /LRA:\s+(-?[\d.]+) LU/.exec(txt);
  return { I: I && +I[1], TP: TP && +TP[1], LRA: LRA && +LRA[1] };
}
function run(args) { try { return execFileSync('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString(); } catch (e) { throw new Error(e.stderr ? e.stderr.toString() : e.message); } }
function measureStderr(file) {
  const r = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const s = r.stderr, k = s.lastIndexOf('Summary:');
  return parse(s.slice(k));
}

const S = E.sound, inputs = [], chains = [];
const MUS = S.music.length;
S.music.forEach((m, i) => {
  inputs.push('-i', path.join(ROOT, 'audio', 'v2', 'music', m.file));
  const len = m.to - m.at, g0 = m.gain || 0, g1 = m.rampTo != null ? m.rampTo : g0;
  const parts = [`aresample=${SR}`, 'aformat=channel_layouts=stereo', `atrim=${m.from}:${(m.from + len).toFixed(3)}`, 'asetpts=PTS-STARTPTS'];
  if (m.lowpass) parts.push(`lowpass=f=${m.lowpass}:p=2`, `lowpass=f=${m.lowpass}:p=2`);
  // gain, ramped linearly in dB across the segment when rampTo is given
  parts.push(`volume='pow(10,(${g0}+(${g1 - g0})*t/${len.toFixed(3)})/20)':eval=frame`);
  if (m.fadeIn) parts.push(`afade=t=in:st=0:d=${m.fadeIn}`);
  if (m.fadeOut) parts.push(`afade=t=out:st=${(len - m.fadeOut).toFixed(3)}:d=${m.fadeOut}`);
  parts.push(`adelay=${Math.round(m.at * 1000)}:all=1`);
  chains.push(`[${i}:a]${parts.join(',')}[mu${i}]`);
});
chains.push(`${S.music.map((m, i) => `[mu${i}]`).join('')}amix=inputs=${MUS}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR},atrim=0:${DUR}[m]`);
S.fx.forEach((f, i) => {
  inputs.push('-i', path.join(ROOT, 'audio', 'v2', f.file));
  const n = i + MUS, len = f.to != null ? (f.to - f.at) : null, parts = [`aresample=${SR}`, 'aformat=channel_layouts=stereo'];
  if (len != null) parts.push(`atrim=0:${len.toFixed(3)}`, 'asetpts=PTS-STARTPTS');
  if (f.fadeIn) parts.push(`afade=t=in:st=0:d=${f.fadeIn}`);
  if (f.fadeOut && len != null) parts.push(`afade=t=out:st=${(len - f.fadeOut).toFixed(3)}:d=${f.fadeOut}`);
  // dense: a peaky sound (paper) is compressed so it can sit higher without its transients
  // driving the final limiter.
  if (f.dense) parts.push('acompressor=threshold=0.06:ratio=5:attack=0.3:release=90:knee=3');
  parts.push(`volume=${f.gain || 0}dB`, `adelay=${Math.round(f.at * 1000)}:all=1`);
  chains.push(`[${n}:a]${parts.join(',')}[f${n}]`);
});
// Point effects duck the music a few dB while they sound (sidechain), so they read clearly over the
// fuller 19-30 s section; ambiences sit under everything and do not duck.
const point = S.fx.map((f, i) => f.file.startsWith('ambience') ? null : `[f${i + MUS}]`).filter(Boolean);
const amb = S.fx.map((f, i) => f.file.startsWith('ambience') ? `[f${i + MUS}]` : null).filter(Boolean);
chains.push(`${point.join('')}amix=inputs=${point.length}:normalize=0:dropout_transition=0,asplit=2[pfx][sc0]`);
// The sidechain must last the whole film, or the compressor ends the music with the last effect.
chains.push(`[sc0]apad=whole_dur=${DUR}[sc]`);
chains.push(`[m][sc]sidechaincompress=threshold=0.08:ratio=2:attack=10:release=300:knee=6[md]`);
chains.push(`[md][pfx]${amb.join('')}amix=inputs=${2 + amb.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR},atrim=0:${DUR}[sum]`);
const raw = OUT.replace(/\.wav$/, '') + '.raw.wav';
if (process.env.STEMS) {
  // Debug: write the ducked music and the point-effects bus separately, for level checks.
  const c2 = chains.slice(0, -1).concat([`[md]anull[mo]`, `[pfx]anull[po]`], amb.map(a => `${a}anullsink`));
  run(['-v', 'error', '-y', ...inputs, '-filter_complex', c2.join(';'), '-map', '[mo]', '-c:a', 'pcm_f32le', OUT.replace(/\.wav$/, '') + '.music.wav', '-map', '[po]', '-c:a', 'pcm_f32le', OUT.replace(/\.wav$/, '') + '.fx.wav']);
}
run(['-v', 'error', '-y', ...inputs, '-filter_complex', chains.join(';'), '-map', '[sum]', '-c:a', 'pcm_f32le', raw]);
const m0 = measureStderr(raw);
const gain = S.target.lufs - m0.I;
console.log(`raw mix: ${m0.I} LUFS, true peak ${m0.TP} dBTP; applying ${gain.toFixed(2)} dB`);
// Limiter at 4x rate (true-peak aware), ceiling 1 dB under the target to cover resampling and AAC overshoot.
const ceil = Math.pow(10, (S.target.tp - 1.0) / 20);
run(['-v', 'error', '-y', '-i', raw, '-af', `volume=${gain.toFixed(3)}dB,aresample=${SR * 4},alimiter=limit=${ceil.toFixed(4)}:attack=1:release=60:level=disabled,aresample=${SR}`, '-c:a', 'pcm_s24le', OUT]);
const m1 = measureStderr(OUT);
console.log(`final: ${m1.I} LUFS integrated, true peak ${m1.TP} dBTP, LRA ${m1.LRA} LU`);
if (Math.abs(m1.I - S.target.lufs) > 0.5 || m1.TP >= S.target.tp) { console.error('mix off target'); process.exit(2); }
