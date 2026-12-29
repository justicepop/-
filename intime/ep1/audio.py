# 1편 소리: python3 audio.py out.wav
import json, os, sys, wave
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from synth import *
T = json.load(open(here + '/timeline.json')); C = T['scenes']; L = {l['id']: l for l in T['lines']}; END = max(v[1] for v in C.values()); N = int(END * SR)
music, sfx, vox = np.zeros(N), np.zeros(N), np.zeros(N)
def clock(hi=True): # 벽시계 째깍
    d = .07; t = tt(d); return (hp(noise(d), 2200) * np.exp(-t * 170) * .9 + np.sin(2 * np.pi * (2300 if hi else 1700) * t) * np.exp(-t * 110)) * .8
def bell(f, d=1.4): t = tt(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) for m, q, a in [(1, 3, 1), (2.76, 6, .35), (5.4, 10, .15)])
def beep(f, d=.06): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t, d - t) / .004)
def printer(d): # 영수증 출력음: 지직 9번
    out = np.zeros(int(d * SR)); 
    for i in range(9):
        n = .075; t = tt(n); put(out, (hp(lp(noise(n), 5000), 900) + .35 * np.sign(np.sin(2 * np.pi * 190 * t))) * np.minimum(1, np.minimum(t, n - t) / .006), i * d / 9, .8)
    return out
def pad(fs, d): t = tt(d); return sum(np.sin(2 * np.pi * f * t + i) + .4 * np.sin(2 * np.pi * f * 1.004 * t) for i, f in enumerate(fs)) / len(fs) * np.minimum(1, np.minimum(t / .5, (d - t) / .4))
# ---- 음악 ----
ch = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0]]; arp = [0, 2, 1, 3, 2, 1, 3, 2]; cache = {}
def pk(f, d): return cache.setdefault((f, d), pluck(f, d, .35))
def kick(): t = tt(.25); return np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
def tom(): t = tt(.3); return np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-t * 26)) / SR) * np.exp(-t * 11)
def band(t0, t1, bpm=96, drums=1, g=1.0, cut=.03, oct=1): # 뜯는 소리 + 킥. cut: 끝을 줄이는 길이
    bus = np.zeros(N); i = 0; b = 60 / bpm
    while t0 + i * b / 2 < t1:
        t = t0 + i * b / 2; c = ch[(i // 8) % 4]; put(bus, pk(c[arp[i % 8]] * oct, .8), t, .42)
        if i % 8 == 0: put(bus, pk(c[0] / 2, 1.2), t, .6); put(bus, pad(c, b * 4), t, .2)
        if i % 8 in (3, 6): put(bus, pk(c[3] * 2, .7), t, .18)
        if drums:
            if i % 4 == 0 or (drums > 1 and i % 4 == 3): put(bus, kick(), t, .75)
            if i % 4 == 2: put(bus, lp(noise(.12), 3500) * np.exp(-tt(.12) * 32), t, .26)
            put(bus, hp(noise(.03), 6000) * np.exp(-tt(.03) * 130), t, .08)
            if drums > 1: put(bus, hp(noise(.03), 6000) * np.exp(-tt(.03) * 130), t + b / 4, .06)
        i += 1
    n1 = min(N, int(t1 * SR)); fd = int(cut * SR); bus[n1 - fd:n1] *= np.linspace(1, 0, fd); bus[n1:] = 0; music[:] += bus * g
s0 = lambda q: C[q][0]
put(music, pad([55, 82.4, 110, 164.8], 5.1), 0, .6); put(music, pad([440, 466.2], 3.0), .05, .05)      # 새벽: 낮은 울림
band(s0('b'), s0('d') + .05, 96); band(s0('d') + .1, L['d2']['caps'][1][1] - .05, 72, 0, .8)              # 규칙 설명, 방
OUT = L['d2']['caps'][1][1] - .05; band(OUT, s0('f') + .02, 132, 2, 1.05)                                # 뛰기, 공장, 월세
band(s0('f') + .1, s0('g1') + .1, 66, 0, 1.0, .5); put(music, pad([130.8, 196, 261.6, 329.6], 5.3), s0('f'), .5)  # 저녁
put(music, pad([55, 82.4, 110], 2.6), s0('g1'), .6); STOP = 33.92; band(33.0, STOP, 104, 1, .85)         # 술집 음악이 뚝
put(music, pad([98, 116.5, 146.8], 4.9), 35.0, .32)
for i, t in enumerate(np.arange(s0('h1'), 38.4, .31)): put(music, tom(), t, .4 + .06 * i)
band(s0('h2'), s0('i') + .02, 150, 2, 1.0); [put(music, tom(), t, .6) for t in np.arange(s0('h2'), s0('i') - .1, .4)]
band(s0('i') + .25, s0('j1') + .2, 58, 0, .8, .6); put(music, pad([110, 164.8, 220, 277.2], 6.9), s0('i'), .4)       # 달빛
put(music, pad([146.8, 220, 293.7, 440], 2.2), s0('j1'), .42)
band(s0('j2') + .15, L['j3']['at'] - .32, 72, 0, .8, .05); put(music, pad([82.4, 123.5, 164.8], 3.0), L['j3']['at'] - .2, .34)
band(s0('k1') + .05, 58.7, 60, 0, .75, 1.6); put(music, pad([55, 58.3, 82.4], 5.2), 57.6, .6)            # 웃음 뒤로 낮은 불협
# ---- 효과음 ----
def heart(): t = tt(.3); return np.tanh(3.5 * np.sin(2 * np.pi * np.cumsum(62 + 150 * np.exp(-t * 42)) / SR) * np.exp(-t * 13)) + .5 * lp(noise(.3), 900) * np.exp(-t * 60)
def steps(t0, t1, r, g=.5, crowd=0):
    for t in np.arange(t0, t1 - .04, 1 / r): put(sfx, step(), t, g)
    if crowd: [put(sfx, step(), t + rng.uniform(0, .05), crowd) for t in np.arange(t0 + .06, t1 - .05, 1 / r / 1.9)]
def coin(t, n, up): # 숫자가 오르내리는 계산음
    [put(sfx, tick((1100 + i * 70) if up else (2100 - i * 70), .04), t + i * .05, .24) for i in range(n)]
def glass():
    x = hp(noise(.9), 2400) * np.exp(-tt(.9) * 9); [put(x, bell(rng.uniform(2200, 6200), .5) * .5, rng.uniform(0, .55), rng.uniform(.15, .5)) for _ in range(26)]; return x
Z = 3.05; put(sfx, stamp(), .02, .5); [put(sfx, clock(i % 2 == 0), Z - 3 + i, 1.0) for i in range(3)]; [put(sfx, beep(1568, .07), Z - 3 + i, .16) for i in range(3)]
steps(.2, Z, 2.1, .34, .16); put(sfx, whoosh(.35), Z - .35, .4); put(sfx, stamp(), Z, .95); t = tt(1.1); put(sfx, np.sin(2 * np.pi * 988 * t) * np.minimum(1, (1.1 - t) / .3), Z + .04, .13); put(sfx, thud(), Z + .95, .8)
put(sfx, whoosh(.2), s0('b') - .15, .3); p1 = L['b2']['at'] + .42; put(sfx, beep(1760, .09), p1, .24); put(sfx, beep(2349, .12), p1 + .11, .24); coin(p1 + .08, 10, 0); put(sfx, thud(), p1 + .1, .2)
p2 = L['b3']['at'] + .52; put(sfx, whoosh(.2), s0('bus') - .15, .3); put(sfx, beep(1760, .09), p2, .24); put(sfx, beep(2349, .12), p2 + .11, .24); coin(p2 + .08, 12, 0); put(sfx, lp(noise(.5), 1500) * np.exp(-tt(.5) * 7), s0('bus') + .05, .4)
g = tt(2.2); put(sfx, hp(lp(noise(5.7), 4200), 900) * .5, s0('c'), .07); put(sfx, whoosh(.3), s0('c') - .2, .3); q = L['c1']['caps'][1][1]; [put(sfx, bell(f), q + i * .07, .16) for i, f in enumerate([1046.5, 1318.5, 1568, 2093])]; put(sfx, stamp(), q, .3)
q = L['c2']['caps'][1][1]; put(sfx, whoosh(.3, False), 12.95, .3); put(sfx, pop(700), q, .5); put(sfx, bell(1568, 1.2), q, .2)
for t0, f in ((15.45, 2600), (15.75, 3000), (16.5, 2800)): t = tt(.12); put(sfx, np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 22 * t)) / SR) * np.sin(np.pi * t / .12) ** 2, t0, .06) # 새소리
put(sfx, creak(), 15.98, .25); put(sfx, stamp(), L['d1']['caps'][1][1], .28); [put(sfx, clock(i % 2 == 0), 16.3 + i, .6) for i in range(4)]
put(sfx, thud(), OUT, .5); steps(OUT + .1, s0('e1'), 4.6, .5, .2); steps(s0('e3'), s0('f'), 4.6, .5, .22)
f = 3.2; [put(sfx, stamp(), (n + .5) / f, .3) for n in range(200) if s0('e1') < (n + .5) / f < s0('e1') + 1.2]; [put(sfx, hp(noise(.15), 3500) * np.exp(-tt(.15) * 30), (n + .5) / f, .25) for n in range(200) if s0('e1') < (n + .5) / f < s0('e1') + 1.2]; coin(21.25, 14, 1); put(sfx, ding(), 22.0, .2)
q = L['e1']['caps'][1][1] + .62; put(sfx, beep(1175, .1), q, .24); put(sfx, beep(784, .16), q + .12, .24); coin(q + .06, 9, 0); put(sfx, thud(), q, .3)
[put(sfx, tick(3000 + 300 * (i % 2), .05), t, .09) for i, t in enumerate([26.7, 27.4, 28.1])]; put(sfx, pop(520), L['f2']['at'] - .05, .2); put(sfx, tick(2600, .06), 31.0, .12)
steps(s0('g1') + .2, s0('g2'), 2.1, .34); m = noise(1.0); t = tt(1.0); put(sfx, hp(lp(m, 900), 250) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t)), s0('g2'), .26)
put(sfx, creak(150), 33.36, .55); put(sfx, creak(120), 33.62, .45); put(sfx, hp(lp(noise(2.6), 700), 120) * np.sin(np.pi * tt(2.6) / 2.6), 33.5, .22); [put(sfx, step(), t, .7) for t in (34.1, 34.45, 34.8)]
q = L['g2']['caps'][1][1]; put(sfx, stamp(), q, .5); put(sfx, bell(523.3, 2.2), q, .22); put(sfx, bell(622.3, 2.2), q + .08, .16)
[put(sfx, step(), t, .4) for t in np.arange(36.6, 37.7, .22)]; put(sfx, stamp(), L['h1']['caps'][1][1], .45); put(sfx, whoosh(.25), 38.18, .5); put(sfx, glass(), 38.42, .75); put(sfx, stamp(), 38.42, .8)
steps(38.86, s0('h2'), 4.6, .45); steps(s0('h2'), s0('i'), 4.6, .5, .3); put(sfx, whoosh(.3), 40.8, .3)
put(sfx, hp(lp(noise(6.4), 500), 90), s0('i'), .1); [put(sfx, beep(4300, .05) * .8, t + j * .07, .035) for t in np.arange(42.9, 48.6, .95) for j in range(3)] # 풀벌레
[put(sfx, bell(f, .9), 49.1 + i * .13, .06 + .008 * i) for i, f in enumerate([523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093])]; coin(49.4, 20, 1)
q = L['j2']['caps'][0][1] + .45; put(sfx, bell(1046.5, 1.6), 51.3, .16); put(sfx, stamp(), q + .5, .55); put(sfx, whoosh(.3, False), L['j3']['at'] - .4, .28); put(sfx, hp(lp(noise(2.9), 700), 150) * np.sin(np.pi * tt(2.9) / 2.9), 53.1, .2)
on = L['k3']['at'] - .2; put(sfx, whoosh(.5), on - .5, .35); put(sfx, stamp(), on, .85); t = tt(2.0); put(sfx, np.sin(2 * np.pi * 988 * t) * np.exp(-t * 1.2), on, .05); put(sfx, heart(), 62.6, 1.0); put(sfx, heart(), 62.79, .62)
for b0 in (music, sfx): b0[int(63.0 * SR):] = 0; b0[int(62.985 * SR):int(63.0 * SR)] *= np.linspace(1, 0, int(63.0 * SR) - int(62.985 * SR))
# ---- 목소리 ----
for l in T['lines']:
    w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); put(vox, x * .16 / rms, l['at'])
env = np.clip(lp(np.abs(vox), 6) / .05, 0, 1); mix = music * .3 * (1 - .5 * env) + sfx * .55 * (1 - .5 * env) + vox
mix = np.tanh(mix * 1.1) / 1.1; mix *= .93 / np.abs(mix).max()
w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); print('ok', END)
