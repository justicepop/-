# 4편 표지: python3 cover.py  영상의 달 앞 점프 장면 그대로. 딱지와 어두운 바탕은 2편 표지 것을 씀
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/main.js').read(); i = s.rindex('start(TL, SC,'); B = D + '/build'
q = open(D + '/../ep2v2/cover.py').read(); BADGE = re.search(r'BADGE = """(.*?)"""', q, re.S)[1]; FADE = re.search(r'^FADE = "(.*)"$', q, re.M)[1]
END = "return () => { vignette(.35); " + FADE + "BADGE(4); outlined('주인장 인생영화', 1308, 128); outlined('*<인타임>*', 1512, 233); };"
OFF = "SC.f5(%s, %s); cam.setViewOffset(1080, 1920, %s, %s, %s, %s); cam.updateProjectionMatrix(); "
V = dict(a=OFF % (41.55, .8, -105, -170, 1290, 2293))
if __name__ == '__main__':
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
    for n, c in V.items():
        os.makedirs(f'{B}/cv_{n}', exist_ok=True); open(f'{B}/cv_{n}/main.js', 'w').write(s[:i] + BADGE + 'start(TL, SC, () => { ' + c + END + ' }, compose);\n')
        ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep4/build/cv_{n}', 'cover', f'{B}/cover_{n}.png'], env=env))
    assert all(p.wait() == 0 for p in ps)
