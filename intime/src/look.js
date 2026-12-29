// 화면 품질 도구: 외곽선, 하늘, 바닥 질감, 배경 흐림, 빛 번짐, 시간 태그
import * as THREE from 'three';
import { canvasTex } from '/reel/src/people.js';
import { W, H, PI, S, g2, scene, cam, R, clamp, outBack, seg, segW, YEL } from '/intime/src/lib.js';

// ---- 인물 외곽선: 살짝 부풀린 뒷면을 검게 ----
const inkMat = new THREE.MeshBasicMaterial({ color: '#17131a', side: THREE.BackSide });
inkMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .034;'); };
export function ink(root) { const l = []; root.traverse(m => { if (m.isMesh && m.castShadow && !m.material.transparent && m.geometry.type !== 'PlaneGeometry') l.push(m); }); l.forEach(m => { const o = new THREE.Mesh(m.geometry, inkMat); o.castShadow = o.receiveShadow = false; m.add(o); }); return root; }
export const front = root => { root.traverse(m => m.layers.set(1)); return root; }; // 배경을 흐릴 때 또렷하게 남는 층

// ---- 하늘 ----
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SKY = { day: ['#2f7fd0', '#7ec0ee', '#d9f0fb', '#ffffff', .95], dawn: ['#5a5f9c', '#d98f8a', '#ffcf9a', '#ffd9c0', .8], morning: ['#4a8fd0', '#9fcdea', '#ffe9c4', '#fff6e6', .9], night: ['#070b24', '#141d4a', '#2b3a72', '#3a4880', .5], dusk: ['#2a2a5c', '#7d5a86', '#e59a72', '#c98a94', .7] }, skies = {};
export const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false })); skyMesh.renderOrder = -10; scene.add(skyMesh); skyMesh.visible = false;
export function sky(n, turn = 0) {
  if (!n) { skyMesh.visible = false; return; }
  skyMesh.material.map = skies[n] ||= canvasTex(4096, 2048, g => { const [a, b, c, cl, al] = SKY[n]; seed = 11; const q = g.createLinearGradient(0, 200, 0, 1040); q.addColorStop(0, a); q.addColorStop(.6, b); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, 4096, 2048); g.fillStyle = c; g.fillRect(0, 1030, 4096, 1018);
    if (n === 'night') { for (let i = 0; i < 900; i++) { g.globalAlpha = .3 + rnd() * .7; g.fillStyle = '#fff'; g.beginPath(); g.arc(rnd() * 4096, rnd() * 960, .8 + rnd() * 1.7, 0, 7); g.fill(); } g.globalAlpha = 1; }
    for (let i = 0; i < 34; i++) { const x = rnd() * 4096, y = 480 + rnd() * 470, s = 40 + (980 - y) * .22 * (.5 + rnd()); for (const [dy, col, k] of [[10, b, .7], [0, cl, 1]]) for (let j = 0; j < 9; j++) { const X = x + (j - 4) * s * .52, Yy = y + dy - Math.sin((j + .5) / 9 * PI) * s * .55 * (.6 + ((j * 7 + i) % 5) * .14), r = s * (.32 + Math.sin((j + .5) / 9 * PI) * .38), f = g.createRadialGradient(X, Yy, r * .35, X, Yy, r); f.addColorStop(0, cl); f.addColorStop(1, cl + '00'); g.globalAlpha = al * k * .75; g.fillStyle = f; g.beginPath(); g.arc(X, Yy, r, 0, 7); g.fill(); } } g.globalAlpha = 1; });
  skyMesh.material.map.wrapS = THREE.RepeatWrapping; skyMesh.rotation.y = turn; skyMesh.visible = true; skyMesh.material.needsUpdate = !skyMesh.userData.ok; skyMesh.userData.ok = 1;
}
// ---- 바닥과 벽 질감 ----
export const tile = (key, w, h, rx, ry, draw) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
export const stones = (base, gap, rx, ry) => tile('st', 512, 512, rx, ry, g => { g.fillStyle = gap; g.fillRect(0, 0, 512, 512); seed = 5; const c = new THREE.Color(base); for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const k = .86 + rnd() * .24, q = c.clone().multiplyScalar(k); g.fillStyle = q.getStyle(); g.beginPath(); g.roundRect(x * 100 + (y % 2) * 50 + 3, y * 64 + 3, 94, 58, 14); g.fill(); g.fillStyle = '#ffffff14'; g.fillRect(x * 100 + (y % 2) * 50 + 12, y * 64 + 8, 70, 5); } });
export const planks = (base, rx, ry) => tile('pl', 512, 512, rx, ry, g => { seed = 9; const c = new THREE.Color(base); for (let i = 0; i < 8; i++) { g.fillStyle = c.clone().multiplyScalar(.86 + rnd() * .22).getStyle(); g.fillRect(0, i * 64, 512, 62); g.fillStyle = '#0003'; g.fillRect(0, i * 64 + 61, 512, 3); g.fillRect(rnd() * 480, i * 64, 3, 62); g.fillStyle = '#0000000f'; for (let j = 0; j < 4; j++) g.fillRect(0, i * 64 + 8 + j * 13, 512, 2); } });
export const texBox = (w, h, d, map, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map, roughness: .9, ...o })); m.castShadow = m.receiveShadow = true; return m; };
export const texFloor = (w, d, map, rough = .95) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map, roughness: rough })); m.rotation.x = -PI / 2; m.receiveShadow = true; return m; };
export const halo = (c, s, a = .8) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, c); r.addColorStop(.25, c + '88'); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: a, fog: false })); m.scale.setScalar(s); return m; };

// ---- 합성: 배경 흐림(dof) + 빛 번짐(bloom) ----
export const fx = { dof: 0, bloom: .3 }, small = document.createElement('canvas'); small.width = W / 4; small.height = H / 4; const sg = small.getContext('2d');
export function compose() {
  if (fx.dof > 0) {
    cam.layers.set(0); R.render(scene, cam); sg.filter = `blur(${fx.dof / 4}px)`; sg.drawImage(R.domElement, -4, -4, W / 4 + 8, H / 4 + 8); sg.filter = 'none'; g2.drawImage(small, 0, 0, W, H);
    const bg = scene.background, sk = skyMesh.visible; scene.background = null; cam.layers.set(1); R.render(scene, cam); g2.drawImage(R.domElement, 0, 0); scene.background = bg; skyMesh.visible = sk; cam.layers.enableAll();
  } else { cam.layers.enableAll(); R.render(scene, cam); g2.drawImage(R.domElement, 0, 0); }
  if (fx.bloom > 0) { sg.filter = 'contrast(1.7) brightness(.72) blur(9px)'; sg.drawImage(g2.canvas, 0, 0, W / 4, H / 4); sg.filter = 'none'; g2.save(); g2.globalCompositeOperation = 'screen'; g2.globalAlpha = fx.bloom; g2.drawImage(small, 0, 0, W, H); g2.restore(); }
}
// ---- 시간 태그: 숫자 + 등급 ----
export const RANK = { day: ['#7b818c', '#4c515b', '#fff'], blue: ['#3f7dff', '#1746c4', '#fff'], gold: ['#ffc53a', '#d98308', '#fff'], red: ['#2a0a0c', '#140304', '#ff5348'], myst: ['#2a1f05', '#130d02', '#ffd84a'] };
export function plate(num, label, rank, x, y, u, { s = 1, sh = 0 } = {}) {
  if (u <= 0) return; const [c1, c2, fg] = RANK[rank], k = outBack(clamp(u)) * s, dg = /^[\d:]+$/.test(num); g2.save(); g2.translate(x + S(sh * 97) * sh * 8, y + S(sh * 71) * sh * 6); g2.scale(k, k); g2.font = '900 104px P';
  const nw = g2.measureText(num).width; g2.font = '900 50px P'; const lw = label ? g2.measureText(label).width : 0; g2.font = '900 104px P'; const w = Math.max(dg ? segW(num, 84) : nw, 210, lw) + 84, h = label ? 206 : 150, q = g2.createLinearGradient(0, -h / 2, 0, h / 2); q.addColorStop(0, c1); q.addColorStop(1, c2);
  g2.shadowColor = rank === 'red' || rank === 'myst' ? fg : '#0008'; g2.shadowBlur = 34; g2.fillStyle = '#0c0d14'; g2.beginPath(); g2.roundRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 40); g2.fill(); g2.shadowBlur = 0; g2.fillStyle = q; g2.beginPath(); g2.roundRect(-w / 2, -h / 2, w, h, 32); g2.fill(); g2.strokeStyle = fg; g2.lineWidth = 6; g2.beginPath(); g2.roundRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 25); g2.stroke();
  g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; const Y = label ? -32 : 2; if (dg) seg(g2, num, 0, Y, 84, fg, .5, false); else { g2.strokeStyle = '#0b0c12'; g2.lineWidth = 14; g2.font = '900 104px P'; if (fg === '#fff') g2.strokeText(num, 0, Y + 6); g2.fillStyle = fg; g2.fillText(num, 0, Y + 6); }
  if (label) { g2.fillStyle = fg; g2.globalAlpha = .55; g2.fillRect(-w / 2 + 44, 27, w - 88, 3); g2.globalAlpha = 1; g2.font = '900 50px P'; if (fg === '#fff') { g2.strokeStyle = '#0b0c12'; g2.lineWidth = 9; g2.strokeText(label, 0, 64); } g2.fillStyle = fg; g2.fillText(label, 0, 64); }
  g2.restore();
}
// 떠오르는 증감 표시 (-4분, +12분)
export function pop(txt, x, y, a, col = '#ff5b4d', fs = 120) { if (a < 0 || a > 1.6) return; const k = outBack(clamp(a / .18)); g2.save(); g2.globalAlpha = clamp((1.6 - a) / .3); g2.translate(x, y - 60 * clamp(a / .6)); g2.scale(k, k); g2.font = `900 ${fs}px P`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.strokeStyle = '#0b0c12'; g2.lineWidth = fs * .17; g2.strokeText(txt, 0, 0); g2.fillStyle = col; g2.fillText(txt, 0, 0); g2.restore(); }
