"""Cinematic sound kit for cutscenes: ambiences (seamless loops) and one-shots.

Everything is synthesized from noise, oscillators and simple physical models, so it is ours
(CC0 by construction, see public/audio/LICENSE.txt). Deterministic: each sound has its own seed.

Loops are built on a circular timeline: noise is shaped in the frequency domain over the
whole loop (a circular, zero-phase filter), every envelope is periodic in the loop length,
and events wrap around the seam, so the loop point is sample-continuous.

Each function returns (stereo ndarray shape (2, n), info dict). synth.py registers them in TARGETS.
"""
from __future__ import annotations

import numpy as np

from synth import SR, Track, chord, env_ar, filt, hz, m, pad, piano, soft_kick, t_axis, upright_bass  # noqa: F401


# ---------------------------------------------------------------- helpers

def fshape(x: np.ndarray, lo: float | None = None, hi: float | None = None, order: int = 2,
           tilt: float = 0.0) -> np.ndarray:
    """Circular zero-phase band filter (Butterworth magnitude) with an optional spectral tilt
    (tilt -0.5 = pink, -1 = brown). Periodic over len(x), so loops stay seamless."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = 1e-3
    g = np.ones_like(f)
    if lo:
        g /= np.sqrt(1 + (lo / f) ** (2 * order))
    if hi:
        g /= np.sqrt(1 + (f / hi) ** (2 * order))
    if tilt:
        g *= (f / 1000.0) ** tilt
        g[0] = 0
    return np.fft.irfft(X * g, n)


def per(n: int, cycles: float, phase: float = 0.0) -> np.ndarray:
    """A sine with a whole number of cycles over n samples (periodic envelope building block)."""
    return np.sin(2 * np.pi * cycles * np.arange(n) / n + phase)


def norm(x: np.ndarray) -> np.ndarray:
    p = np.max(np.abs(x))
    return x / p if p > 0 else x


def place(buf: np.ndarray, sig: np.ndarray, start: int, circular: bool = True, gain: float = 1.0):
    idx = start + np.arange(len(sig))
    if circular:
        idx %= buf.shape[-1]
    else:
        keep = idx < buf.shape[-1]
        idx, sig = idx[keep], sig[keep]
    np.add.at(buf, idx, sig * gain)


def stereo(l: np.ndarray, r: np.ndarray) -> np.ndarray:
    return np.stack([l, r])


def pan2(x: np.ndarray, pan: float) -> np.ndarray:
    th = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)])


def fade_out(x: np.ndarray, seconds: float) -> np.ndarray:
    n = min(x.shape[-1], int(seconds * SR))
    if n > 0:
        x = x.copy()
        x[..., -n:] *= np.linspace(1, 0, n) ** 2
    return x


def reverb(x: np.ndarray, rt60: float, wet: float, seed: int, circular: bool = False,
           damp: float = 6000.0, predelay: float = 0.02) -> np.ndarray:
    """Runs a stereo signal through the Track reverb (same algorithm as the music)."""
    tr = Track(x.shape[1] / SR, seed=seed, circular=circular)
    tr.dry[:, :x.shape[1]] = x[:, :tr.n]
    tr.wet[:, :x.shape[1]] = x[:, :tr.n]
    return tr.mix(rt60=rt60, wet_gain=wet, damp=damp, predelay=predelay)


# ------------------------------------------------------------ ambiences (loops)

def rain() -> tuple[np.ndarray, dict]:
    """Steady night rain: broadband hiss, a dense bed of droplets, and gutter/roof patter. 12 s loop."""
    L = 12.0
    n = int(L * SR)
    rng = np.random.default_rng(101)
    out = np.zeros((2, n))
    for c in range(2):
        hiss = fshape(rng.standard_normal(n), 400, 9000, tilt=-0.35)
        swell = 1 + 0.12 * per(n, 3, c) + 0.07 * per(n, 7, 1 + c)
        out[c] += norm(hiss) * 0.55 * swell
        body = fshape(rng.standard_normal(n), 120, 900, tilt=-0.5)
        out[c] += norm(body) * 0.25 * (1 + 0.1 * per(n, 2, 2 * c))
    # droplets: short band-passed ticks, thousands of them, decorrelated per channel
    for c in range(2):
        drops = np.zeros(n)
        times = rng.integers(0, n, int(L * 900))
        amps = rng.lognormal(-1.6, 0.7, len(times))
        np.add.at(drops, times, amps * rng.choice([-1, 1], len(times)))
        out[c] += norm(fshape(drops, 1800, 7500)) * 0.35
    # heavier drops on a ledge close by
    for c in range(2):
        drips = np.zeros(n)
        for t0 in rng.integers(0, n, int(L * 6)):
            k = t_axis(0.05)
            f0 = rng.uniform(900, 1700)
            d = np.sin(2 * np.pi * f0 * k * (1 + 1.5 * k)) * np.exp(-k / 0.009)
            place(drips, d * rng.uniform(0.2, 0.6), int(t0))
        out[c] += drips * 0.25 * (0.6 if c else 1.0)
    out = reverb(out, 0.9, 0.35, seed=102, circular=True)
    return out, {'loop': True, 'what': 'night rain: hiss, droplets, ledge drips'}


def city_night() -> tuple[np.ndarray, dict]:
    """A city at 2 am: traffic hum far off, a car passing on wet tarmac, a distant horn. 16 s loop."""
    L = 16.0
    n = int(L * SR)
    rng = np.random.default_rng(111)
    out = np.zeros((2, n))
    for c in range(2):
        hum = fshape(rng.standard_normal(n), 35, 320, tilt=-0.6)
        out[c] += norm(hum) * 0.6 * (1 + 0.18 * per(n, 1, c) + 0.1 * per(n, 3, 2))
        air = fshape(rng.standard_normal(n), 800, 4000, tilt=-0.4)
        out[c] += norm(air) * 0.08
    # a car passing on wet tarmac: hiss swell that pans across, wraps around the seam
    t = np.arange(n) / SR
    for center, direction in ((5.0, 1), (12.5, -1)):
        d = (((t - center + L / 2) % L) - L / 2)  # circular distance in seconds
        env = np.exp(-(d / 1.3) ** 2)
        tires = norm(fshape(rng.standard_normal(n), 500, 5000, tilt=-0.3)) * env
        engine = norm(fshape(rng.standard_normal(n), 50, 220)) * env
        pan = np.clip(d / 2.0, -1, 1) * direction
        th = (pan + 1) * np.pi / 4
        for c, g in enumerate((np.cos(th), np.sin(th))):
            out[c] += (tires * 0.35 + engine * 0.25) * g
    # distant two-tone horn, heavily filtered
    hk = t_axis(0.9)
    horn = sum(np.sign(np.sin(2 * np.pi * f * hk)) for f in (349, 440)) * env_ar(len(hk), 0.04, 0.3)
    horn = filt(horn, 'low', 900) * 0.05
    for c in range(2):
        place(out[c], horn * (0.8 if c else 1.0), int(8.7 * SR))
    out = reverb(out, 2.4, 0.6, seed=112, circular=True, damp=3000)
    return out, {'loop': True, 'what': 'distant traffic, a car on wet tarmac, far horn'}


def wind() -> tuple[np.ndarray, dict]:
    """Gusting night wind: resonant bands that swell and whistle. 16 s loop."""
    L = 16.0
    n = int(L * SR)
    rng = np.random.default_rng(121)
    out = np.zeros((2, n))
    bands = [(90, 260, 1, 0.0), (220, 520, 2, 1.0), (450, 900, 3, 2.1), (850, 1500, 5, 0.7), (1400, 2600, 7, 2.9)]
    for c in range(2):
        for lo, hi, cyc, ph in bands:
            b = norm(fshape(rng.standard_normal(n), lo, hi, order=3))
            gust = np.clip(0.35 + 0.65 * (0.5 + 0.5 * per(n, cyc, ph + c * 0.6)) * (0.7 + 0.3 * per(n, cyc * 2 + 1, ph)), 0, 1) ** 2
            out[c] += b * gust * (0.5 if lo < 300 else 0.3)
    # a thin whistle that comes and goes
    wh_env = np.clip(per(n, 2, 0.4), 0, 1) ** 3
    # mean frequency with whole cycles over the loop, modulation integrates to zero: periodic phase
    f = round(1180 * L) / L + 90 * per(n, 3, 0.2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    whistle = np.sin(ph) * wh_env * 0.03
    out += np.stack([whistle, whistle * 0.7])
    out = reverb(out, 1.8, 0.4, seed=122, circular=True, damp=4000)
    return out, {'loop': True, 'what': 'gusting wind with a thin whistle'}


def drone() -> tuple[np.ndarray, dict]:
    """Low cinematic drone in D: detuned saws under a slowly breathing filter, sub and air. 20 s loop."""
    L = 20.0
    n = int(L * SR)
    rng = np.random.default_rng(131)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    # frequencies chosen so each partial completes whole cycles over the loop
    def loop_f(f):
        return round(f * L) / L
    for c in range(2):
        x = np.zeros(n)
        for base, amp in ((36.71, 1.0), (73.42, 0.6), (110.0, 0.25), (146.83, 0.18)):
            for det in (-0.12, 0.0, 0.11):
                f = loop_f(base + det * (1 + c))
                for k in range(1, 10):
                    x += amp * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) / k ** 1.2
        # breathing low-pass: crossfade between a dark and a brighter version (periodic)
        dark = fshape(x, 25, 180)
        bright = fshape(x, 25, 900)
        w = 0.5 + 0.5 * per(n, 1, -np.pi / 2 + c * 0.4)
        out[c] = dark * (1 - w) + bright * w * 0.8
        out[c] += fshape(rng.standard_normal(n), 2000, 7000) * 0.004 * (1 + per(n, 2, c))
    out = reverb(norm(out) * 0.6, 3.5, 0.5, seed=132, circular=True, damp=2500)
    return out, {'loop': True, 'key': 'D', 'what': 'low detuned drone with a breathing filter'}


def heartbeat() -> tuple[np.ndarray, dict]:
    """A tense heartbeat, 72 bpm (lub-dub), as a 2-beat loop."""
    beat = 60 / 72
    L = 2 * beat
    n = int(round(L * SR))
    rng = np.random.default_rng(141)
    buf = np.zeros(n)
    def thump(f0, vel):
        k = t_axis(0.35)
        f = f0 * (1 + 0.6 * np.exp(-k / 0.02))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / 0.07) * env_ar(len(k), 0.006, 0.05)
        x += filt(rng.standard_normal(len(k)), 'low', 140) * np.exp(-k / 0.03) * 0.4
        return x * vel
    for b in range(2):
        t0 = b * beat
        place(buf, thump(52, 1.0), int(t0 * SR))
        place(buf, thump(46, 0.7), int((t0 + 0.17) * SR))
    out = np.stack([buf, buf])
    out = reverb(out, 0.4, 0.2, seed=142, circular=True, damp=800)
    return out, {'loop': True, 'bpm': 72, 'what': 'lub-dub heartbeat'}


def clock_tick() -> tuple[np.ndarray, dict]:
    """A mantel clock: tick and tock one second apart, in a small room. 2 s loop."""
    L = 2.0
    n = int(L * SR)
    rng = np.random.default_rng(151)
    out = np.zeros((2, n))
    for i, (pitch, vel) in enumerate(((2600, 1.0), (2000, 0.8))):
        k = t_axis(0.09)
        x = filt(rng.standard_normal(len(k)), 'band', [pitch * 0.6, pitch * 1.6]) * np.exp(-k / 0.004)
        x += np.sin(2 * np.pi * pitch * k) * np.exp(-k / 0.01) * 0.4
        x += np.sin(2 * np.pi * pitch * 2.7 * k) * np.exp(-k / 0.006) * 0.2
        x += np.sin(2 * np.pi * 420 * k) * np.exp(-k / 0.015) * 0.25  # wooden case
        for c in range(2):
            place(out[c], x * vel * (1.0 if c == i else 0.8), int((i + 0.05) * SR))
    out = reverb(out, 0.6, 0.35, seed=152, circular=True, damp=5000)
    return out, {'loop': True, 'what': 'tick-tock, 1 per second'}


def neon_buzz() -> tuple[np.ndarray, dict]:
    """A neon sign's mains hum and crackle (50 Hz with harmonics). 4 s loop."""
    L = 4.0
    n = int(L * SR)
    rng = np.random.default_rng(161)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * 50 * k * t + rng.uniform(0, 6)) / k ** 0.8 for k in (2, 4, 6, 8, 12))
    x = fshape(x, 80, 2000)
    crack = np.zeros(n)
    for t0 in rng.integers(0, n, 40):
        k = t_axis(0.01)
        place(crack, rng.standard_normal(len(k)) * np.exp(-k / 0.002), int(t0))
    x = norm(x) * 0.6 * (1 + 0.15 * per(n, 3)) + fshape(crack, 2000, 9000) * 0.3
    return np.stack([x, x * 0.9]), {'loop': True, 'what': 'neon sign hum and crackle'}


# ------------------------------------------------------------ one-shots

def thunder() -> tuple[np.ndarray, dict]:
    """A near thunderclap: sharp crack, then a long rolling rumble across the stereo field. 8 s."""
    L = 8.0
    n = int(L * SR)
    rng = np.random.default_rng(171)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    crack_env = np.exp(-t / 0.08) * (t < 0.6)
    for c in range(2):
        cr = filt(rng.standard_normal(n), 'band', [300, 6000]) * crack_env * (1 + 0.5 * (rng.random(n) < 0.02))
        out[c] += cr * 0.9
        rumble = filt(filt(rng.standard_normal(n), 'low', 160, 4), 'high', 25)
        env = np.zeros(n)
        for t0, a, d in ((0.05, 1.0, 1.2), (0.6, 0.7, 1.5), (1.4, 0.55, 1.8), (2.6, 0.35, 2.2), (3.8, 0.2, 2.5)):
            t0 += rng.normal(0, 0.08)
            env += a * np.clip((t - t0) / 0.15, 0, 1) * np.exp(-np.clip(t - t0, 0, None) / d)
        out[c] += norm(rumble) * env * 0.9
        mid = filt(rng.standard_normal(n), 'band', [150, 800]) * env * 0.25
        out[c] += mid
    out[0] *= 1 + 0.2 * np.sin(2 * np.pi * 0.3 * t)
    out[1] *= 1 - 0.2 * np.sin(2 * np.pi * 0.3 * t)
    out = reverb(out, 3.0, 0.5, seed=172, damp=2500)
    return fade_out(out, 1.5), {'what': 'thunderclap and rolling rumble'}


def footsteps() -> tuple[np.ndarray, dict]:
    """Six leather-soled steps on a wet pavement, walking towards the camera. 3.8 s."""
    L = 3.8
    n = int(L * SR)
    rng = np.random.default_rng(181)
    out = np.zeros((2, n))
    for i in range(6):
        t0 = 0.12 + i * 0.56 + rng.normal(0, 0.015)
        vel = 0.55 + 0.09 * i  # coming closer
        k = t_axis(0.3)
        heel = np.sin(2 * np.pi * (95 + 30 * np.exp(-k / 0.01)) * k) * np.exp(-k / 0.025) * 0.8
        click = filt(rng.standard_normal(len(k)), 'band', [1500, 5000]) * np.exp(-k / 0.006) * 0.6
        splash = filt(rng.standard_normal(len(k)), 'high', 2500) * np.exp(-((k - 0.035) / 0.03) ** 2) * 0.35
        scuff = filt(rng.standard_normal(len(k)), 'band', [600, 2500]) * np.exp(-((k - 0.09) / 0.04) ** 2) * 0.15
        step = (heel + click + splash + scuff) * vel
        pan = (-0.25 if i % 2 else 0.25) * (1 - i / 8)
        st = pan2(step, pan)
        for c in range(2):
            place(out[c], st[c], int(t0 * SR), circular=False)
    out = reverb(out, 1.2, 0.5, seed=182, damp=5000)
    return fade_out(out, 0.3), {'what': 'six steps on wet pavement, approaching'}


def door_creak() -> tuple[np.ndarray, dict]:
    """An old wooden door swinging open: stick-slip creak through wooden resonances. 2.6 s."""
    L = 2.6
    n = int(L * SR)
    rng = np.random.default_rng(191)
    t = np.arange(n) / SR
    rate = 38 + 90 * np.sin(np.pi * np.clip(t / 2.0, 0, 1)) ** 1.5 + 12 * np.sin(2 * np.pi * 3.1 * t)
    phase = np.cumsum(rate / SR)
    pulses = np.zeros(n)
    idx = np.nonzero(np.diff(np.floor(phase)) > 0)[0]
    pulses[idx] = rng.uniform(0.6, 1.0, len(idx)) * np.sin(np.pi * np.clip(t[idx] / 2.1, 0, 1))
    body = sum(filt(pulses, 'band', [f * 0.85, f * 1.15]) * g for f, g in ((420, 1.0), (880, 0.8), (1650, 0.6), (2900, 0.3)))
    body += filt(rng.standard_normal(n), 'band', [700, 3000]) * 0.02 * (t < 2.1)
    x = norm(body)
    out = reverb(pan2(x, -0.2), 1.0, 0.45, seed=192, damp=5000)
    return fade_out(out, 0.3), {'what': 'slow wooden door creak'}


def door_slam() -> tuple[np.ndarray, dict]:
    """A heavy door slamming shut: low thud, latch, rattle in a stairwell. 2.4 s."""
    L = 2.4
    n = int(L * SR)
    rng = np.random.default_rng(201)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (58 + 50 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.12)
    thud += filt(rng.standard_normal(n), 'low', 400) * np.exp(-t / 0.05) * 0.9
    latch = filt(rng.standard_normal(n), 'band', [2500, 7000]) * np.exp(-np.clip(t - 0.03, 0, None) / 0.008) * (t > 0.03) * 0.5
    rattle = filt(rng.standard_normal(n), 'band', [900, 2500]) * np.exp(-t / 0.25) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * t))) * 0.12
    x = thud + latch + rattle
    out = reverb(pan2(x, 0.1), 1.8, 0.7, seed=202, damp=3500)
    return fade_out(out, 0.4), {'what': 'heavy door slam with latch, stairwell reverb'}


def riser() -> tuple[np.ndarray, dict]:
    """A tension riser: noise swept upward with a rising tone cluster, cut at the top. 6 s."""
    L = 6.0
    n = int(L * SR)
    rng = np.random.default_rng(211)
    t = np.arange(n) / SR
    p = t / L
    env = p ** 2.2
    out = np.zeros((2, n))
    for c in range(2):
        nz = rng.standard_normal(n)
        # time-varying band: crossfade through fixed bands as the sweep climbs
        centers = [300, 600, 1200, 2400, 4800, 8000]
        sw = np.zeros(n)
        for j, fc in enumerate(centers):
            w = np.exp(-((p * (len(centers) - 1) - j) / 0.7) ** 2)
            sw += filt(nz, 'band', [fc * 0.7, fc * 1.4]) * w
        out[c] += sw * env * 0.8
        for k, f0 in enumerate((110, 164.8, 220, 329.6)):
            f = f0 * 2 ** (2 * p ** 1.5)
            out[c] += np.sin(2 * np.pi * np.cumsum(f * (1 + 0.003 * c)) / SR) * env * 0.12 / (k + 1) ** 0.4
    out = reverb(out, 1.5, 0.35, seed=212, damp=7000)
    end = int((L - 0.03) * SR)
    out[:, end:] *= np.linspace(1, 0, n - end)
    return out, {'what': 'rising tension sweep, ends on the cut'}


def whoosh() -> tuple[np.ndarray, dict]:
    """A fast transition whoosh that sweeps left to right. 1.4 s."""
    L = 1.4
    n = int(L * SR)
    rng = np.random.default_rng(221)
    t = np.arange(n) / SR
    peak = 0.55
    env = np.exp(-((t - peak) / 0.18) ** 2) * (1 + 0.3 * (t < peak))
    nz = rng.standard_normal(n)
    lo = filt(nz, 'band', [250, 1200])
    hi = filt(nz, 'band', [1200, 6000])
    bright = np.exp(-((t - peak) / 0.12) ** 2)
    x = (lo * (1 - bright) + hi * bright) * env
    pan = np.clip((t - peak) / 0.35, -1, 1)
    th = (pan + 1) * np.pi / 4
    out = np.stack([x * np.cos(th), x * np.sin(th)])
    out = reverb(out, 0.8, 0.3, seed=222)
    return fade_out(out, 0.2), {'what': 'transition whoosh, left to right'}


def impact() -> tuple[np.ndarray, dict]:
    """A cinematic hit: sub drop, a body boom, a metallic clang, and a long dark tail. 5 s."""
    L = 5.0
    n = int(L * SR)
    rng = np.random.default_rng(231)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(32 + 40 * np.exp(-t / 0.12)) / SR) * np.exp(-t / 0.9)
    boom = filt(rng.standard_normal(n), 'low', 220) * np.exp(-t / 0.18) * 0.8
    clang = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / d) * a
                for f, a, d in ((196, 0.5, 1.4), (523, 0.25, 0.9), (1187, 0.12, 0.5), (2213, 0.06, 0.3)))
    crack = filt(rng.standard_normal(n), 'band', [1500, 8000]) * np.exp(-t / 0.02) * 0.6
    x = sub * 1.0 + boom + clang * 0.5 + crack
    out = reverb(np.stack([x, x]), 3.5, 0.55, seed=232, damp=2200)
    return fade_out(out, 1.0), {'what': 'cinematic hit with sub drop and long tail'}


def phone_buzz() -> tuple[np.ndarray, dict]:
    """A phone vibrating on a wooden desk: two buzzes with a rattle. 1.7 s."""
    L = 1.7
    n = int(L * SR)
    rng = np.random.default_rng(241)
    t = np.arange(n) / SR
    gate = ((t > 0.02) & (t < 0.52)) | ((t > 0.82) & (t < 1.32))
    g = filt(gate.astype(float), 'low', 60)
    motor = np.sign(np.sin(2 * np.pi * 168 * t)) * 0.5 + np.sin(2 * np.pi * 336 * t) * 0.3
    motor = filt(motor, 'band', [120, 2400])
    rattle = filt(rng.standard_normal(n), 'band', [1800, 6000]) * (0.5 + 0.5 * np.sin(2 * np.pi * 168 * t)) ** 4
    desk = filt(motor, 'band', [140, 420]) * 1.2  # the desk resonates
    x = (motor * 0.5 + rattle * 0.25 + desk) * g
    out = reverb(pan2(x, 0.0), 0.5, 0.25, seed=242, damp=6000)
    return fade_out(out, 0.2), {'what': 'phone vibrating on a wooden desk, two buzzes'}


def glass() -> tuple[np.ndarray, dict]:
    """A tumbler set down on a bar, ice settling. 1.6 s."""
    L = 1.6
    n = int(L * SR)
    rng = np.random.default_rng(251)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    def ping(scale, at, vel):
        k = t_axis(1.2)
        x = sum(np.sin(2 * np.pi * f * scale * k + rng.uniform(0, 6)) * np.exp(-k / d) * a
                for f, a, d in ((2380, 1.0, 0.35), (5820, 0.5, 0.18), (8900, 0.25, 0.08), (3710, 0.3, 0.25)))
        x += filt(rng.standard_normal(len(k)), 'high', 3000) * np.exp(-k / 0.003) * 0.5
        return x * vel, int(at * SR)
    knock_k = t_axis(0.2)
    knock = np.sin(2 * np.pi * 180 * knock_k) * np.exp(-knock_k / 0.03) * 0.6
    place(out[0], knock, 0, circular=False)
    place(out[1], knock, 0, circular=False)
    for i, (sc, at, v) in enumerate(((1.0, 0.0, 0.5), (1.31, 0.18, 0.18), (1.18, 0.29, 0.12), (1.42, 0.37, 0.08))):
        x, s = ping(sc, at, v)
        place(out[i % 2], x, s, circular=False)
        place(out[(i + 1) % 2], x * 0.6, s, circular=False)
    out = reverb(out, 1.1, 0.4, seed=252, damp=8000)
    return fade_out(out, 0.3), {'what': 'glass set down on a bar, ice'}


def glass_break() -> tuple[np.ndarray, dict]:
    """Glass shattering on a floor: a crack, a burst of shards, tinkles settling. 2.5 s."""
    L = 2.5
    n = int(L * SR)
    rng = np.random.default_rng(261)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    burst = filt(rng.standard_normal(n), 'high', 2000) * np.exp(-t / 0.06) * 0.8
    out += np.stack([burst, burst * 0.9])
    for _ in range(140):
        at = abs(rng.normal(0.02, 0.35)) ** 1.3
        if at > L - 0.5:
            continue
        k = t_axis(0.4)
        f = rng.uniform(2500, 11000)
        x = np.sin(2 * np.pi * f * k) * np.exp(-k / rng.uniform(0.01, 0.08)) * rng.uniform(0.05, 0.3) * np.exp(-at / 0.7)
        place(out[rng.integers(0, 2)], x, int(at * SR), circular=False)
    out = reverb(out, 1.2, 0.4, seed=262, damp=9000)
    return fade_out(out, 0.4), {'what': 'glass shatter with settling shards'}


def key_click() -> tuple[np.ndarray, dict]:
    """One typewriter key strike (for on-screen typing). 0.3 s."""
    L = 0.3
    n = int(L * SR)
    rng = np.random.default_rng(271)
    t = np.arange(n) / SR
    strike = filt(rng.standard_normal(n), 'band', [1200, 5000]) * np.exp(-t / 0.006)
    thock = np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.02) * 0.5
    slap = filt(rng.standard_normal(n), 'band', [400, 1500]) * np.exp(-np.clip(t - 0.012, 0, None) / 0.01) * (t > 0.012) * 0.5
    x = strike + thock + slap
    out = reverb(pan2(x, 0.05), 0.35, 0.25, seed=272)
    return fade_out(out, 0.05), {'what': 'typewriter key strike'}


def lighter() -> tuple[np.ndarray, dict]:
    """A lighter's flint strike and flame catch. 1.4 s."""
    L = 1.4
    n = int(L * SR)
    rng = np.random.default_rng(281)
    t = np.arange(n) / SR
    flint = filt(rng.standard_normal(n), 'band', [3000, 9000]) * np.exp(-((t - 0.05) / 0.025) ** 2) * 0.9
    spark = filt(rng.standard_normal(n), 'high', 5000) * (rng.random(n) < 0.03) * np.exp(-t / 0.1) * 2
    flame = filt(rng.standard_normal(n), 'band', [200, 1500]) * np.clip((t - 0.08) / 0.05, 0, 1) * np.exp(-np.clip(t - 0.1, 0, None) / 0.5) * 0.4
    x = flint + spark + flame
    out = reverb(pan2(x, 0.0), 0.4, 0.2, seed=282)
    return fade_out(out, 0.3), {'what': 'lighter flint and flame'}


# ------------------------------------------------------------- score

def noir_theme() -> tuple[np.ndarray, dict]:
    """Cinematic underscore for cutscenes, D minor, 56 bpm, 16 bars: a sub drone, dark strings,
    a lonely piano motif, low piano octaves on the downbeats, cymbal swells into each phrase,
    and a soft pulse that enters halfway (so a long cutscene keeps building)."""
    bpm, bars = 56, 16
    beat = 60 / bpm
    bar = 4 * beat
    tr = Track(bars * bar, seed=301)
    rng = tr.rng
    n = tr.n
    prog = [(['D2', 'A2', 'F3', 'A3'], 'D1'), (['Bb1', 'F2', 'D3', 'A3'], 'Bb0'),
            (['G1', 'D2', 'Bb2', 'F3'], 'G0'), (['A1', 'E2', 'C#3', 'G3'], 'A0')]
    for i in range(bars):
        voicing, low = prog[(i // 2) % 4]
        t0 = i * bar
        if i % 2 == 0:
            tr.add(pad(chord(voicing), 2 * bar + 0.5, attack=2.2, release=2.5, bright=700 + 250 * (i >= 8),
                       vel=0.75, rng=rng), t0 - 0.25, pan=0.0, send=0.55)
            tr.add(piano(hz(m(low) + 12), 4.5, 0.42, rng), t0 + 0.02, pan=-0.15, send=0.5)
            tr.add(piano(hz(m(low) + 24), 4.0, 0.3, rng), t0 + 0.03, pan=-0.1, send=0.5)
            tr.add(upright_bass(hz(m(low) + 12), bar * 1.6, 0.5, rng), t0, send=0.2)
        if i >= 8:
            for b in (0, 2):
                tr.add(soft_kick(rng, 0.42 if b == 0 else 0.3), t0 + b * beat, send=0.1)
        if i % 4 == 3:
            # reversed-cymbal swell into the next phrase
            k = t_axis(bar)
            sw = filt(rng.standard_normal(len(k)), 'high', 3500) * (k / bar) ** 3 * 0.05
            tr.add(sw, t0, pan=0.0, send=0.4)
    # the motif: a falling minor sixth that answers itself, with long silences
    motif = {
        1: [('A4', 0, 1.5), ('F5', 1.5, 0.5), ('E5', 2, 2)],
        3: [('D5', 1, 1), ('A4', 2, 2)],
        5: [('A4', 0, 1.5), ('F5', 1.5, 0.5), ('G5', 2, 1), ('E5', 3, 1)],
        7: [('C#5', 0, 2), ('E5', 2, 2)],
        9: [('A5', 0, 1.5), ('F5', 1.5, 0.5), ('E5', 2, 2)],
        11: [('D5', 0, 1), ('F5', 1, 1), ('A4', 2, 2)],
        13: [('Bb4', 0, 1.5), ('A4', 1.5, 0.5), ('G4', 2, 2)],
        15: [('E4', 0, 1), ('C#5', 1, 1), ('D5', 2, 2)],
    }
    for b0, notes in motif.items():
        for name, off, length in notes:
            tr.add(piano(hz(m(name)), length * beat * 1.4, 0.34 + 0.04 * rng.random(), rng),
                   b0 * bar + off * beat + rng.normal(0, 0.01), pan=0.25, send=0.6)
    # sub drone under everything, whole cycles over the loop
    t = np.arange(n) / tr.n * (bars * bar)
    f = round(36.71 * bars * bar) / (bars * bar)
    sub = np.sin(2 * np.pi * f * t) * 0.05 * (0.8 + 0.2 * np.sin(2 * np.pi * t / (bars * bar)))
    tr.dry += np.stack([sub, sub])
    out = tr.mix(rt60=3.4, wet_gain=1.0, damp=3500)
    return out, {'bpm': bpm, 'bars': bars, 'key': 'D minor'}



# ------------------------------------------------------------ film kit v2 (Dec 28, 2026)
# Sounds for a prestige-thriller sound design: interior room tone, a gutter, far thunder, wood that
# sings, a door chain, sub hits and swells that land on cuts, and score stems (drone bed, a four-note
# piano figure, a string rise, a stinger, a shimmer) to cue per shot. All synthesized, CC0.

def gutter() -> tuple[np.ndarray, dict]:
    """Rain water running down a downpipe into a drain, with heavy drips. 10 s loop."""
    L = 10.0
    n = int(L * SR)
    rng = np.random.default_rng(401)
    out = np.zeros((2, n))
    for c in range(2):
        flow = norm(fshape(rng.standard_normal(n), 250, 2600, tilt=-0.3))
        # bubbling: the stream's level wobbles quickly and irregularly (periodic noise envelope)
        bub = fshape(rng.standard_normal(n), None, 9, order=2)
        bub = 0.6 + 0.4 * np.tanh(norm(bub) * 2.5)
        out[c] += flow * bub * 0.45
        gurgle = norm(fshape(rng.standard_normal(n), 120, 500, order=3)) * (0.5 + 0.5 * np.clip(per(n, 3, c), 0, 1))
        out[c] += gurgle * 0.3
    for t0 in rng.integers(0, n, 34):
        k = t_axis(0.09)
        f0 = rng.uniform(500, 1100)
        d = np.sin(2 * np.pi * f0 * k * (1 + 2.5 * k)) * np.exp(-k / 0.016)
        place(out[int(rng.integers(0, 2))], d * rng.uniform(0.15, 0.45), int(t0))
    out = reverb(out, 0.7, 0.4, seed=402, circular=True, damp=5000)
    return out, {'loop': True, 'what': 'downpipe and drain: running water, drips'}


def room_tone() -> tuple[np.ndarray, dict]:
    """A quiet house at night: low air, a faint mains hum, the building settling. 12 s loop."""
    L = 12.0
    n = int(L * SR)
    rng = np.random.default_rng(411)
    out = np.zeros((2, n))
    t = np.arange(n) / SR
    for c in range(2):
        air = norm(fshape(rng.standard_normal(n), 30, 380, tilt=-0.8))
        out[c] += air * 0.5 * (1 + 0.08 * per(n, 1, c))
        hiss = norm(fshape(rng.standard_normal(n), 2000, 7000, tilt=-0.4))
        out[c] += hiss * 0.025
    hum = (np.sin(2 * np.pi * 50 * t) * 0.5 + np.sin(2 * np.pi * 100 * t) * 0.3 + np.sin(2 * np.pi * 150 * t) * 0.12) * 0.03
    out += np.stack([hum, hum * 0.9])
    # two small ticks of the house settling (timber cooling)
    for at, pan_ in ((3.1, -0.6), (8.4, 0.5)):
        k = t_axis(0.12)
        x = filt(rng.standard_normal(len(k)), 'band', [700, 2600]) * np.exp(-k / 0.012) * 0.25
        place(out[0], x * np.cos((pan_ + 1) * np.pi / 4), int(at * SR))
        place(out[1], x * np.sin((pan_ + 1) * np.pi / 4), int(at * SR))
    out = reverb(out, 0.9, 0.3, seed=412, circular=True, damp=3000)
    return out, {'loop': True, 'what': 'quiet house at night: air, faint hum, timber settling'}


def thunder_far() -> tuple[np.ndarray, dict]:
    """Distant thunder: no crack, a long low roll that rises and dies away across the sky. 7 s."""
    L = 7.0
    n = int(L * SR)
    rng = np.random.default_rng(421)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for c in range(2):
        roll = filt(rng.standard_normal(n), 'low', 170)
        env = np.zeros(n)
        for at, a, w in ((0.4, 0.7, 0.9), (1.5, 1.0, 1.3), (2.8, 0.6, 1.1), (4.0, 0.35, 1.5)):
            env += a * np.exp(-((t - at - 0.1 * c) / w) ** 2)
        grit = filt(rng.standard_normal(n), 'band', [200, 700]) * 0.12
        out[c] = (roll + grit) * env
    out = reverb(out, 3.0, 0.5, seed=422, damp=1500)
    return fade_out(out, 1.5), {'what': 'distant thunder roll, no crack'}


def _creak(L: float, f0: float, f1: float, seed: int, formants, rate_jit: float = 0.25,
           sing: float = 0.0) -> np.ndarray:
    """Stick-slip wood: an impulse train whose rate glides f0 -> f1, through wood resonances.
    `sing` adds the tonal partial a loaded tread makes when it sings."""
    rng = np.random.default_rng(seed)
    n = int(L * SR)
    t = np.arange(n) / SR
    p = t / L
    rate = f0 + (f1 - f0) * np.sin(np.pi * 0.5 * p) + rate_jit * f0 * filt(rng.standard_normal(n), 'low', 6) * 8
    ph = np.cumsum(np.clip(rate, 10, None)) / SR
    pulses = np.diff(np.floor(ph), prepend=0) > 0
    x = pulses.astype(float) * rng.uniform(0.5, 1.0, n)
    body = sum(filt(x, 'band', [fc * 0.8, fc * 1.25]) * g for fc, g in formants)
    if sing:
        body += np.sin(2 * np.pi * np.cumsum(rate * 3) / SR) * sing * 0.15
    env = np.sin(np.pi * np.clip(p * 1.05, 0, 1)) ** 0.7
    return body * env


def stair_creak() -> tuple[np.ndarray, dict]:
    """A stair tread taking weight and singing: a slow, pitched groan of old wood. 1.9 s."""
    x = _creak(1.9, 70, 125, 431, ((280, 1.0), (640, 0.8), (1350, 0.4)), sing=0.6)
    out = reverb(pan2(x, 0.15), 1.4, 0.45, seed=432, damp=3500)
    return fade_out(out, 0.4), {'what': 'stair tread taking weight, a pitched singing creak'}


def floor_creak() -> tuple[np.ndarray, dict]:
    """A floorboard behind a door: short, low, someone shifting their weight. 1.1 s."""
    x = _creak(1.0, 45, 75, 441, ((190, 1.0), (430, 0.7), (900, 0.3)))
    out = reverb(pan2(x, 0.0), 0.8, 0.35, seed=442, damp=2500)
    return fade_out(out, 0.25), {'what': 'floorboard creak, low and short'}


def chain_rattle() -> tuple[np.ndarray, dict]:
    """A door chain swinging against its keeper: a few small metal clinks. 1.0 s."""
    L = 1.0
    n = int(L * SR)
    rng = np.random.default_rng(451)
    out = np.zeros((2, n))
    for i, at in enumerate((0.0, 0.07, 0.16, 0.24, 0.37, 0.52)):
        k = t_axis(0.35)
        x = sum(np.sin(2 * np.pi * f * k + rng.uniform(0, 6)) * np.exp(-k / d) * a
                for f, a, d in ((rng.uniform(2600, 3400), 1.0, 0.05), (rng.uniform(5200, 6800), 0.5, 0.03), (rng.uniform(8000, 9800), 0.3, 0.015)))
        x += filt(rng.standard_normal(len(k)), 'high', 3000) * np.exp(-k / 0.002) * 0.6
        place(out[i % 2], x * (0.9 ** i) * 0.5, int(at * SR), circular=False)
        place(out[(i + 1) % 2], x * (0.9 ** i) * 0.3, int(at * SR), circular=False)
    out = reverb(out, 0.7, 0.35, seed=452, damp=8000)
    return fade_out(out, 0.2), {'what': 'door chain clinking against its keeper'}


def drip() -> tuple[np.ndarray, dict]:
    """One fat drop falling into a puddle, close. 0.7 s."""
    L = 0.7
    n = int(L * SR)
    rng = np.random.default_rng(461)
    t = np.arange(n) / SR
    f = 700 * (1 + 2.2 * t / 0.06)
    plink = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
    splat = filt(rng.standard_normal(n), 'band', [1500, 6000]) * np.exp(-t / 0.006) * 0.4
    out = reverb(pan2(plink * 0.7 + splat, -0.1), 0.9, 0.35, seed=462)
    return fade_out(out, 0.2), {'what': 'a single drop into a puddle'}


def whip() -> tuple[np.ndarray, dict]:
    """A whip-pan swish: very fast air past the lens, left to right. 0.6 s."""
    L = 0.6
    n = int(L * SR)
    rng = np.random.default_rng(471)
    t = np.arange(n) / SR
    env = np.exp(-((t - 0.22) / 0.07) ** 2)
    x = filt(rng.standard_normal(n), 'band', [600, 7000]) * env
    pan = np.clip((t - 0.22) / 0.12, -1, 1)
    th = (pan + 1) * np.pi / 4
    out = reverb(np.stack([x * np.cos(th), x * np.sin(th)]), 0.4, 0.2, seed=472)
    return fade_out(out, 0.15), {'what': 'whip-pan swish, left to right'}


def sub_hit() -> tuple[np.ndarray, dict]:
    """A felt-more-than-heard hit for a hard cut: sub thump with a pitch drop and a dark tail. 3.5 s."""
    L = 3.5
    n = int(L * SR)
    rng = np.random.default_rng(481)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(30 + 55 * np.exp(-t / 0.07)) / SR) * np.exp(-t / 0.7)
    thump = filt(rng.standard_normal(n), 'low', 150) * np.exp(-t / 0.06) * 0.7
    air = filt(rng.standard_normal(n), 'band', [300, 1200]) * np.exp(-t / 0.4) * 0.05
    x = sub + thump + air
    out = reverb(np.stack([x, x]), 2.8, 0.35, seed=482, damp=1200)
    return fade_out(out, 0.8), {'what': 'sub thump for a hard cut'}


def reverse_swell() -> tuple[np.ndarray, dict]:
    """A reversed reverb swell that sucks into the cut (align its end to the cut). 3 s."""
    L = 3.0
    n = int(L * SR)
    rng = np.random.default_rng(491)
    t = np.arange(n) / SR
    hit = np.zeros(n)
    k = t_axis(0.3)
    burst = filt(rng.standard_normal(len(k)), 'band', [400, 6000]) * np.exp(-k / 0.05)
    tone = sum(np.sin(2 * np.pi * hz(m(nm)) * k) for nm in ('E3', 'B3', 'G4')) * np.exp(-k / 0.2) * 0.2
    hit[:len(k)] = burst + tone
    wet = reverb(np.stack([hit, hit]), 2.6, 1.0, seed=492, damp=5000)
    out = wet[:, ::-1].copy()
    out *= (t / L) ** 0.5
    end = int((L - 0.02) * SR)
    out[:, end:] *= np.linspace(1, 0, n - end)
    return out, {'what': 'reversed swell into a cut; ends at the peak'}


# ------------------------------------------------------------ score stems (music bus, cue per shot)

def score_drone() -> tuple[np.ndarray, dict]:
    """Underscore bed in E minor: low bowed strings that slowly open and close, sub E, a far
    high harmonic now and then. Quiet and wide: score cues sit on top of it. 32 s loop."""
    L = 32.0
    tr = Track(L, seed=501)
    rng = tr.rng
    n = tr.n
    # two long string chords crossfading on a whole-loop cycle (wraps on the seam)
    tr.add(pad(chord(['E2', 'B2', 'G3']), 18.0, attack=5.0, release=6.0, bright=600, vel=0.9, rng=rng), 0.0, send=0.6)
    tr.add(pad(chord(['C2', 'G2', 'E3', 'B3']), 18.0, attack=5.0, release=6.0, bright=520, vel=0.75, rng=rng), 16.0, send=0.6)
    for at, nm in ((7.0, 'B5'), (23.0, 'F#5')):
        k = t_axis(6.0)
        h = np.sin(2 * np.pi * hz(m(nm)) * k) * np.sin(np.pi * k / 6.0) ** 2 * 0.015
        tr.add(h, at, pan=0.4 if nm == 'B5' else -0.4, send=0.9)
    t = np.arange(n) / SR
    f = round(41.2 * L) / L
    sub = np.sin(2 * np.pi * f * t) * 0.06 * (0.85 + 0.15 * per(n, 2))
    tr.dry += np.stack([sub, sub])
    out = tr.mix(rt60=4.0, wet_gain=1.0, damp=2500)
    return out, {'key': 'E minor', 'what': 'underscore drone bed: low strings, sub E'}


def piano_steps() -> tuple[np.ndarray, dict]:
    """The case's figure: four soft piano notes climbing, one per second, the fourth held and
    left hanging (four steps up to the one that sings), over a low E. 9 s, one-shot."""
    L = 9.0
    tr = Track(L, seed=511, circular=False)
    rng = tr.rng
    tr.add(piano(hz(m('E2')), 6.0, 0.35, rng), 0.0, pan=-0.2, send=0.6)
    for i, (nm, vel) in enumerate((('E4', 0.32), ('G4', 0.33), ('A4', 0.35), ('B4', 0.42))):
        tr.add(piano(hz(m(nm)), 5.0 if i == 3 else 1.6, vel, rng), i * 1.0 + rng.normal(0, 0.008), pan=0.2, send=0.7)
    # the fourth note's ghost an octave up, like the tread singing back
    tr.add(piano(hz(m('B5')), 4.0, 0.12, rng), 3.02, pan=0.35, send=0.9)
    out = tr.mix(rt60=3.6, wet_gain=1.1, damp=4000)
    return fade_out(out, 1.5), {'what': 'four rising piano notes, the fourth held (E G A B over low E)'}


def strings_rise() -> tuple[np.ndarray, dict]:
    """A string cluster swelling and bending up a semitone into a cut (align its end). 5.5 s."""
    L = 5.5
    n = int(L * SR)
    rng = np.random.default_rng(521)
    t = np.arange(n) / SR
    p = t / L
    out = np.zeros((2, n))
    for c in range(2):
        for nm in ('E3', 'F3', 'B3', 'C4', 'G4'):
            f = hz(m(nm)) * 2 ** ((p ** 3) / 12)
            for d in (-0.004, 0.0, 0.005):
                ph = 2 * np.pi * np.cumsum(f * (1 + d + 0.002 * c)) / SR + rng.uniform(0, 6)
                for k in range(1, 9):
                    out[c] += np.sin(k * ph) / k ** 1.3 * 0.02
        out[c] = filt(out[c], 'low', 900)
        out[c] += filt(rng.standard_normal(n), 'band', [2000, 8000]) * 0.02
    out *= p ** 2.4
    out = reverb(out, 2.0, 0.4, seed=522, damp=4000)
    end = int((L - 0.02) * SR)
    out[:, end:] *= np.linspace(1, 0, n - end)
    return out, {'what': 'string cluster crescendo, bends up, ends on the cut'}


def stinger() -> tuple[np.ndarray, dict]:
    """A dark stinger on a cut: low piano cluster (E and F), a short string stab, a sub, long tail. 6 s."""
    L = 6.0
    tr = Track(L, seed=531, circular=False)
    rng = tr.rng
    for nm, v in (('E1', 0.6), ('E2', 0.5), ('F2', 0.4), ('B2', 0.3)):
        tr.add(piano(hz(m(nm)), 4.5, v, rng), 0.0, pan=-0.1, send=0.7)
    stab = pad(chord(['E3', 'F3', 'B3']), 0.6, attack=0.02, release=1.2, bright=1400, vel=1.6, rng=rng)
    tr.add(stab, 0.0, pan=0.1, send=0.8)
    k = t_axis(3.0)
    sub = np.sin(2 * np.pi * np.cumsum(32 + 30 * np.exp(-k / 0.1)) / SR) * np.exp(-k / 0.9) * 0.4
    tr.add(sub, 0.0, send=0.1)
    out = tr.mix(rt60=4.2, wet_gain=1.0, damp=2600)
    return fade_out(out, 1.5), {'what': 'dark stinger: low E/F piano cluster, string stab, sub'}


def shimmer() -> tuple[np.ndarray, dict]:
    """A glassy shimmer swelling up (a screen lighting in the dark): high beating partials. 4.5 s."""
    L = 4.5
    n = int(L * SR)
    rng = np.random.default_rng(541)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    env = np.clip(t / 0.9, 0, 1) ** 1.5 * np.exp(-np.clip(t - 1.2, 0, None) / 1.3)
    for c in range(2):
        for nm, a in (('B5', 1.0), ('E6', 0.7), ('F#6', 0.4), ('B6', 0.3)):
            f = hz(m(nm))
            out[c] += (np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + np.sin(2 * np.pi * f * (1.003 + 0.002 * c) * t)) * a * 0.1
        out[c] *= env
    out = reverb(out, 3.0, 0.7, seed=542, damp=9000)
    return fade_out(out, 0.8), {'what': 'glassy high shimmer swell'}


SCORE_CUES = {
    # one-shot score stems, played as per-shot cues on the music bus (public/audio/music/)
    'piano_steps': (piano_steps, -22.0),
    'strings_rise': (strings_rise, -22.0),
    'stinger': (stinger, -19.0),
    'shimmer': (shimmer, -26.0),
}

SCORE = {
    'noir_theme': (noir_theme, -21.0),
    'score_drone': (score_drone, -26.0),
}

AMBIENCE = {
    # id: (function, target LUFS)
    'rain': (rain, -24.0),
    'city_night': (city_night, -26.0),
    'wind': (wind, -26.0),
    'drone': (drone, -24.0),
    'heartbeat': (heartbeat, -22.0),
    'clock_tick': (clock_tick, -26.0),
    'neon_buzz': (neon_buzz, -30.0),
    'gutter': (gutter, -28.0),
    'room_tone': (room_tone, -34.0),
}
ONESHOTS = {
    'thunder': (thunder, -18.0),
    'footsteps': (footsteps, -22.0),
    'door_creak': (door_creak, -22.0),
    'door_slam': (door_slam, -18.0),
    'riser': (riser, -20.0),
    'whoosh': (whoosh, -20.0),
    'impact': (impact, -16.0),
    'phone_buzz': (phone_buzz, -20.0),
    'glass': (glass, -22.0),
    'glass_break': (glass_break, -20.0),
    'key_click': (key_click, -24.0),
    'lighter': (lighter, -24.0),
    'thunder_far': (thunder_far, -24.0),
    'stair_creak': (stair_creak, -22.0),
    'floor_creak': (floor_creak, -24.0),
    'chain_rattle': (chain_rattle, -24.0),
    'drip': (drip, -24.0),
    'whip': (whip, -20.0),
    'sub_hit': (sub_hit, -18.0),
    'reverse_swell': (reverse_swell, -20.0),
}
