# 8편 소리: python3 audio.py out.wav  (시각은 main.js와 같음)
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from score import *
J = json.load(open(here + '/timeline.json')); C = J['scenes']; L6 = {l['id']: l for l in J['lines']}; END = C['x'][1]; init(END); s0 = lambda q: C[q][0]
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

def dash(q, r=5.6, g=.5): steps(s0(q), C[q][1], r, g)
# ---- 1. 차에 있음 ----
fxp(stamp(), 0, .7); mus(pad([73.4, 87.3, 110], 4.4, .05), 0, .55); [fxp(clock(i % 2 == 0), i * .5, 1.0) for i in range(9)]; fxp(whoosh(.25), .72, .45); fxp(tick(600, .09), .8, .7); fxp(siren(4.4), 0, .035)
q = s0('a2'); fxp(stamp(), q, .8); mus(pad([146.8, 220, 293.7, 370], 1.8, .05), q, .5); [mus(bell(f, 1.3), q + .05 + i * .1, .16) for i, f in enumerate((880, 1108.7, 1318.5, 1760))]
# ---- 2. 20초 ----
q = s0('b1'); cut(q - .02); band(q, s0('b4') + .95, 156, 2, .95, .03); mus(pad([73.4, 87.3, 110], s0('b4') + .9 - q, .1), q, .5); [dash(k_, 5.8, .5) for k_ in ('b1', 'b2')]; steps(s0('b3'), s0('b3') + .8, 6, .6); [fxp(beep(880, .08), q + i * .92, .12) for i in range(8)]
fxp(whoosh(.3), s0('b2') + .75, .5); fxp(tick(420, .1), s0('b2') + .95, .6); fxp(lp(noise(.5), 3000) * np.exp(-tt(.5) * 6), s0('b3') + .62, .8); fxp(pop(520), s0('b3') + .97, .8); fxp(whoosh(.3), s0('b3') + 1.12, .5)
F = s0('b4') + 1.0; mus(riser(.95, 220, 880), F - .95, .3); cut(F - .03); fxp(thud(), F, 1.0); fxp(stamp(), F, .8); mus(pad([146.8, 220, 293.7, 370, 440], 1.1, .02), F, .8); [mus(bell(f, 1.2), F + i * .07, .2) for i, f in enumerate((880, 1108.7, 1318.5, 1760, 2217))]
# ---- 3. 9초 ----
q = s0('c1'); cut(q - .02); fxp(stamp(), q, .8); band(q, s0('c3') - .02, 168, 2, .95, .03); mus(pad([69.3, 82.4, 103.8], s0('c3') - q, .1), q, .55); dash('c1', 5, .5); dash('c2', 6.2, .6); [fxp(heart(), q + .1 + i * .6, .6) for i in range(8)]; [fxp(beep(988, .08), q + i * .92, .14) for i in range(6)]; fxp(lp(noise(.4), 1600) * np.exp(-tt(.4) * 8), q + 1.6, .8)
q = s0('c3'); cut(q - .01); fxp(thud(), q, .9); mus(pad([110, 130.8, 164.8, 220], 2.9, .3), q, .5); [mus(pluck(f, 1.6, .3), q + .2 + i * .62, .6) for i, f in enumerate((659.3, 523.3, 440, 329.6))]; fxp(lp(noise(2.9), 500) * .8, q, .25)   # 엄마 때: 느린 가락
q = s0('c4'); cut(q - .01); fxp(stamp(), q, .9); mus(riser(2.9, 110, 880), q, .4); [fxp(kick(), q + i * .3, .9) for i in range(7)]; dash('c4', 4.6, .5); fxp(heart(), q + .5, .8); fxp(heart(), q + 1.4, .9)
q = s0('c5') + 1.0; cut(q); fxp(heart(), q + .1, 1.1); fxp(clock(True), q + .55, 1.3)
Q = s0('c6') + .1; cut(Q - .02); fxp(thud(), Q, 1.5); fxp(stamp(), Q, 1.0); fxp(np.tanh(lp(noise(1.2), 3500) * np.exp(-tt(1.2) * 4) * 2), Q, .4)   # 닿음: 제일 큰 소리
mus(pad([146.8, 220, 293.7, 370, 587.3], 2.2, .02), Q, 1.0); band(Q, s0('d1') - .05, 104, 2, 1.2, .05, MAJ); mus(pad([196, 246.9, 293.7, 392, 493.9], 4.4, .2), Q + 2.0, .8); [mus(bell(f, 1.6), Q + .1 + i * .288, .2) for i, f in enumerate((1174.7, 1480, 1760, 2349, 1760, 1480, 1174.7, 1568, 1975, 2349, 1975, 1568, 1174.7, 1480, 1760, 2349))]; draw(Q + .1, Q + 1.1, 24, 900, 2600, .16)
fxp(whoosh(.25), s0('c7') - .05, .5); fxp(thud(), s0('c7') + .22, .7); laugh(s0('c7') + .5, 460, 5, .12); laugh(s0('c7') + .7, 740, 5, .12); fxp(lp(noise(.5), 900) * np.exp(-tt(.5) * 7), s0('c8'), .9); laugh(s0('c8') + 1.0, 740, 4, .1)
# ---- 4, 5. 그 뒤로, 더 큰 은행 ----
q = s0('d1'); band(q, s0('e1') - .05, 104, 2, 1.1, .05, MAJ); mus(pad([174.6, 220, 261.6, 349.2], 4.0, .15), q, .7); [mus(bell(f, 1.5), q + .1 + i * .577, .2) for i, f in enumerate((698.5, 880, 1046.5, 1396.9, 1318.5, 1046.5, 880))]; fxp(pop(420), q + .3, .6); fxp(ding(), q + .7, .15); [fxp(step(), q + i * .29, .2) for i in range(13)]
q = s0('e1'); Z = L6['e2']['at']; cut(q - .02); fxp(stamp(), q, .6); mus(pad([110, 130.8, 164.8], Z - q, .1), q, .4); [mus(pluck(f, .5, .02), q + .05 + i * .3, .8) for i, f in enumerate((220, 0, 261.6, 220, 0, 329.6, 311.1, 293.7, 0, 261.6, 246.9, 220, 261.6, 329.6)) if f]; [fxp(step(), q + .1 + i * .3, .2) for i in range(8)]; fxp(whoosh(.25), s0('e2') + .1, .5); fxp(thud(), s0('e2') + .42, .6); laugh(s0('e2') + .85, 460, 2, .1)
fxp(thud(), Z, 1.1); fxp(stamp(), Z, 1.0); mus(pad([110, 164.8, 220, 277.2, 329.6], 1.8, .02) * np.exp(-tt(1.8) * .8), Z, .9); mus(bell(880, 2), Z, .25)
# ---- 6. 어두운 방: 음악 없이 ----
q = s0('f0'); cut(q - .02); d = C['x'][0] - q; fxp(lp(noise(d), 260) * np.minimum(1, tt(d) / .8), q, .16); [fxp(clock(i % 2 == 0), q + .7 + i, .28) for i in range(int(d - .7))]; [fxp(tick(1800, .02), q + x, .4) for x in (1.05, 1.16, 1.42, 1.52)]; fxp(beep(330, .16) * np.linspace(1, 0, int(.16 * SR)), q + 1.6, .2)
P = s0('f1') + .55; bz = tt(.4); fxp(np.tanh(3 * np.sin(2 * np.pi * 150 * bz)) * np.minimum(1, np.minimum(bz / .02, (.4 - bz) / .05)), P, .22); [mus(bell(f, 1.2), P + .02 + i * .12, .3) for i, f in enumerate((1318.5, 1760))]
mus(pad([220, 277.2, 329.6], 5.6, 1.5), s0('f2'), .2); cut(C['x'][0], .01)
[level(B.music, a, b, g, .1) for a, b, g in ((Q, s0('d1') - .1, 2.4), (s0('d1'), s0('e1') - .1, 1.5))]
# ---- 목소리: 배경보다 7dB 넘게 크도록 모자란 줄만 배경을 낮춤 ----
log = []
for l in J['lines']: w = wave.open(f"{here}/voice/{l['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; put(B.vox, x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)), l['at']); log.append((l['at'], l['at'] + len(x) / SR, l['id']))
env = np.clip(lp(np.abs(B.vox), 6) / .05, 0, 1); bed = (B.music * .3 + B.sfx * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
for p, r, id in log:
    i, j, n = int(p * SR), min(B.N, int(r * SR)), int(.06 * SR); d = lev(B.vox[i:j]) - lev(bed[i:j])
    if d < 8: g = 10 ** ((d - 8) / 20); w = np.ones(B.N); w[i:j] = g; a = max(0, i - n); w[a:i] = np.linspace(1, g, i - a); q = min(B.N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
    gap.append((id, round(float(d), 1), round(float(lev(B.vox[i:j]) - lev(bed[i:j])), 1)))
print('목소리-배경(전, 후)', gap); mix = np.tanh((bed + B.vox) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); w = wave.open(sys.argv[1], 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
