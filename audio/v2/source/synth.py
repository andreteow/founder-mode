"""Founder Mode v2 sound synthesis. Everything in D major (D E F# A B pentatonic), A4 = 440.
Modal synthesis: marimba bars, felt piano (stiff-string additive), wood knocks, a church-style bell.
Writes 48 kHz float WAVs to ./synth/."""
import numpy as np, soundfile as sf, os, sys
SR = 48000
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "synth")
os.makedirs(OUT, exist_ok=True)

def hz(note):
    names = {'C':-9,'D':-7,'E':-5,'F':-4,'G':-2,'A':0,'B':2}
    n = note[0]; acc = 0; rest = note[1:]
    if rest[0] == '#': acc = 1; rest = rest[1:]
    if rest[0] == 'b': acc = -1; rest = rest[1:]
    octv = int(rest)
    semis = names[n] + acc + (octv - 4) * 12
    return 440.0 * 2 ** (semis / 12)

def t_axis(dur): return np.arange(int(dur * SR)) / SR

def env_attack(t, a):  # raised-cosine attack, no click
    e = np.ones_like(t); m = t < a
    e[m] = 0.5 - 0.5 * np.cos(np.pi * t[m] / a)
    return e

def note_fade(y, frac=0.35):
    """Every note ends at true zero: cosine fade over its last part so no buffer edge clicks."""
    n = int(len(y) * frac)
    y[-n:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n))
    return y

def fade_tail(x, ms=30):
    n = int(SR * ms / 1000); n = min(n, len(x))
    x[-n:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n))
    return x

def lp1(x, fc):  # one-pole lowpass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y

def marimba(f, dur=1.2, vel=1.0, mallet=0.6):
    """Tuned marimba bar: partials 1, 4, 9.9 (Bork), rosewood damping; soft yarn mallet."""
    t = t_axis(dur)
    parts = [(1.0, 1.0, 1.6 + f / 900), (3.99, 0.28 * mallet, 6 + f / 150), (9.9, 0.07 * mallet, 14 + f / 60)]
    y = np.zeros_like(t)
    for r, a, d in parts:
        fr = f * r
        if fr > SR / 2.3: continue
        y += a * np.sin(2 * np.pi * fr * t + rng.uniform(0, 6.28)) * np.exp(-d * t)
    # resonator tube adds a little body on the fundamental
    y += 0.25 * np.sin(2 * np.pi * f * t) * np.exp(-1.1 * t) * (1 - np.exp(-40 * t))
    # mallet contact: tiny lowpassed noise thump
    n = int(0.012 * SR)
    thump = lp1(rng.standard_normal(n), 1200 + 1500 * mallet) * np.hanning(n) * 0.25
    y[:n] += thump
    return note_fade(vel * y * env_attack(t, 0.002))

def felt_piano(f, dur=2.5, vel=1.0, bright=0.5):
    """Felt piano: stiff string partials f*n*sqrt(1+B n^2), steep spectral rolloff from felt, two detuned strings."""
    t = t_axis(dur); y = np.zeros_like(t)
    B = 0.00025 * (f / 261) ** 0.5
    for n in range(1, 14):
        fn = f * n * np.sqrt(1 + B * n * n)
        if fn > 9000: break
        amp = (1 / n ** (2.2 - bright)) * (1.0 if n == 1 else 0.9)
        dec = 0.9 + 0.55 * n + f / 500
        for det in (-0.6, 0.6):
            y += 0.5 * amp * np.sin(2 * np.pi * (fn + det * n * 0.25) * t + rng.uniform(0, 6.28)) * np.exp(-dec * t)
    # second-stage (aftersound) slow decay on fundamental
    y += 0.18 * np.sin(2 * np.pi * f * t) * np.exp(-0.5 * t)
    # felt hammer thud
    n = int(0.02 * SR)
    y[:n] += lp1(rng.standard_normal(n), 500) * np.hanning(n) * 0.15
    return note_fade(vel * y * env_attack(t, 0.006))

def wood_knock(f0=900, dur=0.25, vel=1.0, damp=45, bright=1.0):
    """Wood block / oak table knock: a few inharmonic modes excited by a short noise burst."""
    t = t_axis(dur); y = np.zeros_like(t)
    modes = [(1.0, 1.0), (1.58, 0.6), (2.31, 0.35 * bright), (3.7, 0.18 * bright), (5.2, 0.08 * bright)]
    for r, a in modes:
        y += a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6.28)) * np.exp(-(damp * (0.8 + 0.5 * r)) * t)
    n = int(0.004 * SR)
    y[:n] += rng.standard_normal(n) * np.hanning(n) * 0.4 * bright
    y = lp1(y, 4000 + 3000 * bright)
    return note_fade(vel * y * env_attack(t, 0.0008))

def ceramic(f0=2350, dur=0.6, vel=1.0):
    """Ceramic cup tink: sparse, high, slightly inharmonic modes, long-ish ring."""
    t = t_axis(dur); y = np.zeros_like(t)
    for r, a, d in [(1, 1, 9), (2.71, 0.45, 14), (5.1, 0.15, 22)]:
        y += a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-d * t)
    return note_fade(vel * y * env_attack(t, 0.0006))

def bell(f, dur=5.0, vel=1.0):
    """Tuned bell (church-bell partial series: hum, prime, minor tierce, quint, nominal...).
    The tierce is pulled to a major third (1.25) so it sits inside D major."""
    t = t_axis(dur); y = np.zeros_like(t)
    partials = [(0.5, 0.55, 0.45), (1.0, 0.8, 0.8), (1.25, 0.32, 1.1), (1.5, 0.22, 1.4), (2.0, 0.6, 1.3),
                (2.5, 0.16, 2.2), (2.67, 0.10, 2.6), (3.0, 0.12, 2.9), (4.17, 0.06, 4.0), (5.43, 0.03, 5.5)]
    for r, a, d in partials:
        beat = 1 + 0.12 * np.sin(2 * np.pi * (0.7 + r * 0.3) * t)  # slow warble of doublets
        y += a * beat * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-d * t)
    # clapper strike transient
    n = int(0.006 * SR)
    y[:n] += lp1(rng.standard_normal(n), 3000) * np.hanning(n) * 0.5
    return note_fade(vel * y * env_attack(t, 0.0015))

def room(x, mix=0.12, size=0.9):
    """Small wooden room: a few early reflections and a short diffuse tail (Schroeder-ish)."""
    out = x.copy()
    for d_ms, g in [(7, 0.35), (13, 0.25), (19, 0.2), (29, 0.12)]:
        d = int(SR * d_ms / 1000)
        out[d:] += mix * g * x[:-d]
    tail = np.zeros(len(x) + int(SR * 0.6 * size))
    tail[:len(x)] = x
    ir_len = int(SR * 0.5 * size)
    ir = rng.standard_normal(ir_len) * np.exp(-np.arange(ir_len) / (SR * 0.09 * size))
    ir = lp1(ir, 3500)
    wet = np.convolve(tail, ir)[:len(tail)]
    wet *= mix * 0.06
    res = tail.copy(); res[:len(out)] = out; res += wet
    return res

def place(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]

def trim_render(name, x, tail_ms=40):
    x = x.astype(np.float64)
    # strip leading below -70 dB
    pk = np.max(np.abs(x)) + 1e-12
    thr = pk * 10 ** (-70 / 20)
    idx = np.where(np.abs(x) > thr)[0]
    x = x[max(0, idx[0] - 24): idx[-1] + 1]
    x = fade_tail(x, tail_ms)
    x = x / (np.max(np.abs(x)) + 1e-12) * 0.89
    sf.write(os.path.join(OUT, name + ".wav"), x.astype(np.float32), SR, subtype="FLOAT")

# ---------- keys ----------
def make_all():
    # tap: oak knock, short and dry
    x = wood_knock(f0=760, dur=0.18, damp=60, bright=0.8)
    trim_render("tap", room(x, 0.08, 0.5), 30)

    # place-day: a small wooden token set down + a muted marimba A4 (the key's fifth) underneath
    buf = np.zeros(int((0.5 + 0.6) * SR))
    place(buf, wood_knock(f0=1050, dur=0.15, vel=0.7, damp=70, bright=0.6), 0)
    place(buf, marimba(hz('A4'), dur=0.45, vel=0.45, mallet=0.3), 0.004)
    trim_render("place-day", room(buf, 0.1, 0.5), 60)

    # week-advance: soft marimba D4 F#4 A4 D5 rising, quick but unhurried roll
    buf = np.zeros(int((1.5 + 0.6) * SR))
    for i, (n, v) in enumerate([('D4', .6), ('F#4', .55), ('A4', .55), ('D5', .7)]):
        place(buf, marimba(hz(n), dur=1.2, vel=v, mallet=0.45), i * 0.085)
    trim_render("week-advance", room(buf, 0.14, 0.8), 120)

    # message: two ceramic-like soft marimba notes, high, gentle: A5 then D6
    buf = np.zeros(int((0.9 + 0.6) * SR))
    place(buf, marimba(hz('A5'), dur=0.7, vel=0.6, mallet=0.5), 0)
    place(buf, marimba(hz('D6'), dur=0.7, vel=0.5, mallet=0.5), 0.11)
    trim_render("message-synth", room(buf, 0.12, 0.6), 100)

    # money-in: felt piano D5 + A5, then marimba F#6 sparkle, warm not slot-machine
    buf = np.zeros(int((1.5 + 0.6) * SR))
    place(buf, felt_piano(hz('D5'), dur=1.4, vel=0.6, bright=0.6), 0)
    place(buf, felt_piano(hz('A5'), dur=1.3, vel=0.5, bright=0.6), 0.07)
    place(buf, marimba(hz('F#6'), dur=0.9, vel=0.3, mallet=0.5), 0.14)
    trim_render("money-in", room(buf, 0.14, 0.8), 200)

    # bad-news: low felt piano B2+F#3 (vi in D, sad but in key), then A2 underneath; soft
    buf = np.zeros(int((1.6 + 0.6) * SR))
    place(buf, felt_piano(hz('B2'), dur=1.6, vel=0.7, bright=0.2), 0)
    place(buf, felt_piano(hz('F#3'), dur=1.6, vel=0.45, bright=0.2), 0.0)
    place(buf, felt_piano(hz('G3'), dur=1.3, vel=0.35, bright=0.2), 0.32)
    trim_render("bad-news", room(buf, 0.14, 0.8), 250)

    # round-closed: rolled felt piano Dmaj9 (D3 A3 E4 F#4 A4) - a signature, earned moment
    buf = np.zeros(int((2.4 + 0.6) * SR))
    for i, (n, v) in enumerate([('D3', .65), ('A3', .55), ('E4', .45), ('F#4', .5), ('A4', .45)]):
        place(buf, felt_piano(hz(n), dur=2.4, vel=v, bright=0.45), i * 0.06)
    trim_render("round-closed", room(buf, 0.16, 1.0), 400)

    # hire: chair/desk knock + marimba E5 -> A5 (a 'welcome' fourth)
    buf = np.zeros(int((1.0 + 0.6) * SR))
    place(buf, wood_knock(f0=620, dur=0.2, vel=0.5, damp=50, bright=0.5), 0)
    place(buf, marimba(hz('E5'), dur=0.8, vel=0.5, mallet=0.45), 0.05)
    place(buf, marimba(hz('A5'), dur=0.8, vel=0.55, mallet=0.45), 0.17)
    trim_render("hire", room(buf, 0.12, 0.7), 150)

    # season-turn: IV -> I in felt piano, G(add9) to D, slow
    buf = np.zeros(int((2.8 + 0.6) * SR))
    for i, n in enumerate(['G3', 'D4', 'A4', 'B4']):
        place(buf, felt_piano(hz(n), dur=1.4, vel=0.42, bright=0.4), i * 0.05)
    for i, n in enumerate(['D3', 'A3', 'F#4', 'A4', 'E5']):
        place(buf, felt_piano(hz(n), dur=2.0, vel=0.45, bright=0.45), 0.7 + i * 0.05)
    trim_render("season-turn", room(buf, 0.16, 1.0), 400)

    # bell: the closing bell, D4 strike with a quiet second strike, ~4.5 s
    buf = np.zeros(int((4.8 + 0.6) * SR))
    place(buf, bell(hz('D4'), dur=4.8, vel=1.0), 0)
    place(buf, bell(hz('D4'), dur=4.0, vel=0.35), 0.62)
    trim_render("bell", room(buf, 0.2, 1.4), 600)

    # paper (synth fallback): sheet lifted then laid down. Paper = dense tiny crackle impulses
    # (Poisson, density following the gesture) through a 1.5-7 kHz band, plus a soft air slide.
    dur = 0.75; t = t_axis(dur)
    shape = np.exp(-((t - 0.17) / 0.08) ** 2) + 0.8 * np.exp(-((t - 0.47) / 0.04) ** 2)
    dens = 0.02 * shape
    imp = (rng.random(len(t)) < dens) * rng.standard_normal(len(t)) * (0.4 + rng.random(len(t)))
    crackle = lp1(imp, 7000) - lp1(imp, 1500)
    air = (lp1(rng.standard_normal(len(t)), 3000) - lp1(rng.standard_normal(len(t)), 400)) * shape * 0.06
    thud = np.zeros(len(t)); k = int(0.47 * SR); m = int(0.03 * SR)
    thud[k:k + m] = lp1(rng.standard_normal(m), 300) * np.hanning(m) * 0.25
    y = crackle * 1.0 + air + thud
    trim_render("paper-synth", room(y, 0.08, 0.5), 60)

if __name__ == "__main__":
    make_all(); print("ok", sorted(os.listdir(OUT)))
