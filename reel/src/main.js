import * as THREE from 'three';
import { person, VILLAGERS, HERO, box, canvasTex } from './people.js';
import { plaza, bedroom, rocket, luggage, carton, truck, ball, put } from './sets.js';

await Promise.all([document.fonts.load('900 40px P', '가'), document.fonts.load('700 40px P', '가')]);
const TL = await (await fetch('/src/timeline.json')).json();
const W = 1080, H = 1920;
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.NoToneMapping;
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out);
const g2 = out.getContext('2d');

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, W / H, .1, 600);
const hemi = new THREE.HemisphereLight('#ffffff', '#b9a88c', 1.75); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3dc', 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
scene.add(sun, sun.target);

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k = (t, a, b) => clamp((t - a) / (b - a));
const io = u => u * u * (3 - 2 * u);
const outBack = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const lerp = (a, b, u) => a + (b - a) * u;
const S = Math.sin, PI = Math.PI;
const L = Object.fromEntries(TL.lines.map(l => [l.id, l]));
const talking = (t, id) => { const l = L[id]; return t >= l.at && t < l.at + l.dur && Math.floor((t - l.at) * 9) % 2 === 0; };
const speaking = (t, id) => { const l = L[id]; return t >= l.at && t < l.at + l.dur; };
const view = (px, py, pz, lx, ly, lz, fov = 40) => { cam.fov = fov; cam.position.set(px, py, pz); cam.up.set(0, 1, 0); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); sun.target.position.set(lx, 0, lz); };
const DAY = { bg: '#8fcdf2', hemi: 2.35, sun: 2.3, sc: '#fff3dc', dir: [12, 26, 18] };
const NIGHT = { bg: '#141b3f', hemi: 1.45, sun: 1.3, sc: '#aebfff', dir: [-12, 26, 18] };
const INDOOR = { bg: '#e9d6b4', hemi: 2.4, sun: 1.9, sc: '#fff0d8', dir: [8, 24, 16] };
const HUSH = { bg: '#b9c7d2', hemi: 2.0, sun: 1.4, sc: '#eef2ff', dir: [12, 26, 18] };
const light = m => { scene.background = new THREE.Color(m.bg); hemi.intensity = m.hemi; sun.intensity = m.sun; sun.color.set(m.sc); sun.position.copy(sun.target.position).add(new THREE.Vector3(...m.dir)); };

// ---------- world ----------
const world = {}; const mk = (n, o) => { world[n] = o; o.visible = false; scene.add(o); return o; };
const pl = mk('plaza', plaza()), bd = mk('bedroom', bedroom());
const grp = n => mk(n, new THREE.Group());
const cast = (g, spec) => { const p = person(spec); g.add(p.root); return p; };

const g1 = grp('g1'), h1 = cast(g1, HERO);
const pile = luggage(); pile.position.y = 5.86; h1.body.add(pile); const extra = carton(1.7, 1.2, 1.5, '#e0b27c'); pile.add(extra);
put(g1, truck(), -5.0, 0, -9.5, .28);
const queue = VILLAGERS.map((v, i) => { const p = cast(g1, v); p.load = carton(1.7 + (i * 7 % 4) * .2, 1 + (i * 5 % 3) * .25, 1.4, ['#c99a63', '#b98a55', '#d3a873'][i % 3]); p.load.position.y = 5.8; p.body.add(p.load); return p; });

const gg2 = grp('g2'), h2 = cast(gg2, HERO), f2 = cast(gg2, VILLAGERS[0]), by2 = [1, 2, 4, 5].map(i => cast(gg2, VILLAGERS[i]));
const g3 = grp('g3'), PJ = { ...HERO, shirt: '#9fc3ea', pants: '#9fc3ea', shoes: '#eebb95', tag: null }, h3 = cast(g3, PJ);
const phone = box(.3, 1.15, .6, '#e8505b', .08); phone.position.set(-1.02, .72, .5); phone.rotation.x = -.35; h3.head.add(phone);
const g3b = grp('g3b'), h3b = cast(g3b, PJ), look3 = [3, 6, 7].map(i => cast(g3b, VILLAGERS[i]));
const dust = [...Array(10)].map(() => { const m = ball(.5, '#e8e2d4', { transparent: true, opacity: .8 }); m.castShadow = false; g3b.add(m); return m; });

const g5 = grp('g5'), h5 = cast(g5, HERO), f5 = cast(g5, VILLAGERS[4]), by5 = [2, 3, 7].map(i => cast(g5, VILLAGERS[i]));
{ const t = box(2.6, .3, 2, '#a86f43', .1); t.position.set(0, 2.5, 0); const l = box(.5, 2.4, .5, '#7d5231', .1); l.position.set(0, 1.2, 0); g5.add(t, l); }
const g5b = grp('g5b'), h5b = cast(g5b, HERO), dad = cast(g5b, { skin: '#e2ab84', hair: '#b9b4ab', shirt: '#8a5a44', pants: '#4a4640', glasses: true, tag: '김', style: 'short' });

const g6 = grp('g6'), man = cast(g6, { skin: '#f0c4a0', hair: '#3b2a22', shirt: '#f4f1ea', pants: '#23283a', style: 'short' }), girl = cast(g6, { skin: '#f3cfae', hair: '#5a3222', shirt: '#e58aa5', pants: '#f3cfae', skirt: '#c65f80', style: 'long' });
const rk = rocket(); rk.scale.setScalar(1.35); g6.add(rk);
[2.55, 3.55].forEach(y => { const b = box(2.12, .22, 1.2, '#d8463d', .05); b.position.y = y; man.body.add(b); (man.straps ||= []).push(b); });
const puffs = [...Array(26)].map(() => { const m = ball(1, '#e9ebf2', { transparent: true, opacity: .9 }); m.castShadow = false; g6.add(m); return m; });
{ const n = 900, a = new Float32Array(n * 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const th = rnd() * 2 * PI, y = .02 + rnd() * .98, r = Math.sqrt(1 - y * y); a.set([S(th) * r * 250, y * 250, Math.cos(th) * r * 250], i * 3); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(a, 3)); g6.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: '#fff8dc', size: 4.2, sizeAttenuation: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 24), new THREE.MeshBasicMaterial({ color: '#fff2c2' })); moon.position.set(-34, 74, -150); g6.add(moon); }

const g7 = grp('g7'); const crowd = []; { let i = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const p = cast(g7, VILLAGERS[(i * 5 + r) % 9]); p.home = [(c - 1.5) * 3.5 + (r % 2 ? .9 : -.5), 0, -r * 4.2 - 2 + (c % 2) * .8]; p.ph = i * 1.7; crowd.push(p); i++; } }
const g8 = grp('g8'), h8 = cast(g8, HERO), f8 = cast(g8, VILLAGERS[1]), run8 = [0, 7, 2, 4, 5, 8].map(i => cast(g8, VILLAGERS[i]));
const tape = new THREE.Mesh(new THREE.PlaneGeometry(.84, .26), new THREE.MeshStandardMaterial({ color: '#d9dde2', side: THREE.DoubleSide })); g8.add(tape);

const show = (...n) => { for (const q in world) world[q].visible = n.includes(q); };
const walk = (t, f = 1.6, a = .7) => { const s = S(t * f * 2 * PI) * a; return { lL: s, lR: -s, aL: -s, aR: s, bob: Math.abs(S(t * f * 2 * PI)) * .12 }; };

// ---------- 2D overlay ----------
const roundRect = (x, y, w, h, r) => { g2.beginPath(); g2.roundRect(x, y, w, h, r); };
function badge(txt, u) {
  const s = outBack(clamp(u)); g2.save(); g2.translate(W / 2, 228); g2.scale(s, s);
  g2.font = '900 74px P'; const w = g2.measureText(txt).width + 96;
  g2.shadowColor = '#0004'; g2.shadowBlur = 18; g2.shadowOffsetY = 6; roundRect(-w / 2, -64, w, 128, 40); g2.fillStyle = '#1b2150'; g2.fill(); g2.shadowColor = 'transparent';
  g2.fillStyle = '#ffe27a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(txt, 0, 5); g2.restore();
}
function outlined(txt, y, fs, u = 1, fill = '#fff', sw = .24) {
  const s = .85 + .15 * outBack(clamp(u)); g2.save(); g2.translate(W / 2, y); g2.scale(s, s); g2.font = `900 ${fs}px P`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  const ls = txt.split('\n'); ls.forEach((q, i) => { const yy = (i - (ls.length - 1) / 2) * fs * 1.24; g2.strokeStyle = '#0c0c10'; g2.lineWidth = fs * sw; g2.strokeText(q, 0, yy); g2.fillStyle = fill; g2.fillText(q, 0, yy); }); g2.restore();
}
function bubble(txt, p3, u, dx = 0, dy = 0) {
  const v = p3.clone().project(cam); let x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
  const s = outBack(clamp(u)); if (s <= 0) return;
  g2.save(); g2.font = '700 62px P'; const ls = txt.split('\n'); const w = Math.max(...ls.map(q => g2.measureText(q).width)) + 84, h = ls.length * 78 + 52;
  const bx = clamp(x + dx, w / 2 + 50, W - w / 2 - 50), by = Math.max(y - h / 2 - 50 + dy, 330 + h / 2);
  g2.translate(x, y); g2.scale(s, s); g2.translate(-x, -y);
  const tx = clamp(x, bx - w / 2 + 60, bx + w / 2 - 60);
  g2.beginPath(); g2.roundRect(bx - w / 2, by - h / 2, w, h, 44); g2.moveTo(tx - 28, by + h / 2 - 3); g2.lineTo(tx + (x > tx ? 12 : x < tx ? -12 : 0), by + h / 2 + 42); g2.lineTo(tx + 28, by + h / 2 - 3);
  g2.strokeStyle = '#20222a'; g2.lineWidth = 12; g2.lineJoin = 'round'; g2.stroke(); g2.fillStyle = '#fff'; g2.fill();
  g2.fillStyle = '#17181e'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; ls.forEach((q, i) => g2.fillText(q, bx, by + (i - (ls.length - 1) / 2) * 78 + 4)); g2.restore();
}
function stamp(dt, y = 620, hold = 1.3) {
  if (dt < -.13 || dt > hold) return;
  const u = k(dt, -.13, 0), s = dt < 0 ? lerp(3.4, 1, u * u) : 1 + .07 * Math.exp(-dt * 14) * Math.cos(dt * 50);
  g2.save(); g2.globalAlpha = Math.min(dt < 0 ? .25 + .75 * u : 1, k(hold - dt, 0, .12)); g2.translate(W / 2, y); g2.rotate(-.13); g2.scale(s, s);
  g2.font = '900 150px P'; const w = g2.measureText('계약 성립').width + 110;
  if (dt >= 0) { g2.shadowColor = '#0006'; g2.shadowBlur = 26; g2.shadowOffsetY = 12; }
  roundRect(-w / 2, -125, w, 250, 26); g2.fillStyle = '#fffaf5'; g2.fill(); g2.shadowColor = 'transparent';
  g2.strokeStyle = '#bf2430'; g2.lineWidth = 17; roundRect(-w / 2 + 17, -108, w - 34, 216, 16); g2.stroke();
  g2.fillStyle = '#bf2430'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('계약 성립', 0, 8); g2.restore();
  if (dt >= 0 && dt < .3) { g2.save(); g2.globalAlpha = 1 - dt / .3; g2.strokeStyle = '#fff'; g2.lineWidth = 14; g2.lineCap = 'round'; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, r1 = 480 + dt * 700, r2 = r1 + 95; g2.beginPath(); g2.moveTo(W / 2 + Math.cos(a) * r1, y + S(a) * r1 * .55); g2.lineTo(W / 2 + Math.cos(a) * r2, y + S(a) * r2 * .55); g2.stroke(); } g2.restore(); }
}
const caption = (t, id, y = 1300, fs = 80) => { const l = L[id]; if (t >= l.at - .05 && t < l.at + l.dur + .35) outlined(l.text, y, fs, k(t, l.at - .05, l.at + .1)); };
const say = (t, id, p, end, dx, dy) => { const l = L[id]; if (t >= l.at - .05 && t < end) bubble(l.text, p, k(t, l.at - .05, l.at + .13), dx, dy); };

// ---------- scenes ----------
const C = TL.scenes, ST = TL.stamps;
// 짐 탑을 머리 위로 들고 비틀거리기
const haul = (t, k = 1) => {
  const w = S(t * 3.1) * .055 + S(t * 5.3) * .025, st = S(t * 8.5);
  pile.userData.items.forEach((m, i) => { m.position.set(S(t * 3.1 - i * .45) * .07 * i * k, m.userData.y, 0); m.rotation.set(0, S(i * 2.3) * .22, S(t * 3.1 - i * .45) * .022 * i * k); });
  h1.pose({ aL: -3.02 + S(t * 31) * .03, aR: -3.02 - S(t * 29) * .03, zL: .02, zR: -.02, lL: st * .22, lR: -st * .22, bob: Math.abs(st) * .1 + S(t * 37) * .015, hz: w * .8, hx: -.05 }); h1.body.rotation.z = w;
};
const strain = t => Math.floor(t * 7) % 2 ? 'strain' : 'strain2';
const SC = {
  s1(t) {
    show('plaza', 'g1'); const u = t - C.s1[0]; h1.at(S(t * 1.7) * .22, 0, 0, S(t * 1.3) * .05); haul(t, 1.25); h1.face(strain(t)); extra.visible = false; queue.forEach(p => p.root.visible = false);
    view(.4, 5.6, lerp(18.6, 17.0, io(k(u, 0, 3))), 0, 6.1, 0, 40); light(DAY);
    return () => { badge('7일차', 1); outlined('이삿짐만 아홉 번째', 385, 92, 1, '#ffe27a'); caption(t, 'n1', 1470, 92); };
  },
  s2(t) {
    show('plaza', 'g2'); const st = ST.s2, dt = t - st, sh = dt > 0;
    const wu = k(t, C.s2[0], C.s2[0] + 1.7), hx = -1.8; h2.at(hx, 0, lerp(-9, 0, wu), lerp(0, .5, io(k(t, C.s2[0] + 1.4, C.s2[0] + 1.9)))); f2.at(1.8, 0, lerp(-3, 0, io(wu)), -.5);
    const wv = !sh && speaking(t, 'c1');
    h2.pose(wu < 1 ? walk(t) : { aL: 0, aR: wv ? -2.7 : 0, zR: wv ? -.35 + S(t * 16) * .28 : -.06, hz: wv ? .08 : 0, bob: sh ? .35 * Math.max(0, S(dt * 12)) * (dt < .26 ? 1 : 0) : 0 });
    f2.pose({ ...(wu < 1 ? walk(t + .3) : {}), ...(wu >= 1 && !sh ? { aL: -2.6, zL: .3 + S(t * 14) * .2 } : {}), ...(sh ? { bob: .35 * Math.max(0, S(dt * 12)) * (dt < .26 ? 1 : 0) } : {}) });
    h2.face(sh ? 'shock' : speaking(t, 'c1') ? (talking(t, 'c1') ? 'happy' : 'talk') : 'smile'); f2.face(sh ? 'shock' : 'smile');
    by2.forEach((p, i) => { const s = i % 2 ? 1 : -1; p.at(s * (5.1 + (i > 1 ? 1.3 : 0)), 0, -8 - i * 3.4, -s * .4); p.pose(sh && dt < .5 ? { aL: -.4, aR: -.4 } : { hz: S(t * 2 + i) * .05 }); p.face(sh ? 'shockshut' : 'flat'); });
    const z = lerp(20, 17.2, io(k(t, C.s2[0], C.s2[1]))); view(0, 4.6, z, 0, 5.0, 0, 40); light(DAY);
    return () => { badge('1일차', k(t, C.s2[0], C.s2[0] + .25)); caption(t, 'n2', 1330); if (!sh) say(t, 'c1', h2.headWorld(), st, 120); stamp(dt, 560, 1.7); if (dt > .5) outlined('진짜 가야 함', 1330, 84, k(dt, .5, .65)); };
  },
  s3(t) {
    const st = ST.s3, dt = t - st, cut = st + .75;
    if (t < cut) {
      show('bedroom', 'g3'); const sh = dt > 0; h3.root.position.set(0, 2.35, -1.4); h3.root.rotation.set(-.72, 0, 0);
      h3.pose({ aR: -2.25, zR: .1, aL: sh ? -1.4 : -.3, zL: .25, lL: -.82, lR: -.82, hx: .25, hz: -.12, bob: sh ? .5 * Math.max(0, S(dt * 11)) * (dt < .29 ? 1 : 0) : 0 }); h3.face(sh ? 'shock' : talking(t, 'c2') ? 'happy' : 'talk');
      view(1.2, 10.3, lerp(10.6, 9.4, k(t, C.s3[0], st)), 0, 4.9, -2.6, 42); light(INDOOR);
      return () => { badge('3일차', k(t, C.s3[0], C.s3[0] + .25)); if (!sh) say(t, 'c2', h3.headWorld(2.1), st, 0, -10); stamp(dt, 1130, .75); };
    }
    show('plaza', 'g3b'); const r = t - cut, z = r * 17;
    h3b.at(S(t * 7) * .25, 0, z, 0); const s = S(r * 3.4 * 2 * PI); h3b.pose({ lL: s * 1.15, lR: -s * 1.15, aL: -s * 1.5, aR: s * 1.5, lean: .22, bob: Math.abs(s) * .45, hx: -.15, hz: s * .06 }); h3b.face('run');
    dust.forEach((m, i) => { const a = ((r * 2.2 + i / 10) % 1); m.position.set(S(i * 4.1) * .9, .3 + a * 1.1, z - 1 - a * 5); m.scale.setScalar(.45 + a * 1.1); m.material.opacity = .8 * (1 - a); m.visible = r > .05; });
    look3.forEach((p, i) => { p.at(i % 2 ? 5 : -5, 0, 8 + i * 9, (i % 2 ? -1 : 1) * 1.0); p.pose({ hy: 0 }); p.face('shockshut'); });
    view(S(r * 21) * .07 + 1.1, 3.6 + S(r * 27) * .08, z + 11.5, 0, 4.5, z, 46); light(DAY);
    return () => { badge('3일차', 1); const left = Math.max(0, 299 - Math.floor(r * 95)); outlined(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, 420, 170, 1, left < 130 ? '#ff5b4d' : '#fff', .17); caption(t, 'n3', 1450); };
  },
  s4(t) {
    show('plaza', 'g1'); const u = t - C.s4[0], hit = L.c3.at + 1.35, b = t > hit; h1.at(0, 0, 0); haul(t, b ? 1.5 : 1); h1.face(b ? 'shock' : strain(t)); if (b) h1.body.position.y -= .28 * Math.exp(-(t - hit) * 7);
    queue.forEach((p, i) => { p.root.visible = true; const give = i === 0 && t > L.c3.at + 1.05; p.at(i === 1 ? 5.7 : i ? 5.0 - i * .24 : 3.3, 0, i ? 1.6 + i * 2.7 : .9, i ? -PI + .12 : -.75); const st = S(t * 4 + i * 1.3); p.load.visible = !give;
      p.pose({ aL: give ? -1.2 : -3.0, aR: give ? -1.2 : -3.0, zL: .02, zR: -.02, hz: S(t * 3 + i) * .05, bob: Math.abs(st) * .08 }); p.face(i === 0 && talking(t, 'c3') ? 'happy' : 'smile'); });
    extra.visible = t > L.c3.at + 1.05; const q3 = k(t, L.c3.at + 1.05, hit), top = pile.userData.top - .55; extra.position.set(lerp(3.2, S(t * 3.1 - 2.2) * .4, q3), lerp(0, top, q3) + S(q3 * PI) * 3.2, 0); extra.rotation.z = (1 - q3) * 3 + (b ? S(t * 3.1 - 2.2) * .13 : 0);
    const q = io(k(u, .35, 2.0)), q2 = io(k(t, L.c3.at - .35, L.c3.at + .05)); const far = [lerp(.4, -4.5, q), lerp(5.6, 17.5, q), lerp(17.0, 37, q), lerp(0, 1.7, q), lerp(6.1, 3.2, q), lerp(0, 9, q)], near = [-2.2, 6.8, 21, 1.0, 7.1, 0];
    view(...far.map((x, i) => lerp(x, near[i], q2)), 40); light(DAY);
    return () => { badge('7일차', k(u, 0, .25)); caption(t, 'n4', 1470); if (t > L.c3.at) say(t, 'c3', queue[0].headWorld(), C.s4[1], -30, 0); if (t > hit + .1) outlined('열 번째 등장', 1470, 92, k(t, hit + .1, hit + .25), '#ffe27a'); };
  },
  s5(t) {
    const st = ST.s5, dt = t - st, c1 = st + .75, c2 = L.c5.at - 1.0;
    if (t < c2) {
      show('plaza', 'g5'); const lose = io(k(t, st - .32, st - .08)), sh = dt > 0, w = sh ? 0 : S(t * 19) * .07;
      h5.at(-2.25, 0, 0, .98); f5.at(2.25, 0, 0, -.98);
      const a = t < c1 ? 1 : 0; h5.pose({ aL: a ? -1.75 + w + lose * .45 : 0, zL: -.12 - lose * .4, aR: 0, lean: .1 * a, hz: w * .5 }); f5.pose({ aR: -1.75 + w + lose * .45, zR: .12 - lose * .3, lean: .1, hz: w * .5 });
      h5.face(sh ? 'shock' : speaking(t, 'c4') ? (talking(t, 'c4') ? 'shout' : 'grit') : 'grit'); f5.face(sh ? 'happy' : 'grit');
      by5.forEach((p, i) => { p.at((i - 1) * 3.9, 0, -5.6 - (i % 2) * 1.4, -(i - 1) * .3); p.pose({ aL: -2.6 + S(t * 13 + i) * .3, aR: -2.6 - S(t * 13 + i) * .3, zL: .3, zR: -.3, bob: Math.abs(S(t * 8 + i)) * .25 }); p.face('happy'); });
      if (t < c1) { h5.setTag('김'); view(lerp(-1.2, .3, k(t, C.s5[0], st)), 5, lerp(18.4, 16.8, k(t, C.s5[0], st)), 0, 4.8, 0, 42); }
      else { const f = k(t, c1 + .3, c1 + .62); h5.at(0, 0, 0, 0); f5.root.visible = false; by5.forEach(p => p.root.visible = true); h5.setTag(f < .5 ? '김' : '박'); h5.tag.scale.x = Math.max(.03, Math.abs(Math.cos(f * PI))); h5.pose({ hx: .32, aL: -.2, aR: -.2 }); h5.face('shock'); g5.children.forEach(o => { if (o.isMesh) o.visible = false; }); view(.25, 4.7, lerp(7.6, 6.6, k(t, c1, c2)), .1, 3.75, 0, 42); }
      if (t < c1) { f5.root.visible = true; h5.tag.scale.x = 1; g5.children.forEach(o => o.visible = true); }
      light(DAY);
      return () => { badge('14일차', k(t, C.s5[0], C.s5[0] + .25)); if (!sh) say(t, 'c4', h5.headWorld(), st, 180); stamp(dt, 560, .75); caption(t, 'n5', 1490, 100); if (t > c1 + .45 && t < c1 + .7) { g2.fillStyle = `rgba(255,255,255,${.7 * (1 - k(t, c1 + .45, c1 + .7))})`; g2.fillRect(0, 0, W, H); } };
    }
    show('plaza', 'g5b'); h5b.setTag('박'); h5b.at(-1.8, 0, 0, .62); dad.at(1.8, 0, 0, -.62); const q = speaking(t, 'c5') || t > L.c5.at;
    h5b.pose({ aL: q ? 0 : -1.9, aR: q ? 0 : -1.9, zL: .2, zR: -.2 }); h5b.face(q ? 'shockshut' : 'happy'); dad.pose({ hz: q ? .16 : 0, hx: .05 }); dad.face(talking(t, 'c5') ? 'flattalk' : 'flat');
    view(0, 4.8, lerp(17.8, 16.2, k(t, c2, C.s5[1])), 0, 4.8, 0, 40); light(DAY);
    return () => { badge('14일차', 1); if (t < L.c5.at - .1) bubble('아빠 나 왔어!', h5b.headWorld(), k(t, c2, c2 + .15), 80); say(t, 'c5', dad.headWorld(), 99, -60); };
  },
  s6(t) {
    const st = ST.s6, dt = t - st, lo = st + .85, end = L.n6.at - .1; show('plaza', 'g6');
    const fly = Math.max(0, t - lo - .25), y = fly * fly * 22 + (t > lo ? 0 : 0), on = t >= st + .3;
    girl.at(1.8, 0, 0, -.62); man.at(-2.0, y, on ? 0 : 0, on ? .25 : .62); rk.visible = on; man.straps.forEach(b => b.visible = on); const rd = on ? 1 - k(t, st + .3, st + .5) : 0; rk.position.set(-2.0, 4.6 + y + rd * 14, -2.0); rk.userData.flame.forEach((f, i) => { f.visible = t > lo; f.scale.set(1, .8 + S(t * 70 + i) * .25, 1); });
    const sh = dt > 0; man.pose(on ? { aL: t > lo ? -2.7 : -.6, aR: t > lo ? -2.7 : -.6, zL: .35 + S(t * 30) * .12, zR: -.35 + S(t * 27) * .12, lL: S(t * 24) * .35, lR: -S(t * 24) * .35 } : { aL: speaking(t, 'c6') ? -2.6 : -.2, zL: .15, aR: -.1 });
    man.face(sh ? (t > lo ? 'run' : 'shock') : speaking(t, 'c6') ? (talking(t, 'c6') ? 'lovetalk' : 'love') : 'love');
    girl.pose(t > lo + .5 ? { hx: -.3, aR: -2.75, zR: -.35 + S(t * 9) * .25 } : { hz: sh ? 0 : .1 }); girl.face(sh ? 'flat' : 'love');
    puffs.forEach((m, i) => { const born = lo + (i / 26) * .9, a = t - born; m.visible = a > 0 && a < 2.4 && t < end; if (m.visible) { const an = i * 2.4, r = 1 + a * 3.2; m.position.set(-2 + Math.cos(an) * r, .5 + a * .5, -1.2 + S(an) * r * .5); m.scale.setScalar(.6 + a * .9); m.material.opacity = .85 * (1 - a / 2.4); } });
    if (t < end) { const f = io(k(t, lo + .3, lo + .9)); view(0, lerp(4.8, 4.2, f), lerp(lerp(18, 16.8, k(t, C.s6[0], st)), 20, f), 0, lerp(4.9, 4.9 + Math.min(y * .75, 15), f), 0, 42); }
    else view(lerp(.4, .9, k(t, end, C.s6[1])), 3.4, 14.5, .9, 5.9, 0, 42);
    light(NIGHT);
    return () => { badge('21일차', k(t, C.s6[0], C.s6[0] + .25)); if (!sh) say(t, 'c6', man.headWorld(), st, 200); stamp(dt, 560, .85); caption(t, 'n6', 1390);
      if (t > end) { const p = k(t, end + .5, end + .75) * (1 - k(t, end + .95, end + 1.35)); if (p > 0) { g2.save(); g2.translate(300, 480); g2.rotate(t * 1.2); g2.fillStyle = '#fffbe0'; g2.shadowColor = '#fff2a8'; g2.shadowBlur = 40; g2.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 15 : 95) * p, a = i * PI / 4; g2[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, S(a) * r); } g2.closePath(); g2.fill(); g2.restore(); } } };
  },
  s7(t) {
    show('plaza', 'g7'); const u = t - C.s7[0]; crowd.forEach((p, i) => { p.at(...p.home, 0); const n = u > 2.2 ? Math.max(0, S((u - 2.2) * 9)) * .3 : 0; p.pose({ hx: n, hy: S(u * .8 + p.ph) * .22 * (1 - k(u, 1.9, 2.2)) }); p.face('tape'); });
    view(0, 8.4, lerp(18.8, 17.6, k(t, ...C.s7)), 0, 4.9, 0, 40); light(HUSH);
    return () => { badge('30일차', k(u, 0, .25)); caption(t, 'n7', 1400, 92); if (u > 1.4) outlined('31일차는 댓글에서 뽑은 빈말로 감', 372, 64, k(u, 1.4, 1.6), '#ffe27a'); };
  },
  s8(t) {
    show('plaza', 'g8'); const s0 = C.s8[0], pe = L.c7.at - .15, st = ST.s8, dt = t - st;
    f8.at(1.8, 0, lerp(-7, 0, io(k(t, s0, s0 + .5))), -.55); f8.pose(t < s0 + .5 ? walk(t, 2) : { hx: 0, aL: t > pe + .8 ? -1.7 : 0, aR: t > pe + .8 ? -1.7 : 0, zL: -.2 + S(t * 25) * .2, zR: .2 - S(t * 25) * .2 }); f8.face(t > pe + .5 ? 'tapeshock' : 'tape');
    const off = t > pe; h8.at(-1.8, 0, 0, .55); h8.pose(off ? { aR: -2.7, zR: -.35 + S(t * 16) * .28, hz: .08 } : { aR: t > pe - .25 ? -2.2 : 0, zR: t > pe - .25 ? .55 : 0 }); h8.face(off ? (talking(t, 'c7') ? 'happy' : 'talk') : t > s0 + .3 ? 'tapehappy' : 'tape');
    tape.visible = off; const a = t - pe; tape.position.set(-2.9 - a * 5, 5 + a * 4 - a * a * 14, 1.6); tape.rotation.set(a * 9, a * 5, a * 7);
    run8.forEach((p, i) => { const x = (i - 2.5) * 2.3, r = k(t, pe + .5, st + .3); p.at(lerp(x * 1.25, x * .95, r), 0, lerp(-19 - (i % 3) * 3, -3.2 - (i % 2) * 1.6, r), 0); const w = S((t + i * .13) * 3.2 * 2 * PI); p.pose(t > pe + .5 ? { lL: w, lR: -w, aL: -2.7 + w * .2, aR: -2.7 - w * .2, zL: .25, zR: -.25, lean: .15, bob: Math.abs(w) * .3 } : {}); p.face(t > pe + .4 ? 'tapeshock' : 'tape'); });
    view(0, 4.6, lerp(18.4, 16.8, k(t, s0, st)), 0, 5.0, 0, 40); light(t > pe ? DAY : HUSH); const d = k(t, st - .7, st); sun.intensity *= 1 - d * .5; hemi.intensity *= 1 - d * .25;
    return () => { badge('30일차', 1); say(t, 'c7', h8.headWorld(), 99, 140); stamp(dt, 620, 9); };
  },
};

let last = null;
function draw(t) {
  const id = Object.keys(C).find(q => t >= C[q][0] - 1e-6 && t < C[q][1] - 1e-6) || 's8';
  const pd = pl.userData; pd.flags.forEach(m => m.visible = !m.userData.front || id === 's3'); pd.clouds.forEach(([c]) => c.visible = id !== 's6'); pd.flags.forEach(m => m.rotation.x = S(t * 4 + m.userData.f) * .28); pd.clouds.forEach(([c, x]) => c.position.x = x + t * .25);
  const ov = SC[id](t);
  const s = ST[id]; if (s != null && t >= s) { const e = Math.exp(-(t - s) * 9) * .32; cam.position.x += S(t * 91) * e; cam.position.y += Math.cos(t * 77) * e; }
  cam.updateMatrixWorld(); R.render(scene, cam); g2.drawImage(R.domElement, 0, 0); ov();
}
window.frame = async (t, q = .95) => { draw(t); const b = await new Promise(r => out.toBlob(r, 'image/jpeg', q)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
window.cover = () => { pl.userData.flags.forEach(m => m.visible = !m.userData.front); SC.s1(1.2); view(.4, 5.2, 15.4, 0, 5.05, 0, 40); cam.updateMatrixWorld(); R.render(scene, cam); g2.drawImage(R.domElement, 0, 0); g2.save(); g2.translate(0, 100); badge('7일차', 1); g2.restore(); outlined('이삿짐만\n아홉 번째', 1450, 190, 1, '#ffe27a', .2); return out.toDataURL('image/png').split(',')[1]; };
window.TL = TL; window.ready = true;
