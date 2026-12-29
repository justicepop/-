# 2편 소리: python3 audio.py out.wav  (시각은 main.js의 T와 같음)
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../src')
from score import *
J = json.load(open(here + '/timeline.json')); C = J['scenes']; L = {l['id']: l for l in J['lines']}; init(max(v[1] for v in C.values())); s0 = lambda q: C[q][0]
FIVE = L['b1']['caps'][1][1] + .35; DEAL, GRAB, WALK2, PAY, SIP, FLIP, DENY, ARM, BLACK = 13.0, 16.25, 23.75, 26.5, 26.95, 40.1, 42.35, 46.05, 56.9; STOPS = L['f2']['caps'][1][1] - .08; HALF = L['h2']['at']
# ---- 음악 ----
band(.1, s0('b1') + .05, 84, 0, .9, .3, MAJ); mus(pad([130.8, 196, 261.6], 5.2), 0, .28)                       # 어리둥절한 아침
band(s0('b1') + .1, FIVE, 60, 0, .85, .1); mus(pad([110, 164.8, 220, 277.2], FIVE - s0('b1') + .3), s0('b1'), .42); band(FIVE + .4, s0('c1') + .1, 56, 0, .5, .6, thin=1); mus(pad([110, 164.8, 220], 4.4, .3), FIVE + .1, .3)  # 5분만 남자 얇아짐
mus(pad([98, 146.8, 196], 3.0), s0('c1') - .3, .38); band(DEAL - .1, GRAB, 92, 0, .9, .15, MAJ); mus(pad([196, 246.9, 293.7, 392], 3.3), DEAL, .4)
mus(pad([82.4, 87.3, 123.5], 4.0), GRAB - .1, .6); [mus(tom(), GRAB + .3 + i * .33, .45 + .06 * i) for i in range(6)]    # 다 가져감
band(s0('d1') + .05, L['d2']['at'], 104, 0, .75, .1, MAJ, thin=1); W0 = L['d2']['at']; band(W0, s0('e2'), 96, 1, 1.05, .1, MAJ); mus(pad([130.8, 196, 261.6, 329.6, 392], s0('e2') - W0 + .4, .3), W0, .5) # 걸어봄: 넓어짐
band(s0('e2'), FLIP + .28, 96, 1, .95, .012, MAJ); mus(pad([174.6, 261.6, 349.2, 440, 523.3], 3.9), s0('e2'), .5); mus(pad([130.8, 196, 329.6], 6.2), s0('f1'), .32)
q = 60 / 96; W = s0('f2') + .1; whistle([(W + a * q, d * q * .92, f) for a, d, f in [(0, .5, 1046.5), (.5, .5, 1174.7), (1, 1, 1318.5), (2, .5, 1568), (2.5, .5, 1318.5), (3, 1, 1174.7), (4, .5, 1046.5), (4.5, .5, 1174.7), (5, 1.2, 1046.5)]], .16)  # 휘파람
mus(pad([73.4, 77.8, 110], 5.0), FLIP + .5, .5); mus(pad([110, 130.8, 164.8, 246.9], 4.3), s0('h1'), .4); band(s0('h1') + .3, s0('h2'), 54, 0, .55, .4, thin=1)
mus(pad([65.4, 98, 130.8, 155.6], 5.2), s0('h2'), .5); mus(pad([55, 58.3, 82.4, 164.8], 3.4), 53.7, .6); [mus(tom(), t, .35 + .1 * i) for i, t in enumerate(np.arange(54.95, BLACK - .1, .33))]
# ---- 효과음 ----
fxp(stamp(), .02, .45); [fxp(air(.13, 900, 4200) * 1.3, .4 + i * .15, .42 + .06 * (i % 2)) for i in range(9)]; fxp(bell(1046.5, 1.4), 1.95, .2); fxp(bell(1396.9, 1.2), 2.03, .14)                          # 문지르기
fxp(whoosh(.25), s0('a2') - .18, .3); [fxp(step(), t, .4) for t in (3.0, 3.35, 3.85, 4.2)]; fxp(air(2.4, 150, 700), s0('a2'), .16)
fxp(whoosh(.4), s0('b1') - .3, .35); [fxp(bell(f, .9), 5.55 + i * .16, .05 + .006 * i) for i, f in enumerate([523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093])]; coin(5.8, 26, 0); fxp(stamp(), FIVE, .7); [fxp(clock(i % 2 == 0), FIVE + i, .8) for i in range(1, 3)]
steps(s0('b2') + .15, s0('c1'), 1.9, .45); [fxp(beep(4300, .05) * .8, t + j * .07, .03) for t in np.arange(8.2, 12.4, .95) for j in range(3)]
[fxp(air(.09, 1800, 6000), t, .16) for t in np.arange(11.1, 12.4, .13)]                                                                                                                             # 속닥속닥
for i, d in enumerate([.06, .2, .38, .5, .72, .84]): t = DEAL + d * 1.25 + .26; fxp(pop(420 + 40 * i), t, .5); fxp(bell([523.3, 587.3, 659.3, 784, 880, 1046.5][i], 1.1), t, .13); fxp(air(.25, 300, 2400), t, .2)
fxp(whoosh(.35), GRAB - .1, .45)
for i in range(5): t = GRAB + .3 + i * .33; fxp(whoosh(.16), t - .1, .35); fxp(thud(), t, .4); fxp(air(.55, 1500, 6500), t + .1, .26); fxp(bell([880, 784, 659.3, 587.3, 523.3][i], .5), t + .1, .09)      # 하나씩 꺼짐
fxp(thud(), GRAB + .3 + 5 * .33, .8); fxp(whoosh(.2), 18.15, .3); fxp(air(.9, 200, 1600), 18.55, .8); fxp(whoosh(.4), 18.95, .5)
fxp(whoosh(.3), s0('d1') - .2, .4); steps(s0('d1'), s0('d2'), 4.6, .16, .34); steps(s0('d1') + .1, s0('d2'), 1.6, .5); [fxp(step(), t, 1.1) for t in (22.93, 23.72)]; fxp(whoosh(.25), WALK2 - .15, .3); steps(WALK2, s0('e1'), 1.44, .55); steps(WALK2, s0('e1'), 4.6, .1, .22)
fxp(beep(1760, .09), PAY, .24); fxp(beep(2349, .12), PAY + .11, .24); coin(PAY + .08, 9, 0); [fxp(thud(), t, .25) for t in (26.08, 26.16)]; [fxp(air(.2, 500, 2600), t, .4) for t in (27.15, 27.75)]
fxp(air(3.6, 200, 1100), s0('e2'), .3); steps(s0('e2'), 29.3, 4.6, .08, .2)
for t0, f in ((29.7, 2600), (29.95, 3100), (30.6, 2800), (30.8, 3300), (31.2, 2700), (32.2, 3000), (33.1, 2700)): t = tt(.12); fxp(np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 22 * t)) / SR) * np.sin(np.pi * t / .12) ** 2, t0, .08)  # 새소리
fxp(whoosh(.2), s0('f1') - .1, .25); fxp(air(.4, 1500, 6000), 31.9, .35); fxp(bell(1568, 1.1), 32.2, .12); steps(s0('f2') + .1, STOPS, 1.9, .45); fxp(whoosh(.2), STOPS - .12, .2)
def engine(d, f0, f1): t = tt(d); f = np.linspace(f0, f1, len(t)); return lp(2 * ((np.cumsum(f) / SR) % 1) - 1 + .6 * noise(d), 420) * np.minimum(1, np.minimum(t / .3, (d - t) / .3))
fxp(engine(2.1, 74, 42), s0('g1'), .5); fxp(air(.8, 1500, 7000), 39.2, .45)                                                                                                                      # 버스가 와서 섬
[fxp(tick(1500 - 120 * i, .05), FLIP + i * .055, .5) for i in range(5)]; fxp(stamp(), FLIP + .29, 1.0); fxp(thud(), FLIP + .29, .7)
fxp(beep(233, .2) * .8 + beep(247, .2) * .6, DENY, .4); fxp(beep(233, .3) * .8 + beep(247, .3) * .6, DENY + .26, .4); fxp(stamp(), DENY, .45); fxp(engine(3.0, 40, 40), s0('g3'), .22)
fxp(engine(4.1, 40, 40), s0('h1'), .16); fxp(whoosh(.3), ARM, .3); fxp(stamp(), HALF, .75); [fxp(clock(i % 2 == 0), HALF + i, .95 if i < 7 else 1.15) for i in range(10) if HALF + i < BLACK]
fxp(air(.55, 1600, 7500), s0('h2') - .25, .6); fxp(thud(), s0('h2') + .16, .9); fxp(engine(2.6, 42, 98) * np.linspace(1, .15, int(2.6 * SR)), s0('h2') + .1, .75); steps(s0('h2') + .1, s0('h2') + 1.0, 3.2, .4)     # 문 닫힘, 떠남
fxp(air(5.2, 150, 800), s0('h3') - .2, .42); steps(s0('h3') + .1, s0('h4'), 1.7, .4); [fxp(heart(), t, .55 + .1 * i) for i, t in enumerate(np.arange(54.95, BLACK - .2, .66))]; steps(56.5, BLACK, 4.6, .6); fxp(whoosh(.5), BLACK - .52, .5)
cutoff(BLACK); finish(here, J['lines'], sys.argv[1])
