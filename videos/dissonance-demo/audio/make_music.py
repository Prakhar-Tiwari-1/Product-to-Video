"""Procedural soundtrack for the Dissonance 28 s demo. 120 BPM, A minor.
Dissonant beating intro -> resolves at logo (3.0 s) -> groove -> final resolve at 24 s."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
DUR = 28.0
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def t_arr(d):
    return np.arange(int(d * SR)) / SR


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def env(n, a, d, s_level, r, total):
    t = np.arange(n) / SR
    e = np.ones(n) * s_level
    e[t < a] = t[t < a] / max(a, 1e-4)
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s_level) * (t[m] - a) / d
    rel = t > total - r
    e[rel] *= np.clip((total - t[rel]) / r, 0, 1)
    return e


def hz(note):
    return 440.0 * 2 ** ((note - 69) / 12)


def lp(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), 'low', output='sos')
    return sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), 'high', output='sos')
    return sosfilt(sos, x)


def saw(f, t, detune=0.0):
    out = 0
    for dt in (-detune, 0, detune):
        ph = (t * f * (1 + dt)) % 1.0
        out = out + (2 * ph - 1)
    return out / 3


# ---------------- intro: dissonance (0 - 3.0) ----------------
t = t_arr(3.1)
fade = np.clip(t / 2.6, 0, 1) ** 1.6
cut = np.clip((3.05 - t) / 0.08, 0, 1)
# A3 vs Bb3 + E4 vs F4 : semitone clashes that beat against each other
clash = (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 233.08 * t)
         + 0.6 * np.sin(2 * np.pi * 329.63 * t) + 0.6 * np.sin(2 * np.pi * 349.23 * t * (1 + 0.004 * t)))
add(clash * fade * cut * 0.11, 0.0, -0.2)
s2 = lp(saw(110, t, 0.012) + saw(116.54, t, 0.01), 900) * fade * cut * 0.12
add(s2, 0.0, 0.25)
# reverse noise swell
nz = hp(rng.standard_normal(len(t)), 1500) * (np.clip(t / 3.0, 0, 1) ** 3) * cut * 0.10
add(nz, 0.0, 0.0)
# heartbeat ticks
for k, tt in enumerate([0.5, 1.0, 1.5, 2.0, 2.25, 2.5, 2.75]):
    tk = t_arr(0.12)
    add(np.sin(2 * np.pi * 60 * tk) * np.exp(-tk * 30) * (0.25 + 0.08 * k), tt)


# ---------------- drums ----------------
def kick(g=1.0):
    tk = t_arr(0.45)
    f = 45 + 110 * np.exp(-tk * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-tk * 7) + 0.3 * np.exp(-tk * 200) * rng.standard_normal(len(tk))) * g


def hat(g=1.0, d=0.05):
    tk = t_arr(d * 3)
    return hp(rng.standard_normal(len(tk)), 7000) * np.exp(-tk / d * 3) * g


def clap(g=1.0):
    tk = t_arr(0.3)
    n = hp(lp(rng.standard_normal(len(tk)), 5000), 900)
    e = np.exp(-tk * 22)
    for o in (0.01, 0.02):
        e += 0.6 * np.exp(-np.clip(tk - o, 0, None) * 60) * (tk > o)
    return n * e * g


def impact(g=1.0):
    tk = t_arr(2.5)
    f = 30 + 70 * np.exp(-tk * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    boom = np.sin(ph) * np.exp(-tk * 1.6)
    crash = hp(rng.standard_normal(len(tk)), 2500) * np.exp(-tk * 2.2) * 0.35
    return (boom + crash) * g


def riser(d, g=1.0):
    tk = t_arr(d)
    x = rng.standard_normal(len(tk))
    out = np.zeros_like(x)
    # sweep by blending bands
    for i, fc in enumerate(np.linspace(400, 9000, 8)):
        seg = (tk >= d * i / 8)
        out += hp(x, fc) * seg * 0.25
    return out * (tk / d) ** 2.2 * g


def whoosh(g=1.0):
    tk = t_arr(0.6)
    x = lp(hp(rng.standard_normal(len(tk)), 600), 6000)
    e = np.sin(np.pi * np.clip(tk / 0.6, 0, 1)) ** 2
    return x * e * g


def click(g=1.0):
    tk = t_arr(0.06)
    return (np.sin(2 * np.pi * 2400 * tk) * np.exp(-tk * 120) + 0.4 * hp(rng.standard_normal(len(tk)), 3000) * np.exp(-tk * 200)) * g


def pop(g=1.0, f=880):
    tk = t_arr(0.15)
    return np.sin(2 * np.pi * f * tk * (1 + 0.5 * np.exp(-tk * 40))) * np.exp(-tk * 30) * g


add(impact(0.9), 3.0)
add(riser(1.0, 0.5), 2.0)

# groove 4.0 -> 24.0 ; lighter 4-8
for b in np.arange(4.0, 24.0, BEAT):
    add(kick(0.85 if b >= 8 else 0.6), b)
    add(hat(0.18 if b >= 8 else 0.1), b + BEAT / 2, 0.3)
    if b >= 11:
        add(hat(0.07, 0.02), b + BEAT / 4, -0.3)
        add(hat(0.07, 0.02), b + 3 * BEAT / 4, -0.3)
    beat_idx = int(round((b - 4.0) / BEAT))
    if b >= 8 and beat_idx % 2 == 1:
        add(clap(0.32), b, 0.1)

# transition whooshes + riser into finale
for w in (3.7, 7.7, 10.7, 17.2):
    add(whoosh(0.22), w, 0.0)
add(riser(2.0, 0.55), 22.0)
add(impact(1.0), 24.0)

# UI sfx (cursor clicks / pops) synced to visuals
for c in (13.0, 19.4, 21.0):
    add(click(0.35), c, 0.2)
for p_t, f in ((5.0, 660), (5.6, 880), (9.0, 660), (9.5, 784), (10.0, 988), (15.2, 660), (15.45, 740), (15.7, 830), (15.95, 988), (22.2, 1175)):
    add(pop(0.10, f), p_t, 0.0)

# ---------------- harmony ----------------
# chords per 2 s bar from 4.0 : Am F C G | Am F C E
prog = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62),
        (57, 60, 64), (53, 57, 60), (48, 52, 55), (52, 56, 59),
        (57, 60, 64), (53, 57, 60)]
roots = [45, 41, 36, 43, 45, 41, 36, 40, 45, 41]

# resolution pad at 3.0 (A major add9) – the "consonance" after the clash
t = t_arr(1.6)
pad = sum(np.sin(2 * np.pi * hz(n) * t) + 0.3 * np.sin(2 * np.pi * hz(n) * 2.003 * t) for n in (57, 61, 64, 71))
add(pad * env(len(t), 0.02, 0.4, 0.6, 0.9, 1.6) * 0.07, 3.0)

for i, (ch, rt) in enumerate(zip(prog, roots)):
    st = 4.0 + 2 * i
    if st >= 24:
        break
    # pad
    t = t_arr(2.05)
    pad = sum(lp(saw(hz(n), t, 0.006), 1800) for n in ch)
    gain = 0.05 if st < 8 else 0.07
    add(pad * env(len(t), 0.15, 0.3, 0.8, 0.3, 2.05) * gain, st, -0.3)
    add(pad * env(len(t), 0.15, 0.3, 0.8, 0.3, 2.05) * gain, st, 0.3)
    # bass (8ths, from 8 s)
    if st >= 8:
        for k in range(4):
            tb = t_arr(0.45)
            f = hz(rt - 12 + (12 if k == 3 else 0))
            b = lp(saw(f, tb, 0.003), 500) + 0.6 * np.sin(2 * np.pi * f * tb)
            add(b * env(len(tb), 0.005, 0.1, 0.6, 0.08, 0.45) * 0.20, st + k * 0.5)
    # pluck arpeggio 16ths
    arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
    for k in range(16):
        n = arp[k % 4] + (12 if (k % 8) == 7 else 0)
        tp = t_arr(0.3)
        f = hz(n)
        pl = (np.sin(2 * np.pi * f * tp) + 0.4 * np.sin(2 * np.pi * 2 * f * tp) + 0.15 * np.sin(2 * np.pi * 3 * f * tp)) * np.exp(-tp * 14)
        g = 0.05 if st < 11 else 0.065
        add(pl * g, st + k * 0.125, 0.4 if k % 2 else -0.4)

# lead motif from 11 s (simple hook, quarter/eighth notes)
motif = [(0.0, 76, 0.5), (0.5, 74, 0.25), (0.75, 72, 0.25), (1.0, 69, 0.75), (2.0, 72, 0.5), (2.5, 74, 0.5), (3.0, 76, 0.5), (3.5, 79, 0.5)]
for rep_start in (12.0, 16.0, 20.0):
    for off, n, d in motif:
        tl_ = t_arr(d + 0.25)
        f = hz(n)
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * tl_)
        ld = lp(saw(f * vib, tl_, 0.004), 3200) * 0.7 + 0.3 * np.sin(2 * np.pi * f * tl_)
        add(ld * env(len(tl_), 0.01, 0.1, 0.7, 0.2, d + 0.25) * 0.075, rep_start + off, 0.05)

# finale chord 24 s : A major add9 + octave, long tail
t = t_arr(4.0)
fin = sum(lp(saw(hz(n), t, 0.007), 2600) * 0.6 + np.sin(2 * np.pi * hz(n) * t) for n in (45, 57, 61, 64, 71, 73))
add(fin * env(len(t), 0.01, 0.6, 0.55, 2.6, 4.0) * 0.06, 24.0, -0.15)
add(fin * env(len(t), 0.01, 0.6, 0.55, 2.6, 4.0) * 0.06, 24.0, 0.15)
# sparkle bell arpeggio on outro
for k, n in enumerate((81, 85, 88, 93)):
    tb = t_arr(1.5)
    add(np.sin(2 * np.pi * hz(n) * tb) * np.exp(-tb * 3) * 0.05, 24.3 + k * 0.25, (-1) ** k * 0.4)

# ---------------- reverb + master ----------------
ir_t = t_arr(1.8)
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2)
ir = lp(ir, 5000)
ir /= np.sqrt(np.sum(ir ** 2))
wetL = fftconvolve(L, ir)[:N]
wetR = fftconvolve(R, ir[::-1].copy() * 0 + np.roll(ir, 37))[:N]
mixL = L + 0.22 * wetL
mixR = R + 0.22 * wetR
# end fade
fo = np.clip((DUR - np.arange(N) / SR) / 1.2, 0, 1)
mixL *= fo; mixR *= fo
st = np.stack([mixL, mixR], 1)
st = np.tanh(st * 1.4) / np.tanh(1.4)
st /= np.max(np.abs(st)) * 1.05
wavfile.write('audio/mix.wav', SR, (st * 32767).astype(np.int16))
print('ok', st.shape)
