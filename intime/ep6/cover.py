# 6편 표지: python3 cover.py  영상에서 아이가 하루치를 안는 장면 그대로. 딱지와 어두운 바탕은 2편 표지 것을 씀
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/main.js').read(); i = s.rindex('start(TL, SC,'); B = D + '/build'
q = open(D + '/../ep2v2/cover.py').read(); BADGE = re.search(r'BADGE = """(.*?)"""', q, re.S)[1]; FADE = re.search(r'^FADE = "(.*)"$', q, re.M)[1]
END = "return () => { vignette(.35); " + FADE + "BADGE(6); outlined('주인장 인생영화', 1308, 128); outlined('*<인타임>*', 1512, 233); };"
V = dict(a="SC.d4(33.75, 2.55); view(.3, 4.9, 17.4, .2, 3.6, 0, 42); ")   # 아이 얼굴이 제목 위로 올라오게 화면만 내림
if __name__ == '__main__':
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
    for n, c in V.items():
        os.makedirs(f'{B}/cv_{n}', exist_ok=True); open(f'{B}/cv_{n}/main.js', 'w').write(s[:i] + BADGE + 'start(TL, SC, () => { ' + c + END + ' }, compose);\n')
        ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep6/build/cv_{n}', 'cover', f'{B}/cover_{n}.png'], env=env))
    assert all(p.wait() == 0 for p in ps)
