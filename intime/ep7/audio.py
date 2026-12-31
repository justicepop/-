# 7편 소리: python3 audio.py out.wav  (시각은 main.js와 같음)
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
def flop(t, g=.6): fxp(step(), t, g); fxp(pop(rng.uniform(300, 420)), t, g * .3)
def cheer(t0, d, g): t = tt(d); m = sum(np.sin(2 * np.pi * (f + 9 * np.sin(t * (5 + i))) * t) for i, f in enumerate((262, 311, 349, 415, 466, 523))) / 6; fxp((hp(lp(noise(d), 2200), 500) * 1.3 + m * .35) * np.minimum(1, np.minimum(t / .3, (d - t) / .4)) * (.8 + .2 * np.sin(t * 8)), t0, g)

# ---- 1. 정문 ----
fxp(stamp(), 0, .5); mus(pad([110, 130.8, 164.8], 2.9, .1), 0, .3); [mus(pluck(f, .5, .02), .1 + i * .3, .75) for i, f in enumerate((220, 0, 261.6, 220, 0, 329.6, 311.1, 293.7, 0, 261.6, 246.9, 220, 0, 207.7, 220, 261.6, 329.6, 440, 0, 392)) if f]; [fxp(step(), .1 + i * .3, .12) for i in range(18)]; fxp(whoosh(.5), .5, .25)
A = s0('a2'); fxp(whoosh(.2), A, .45); fxp(stamp(), A + .15, .6); fxp(whoosh(.25), A + .72, .4); fxp(pop(520), A + 1.0, .5); fxp(tick(1500, .05), A + 1.05, .5); mus(bell(1046.5, 1.2), A + 1.05, .22); flop(A + 1.3); fxp(whoosh(.18), A + 1.5, .4); fxp(step(), A + 1.68, .8); fxp(step(), A + 1.73, .6); fxp(lp(noise(.9), 400) * np.sin(np.pi * tt(.9) / .9), A + 1.75, .7); steps(A + 2.35, s0('b0') - .02, 5, .4)
# ---- 2. 금고 ----
O = s0('b3'); mus(pad([73.4, 87.3, 110], O - s0('b0'), .15), s0('b0'), .45); [fxp(clock(i % 2 == 0), s0('b0') + i * .5, .9) for i in range(int((O - s0('b0')) / .5))]; fxp(whoosh(.2), s0('b0') + .3, .35); fxp(flop(s0('b0') + .85) or pop(300), s0('b0') + .85, .3)
[(fxp(beep(520 + i * 60, .1), s0('b1') + .45 + i * .4, .28), fxp(tick(900, .05), s0('b1') + .45 + i * .4, .6)) for i in range(6)]; [fxp(ding(), s0('b1') + 2.82 + i * .1, .2) for i in range(2)]; fxp(stamp(), s0('b2'), .6); [fxp(heart(), s0('b2') + .15 + i * .55, .6) for i in range(5)]; mus(riser(2.6, 110, 440), s0('b2') + .2, .22)
cut(O - .03); draw(O + .02, O + .9, 16, 500, 1100, .35); fxp(thud(), O + .35, 1.0); t = tt(.9); fxp(lp(noise(.9), 260) * 2 * np.sin(np.pi * t / .9), O + .35, .8); mus(riser(1.2, 196, 784), O + .35, .3); U = O + 1.55; fxp(stamp(), U, .9); mus(pad([130.8, 196, 261.6, 329.6, 392], 1.4, .03), U, .75); [mus(bell(f, 1.4), U + i * .08, .18) for i, f in enumerate((784, 987.8, 1174.7, 1568, 1975))]; laugh(U + .3, 700, 5, .12); laugh(U + .5, 420, 4, .1)
# ---- 3. 풀어버림 ----
K = s0('c1'); mus(riser(s0('c2') + .2 - K, 131, 523), K, .3); [fxp(tick(300, .1), K + .1 + i * (.24 - i * .012), .5) for i in range(9)]; fxp(whoosh(.4), K + .3, .4); P0 = s0('c2') + .22; cut(P0 - .06); fxp(thud(), P0, 1.5); fxp(np.tanh(lp(noise(1.2), 3500) * np.exp(-tt(1.2) * 4) * 2), P0, .55); [mus(bell(rng.choice([1046.5, 1318.5, 1568, 1975, 2093]), 1.1), P0 + .15 + i * .085, .1) for i in range(30)]; mus(pad([130.8, 196, 261.6, 329.6, 523.3], 3.2, .05), P0, .8); cheer(P0 + .3, 2.8, .14); draw(P0 + .2, P0 + 2.5, 40, 2600, 700, .13); fxp(ding(), P0 + 2.5, .25)
# ---- 4. 아무도 출근을 안 함: 기계 소리만 → 멈춤 → 음악 제일 크게 ----
D1 = s0('d1'); D3 = s0('d3'); cut(D1 - .03); Hm = D3 - D1 - .1; t = tt(Hm); sp = np.where(t < 1.5, 1, np.exp(-np.clip(t - 1.5, 0, 9) * 2.2)); ph = np.cumsum(sp) / SR; fxp(lp(np.tanh(2 * np.sin(2 * np.pi * 58 * ph)), 400) * sp, D1, .35); fxp(lp(noise(Hm), 700) * (.5 + .5 * np.sin(2 * np.pi * 2.2 * ph)) * sp, D1, .5); [fxp(tick(700, .06), D1 + i * .45, .35) for i in range(4)]
t = tt(1.5); fxp(np.sign(np.sin(2 * np.pi * 11 * t)) * 0 + np.sin(2 * np.pi * 1320 * t) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 14 * t))) * np.exp(-t * 1.6), D1 + .45, .16); fxp(thud(), D1 + 1.6, .7); [fxp(beep(196, .22), D1 + 1.42 + i * .5, .28) for i in range(4)]
band(D3, s0('e1') - .05, 104, 2, 1.25, .05, MAJ); mus(pad([174.6, 220, 261.6, 349.2, 440], 6.4, .15), D3, .75); mus(pad([196, 246.9, 293.7, 392, 493.9], 6.8, .15), D3 + 6.3, .75); [mus(bell(f, 1.6), D3 + .1 + i * .577, .22) for i, f in enumerate((698.5, 880, 1046.5, 1396.9, 1318.5, 1046.5, 880, 1046.5, 1174.7, 1046.5, 880, 784, 987.8, 1174.7, 1568, 1480, 1174.7, 987.8, 1174.7, 1568, 1975))]; fxp(stamp(), D3, .8)
[fxp(step(), D3 + i * .577, .22) for i in range(6)]; [fxp(whoosh(.18), s0(q) - .05, .25) for q in ('d4', 'd5', 'd6', 'd7')]; [fxp(tick(1500 - i * 130, .03), s0('d4') + .45 + i * .04, .35) for i in range(7)]; fxp(pop(620), s0('d4') + .8, .5); laugh(s0('d4') + 1.0, 330, 4, .1); laugh(s0('d5') + .4, 780, 6, .13); laugh(s0('d6') + 1.2, 460, 4, .1); [fxp(ding(), s0('d5') + .1 + i * .7, .03) for i in range(2)]; cheer(s0('d7') + .1, 2.4, .05)
# ---- 5. 한 사람만 뜀 ----
E1 = s0('e1'); cut(E1 - .02); fxp(siren(3.5), E1, .07); fxp(stamp(), E1, .7); steps(E1, s0('e2'), 5.6, .6); band(E1, s0('f1') + .3, 150, 2, .8, .05); mus(pad([73.4, 87.3, 110], 5.5, .1), E1, .4); [fxp(hp(lp(noise(.16), 2400), 500) * np.sin(np.pi * tt(.16) / .16), E1 + .2 + i * .36, .35) for i in range(9)]
steps(s0('e2'), s0('f1'), 5.6, .3); fxp(tick(600, .09), s0('e2') + 1.0, .7); fxp(stamp(), s0('e2') + 1.0, .5)
# ---- 6. 까먹은 하루치 ----
F1 = s0('f1'); F2 = s0('f2'); F3 = s0('f3'); steps(F1, F2 + .2, 5.6, .55); [fxp(hp(lp(noise(.3), 2200), 400) * np.sin(np.pi * tt(.3) / .3), F1 + .5 + i * .57, .3) for i in range(6)]; [fxp(tick(3200 + i * 300, .06), F1 + .6 + i * .09, .4) for i in range(5)]; band(F1 + .3, F2 - .02, 150, 2, .8, .03); mus(pad([55, 58.3, 82.4], F3 - F2, .1), F2, .6); fxp(stamp(), F2 + .5, .6); fxp(step(), F2 + .22, .9); [(fxp(clock(i % 2 == 0), F2 + i * .62, 1.2), fxp(beep(880, .1), F2 + i * .62, .22)) for i in range(5)]; [fxp(heart(), F2 + .3 + i * .62, .7) for i in range(4)]; mus(riser(2.7, 98, 392), F2 + .15, .28)
cut(F3 - .01, .005); fxp(beep(440, .5), F3 + .02, .3); fxp(thud(), F3 + 1.2, .8); fxp(tick(420, .08), F3 + 1.22, .5); fxp(lp(noise(5.2), 700) * (.6 + .4 * np.sin(tt(5.2) * 1.7)) * np.minimum(1, tt(5.2) / .8), F3 + .5, .2)
# ---- 7. 끝난 줄 알았음 ----
G1 = s0('g1'); [fxp(tick(380, .05), G1 + .15 + i * 1.257, .2) for i in range(2)]; mus(pad([174.6, 220, 261.6, 349.2], 2.3, .3), G1, .5); [mus(pluck(f, 1.2, .3), G1 + .4 + i * .3, .4) for i, f in enumerate((523.3, 659.3, 784, 1046.5, 784, 659.3))]; laugh(G1 + .75, 460, 4, .1); laugh(G1 + .9, 720, 4, .1); mus(riser(.75, 392, 98), G1 + 2.35, .3); cut(E0 - .06)

# ---- 8. 마무리 ----
t = tt(1.95); mus(pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): fxp(stamp(), E0 + q, g); fxp(thud(), E0 + q, g)
fxp(heart(), E0 + .42, .7); fxp(heart(), E0 + 1.27, .8); cut(E0 + 1.95, .002); q2 = X['lines'][1][1]
mus(pad([65.4, 77.8, 98, 130.8], q2 - 2.0, .5), E0 + 2.2, .6); mus(pad([55, 82.4, 110, 116.5], X['end'] - q2 + .2, .4), E0 + q2 - .1, .6); fxp(stamp(), E0 + q2 - .02, .5); [fxp(clock(i % 2 == 0), E0 + 2.3 + i * .5, .7) for i in range(8)]
q = E0 + X['next']; fxp(whoosh(.35), q - .33, .4); fxp(stamp(), q + .02, .8); [fxp(bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate((392, 466.2, 587.3))]; n = int(.35 * SR); [b.__setitem__(slice(-n, None), b[-n:] * np.linspace(1, 0, n)) for b in (B.music, B.sfx)]
[level(B.music, a, b, g, .15) for a, b, g in ((U, s0('c1') - .1, 1.7), (P0 + .1, D1 - .1, 1.8), (D3 + .05, E1 - .06, 2.5))]   # 하이라이트가 제일 큼
# ---- 목소리: 배경보다 7dB 넘게 크도록 모자란 줄만 배경을 낮춤 ----
log = []
for l in J['lines']: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at']); log.append((l['at'], l['at'] + len(x) / SR, l['id']))
env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); bed = (B.music * .3 + B.sfx * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
for p, r, id in log:
    i, j, n = int(p * SR), min(B.N, int(r * SR)), int(.06 * SR); d = lev(B.vox[i:j]) - lev(bed[i:j])
    if d < 8: g = 10 ** ((d - 8) / 20); w = np.ones(B.N); w[i:j] = g; a = max(0, i - n); w[a:i] = np.linspace(1, g, i - a); q = min(B.N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
    gap.append((id, round(float(d), 1), round(float(lev(B.vox[i:j]) - lev(bed[i:j])), 1)))
print('목소리-배경(전, 후)', gap); mix = np.tanh((bed + B.vox) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
