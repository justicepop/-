import * as THREE from 'three';
import { box, mat, canvasTex, sign } from '/reel/src/people.js';
import { ball, cyl, put, plane } from '/reel/src/sets.js';
const G = () => new THREE.Group(), glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const floor = (g, w, d, c) => { const m = plane(w, d, c); g.add(m); return m; };
const lit = (w, h, c) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(c, { fog: false }));

// 하루치의 방. userData.hands(시각)로 벽시계를 맞춤
export function room() {
  const g = G(); floor(g, 40, 40, '#5b4a5c'); put(g, box(34, 22, .5, '#4a5690', 0), 0, 11, -5.5);
  put(g, box(34, .7, .3, '#39437a', 0), 0, .35, -5.2); const rug = box(13, .12, 9, '#7a6390', .05); put(g, rug, 0, .06, 1);
  const so = '#c0705a', sd = '#a55b48'; put(g, box(9.4, 1.5, 3.6, sd, .3), 0, .95, -1.2); put(g, box(9.4, 3.6, 1.2, so, .4), 0, 2.6, -2.9); [-4.6, 4.6].forEach(x => put(g, box(1.3, 2.7, 3.9, so, .4), x, 1.5, -1.2)); [-2.1, 2.1].forEach(x => put(g, box(3.9, .7, 3.1, '#cf7f68', .28), x, 1.75, -1));
  put(g, box(4.6, 5.4, .3, '#e9e4f2', .08), -4.4, 9.4, -5.2); const sky = lit(4, 4.8, '#1b2458'); put(g, sky, -4.4, 9.4, -5.02); put(g, new THREE.Mesh(new THREE.CircleGeometry(.7, 40), glow('#fff3c4')), -3.5, 10.5, -5.0); [[-3.1, 8.6], [-3.9, 7.8], [-3.0, 9.6], [-2.8, 7.6]].forEach(([x, y]) => put(g, new THREE.Mesh(new THREE.CircleGeometry(.06, 12), glow('#fff')), x, y, -5.0)); put(g, box(.18, 4.9, .1, '#e9e4f2', 0), -4.6, 10.6, -4.95);
  const c = G(); put(g, c, 2.55, 9.3, -5.1); const f = cyl(1.75, 1.75, .3, '#e9b949', 48); f.rotation.x = Math.PI / 2; c.add(f); const d = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), mat('#fffaf0')); d.position.z = .17; c.add(d);
  for (let i = 0; i < 12; i++) { const m = box(.1, i % 3 ? .18 : .32, .04, '#4a3a32', 0), a = i * Math.PI / 6; m.position.set(Math.sin(a) * 1.25, Math.cos(a) * 1.25, .19); m.rotation.z = -a; m.castShadow = false; c.add(m); }
  const hand = (l, w, z) => { const h = G(), m = box(w, l, .05, '#2b2320', 0); m.position.y = l / 2 - .1; m.castShadow = false; h.add(m); h.position.z = z; c.add(h); return h; }, hh = hand(.8, .17, .22), mh = hand(1.2, .11, .26); g.userData.hands = h => { hh.rotation.z = -h / 12 * 2 * Math.PI; mh.rotation.z = -(h % 1) * 2 * Math.PI; };
  // 과자 봉지와 그릇
  const bag = box(1.3, 1.7, .7, '#e2574a', .2); bag.rotation.z = .16; put(g, bag, 2.9, 2.85, -.4); const lb = sign(.95, .6, '과자', '#ffe27a', '#8a2a20', .7); bag.add(lb); lb.position.z = .36;
  put(g, cyl(1.0, .7, .7, '#e8e4da'), -2.9, 2.4, -.3); for (let i = 0; i < 12; i++) put(g, ball(.24, '#fff0b8'), -2.9 + Math.cos(i * 2.4) * .55, 2.82 + (i % 3) * .1, -.3 + Math.sin(i * 2.4) * .5);
  return g;
}
export function party() {
  const g = G(); floor(g, 40, 40, '#5a4334'); put(g, box(34, 22, .5, '#80624e', 0), 0, 11, -6); for (let i = -4; i <= 4; i++) put(g, box(.1, 22, .1, '#6e5342', 0), i * 3.4, 11, -5.7);
  const cs = ['#e8c04a', '#d9785a', '#7fa3a8']; for (let i = 0; i < 9; i++) { const u = i / 8, m = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.1, 3), mat(cs[i % 3])); m.rotation.x = Math.PI; m.scale.z = .15; put(g, m, -7 + 14 * u, 10.8 - 4.5 * u * (1 - u), -5.2); m.rotation.x = Math.PI; }
  const tb = G(); g.add(tb); g.userData.table = tb; put(tb, box(8, .4, 3.4, '#a87a50', .1), 0, 1.7, 2.4); [[-3.5, 1.2], [3.5, 1.2], [-3.5, 3.6], [3.5, 3.6]].forEach(([x, z]) => put(tb, box(.4, 1.6, .4, '#8a6240', .05), x, .8, z));
  const c = G(); put(tb, c, 0, 1.9, 2.4); c.scale.setScalar(.92); put(c, cyl(1.5, 1.5, .9, '#fff4e2', 40), 0, .45, 0); put(c, cyl(1.56, 1.56, .24, '#e58a8f', 40), 0, .86, 0); for (let i = 0; i < 10; i++) put(c, ball(.16, '#d6402f'), Math.cos(i * .628) * 1.25, 1.06, Math.sin(i * .628) * 1.25);
  const num = (s, x) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(.71, .9), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(190, 240, q => { q.font = '900 230px P'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = '#fff'; q.lineWidth = 22; q.strokeText(s, 95, 130); q.fillStyle = '#d6402f'; q.fillText(s, 95, 130); }) })); put(c, t, x, 1.4, .5); }; num('2', -.42); num('5', .42);
  g.userData.flames = [-.42, .42].map(x => { const f = G(), a = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), glow('#ffb12e')); a.scale.y = 1.8; const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), glow('#fff6c8')); b.scale.y = 1.7; b.position.set(0, -.06, .12); f.add(a, b); put(c, f, x, 2.02, .5); return f; });
  g.userData.smoke = [0, 1, 2, 3, 4, 5].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), new THREE.MeshBasicMaterial({ color: '#cfc6bf', transparent: true })); c.add(m); return m; }); return g;
}
export function cafe() {
  const g = G(); floor(g, 40, 40, '#6f5442'); put(g, box(34, 22, .5, '#3f6a63', 0), 0, 11, -6);
  put(g, box(18, 3.6, 2.8, '#8a5f3e', .1), 0, 1.8, 1.4); put(g, box(18.4, .36, 3.3, '#e7d3b2', .1), 0, 3.75, 1.4); for (let i = -4; i <= 4; i++) put(g, box(.12, 3.2, .1, '#734d31', 0), i * 2, 1.7, 2.84);
  put(g, sign(5.2, 2.4, '커피     4분\n샌드위치  30분\n케이크   1시간', '#1f2b2a', '#f4e6c4', .66), -1.5, 8.55, -5.6); [-6.5, 6.5].forEach(x => { put(g, cyl(.05, .05, 5, '#222'), x, 13, .2); put(g, cyl(.3, 1.0, .8, '#d9a441'), x, 10.4, .2); put(g, new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), glow('#ffe9b0')), x, 10, .2); });
  [7.6, 5.8].forEach((y, r) => { put(g, box(7, .2, 1.2, '#b98a5a', .04), 5.2, y, -5.1); for (let i = 0; i < 6; i++) put(g, cyl(.32, .26, .7, ['#e9e2d2', '#d9785a', '#e8c04a'][(i + r) % 3]), 2.7 + i, y + .45, -5); });
  const m = G(); put(g, m, 4.8, 3.9, .9); put(m, box(2.6, 2.3, 1.7, '#c9ccd1', .15), 0, 1.15, 0); put(m, box(2.0, .5, .1, '#383c44', .03), 0, 1.75, .87); put(m, box(1.4, .5, .5, '#383c44', .05), 0, .95, .9);
  const cup = G(); put(g, cup, -3.1, 3.95, 2.1); put(cup, cyl(.55, .42, 1.2, '#fff8ec'), 0, .6, 0); put(cup, cyl(.58, .55, .4, '#b5835a'), 0, .6, 0); put(cup, cyl(.6, .6, .16, '#6b4a35'), 0, 1.22, 0); g.userData.cup = cup;
  const rd = G(); put(g, rd, .3, 3.95, 2.2); put(rd, box(3.4, .4, 1.5, '#2a2f3a', .12), 0, .2, 0); const led = box(2.9, .1, .12, '#5fe08a', 0, { emissive: '#5fe08a', emissiveIntensity: 1 }); led.material = glow('#5fe08a'); put(rd, led, 0, .28, .76); g.userData.led = led; return g;
}
export function hall() { // 부잣집
  const g = G(); floor(g, 60, 60, '#efe6d6'); put(g, box(40, 26, .5, '#e9dcc4', 0), 0, 13, -10); [-9, -4.6, 4.6, 9].forEach(x => { put(g, cyl(.85, .95, 17, '#fbf6ea', 32), x, 8.5, -7.5); put(g, box(2.6, .8, 2.6, '#d9b45a', .1), x, .4, -7.5); put(g, box(2.6, .8, 2.6, '#d9b45a', .1), x, 16.6, -7.5); });
  const c = box(9.6, .08, 40, '#a93542', 0); put(g, c, 0, .04, 6); [-4.8, 4.8].forEach(x => put(g, box(.3, .1, 40, '#e0bb5e', 0), x, .06, 6));
  [0].forEach(x => { put(g, box(6.4, 9.5, .3, '#d9b45a', .1), x, 7.6, -9.6); put(g, lit(5.6, 8.7, '#bfe3f4'), x, 7.6, -9.4); put(g, box(.2, 8.7, .1, '#d9b45a', 0), x, 7.6, -9.3); put(g, box(5.6, .2, .1, '#d9b45a', 0), x, 8.4, -9.3); });
  const ch = G(); put(g, ch, 0, 13.6, -2); put(ch, cyl(.08, .08, 5, '#d9b45a'), 0, 2.4, 0); put(ch, cyl(2.4, 2.4, .2, '#d9b45a', 40), 0, 0, 0); for (let i = 0; i < 10; i++) { const a = i * .628; put(ch, new THREE.Mesh(new THREE.SphereGeometry(.26, 14, 10), glow('#fff2c0')), Math.cos(a) * 2.3, .4, Math.sin(a) * 2.3); } return g;
}
export function alley() { // 가난한 동네 골목
  const g = G(); floor(g, 120, 260, '#5c5a5e'); const cs = ['#7a6a64', '#6b7078', '#84705c', '#6d6472', '#75796e']; let i = 0;
  for (let z = -46; z < 70; z += 9) for (const s of [-1, 1]) { const h = 11 + (i * 7 % 5) * 1.8, c = cs[i % 5]; i++; put(g, box(8, h, 8.8, c, .06), s * 11.4, h / 2, z); put(g, box(8.5, .5, 9.2, '#4a464b', .05), s * 11.4, h, z);
    for (let f = 0; f < 3; f++) for (const zz of [-2.2, 1.6]) { const on = (i * 3 + f * 5 + (zz > 0)) % 4 === 0, w = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.7, 1.5), on ? glow('#ffcf7a') : mat('#39404c')); put(g, w, s * 7.36, 3.4 + f * 3.2, z + zz); } put(g, box(.2, 3, 1.7, '#4b3a33', .04), s * 7.36, 1.5, z - .2); if (i % 3 === 0) put(g, box(1.4, 1.5, 1.4, '#7c5d3f', .06), s * 6.2, .75, z + 3); }
  for (let z = -40; z < 60; z += 18) { const w = cyl(.03, .03, 14.8, '#26242a', 6); w.rotation.z = Math.PI / 2; w.castShadow = false; put(g, w, 0, 14.6, z); w.rotation.z = Math.PI / 2; [-3.5, -.6, 2.4].forEach((x, j) => put(g, box(1.7, 2.0, .08, ['#b9b0a4', '#8a99a8', '#a8786a'][j], .03), x, 13.6, z)); }
  [-1, 1].forEach(s => { put(g, box(1.6, .2, 220, '#76737a', 0), s * 6.6, .1, 0); }); [-9, 0, 8].forEach((x, j) => { put(g, cyl(1.6, 2.1, 34, '#574f54', 24), x, 17, -72 - j * 4); put(g, cyl(1.7, 1.7, 2, '#a04a42', 24), x, 31, -72 - j * 4); for (let q = 0; q < 4; q++) { const m = ball(2.4 + q * 1.0, '#8d8288', { transparent: true, opacity: .55 }); m.castShadow = false; put(g, m, x + q * 2.6, 36 + q * 3.4, -74 - j * 4); } }); put(g, box(60, 14, 10, '#4c464d', .1), 0, 7, -70); return g;
}
export function bar() {
  const g = G(); floor(g, 60, 60, '#4a342a'); put(g, box(40, 22, .5, '#5a3a34', 0), 0, 11, -12); for (let i = -6; i <= 6; i++) put(g, box(.14, 7, .1, '#442a25', 0), i * 2.4, 3.5, -11.7); put(g, box(40, .4, .3, '#7a5236', 0), 0, 7, -11.6);
  put(g, box(9, 3.6, 2.4, '#6e4630', .1), -6.4, 1.8, -8.6); put(g, box(9.4, .3, 2.8, '#9a6a44', .08), -6.4, 3.7, -8.6); [9.2, 11.6].forEach((y, r) => { put(g, box(9, .2, 1, '#8a5f3e', .04), -6.4, y, -11.3); for (let i = 0; i < 9; i++) put(g, cyl(.22, .28, 1.2, ['#5f9a72', '#c98a3c', '#7a4a5e', '#5a86a8'][(i + r) % 4]), -10.2 + i * .95, y + .7, -11.2); });
  const table = (x, z) => { put(g, cyl(1.7, 1.7, .22, '#9a6a44', 32), x, 2.9, z); put(g, cyl(.2, .3, 2.8, '#3a2a24'), x, 1.4, z); put(g, cyl(.3, .24, .8, '#f0d79a', 20, { transparent: true, opacity: .85 }), x + .7, 3.4, z + .4); }; table(-4.6, 2.2); table(4.9, 3.4); table(0, -5.6);
  const L = (x, y, z) => { put(g, cyl(.04, .04, 12, '#1d1716'), x, y + 6.5, z); put(g, cyl(.25, 1.1, .7, '#2e5d50'), x, y + .3, z); put(g, new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), glow('#ffe2a0')), x, y, z); }; L(-4.6, 11.4, 2); L(4.9, 11.4, 3); L(0, 10.4, -5.4);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 9.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#ffdf9a', transparent: true, opacity: .1, side: THREE.DoubleSide, depthWrite: false })); put(g, cone, 0, 5.4, -5.4); g.userData.cone = cone; return g;
}
