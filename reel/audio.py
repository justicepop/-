# 효과음 + 배경음악 합성, 대사 믹스.  python3 audio.py out.wav  (voice/<id>.wav 가 있으면 대사 포함)
import json, os, sys, wave
import numpy as np
SR = 48000; here = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(here + '/src/timeline.json')); C, ST = T['scenes'], T['stamps']; L = {l['id']: l for l in T['lines']}
END = max(v[1] for v in C.values()); N = int(END * SR); rng = np.random.default_rng(3)
music, sfx, vox = np.zeros(N), np.zeros(N), np.zeros(N)
def put(bus, x, t, g=1.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(i, 0); n = min(len(x), N - i)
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
# ---- music: 124bpm 통통 튀는 우쿨렐레풍 ----
bpm = 124; b = 60 / bpm; ch = [[261.6, 329.6, 392.0], [196.0, 246.9, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 349.2]]
mel = [659.3, 0, 784.0, 659.3, 0, 587.3, 523.3, 0, 587.3, 0, 493.9, 587.3, 0, 784.0, 0, 0, 523.3, 0, 659.3, 523.3, 0, 440.0, 523.3, 0, 440.0, 0, 523.3, 698.5, 0, 659.3, 587.3, 0]
cache = {}
def pk(f, d=.5): return cache.setdefault((f, d), pluck(f, d))
def band(t0, t1):
    i = 0
    while t0 + i * b / 2 < t1:
        t = t0 + i * b / 2; c = ch[(i // 8) % 4]
        if i % 2 == 0: put(music, pk(c[0] / 2, .6), t, .55 if i % 4 == 0 else .3)
        if i % 2 == 1:
            for j, f in enumerate(c): put(music, pk(f, .3), t + j * .008, .22)
        f = mel[i % 32]
        if f: put(music, pk(f, .5), t, .34)
        if i % 4 == 2: put(music, hp(noise(.05), 5000) * np.exp(-tt(.05) * 80), t, .1)
        i += 1
    n0, n1 = int(t0 * SR), min(N, int(t1 * SR)); fd = int(.02 * SR); music[n1 - fd:n1] *= np.linspace(1, 0, fd); music[n1:] = 0
band(0, L['c5']['at'] - .05); keep = music.copy(); music[:] = 0
band(C['s6'][0], C['s7'][0] + .15); keep += music * (np.arange(N) >= int(C['s6'][0] * SR)); music[:] = 0
band(L['c7']['at'] - .1, ST['s8'] - .12); music = keep + music * (np.arange(N) >= int((L['c7']['at'] - .15) * SR))
# ---- sfx ----
for k, s in ST.items(): put(sfx, whoosh(.26), s - .27, .3); put(sfx, stamp(), s, .85)
for i in ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']: put(sfx, pop(), L[i]['at'] - .04, .22)
for s in ['s2', 's3', 's4', 's5', 's6', 's7']: put(sfx, whoosh(.2, False), C[s][0] - .08, .16)
for a, z in [(0, C['s1'][1]), (C['s4'][0], C['s4'][1])]:  # 짐 들고 비틀거리는 발소리 + 삐걱
    for x in np.arange(a + .15, z - .1, np.pi / 8.5): put(sfx, step(), x, .22)
    for i, x in enumerate(np.arange(a + .5, z - .3, 1.03)): put(sfx, creak(150 + 35 * (i % 3)), x, .1)
c3 = ST['s3'] + .75
for i, x in enumerate(np.arange(c3, C['s3'][1], 1 / 6.8)): put(sfx, step(), x, .42)
for x in np.arange(c3, C['s3'][1], .25): put(sfx, tick(), x, .13)
put(sfx, whoosh(.3, False), L['c3']['at'] + L['c3']['dur'] - .35, .3); put(sfx, thud(), L['c3']['at'] + L['c3']['dur'] - .05, .6); put(sfx, ding(), ST['s5'] + 1.35, .2)
lo = ST['s6'] + .85; d = 2.0; t = tt(d); put(sfx, lp(noise(d), 750) * np.minimum(1, t / .15) * np.exp(-np.maximum(0, t - .5) * 2.2) * 1.6, lo - .1, .5); put(sfx, whoosh(.35), ST['s6'] + .18, .3)
put(sfx, ding(), L['n6']['at'] + .55, .22)
q0, q1 = C['s7'][0] + .2, L['c7']['at'] - .2; d = q1 - q0; t = tt(d); put(sfx, np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 24 * t) > 0) * ((t % .9) < .32), q0, .022)
r = hp(noise(.22), 1800) * (rng.random(int(.22 * SR)) > .5); put(sfx, r * np.linspace(.4, 1, len(r)), L['c7']['at'] - .3, .3)
for x in np.arange(L['c7']['at'] + .4, ST['s8'], .07): put(sfx, step(), x, .1 + .22 * (x - L['c7']['at']) / 2)
# ---- voice ----
have = 0
for l in T['lines']:
    p = f"{here}/voice/{l['id']}.wav"
    if os.path.exists(p):
        w = wave.open(p); assert w.getframerate() == SR and w.getnchannels() == 1; x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); put(vox, x * .16 / rms, l['at']); have += 1
env = lp(np.abs(vox), 6); env = np.clip(env / .05, 0, 1); mix = music * .3 * (1 - .55 * env) + sfx * .62 * (1 - .25 * env) + vox
mix = np.tanh(mix * 1.1) / 1.1; mix *= .93 / np.abs(mix).max()
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); print('voice lines', have, '/', len(L), 'len', END)
