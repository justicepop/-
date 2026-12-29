# 편마다 같이 쓰는 음악과 효과음. init(길이)로 버스를 만들고 finish()로 섞음
import json, os, sys, wave
from synth import *
class B: music = sfx = vox = None; N = 0
def init(end): B.N = int(end * SR); B.music, B.sfx, B.vox = [np.zeros(B.N) for _ in range(3)]
fxp = lambda x, t, g=1.0: put(B.sfx, x, t, g)
mus = lambda x, t, g=1.0: put(B.music, x, t, g)
def clock(hi=True): d = .07; t = tt(d); return (hp(noise(d), 2200) * np.exp(-t * 170) * .9 + np.sin(2 * np.pi * (2300 if hi else 1700) * t) * np.exp(-t * 110)) * .8
def bell(f, d=1.4): t = tt(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) for m, q, a in [(1, 3, 1), (2.76, 6, .35), (5.4, 10, .15)])
def beep(f, d=.06): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t, d - t) / .004)
def pad(fs, d, a=.5): t = tt(d); return sum(np.sin(2 * np.pi * f * t + i) + .4 * np.sin(2 * np.pi * f * 1.004 * t) for i, f in enumerate(fs)) / len(fs) * np.minimum(1, np.minimum(t / a, (d - t) / .4))
def kick(): t = tt(.25); return np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
def tom(): t = tt(.3); return np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-t * 26)) / SR) * np.exp(-t * 11)
def heart(): t = tt(.3); return np.tanh(3.5 * np.sin(2 * np.pi * np.cumsum(62 + 150 * np.exp(-t * 42)) / SR) * np.exp(-t * 13)) + .5 * lp(noise(.3), 900) * np.exp(-t * 60)
def air(d, lo, hi, g=1): return hp(lp(noise(d), hi), lo) * np.sin(np.pi * tt(d) / d) * g
MIN = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0]]; MAJ = [[261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0], [220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 349.2]]; ARP = [0, 2, 1, 3, 2, 1, 3, 2]; cache = {}
def pk(f, d): return cache.setdefault((f, d), pluck(f, d, .35))
def band(t0, t1, bpm=96, drums=1, g=1.0, cut=.03, ch=MIN, thin=0): # 뜯는 소리 + 킥. cut: 끝을 줄이는 길이, thin: 음을 줄임
    bus = np.zeros(B.N); i = 0; b = 60 / bpm
    while t0 + i * b / 2 < t1:
        t = t0 + i * b / 2; c = ch[(i // 8) % 4]
        if not thin or i % 4 in (0, 3): put(bus, pk(c[ARP[i % 8]], .8), t, .42)
        if i % 8 == 0: put(bus, pk(c[0] / 2, 1.2), t, .6); put(bus, pad(c, b * 4), t, .2)
        if i % 8 in (3, 6) and not thin: put(bus, pk(c[3] * 2, .7), t, .18)
        if drums:
            if i % 4 == 0 or (drums > 1 and i % 4 == 3): put(bus, kick(), t, .75)
            if i % 4 == 2: put(bus, lp(noise(.12), 3500) * np.exp(-tt(.12) * 32), t, .26)
            put(bus, hp(noise(.03), 6000) * np.exp(-tt(.03) * 130), t, .08)
        i += 1
    n1 = min(B.N, int(t1 * SR)); fd = int(cut * SR); bus[n1 - fd:n1] *= np.linspace(1, 0, fd); bus[n1:] = 0; B.music += bus * g
def steps(t0, t1, r, g=.5, crowd=0):
    for t in np.arange(t0, t1 - .04, 1 / r): fxp(step(), t, g)
    if crowd: [fxp(step(), t + rng.uniform(0, .05), crowd) for t in np.arange(t0 + .06, t1 - .05, 1 / r / 1.9)]
def coin(t, n, up): [fxp(tick((1100 + i * 70) if up else (2100 - i * 70), .04), t + i * .05, .24) for i in range(n)]
def whistle(notes, g=.12): # [(시각, 길이, 음)]: 휘파람
    for t0, d, f in notes: t = tt(d); v = f * (1 + .012 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .2)) * (1 - .05 * np.exp(-t * 40)); e = np.minimum(1, np.minimum(t / .035, (d - t) / .06)); mus((np.sin(2 * np.pi * np.cumsum(v) / SR) + .06 * hp(lp(noise(d), f * 2.2), f * .8)) * e, t0, g)
def cutoff(t): # 여기서부터 완전한 무음
    n = int(t * SR); m = int(.015 * SR)
    for b in (B.music, B.sfx): b[n:] = 0; b[n - m:n] *= np.linspace(1, 0, m)
def finish(here, lines, out):
    for l in lines: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at'])
    env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); mix = B.music * .3 * (1 - .5 * env) + B.sfx * .55 * (1 - .5 * env) + B.vox; mix = np.tanh(mix * 1.1) / 1.1; mix *= .93 / np.abs(mix).max()
    w = wave.open(out, 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); print('ok', B.N / SR)
