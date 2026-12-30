# 새 3편 = 새 시작(2편 A 마무리에서 이어짐) + 3편 + 새 마무리
#   python3 make.py          코드, 시간표, 소리 만들기 (build/r, build/mix.wav)
#   python3 make.py frames [시작-끝,...]   화면 새로 뽑기(3편 원본 시각. 시작은 100부터, 마무리는 110부터) / python3 make.py mux   영상으로 묶기
# 3편 화면은 ep3/frames 를 그대로 씀. 없으면 먼저 node intime/render.js ep3 video ... 를 실행
import json, os, shutil, subprocess, sys, wave, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); I = D + '/..'; B = D + '/build'; SR = 48000; FPS = 30; os.makedirs(B + '/r', exist_ok=True)
rd = lambda p: open(p, encoding='utf8').read(); J = json.load(open(I + '/ep3/timeline.json'))
IN, BODY, REDO = 90, 1800, 1710     # 시작 프레임 수, 3편 프레임 수, 3편에서 다시 뽑는 첫 프레임
E0 = (IN + BODY) / FPS; OFF = IN / FPS; CUT = dict(n1=(.08, 1.14), n2=(1.60, 3.28), i2=(3.68, 6.27), e1=(6.70, 8.55), e2=(8.97, 10.98)); TP = 1.05
def cut(id, a, b): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a - .04:.3f}', '-t', f'{b - a + .13:.3f}', '-i', D + '/voice/src.mp3', '-af', f'afade=t=in:d=0.02,afade=t=out:st={b - a + .09:.3f}:d=0.04,atempo={TP}', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', f'{D}/voice/{id}.wav'], check=True)
[cut(q, *v) for q, v in CUT.items()]
X = dict(lead=[['*두 시간* 거리를', .12, 1.2], ['*한 시간 반* 안에', 1.24, 2.17], ['가야 했음', 2.17, 2.97]], lines=[['근데 그 동네에선', 2.3], ['*아무도 안 뛰고* 있었음', 4.2]], next=6.3, end=7.8)
json.dump(X, open(D + '/ends.json', 'w'), ensure_ascii=False, indent=1)
def sub(s, a, b, n=1): c = s.count(a); assert c == n, (a, c); return s.replace(a, b)
T = json.loads(json.dumps(J)); l = next(q for q in T['lines'] if q['id'] == 'i2'); w = lambda t: round(57.1 + (t - 3.64) / TP, 2); l['dur'] = w(6.27) - 57.1; l['caps'] = [['시간을', 57.1, w(4.2)], ['*모자라게* 만든 사람을', w(4.2), w(5.50)], ['*찾으러 감*', w(5.50), w(6.27)]]
T1 = json.loads(json.dumps(T)); T1['scenes'].update(xi=[100, 108], xe=[110, 119]); json.dump(T1, open(B + '/r/timeline.json', 'w'), ensure_ascii=False); json.dump(T, open(B + '/timeline.json', 'w'), ensure_ascii=False)
s = rd(I + '/ep3/main.js'); s = sub(s, '/intime/ep3/timeline.json', '/intime/ep3v2/build/r/timeline.json'); s = sub(s, 'black: 59.55', 'black: 99'); s = sub(s, '\nconst SC = {\n', '\n' + rd(D + '/head.js') + 'const SC = {\n' + rd(D + '/scenes.js')); open(B + '/r/main.js', 'w').write(s)
NEW = [100 + i / FPS for i in range(IN)] + [i / FPS for i in range(REDO, BODY)] + [110 + i / FPS for i in range(round(X['end'] * FPS))]
def frames(todo):
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = [subprocess.Popen(['node', I + '/render.js', 'ep3v2/build/r', 'stills', ','.join(repr(round(t, 5)) for t in todo[i::4]), B + '/r/f'], env=env) for i in range(4) if todo[i::4]]; assert all(p.wait() == 0 for p in ps)
def wav(p): w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; return x * .16 / np.sqrt(np.mean(x[np.abs(x) > .01] ** 2))
def audio():
    src = rd(I + '/ep3/audio.py'); src = sub(src, "here + '/timeline.json'", repr(B + '/timeline.json')); src = sub(src, '44.6, 54.35, 59.55', '44.6, 54.35, 59.98'); src = src.rsplit('cutoff(BLACK)', 1)[0]
    h = {'__file__': os.path.abspath(I + '/ep3/audio.py'), '__name__': 'x'}; exec(src, h); put, lp, hp, noise, tt, pad, bell, stamp, thud, whoosh, heart, tom, air, clock, step, pluck, riser = [h[q] for q in 'put lp hp noise tt pad bell stamp thud whoosh heart tom air clock step pluck riser'.split()]
    end = E0 + X['end']; N = int((end + .1) * SR); m, x, vo = np.zeros(N), np.zeros(N), np.zeros(N); a, c = int(OFF * SR), int(E0 * SR); r = int(.02 * SR)
    for bus, s in ((m, h['B'].music), (x, h['B'].sfx)): n = min(len(s), c - a); bus[a:a + n] = s[:n]; bus[c - r:c] *= np.linspace(1, 0, r)
    n = int(.15 * SR); x[c - n:c] = 0; x[c - n - r:c - n] *= np.linspace(1, 0, r)                          # 마무리 첫 '쿵' 앞을 비움
    # 시작: 해가 지는 사이 시계가 점점 빨라짐
    put(x, stamp(), .02, .6); put(x, heart(), .35, .6); put(x, heart(), .95, .6); put(m, pad([98, 116.5, 146.8, 174.6], OFF + .1, .05), 0, .5); put(m, riser(1.8, 98, 392), 1.2, .3); [put(x, whoosh(.2), q - .1, .35) for q in (1.22, 1.82, 2.4)]
    t, i, g = 0.0, 0, .5
    while t < OFF - .06: put(x, clock(i % 2 == 0), t, .6); g = .5 if t < 1.1 else max(.07, g * .86); t += g; i += 1
    [put(x, step(), t, .5) for t in np.arange(1.3, OFF, .3)]; put(x, whoosh(.3), OFF - .28, .5)
    # 마무리
    t = tt(1.95); put(m, pad([55, 58.3, 82.4], 1.95, .02) * np.linspace(.7, 1.3, len(t)), E0, .55)
    for q, g in ((0, .95), (.85, 1.0), (1.7, 1.15)): put(x, stamp(), E0 + q, g); put(x, thud(), E0 + q, g)
    put(x, heart(), E0 + .42, .7); put(x, heart(), E0 + 1.27, .8); c = int((E0 + 1.95) * SR); m[c:] = 0; x[c:] = 0                                      # 뚝 끊김
    q2 = X['lines'][1][1]; put(m, pad([65.4, 77.8, 98, 130.8], q2 - 2.1, .5), E0 + 2.2, .6); put(m, pad([130.8, 164.8, 196, 246.9], X['end'] - q2 + .2, .6), E0 + q2 - .1, .42)
    [put(m, pluck(f, 1.6, .3), E0 + q2 + .1 + i * .6, .34) for i, f in enumerate([523.3, 659.3, 784, 987.8, 784, 659.3])]; [put(x, step(), E0 + 2.7 + i * .95, .4) for i in range(5)]      # 느긋한 발소리와 오르골
    q = E0 + X['next']; put(x, whoosh(.35), q - .33, .4); put(x, stamp(), q + .02, .8); [put(x, bell(f, 1.5), q + .02 + i * .05, .14) for i, f in enumerate([392, 523.3, 659.3])]
    n = int(.35 * SR); c = int(end * SR); [b.__setitem__(slice(c - n, c), b[c - n:c] * np.linspace(1, 0, n)) or b.__setitem__(slice(c, None), 0) for b in (m, x)]
    log = []; say = lambda p, id, o: (lambda y: (put(vo, y, o), log.append((round(float(o), 2), round(float(o + len(y) / SR), 2), id))))(wav(p))
    say(D + '/voice/n1.wav', 'n1', .12); say(D + '/voice/n2.wav', 'n2', 1.24)
    for l in J['lines']: say(f"{D if l['id'] == 'i2' else I + '/ep3'}/voice/{l['id']}.wav", l['id'], OFF + l['at'])
    [say(f'{D}/voice/e{i + 1}.wav', f'e{i + 1}', E0 + X['lines'][i][1]) for i in (0, 1)]
    for p, r in zip(log, log[1:]): assert p[1] < r[0] + .1, (p, r)
    env = np.clip(lp(np.abs(vo), 6) / .05, 0, 1); bed = (m * .3 + x * .55) * (1 - .5 * env); lev = lambda y: 20 * np.log10(np.sqrt(np.mean(hp(lp(y, 4000), 300) ** 2)) + 1e-9); gap = []
    for p, r, id in log: # 목소리가 배경보다 7dB 넘게 크도록, 모자란 줄만 배경을 낮춤
        i, j, n = int(p * SR), min(N, int(r * SR)), int(.06 * SR); d = lev(vo[i:j]) - lev(bed[i:j])
        if d < 7: g = 10 ** ((d - 7) / 20); w = np.ones(N); w[i:j] = g; a0 = max(0, i - n); w[a0:i] = np.linspace(1, g, i - a0); q = min(N, j + n); w[j:q] = np.linspace(g, 1, q - j); bed *= w
        gap.append((id, round(float(lev(vo[i:j]) - lev(bed[i:j])), 1)))
    print('목소리-배경', gap); mix = np.tanh((bed + vo) * 1.1) / 1.1; mix *= .93 / np.abs(mix).max(); mix = mix[:int(end * SR)]
    w = wave.open(B + '/mix.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close(); print('마무리 시작', E0, '전체', end, log[:3], log[-4:])
def mux():
    f = lambda t: f'{B}/r/f/{t:05.2f}.jpg'; F = [f(100 + i / FPS) for i in range(IN)] + [f'{I}/ep3/frames/{i:05d}.jpg' for i in range(REDO)] + [f(i / FPS) for i in range(REDO, BODY)] + [f(110 + i / FPS) for i in range(round(X['end'] * FPS))]
    d = B + '/seq'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); [os.link(p, f'{d}/{i:05d}.jpg') for i, p in enumerate(F)]
    subprocess.run(f'ffmpeg -y -loglevel error -framerate 30 -i {d}/%05d.jpg -i {B}/mix.wav -af "loudnorm=I=-14:TP=-1.2:LRA=7,aresample=48000" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ac 2 -movflags +faststart {D}/intime_ep3.mp4', shell=True, check=True)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['frames']: frames([t for t in NEW if len(a) < 2 or any(float(r.split('-')[0]) <= t < float(r.split('-')[1]) for r in a[1].split(','))])
    elif a[:1] == ['mux']: mux()
    else: audio()
