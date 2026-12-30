// 인타임 시리즈 공용: 렌더러, 조명, 손목시계, 자막, 영수증
import * as THREE from 'three';
import { box, canvasTex } from '/reel/src/people.js';
await Promise.all([document.fonts.load('900 40px P', '가'), document.fonts.load('700 40px P', '가')]);
export const W = 1080, H = 1920, PI = Math.PI, S = Math.sin;
export const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
export const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out);
export const g2 = out.getContext('2d');
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .1, 600);
const hemi = new THREE.HemisphereLight('#fff', '#b9a88c', 1.75), sun = new THREE.DirectionalLight('#fff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 4;
export const pt = [0, 1].map(() => { const p = new THREE.PointLight('#fff', 0, 60, 1.6); scene.add(p); return p; });
scene.add(hemi, sun, sun.target); [hemi, sun, ...pt].forEach(l => l.layers.enableAll());
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), k = (t, a, b) => clamp((t - a) / (b - a)), io = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u, outBack = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
export const view = (px, py, pz, lx, ly, lz, fov = 40) => { cam.fov = fov; cam.position.set(px, py, pz); cam.up.set(0, 1, 0); cam.lookAt(lx, ly, lz); cam.updateProjectionMatrix(); sun.target.position.set(lx, 0, lz); };
export const light = (m, a = 1) => { scene.background = new THREE.Color(m.bg); scene.fog = m.fog ? new THREE.Fog(m.fog[0], m.fog[1], m.fog[2]) : null; hemi.intensity = m.hemi * a; hemi.color.set(m.hc || '#fff'); hemi.groundColor.set(m.gc || '#b9a88c'); sun.intensity = m.sun * a; sun.color.set(m.sc); sun.position.copy(sun.target.position).add(new THREE.Vector3(...m.dir)); pt.forEach((p, i) => { const q = m.pt?.[i]; p.intensity = q ? q[1] * a : 0; if (q) { p.color.set(q[0]); p.position.set(...q[2]); } }); };

// ---- 7세그먼트 숫자 (한글은 글꼴로) ----
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', '-': 'g' };
export const YEL = '#ffd84a';
const cw = (c, h, n) => n && c === '1' ? h * .4 : /[\d-]/.test(c) ? h * .62 : c === ':' ? h * .3 : c === ',' ? h * .24 : c === ' ' ? h * .3 : h * .98;
export const segW = (s, h, n = s.includes('년')) => [...s].reduce((a, c) => a + cw(c, h, n), 0);
export function seg(g, s, x, y, h, col = YEL, glow = 1, off = true) { // x,y = 가운데
  if (s.includes('년')) { g.save(); g.fillStyle = g.shadowColor = col; g.shadowBlur = h * .28 * glow; g.font = `900 ${h * 1.12}px P`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + h * .05); g.restore(); return; } // 햇수는 굵은 글꼴 하나로
  let X = x - segW(s, h) / 2; const T = y - h / 2;
  for (const c of s) {
    const w = cw(c, h, false); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = h * .28 * glow;
    if (/[\d-]/.test(c)) {
      const a = X + h * .07, b = X + w - h * .07, q = h * .145, m = T + h / 2, e = T + h;
      const bar = (x0, y0, x1, y1) => { const hz = y0 === y1, d = q * .5, p = q * .1; g.beginPath(); if (hz) { g.moveTo(x0 + p, y0); g.lineTo(x0 + p + d, y0 - d); g.lineTo(x1 - p - d, y0 - d); g.lineTo(x1 - p, y0); g.lineTo(x1 - p - d, y0 + d); g.lineTo(x0 + p + d, y0 + d); } else { g.moveTo(x0, y0 + p); g.lineTo(x0 + d, y0 + p + d); g.lineTo(x0 + d, y1 - p - d); g.lineTo(x0, y1 - p); g.lineTo(x0 - d, y1 - p - d); g.lineTo(x0 - d, y0 + p + d); } g.closePath(); g.fill(); };
      const P = { a: [a + q / 2, T + q / 2, b - q / 2, T + q / 2], b: [b - q / 2, T + q / 2, b - q / 2, m], c: [b - q / 2, m, b - q / 2, e - q / 2], d: [a + q / 2, e - q / 2, b - q / 2, e - q / 2], e: [a + q / 2, m, a + q / 2, e - q / 2], f: [a + q / 2, T + q / 2, a + q / 2, m], g: [a + q / 2, m, b - q / 2, m] };
      if (off && c !== '-') { g.save(); g.shadowBlur = 0; g.globalAlpha *= .14; for (const z in P) bar(...P[z]); g.restore(); }
      for (const z of SEG[c]) bar(...P[z]);
    } else if (c === ':') [.3, .7].forEach(v => { g.beginPath(); g.arc(X + w / 2, T + h * v, h * .062, 0, 7); g.fill(); });
    else if (c === ',') { g.fillRect(X + w * .3, T + h * .9, h * .1, h * .2); }
    else if (c !== ' ') { g.font = `900 ${h * .92}px P`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, X + w / 2, y + h * .04); }
    X += w;
  }
  g.shadowBlur = 0; g.shadowColor = 'transparent';
}
export const hms = s => { s = Math.max(0, Math.floor(s + 1e-6)); return [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };

// 가슴 앞에 가로로 든 큰 팔뚝. 왼쪽 끝이 주먹, 오른쪽이 소매. set('23:59:59')로 숫자를 바꿈
const darker = (c, k) => new THREE.Color(c).multiplyScalar(k).getStyle();
export function forearm(skin, sleeve, { upper = true, stripe } = {}) {
  const g = new THREE.Group(), add = (m, x, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  add(box(upper ? 1.15 : 5, 1.06, 1.06, sleeve, .14), upper ? 1.72 : 3.65); add(box(.24, 1.16, 1.14, stripe || darker(sleeve, .8), .1), 1.2); if (upper) add(box(1.0, 1.0, 2.3, sleeve, .16), 1.72, .16, -.85);
  add(box(2.5, .92, .9, skin, .16), .05); add(box(.92, 1.1, 1.06, skin, .24), -1.55); add(box(.62, .3, .5, skin, .13), -1.42, .6, .22); [-.27, 0, .27].forEach(y => { const f = box(.44, .05, .02, darker(skin, .7), 0); f.castShadow = false; add(f, -1.6, y - .03, .53); });
  const c = document.createElement('canvas'); c.width = 1000; c.height = 340; const q = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(2.1, .714), new THREE.MeshBasicMaterial({ map: tex, transparent: true })), -.02, 0, .475); m.renderOrder = 2;
  let cur = null; g.set = (s, col = YEL) => { if (cur === s + col) return; cur = s + col; q.clearRect(0, 0, 1000, 340); q.fillStyle = '#15110cf0'; q.beginPath(); q.roundRect(14, 24, 972, 292, 60); q.fill(); const yr = s.includes('년'), h = Math.min(yr ? 246 : 190, 190 * (yr && s.length > 5 ? 760 : 880) / segW(s, 190)); seg(q, s, 500, 170, h, col, 1.1, !yr); tex.needsUpdate = true; };
  g.digits = m; return g;
}
// 모든 사람 손목의 작은 숫자판 (항상 카메라를 봄)
export function wristLED(p, side = 'armL', w = 1.15) {
  const c = document.createElement('canvas'); c.width = 460; c.height = 150; const q = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 150 / 460), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.renderOrder = 3; scene.add(m); m.layers.set(1); m.visible = false; let cur = null;
  m.show = (s, W0 = w, pull = .78, keep = true, col = YEL) => { // pull: 몸에 가리지 않게 카메라 쪽으로 당기는 거리(화면 크기는 유지)
    if (cur !== s + col) { cur = s + col; q.clearRect(0, 0, 460, 150); q.fillStyle = '#15110cf5'; q.strokeStyle = col; q.lineWidth = 7; q.beginPath(); q.roundRect(5, 5, 450, 140, 36); q.fill(); q.stroke(); if (s.includes('년')) { q.font = '900 104px P'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, 230, 80); } else seg(q, s, 230, 76, Math.min(106, 106 * 412 / segW(s, 106)), col, .8); tex.needsUpdate = true; }
    p.root.updateMatrixWorld(true); const v = p[side].localToWorld(new THREE.Vector3(0, -1.45, 0)), d = cam.position.clone().sub(v), D = d.length(); d.normalize(); m.position.copy(v).addScaledVector(d, pull); W0 *= (D - pull) / (D - .78); cam.updateMatrixWorld(); const n = m.position.clone().project(cam), hw = W0 / 2 / (cam.position.distanceTo(m.position) * Math.tan(cam.fov * PI / 360) * W / H), lim = Math.max(0, (keep === true ? .935 : keep) - hw); if (keep && Math.abs(n.x) > lim && Math.abs(n.x) < 1.3) { n.x = Math.sign(n.x) * lim; m.position.copy(n.unproject(cam)); } m.quaternion.copy(cam.quaternion); m.scale.setScalar(W0); m.visible = true; }; leds.push(m); return m;
}
export const leds = [];

// ---- 2D ----
export const proj = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
export function outlined(txt, y, fs, u = 1, fill = '#fff', x = W / 2, sw = .18) {
  const s = .85 + .15 * outBack(clamp(u)); g2.save(); g2.translate(x, y); g2.scale(s, s); g2.font = `900 ${fs}px P`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  const ls = txt.split('\n'); ls.forEach((q, i) => { // *강조*는 노란색
    const yy = (i - (ls.length - 1) / 2) * fs * 1.24, parts = q.split('*'), ww = parts.map(p => g2.measureText(p).width); let X = -ww.reduce((a, b) => a + b, 0) / 2; g2.textAlign = 'left';
    const X0 = X; parts.forEach((p, j) => { g2.strokeStyle = '#0a0a0f'; g2.lineWidth = fs * sw; g2.strokeText(p, X, yy); X += ww[j]; }); X = X0; parts.forEach((p, j) => { g2.fillStyle = j % 2 ? YEL : fill; g2.fillText(p, X, yy); X += ww[j]; });
  }); g2.restore();
}
export const fitW = (txt, fs, max = 800) => { g2.font = `900 ${fs}px P`; return Math.min(fs, fs * max / Math.max(...txt.replaceAll('*', '').split('\n').map(l => g2.measureText(l).width))); };
export function badge(n, u = 1) {
  g2.save(); g2.globalAlpha = clamp(u); g2.font = '700 36px P'; const a = '주인장 인생 영화 · 인타임', b = `${n}/8`, w1 = g2.measureText(a).width; g2.font = '900 36px P'; const w2 = g2.measureText(b).width, w = w1 + w2 + 74, x = 56, y = 250;
  g2.fillStyle = '#0b0d16c8'; g2.beginPath(); g2.roundRect(x, y - 36, w, 72, 36); g2.fill(); g2.textBaseline = 'middle'; g2.textAlign = 'left'; g2.font = '700 36px P'; g2.fillStyle = '#fff'; g2.fillText(a, x + 28, y + 3); g2.font = '900 36px P'; g2.fillStyle = YEL; g2.fillText(b, x + w1 + 44, y + 3); g2.restore();
}
export function hud(p3, str, u = 1, { dx = 0, dy = -90, h = 58, col = YEL, X: fx, Y: fy } = {}) { // 손목 위 숫자판
  if (u <= 0) return; const [x, y] = proj(p3), s = outBack(clamp(u)), w = segW(str, h) + h * .9, X = fx ?? clamp(x + dx, w / 2 + 30, W - w / 2 - 30), Y = fy ?? y + dy;
  g2.save(); g2.strokeStyle = col; g2.lineWidth = 4; g2.globalAlpha = .8; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(X, Y); g2.stroke(); g2.beginPath(); g2.arc(x, y, 8, 0, 7); g2.fillStyle = col; g2.fill(); g2.globalAlpha = 1;
  g2.translate(X, Y); g2.scale(s, s); g2.fillStyle = '#12100cf0'; g2.beginPath(); g2.roundRect(-w / 2, -h * .85, w, h * 1.7, h * .45); g2.fill(); g2.lineWidth = 4; g2.stroke(); seg(g2, str, 0, 0, h, col, .9); g2.restore();
}
export function tag(txt, x, y, u, { fs = 50, bg = '#fff', fg = '#17181e', down = true } = {}) {
  if (u <= 0) return; const s = outBack(clamp(u)); g2.save(); g2.translate(x, y); g2.scale(s, s); g2.font = `900 ${fs}px P`; const w = g2.measureText(txt).width + fs * 1.1, h = fs * 1.7;
  g2.fillStyle = bg; g2.strokeStyle = '#0a0a0f'; g2.lineWidth = 8; g2.lineJoin = 'round'; g2.beginPath(); g2.roundRect(-w / 2, -h, w, h, fs * .4); if (down) { g2.moveTo(-18, -4); g2.lineTo(0, 30); g2.lineTo(18, -4); } g2.stroke(); g2.fill(); g2.fillStyle = fg; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(txt, 0, -h / 2 + 3); g2.restore();
}
// 하루 영수증: 위(top)에서 아래로 u만큼 출력. rows = [[왼쪽, 오른쪽, 빨강?]]
export function receipt(x, top, w, rows, u, title = '하루 영수증', sc = 1) {
  const lh = 68, hh = 150 + rows.length * lh - 2, vis = hh * clamp(u); if (vis < 4) return hh;
  g2.save(); g2.translate(x, top); g2.scale(sc, sc); g2.translate(-x, -top); g2.beginPath(); g2.rect(x - w, top, w * 2, vis + 60); g2.clip(); g2.translate(x, top - hh + vis); g2.shadowColor = '#0009'; g2.shadowBlur = 30; g2.shadowOffsetY = 10;
  g2.fillStyle = '#ffe98f'; g2.beginPath(); g2.moveTo(-w / 2, 0); g2.lineTo(w / 2, 0); g2.lineTo(w / 2, hh); const n = 16; for (let i = 0; i <= n; i++) g2.lineTo(w / 2 - w * i / n, hh + (i % 2 ? 16 : 0)); g2.closePath(); g2.fill(); g2.shadowColor = 'transparent';
  g2.fillStyle = '#2b2620'; g2.textBaseline = 'middle'; g2.textAlign = 'center'; g2.font = '900 52px P'; g2.fillText(title, 0, 60); g2.strokeStyle = '#2b262088'; g2.lineWidth = 4; g2.setLineDash([14, 10]); g2.beginPath(); g2.moveTo(-w / 2 + 34, 106); g2.lineTo(w / 2 - 34, 106); g2.stroke();
  rows.forEach(([a, b, red], i) => { const y = 152 + i * lh; g2.textAlign = 'left'; g2.font = sc < 1 ? '900 64px P' : '700 46px P'; g2.fillStyle = '#2b2620'; g2.fillText(a, -w / 2 + 40, y); g2.textAlign = 'right'; g2.font = `900 ${b === '?' ? 104 : sc < 1 ? 76 : red ? 62 : 48}px P`; g2.fillStyle = red ? '#d6382c' : '#2b2620'; g2.fillText(b, w / 2 - (b === '?' ? 60 : 40), y + (b === '?' ? 12 : 0)); });
  g2.restore(); return hh;
}
export const vignette = (a = .5) => { const g = g2.createRadialGradient(W / 2, H * .47, H * .28, W / 2, H * .5, H * .68); g.addColorStop(0, '#0000'); g.addColorStop(1, `rgba(4,5,16,${a})`); g2.fillStyle = g; g2.fillRect(0, 0, W, H); };
export const flash = (a, c = '255,255,255') => { if (a > 0) { g2.fillStyle = `rgba(${c},${a})`; g2.fillRect(0, 0, W, H); } };

// ---- 실행 ----
export function start(TL, SC, coverFn, paint = () => { R.render(scene, cam); g2.drawImage(R.domElement, 0, 0); }) {
  const C = TL.scenes, ids = Object.keys(C);
  const draw = t => { leds.forEach(m => m.visible = false); const id = ids.find(q => t >= C[q][0] - 1e-6 && t < C[q][1] - 1e-6) || ids.at(-1); const ov = SC[id](t, t - C[id][0]); cam.updateMatrixWorld(); paint(); ov(); };
  window.frame = async (t, q = .95) => { draw(t); const b = await new Promise(r => out.toBlob(r, 'image/jpeg', q)), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  window.cover = () => { leds.forEach(m => m.visible = false); const ov = coverFn(); cam.updateMatrixWorld(); paint(); ov(); return out.toDataURL('image/png').split(',')[1]; };
  window.ready = true;
}
