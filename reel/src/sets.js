import * as THREE from 'three';
import { box, mat, sign, canvasTex } from './people.js';
const G = () => new THREE.Group();
const put = (g, m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const plane = (w, d, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c, { roughness: .95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; };
const cyl = (r1, r2, h, c, seg = 24, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
const ball = (r, c, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat(c, o)); m.castShadow = true; return m; };

export function plaza() {
  const g = G();
  put(g, plane(400, 400, '#8fcf74'), 0, -.06, 0).rotation.x = -Math.PI / 2;
  const road = plane(13, 260, '#55585f'); put(g, road, 0, 0, 40).rotation.x = -Math.PI / 2;
  [-8.4, 8.4].forEach(x => { const w = box(3.8, .3, 260, '#d9cdb6', 0); put(g, w, x, .05, 40); });
  for (let z = -40; z < 160; z += 7) { const d = box(.55, .03, 3.4, '#f6dc6f', 0); d.castShadow = false; put(g, d, 0, .02, z); }
  // village hall
  const hall = G(); hall.position.set(0, 0, -36); g.add(hall);
  const W = '#eadcbd', T = '#f7eed9';
  put(hall, box(22, 9, 9, W, .1), 0, 4.5, 0); put(hall, box(23.4, 1, 10.4, '#c8574a', .1), 0, 9.4, 0);
  put(hall, box(24, 1, 12, '#cfc2a4', .1), 0, .4, .6);
  [-9.4, -6, 6, 9.4].forEach(x => put(hall, cyl(.55, .6, 8, T), x, 4.6, 5));
  put(hall, box(3.6, 5.4, .4, '#6e4630', .1), 0, 3.4, 4.6); put(hall, ball(.18, '#f0c64a'), 1.1, 3.4, 4.9);
  [-3.9, 3.9].forEach(x => put(hall, box(1.7, 2.6, .3, '#8fc7e6', .05), x, 4.8, 4.6));
  const s = sign(7.4, 1.7, '마을회관', '#2f6b57', '#fff8e4', .66); put(hall, s, 0, 7.6, 4.72);
  put(hall, box(6.6, 10, 6.6, W, .1), 0, 14, -.4); put(hall, box(7.4, .7, 7.4, T, .1), 0, 18.8, -.4);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 6.4, 32), mat('#d9614f')); cone.castShadow = true; put(hall, cone, 0, 22.2, -.4);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(2, 48), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, c => { c.fillStyle = '#4a3a32'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.strokeStyle = '#33292a'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(128, 60); c.lineTo(128, 128); c.lineTo(172, 152); c.stroke(); }) }));
  put(hall, clock, 0, 15.6, 2.95);
  // houses
  const cols = [['#f4d9a8', '#c96a4e'], ['#bcd9e8', '#4f7396'], ['#f3c3b5', '#a5524a'], ['#d6e4b5', '#6d8a4c'], ['#e5d3ee', '#7c6296']];
  let i = 0;
  for (let z = -18; z < 130; z += 13) for (const sx of [-1, 1]) {
    const [a, b] = cols[(i++ * 2 + (sx > 0 ? 1 : 0)) % 5], h = G(), hh = 6 + (i % 3);
    put(h, box(8, hh, 9, a, .1), 0, hh / 2, 0);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(.01, 6.9, 3.6, 4, 1), mat(b)); r.castShadow = true; r.rotation.y = Math.PI / 4; r.position.y = hh + 1.75; h.add(r);
    const f = -sx * 4.05;
    put(h, box(.25, 3.6, 1.9, '#7a5238', .05), f, 1.8, 1.6); [-1.9].forEach(zz => put(h, box(.25, 1.7, 1.9, '#9ed2ec', .05), f, 3.3, zz));
    put(g, h, sx * 16.5, 0, z);
  }
  // trees and lamps, bunting
  for (let z = -22; z < 130; z += 13) for (const sx of [-1, 1]) {
    const t = G(); put(t, cyl(.35, .45, 3, '#8a5f3e'), 0, 1.5, 0); put(t, ball(1.9, '#5fb456'), 0, 4.2, 0); put(t, ball(1.35, '#6fc464'), .7, 5.4, .2); put(g, t, sx * 11.6, 0, z + 1);
    const l = G(); put(l, cyl(.12, .17, 7.4, '#3d444e'), 0, 3.7, 0); const b = ball(.5, '#fff3c4', { emissive: '#ffe9a0', emissiveIntensity: .35 }); put(l, b, 0, 7.7, 0); put(g, l, sx * 7.2, 0, z + 6);
  }
  const fc = ['#d8574c', '#edbd3f', '#4e8fc0', '#5aa466', '#c9678f'];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.55, 0, 0, .55, 0, 0, 0, -1.3, 0], 3)); tri.computeVertexNormals();
  [-22, -10, 3, 16, 29, 42].forEach((z, k) => { for (let j = 0; j < 13; j++) { const u = j / 12, x = -7.2 + 14.4 * u, y = 7.6 - 1.7 * 4 * u * (1 - u) + (k === 0 ? 1 : 0); const m = new THREE.Mesh(tri, mat(fc[(j + k) % 5], { side: THREE.DoubleSide })); m.position.set(x, y, z + 6 - 6); g.add(m); m.userData.f = j * .7 + k; m.userData.front = z > 0; (g.userData.flags ||= []).push(m); } });
  [[-34, 0, -75, 26], [30, 0, -80, 30], [0, 0, -100, 34], [-70, 0, -70, 30], [72, 0, -66, 28]].forEach(([x, y, z, r]) => { const m = ball(r, '#a5d98a'); m.scale.y = .42; m.castShadow = false; put(g, m, x, y, z); });
  g.userData.clouds = [];
  [[-17, 33, -52, 1.2], [12, 38, -56, 1.5], [26, 28, -54, 1], [-32, 25, -50, 1], [-3, 46, -60, 1.6]].forEach(([x, y, z, s]) => { const c = G(); [[0, 0, 3], [3, -.3, 2.4], [-3, -.4, 2.3], [5.2, -.8, 1.6], [-5, -.9, 1.5]].forEach(([a, b, r]) => { const m = ball(r, '#ffffff', { emissive: '#ffffff', emissiveIntensity: .35 }); m.castShadow = false; put(c, m, a, b, 0); }); c.scale.setScalar(s); put(g, c, x, y, z); g.userData.clouds.push([c, x]); });
  return g;
}

export function bowl(full = false) {
  const g = G(); const pts = [[0, 0], [.42, 0], [.46, .1], [.78, .5], [.84, .72], [.76, .72], [.7, .52], [0, .3]].map(p => new THREE.Vector2(...p));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat('#f6f1e6', { side: THREE.DoubleSide, roughness: .5 })); m.castShadow = m.receiveShadow = true; g.add(m);
  const band = new THREE.Mesh(new THREE.TorusGeometry(.8, .035, 8, 40), mat('#3f6fb0')); band.rotation.x = Math.PI / 2; band.position.y = .6; g.add(band);
  if (full) { const r = ball(.7, '#fffdf7'); r.scale.y = .62; r.position.y = .62; g.add(r); const e = cyl(.2, .2, .05, '#f3b73c'); e.position.y = 1.07; g.add(e); }
  return g;
}

export function diner() {
  const g = G();
  put(g, plane(60, 90, '#c9a27a'), 0, 0, 20).rotation.x = -Math.PI / 2;
  for (let z = -8; z < 60; z += 3) { const l = box(60, .02, .07, '#a98360', 0); l.castShadow = false; put(g, l, 0, .01, z); }
  put(g, box(36, 14, .6, '#f3e2c2', 0), 0, 7, -6); put(g, box(36, 3.2, .7, '#b5553f', 0), 0, 1.6, -5.95);
  put(g, sign(11, 2.3, '마을식당', '#7d3328', '#ffe9b8', .66), 0, 11.6, -5.6);
  [['국밥 9,000', -6.2, 8.6], ['비빔밥 8,500', -6.2, 6.9], ['제육 9,500', 6.2, 8.6], ['김치찌개 9,000', 6.2, 6.9]].forEach(([t, x, y]) => put(g, sign(4.6, 1.2, t, '#fffaf0', '#33292a', .5), x, y, -5.6));
  const t = G(); put(t, box(7.2, .35, 3.4, '#a86f43', .1), 0, 2.55, 0); [[-3.1, 1.2], [3.1, 1.2], [-3.1, -1.2], [3.1, -1.2]].forEach(([x, z]) => put(t, box(.35, 2.4, .35, '#7d5231', .05), x, 1.2, z)); g.add(t);
  g.userData.stack = [];
  [[-2.0, 4], [2.05, 4]].forEach(([x, n], k) => { for (let i = 0; i < n; i++) { const b = bowl(); put(g, b, x + Math.sin(i * 2.1 + k) * .07, 2.73 + i * .42, .1); g.userData.stack.push(b); } });
  g.userData.bowl = bowl(true); put(g, g.userData.bowl, 0, 2.73, .75);
  g.userData.next = bowl(true); put(g, g.userData.next, 1.35, 2.73, .95);
  put(g, box(1.7, 1.9, 1.7, '#7d5231', .1), 0, .95, -2.3);
  return g;
}

export function bedroom() {
  const g = G();
  put(g, plane(40, 40, '#b98d66'), 0, 0, 0).rotation.x = -Math.PI / 2;
  put(g, box(30, 18, .5, '#a9c7d9', 0), 0, 9, -8); put(g, box(.5, 18, 30, '#9bbccf', 0), -9.5, 9, 0);
  put(g, box(6, 5, .3, '#f8f4ea', .05), 4.6, 9.4, -7.7); const sky = box(5.3, 4.3, .3, '#bfe6fa', 0, { emissive: '#bfe6fa', emissiveIntensity: .5 }); put(g, sky, 4.6, 9.4, -7.6); put(g, box(.2, 4.3, .4, '#f8f4ea', 0), 4.6, 9.4, -7.55);
  put(g, sign(4, 2.6, '오늘 할 일\n없음', '#ffe48c', '#4a3a32', .62), -4.6, 9.8, -7.7);
  put(g, box(6.6, 1.4, 11, '#8a5f3e', .15), 0, .9, -.5); put(g, box(6.6, 5, .6, '#7a5236', .2), 0, 3, -6.2);
  put(g, box(6.2, .9, 10.6, '#fbf7ee', .3), 0, 1.9, -.4); const p = put(g, box(4.4, 1, 2.4, '#ffffff', .4), 0, 3, -4.6); p.rotation.x = .5;
  const bl = put(g, box(6.5, 1.5, 6.6, '#5b86c4', .5), 0, 2.6, 2); put(g, box(6.55, .3, 1.2, '#e9f0fa', .14), 0, 3.32, -.9); g.userData.blanket = bl;
  put(g, box(2.2, 2.4, 2.2, '#8a5f3e', .1), 5.2, 1.2, -4.6); put(g, cyl(.15, .3, 1.4, '#eee'), 5.2, 3, -4.6); put(g, cyl(.6, 1, 1.2, '#ffd98a', 24, { emissive: '#ffcc66', emissiveIntensity: .5 }), 5.2, 4.1, -4.6);
  return g;
}

export function rocket() {
  const g = G();
  put(g, cyl(1.05, 1.15, 5.2, '#f3f1ec'), 0, 0, 0);
  const n = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.1, 28), mat('#d8463d')); n.castShadow = true; put(g, n, 0, 3.65, 0);
  put(g, cyl(1.17, 1.17, .4, '#d8463d'), 0, -1.7, 0); put(g, cyl(.7, 1, .7, '#4a4f59'), 0, -2.9, 0);
  [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + Math.PI / 4, f = box(.2, 2, 1.3, '#d8463d', .08); f.position.set(Math.sin(a) * 1.5, -2, Math.cos(a) * 1.5); f.rotation.y = a; g.add(f); });
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.85, 3.6, 20), new THREE.MeshBasicMaterial({ color: '#ff9a2e' })); fl.rotation.x = Math.PI; put(g, fl, 0, -5, 0); fl.rotation.x = Math.PI;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(.45, 2.2, 20), new THREE.MeshBasicMaterial({ color: '#fff0a8' })); put(g, f2, 0, -4.3, 0); f2.rotation.x = Math.PI;
  g.userData.flame = [fl, f2];
  return g;
}
export { box, ball, cyl, sign, put, plane };
