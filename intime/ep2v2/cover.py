# 2편 표지 세 가지: python3 cover.py  (먼저 python3 make.py 를 한 번 실행해 build/p2 를 만들어 둠)
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/build/p2/main.js').read(); i = s.rindex('start(TL, SC,')
TAG = """const TAG8 = n => { g2.save(); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#0b0c12e6'; g2.beginPath(); g2.roundRect(250, 262, 580, 164, 44); g2.fill(); g2.strokeStyle = '#ffd84a'; g2.lineWidth = 6; g2.stroke(); g2.textAlign = 'left'; g2.font = '800 60px P'; const a = '인타임 8부작', b = n + '편', wa = g2.measureText(a).width; g2.font = '900 76px P'; const wb = g2.measureText(b).width, x = 540 - (wa + 26 + wb) / 2; g2.fillStyle = '#ffd84a'; g2.fillText(b, x + wa + 26, 324); g2.font = '800 60px P'; g2.fillStyle = '#fff'; g2.fillText(a, x, 326); for (let i = 0; i < 8; i++) { g2.fillStyle = i < n ? '#ffd84a' : '#ffffff38'; g2.beginPath(); g2.roundRect(540 - 8 * 58 / 2 + i * 58 + 5, 380, 48, 20, 7); g2.fill(); } g2.restore(); };
"""
V = dict(wow="SC.a1(2.2, 2.2); view(.96, 4.42, 10.75, 1.18, 3.94, -1.5, 40); return () => { vignette(.35); TAG8(2); outlined('자고 일어났더니', 1400, 118); outlined('*백 년*이 생김', 1565, 158); };",   # 영상 13초쯤 장면 그대로
         mom="SC.h1(47.2, 47.2 - C.h1[0]); mo.face('worry'); mU.set('01:30:00', '#ff6a4a'); view(9.4, 5.6, 15.5, 9.5, 3.85, 2, 40); return () => { vignette(.35); TAG8(2); outlined('남은 시간 *1시간 반*', 1330, 118); outlined('집까지 *2시간*', 1505, 158); };",
         walk="SC.d1(22.36, 2.66); h.face('harusmile'); view(1.0, 4.6, 19.6, -.05, 3.9, 1.5, 42); return () => { vignette(.35); TAG8(2); outlined('태어나서 처음으로', 1330, 118); outlined('*걸어봄*', 1510, 190); };")
env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
for n, c in V.items():
    os.makedirs(f'{D}/build/cv_{n}', exist_ok=True); open(f'{D}/build/cv_{n}/main.js', 'w').write(s[:i] + TAG + 'start(TL, SC, () => { ' + c + ' }, compose);\n')
    ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep2v2/build/cv_{n}', 'cover', f'{D}/build/cover_{n}.png'], env=env))
assert all(p.wait() == 0 for p in ps)
