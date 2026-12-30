# 새 2편 = 1편 뒷부분(술집 창문 ~ 달빛 창고) + 2편 + 새 마무리(a, c 두 가지)
#   python3 make.py          코드, 시간표, 소리 만들기 (build/p1, build/p2, build/mix_a.wav, build/mix_c.wav)
#   python3 make.py frames [p1|p2 시작-끝,...]   화면 새로 뽑기 / python3 make.py mux   영상 두 개로 묶기
# 2편 화면은 ep2/frames 를 그대로 씀. 없으면 먼저 node intime/render.js ep2 video ... 를 실행
import json, os, shutil, subprocess, sys, wave, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); I = D + '/..'; B = D + '/build'; SR = 48000; FPS = 30; os.makedirs(B + '/p1', exist_ok=True); os.makedirs(B + '/p2', exist_ok=True)
rd = lambda p: open(p, encoding='utf8').read(); J1, J2 = [json.load(open(f'{I}/ep{e}/timeline.json')) for e in (1, 2)]
# (원본 편, 첫 프레임, 끝 프레임): 말 사이의 빈 곳만 덜어냄
SEG = [(1, 1068, 1082), (1, 1111, 1443), (2, 0, 754), (2, 773, 1112), (2, 1131, 1320), (2, 1350, 1521), (2, 1551, 1672)]
START = np.cumsum([0] + [b - a for _, a, b in SEG]); E0 = START[-1] / FPS
def out(ep, t): # 원본 시각 → 새 영상 시각
    for (e, a, b), s in zip(SEG, START):
        if e == ep and a - 30 * (s == 14) * .7 <= t * FPS < b: return (s + t * FPS - a) / FPS
    raise ValueError((ep, t))
# ---- 새 대사 자르기 ----
def cut(id, a, b, tp):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a - .04), '-t', str(b - a + .13), '-i', D + '/voice/src.mp3', '-af', f'afade=t=in:d=0.02,afade=t=out:st={b - a + .09}:d=0.04,atempo={tp}', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', f'{D}/voice/{id}.wav'], check=True)
cut('a1', .06, 1.57, 1.05); cut('a2', 2.08, 3.83, 1.05)
ENDS = {'a': dict(lines=[['백 년 가진 나한테', 2.3], ['엄마는 *올 수 있을까*', 4.0]], next=5.95, end=7.45, vox=[(2, 'a1', 2.3), (2, 'a2', 4.0)]),
        'c': dict(lead=['그 순간 난 몰랐음', .06, 1.83], lines=[['백 년을 갖고도', 2.3], ['*1초*가 모자라게 될 줄은', 3.75]], flip=3.75, next=5.65, end=7.2, vox=[(1, 'k1', .06), (1, 'k2', 2.3), (1, 'k3', 3.75)])}
json.dump(ENDS, open(D + '/ends.json', 'w'), ensure_ascii=False, indent=1)
# ---- 화면 코드 ----
def sub(s, a, b, n=None): c = s.count(a); assert c and (n is None or c == n), (a, c); return s.replace(a, b)
# 합치면서 고친 장면: (원래 코드, 새 코드). 원래 1, 2편 파일은 그대로 둠
P1 = [("p.bat = c; return cast(mg, p); });", "p.bat = c; cast(mg, p); [-.36, .36].forEach(x => { const e = new THREE.Mesh(new THREE.BoxGeometry(.36, .15, .06), new THREE.MeshBasicMaterial({ color: '#ff4030' })); e.position.set(x, .8, .8); e.rotation.z = x > 0 ? .3 : -.3; e.userData.eye = 1; front(e); p.head.add(e); }); return p; });"),   # 창밖 일당의 붉은 눈
  ("const shM = shMs[i]; if (!m.isMesh", "const shM = shMs[i]; if (m.userData.eye) { m.visible = !!on; return; } if (!m.isMesh"), ("['#0b1228', '#050812', '#101a36']", "['#04060f', '#020308', '#060914']"),
  ("plate('116년', '???', 'red', 540, 470, k(t, L.h1", "plate('116년', '부자', 'red', 540, 470, k(t, L.h1"), ("v + lerp(12.5, 15, k(u, 1.55, 3)), 1.7, 6.8", "v + lerp(12.5, 15, k(u, 1.55, 3)), lerp(3.0, 2.0, k(u, 1.55, 2.3)), 6.8"),
  ("put2(p, lerp(-18, -9.95 + i * 2.25, io(k(u, i * .14, 1.0 + i * .14)))", "put2(p, lerp(-18, [-10.0, -7.1, -5.4][i], io(k(u, i * .06 - .3, .62 + i * .06)))"), ("sn || u > 1.15 + i * .14 ?", "sn || u > .66 + i * .06 ?"), ("u > 1.02 + i * .14", "u > .72 + i * .1"),
  ("t > 35.35 ? (blink(t, 1.9) ? 'tireddown' : 'tired')", "t > 35.35 ? 'tired'"),
  ("view(lerp(-5.5, -1.5, io(k(u, 0, 2.9))), lerp(9, 6.8, io(k(u, 0, 2.9))), lerp(21, 17.5, io(k(u, 0, 2.9))), 0, lerp(7.0, 5.6, io(k(u, 0, 2.9))), -4, 48)", "view(lerp(-3.4, -.9, io(k(u, 0, 2.9))), lerp(7.6, 6.2, io(k(u, 0, 2.9))), lerp(17.2, 14.8, io(k(u, 0, 2.9))), -.75, lerp(6.1, 5.3, io(k(u, 0, 2.9))), -4, 48)"),   # 창살에 눈이 가리지 않게
  ("view(lerp(-3.8, -6.2, io(k(u, 0, 1.5))), 6.4,", "view(lerp(-3.8, -6.2, io(k(u, 0, 1.5))), 7.3,"),
  ("view(lerp(1.6, .1, z), lerp(3.6, 4.8, z), lerp(5.2, 4.2, z), -.35, lerp(5.8, 5.2, z), -9, 40);", "const zz = k(t, 35.58, 36.08) ** 1.5; view(lerp(.6, .1, zz), lerp(4.4, 5.2, zz), lerp(4.2, -1.6, zz), lerp(-.2, .1, zz), 5.4, -9, 40);"), ("mL2.show('116년', 1.7);", "cm.armR.rotation.set(0, 0, -.06); ml.visible = false;"), ("{ s: 1.2 }); });\n  },\n  // 8.", "{ s: 1.2 }); if (c2) { const a = k(t, 35.58, 36.08); g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(255,70,60,${.55 * a})`; g2.fillRect(0, 0, W, H); g2.restore(); } });\n  },\n  // 8."),   # 첫 화면: 얼굴로 훅 다가감
  ]
P2 = [("hU.set('116년', '#7fb4ff'); rub", "hU.set('116년', t > 1.8 ? '#7fb4ff' : '#1c2433'); rub"), ("return hud(t, () => { TAG(1); const a = t - 1.95; if (a > 0) {", "return hud(t, () => { TAG(k(t, 1.8, 1.95)); const a = -1; if (a > 0) {"),   # 눈 비빈 뒤에야 백 년이 보임
  ("hA.scale.setScalar(.84);", "hA.scale.setScalar(.6);"),
  ("mo.armL.visible = r <= 0;", "mo.armL.visible = r < .6;"), ("mU.position.set(lerp(11.0, 9.58, r), .32 + lerp(3.9, 3.5, r)", "mU.position.set(lerp(14.2, 9.58, r), .32 + lerp(3.7, 3.5, r)"), ("mU.scale.setScalar(lerp(.42, 1, r));", "mU.scale.setScalar(1);"),
  ("mo.pose({ hy: lerp(1.2, -.35, io(k(u, .1, .5))) * 0 - .3,", "mo.pose({ hy: -.3 + .55 * io(k(u, .75, 1.1)), aL: -2.7 * io(k(u, .8, 1.1)), zL: .3 * k(u, .8, 1.1) + .28 * S(t * 12) * k(u, 1.0, 1.15),"),
  ("Math.floor(t - L.h2.at + 1e-6)));", "Math.floor(t - L.h2.at + 1e-6)) + (t > 51.6 ? 1 : 0));"),   # 덜어낸 1초만큼 시계도 이어지게
  ("const bag = new THREE.Group();", "const rdB = reader(1.05); { const p = box(.2, 6, .2, '#8d939c', .03); p.position.set(0, -3, 0); rdB.add(p); } front(rdB); mog.add(rdB); const bag = new THREE.Group();"), ("mU, bread0, bq,", "mU, rdB, bread0, bq,"),
  ("put2(cm, lerp(-1.75, -1.9, u / 2), 0, 1.0 + u * 1.5, -.1);", "put2(cm, -1.75 - 2.1 * Math.max(0, u - .25), 0, 1.0 + u * .5, lerp(-.1, -1.05, io(k(u, .1, .5))));"),   # 정말로 떠남
  ("aL: lerp(-.5, -2.35, ln), zL: lerp(.02, .12, ln), aR: -1.05, zR: .3, hy: .3 + .35 * ln, hz: -.12 * ln, hx: .05 }", "aL: lerp(-.5, -2.0, ln), zL: lerp(.02, -.3, ln), aR: -.62, zR: .1, hy: .3 + .45 * ln, hz: -.2 * ln, hx: .05 }"), ("bread0.visible = true; ml.visible = true; seat(cm, -1.98, -1.5, .15 + .2 * ln", "bread0.visible = true; bread0.scale.setScalar(.72); ml.visible = true; seat(cm, -1.98 + .35 * ln, -1.5, .15 + .2 * ln"),
  ("busAt(lerp(46, 8.4, b))", "busAt(lerp(46, 13.5, b))"), ("put2(mo, 9.0, .32, 1.6, -PI / 2 - .55)", "put2(mo, 8.4, .32, 4.6, -PI / 2 - .9)"), ("lerp(8.6, 8.55, u / 2.3), 5.5, 4, 46)", "lerp(9.75, 9.85, u / 2.3), 5.6, 4, 46)"), ("lerp(-11, -9.6, u / 2.3)", "lerp(-13.2, -12.2, u / 2.3)"),
  ("mo.face(a < .12 ? 'smile'", "rdB.visible = true; rdB.scale.setScalar(.52); rdB.position.set(5.8, 4.36, 4.02); rdB.rotation.set(0, -PI / 2, 0); rdB.set(a > 0 ? '거절' : '2시간', a > 0 ? '#ff4b3d' : '#6ae08a'); rdB.led.material.color.set(a > 0 ? '#ff4b3d' : '#5fe08a'); mo.face(a < .12 ? 'smile'"),
  ("pop('-2시간', 540, 560, a, '#ff5b4d', 190)", "pop('2시간 필요', 540, 560, a, '#ff5b4d', 168)"), ("pay.position.set(.6, 3.95, 2.0)", "pay.position.set(.6, 4.22, 2.0)"), ("put2(clerk, .1, .95, -1.6, 0)", "put2(clerk, .1, 1.2, -1.6, 0)"), ("5.0 - .3 * S(k(t, T.pay", "4.88 - .22 * S(k(t, T.pay"),
  ("[['#c9d6ff', 90, [-3, 8, 13]], ['#ffd36a', 14, [2.4, 4.4, 1.6]]]", "[['#b4c6ff', 60, [-3, 8, 13]], ['#c9d6ff', 34, [1.6, 7, 6]]]"),
  ("[['#ffc9a8', 60, [-3, 7, 9]]] }, .92); fx.bloom = .4;\n    return hud", "[['#ffc9a8', 60, [-3, 7, 9]]] }, .92); fx.bloom = .4; if (lk > .3) { mW.show(left(t), .35 + .6 * lk, .75, false, '#ff6a4a'); mW.rotateZ(-.45 * lk); }\n    return hud")]
REDO = [(0, 80), (249, 382), (773, 809), (1131, 1200), (1260, 1320), (1378, 1398), (1551, 1672)]   # 2편에서 다시 뽑은 프레임
s = sub(sub(rd(I + '/ep1/main.js'), '/intime/ep1/timeline.json', '/intime/ep2v2/build/p1/timeline.json', 1), 'badge(1)', 'badge(2)')
for a, b in P1: s = sub(s, a, b, 1)
open(B + '/p1/main.js', 'w').write(s)
T1 = json.loads(json.dumps(J1)); g2 = next(l for l in T1['lines'] if l['id'] == 'g2'); g2['caps'] = [['', a, b] for _, a, b in g2['caps']] + [['여기서 *백 년*은', 35.75, 36.5]]; json.dump(T1, open(B + '/p1/timeline.json', 'w'), ensure_ascii=False)
s = sub(sub(rd(I + '/ep2/main.js'), '/intime/ep2/timeline.json', '/intime/ep2v2/build/p2/timeline.json', 1), 'hms, forearm,', 'hms, forearm, wristLED,', 1); s = sub(s, '\nconst SC = {\n', '\n' + rd(D + '/ending_head.js') + 'const SC = {\n' + rd(D + '/ending.js'), 1)
for a, b in P2: s = sub(s, a, b, 1)
open(B + '/p2/main.js', 'w').write(s)
T2 = json.loads(json.dumps(J2)); T2['scenes'].update(xa=[100, 108], xc=[110, 118]); json.dump(T2, open(B + '/p2/timeline.json', 'w'), ensure_ascii=False)
NEW = [('p1', f / FPS) for e, a, b in SEG if e == 1 for f in range(a, b)] + [('p2', f / FPS) for a, b in REDO for f in range(a, b)] + [('p2', b0 + i / FPS) for v, b0 in (('a', 100), ('c', 110)) for i in range(round(ENDS[v]['end'] * FPS) + 4)]
name = lambda p, t: f'{B}/{p}/f/{t:.2f}'.replace('/f/', '/f/') + '.jpg'
def frames(todo):
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); n = 4; ps = []
    for i in range(n):
        ps.append(subprocess.Popen(['bash', '-c', ' && '.join(f"node {I}/render.js ep2v2/build/{p} stills {','.join(repr(round(t, 5)) for t in ts)} {B}/{p}/f" for p in ('p1', 'p2') if (ts := [t for q, t in todo[i::n] if q == p]))], env=env))
    assert all(p.wait() == 0 for p in ps)
# ---- 소리 ----
def stems():
    sys.path.insert(0, I + '/src'); src = rd(I + '/ep1/audio.py').split('# ---- 목소리 ----')[0]; src = sub(src, "s0('i') + .02, 150, 2, 1.0)", "s0('i') + .3, 150, 2, 1.0, .29)", 1); g = {'__file__': os.path.abspath(I + '/ep1/audio.py'), '__name__': 'x'}; exec(src, g)
    s2 = rd(I + '/ep2/audio.py').rsplit('cutoff(BLACK)', 1)[0]; s2 = sub(s2, 'HALF + i, .95 if i < 7 else 1.15)', 'HALF + i, .68)', 1); h = {'__file__': os.path.abspath(I + '/ep2/audio.py'), '__name__': 'x'}; exec(s2, h); return {1: (g['music'], g['sfx']), 2: (h['B'].music, h['B'].sfx)}, h
def piece(x, a, b, f): # 앞뒤로 f초씩 겹치게 잘라 부드럽게 이음
    i, j, n = int(a * SR), int(b * SR), int(f * SR); y = np.zeros(j - i + 2 * n); lo, hi = max(0, i - n), min(len(x), j + n); y[lo - i + n:hi - i + n] = x[lo:hi]; r = np.sin(np.linspace(0, np.pi / 2, 2 * n)); y[:2 * n] *= r; y[-2 * n:] *= r[::-1]; return y
def wav(p): w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; return x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
def audio():
    st, h = stems(); put, lp, hp, noise, tt = [h[q] for q in ('put', 'lp', 'hp', 'noise', 'tt')]; pad, bell, stamp, thud, whoosh, heart, tom, air = [h[q] for q in ('pad', 'bell', 'stamp', 'thud', 'whoosh', 'heart', 'tom', 'air')]
    for v, E in ENDS.items():
        end = E0 + E['end']; N = int((end + .1) * SR); m, x, vo = np.zeros(N), np.zeros(N), np.zeros(N)
        for (e, a, b), s in zip(SEG, START):
            for bus, src, f in ((m, st[e][0], .05), (x, st[e][1], .012)):
                y = piece(src, a / FPS, b / FPS, f); k = int(s / FPS * SR) - int(f * SR); y, k = (y[-k:], 0) if k < 0 else (y, k); q = min(len(y), N - k); bus[k:k + q] += y[:q]
        j = int(START[2] / FPS * SR); n = int(.7 * SR); m[j - n:j] *= np.linspace(1, .12, n); x[j - n:j] *= np.linspace(1, .3, n)    # 밤에서 아침으로
        put(x, stamp(), .02, .6); put(x, bell(523.3, 1.8), .02, .16); put(m, pad([98, 116.5, 146.8], 1.6, .05), 0, .5)
        c = int(E0 * SR); [b0.__setitem__(slice(c, None), 0) for b0 in (m, x)]; n = int(.17 * SR); r = int(.02 * SR); x[c - n:c] = 0; x[c - n - r:c - n] *= np.linspace(1, 0, r)
        t = tt(1.95); put(m, pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
        for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): put(x, stamp(), E0 + q, g); put(x, thud(), E0 + q, g)
        put(x, whoosh(.5), E0 - .45, .5); put(x, heart(), E0 + .42, .7); put(x, heart(), E0 + 1.27, .8); c = int((E0 + 1.95) * SR); m[c:] = 0; x[c:] = 0          # 뚝 끊김
        d = E['end'] - 2.2; put(m, pad([65.4, 77.8, 98, 130.8], d, .5), E0 + 2.2, .62); [put(x, h['clock'](i % 2 == 0), E0 + 2.867 + i, .55) for i in range(int(d - .6))]
        if E.get('flip'): put(x, stamp(), E0 + E['flip'], .75); put(x, h['beep'](988, .5) * np.exp(-tt(.5) * 5), E0 + E['flip'], .1); [put(x, heart(), E0 + E['flip'] + .55 + i * .8, .6) for i in range(2)]
        q = E0 + E['next']; put(x, whoosh(.35), q - .33, .4); put(x, stamp(), q + .02, .8); [put(x, bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate([392, 523.3, 622.3])]
        n = int(.35 * SR); c = int(end * SR); [b0.__setitem__(slice(c - n, c), b0[c - n:c] * np.linspace(1, 0, n)) or b0.__setitem__(slice(c, None), 0) for b0 in (m, x)]
        log = []
        for e, J in ((1, J1), (2, J2)):
            for l in J['lines']:
                try: o = .15 if (e, l['id']) == (1, 'h1') else out(e, l['at'])
                except ValueError: continue
                if e == 1 and l['id'] not in ('h1', 'h2', 'i1', 'i2'): continue
                y = wav(f"{I}/ep{e}/voice/{l['id']}.wav"); put(vo, y, o); log.append((round(o, 2), round(o + len(y) / SR, 2), f"ep{e}", l['id']))
        for e, id, u in E['vox']: y = wav(f"{D}/voice/{id}.wav" if e == 2 else f"{I}/ep1/voice/{id}.wav"); put(vo, y, E0 + u); log.append((round(E0 + u, 2), round(E0 + u + len(y) / SR, 2), 'end', id))
        for p, r in zip(log, log[1:]): assert p[1] < r[0] + .12, (p, r)
        env = np.clip(lp(np.abs(vo), 6) / .05, 0, 1); bed = (m * .3 + x * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
        for p, r, _, id in log: # 목소리가 배경보다 7dB 넘게 크도록, 모자란 줄만 배경을 낮춤
            i, j, n = int(p * SR), min(N, int(r * SR)), int(.06 * SR); d = lev(vo[i:j]) - lev(bed[i:j])
            if d < 7: g = 10 ** ((d - 7) / 20); w = np.ones(N); w[i:j] = g; a0 = max(0, i - n); w[a0:i] = np.linspace(1, g, i - a0); q = min(N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
            gap.append((id, round(float(lev(vo[i:j]) - lev(bed[i:j])), 1)))
        print(gap); mix = bed + vo; mix = np.tanh(mix * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); mix = mix[:int(end * SR)]
        w = wave.open(f'{B}/mix_{v}.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close(); json.dump(log, open(f'{B}/log_{v}.json', 'w')); print(v, '마무리 시작', round(E0, 2), '전체', round(end, 2), log[-4:])
def mux():
    from PIL import Image, ImageEnhance
    ps = []
    for v, E in ENDS.items():
        F = []; b0 = dict(a=100, c=110)[v]
        for e, a, b in SEG: F += [f'{B}/p1/f/{f / FPS:.2f}.jpg' if e == 1 else f'{B}/p2/f/{f / FPS:05.2f}.jpg' if any(x <= f < y for x, y in REDO) else f'{I}/ep2/frames/{f:05d}.jpg' for f in range(a, b)]
        F += [f'{B}/p2/f/{b0 + i / FPS:.2f}.jpg' for i in range(round(E['end'] * FPS))]; d = f'{B}/seq_{v}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); j = START[2]
        for i, p in enumerate(F):
            assert os.path.exists(p), p; q = f'{d}/{i:05d}.jpg'; g = min(1, (j - i) / 7) if j - 7 < i < j else min(1, (i - j + 1) / 6) if j <= i < j + 5 else 1   # 밤 → 아침: 짧게 어두워졌다 밝아짐
            if g < 1: ImageEnhance.Brightness(Image.open(p)).enhance(g).save(q, quality=95)
            else: os.link(p, q)
        o = f'{B}/intime_ep2_{v}.mp4'; ps.append(subprocess.Popen(f'''ffmpeg -y -loglevel error -framerate 30 -i {d}/%05d.jpg -i {B}/mix_{v}.wav -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ac 2 -movflags +faststart {o}''', shell=True))
    assert all(p.wait() == 0 for p in ps)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['frames']: frames([x for x in NEW if len(a) < 2 or (x[0] == a[1] and (len(a) < 3 or any(float(r.split('-')[0]) <= x[1] < float(r.split('-')[1]) for r in a[2].split(','))))])   # frames p2 110-112,105.9-106.3 처럼 일부만
    elif a[:1] == ['mux']: mux()
    else: audio()
