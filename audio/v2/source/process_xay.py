"""Trim, de-noise, fade and loop the Xayvia sound scenes. Writes 48 kHz float WAVs to ./proc/."""
import numpy as np, soundfile as sf, subprocess, os, sys
from scipy.signal import stft, istft
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "proc"); os.makedirs(OUT, exist_ok=True)

def load(name):
    src = os.path.join(HERE, "xay", name + ".mp3"); wav = os.path.join(HERE, "xay", name + ".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-c:a", "pcm_f32le", wav], check=True)
    x, _ = sf.read(wav, always_2d=True); return x

def denoise(x, noise_seg, reduce_db=18, floor=0.12):
    """Spectral gate: per-bin noise profile from a quiet region, soft mask, keeps a small floor."""
    out = np.zeros_like(x)
    for c in range(x.shape[1]):
        f, t, Z = stft(x[:, c], SR, nperseg=1024, noverlap=768)
        _, _, N = stft(noise_seg[:, c], SR, nperseg=1024, noverlap=768)
        prof = np.mean(np.abs(N), axis=1, keepdims=True) * 10 ** (6 / 20)  # 6 dB above mean noise
        mag = np.abs(Z)
        mask = np.clip((mag - prof) / (mag + 1e-12), 0, 1)
        # smooth the mask over time to avoid musical noise
        k = np.ones(5) / 5
        mask = np.apply_along_axis(lambda m: np.convolve(m, k, mode="same"), 1, mask)
        mask = floor + (1 - floor) * mask
        _, y = istft(Z * mask, SR, nperseg=1024, noverlap=768)
        out[:, c] = y[:len(x)]
    return out

def cut(x, a, b): return x[int(a * SR):int(b * SR)].copy()

def fades(x, fin_ms=4, fout_ms=120):
    n = int(SR * fin_ms / 1000)
    if n: x[:n] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)))[:, None]
    m = int(SR * fout_ms / 1000)
    x[-m:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, m)))[:, None]
    return x

def norm_peak(x, db=-1.0): return x / (np.max(np.abs(x)) + 1e-12) * 10 ** (db / 20)

def save(name, x, mono=True):
    if mono: x = x.mean(axis=1, keepdims=True)
    sf.write(os.path.join(OUT, name + ".wav"), x.astype(np.float32), SR, subtype="FLOAT")

def xfade_concat(chunks, c):
    """Equal-power crossfade concatenation (uncorrelated material)."""
    n = int(c * SR); fi = np.sin(np.linspace(0, np.pi / 2, n))[:, None]; fo = np.cos(np.linspace(0, np.pi / 2, n))[:, None]
    y = chunks[0].copy()
    for ch in chunks[1:]:
        y[-n:] = y[-n:] * fo + ch[:n] * fi
        y = np.vstack([y, ch[n:]])
    return y

def make_loop(seq, loop_s, c):
    """Circular loop of loop_s seconds from seq (needs loop_s + c seconds).
    y[i] = seq[i] for i >= C; first C samples crossfade seq[i] (in) with seq[L+i] (out),
    so y[L-1] -> y[0] continues exactly as seq[L-1] -> seq[L] does."""
    L = int(loop_s * SR); C = int(c * SR)
    assert len(seq) >= L + C, (len(seq), L + C)
    y = seq[:L].copy()
    fi = np.sin(np.linspace(0, np.pi / 2, C))[:, None]; fo = np.cos(np.linspace(0, np.pi / 2, C))[:, None]
    y[:C] = seq[:C] * fi + seq[L:L + C] * fo
    return y

def ambience(name, a, b, order, chunk, loop_s, c=0.4):
    x = load(name)
    seg = cut(x, a, b)
    starts = np.linspace(0, len(seg) / SR - chunk, max(order) + 1)
    chunks = [cut(seg, starts[i], starts[i] + chunk) for i in order]
    seq = xfade_concat(chunks, c)
    y = make_loop(seq, loop_s, c)
    return y

if __name__ == "__main__":
    # tap: one knock at ~0.78 s; noise profile from 0.25-0.7 s
    x = load("tap"); nz = cut(x, 0.25, 0.70)
    y = denoise(cut(x, 0.70, 1.20), nz)
    i0 = int(np.argmax(np.abs(y).max(axis=1) > np.abs(y).max() * 0.02))
    y = y[max(0, i0 - int(0.003 * SR)):][: int(0.30 * SR)]
    save("tap-xay", norm_peak(fades(y, 2, 150)))

    # box: set-down at ~0.65 s, packing/flaps from ~2.7 s; denoise from 1.5-2.6 quiet stretch
    x = load("box"); nz = cut(x, 1.5, 2.6)
    d = denoise(x, nz)
    a = cut(d, 0.58, 1.25); b = cut(d, 2.55, 4.40)
    a = fades(a, 6, 10); b = fades(b, 10, 300)
    # overlap the two takes by 250 ms with equal-power fades so the room tone never drops out
    o = int(0.25 * SR); fo = np.cos(np.linspace(0, np.pi / 2, o))[:, None]; fi = np.sin(np.linspace(0, np.pi / 2, o))[:, None]
    y = np.vstack([a[:-o], a[-o:] * fo + b[:o] * fi, b[o:]])
    save("box-xay", norm_peak(y))

    # ambiences: 9.6 s seamless loops from shuffled 1.6 s chunks of the clean middle
    save("ambience-office", ambience("amb-office", 0.25, 4.80, [0, 2, 1, 3, 0, 2, 3, 1], 1.6, 9.6), mono=False)
    save("ambience-daylight", ambience("amb-daylight", 1.10, 4.80, [1, 3, 0, 2, 1, 3, 2, 0], 1.6, 9.6), mono=False)

    for extra in ["paper", "message"]:
        p = os.path.join(HERE, "xay", extra + ".mp3")
        if os.path.exists(p): print("have", extra)
    print("ok", sorted(os.listdir(OUT)))
