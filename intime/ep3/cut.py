# 목소리와 시간표. voice/src.mp3 가 있으면 문장별로 자르고, 없으면 예상 길이(est)로 timeline.json 만 만듦: python3 cut.py
import json, os, subprocess, tempfile, wave, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; TMP = tempfile.mkdtemp(); SRC = D + '/voice/src.mp3'
# id, 시작(영상), 예상 길이, [(자막, 예상 길이에서 끝나는 비율)]
L = [('a1', .3, 1.7, [('엄마가', .4), ('*뛰기* 시작함', 1)]), ('b1', 5.3, 2.1, [('*30분*만 빌려달라고 했는데', 1)]), ('b2', 9.75, 1.8, [('다들 자기 것도 *없었음*', 1)]),
 ('c1', 12.4, 2.2, [('나는 꽃 들고', .5), ('*기다리고* 있었음', 1)]), ('c2', 15.6, .8, [('버스에서', 1)]), ('c3', 17.3, 1.2, [('*엄마*만 안 내림', 1)]),
 ('d1', 20.75, .9, [('그래서 뜀', 1)]), ('d2', 23.45, 1.7, [('태어나서', .45), ('제일 빨리', 1)]),
 ('g1', 42.0, 1.3, [('*백 년*이 있었는데', 1)]), ('g2', 44.0, 1.3, [('*1초*가 모자랐음', 1)]),
 ('h1', 47.1, 1.6, [('그날부터', .55), ('*아무도*', 1)]), ('h2', 50.2, 2.1, [('*오늘 뭐 했냐고*', .55), ('안 물어봄', 1)]),
 ('i1', 54.75, .6, [('그래서', 1)]), ('i2', 57.1, 2.4, [('시간을', .28), ('*모자라게* 만든 사람을', 1)])]
# id: (원본 시작, 원본 끝, 빠르기, [자막이 끝나는 원본 시각들, 마지막은 99])
CUT = dict(a1=(.05, 1.91, 1.05, [1.0, 99]), b1=(2.34, 4.40, 1.05, [99]), b2=(4.71, 6.22, 1.05, [99]), c1=(6.63, 8.87, 1.05, [7.87, 99]), c2=(9.47, 10.24, 1.0, [99]), c3=(10.53, 11.59, 1.0, [99]),
 d1=(11.89, 13.07, 1.05, [99]), d2=(13.73, 15.18, 1.05, [14.35, 99]), g1=(15.51, 16.79, 1.0, [99]), g2=(17.06, 18.26, 1.0, [99]), h1=(18.68, 20.12, 1.0, [19.34, 99]), h2=(20.35, 21.96, 1.0, [21.15, 99]),
 i1=(22.16, 22.77, 1.0, [99]), i2=(23.02, 24.98, 1.05, [23.51, 99]))
C = dict(a1=[0, 2.4], a2=[2.4, 5.0], b1=[5.0, 7.7], b2=[7.7, 9.4], b3=[9.4, 12.0], c1=[12.0, 14.9], c2=[14.9, 19.0], d1=[19.0, 20.5], d2=[20.5, 23.1], d3=[23.1, 26.0],
 e1=[26.0, 28.0], e2=[28.0, 29.4], e3=[29.4, 30.6], e4=[30.6, 31.7], e5=[31.7, 32.6], e6=[32.6, 33.4], e7=[33.4, 34.1], e8=[34.1, 36.0], f1=[36.0, 38.5], f2=[38.5, 41.0], g=[41.0, 46.3], h1=[46.3, 49.7], h2=[49.7, 54.0], i1=[54.0, 55.9], i2=[55.9, 58.2], i3=[58.2, 60.0])
if os.path.exists(SRC):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), TMP + '/src.wav'], check=True); w = wave.open(TMP + '/src.wav'); X = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)
out = []
for id, at, est, caps in L:
    cs = []; t0 = at
    if os.path.exists(SRC):
        a, b, tp, ends = CUT[id]; p = X[int((a - .04) * SR):int((b + .09) * SR)].copy(); n = 960; p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
        q = wave.open(TMP + '/cut_t.wav', 'wb'); q.setparams((1, 2, SR, 0, 'NONE', '')); q.writeframes(p.astype('<i2').tobytes()); q.close()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', TMP + '/cut_t.wav', '-af', f'atempo={tp}', '-ar', str(SR), '-c:a', 'pcm_s16le', f'{D}/voice/{id}.wav'], check=True)
        f = lambda s: round(at + (min(s, b) - a + .04) / tp, 2); est = f(b) - at
    else: ends = [r for _, r in caps]; f = lambda r: round(at + est * r, 2)
    for (txt, _), e in zip(caps, ends): cs.append([txt, round(t0, 2), f(e)]); t0 = f(e)
    out.append(dict(id=id, at=at, dur=round(est, 2), caps=cs))
for p, q in zip(out, out[1:]): assert p['at'] + p['dur'] < q['at'], (p, q)
json.dump(dict(fps=30, scenes=C, lines=out), open(D + '/timeline.json', 'w'), ensure_ascii=False, indent=1); print('voice' if os.path.exists(SRC) else 'draft', [(o['id'], round(o['at'] + o['dur'], 2)) for o in out])
