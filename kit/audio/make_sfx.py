"""Procedural sound effects and a music bed, written from scratch so every sound is licence-clean.

    python kit/audio/make_sfx.py videos/<project>            # sfx/*.mp3 + assets/soundtrack.mp3
    python kit/audio/make_sfx.py videos/<project> --bpm 120 --seconds 25 --seed 7

Needs numpy and FFmpeg on PATH. Output is deterministic for a given seed.
"""
import argparse
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def decay(dur, rate):
    return np.exp(-t_axis(dur) * rate)


def sweep(f0, f1, dur):
    """Sine whose frequency glides exponentially from f0 to f1."""
    f = f0 * (f1 / f0) ** (t_axis(dur) / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def lowpass(x, cutoff):
    """One-pole low-pass; cutoff may be a scalar or a per-sample array (Hz)."""
    a = 1 - np.exp(-2 * np.pi * np.broadcast_to(np.asarray(cutoff, float), x.shape) / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def norm(x, peak=0.8):
    return x * (peak / max(1e-9, np.max(np.abs(x))))


def whoosh(rng, dur=0.6):
    n = rng.standard_normal(int(SR * dur))
    t = t_axis(dur) / dur
    band = lowpass(n, 300 + 5000 * np.sin(np.pi * t) ** 2)
    return norm(band * np.sin(np.pi * t) ** 1.5)


def impact(rng, dur=0.9):
    body = sweep(130, 38, dur) * decay(dur, 5)
    thump = lowpass(rng.standard_normal(len(body)), 900) * decay(dur, 40)
    return norm(np.tanh(1.8 * (body + 0.6 * thump)))


def click(rng, dur=0.08):
    tick = np.sin(2 * np.pi * 2100 * t_axis(dur)) * decay(dur, 120)
    snap = np.diff(rng.standard_normal(len(tick) + 1)) * decay(dur, 400)
    return norm(tick + 0.4 * snap, 0.7)


def pop(rng, dur=0.16):
    return norm(sweep(380, 920, dur) * decay(dur, 32), 0.7)


def glitch(rng, dur=0.45):
    out = np.zeros(int(SR * dur))
    step = len(out) // 9
    for k in range(9):
        seg = slice(k * step, (k + 1) * step)
        if rng.random() < 0.25:
            continue
        f = rng.choice([110, 220, 440, 880, 1760])
        tone = np.sign(np.sin(2 * np.pi * f * t_axis(step / SR)))[:step]
        out[seg] = 0.6 * tone + 0.4 * rng.uniform(-1, 1, step)
    return norm(lowpass(out, 6000), 0.6)


def typing(rng, dur=0.9, cps=22):
    out = np.zeros(int(SR * dur))
    for k in range(int(dur * cps)):
        c = click(rng, 0.03) * rng.uniform(0.5, 1.0)
        i = int(k * SR / cps)
        out[i : i + len(c)] += c[: len(out) - i]
    return norm(out, 0.6)


def riser(rng, dur=1.0):
    t = t_axis(dur) / dur
    n = lowpass(rng.standard_normal(len(t)), 400 + 7000 * t**2)
    return norm((n * 0.7 + 0.3 * sweep(200, 1600, dur)) * t**2)


def music(rng, seconds, bpm):
    """Soft pad + bass + arpeggio + kick. Chords change every bar: Am, F, C, G."""
    beat = 60 / bpm
    total = int(SR * seconds)
    out = np.zeros(total)
    chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (130.81, 164.81, 196.0), (196.0, 246.94, 293.66)]

    def add(sig, at):
        i = int(at * SR)
        if i < total:
            out[i : i + len(sig)] += sig[: total - i]

    bar = 4 * beat
    for b in range(int(seconds / bar) + 1):
        chord = chords[b % 4]
        t = t_axis(bar)
        swell = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6.28)) / h**2 for f in chord for h in (1, 2, 3))
        add(0.10 * pad * swell, b * bar)
        for k in range(4):
            at = b * bar + k * beat
            add(0.30 * np.sin(2 * np.pi * chord[0] / 2 * t_axis(beat * 0.9)) * decay(beat * 0.9, 4), at)
            if at >= 4 * beat * 2:  # kick and arpeggio enter after two bars
                add(0.55 * sweep(115, 44, 0.28) * decay(0.28, 12), at)
                for e in range(2):
                    f = chord[(k * 2 + e) % 3] * 2
                    pluck = np.sin(2 * np.pi * f * t_axis(0.3)) * decay(0.3, 14)
                    add(0.09 * pluck, at + e * beat / 2)
    fade = np.minimum(1, t_axis(seconds)[:total] / 0.5) * np.minimum(1, (seconds - t_axis(seconds)[:total]) / 1.5)
    return norm(np.tanh(1.4 * out) * fade, 0.7)


def write_mp3(samples, path, tmp):
    wav = Path(tmp) / (path.stem + ".wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "2", "-b:a", "192k", str(path)], check=True)
    print(f"{path}  {len(samples) / SR:.2f}s")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("project", type=Path, help="video project folder, e.g. videos/my-video")
    ap.add_argument("--bpm", type=float, default=120)
    ap.add_argument("--seconds", type=float, default=25)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--no-music", action="store_true")
    args = ap.parse_args()

    makers = {"whoosh": whoosh, "impact": impact, "click": click, "pop": pop, "glitch": glitch, "typing": typing, "riser": riser}
    with tempfile.TemporaryDirectory() as tmp:
        for i, (name, fn) in enumerate(makers.items()):
            write_mp3(fn(np.random.default_rng(args.seed + i)), args.project / "sfx" / f"{name}.mp3", tmp)
        if not args.no_music:
            bed = music(np.random.default_rng(args.seed + 100), args.seconds, args.bpm)
            write_mp3(bed, args.project / "assets" / "soundtrack.mp3", tmp)


if __name__ == "__main__":
    main()
