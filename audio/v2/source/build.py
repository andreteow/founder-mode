"""Assemble, level and encode Founder Mode v2 sounds into audio/v2/ and write manifest.json."""
import numpy as np, soundfile as sf, subprocess, os, json, sys
from scipy.signal import resample_poly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze import loudness, report
HERE = os.path.dirname(os.path.abspath(__file__))
DEST = "/Users/andreteow/Code/Personal and Experiments/founder-larp/audio/v2"
os.makedirs(DEST, exist_ok=True)
SR = 48000; OUT_SR = 44100

def rd(p):
    x, sr = sf.read(os.path.join(HERE, p), always_2d=True); assert sr == SR; return x

XAY = "Xayvia sound scene (start_sound_scene), trimmed, spectral-gated, faded and levelled by audio/v2/source/process_xay.py"
SYN = "synthesised in Python, audio/v2/source/synth.py (modal / additive synthesis, D major)"
PROMPTS = {
    "tap": "One single fingertip tap on a solid oak tabletop, close microphone, dry quiet room, short soft wooden knock, then silence. Only one tap. No music, no voices.",
    "box": "Packing up a small office: a cardboard box is set down on a wooden floor, a few books and a ceramic mug are placed inside, the flaps are folded closed. Close microphone, quiet empty room, gentle and unhurried. No music, no voices.",
    "ambience-office": "Quiet small daytime office room tone: soft air, a distant laptop keyboard typing now and then, a chair creak far away, faint muffled street outside a closed window. Very low level, steady, calm, no speech, no music, no phones ringing, nothing sudden.",
    "ambience-daylight": "Calm California afternoon outdoors by a swimming pool: soft warm breeze in cypress trees, very gentle water lapping at a pool edge, a few distant songbirds, faint far traffic hush. Steady and quiet, no speech, no music, no splashes, nothing sudden.",
    "paper": "A single sheet of heavy paper being picked up from a wooden desk and laid down again, close microphone, quiet room, dry and soft, one gesture only, then silence. No music, no voices, no reverb tail.",
    "message": "A small paper envelope sliding across a wooden desk and stopping, close microphone, quiet room, soft and short, one movement only, then silence. No music, no voices.",
}

IDS = {"tap": "1d498949-25f2-8320-904c-1ae06d977656", "box": "8f504449-3a05-8f00-a872-7ba70499f8f2",
       "ambience-office": "0e5c184e-bd31-830c-a809-ce64a2bf1432", "ambience-daylight": "8e92862f-7a6d-8d0e-aced-40cf113faf7b"}

def layered_tap():
    body = rd("proc/tap-xay.wav")[:, 0]
    click = rd("synth/tap.wav")[:, 0]
    n = max(len(body), len(click)); y = np.zeros(n)
    y[:len(body)] += body
    y[:len(click)] += click * 10 ** (-9 / 20)  # synthetic oak modes add presence on phone speakers
    return y[:, None]

# key: (source array fn, target LUFS, kind, origin, description, note)
def plan():
    P = {}
    P["tap"] = (layered_tap, -27, "momentary", XAY + "; layered at -9 dB with the synthesised oak knock (synth.py 'tap') for presence on phone speakers", "Finger on oak. Any button press.", "Xayvia take + synth layer")
    P["place-day"] = (lambda: rd("synth/place-day.wav"), -25, "momentary", SYN, "Wooden token set down with a muted marimba A4. Placing an action on a day.", "")
    P["week-advance"] = (lambda: rd("synth/week-advance.wav"), -22, "momentary", SYN, "Soft marimba D4 F#4 A4 D5 roll. Continue / week advance.", "")
    P["paper"] = (lambda: np.sign(rd(PAPER)) * np.abs(rd(PAPER)) ** 0.7, -25, "momentary", PAPER_ORIGIN, "Sheet of paper lifted and laid down. Opening a report, term sheet, ledger.", "")
    P["message"] = (lambda: rd("synth/message-synth.wav"), -24, "momentary", SYN, "Two soft high marimba notes A5 D6. Someone needs you.", "")
    P["money-in"] = (lambda: rd("synth/money-in.wav"), -21, "momentary", SYN, "Felt piano D5 + A5 with a marimba F#6. Cash or a customer lands.", "")
    P["bad-news"] = (lambda: rd("synth/bad-news.wav"), -22, "momentary", SYN, "Low felt piano B2/F#3 then G3 (vi to IV colour, in key). A loss, a warning.", "")
    P["round-closed"] = (lambda: rd("synth/round-closed.wav"), -19, "momentary", SYN, "Rolled felt piano Dmaj9. A funding round closes.", "")
    P["hire"] = (lambda: rd("synth/hire.wav"), -22, "momentary", SYN, "Chair knock and marimba E5 to A5. Someone joins.", "")
    P["season-turn"] = (lambda: rd("synth/season-turn.wav"), -21, "momentary", SYN, "Felt piano G(add9) to D(add9), IV to I. Season changes, ground colour turns.", "")
    P["bell"] = (lambda: rd("synth/bell.wav"), -17, "momentary", SYN, "Tuned D bell (church partial series, tierce pulled to a major third), second softer strike at 0.62 s. The IPO closing bell.", "")
    P["box"] = (lambda: rd("proc/box-xay.wav"), -23, "momentary", XAY, "Cardboard box set down, things packed, flaps folded. The cardboard-box ending.", "")
    P["ambience-office"] = (lambda: rd("proc/ambience-office.wav"), -42, "integrated", XAY + "; 9.6 s circular loop built from shuffled 1.6 s chunks with 0.4 s equal-power crossfades", "Room tone, distant keys. Home / the model.", "loop")
    P["ambience-daylight"] = (lambda: rd("proc/ambience-daylight.wav"), -42, "integrated", XAY + "; 9.6 s circular loop built from shuffled 1.6 s chunks with 0.4 s equal-power crossfades", "Breeze, pool, far birds. Conversations / the paintings.", "loop")
    return P

PAPER = sys.argv[1] if len(sys.argv) > 1 else "synth/paper-synth.wav"
PAPER_ORIGIN = XAY if "proc/" in PAPER else SYN

def encode(x, path, loop):
    y = resample_poly(x, 147, 160, axis=0)  # 48k -> 44.1k
    tmp = os.path.join(HERE, "_enc.wav"); sf.write(tmp, y.astype(np.float32), OUT_SR, subtype="FLOAT")
    q = ["-q:a", "4"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:a", "libmp3lame"] + q + [path], check=True)
    return len(y)

def main():
    man = {"format": "mp3 (LAME VBR q4), 44.1 kHz; one-shots mono, ambience stereo",
           "key": "D major (D E F# A B, plus G for colour); A4 = 440 Hz",
           "levelling": "one-shots normalised by maximum momentary loudness (ITU-R BS.1770 K-weighting, 400 ms); loops by integrated loudness. Play at the suggested gain with master at 1.0.",
           "listening": "NOT LISTENED TO BY ANY HUMAN. Verified only by measurement (waveform, spectrogram, loudness, edge silence, loop seam).",
           "sounds": []}
    for key, (fn, target, kind, origin, desc, note) in plan().items():
        x = fn()
        mmax, integ = loudness(x, SR)
        cur = mmax if kind == "momentary" else integ
        g = 10 ** ((target - cur) / 20); x = x * g
        pk = np.max(np.abs(x))
        if pk > 0.89: x *= 0.89 / pk  # keep 1 dB headroom
        path = os.path.join(DEST, key + ".mp3")
        n = encode(x, path, note == "loop")
        r = report(path)
        entry = {"key": key, "file": key + ".mp3", "duration_s": r["dur"], "gain": 1.0 if note != "loop" else 0.8,
                 "loudness": {"momentary_max_lufs": r["mom_max_lufs"], "integrated_lufs": r["integ_lufs"], "peak_dbfs": r["peak_dbfs"]},
                 "kb": r["kb"], "what": desc, "origin": origin}
        if key in PROMPTS and ("Xayvia" in origin):
            entry["prompt"] = PROMPTS[key]
            entry["xayvia_id"] = IDS[key]
        if note == "loop":
            entry["loop"] = {"loop": True, "loop_samples_44100": n, "loop_seconds": round(n / OUT_SR, 4),
                             "note": "Loop with Web Audio: AudioBufferSourceNode.loop = true, loopStart = 0, loopEnd = loop_seconds. If a decoder keeps the mp3 encoder delay (buffer longer than loop_samples), skip the extra leading samples: loopStart = (buffer.length - loop_samples) / sampleRate, loopEnd = buffer.duration. Fade in over 1 s on start. Do not use <audio loop>, which gaps."}
        man["sounds"].append(entry)
        print(key, r)
    json.dump(man, open(os.path.join(DEST, "manifest.json"), "w"), indent=2)

if __name__ == "__main__":
    main()
