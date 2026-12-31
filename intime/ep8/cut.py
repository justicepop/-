# 목소리 원본을 구절별로 자르고 timeline.json 생성: python3 cut.py
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; TP = 1.05
L = dict(a1=(.04, 1.81, .3, [('경찰이 못 받은', 1.23), ('*하루치*가', 1.81)]), a2=(2.08, 2.92, 2.75, '*차*에 있음'), b1=(3.13, 5.49, 4.6, [('근데', 3.85), ('가는 데만 *20초*', 5.49)]), b4=(5.92, 7.34, 11.75, [('하루치', 6.6), ('*찾음*', 7.34)]),
 c1=(7.78, 9.72, 13.95, [('실비아는', 8.75), ('*9초* 남음', 9.72)]), c3=(10.13, 12.65, 18.75, [('엄마 때는', 11.2), ('*1초*가 모자랐음', 12.65)]), c5=(13.08, 13.76, 24.35, '이번엔'), c6=(14.05, 14.72, 25.75, '*안 늦음*'),
 d1=(15.17, 18.62, 32.0, [('그 뒤로', 16.05), ('옆 동네 사람들도', 17.72), ('*걷기* 시작함', 18.62)]), e1=(18.82, 21.43, 35.95, [('그리고 우리는', 19.78), ('*더 큰* 은행을 털러 감', 21.43)]), e2=(21.85, 22.24, 40.3, 0), f2=(22.64, 23.75, 49.0, '*오늘 뭐 했지.*'), f3=(24.12, 25.78, 52.0, 0))
C = dict(a1=[0, 2.5], a2=[2.5, 4.4], b1=[4.4, 7.0], b2=[7.0, 9.3], b3=[9.3, 11.5], b4=[11.5, 13.6], c1=[13.6, 16.3], c2=[16.3, 18.6], c3=[18.6, 21.5], c4=[21.5, 23.5], c5=[23.5, 25.5], c6=[25.5, 27.5], c7=[27.5, 29.5], c8=[29.5, 31.7], d1=[31.7, 35.7], e1=[35.7, 39.1], e2=[39.1, 42.2], f0=[42.2, 45.0], f1=[45.0, 47.8], f2=[47.8, 51.4], f3=[51.4, 53.9], x=[53.9, 56.5])
out = []
for id, (a, b, at, txt) in L.items():
    dur = b - a + .13; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{max(0, a - .04):.3f}', '-t', f'{dur:.3f}', '-i', D + '/voice/src.mp3', '-af', f'afade=t=in:d=0.02,afade=t=out:st={dur - .04:.3f}:d=0.04,atempo={TP}', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', f'{D}/voice/{id}.wav'], check=True)
    f = lambda q: round(at + (q - a + .04) / TP, 2); caps, p = [], at
    for s, q in ([(txt, b)] if isinstance(txt, str) else txt or []): caps.append([s, p, f(q)]); p = f(q)
    out.append(dict(id=id, at=at, dur=round(f(b) - at, 2), caps=caps))
for p, q in zip(out, out[1:]): assert p['at'] + p['dur'] < q['at'], (p, q)
v = list(C.values()); assert all(a[1] == b[0] for a, b in zip(v, v[1:]))
json.dump(dict(fps=30, scenes=C, lines=out), open(D + '/timeline.json', 'w'), ensure_ascii=False, indent=1); print('ok', len(out))
