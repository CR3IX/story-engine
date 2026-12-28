"""Synthesizes the engine's background music loops and sound effects.

Everything here is generated from code (no samples, no third-party audio), so the
output is ours to license (CC0, see public/audio/LICENSE.txt).

Run:  npm run music            (all tracks and sfx)
      npm run music -- noir_low clue   (only those ids)

Loops are rendered on a circular timeline: every note tail and the reverb wrap
from the end of the loop back onto its start, so the seam is sample-exact.
Output is deterministic (seeded), so re-running gives the same files.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_MUSIC = os.path.join(ROOT, 'public', 'audio', 'music')
OUT_SFX = os.path.join(ROOT, 'public', 'audio', 'sfx')


# ---------------------------------------------------------------- helpers

def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def m(name: str) -> int:
    """'D3', 'Bb4', 'F#5' -> midi number."""
    n = NOTE[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


def t_axis(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * SR)) / SR


def sos(kind: str, f, order: int = 2):
    return butter(order, f, btype=kind, fs=SR, output='sos')


def filt(x: np.ndarray, kind: str, f, order: int = 2) -> np.ndarray:
    return sosfilt(sos(kind, f, order), x)


def env_ar(n: int, attack: float, release: float) -> np.ndarray:
    """Linear attack, cosine release over the last `release` seconds."""
    e = np.ones(n)
    a = min(n, max(1, int(attack * SR)))
    e[:a] = np.linspace(0, 1, a)
    r = min(n, max(1, int(release * SR)))
    e[n - r:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, r)))
    return e


class Track:
    """A stereo circular buffer with two buses: dry and reverb send."""

    def __init__(self, seconds: float, seed: int, circular: bool = True):
        self.n = int(round(seconds * SR))
        self.dry = np.zeros((2, self.n))
        self.wet = np.zeros((2, self.n))
        self.rng = np.random.default_rng(seed)
        self.circular = circular

    def add(self, sig: np.ndarray, t: float, pan: float = 0.0, send: float = 0.25, gain: float = 1.0):
        """Place a mono signal at time t (seconds). pan -1..1 (constant power)."""
        start = int(round(t * SR))
        th = (pan + 1) * np.pi / 4
        lr = np.array([np.cos(th), np.sin(th)]) * gain
        idx = start + np.arange(len(sig))
        if self.circular:
            idx %= self.n
        else:
            keep = idx < self.n
            idx, sig = idx[keep], sig[keep]
        for c in range(2):
            np.add.at(self.dry[c], idx, sig * lr[c])
            if send:
                np.add.at(self.wet[c], idx, sig * lr[c] * send)

    def mix(self, rt60: float = 2.2, wet_gain: float = 1.0, predelay: float = 0.018,
            damp: float = 5500.0) -> np.ndarray:
        ir_len = int(min(rt60 * 1.2, self.n / SR * 0.9) * SR)
        out = self.dry.copy()
        for c in range(2):
            noise = self.rng.standard_normal(ir_len)
            t = np.arange(ir_len) / SR
            ir = filt(noise, 'low', damp) * np.exp(-6.91 * t / rt60)
            ir = np.concatenate([np.zeros(int(predelay * SR) + c * 37), ir])
            ir /= np.sqrt(np.sum(ir ** 2))
            if self.circular:
                spec = np.fft.rfft(self.wet[c]) * np.fft.rfft(ir, self.n)
                out[c] += np.fft.irfft(spec, self.n) * wet_gain
            else:
                full = np.fft.irfft(np.fft.rfft(self.wet[c], self.n + len(ir)) *
                                    np.fft.rfft(ir, self.n + len(ir)), self.n + len(ir))
                out[c] += full[:self.n] * wet_gain
        # master high-pass (rumble phones can't play anyway); filtered over a periodic
        # extension so a loop's seam stays continuous
        pad = min(self.n, SR) if self.circular else 0
        hp = sos('high', 40)
        out = np.stack([sosfilt(hp, np.concatenate([c[self.n - pad:], c]))[pad:] for c in out])
        return out


# ------------------------------------------------------------- instruments

def upright_bass(f: float, dur: float, vel: float = 0.8, rng=None) -> np.ndarray:
    """Plucked upright bass: warm additive partials, fast-decaying highs, finger thump."""
    rng = rng or np.random.default_rng(0)
    length = dur + 0.6
    t = t_axis(length)
    x = np.zeros_like(t)
    B = 0.00015  # slight string stiffness
    for k in range(1, 11):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 5000:
            break
        # fundamental kept modest and partials 2-5 strong, so the line still reads on phone speakers
        amp = 0.55 if k == 1 else (0.85 / k ** 0.9)
        decay = 1.6 / (1 + 0.45 * (k - 1))
        x += amp * np.exp(-t / decay) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 0.4))
    thump = filt(rng.standard_normal(len(t)), 'low', 260) * np.exp(-t / 0.025) * 0.9
    x += thump
    x *= env_ar(len(t), 0.004, 0.0)
    # damp the string when the note ends
    stop = np.ones_like(t)
    s = int(dur * SR)
    r = int(0.12 * SR)
    stop[s:s + r] = np.linspace(1, 0, min(r, len(t) - s))
    stop[s + r:] = 0
    x = filt(x * stop, 'low', 2400)
    return x * vel * 0.32


def vibraphone(f: float, dur: float = 3.0, vel: float = 0.6, motor: float = 4.6, rng=None) -> np.ndarray:
    rng = rng or np.random.default_rng(1)
    length = dur + 1.5
    t = t_axis(length)
    trem = 1 - 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * motor * t + rng.uniform(0, 6)))
    x = (1.00 * np.exp(-t / 2.8) * np.sin(2 * np.pi * f * t) * trem
         + 0.22 * np.exp(-t / 0.9) * np.sin(2 * np.pi * f * 3.93 * t)
         + 0.05 * np.exp(-t / 0.25) * np.sin(2 * np.pi * f * 9.24 * t))
    mallet = filt(rng.standard_normal(len(t)), 'band', [800, 3000]) * np.exp(-t / 0.006) * 0.15
    x = (x + mallet) * env_ar(len(t), 0.002, 0.0)
    # pedal up at the end of the note
    s = int(dur * SR)
    tail = np.ones_like(t)
    tail[s:] = np.exp(-(t[s:] - dur) / 0.25)
    return x * tail * vel * 0.35


def piano(f: float, dur: float = 2.5, vel: float = 0.5, rng=None) -> np.ndarray:
    """Soft felt-ish piano: inharmonic partials, two detuned strings, two-stage decay."""
    rng = rng or np.random.default_rng(2)
    length = dur + 1.2
    t = t_axis(length)
    x = np.zeros_like(t)
    B = 0.0004
    bright = 0.35 + 0.65 * vel
    for k in range(1, 12):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 7000:
            break
        amp = (1.0 / k) * bright ** (k - 1)
        t1 = 0.35 / (1 + 0.4 * (k - 1))
        t2 = 3.2 * (f < 300 and 1.4 or 1.0) / (1 + 0.5 * (k - 1))
        e = 0.6 * np.exp(-t / t1) + 0.4 * np.exp(-t / t2)
        det = 1 + rng.uniform(0.0002, 0.0007)
        x += amp * e * (np.sin(2 * np.pi * fk * t) + 0.8 * np.sin(2 * np.pi * fk * det * t + 0.3))
    hammer = filt(rng.standard_normal(len(t)), 'band', [500, 2500]) * np.exp(-t / 0.004) * 0.05
    x = (x + hammer) * env_ar(len(t), 0.003, 0.0)
    s = int(dur * SR)
    tail = np.ones_like(t)
    tail[s:] = np.exp(-(t[s:] - dur) / 0.18)
    x = filt(x * tail, 'low', 2500 + 3500 * vel)
    return x * vel * 0.18


def pad(freqs, dur: float, attack: float = 1.2, release: float = 1.5, bright: float = 1800.0,
        vel: float = 0.4, rng=None) -> np.ndarray:
    """Warm string-ish pad: three detuned band-limited saws per note, low-passed, slow swell."""
    rng = rng or np.random.default_rng(3)
    length = dur + release
    t = t_axis(length)
    x = np.zeros_like(t)
    for f in freqs:
        for d in (-0.0035, 0.0, 0.0041):
            fd = f * (1 + d)
            vib = 0.0012 * np.sin(2 * np.pi * rng.uniform(4.0, 5.5) * t + rng.uniform(0, 6))
            ph = 2 * np.pi * np.cumsum(fd * (1 + vib)) / SR + rng.uniform(0, 6)
            K = int(min(14, bright * 2 / fd))
            for k in range(1, max(K, 1) + 1):
                x += np.sin(k * ph) / k ** 1.4
    x = filt(x, 'low', bright)
    e = env_ar(len(t), attack, release)
    return x * e * vel * 0.04 / max(1, len(freqs)) ** 0.5


def noise(n: int, rng) -> np.ndarray:
    return rng.standard_normal(n)


def brush_swish(dur: float, rng, vel: float = 0.3) -> np.ndarray:
    t = t_axis(dur)
    x = filt(noise(len(t), rng), 'band', [2500, 9000])
    e = np.sin(np.pi * t / dur) ** 1.5
    return x * e * vel * 0.08


def brush_tap(rng, vel: float = 0.4) -> np.ndarray:
    t = t_axis(0.35)
    x = filt(noise(len(t), rng), 'band', [1500, 7000]) * np.exp(-t / 0.07)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04) * 0.3
    return (x + body) * vel * 0.16


def ride(rng, vel: float = 0.3) -> np.ndarray:
    t = t_axis(1.4)
    parts = [3180, 4210, 5300, 6650, 7820, 9120]
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * rng.uniform(0.4, 1.0) for f in parts)
    x = x * np.exp(-t / 0.55) * 0.15 + filt(noise(len(t), rng), 'high', 6000) * np.exp(-t / 0.3) * 0.25
    ping = np.sin(2 * np.pi * 2650 * t) * np.exp(-t / 0.08) * 0.2
    return (x + ping) * vel * 0.08


def soft_kick(rng, vel: float = 0.4) -> np.ndarray:
    t = t_axis(0.45)
    f = 48 + 40 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    return filt(x, 'low', 180) * vel * 0.35


def clock_tick(rng, vel: float = 0.3, pitch: float = 2200) -> np.ndarray:
    t = t_axis(0.12)
    x = filt(noise(len(t), rng), 'band', [pitch * 0.7, pitch * 1.4]) * np.exp(-t / 0.008)
    x += np.sin(2 * np.pi * pitch * t) * np.exp(-t / 0.012) * 0.3
    return x * vel * 0.08


# --------------------------------------------------------------- tracks

def chord(names):
    return [hz(m(n)) for n in names]


def noir_low() -> tuple[np.ndarray, dict]:
    """D minor, 60 bpm, brushed swing: slow harmonic rhythm, sparse vibes and piano."""
    bpm, bars = 60, 16
    beat = 60 / bpm
    bar = 4 * beat
    tr = Track(bars * bar, seed=11)
    rng = tr.rng
    sw = beat * 2 / 3  # swung eighth offset

    # (bass root, fifth, approach-from, piano voicing) per bar
    prog = [
        ('D2', 'A2', 'Dm9', ['F3', 'A3', 'C4', 'E4']),
        ('D2', 'A2', 'Dm9', ['F3', 'A3', 'C4', 'E4']),
        ('Bb1', 'F2', 'Bbmaj7', ['D3', 'F3', 'A3', 'C4']),
        ('Bb1', 'F2', 'Bbmaj7', ['D3', 'F3', 'A3', 'D4']),
        ('G1', 'D2', 'Gm9', ['Bb2', 'D3', 'F3', 'A3']),
        ('G1', 'D2', 'Gm9', ['Bb2', 'D3', 'F3', 'A3']),
        ('A1', 'E2', 'A7b9', ['C#3', 'G3', 'Bb3', 'E4']),
        ('A1', 'E2', 'A7b9', ['C#3', 'G3', 'Bb3', 'E4']),
        ('D2', 'A2', 'Dm9', ['F3', 'A3', 'C4', 'E4']),
        ('D2', 'A2', 'Dm9', ['F3', 'A3', 'C4', 'E4']),
        ('Eb2', 'Bb2', 'Ebmaj7', ['G3', 'Bb3', 'D4', 'F4']),
        ('Eb2', 'Bb2', 'Ebmaj7', ['G3', 'Bb3', 'D4', 'A4']),
        ('G1', 'D2', 'Gm9', ['Bb2', 'D3', 'F3', 'A3']),
        ('Bb1', 'F2', 'Bbmaj7', ['D3', 'F3', 'A3', 'C4']),
        ('A1', 'E2', 'A7sus', ['D3', 'G3', 'B3', 'E4']),
        ('A1', 'E2', 'A7b9', ['C#3', 'G3', 'Bb3', 'F4']),
    ]
    hum = lambda s=0.008: rng.normal(0, s)

    for i, (root, fifth, _, voicing) in enumerate(prog):
        t0 = i * bar
        nxt = prog[(i + 1) % len(prog)][0]
        # bass: root on 1, fifth on 3, approach note into a chord change on the swung "and" of 4
        tr.add(upright_bass(hz(m(root)), beat * 1.9, 0.85, rng), t0 + hum(), pan=0.0, send=0.12)
        if nxt != root:
            tr.add(upright_bass(hz(m(fifth)), beat * 1.4, 0.7, rng), t0 + 2 * beat + hum(), send=0.12)
            appr = m(nxt) + (1 if i % 2 else -1)
            tr.add(upright_bass(hz(appr), sw * 0.8, 0.55, rng), t0 + 3 * beat + sw + hum(), send=0.12)
        else:
            tr.add(upright_bass(hz(m(fifth)), beat * 1.8, 0.7, rng), t0 + 2 * beat + hum(), send=0.12)
        # piano: soft rolled rootless voicing every other bar, answered lightly on the off bar
        if i % 2 == 0:
            for j, n in enumerate(voicing):
                tr.add(piano(hz(m(n)), bar * 1.7, 0.28 + 0.05 * rng.random(), rng),
                       t0 + 0.02 + j * 0.035 + hum(0.004), pan=-0.25 + 0.12 * j, send=0.35)
        elif i % 4 == 3:
            for j, n in enumerate(voicing[1:]):
                tr.add(piano(hz(m(n) + 12), beat * 1.5, 0.18, rng),
                       t0 + 2 * beat + sw + j * 0.03, pan=0.2, send=0.4)
        # brushes: a swish across each pair of beats, taps on 2 and 4, a whisper of ride
        for b in range(4):
            tb = t0 + b * beat
            if b % 2 == 0:
                tr.add(brush_swish(beat * 2, rng, 0.35 + 0.05 * rng.random()), tb, pan=0.15, send=0.1)
            else:
                tr.add(brush_tap(rng, 0.32 + 0.06 * rng.random()), tb + hum(0.005), pan=0.1, send=0.15)
            tr.add(ride(rng, 0.22 + (0.06 if b % 2 else 0)), tb + hum(0.004), pan=0.45, send=0.15)
            if b % 2 == 1:
                tr.add(ride(rng, 0.14), tb + sw + hum(0.004), pan=0.45, send=0.15)
        if i % 4 == 0:
            tr.add(soft_kick(rng, 0.3), t0, send=0.0)

    # vibraphone: four short phrases, lots of space between them
    phrases = {
        2: [('A4', 0, 1.5), ('C5', 1.5, 0.5), ('F5', 2, 2.5)],
        6: [('E5', 0, 1), ('D5', 1, 1), ('C#5', 2, 1.5), ('Bb4', 3.5, 2.5)],
        10: [('D5', 0, 1.5), ('G5', 1.5, 0.5), ('F5', 2, 1), ('D5', 3, 2)],
        14: [('C5', 0, 1), ('A4', 1, 1), ('E5', 2.5, 1), ('D5', 3.5, 4)],
    }
    for b0, notes in phrases.items():
        for n, beat_off, length in notes:
            tr.add(vibraphone(hz(m(n)), length * beat, 0.42 + 0.06 * rng.random(), 4.6, rng),
                   b0 * bar + beat_off * beat + hum(0.01), pan=-0.35, send=0.45)

    out = tr.mix(rt60=2.4, wet_gain=0.9)
    return out, {'bpm': bpm, 'bars': bars, 'key': 'D minor'}


def tension() -> tuple[np.ndarray, dict]:
    """E minor drone with a soft muted pulse and a clock tick; for examining evidence."""
    bpm, bars = 72, 20
    beat = 60 / bpm
    bar = 4 * beat
    tr = Track(bars * bar, seed=23)
    rng = tr.rng
    tops = ['C4', 'B3', 'Bb3', 'B3', 'C4']  # slow upper-voice line, 4 bars each
    for ph in range(5):
        t0 = ph * 4 * bar
        tr.add(pad(chord(['E3', 'B3', 'G3', tops[ph]]), 4 * bar + 0.4, attack=2.5, release=2.5,
                   bright=900, vel=0.55, rng=rng), t0 - 0.2, pan=0.0, send=0.5)
        # a low piano note at the start of each phrase
        tr.add(piano(hz(m('E2')), 3.5, 0.32, rng), t0 + 0.03, pan=-0.2, send=0.5)
        tr.add(piano(hz(m('B2')), 3.5, 0.2, rng), t0 + 0.05, pan=-0.1, send=0.5)
    for i in range(bars):
        t0 = i * bar
        swell = 0.55 + 0.45 * np.sin(np.pi * ((i % 4) + 0.5) / 4)
        for e in range(8):
            n = 'E2' if e % 2 == 0 else 'E3'
            if i % 4 == 3 and e >= 6:
                n = 'F2' if e == 6 else 'F3'  # half-step lean back into the phrase
            tr.add(upright_bass(hz(m(n)), beat * 0.32, 0.38 * swell * (1.1 if e % 2 == 0 else 0.8), rng),
                   t0 + e * beat / 2, pan=0.0, send=0.08)
        for b in range(4):
            tr.add(clock_tick(rng, 0.22 if b % 2 == 0 else 0.15, 2400 if b % 2 == 0 else 2000),
                   t0 + b * beat, pan=0.55, send=0.3)
    # high glass notes, sparse
    glints = [(2, 'B5', 2), (5, 'G5', 1), (9, 'F#5', 3), (13, 'B5', 2), (17, 'C6', 1)]
    for b, n, beat_off in glints:
        tr.add(vibraphone(hz(m(n)), 3 * beat, 0.24, 3.2, rng), b * bar + beat_off * beat, pan=0.4, send=0.6)
    out = tr.mix(rt60=2.8, wet_gain=1.0, damp=4500)
    return out, {'bpm': bpm, 'bars': bars, 'key': 'E minor'}


def reveal() -> tuple[np.ndarray, dict]:
    """D major, 76 bpm: warm pad, broken piano chords, a simple vibes melody; the resolution."""
    bpm, bars = 76, 24
    beat = 60 / bpm
    bar = 4 * beat
    tr = Track(bars * bar, seed=37)
    rng = tr.rng
    prog = [
        ('G2', ['G3', 'B3', 'D4', 'F#4', 'A4']),
        ('A2', ['A3', 'C#4', 'E4', 'F#4', 'B4']),
        ('F#2', ['F#3', 'A3', 'C#4', 'E4', 'A4']),
        ('B1', ['B3', 'D4', 'F#4', 'A4', 'C#5']),
        ('G2', ['G3', 'B3', 'D4', 'F#4', 'A4']),
        ('A2', ['A3', 'D4', 'E4', 'G4', 'B4']),
        ('D2', ['D4', 'F#4', 'A4', 'C#5', 'E5']),
        ('D2', ['D4', 'F#4', 'A4', 'B4', 'E5']),
    ]
    arp_order = [0, 2, 1, 3, 2, 4, 3, 2]
    hum = lambda s=0.006: rng.normal(0, s)
    for i in range(bars):
        root, notes = prog[i % 8]
        t0 = i * bar
        if i % 2 == 0 or i % 8 in (6, 7):
            span = 2 * bar if i % 8 not in (6, 7) else bar
            tr.add(pad(chord(notes[:4]), span + 0.3, attack=1.5, release=2.0, bright=1500, vel=0.45, rng=rng),
                   t0 - 0.15, pan=0.0, send=0.5)
        for e, k in enumerate(arp_order):
            v = 0.24 + (0.05 if e % 4 == 0 else 0) + 0.03 * rng.random()
            tr.add(piano(hz(m(notes[k])), beat * 1.2, v, rng), t0 + e * beat / 2 + hum(),
                   pan=-0.3 + 0.08 * k, send=0.35)
        tr.add(upright_bass(hz(m(root)), beat * 2.8, 0.7, rng), t0 + hum(), send=0.15)
        tr.add(upright_bass(hz(m(root) + 7), beat * 0.9, 0.45, rng), t0 + 3 * beat + hum(), send=0.15)
        if i >= 8:
            for b in range(0, 4, 2):
                tr.add(brush_swish(beat * 2, rng, 0.25), t0 + b * beat, pan=0.2, send=0.1)
            for b in (1, 3):
                tr.add(brush_tap(rng, 0.2), t0 + b * beat + hum(), pan=0.1, send=0.15)
    melody = [
        (8, [('F#5', 0, 2), ('A5', 2, 1), ('B5', 3, 1)]),
        (9, [('A5', 0, 3), ('E5', 3, 1)]),
        (10, [('F#5', 0, 2), ('E5', 2, 1), ('C#5', 3, 1)]),
        (11, [('D5', 0, 4)]),
        (12, [('B4', 0, 1), ('D5', 1, 1), ('F#5', 2, 2)]),
        (13, [('E5', 0, 3), ('D5', 3, 1)]),
        (14, [('C#5', 0, 2), ('A4', 2, 2)]),
        (15, [('D5', 0, 4)]),
        (18, [('A5', 0, 2), ('F#5', 2, 2)]),
        (19, [('E5', 0, 4)]),
        (22, [('F#5', 0, 1), ('E5', 1, 1), ('D5', 2, 2)]),
        (23, [('D5', 0, 4)]),
    ]
    for b0, notes in melody:
        for n, off, length in notes:
            tr.add(vibraphone(hz(m(n)), length * beat, 0.4, 4.0, rng), b0 * bar + off * beat + hum(0.01),
                   pan=0.3, send=0.45)
    out = tr.mix(rt60=2.6, wet_gain=0.9, damp=6000)
    return out, {'bpm': bpm, 'bars': bars, 'key': 'D major'}


# ------------------------------------------------------------------ sfx

def bell_strike(f: float, length: float, rng) -> np.ndarray:
    t = t_axis(length)
    ratios = [(1.0, 1.0, 0.9), (2.76, 0.5, 0.35), (5.40, 0.25, 0.15), (8.93, 0.1, 0.07)]
    x = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6)) for r, a, d in ratios)
    return x


def phone_ring() -> tuple[np.ndarray, dict]:
    """Classic electromechanical double ring (0.4 on, 0.2 off, 0.4 on, 2.0 off), a 3 s loop."""
    tr = Track(3.0, seed=5)
    rng = tr.rng
    for start, dur in ((0.0, 0.4), (0.6, 0.4)):
        k = 0
        t = start
        while t < start + dur:
            f = 1180 if k % 2 == 0 else 1410
            tr.add(bell_strike(f, 0.9, rng) * 0.06, t + rng.normal(0, 0.0007), pan=0.0, send=0.2)
            t += 1 / 40
            k += 1
    out = tr.mix(rt60=0.5, wet_gain=0.6, damp=7000)
    out = np.stack([filt(c, 'band', [350, 6000]) for c in out])
    return out, {'loop': True, 'pattern': '0.4 on, 0.2 off, 0.4 on, 2.0 off'}


def notify() -> tuple[np.ndarray, dict]:
    tr = Track(0.6, seed=7, circular=False)
    rng = tr.rng
    for i, n in enumerate(['E6', 'B6']):
        t = t_axis(0.35)
        f = hz(m(n))
        x = (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.03))
        x *= np.exp(-t / 0.09) * env_ar(len(t), 0.003, 0.02)
        tr.add(x * 0.25, 0.01 + i * 0.075, pan=-0.05 + 0.1 * i, send=0.15)
    out = tr.mix(rt60=0.6, wet_gain=0.5)
    return out, {}


def clue() -> tuple[np.ndarray, dict]:
    tr = Track(2.6, seed=9, circular=False)
    rng = tr.rng
    for i, n in enumerate(['D5', 'F#5', 'A5', 'D6']):
        tr.add(vibraphone(hz(m(n)), 1.6 - i * 0.15, 0.55, 5.0, rng), 0.01 + i * 0.07, pan=-0.3 + 0.2 * i, send=0.5)
    tr.add(pad(chord(['D3', 'A3', 'F#4']), 1.0, attack=0.25, release=1.2, bright=1600, vel=0.8, rng=rng),
           0.0, send=0.5)
    sparkle = t_axis(1.2)
    sp = sum(np.sin(2 * np.pi * hz(m(n)) * sparkle) * np.exp(-sparkle / 0.5) for n in ['A6', 'D7'])
    tr.add(sp * 0.03, 0.3, pan=0.3, send=0.7)
    out = tr.mix(rt60=1.8, wet_gain=0.8)
    fade = np.ones(out.shape[1])
    fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR)) ** 2
    return out * fade, {}


def paper() -> tuple[np.ndarray, dict]:
    tr = Track(0.7, seed=13, circular=False)
    rng = tr.rng
    t = t_axis(0.5)
    n = rng.standard_normal(len(t))
    crackle = (rng.random(len(t)) < 0.02) * rng.standard_normal(len(t)) * 3
    x = n + crackle
    lo = np.linspace(900, 2600, len(t))
    # sweep: blend two bands by time so the rustle rises in pitch
    a = filt(x, 'band', [700, 2200])
    b = filt(x, 'band', [2000, 6500])
    w = np.linspace(0, 1, len(t))
    x = a * (1 - w) + b * w
    e = np.interp(t, [0, 0.05, 0.28, 0.42, 0.5], [0, 0.6, 1.0, 0.25, 0])
    tr.add(x * e * 0.12, 0.0, pan=0.1, send=0.1)
    flap_t = t_axis(0.18)
    flap = filt(rng.standard_normal(len(flap_t)), 'band', [150, 900]) * np.exp(-flap_t / 0.035)
    tr.add(flap * 0.25, 0.4, pan=0.15, send=0.1)
    out = tr.mix(rt60=0.35, wet_gain=0.4)
    del lo
    return out, {}


# --------------------------------------------------------------- output

TARGETS = {
    # id: (function, folder, target LUFS, loop?)
    'noir_low': (noir_low, OUT_MUSIC, -20.0, True),
    'tension': (tension, OUT_MUSIC, -22.0, True),
    'reveal': (reveal, OUT_MUSIC, -20.0, True),
    'phone_ring': (phone_ring, OUT_SFX, -18.0, True),
    'notify': (notify, OUT_SFX, -20.0, False),
    'clue': (clue, OUT_SFX, -18.0, False),
    'paper': (paper, OUT_SFX, -22.0, False),
}


def write_wav(path: str, x: np.ndarray):
    import wave
    pcm = (np.clip(x.T, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def measure_lufs(path: str, loop: bool) -> float:
    src = ['-stream_loop', '1'] if loop else []  # loops measured across the seam
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src, '-i', path, '-af',
                        'loudnorm=print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    txt = r.stderr
    try:
        v = float(json.loads(txt[txt.rindex('{'):txt.rindex('}') + 1])['input_i'])
    except Exception:
        return float('nan')
    return v


def seam_report(x: np.ndarray) -> float:
    """Jump across the loop seam relative to the typical sample-to-sample step (1.0 = normal)."""
    d = np.abs(np.diff(x, axis=1))
    seam = np.abs(x[:, 0] - x[:, -1])
    return float(np.max(seam) / (np.percentile(d, 99) + 1e-12))


def render(name: str):
    fn, folder, target, loop = TARGETS[name]
    x, info = fn()
    x = x - x.mean(axis=1, keepdims=True) if loop else x
    peak = np.max(np.abs(x))
    x = x / peak * 0.5
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, name + '.wav')
        write_wav(wav, x)
        lufs = measure_lufs(wav, loop)
        if not np.isfinite(lufs):
            # very short sounds have no integrated loudness: measure a few repeats instead
            write_wav(wav, np.tile(x, (1, max(1, int(3 * SR / x.shape[1]) + 1))))
            lufs = measure_lufs(wav, False)
            write_wav(wav, x)
        g = 10 ** ((target - lufs) / 20) if np.isfinite(lufs) else 1.0
        x = x * g
        # gentle soft-clip keeps peaks under -1 dBFS without a level-dependent limiter
        ceil = 10 ** (-1.0 / 20)
        x = np.tanh(x / ceil) * ceil
        write_wav(wav, x)
        mp3 = os.path.join(folder, name + '.mp3')
        os.makedirs(folder, exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame',
                        '-b:a', '96k', '-ac', '2', mp3], check=True)
        final = measure_lufs(wav, loop)
        if not np.isfinite(final):
            final = target
    seam = seam_report(x) if loop else None
    entry = {
        'id': name,
        'url': os.path.relpath(mp3, os.path.join(ROOT, 'public')).replace(os.sep, '/'),
        'loop': loop,
        'seconds': round(x.shape[1] / SR, 4),
        'lufs': round(final, 1),
        'bytes': os.path.getsize(mp3),
        **info,
    }
    print(f"{name:11s} {entry['seconds']:7.2f}s  {final:6.1f} LUFS  {entry['bytes'] / 1024:6.0f} KB"
          + (f"  seam {seam:.2f}x" if seam is not None else ''))
    return entry


def kit_targets():
    """The cinematic sound kit (cinematic.py): ambience loops and one-shots for cutscenes."""
    import cinematic
    t = {k: (fn, OUT_SFX, lufs, True) for k, (fn, lufs) in cinematic.AMBIENCE.items()}
    t.update({k: (fn, OUT_SFX, lufs, False) for k, (fn, lufs) in cinematic.ONESHOTS.items()})
    t.update({k: (fn, OUT_MUSIC, lufs, True) for k, (fn, lufs) in cinematic.SCORE.items()})
    t.update({k: (fn, OUT_MUSIC, lufs, False) for k, (fn, lufs) in cinematic.SCORE_CUES.items()})
    return t


def main(argv):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    for k, v in kit_targets().items():
        TARGETS.setdefault(k, v)
    names = argv or list(TARGETS)
    bad = [n for n in names if n not in TARGETS]
    if bad:
        sys.exit(f'unknown id(s): {", ".join(bad)}. Known: {", ".join(TARGETS)}')
    man_path = os.path.join(ROOT, 'public', 'audio', 'manifest.json')
    manifest = {'music': {}, 'sfx': {}}
    if os.path.exists(man_path):
        manifest.update(json.load(open(man_path)))
    for n in names:
        e = render(n)
        manifest['music' if TARGETS[n][1] == OUT_MUSIC else 'sfx'][n] = e
    with open(man_path, 'w') as f:
        json.dump(manifest, f, indent=2)
        f.write('\n')


if __name__ == '__main__':
    main(sys.argv[1:])
