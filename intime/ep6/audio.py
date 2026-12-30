# 6편 소리: python3 audio.py out.wav  (시각은 main.js와 같음)
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from score import *
J = json.load(open(here + '/timeline.json')); C = J['scenes']; X = J['ends']; L6 = {l['id']: l for l in J['lines']}; END = C['x'][1]; init(END); s0 = lambda q: C[q][0]; E0 = s0('x')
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
CR = s0('c2') + .6; Qc, Qb, Qr = L6['e1']['caps'][1][1] + .5, s0('e2') + .42, s0('e3') + .42
# ---- 1. 아깝대 ----
fxp(stamp(), 0, .6); mus(pad([55, 82.4, 110, 116.5], 2.5, .05), 0, .55); fxp(bell(196, 1.6), 0, .2); [fxp(heart(), t, .5) for t in (.1, .9)]; fxp(whoosh(.2), s0('a2') - .06, .4); H = s0('a2') + .96; fxp(thud(), H, .9); fxp(tick(700, .09), H, .8); fxp(tick(420, .12), H + .05, .6); cut(H - .02, .02)
[fxp(sum(beep(f, .16) for f in (480, 620)) * .5, s0('a3') + .1 + i * .36, .12) for i in range(3)]; fxp(tick(600, .08), s0('a3') + 1.15, .4); mus(pad([98, 116.5, 146.8, 196], 2.4, .3), s0('a3') + .1, .5); [mus(pluck(f, 1.6, .3), s0('a3') + .9 + i * .3, .35) for i, f in enumerate((392, 370, 293.7))]
# ---- 2. 안 감 ----
steps(s0('b1') + .6, s0('b2') + .02, 2.3, .4); mus(pad([87.3, 130.8, 174.6, 207.7], 2.5, .3), s0('b1'), .45); R = s0('b2'); steps(R + .3, R + 1.12, 5.4, .55); mus(riser(.85, 196, 587), R + .28, .3); fxp(whoosh(.3), R + .95, .4); fxp(stamp(), R + 1.15, .7); mus(pad([130.8, 196, 261.6, 329.6], 1.1, .05), R + 1.15, .7); [mus(bell(f, 1.2), R + 1.15 + i * .07, .2) for i, f in enumerate((659.3, 784, 1046.5))]
[fxp(clock(i % 2 == 0), s0('b3') + i * .39, 1.1) for i in range(8)]; [fxp(tick(1200, .03), s0('b3') + i * .39, .25) for i in range(8)]; mus(pad([110, 130.8, 164.8], 3.1, .1), s0('b3'), .42)
# ---- 3. 은행 털기 ----
d = s0('c2') - s0('c1') + .55; t = tt(d); f = 70 + 20 * np.sin(t * 3.6) + 14 * t; eng = lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 650) * np.minimum(1, (d - t) / .06); eng[int((s0('c2') - s0('c1')) * SR):] *= .35; fxp(eng, s0('c1'), .3); fxp(stamp(), s0('c1'), .6); band(s0('c1'), s0('c2') - .02, 146, 2, 1.0, .03); [fxp(sum(beep(f, .12) for f in (370, 466)) * .5, s0('c1') + 1.7 + j, .16) for j in (0, .17)]
crash(1.25); fxp(thud(), CR, 1.4); fxp(whoosh(.5), CR + .1, .5); t = tt(1.6); fxp((np.sin(2 * np.pi * 1180 * t) * ((t * 9) % 1 < .5)) * np.minimum(1, (1.6 - t) / .1), CR + .75, .07); laugh(CR + 1.0, 540, 5, .12); [fxp(thud(), CR + .75 + i * .22, .3) for i in range(4)]
mus(pad([130.8, 196, 261.6, 329.6, 392], 3.3, .5), s0('c3'), .65); [mus(bell(f, 1.8), s0('c3') + .1 + i * .24, .15) for i, f in enumerate((523.3, 659.3, 784, 987.8, 1174.7, 1318.5, 1568, 1318.5, 1174.7, 1568, 1975))]; fxp(hum(3.3) if 'hum' in globals() else pad([110, 220], 3.3, .3), s0('c3'), .08)
t = tt(1.4); fxp((np.sin(2 * np.pi * 1180 * t) * ((t * 9) % 1 < .5)), s0('c4') + .5, .05); band(s0('c4'), s0('d1'), 146, 2, 1.0, .03, MAJ); [(fxp(whoosh(.2), s0('c4') + i / 2.45 + .05, .3), fxp(tick(900 + i * 120, .07), s0('c4') + (i + 1) / 2.45, .45)) for i in range(4)]
# ---- 4. 다 나눠줌 ----
D1 = s0('d1'); fxp(stamp(), D1, .8); band(D1, s0('d5') + 1.95, 132, 2, 1.1, .05, MAJ); [(fxp(whoosh(.22), D1 + .35 + i * .33, .3), fxp(pop(500 + i * 90), D1 + .72 + i * .33, .45)) for i in range(4)]
for i in range(3): q = s0('d2') + i * .85; fxp(tick(1100, .07), q + .13, .5); draw(q + .14, q + .5, 20, 500, 2400 + i * 300, .22); fxp(bell(1046.5 * (1, 1.26, 1.5)[i], 1.0), q + .5, .3); fxp(ding(), q + .5, .12)
def cheer(t0, d, g): t = tt(d); m = sum(np.sin(2 * np.pi * (f + 9 * np.sin(t * (5 + i))) * t) for i, f in enumerate((262, 311, 349, 415, 466, 523))) / 6; fxp((hp(lp(noise(d), 2200), 500) * 1.3 + m * .35) * np.minimum(1, np.minimum(t / .3, (d - t) / .4)) * (.8 + .2 * np.sin(t * 8)), t0, g)
cheer(D1 + .7, 1.9, .14); fxp(whoosh(.6), s0('d3') + .15, .35); cheer(s0('d3') + .3, 2.2, .06); mus(riser(1.6, 196, 392), s0('d3') + .1, .14)
steps(s0('d4'), s0('d4') + .7, 7, .3); fxp(pop(420), s0('d4') + .72, .7); fxp(step(), s0('d4') + .72, .5); mus(pad([174.6, 220, 261.6, 349.2, 523.3], 4.7, .2), s0('d4') + .7, .6); [mus(pluck(f, 1.3, .35), s0('d4') + .75 + i * .27, .38) for i, f in enumerate((523.3, 659.3, 784, 1046.5, 784, 659.3, 880, 1046.5, 1318.5, 1046.5, 1174.7, 1568))]; laugh(s0('d4') + 1.3, 760, 5, .12); laugh(s0('d4') + 2.0, 300, 4, .11); cheer(s0('d5'), 1.95, .16); fxp(stamp(), s0('d5') + 1.1, .7); [fxp(bell(f, 1.0), s0('d5') + 1.1 + i * .05, .16) for i, f in enumerate((1046.5, 1318.5, 1568))]
# ---- 5. 값이 네 배 ----
cut(s0('e1') - .03); mus(pad([130.8, 164.8, 196], 1.7, .1), s0('e1'), .4); fxp(ding(), s0('e1') + .1, .12)
def flipb(q, f, g=1): [fxp(tick(1500 - i * 130, .03), q + i * .04, .4) for i in range(7)]; fxp(stamp(), q + .3, .8 * g); fxp(thud(), q + .3, .7 * g); mus(pad([f, f * 1.059, f * 1.5], 1.0, .02), q + .3, .6); fxp(beep(220, .16), q + .5, .2)
flipb(Qc, 98); flipb(Qb - .04, 92.5, 1.1); flipb(Qr - .04, 87.3, 1.2); [fxp(clock(i % 2 == 0), s0('e2') + i * .25, .8) for i in range(6)]; [fxp(beep(196, .14), Qr + .5 + i * .2, .2) for i in range(2)]
steps(s0('e4'), s0('f1') - .05, 9, .38); draw(s0('e4') + .1, s0('e4') + 2.0, 40, 2600, 400, .16); mus(pad([73.4, 87.3, 110], 2.5, .1), s0('e4'), .55); mus(riser(2.3, 392, 98), s0('e4') + .1, .25); [fxp(heart(), s0('e4') + .2 + i * .5, .5) for i in range(5)]
# ---- 6. 그 남자 말 ----
cut(s0('f1') - .02); mus(pad([98, 146.8, 185, 220], 4.4, .5), s0('f1'), .42); [mus(pluck(f, 1.8, .3), s0('f1') + .15 + i * .55, .3) for i, f in enumerate((370, 440, 587.3, 440, 370, 293.7, 370))]; [fxp(tick(1700 + i * 90, .05), s0('f2') + .08 + i * .07, .22) for i in range(6)]; G = L6['f3']['at'] - .25; fxp(whoosh(.35), G - .3, .5)
[(fxp(whoosh(.16), G + .02 + i * .3, .3), fxp(tick(520 - i * 40, .08), G + .12 + i * .3, .5), fxp(lp(noise(.35), 2500) * np.exp(-tt(.35) * 9), G + .16 + i * .3, .3)) for i in range(5)]; mus(pad([55, 58.3, 82.4], 2.6, .2), G, .6); fxp(stamp(), G + 1.75, .7); fxp(heart(), G + 2.0, .7)
# ---- 7. 실비아가 말함 ----
mus(pad([73.4, 110, 146.8, 174.6], 2.7, .4), s0('g1'), .5); [mus(bell(f, 2.0), s0('g1') + .1 + i * .4, .1) for i, f in enumerate((587.3, 698.5, 880, 1174.7))]; fxp(whoosh(.3), s0('g1') + .75, .3); [fxp(heart(), t, .55) for t in np.arange(s0('g1') + .4, E0 - .3, .62)]; mus(riser(2.2, 73.4, 220), E0 - 2.3, .3); cut(E0 - .1)
# ---- 8. 마무리 ----
t = tt(1.95); mus(pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): fxp(stamp(), E0 + q, g); fxp(thud(), E0 + q, g)
fxp(heart(), E0 + .42, .7); fxp(heart(), E0 + 1.27, .8); cut(E0 + 1.95, .002); q2 = X['lines'][1][1]
mus(pad([65.4, 77.8, 98, 130.8], q2 - 2.0, .5), E0 + 2.2, .6); mus(pad([55, 82.4, 110, 116.5], X['end'] - q2 + .2, .4), E0 + q2 - .1, .6); fxp(stamp(), E0 + q2 - .02, .5); [fxp(clock(i % 2 == 0), E0 + 2.3 + i * .5, .7) for i in range(8)]
q = E0 + X['next']; fxp(whoosh(.35), q - .33, .4); fxp(stamp(), q + .02, .8); [fxp(bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate((392, 466.2, 587.3))]; n = int(.35 * SR); [b.__setitem__(slice(-n, None), b[-n:] * np.linspace(1, 0, n)) for b in (B.music, B.sfx)]
[level(B.music, a, b, g, .15) for a, b, g in ((s0('c1'), CR - .1, 1.7), (s0('c3') + .1, s0('d1') - .1, 1.8), (D1, s0('d4'), 2.0), (s0('d4') + .7, s0('d5') + 1.9, 2.2))]   # 음악이 이끌어야 하는 구간
# ---- 목소리: 배경보다 7dB 넘게 크도록 모자란 줄만 배경을 낮춤 ----
log = []
for l in J['lines']: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at']); log.append((l['at'], l['at'] + len(x) / SR, l['id']))
env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); bed = (B.music * .3 + B.sfx * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
for p, r, id in log:
    i, j, n = int(p * SR), min(B.N, int(r * SR)), int(.06 * SR); d = lev(B.vox[i:j]) - lev(bed[i:j])
    if d < 8: g = 10 ** ((d - 8) / 20); w = np.ones(B.N); w[i:j] = g; a = max(0, i - n); w[a:i] = np.linspace(1, g, i - a); q = min(B.N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
    gap.append((id, round(float(d), 1), round(float(lev(B.vox[i:j]) - lev(bed[i:j])), 1)))
print('목소리-배경(전, 후)', gap); mix = np.tanh((bed + B.vox) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
