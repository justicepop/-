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
# ---- 음악: 96bpm, 잔잔한 뜯는 소리 + 킥 ----
b = 60 / 96; ch = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [130.8 * 2, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0]]; arp = [0, 2, 1, 3, 2, 1, 3, 2]; cache = {}
def pk(f, d): return cache.setdefault((f, d), pluck(f, d, .35))
def kick(): t = tt(.25); return np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 14)
def band(t0, t1, drums=True, g=1.0):
    bus = np.zeros(N); i = 0
    while t0 + i * b / 2 < t1:
        t = t0 + i * b / 2; c = ch[(i // 8) % 4]; put(bus, pk(c[arp[i % 8]], .8), t, .42)
        if i % 8 == 0: put(bus, pk(c[0] / 2, 1.2), t, .6); put(bus, pad(c, b * 4), t, .16)
        if i % 8 in (3, 6): put(bus, pk(c[3] * 2, .7), t, .2)
        if drums:
            if i % 4 == 0: put(bus, kick(), t, .7)
            if i % 4 == 2: put(bus, lp(noise(.12), 3500) * np.exp(-tt(.12) * 32), t, .22)
            put(bus, hp(noise(.03), 6000) * np.exp(-tt(.03) * 130), t, .07)
        i += 1
    n1 = min(N, int(t1 * SR)); fd = int(.03 * SR); bus[n1 - fd:n1] *= np.linspace(1, 0, fd); bus[n1:] = 0; music[:] += bus * g
band(C['s3'][0], C['s6'][1]); STOP = 36.45; band(C['s8'][0], STOP, g=.8)
put(music, pad([110, 164.8, 220], 8.75), .2, .3) # 첫 장면의 낮은 울림
put(music, pad([164.8, 246.9, 311.1, 493.9], END - STOP - .3), STOP + .15, .14); put(music, pad([82.4, 123.5, 155.6], END - STOP - .3), STOP + .15, .28)
# ---- 효과음 ----
for i in range(8): put(sfx, clock(i % 2 == 0), i, .9 if i < 4 else .55)   # 숫자가 줄 때마다, 제목에서 멈춤
put(sfx, stamp(), L['a2']['at'] - .03, .35); put(sfx, whoosh(.2), L['b2']['at'] - .2, .3); put(sfx, thud(), L['b2']['at'] + .36, .3)
ti = L['b3']['at']; put(sfx, whoosh(.3), ti - .32, .35); put(sfx, stamp(), ti, .4); put(sfx, bell(440, 1.6), ti + .55, .2)
put(sfx, pop(), 9.35, .3); x = hp(lp(noise(.45), 2600), 300); put(sfx, x * np.sin(np.pi * tt(.45) / .45) ** 2, 10.98, .5)
for i in range(46): put(sfx, hp(lp(noise(.03), 3200), 700) * np.exp(-tt(.03) * 130), 9.05 + i * .055 + rng.uniform(0, .02) if i < 30 else 11.22 + (i - 30) * .03 + rng.uniform(0, .015), .3 if i < 30 else .4) # 박수
# 0 되면 끝: 붉은 0
t = tt(.62); put(sfx, np.tanh(3 * np.sin(2 * np.pi * 196 * t) * np.exp(-t * 4)), 2.86, .28); [put(sfx, beep(880, .1), 3.04 + .16 * i, .15) for i in range(3)]
# TV: 벽 너머처럼 먹먹한 엔딩 음악, 꺼지는 소리
tvb = np.zeros(int(1.62 * SR)); [put(tvb, pk(f, 1.2), i * .2, .5) for i, f in enumerate([523.3, 392, 659.3, 523.3, 440, 349.2, 523.3, 440])]; put(sfx, lp(tvb, 1500) * np.minimum(1, (1.62 - tt(1.62)) / .02), 3.6, .3)
t = tt(.22); put(sfx, np.sin(2 * np.pi * np.cumsum(5200 * np.exp(-t * 26) + 120) / SR) * np.exp(-t * 14), 5.22, .4); put(sfx, tick(700, .05), 5.22, .5)
for x0 in (8.66, 8.78, 8.9): put(sfx, hp(noise(.035), 2500) * np.exp(-tt(.035) * 90), x0, .28) # 아삭
on = L['c2']['at'] - .1; [put(sfx, bell(f), on + i * .09, .15) for i, f in enumerate([1046.5, 1318.5, 1568, 2093])]
put(sfx, whoosh(.3, False), C['s4'][0] + .2, .3); put(sfx, thud(), C['s4'][0] + .56, .35); put(sfx, beep(1760, .09), 15.62, .22); put(sfx, beep(2349, .12), 15.73, .22)
for i in range(16): put(sfx, tick(1900 - i * 45, .04), 15.8 + i * .07, .2)
put(sfx, stamp(), 16.05, .22); put(sfx, printer(.5), 16.1, .2); put(sfx, whoosh(.25), 16.08, .22); put(sfx, thud(), 16.4, .25); put(sfx, ding(), 16.95, .22)
e2 = L['e2']['at']; [put(sfx, pop(560 + 110 * i), e2 + d, .5) for i, d in enumerate([.55, 1.44, 2.24])]; put(sfx, whoosh(.2), L['e3']['at'] - .22, .25); [put(sfx, tick(1400 + 200 * i), L['e1']['at'] + .2 + .2 * i, .25) for i in range(3)]; put(sfx, bell(1568, 1.0), L['e3']['at'], .2)
for i, t in enumerate(np.arange(C['s6'][0], C['s6'][1] - .05, 1 / 4.7)): put(sfx, step(), t, .5)
for i, t in enumerate(np.arange(C['s6'][0] + .07, C['s6'][1] - .05, 1 / 9.3)): put(sfx, step(), t + rng.uniform(0, .04), .2)
put(sfx, pop(620), 24.75, .3)
for j in range(3): put(sfx, pop(520 + 60 * j), L['f2']['at'] + .1 + j * .32, .3)
s7 = C['s7'][0]; put(sfx, printer(.95), s7 + .2, .42); put(sfx, tick(900, .06), s7 + 1.2, .3); put(music, pad([110, 164.8, 220, 440], 4.9), s7 - .1, .45); [put(sfx, clock(i % 2 == 0), 30 + i, .55) for i in range(5)]
m = noise(STOP - C['s8'][0]); t = tt(STOP - C['s8'][0])[:len(m)]; put(sfx, hp(lp(m, 900), 250) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.3 * t + 1)), C['s8'][0], .22) # 술집 웅성거림
r = hp(noise(.2), 1800) * (rng.random(int(.2 * SR)) > .5); put(sfx, r * np.linspace(.4, 1, len(r)), STOP - .18, .35)
put(sfx, stamp(), 37.25, .24); put(sfx, bell(523.3, 2.2), 37.25, .2); put(sfx, bell(622.3, 2.2), 37.33, .15)
g = tt(.6); put(sfx, hp(lp(noise(.6), 2200), 500) * np.sin(np.pi * g / .6) ** 2 * (1 - g / .8), 38.38, .5) # 숨 들이쉬는 소리
def heart(): t = tt(.28); return np.tanh(3.5 * np.sin(2 * np.pi * np.cumsum(78 + 170 * np.exp(-t * 45)) / SR) * np.exp(-t * 15)) + .5 * lp(noise(.28), 900) * np.exp(-t * 60)
for t in np.arange(38.0, END - .5, .82): g = np.interp(t, [38, END - .6], [.22, .5]); put(sfx, heart(), t, g); put(sfx, heart(), t + .2, g * .64)
put(sfx, clock(), END - .28, 1.0)
# ---- 목소리 ----
for l in T['lines']:
    w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; rms = np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); put(vox, x * .16 / rms, l['at'])
env = np.clip(lp(np.abs(vox), 6) / .05, 0, 1); mix = music * .3 * (1 - .5 * env) + sfx * .55 * (1 - .5 * env) + vox
mix = np.tanh(mix * 1.1) / 1.1; mix *= .93 / np.abs(mix).max()
w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); print('ok', END)
