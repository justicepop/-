# 5편 소리: python3 audio.py out.wav  (시각은 main.js와 같음)
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from score import *
J = json.load(open(here + '/timeline.json')); C = J['scenes']; X = J['ends']; END = C['x'][1]; init(END); s0 = lambda q: C[q][0]; E0 = s0('x')
def riser(d, f0, f1): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * (t / d) ** 1.6
def level(bus, t0, t1, g, r=.2): e = np.ones(B.N); a, b, n = int(t0 * SR), min(B.N, int(t1 * SR)), int(r * SR); e[a:b] = g; q = max(0, a - n); e[q:a] = np.linspace(1, g, a - q); w = min(B.N, b + n); e[b:w] = np.linspace(g, 1, w - b); bus *= e
def cut(t, r=.02): n, m = int(t * SR), int(r * SR); [(b.__setitem__(slice(n, None), 0), b.__setitem__(slice(n - m, n), b[n - m:n] * np.linspace(1, 0, m))) for b in (B.music, B.sfx)]
def wave_(d): t = tt(d); return (lp(noise(d), 900) * 1.2 + hp(lp(noise(d), 5000), 1200) * .5) * np.sin(np.pi * (t / d) ** .7) ** 2   # 파도 한 번
def sea(t0, t1, g, p=2.6): [fxp(wave_(3.0), t, g * (.8 + .4 * (i % 2))) for i, t in enumerate(np.arange(t0 - .8, t1 - 1.2, p))]
def splash(g=1): t = tt(1.5); return (lp(noise(1.5), 7000) * np.exp(-t * 3.4) + lp(noise(1.5), 700) * np.exp(-t * 5) * 2.4) * np.minimum(1, t / .006) * g
def bub(t, n, g): [fxp(pop(rng.uniform(260, 620)), t + rng.uniform(0, 1) * n * .09, g * rng.uniform(.5, 1)) for _ in range(n)]
def siren(d): t = tt(d); f = np.where((t * 1.25) % 1 < .5, 700, 930); return lp(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 2600) * np.minimum(1, np.minimum(t / .1, (d - t) / .1))
def laugh(t, f, n, g): # 말소리 대신 통통 튀는 웃음
    for i in range(n): d = .11; q = tt(d); fxp(lp(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f * (1.12 - .5 * q / d * .4)) / SR)), 1900) * np.sin(np.pi * q / d) ** .7, t + i * .155, g * (1 - .05 * i))
def draw(t0, t1, n, a, b, g): [fxp(tick(a * (b / a) ** (i / n), .045), t0 + (t1 - t0) * i / n, g) for i in range(n)]
def crash(g=1): d = 1.3; t = tt(d); fxp(np.tanh((lp(noise(d), 3000) * np.exp(-t * 5) * 1.5 + hp(noise(d), 2500) * np.exp(-t * 9) * .7) * 2), CR, g); fxp(thud(), CR, 1.1); [fxp(bell(f, .5), CR + .02 + i * .07, .1) for i, f in enumerate((1870, 2440, 1530, 2930))]; [fxp(tick(rng.uniform(2500, 5200), .05), CR + .15 + i * .06, .14) for i in range(14)]
def flop(t, g=.6): fxp(step(), t, g); fxp(pop(rng.uniform(300, 420)), t, g * .3)
CR = s0('c1') - .12
# ---- 1. 억울해하다 도망 ----
fxp(stamp(), 0, .8); fxp(siren(4.2), 0, .07); mus(pad([55, 82.4, 110, 130.8], 4.3, .05), 0, .55); [fxp(heart(), t, .6) for t in (.6, 1.2)]; fxp(whoosh(.25), s0('a2') - .1, .5); fxp(stamp(), s0('a2') + .05, .6); [fxp(tick(1500, .04), s0('a2') + .85 + i * .33, .2) for i in range(3)]
fxp(whoosh(.3), s0('a3') + .15, .6); fxp(pop(520), s0('a3') + .62, .5); mus(riser(.8, 110, 330), s0('a3') + .1, .4); fxp(stamp(), s0('a4'), .7); steps(s0('a4'), s0('b1') - .05, 8, .5); fxp(whoosh(.3), s0('a4') + .15, .4); band(s0('a4'), s0('b2') + .02, 146, 2, 1.0, .03)
# ---- 2. 추격, 사고 ----
d = s0('b2') - s0('b1') + .1; t = tt(d); f = 82 + 26 * np.sin(t * 3.6) + 18 * t; fxp(lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 700) * np.minimum(1, (d - t) / .08), s0('b1'), .3); fxp(siren(d), s0('b1'), .09)
t = tt(.55); fxp(hp(lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(1350 - 500 * t + 30 * np.sin(t * 260)) / SR)), 3200), 700) * np.minimum(1, (.55 - t) / .1), s0('b2') - .4, .22); fxp(thud(), s0('b2') + .1, .8); fxp(air(1.6, 200, 1800), s0('b2') + .1, .55); mus(pad([65.4, 92.5, 130.8], 1.75, .1), s0('b2') + .05, .55); [fxp(heart(), s0('b2') + .5 + i * .55, .7) for i in range(2)]; mus(riser(1.6, 440, 110), s0('b2') + .1, .22); crash()
# ---- 3. 털림 ----
mus(pad([55, 82.4, 98], s0('c4') - s0('c1') - .4, .8), s0('c1') + .4, .55); steps(s0('c1') + .7, s0('c1') + 1.6, 3.4, .4); fxp(ding(), s0('c1') + 1.55, .12); fxp(whoosh(.25), s0('c2') - .08, .5); fxp(beep(980, .12), s0('c2') + .08, .3); draw(s0('c2') + .2, s0('c2') + 1.15, 46, 3000, 300, .3); fxp(riser(1.0, 900, 120), s0('c2') + .18, .16); fxp(stamp(), s0('c2') + 1.17, .9); steps(s0('c3'), s0('c4'), 6, .3); fxp(whoosh(.2), s0('c3') + .1, .4)
mus(pad([73.4, 87.3, 110], 1.2, .1), s0('c4'), .55); [fxp(clock(i % 2 == 0), s0('c4') + .1 + i * .5, 1.0) for i in range(3)]; fxp(heart(), s0('c4') + .3, .7)
# ---- 4. 첫 달리기 ----
[fxp(tick(1900 + 200 * (i % 2), .05), s0('d1') + i * .17, .35) for i in range(5)]; [(fxp(whoosh(.3), s0('d1') + 1.08 + j, .6), fxp(pop(420), s0('d1') + 1.1 + j, .5)) for j in (0, .38)]; fxp(ding(), s0('d1') + 1.8, .1)
[fxp(tom(), s0('d2') + .35 + i * .45, .55) for i in range(4)]; fxp(bell(1318.5, .8), s0('d2') + 2.25, .3); fxp(stamp(), s0('d2') + 2.25, .6)
band(s0('d2') + 2.25, s0('d5') + .3, 118, 1, 1.0, .03, MAJ); g0 = s0('d2') + 2.3
while g0 < s0('d5') + .25: flop(g0, .6); flop(g0 + .13, .4); g0 += .43 + rng.uniform(-.05, .05)
[fxp(pluck(f, .4, .5), s0('d3') + .5 + i * .85, .2) for i, f in enumerate((196, 174.6, 185, 164.8))]; [fxp(step(), s0('d4') + i * .33, .5) for i in range(6)]; [fxp(tick(700, .06), s0('d4') + .1 + i * .66, .35) for i in range(3)]; [mus(pluck(f, .5, .4), s0('d4') + .9 + i * .16, .4) for i, f in enumerate((392, 370, 349.2))]
B.music[int((s0('d5') + .34) * SR):] = 0; q = tt(.4); fxp(np.sin(2 * np.pi * np.cumsum(900 - 1500 * q) / SR) * np.sin(np.pi * q / .4), s0('d5') + .28, .14); fxp(thud(), s0('d5') + .67, 1.3); fxp(stamp(), s0('d5') + .67, .8); fxp(air(.6, 300, 2500), s0('d5') + .7, .3)
mus(pad([110, 164.8, 220], 2.2, .5), s0('d6') + .3, .45); [fxp(heart(), s0('d6') + t, .6) for t in (.5, 1.2)]; mus(riser(1.2, 110, 440), s0('d6') + 1.4, .4); fxp(whoosh(.3), s0('d6') + 1.6, .4)
S6 = s0('d6') + 2.55; fxp(stamp(), S6, .8); band(S6, s0('d9') + 1.1, 138, 2, 1.1, .05, MAJ); steps(S6, s0('d8') + 1.6, 5.4, .45); mus(pad([130.8, 196, 261.6, 329.6, 392], s0('d8') - s0('d7') + .3, .4), s0('d7'), .6); [mus(bell(f, 1.4), s0('d7') + .1 + i * .3, .12) for i, f in enumerate((784, 987.8, 1174.7, 1318.5, 1568, 1318.5, 1174.7, 1568))]
mus(pad([174.6, 220, 261.6, 349.2, 523.3], 4.0, .3), s0('d8'), .65); [mus(pluck(f, 1.2, .35), s0('d8') + .1 + i * .28, .34) for i, f in enumerate((523.3, 659.3, 784, 1046.5, 784, 659.3, 784, 1046.5, 1174.7, 1046.5, 784, 1046.5))]; laugh(s0('d8') + 2.0, 540, 5, .13); laugh(s0('d8') + 2.8, 300, 4, .11); steps(s0('d9'), s0('d9') + 1.1, 6, .5); [fxp(clock(i % 2 == 0), s0('d9') + i * .3, 1.0) for i in range(4)]; fxp(creak(200), s0('d9') + .55, .3); fxp(ding(), s0('d9') + .85, .25)
# ---- 5. 전당포 ----
[fxp(clock(i % 2 == 0), s0('e1') + .1 + i * .5, 1.0) for i in range(5)]; mus(pad([98, 146.8, 185], 2.4, .3), s0('e1'), .4); [fxp(tick(2600 + 300 * i, .08), s0('e1') + .48 + i * .1, .3) for i in range(2)]; mus(riser(.7, 196, 784), s0('e2') - .05, .3); coin(s0('e2') + .1, 10, True); E2 = s0('e2') + .62; fxp(stamp(), E2, .8); [fxp(bell(f, 1.6), E2 + i * .06, .18) for i, f in enumerate((523.3, 659.3, 784, 1046.5))]; mus(pad([130.8, 196, 261.6, 329.6], 1.4, .1), E2, .5)
# ---- 6. 뛰었대 ----
mus(pad([98, 146.8, 196, 246.9], 4.6, .8), s0('f1'), .42); [mus(pluck(f, 1.6, .3), s0('f1') + .2 + i * .62, .3) for i, f in enumerate((392, 493.9, 587.3, 493.9, 440, 392))]; [fxp(tick(3900, .02), s0('f1') + .4 + i * .9, .05) for i in range(4)]
F = s0('f2') + .5; fxp(pop(700), F, .5); fxp(bell(1046.5, 1.2), F, .15); mus(pad([130.8, 196, 261.6, 329.6, 392], 4.2, .3), F, .65); [mus(pluck(f, 1.4, .35), F + .05 + i * .27, .4) for i, f in enumerate((523.3, 659.3, 784, 1046.5, 784, 659.3, 880, 1046.5, 1318.5, 1046.5, 784, 659.3, 784, 1046.5))]; steps(s0('f2') + 2.35, s0('f2') + 3.5, 5.4, .3); laugh(s0('f2') + 3.35, 540, 5, .12); laugh(s0('f2') + 3.6, 300, 4, .1)
# ---- 7. 전화 ----
def ring(t0, g): [fxp(sum(beep(f, .04) for f in (440, 480)) * .5, t0 + i * .05, g) for i in range(12)]
[fxp(beep(f, .09), s0('g1') + .15 + i * .15, .2) for i, f in enumerate((941, 770, 1209, 852, 1336))]; ring(s0('g1') + 1.15, .22); fxp(tick(900, .06), s0('g2') + .02, .5); mus(pad([73.4, 110, 146.8], 2.3, .5), s0('g1'), .4); mus(pad([55, 82.4, 110, 116.5], 1.9, .2), s0('g2'), .55); fxp(bell(196, 1.8), s0('g2') + .05, .25); mus(pad([73.4, 110, 146.8, 174.6], 3.3, .3), s0('g3'), .5); [fxp(heart(), t, .55) for t in np.arange(s0('g3') + .3, E0 - .3, .62)]; fxp(stamp(), 56.2, .5); mus(riser(2.2, 73.4, 220), E0 - 2.3, .3); cut(E0 - .1)
# ---- 8. 마무리 ----
t = tt(1.95); mus(pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): fxp(stamp(), E0 + q, g); fxp(thud(), E0 + q, g)
fxp(heart(), E0 + .42, .7); fxp(heart(), E0 + 1.27, .8); cut(E0 + 1.95, .002); q2 = X['lines'][1][1]
mus(pad([65.4, 77.8, 98, 130.8], q2 - 2.0, .5), E0 + 2.2, .6); mus(pad([55, 82.4, 110, 116.5], X['end'] - q2 + .2, .4), E0 + q2 - .1, .6); fxp(stamp(), E0 + q2 - .02, .5); [fxp(clock(i % 2 == 0), E0 + 2.3 + i * .5, .7) for i in range(8)]
q = E0 + X['next']; fxp(whoosh(.35), q - .33, .4); fxp(stamp(), q + .02, .8); [fxp(bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate((392, 466.2, 587.3))]; n = int(.35 * SR); [b.__setitem__(slice(-n, None), b[-n:] * np.linspace(1, 0, n)) for b in (B.music, B.sfx)]
[level(B.music, a, b, g, .15) for a, b, g in ((s0('a4'), s0('b2') - .1, 1.6), (s0('d2') + 2.25, s0('d5') + .2, 1.7), (S6, s0('d8') - .1, 2.4), (s0('d8') + .1, s0('d9') + 1, 2.3), (F, s0('g1') - .2, 1.8))]   # 음악이 이끌어야 하는 구간
# ---- 목소리: 배경보다 7dB 넘게 크도록 모자란 줄만 배경을 낮춤 ----
log = []
for l in J['lines']: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at']); log.append((l['at'], l['at'] + len(x) / SR, l['id']))
env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); bed = (B.music * .3 + B.sfx * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
for p, r, id in log:
    i, j, n = int(p * SR), min(B.N, int(r * SR)), int(.06 * SR); d = lev(B.vox[i:j]) - lev(bed[i:j])
    if d < 8: g = 10 ** ((d - 8) / 20); w = np.ones(B.N); w[i:j] = g; a = max(0, i - n); w[a:i] = np.linspace(1, g, i - a); q = min(B.N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
    gap.append((id, round(float(d), 1), round(float(lev(B.vox[i:j]) - lev(bed[i:j])), 1)))
print('목소리-배경(전, 후)', gap); mix = np.tanh((bed + B.vox) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
