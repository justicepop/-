# 5편 표지: python3 cover.py  영상에서 실비아가 웃으며 뛰는 장면 그대로. 딱지와 어두운 바탕은 2편 표지 것을 씀
import os, re, subprocess
D = os.path.dirname(os.path.abspath(__file__)); s = open(D + '/main.js').read(); i = s.rindex('start(TL, SC,'); B = D + '/build'
q = open(D + '/../ep2v2/cover.py').read(); BADGE = re.search(r'BADGE = """(.*?)"""', q, re.S)[1]; FADE = re.search(r'^FADE = "(.*)"$', q, re.M)[1]
END = "return () => { vignette(.35); " + FADE + "BADGE(5); outlined('주인장 인생영화', 1308, 128); outlined('*<인타임>*', 1512, 233); };"
OFF = "SC.d8(%s, %s); cam.setViewOffset(1080, 1920, %s, %s, %s, %s); cam.updateProjectionMatrix(); "
V = dict(a=OFF % (37.4, 3.0, -20, -40, 1190, 2116) + "sy.tails[1].rotation.set(-.15, 0, .02); DAWN(-47.6, { hemi: 1.45, dir: [-9, 12, 10], sc: '#ffcf8a', sun: 2.1, pt: [['#fff0e0', 55, [0, 7, -37.6]]] }); fx.bloom = .3; ")   # 얼굴이 하얗게 뜨지 않게 빛만 낮춤
if __name__ == '__main__':
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip()); ps = []
    for n, c in V.items():
        os.makedirs(f'{B}/cv_{n}', exist_ok=True); open(f'{B}/cv_{n}/main.js', 'w').write(s[:i] + BADGE + 'start(TL, SC, () => { ' + c + END + ' }, compose);\n')
        ps.append(subprocess.Popen(['node', D + '/../render.js', f'ep5/build/cv_{n}', 'cover', f'{B}/cover_{n}.png'], env=env))
    assert all(p.wait() == 0 for p in ps)
