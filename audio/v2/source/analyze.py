"""Measure audio files: peak, max momentary loudness (BS.1770 K-weighted, 400 ms), integrated (gated),
head/tail silence, DC, first/last sample levels, and draw waveform + spectrogram PNGs."""
import sys, os, subprocess, json, numpy as np, soundfile as sf
from scipy.signal import lfilter, bilinear
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt

def decode(path, sr=48000):
    tmp = "/private/tmp/claude-501/s/433898538391/scratchpad/audio/_dec.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ar", str(sr), "-f", "wav", "-c:a", "pcm_f32le", tmp], check=True)
    x, s = sf.read(tmp, always_2d=True); return x, s

def kweight(x, sr):
    # BS.1770 pre-filter (high shelf) and RLB high-pass, 48 kHz coefficients
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]; a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]; a2 = [1.0, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)

def loudness(x, sr):
    y = kweight(x, sr)
    win = int(0.4 * sr); hop = int(0.1 * sr)
    if len(y) < win: y = np.vstack([y, np.zeros((win - len(y), y.shape[1]))])
    blocks = []
    for i in range(0, len(y) - win + 1, hop):
        ms = np.mean(y[i:i + win] ** 2, axis=0).sum()
        blocks.append(ms)
    blocks = np.array(blocks)
    L = -0.691 + 10 * np.log10(blocks + 1e-15)
    mmax = L.max()
    g = blocks[L > -70]
    if len(g) == 0: return mmax, -99
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    g2 = blocks[(L > -70) & (L > rel)]
    integ = -0.691 + 10 * np.log10(g2.mean())
    return mmax, integ

def silence_edges(x, sr, thr_db=-60):
    m = np.max(np.abs(x), axis=1); pk = m.max()
    idx = np.where(m > pk * 10 ** (thr_db / 20))[0]
    return idx[0] / sr, (len(m) - idx[-1]) / sr

def report(path, png_dir=None):
    x, sr = decode(path)
    mono = x.mean(axis=1)
    peak = 20 * np.log10(np.max(np.abs(x)) + 1e-12)
    mmax, integ = loudness(x, sr)
    head, tail = silence_edges(x, sr)
    first = 20 * np.log10(np.max(np.abs(x[:48])) + 1e-12)
    last = 20 * np.log10(np.max(np.abs(x[-48:])) + 1e-12)
    dc = float(np.mean(mono))
    r = dict(file=os.path.basename(path), dur=round(len(x) / sr, 3), ch=x.shape[1], peak_dbfs=round(peak, 1),
             mom_max_lufs=round(mmax, 1), integ_lufs=round(integ, 1), head_s=round(head, 3), tail_s=round(tail, 3),
             first1ms_db=round(first, 1), last1ms_db=round(last, 1), dc=round(dc, 5),
             kb=round(os.path.getsize(path) / 1024, 1))
    if png_dir:
        fig, ax = plt.subplots(2, 1, figsize=(9, 4.2))
        t = np.arange(len(mono)) / sr
        ax[0].plot(t, mono, lw=0.4); ax[0].set_xlim(0, t[-1]); ax[0].set_ylim(-1, 1); ax[0].set_title(r["file"])
        ax[1].specgram(mono + 1e-9, NFFT=1024, Fs=sr, noverlap=768, cmap="magma", vmin=-140)
        ax[1].set_ylim(0, 12000)
        fig.tight_layout(); fig.savefig(os.path.join(png_dir, os.path.basename(path) + ".png"), dpi=70); plt.close(fig)
    return r

if __name__ == "__main__":
    png = sys.argv[1]; os.makedirs(png, exist_ok=True)
    for p in sys.argv[2:]:
        print(json.dumps(report(p, png)))
