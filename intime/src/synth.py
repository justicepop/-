# 효과음 합성 도구 (put 은 버스 길이에 맞춰 섞음)
import numpy as np
SR = 48000; rng = np.random.default_rng(3)
def put(bus, x, t, g=1.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(i, 0); n = min(len(x), len(bus) - i)
    if n > 0: bus[i:i + n] += x[:n] * g
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4) ** .5, len(x))
def hp(x, fc): return x - lp(x, fc)
def noise(d): return rng.standard_normal(int(d * SR))
def pluck(f, d=.55, br=.5):
    n = int(SR / f); b = lp(rng.uniform(-1, 1, n), 5200 * br + 900); out = np.zeros(int(d * SR)); p = b.copy()
    for i in range(0, len(out), n):
        m = min(n, len(out) - i); out[i:i + m] = p[:m]; p = .994 * .5 * (p + np.roll(p, 1))
    return out / (np.abs(out).max() + 1e-9) * np.minimum(1, (d - tt(d)[:len(out)]) / .05)
def stamp():
    t = tt(.7); f = 48 + 130 * np.exp(-t * 28); b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    c = lp(noise(.7), 2600) * np.exp(-t * 38) * 1.8; w = np.sin(2 * np.pi * 235 * t) * np.exp(-t * 32) * .6
    return np.tanh((b * 1.5 + c + w) * 1.5)
def whoosh(d=.28, up=True):
    t = tt(d); x = hp(lp(noise(d), 3800), 500); e = (t / d) ** 2.5 if up else np.sin(np.pi * t / d); return x * e
def pop(f=620): t = tt(.1); return np.sin(2 * np.pi * np.cumsum(f * (1 + 6 * t)) / SR) * np.exp(-t * 42)
def tick(f=1500, d=.05): t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 90)
def step(): t = tt(.09); return lp(noise(.09), 900) * np.exp(-t * 55) * 2.4
def thud(): t = tt(.3); return np.tanh((np.sin(2 * np.pi * (95 - 90 * t) * t) * np.exp(-t * 16) + lp(noise(.3), 1200) * np.exp(-t * 45) * 1.2) * 1.4)
def creak(f=170): t = tt(.32); p = np.cumsum(f * (1 + .5 * t / .32) + 14 * np.sin(2 * np.pi * 23 * t)) / SR; return hp(lp(2 * (p % 1) - 1, 1700), 250) * np.sin(np.pi * t / .32) ** 2
def ding(): t = tt(.9); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, q, a in [(2093, 5, 1), (4186, 8, .4), (3136, 6, .4)])
