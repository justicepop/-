# 3편 표지: python3 cover.py  (먼저 python3 make.py 를 한 번 실행). 딱지와 어두운 바탕은 2편 표지 것을 그대로 씀
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/build/r/main.js').read(); i = s.rindex('start(TL, SC,')
q = open(D + '/../ep2v2/cover.py').read(); BADGE = re.search(r'BADGE = """(.*?)"""', q, re.S)[1]; FADE = re.search(r'^FADE = "(.*)"$', q, re.M)[1]
# cam.setViewOffset: 영상 화면을 그대로 두고 위아래로만 옮기거나 확대
OFF = "cam.setViewOffset(1080, 1920, %s, %s, %s, %s); cam.updateProjectionMatrix(); "
END = "return () => { vignette(.35); " + FADE + "BADGE(3); outlined('주인장 인생영화', 1308, 128); outlined('*<인타임>*', 1512, 233); };"
V = dict(one="SC.f1(38.2, 2.2); " + OFF % (-55, 452, 1080, 1920),
         hands="SC.f2(39.9, 1.4); " + OFF % (0, 215, 1080, 1920),
         run="SC.e2(28.5, .5); " + OFF % (0, 330, 1080, 1920))
if __name__ == '__main__':
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
    for n, c in V.items():
        os.makedirs(f'{D}/build/cv_{n}', exist_ok=True); open(f'{D}/build/cv_{n}/main.js', 'w').write(s[:i] + BADGE + 'start(TL, SC, () => { ' + c + END + ' }, compose);\n'); subprocess.run(['cp', D + '/build/r/timeline.json', f'{D}/build/cv_{n}/'])
        ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep3v2/build/cv_{n}', 'cover', f'{D}/build/cover_{n}.png'], env=env))
    assert all(p.wait() == 0 for p in ps)
