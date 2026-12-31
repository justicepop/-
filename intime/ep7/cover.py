# 7편 표지: python3 cover.py  영상에서 하루치가 백만 년 통을 든 장면 그대로. 딱지와 어두운 바탕은 2편 표지 것을 씀
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/main.js').read(); i = s.rindex('start(TL, SC,'); B = D + '/build'
q = open(D + '/../ep2v2/cover.py').read(); BADGE = re.search(r'BADGE = """(.*?)"""', q, re.S)[1]; FADE = re.search(r'^FADE = "(.*)"$', q, re.M)[1]
END = "return () => { vignette(.35); " + FADE + "BADGE(7); outlined('백만 년', 468, 112, 1, '#fff', 632); outlined('주인장 인생영화', 1308, 128); outlined('*<인타임>*', 1512, 233); };"
Y = "put2(sy, 2.75, 0, -2.2, -.25); sy.pose({ aL: -2.7, aR: -.15, zL: .35, zR: -.1, hy: -.1, hx: -.1 }); "   # 실비아가 화면 안에 들어오게 옮김
V = dict(a="SC.c1(18.79, 1.49); " + Y + "view(-.45, 5.0, 17.6, -.65, 5.0, 0, 44); ")   # 통이 딱지에 안 가리고 얼굴이 제목 위로 오게 화면만 옮김
if __name__ == '__main__':
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
    for n, c in V.items():
        os.makedirs(f'{B}/cv_{n}', exist_ok=True); open(f'{B}/cv_{n}/main.js', 'w').write(s[:i] + BADGE + 'start(TL, SC, () => { ' + c + END + ' }, compose);\n')
        ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep7/build/cv_{n}', 'cover', f'{B}/cover_{n}.png'], env=env))
    assert all(p.wait() == 0 for p in ps)
