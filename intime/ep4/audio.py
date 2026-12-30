# 4편 소리: python3 audio.py out.wav  (시각은 main.js와 같음)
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
# ---- 1. 뛰다가 들킴 ----
fxp(stamp(), 0, .5); band(.02, s0('a2'), 138, 1, .9, .02); mus(pad([110, 130.8, 164.8], s0('a2') + .1, .1), 0, .4); steps(.45, s0('a2'), 5.8, .6); fxp(whoosh(.3), s0('a1') - .25, .5); fxp(air(1.4, 300, 2600), s0('a1'), .25)
B.music[int(s0('a2') * SR):] = 0; [(fxp(bell(f, .9), s0('a2') + i * .25, .4), fxp(whoosh(.12), s0('a2') + i * .25 - .1, .3)) for i, f in enumerate((1174.7, 1318.5, 1568))]
fxp(thud(), s0('a3') + .02, .5); [fxp(beep(4300, .035), s0('a3') + .5 + i * .42 + j * .06, .055) for i in range(2) for j in range(3)]; fxp(step(), 4.15, .8); fxp(step(), 4.36, .6)
# ---- 2. 통행료 ----
band(s0('b1') + .02, s0('c1') - .05, 118, 1, .8, .08); [(fxp(stamp(), t, .55), coin(t + .02, 7, False), fxp(creak(240), t + .1, .22)) for t in (s0('b1') + .62, s0('b2') + .5, s0('b3') + .5)]; [fxp(whoosh(.2), s0(q) - .1, .3) for q in ('b1', 'b2', 'b3')]; steps(5.6, 5.95, 2.6, .4); steps(6.8, 7.1, 2.6, .4); steps(8.0, 8.95, 2.4, .4)
# ---- 3. 느린 사람들 ----
band(s0('c1'), s0('d1') - .1, 66, 0, .95, .3, MAJ); mus(pad([130.8, 196, 261.6, 329.6], 5.8, .4), s0('c1'), .3); steps(s0('c1'), s0('c2'), 1.0, .4); [fxp(tick(2600 + 900 * (i % 2), .02), t, .12) for i, t in enumerate(np.arange(s0('c2') + .05, 13.6, .115))]; [fxp(bell(2100 + 90 * i, .25), s0('c2') + .36 * (i + 1), .1) for i in range(7)]; fxp(bell(784, 1.2), 13.75, .12)
# ---- 4. 카드 ----
mus(pad([73.4, 87.3, 110], 5.2, .3), s0('d1'), .55); band(s0('d1'), s0('d3') - .05, 92, 0, .75, .1, thin=1); fxp(whoosh(.25), s0('d1') - .15, .35); [fxp(tick(1700 + 200 * i, .03), s0('d1') + .4 + i * .3, .2) for i in range(3)]
draw(17.5, 19.05, 46, 2600, 420, .22); fxp(riser(1.6, 660, 165), 17.45, .1); fxp(stamp(), 19.07, .6)
[fxp(clock(i % 2 == 0), s0('d3') + i * .42, 1.2) for i in range(9)]; t, q = s0('d3') + .15, .46
while t < 22.55: fxp(heart(), t, .9); t += q; q = max(.27, q * .95)
mus(riser(3.2, 98, 392), s0('d3') + .05, .34); mus(pad([73.4, 77.8, 110], 3.4, .3), s0('d3'), .5); fxp(whoosh(.3), 22.4, .6); cut_ = int(22.68 * SR); B.music[cut_:] = 0; fxp(tick(2300, .05), 22.74, .5); fxp(thud(), 22.74, .7)
[fxp(bell(f, 1.7), s0('d5') + .02 + i * .07, .22) for i, f in enumerate((523.3, 659.3, 784, 1046.5))]; fxp(stamp(), s0('d5') + .02, .85); coin(s0('d5') + .75, 12, True); band(s0('d5'), s0('e1') + .1, 126, 2, 1.0, .3, MAJ); [fxp(ding(), s0('d5') + .85, .14)]
# ---- 5. 테라스 ----
sea(s0('e1'), s0('f1'), .22); mus(pad([110, 164.8, 220, 277.2], 4.4, .8), s0('e1'), .4); steps(s0('e1') + .1, 27.1, 2.4, .35); [mus(pluck(f, 1.5, .3), s0('e1') + .3 + i * .55, .3) for i, f in enumerate((440, 554.4, 659.3, 554.4, 440, 659.3, 554.4))]
[fxp(clock(i % 2 == 0), 30.4 + i * .5, .75) for i in range(5)]; [fxp(pop(520), 30.7 + i * .5, .3) for i in range(3)]; fxp(riser(1.6, 300, 420), 30.6, .04); mus(pad([110, 130.8, 164.8, 246.9], 2.1, .4), 32.6, .5); mus(pluck(440, 1.6, .3), 32.62, .3); mus(pluck(392, 1.6, .3), 33.9, .3)
# ---- 6. 밤바다 ----
sea(s0('f1') + .8, s0('f4'), .42, 2.2); [fxp(step(), t, .7) for t in (34.9, 35.1)]; mus(pad([98, 146.8, 196, 246.9], 3.8, .6), s0('f1'), .42); [mus(pluck(f, 1.5, .3), s0('f1') + .2 + i * .52, .28) for i, f in enumerate((392, 493.9, 587.3, 493.9, 392, 587.3))]
mus(pad([130.8, 196, 261.6, 329.6], 2.0, .3), s0('f3'), .45); [mus(pluck(f, 1.2, .35), s0('f3') + .5 + i * .22, .34) for i, f in enumerate((523.3, 587.3, 659.3, 784, 1046.5))]; fxp(bell(1046.5, 1.2), 39.05, .13); mus(riser(1.5, 130.8, 392), 39.2, .3)
band(s0('f4'), s0('f5'), 150, 2, 1.0, .03, MAJ); steps(s0('f4'), s0('f5') - .1, 11, .6); fxp(whoosh(.45), s0('f5') - .3, .8)
mus(pad([196, 261.6, 329.6, 392, 523.3], 2.0, .25), s0('f5'), .7); mus(pad([65.4, 98], 2.0, .2), s0('f5'), .4); [mus(bell(f, 1.6), s0('f5') + .1 + i * .3, .12) for i, f in enumerate((784, 987.8, 1174.7, 1318.5, 1568))]; fxp(air(1.7, 200, 1500), s0('f5'), .3); [fxp(heart(), t, .6) for t in (41.0, 41.85)]
fxp(splash(), s0('f6'), .8); fxp(thud(), s0('f6'), 1.0); fxp(stamp(), s0('f6'), .5)
n = int(3.1 * SR); i0 = int(s0('f7') * SR); dn = lp(noise(3.1), 260) * 1.6; mus(dn[:n] * np.minimum(1, np.minimum(tt(3.1) / .1, (3.1 - tt(3.1)) / .3)), s0('f7') - .1, .5); mus(lp(pad([130.8, 196, 261.6, 329.6, 392], 3.0, .3), 700), s0('f7'), .8); bub(s0('f7'), 24, .3); bub(44.9, 14, .22); [mus(lp(pluck(f, 1.6, .2), 1400), s0('f7') + .4 + i * .42, .4) for i, f in enumerate((261.6, 392, 329.6, 523.3, 392, 659.3))]
fxp(splash(), s0('f8'), .5); fxp(air(.4, 900, 6000), s0('f8') + .25, .3); band(s0('f8') + .4, s0('f9') + .1, 126, 2, 1.0, .3, MAJ); mus(pad([130.8, 196, 261.6, 329.6, 392], 5.0, .3), s0('f8'), .5); [fxp(splash(), t, .13) for t in (47.65, 48.17, 48.69, 49.2)]; laugh(47.2, 520, 6, .13); laugh(48.05, 300, 5, .12); laugh(48.6, 560, 5, .12)
sea(s0('f9') + .6, s0('g1') + 1.2, .3); [mus(pluck(f, 1.6, .3), s0('f9') + .1 + i * .3, .36) for i, f in enumerate((1046.5, 784, 659.3, 523.3, 392))]
# ---- 7. 경찰 ----
steps(s0('g1'), 52.25, 2.4, .45); mus(pad([130.8, 196, 261.6], 1.35, .1), s0('g1'), .4); laugh(51.05, 540, 2, .08); fxp(siren(5.9), 52.25, .12); fxp(stamp(), 52.25, .95); fxp(thud(), 52.25, .8); mus(pad([55, 58.3, 82.4], 6.0, .1), 52.25, .7); [fxp(heart(), t, .7) for t in np.arange(52.8, 56.2, .62)]; steps(s0('g2'), 54.5, 2.0, .75, .5); fxp(whoosh(.25), s0('g3') - .02, .5); fxp(thud(), s0('g3') + .25, .8)
fxp(whoosh(.25), s0('g4') + .05, .5); fxp(beep(980, .12), s0('g4') + .27, .3); draw(56.6, 57.6, 44, 3000, 300, .3); mus(riser(1.35, 392, 98), 56.4, .4); fxp(riser(1.1, 900, 120), 56.55, .16); fxp(stamp(), 57.65, 1.0); fxp(thud(), 57.65, .9); cut(E0 - .12)
# ---- 8. 마무리 ----
t = tt(1.95); mus(pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): fxp(stamp(), E0 + q, g); fxp(thud(), E0 + q, g)
fxp(heart(), E0 + .42, .7); fxp(heart(), E0 + 1.27, .8); cut(E0 + 1.95, .002); q2 = X['lines'][1][1]
mus(pad([65.4, 77.8, 98, 130.8], q2 - 2.0, .5), E0 + 2.2, .6); mus(pad([55, 82.4, 110, 116.5], X['end'] - q2 + .2, .4), E0 + q2 - .1, .6); fxp(siren(5.4), E0 + 2.25, .035); fxp(stamp(), E0 + q2 - .02, .5); [fxp(heart(), E0 + q, .6) for q in (4.0, 5.55, 6.0)]
q = E0 + X['next']; fxp(whoosh(.35), q - .33, .4); fxp(stamp(), q + .02, .8); [fxp(bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate((392, 466.2, 587.3))]; n = int(.35 * SR); [b.__setitem__(slice(-n, None), b[-n:] * np.linspace(1, 0, n)) for b in (B.music, B.sfx)]
[level(B.music, a, b, g, .15) for a, b, g in ((.02, s0('a2') - .16, 1.4), (s0('b1'), s0('c1') - .2, 1.5), (s0('c1'), s0('d1') - .3, 1.5), (s0('d5'), 25.5, 2.3), (s0('f3'), s0('f4') - .15, 1.7), (s0('f4'), s0('f5') - .15, 2.2), (s0('f5'), s0('f6') - .2, 2.1), (s0('f7'), s0('f8') - .2, 1.7), (s0('f8'), s0('g1') - .2, 2.5))]   # 음악이 이끌어야 하는 구간
# ---- 목소리: 배경보다 7dB 넘게 크도록 모자란 줄만 배경을 낮춤 ----
log = []
for l in J['lines']: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at']); log.append((l['at'], l['at'] + len(x) / SR, l['id']))
env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); bed = (B.music * .3 + B.sfx * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
for p, r, id in log:
    i, j, n = int(p * SR), min(B.N, int(r * SR)), int(.06 * SR); d = lev(B.vox[i:j]) - lev(bed[i:j])
    if d < 8: g = 10 ** ((d - 8) / 20); w = np.ones(B.N); w[i:j] = g; a = max(0, i - n); w[a:i] = np.linspace(1, g, i - a); q = min(B.N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
    gap.append((id, round(float(d), 1), round(float(lev(B.vox[i:j]) - lev(bed[i:j])), 1)))
print('목소리-배경(전, 후)', gap); mix = np.tanh((bed + B.vox) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
