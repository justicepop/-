// 편마다 같이 쓰는 연출 도구: 무대 켜고 끄기, 자막, 걷기와 뛰기, 빛
import * as THREE from 'three';
import { W, PI, S, scene, clamp, k, io, lerp, outlined, fitW } from '/intime/src/lib.js';
import { ink, front } from '/intime/src/look.js';
const world = {};
export const grp = (n, set) => { const g = new THREE.Group(); if (set) { g.add(set); g.set = set; g.U = set.userData; } g.visible = false; scene.add(g); return world[n] = g; };
export const show = (...n) => { for (const q in world) world[q].visible = n.includes(q); };
const blob = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#0009'); r.addColorStop(1, '#0000'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })() });
export const cast = (g, p) => { ink(p.root); front(p.root); g.add(p.root); const b = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.2), blob); b.rotation.x = -PI / 2; b.position.y = .06; p.root.add(b); p.blob = b; return p; };
export const prop = (g, m) => { ink(m); front(m); g.add(m); return m; };
export const put2 = (p, x, y, z, r = 0) => { p.root.visible = true; p.at(x, y, z, r); };
export const env = (t, a, b, up = .18, dn = .22) => io(k(t, a, a + up)) * (1 - io(k(t, b, b + dn))), blink = (t, p = 2.3) => t % p > p - .13, hop = (a, d = .34) => Math.max(0, S(clamp(a / d) * PI)), shk = (t, a) => [S(t * 71) * a, S(t * 93 + 1) * a];
export const talk = (t, l) => t >= l.at && t < l.at + l.dur - .1 && Math.floor((t - l.at) * 9) % 2 === 0;
export function captions(TL, extra = []) { // 자막은 장면이 바뀌면 같이 사라짐
  const caps = TL.lines.flatMap(l => l.caps), CUTS = [...Object.values(TL.scenes).map(c => c[0]), ...extra].sort((a, b) => a - b), end = b => Math.min(b + .4, (CUTS.find(c => c > b - .12) ?? 99) - .001);
  return (t, y = 1440) => { for (let i = 0; i < caps.length; i++) { const [s, a, b] = caps[i], nx = caps[i + 1]?.[1] ?? 99; if (t >= a - .03 && t < Math.min(nx - .03, end(b))) outlined(s, y, fitW(s, 92, 820), k(t, a - .03, a + .1), '#fff', W / 2, .2); } };
}
export const run = (p, t, { f = 2.3, a = 1, look = 0, x = {} } = {}) => { const s = S(t * f * 2 * PI); p.pose({ lL: s * .98 * a, lR: -s * .98 * a, aL: lerp(-s * 1.25, -1.5, look), aR: s * 1.25 * a, zL: lerp(.08, -.4, look), lean: .2, bob: Math.abs(Math.cos(t * f * 2 * PI)) * .36, hx: lerp(-.08, .3, look), ...x }); };
export const walk = (p, t, f = 1.05, x = {}) => { const s = S(t * f * 2 * PI); p.pose({ lL: s * .55, lR: -s * .55, aL: -s * .5, aR: s * .5, bob: Math.abs(Math.cos(t * f * 2 * PI)) * .1, ...x }); };
export const LIGHT = {
  DAWN: { bg: '#e8ab8e', hemi: 1.75, hc: '#ffe6da', gc: '#8a7480', sun: 2.7, sc: '#ffc08a', dir: [-12, 13, -9], fog: ['#eeb79a', 34, 200], pt: [['#fff0e0', 60, [0, 7, 8]]] },
  MORNING: { bg: '#cfe8f4', hemi: 1.95, hc: '#fff6ea', gc: '#a8957e', sun: 2.7, sc: '#ffe3b0', dir: [10, 15, 11], fog: ['#f3e3c8', 50, 240] },
  DAY: { bg: '#cfe8f4', hemi: 2.0, hc: '#f4fbff', gc: '#b3a58c', sun: 2.6, sc: '#fff1d0', dir: [9, 20, 14], fog: ['#cfe6f2', 50, 260] },
  GOLD: { bg: '#f0c79a', hemi: 1.75, hc: '#ffeeda', gc: '#96806e', sun: 2.8, sc: '#ffc27a', dir: [12, 10, 10], fog: ['#f3cfa2', 44, 220] },
  DUSK: { bg: '#8a5a72', hemi: 1.45, hc: '#ffdccf', gc: '#6b5570', sun: 2.1, sc: '#ff9e68', dir: [-11, 10, 9], fog: ['#c98f86', 40, 190], pt: [['#ffc98a', 50, [8, 8, 8]]] },
  NIGHT: { bg: '#1c2a5a', hemi: 1.25, hc: '#a9b8ff', gc: '#3c3a5c', sun: 1.7, sc: '#a9c0ff', dir: [8, 16, 10], fog: ['#24336a', 26, 170], pt: [['#ffb866', 60, [-6, 7, 2]]] },
  CAFE: { bg: '#3f6a63', hemi: 1.9, hc: '#fff4e2', sun: 1.9, sc: '#ffe9c8', dir: [7, 20, 16], pt: [['#ffbe70', 50, [-5, 8, 5]]] },
  MOON: { bg: '#1a2044', hemi: 1.2, hc: '#a9b8f4', gc: '#3a3a56', sun: 2.1, sc: '#bcd0ff', dir: [2, 16, -5], fog: ['#1f2850', 30, 90], pt: [['#c9d6ff', 60, [0, 7, 7]]] },
  WDAY: { bg: '#c9b79c', hemi: 1.8, hc: '#fff2de', gc: '#8a7462', sun: 2.7, sc: '#ffe0a8', dir: [3, 16, -7], pt: [['#ffe6c0', 80, [0, 6, 9]]] },
};
