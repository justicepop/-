import * as THREE from 'three';
import { person, box, canvasTex } from '/reel/src/people.js';
const attach = (P, m, x, y, z) => { m.position.set(x, y, z); P.head.add(m); return m; };
export const SKIN = { haru: '#dfae82', will: '#e7b48f' };
export function haruchi() {
  const p = person({ skin: SKIN.haru, hair: '#3a2e28', shirt: '#8d9391', pants: '#4a5260', style: 'mop', fore: 1.0, shoes: '#a9adb8' });
  attach(p, box(.62, .62, .6, '#3a2e28', .16), -.72, 1.72, .5); attach(p, box(.5, .5, .5, '#433630', .14), -.86, 1.4, .42);
  const mk = s => canvasTex(512, 512, g => { g.fillStyle = '#ffe873'; g.fillRect(0, 0, 512, 512); const q = g.createLinearGradient(0, 512, 0, 380); q.addColorStop(0, '#e8c94e'); q.addColorStop(1, '#ffe87300'); g.fillStyle = q; g.fillRect(0, 380, 512, 132); g.fillStyle = '#d6402f'; g.font = '900 430px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 256, 282); });
  p.note = attach(p, new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: mk('?'), roughness: .9 })), .2, 1.62, .95); p.note.add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: '#cfae45', side: THREE.BackSide }))); p.note.rotation.set(-.1, 0, -.07); p.note.castShadow = true; p.face('haru'); return p;
}
export const WORK = '#48505a', STRIPE = '#f08a3c'; // 윌의 작업복: 짙은 회색 + 주황 띠
export function will() {
  const p = person({ skin: SKIN.will, hair: '#8a5a30', shirt: WORK, pants: '#2f343d', style: 'short', fore: .9 });
  const add = (g, w, h, d, x, y, z, c) => { const m = box(w, h, d, c, .03); m.position.set(x, y, z); g.add(m); };
  add(p.body, 2.1, .26, 1.2, 0, 2.95, 0, STRIPE); add(p.body, .5, .34, .1, .55, 3.5, .5, '#e9e2d2'); [p.armL, p.armR].forEach(a => add(a, .92, .2, .92, 0, -.72, 0, STRIPE)); return p;
}
export const mother = () => person({ skin: '#eec09a', hair: '#6b4229', shirt: '#f0bf3e', pants: '#5a5f73', style: 'long', fore: .8 });
export function centuryMan() {
  const p = person({ skin: '#ecc6a4', hair: '#2a2422', shirt: '#6d5a48', pants: '#37312d', style: 'short', fore: .8 });
  attach(p, box(2.7, .16, 2.4, '#2f2b2c', .06), 0, 1.5, .1); attach(p, box(1.86, .86, 1.6, '#2f2b2c', .22), 0, 1.92, 0); attach(p, box(1.98, .24, 1.72, '#8a6a3c', .05), 0, 1.68, 0);
  [-.42, .42].forEach(x => { const l = box(.5, 1.7, .12, '#59493a', .05); l.position.set(x, 3.05, .55); l.rotation.z = x * .35; p.body.add(l); }); return p;
}
export const PEOPLE = [
  { skin: '#a56b47', shirt: '#5c7468', pants: '#2d3138', hat: '#7d3b36', style: 'short' }, { skin: '#f0c4a0', shirt: '#8d5049', pants: '#39415a', hair: '#5a3620', style: 'short' },
  { skin: '#e7b48f', shirt: '#6d6285', pants: '#3a3340', hair: '#1f1a1c', style: 'long' }, { skin: '#8a5636', shirt: '#a87446', pants: '#2c3340', hair: '#17120f', style: 'bun' },
  { skin: '#f0c4a0', shirt: '#4d6a8c', pants: '#5b4a3a', hat: '#3c554c', style: 'short' }, { skin: '#e7b48f', shirt: '#95606f', pants: '#454b57', hair: '#7a4a26', style: 'long' },
  { skin: '#c98d62', shirt: '#6f7850', pants: '#2b2f3a', hair: '#4a3b30', style: 'short' }, { skin: '#f0c4a0', shirt: '#4a5468', pants: '#6e5f45', hair: '#2b211d', style: 'mop' },
].map(o => ({ ...o, fore: .9 }));
