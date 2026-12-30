# 3편 소리: python3 audio.py out.wav  (시각은 main.js의 T와 같음)
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from score import *
J = json.load(open(here + '/timeline.json')); C = J['scenes']; L = {l['id']: l for l in J['lines']}; init(max(v[1] for v in C.values())); s0 = lambda q: C[q][0]
OPEN, SLAM, PASS, DOORS, SHUT, DROP, NINE, HOLD, FREEZE, ZERO, LAND, RISE, BLACK = 5.55, 7.42, 8.55, 15.35, 18.42, 19.75, 26, 34, 39.2, 40.2, 44.6, 54.35, 59.55
def breath(t0, t1, r, g): # 가쁜 숨: 들이쉬고 내쉬고
    for i, t in enumerate(np.arange(t0, t1 - .2, .5 / r)): d = .42 / r; fxp(air(d, 700 if i % 2 else 1300, 2600 if i % 2 else 5200) * (1.2 if i % 2 else .8), t, g)
def engine(d, f0, f1): t = tt(d); f = np.linspace(f0, f1, len(t)); return lp(2 * ((np.cumsum(f) / SR) % 1) - 1 + .6 * noise(d), 420) * np.minimum(1, np.minimum(t / .3, (d - t) / .3))
def horn(f, d): t = tt(d); return sum(lp(np.sign(np.sin(2 * np.pi * q * t)), 1800) for q in (f, f * 1.26)) * np.minimum(1, np.minimum(t / .02, (d - t) / .08)) * .5
def riser(d, f0, f1): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * (t / d) ** 1.6
# ---- 음악 ----
band(.02, s0('b1') + .05, 138, 1, .95, .05); mus(pad([110, 130.8, 164.8], 5.3, .1), 0, .5); [mus(tom(), t, .4) for t in np.arange(0, 5, 60 / 138 * 2)]
band(s0('b1') + .05, SLAM, 138, 0, .7, .03, thin=1); mus(pad([98, 116.5, 146.8], 2.6), s0('b1'), .5); mus(pad([65.4, 69.3, 98], 2.6), SLAM, .55); band(s0('b2'), s0('b3'), 138, 1, .75, .05); band(s0('b3'), s0('c1') - .1, 69, 0, .8, .5, thin=1); mus(pad([87.3, 130.8, 155.6, 207.7], 3.0), s0('b3'), .45)
band(s0('c1'), DOORS + .1, 84, 0, .85, .3, MAJ); mus(pad([130.8, 196, 261.6, 329.6], 3.7), s0('c1'), .34)                               # 기다림만 따뜻함. 버스 문이 열리면 음악이 사라짐
mus(pad([55, 82.4], 5.0, 1.2), s0('d1') - .4, .5); band(s0('d2'), NINE, 150, 1, .95, .04); mus(pad([110, 164.8, 220, 261.6], NINE - s0('d2') + .2), s0('d2'), .5); [mus(tom(), t, .5) for t in np.arange(s0('d2'), NINE, .4)]
band(NINE, HOLD, 160, 2, .9, .02); mus(pad([110, 130.8, 164.8, 220], 8.2), NINE, .5); mus(riser(8, 110, 440), NINE, .34); [mus(tom(), t, .45 + .02 * i) for i, t in enumerate(np.arange(NINE, HOLD, .375))]
mus(pad([220, 329.6, 440, 554.4, 659.3], 5.4, .5), HOLD, .5); mus(pad([110, 164.8], 5.4, .3), HOLD, .5); [mus(pluck(f, 1.6, .3), HOLD + .2 + i * .55, .3) for i, f in enumerate([659.3, 554.4, 440, 659.3, 554.4, 440, 329.6, 440])]  # 느린 화면
n0, n1 = int(FREEZE * SR), int((FREEZE + .1) * SR); B.music[n0:n1] *= np.linspace(1, 0, n1 - n0); B.music[n1:] = 0
mus(pad([55, 82.4, 110], 4.2, 1.0), s0('i1') + .2, .6); mus(pad([110, 164.8, 220, 246.9], 4.0, .8), s0('i2') - .1, .55); mus(riser(3.6, 82.4, 164.8), s0('i2'), .3); [mus(tom(), t, .4 + .06 * i) for i, t in enumerate(np.arange(s0('i2') + .05, BLACK, .5))]
def level(t0, t1, g): # 구간 음량. 앞뒤 0.2초는 부드럽게
    e = np.ones(B.N); a, b, r = int(t0 * SR), int(t1 * SR), int(.2 * SR); e[a:b] = g; e[a - r:a] = np.linspace(1, g, r); e[b:b + r] = np.linspace(g, 1, r); B.music *= e; B.sfx *= e
_heart = heart
def heart(): x = _heart(); return x + .22 * hp(lp(np.tanh(5 * x), 1100), 350) # 휴대폰 스피커에서도 들리게 중역을 섞음
# ---- 효과음 ----
fxp(stamp(), 0, .6); steps(.05, s0('b1'), 5.4, .62); breath(.1, s0('b1'), 1.35, .42); [fxp(clock(i % 2 == 0), i, .7) for i in range(1, 5)]; fxp(whoosh(.25), s0('a2') - .15, .4); fxp(thud(), 3.9, .55); fxp(air(5, 200, 900), 0, .22)
[fxp(thud(), t, g) for t, g in ((5.03, .75), (5.2, .7), (5.37, .28))]; t = tt(.4); fxp(hp(lp(2 * ((np.cumsum(180 + 60 * t) / SR) % 1) - 1, 1500), 260) * np.sin(np.pi * t / .4) ** 2, OPEN, .22); breath(5.7, SLAM - .1, 1.2, .26); fxp(stamp(), SLAM, 1.05); fxp(thud(), SLAM, 1.0); fxp(air(.4, 90, 700), SLAM + .02, .5)
fxp(engine(1.5, 60, 96) * np.concatenate([np.linspace(.15, 1, int(.85 * SR)), np.linspace(1, .05, int(1.5 * SR) - int(.85 * SR))]), s0('b2') + .02, .66); fxp(horn(392, .5), PASS - .32, .24); fxp(air(.55, 300, 5000), PASS - .15, .7); fxp(horn(349, .35), PASS + .22, .1)
[fxp(beep(3100, .05), 9.62 + i * .13, .1) for i in range(4)]; breath(9.5, 11.6, 1.0, .26); steps(11.1, s0('c1'), 5, .28, .3); fxp(whoosh(.2), s0('b3') - .1, .3)
fxp(air(2.9, 150, 700), s0('c1'), .2); [fxp(tick(3900, .03), t + j * .06, .05) for t in (12.5, 13.3, 14.1) for j in range(3)]
fxp(engine(.95, 78, 40), s0('c2') - .3, .8); fxp(air(.7, 1500, 7000), DOORS - .15, .6); fxp(thud(), DOORS + .14, .35); steps(DOORS + .3, 17.2, 3.4, .42); fxp(engine(3.0, 40, 40), 15.5, .1)
fxp(air(.6, 1500, 7000), SHUT - .02, .55); fxp(thud(), SHUT + .33, .7); fxp(engine(1.7, 42, 80) * np.linspace(1, .1, int(1.7 * SR)), SHUT + .4, .4)
fxp(air(1.6, 150, 600), s0('d1'), .2); fxp(heart(), DROP, 1.0); fxp(heart(), DROP + .42, 1.15); fxp(air(.3, 800, 5000), 20.15, .4); fxp(whoosh(.3), s0('d2') - .2, .7)
steps(s0('d2'), NINE, 6, .62); breath(s0('d2') + .1, NINE, 1.5, .34); [fxp(heart(), t, .8) for t in np.arange(s0('d2') + .1, NINE, .5)]; fxp(air(1.0, 250, 4000), 21.1, .55); fxp(whoosh(.25), s0('d3') - .12, .45)
[fxp(clock(i % 2 == 0), NINE + i, 1.25) for i in range(9)]; [fxp(bell(1760, .3), NINE + i, .05 + .008 * i) for i in range(9)]; steps(NINE, HOLD, 6, .5); breath(NINE, HOLD, 1.6, .3)
x = NINE + .25; q = .46
while x < HOLD: fxp(heart(), x, .95); x += q; q = max(.27, q * .97)
[fxp(whoosh(.16), s0(e) - .1, .4) for e in ('e2', 'e3', 'e4', 'e5', 'e6', 'e7')]; fxp(whoosh(.7), HOLD - .45, .6)
[fxp(heart(), t, .9 + .06 * i) for i, t in enumerate((34.5, 35.4, 36.3, 37.25, 38.2, 39.1))]; fxp(air(5.2, 120, 800), HOLD, .32)                                      # 느려진 심장. 손끝에서 뚝
level(20.4, 25.8, .66); level(26.05, HOLD, .8); e_ = np.ones(B.N); i0, i1 = int(NINE * SR), int(HOLD * SR); e_[i0:i1] = np.linspace(.62, 1, i1 - i0); B.music *= e_; B.sfx *= e_  # 아홉 초 동안 점점 커짐
fxp(tick(900, .06), ZERO, .7); fxp(clock(False), ZERO, .9)
[b.__setitem__(slice(int((ZERO + .18) * SR), int(s0('h1') * SR)), 0) for b in (B.music, B.sfx)]                                                                           # 완전한 무음
[fxp(clock(i % 2 == 0), i, 1.5 if i < 54 else 1.0) for i in range(47, 57)]; fxp(air(8, 90, 400), s0('h1'), .1)
fxp(air(.3, 300, 2500), RISE, .5); fxp(thud(), RISE + .1, .4); fxp(step(), RISE + .5, .9); fxp(whoosh(.3), s0('i2') - .2, .4); steps(s0('i2') + .1, BLACK, 2.1, .7); fxp(air(3.8, 150, 1400), s0('i2'), .34); fxp(bell(130.8, 3.2), s0('i2') + .1, .35); fxp(whoosh(.2), s0('i3') - .12, .35); fxp(whoosh(.45), BLACK - .46, .5)
level(.24, 2.1, .4); level(13.6, 14.55, .55); level(20.72, 21.95, .5); level(23.4, 24.9, .78) # 목소리가 묻히지 않게
cutoff(BLACK); lines = [l for l in J['lines'] if os.path.exists(f"{here}/voice/{l['id']}.wav")]; print('목소리', len(lines), '/', len(J['lines'])); finish(here, lines, sys.argv[1])
