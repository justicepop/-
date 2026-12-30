import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const matCache = {};
export const mat = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  return matCache[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
};
export function box(w, h, d, c, r = 0.09, o) {
  const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat(c, o));
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export function sign(w, h, text, bg, fg, size = 0.6, lines) {
  const S = 128;
  const tex = canvasTex(Math.round(w * S), Math.round(h * S), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = text.split('\n'); const fs = H * size / L.length;
    g.font = `900 ${fs}px P`;
    L.forEach((s, i) => g.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * fs * 1.15 + fs * .04));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }));
}

// ---------- faces ----------
const faceCache = {};
function face(name) {
  return faceCache[name] ||= canvasTex(600, 520, (g, W, H) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const INK = '#241a18', ex = 150, ey = 205, cx = W / 2;
    const both = f => { f(cx - ex, -1); f(cx + ex, 1); };
    const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const line = (w, ...p) => { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const arc = (x, y, r, a, b, w = 17) => { g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
    const eye = (r = 30) => both(x => { g.fillStyle = INK; dot(x, ey, r); g.fillStyle = '#fff'; dot(x + r * .3, ey - r * .35, r * .32); });
    const wide = (r = 56) => both(x => { g.fillStyle = '#fff'; dot(x, ey, r); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(x, ey, r, 0, 7); g.stroke(); g.fillStyle = INK; dot(x, ey, r * .33); });
    const mouth = (rx, ry, y = 370, tongue = true) => { g.fillStyle = '#4b1414'; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, 7); g.fill(); if (tongue) { g.save(); g.clip(); g.fillStyle = '#ef6f72'; g.beginPath(); g.ellipse(cx, y + ry * .75, rx * .8, ry * .6, 0, 0, 7); g.fill(); g.restore(); } };
    const grin = () => { g.fillStyle = '#4b1414'; g.beginPath(); g.moveTo(cx - 85, 325); g.quadraticCurveTo(cx, 345, cx + 85, 325); g.quadraticCurveTo(cx + 70, 435, cx, 435); g.quadraticCurveTo(cx - 70, 435, cx - 85, 325); g.fill(); g.save(); g.clip(); g.fillStyle = '#ef6f72'; g.beginPath(); g.ellipse(cx, 432, 55, 34, 0, 0, 7); g.fill(); g.restore(); };
    const blush = c => both((x, s) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + s * 48, 318, 46, 28, 0, 0, 7); g.fill(); });
    const sweat = (x, y, k = 1) => { g.fillStyle = '#6cc4f5'; g.beginPath(); g.moveTo(x, y - 48 * k); g.quadraticCurveTo(x + 34 * k, y, x, y + 24 * k); g.quadraticCurveTo(x - 34 * k, y, x, y - 48 * k); g.fill(); };
    const smileEyes = () => both(x => arc(x, ey + 22, 42, Math.PI * 1.12, Math.PI * 1.88));
    switch (name) {
      case 'smile': eye(); blush('#f2917d88'); arc(cx, 318, 62, .18 * Math.PI, .82 * Math.PI); break;
      case 'smileblink': both(x => { g.lineWidth = 12; arc(x, ey - 14, 34, Math.PI * .15, Math.PI * .85); }); blush('#f2917d88'); arc(cx, 318, 62, .18 * Math.PI, .82 * Math.PI); break;
      case 'happy': smileEyes(); blush('#f2917d99'); grin(); break;
      case 'talk': smileEyes(); blush('#f2917d99'); arc(cx, 335, 50, .15 * Math.PI, .85 * Math.PI); break;
      case 'shock': wide(); mouth(42, 62, 385); break;
      case 'shockshut': wide(); line(16, [cx - 34, 375], [cx + 34, 375]); break;
      // 하루치 전용: 작은 점눈 + 짧은 일자 입
      case 'harusmile': both(x => { const X = x * .7 + cx * .3; g.fillStyle = INK; g.beginPath(); g.ellipse(X, ey + 30, 25, 33, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; dot(X + 7, ey + 18, 9); }); blush('#f2917d66'); arc(cx, 338, 46, .16 * Math.PI, .84 * Math.PI, 14); break;
      case 'harusmileblink': both(x => { const X = x * .7 + cx * .3; line(13, [X - 26, ey + 32], [X + 26, ey + 32]); }); blush('#f2917d66'); arc(cx, 338, 46, .16 * Math.PI, .84 * Math.PI, 14); break;
      case 'haru': case 'harutalk': case 'harublink': case 'haruwide': case 'haruaha': {
        const w = name === 'haruwide', a = name === 'haruaha', r = w ? 46 : a ? 36 : 28;
        if (name === 'harublink') both(x => line(13, [x - 26, ey + 34], [x + 26, ey + 34]));
        else if (w) both(x => { g.fillStyle = '#fff'; dot(x * .7 + cx * .3, ey + 30, r + 8); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x * .7 + cx * .3, ey + 30, r + 8, 0, 7); g.stroke(); g.fillStyle = INK; dot(x * .7 + cx * .3, ey + 30, 19); });
        else both(x => { const X = x * .7 + cx * .3; g.fillStyle = INK; g.beginPath(); g.ellipse(X, ey + 30, r * .86, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; dot(X + r * .25, ey + 30 - r * .42, r * .3); });
        if (name === 'harutalk') mouth(34, 24, 372, false); else if (w) mouth(26, 34, 385, false); else if (a) mouth(44, 34, 378); else line(15, [cx - 44, 372], [cx + 44, 370]); break; }
      case 'harudown': case 'harudownblink': case 'harugrit': case 'harushout': { // 고개 숙임 / 이를 악묾 / 외침
        const d = name.startsWith('harudown'), bl = name === 'harudownblink', q = name === 'harugrit'; both((x, s) => { const X = x * .7 + cx * .3; if (d) { if (!bl) { g.fillStyle = INK; g.beginPath(); g.ellipse(X, ey + 40, 24, 22, 0, 0, Math.PI); g.fill(); } line(13, [X - 32, ey + 40], [X + 32, ey + 40]); line(12, [X - s * 30, ey - 26], [X + s * 34, ey - 8]); } else { g.fillStyle = INK; g.beginPath(); g.ellipse(X, ey + 34, 26, 33, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; dot(X + 7, ey + 22, 9); line(16, [X - s * 40, ey - 6], [X + s * 36, ey - 26]); } });
        if (d) arc(cx, 398, 34, Math.PI * 1.2, Math.PI * 1.8, 14); else if (q) line(16, [cx - 40, 374], [cx + 40, 374]); else mouth(52, 54, 388); break; }
      case 'haruplead': both((x, s) => { const X = x * .7 + cx * .3; g.fillStyle = '#fff'; dot(X, ey + 32, 42); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(X, ey + 32, 42, 0, 7); g.stroke(); g.fillStyle = INK; dot(X, ey + 34, 25); g.fillStyle = '#fff'; dot(X + 8, ey + 25, 9); line(14, [X - s * 34, ey - 42], [X + s * 38, ey - 20]); }); mouth(46, 42, 392); break;
      case 'worryrun': case 'worrysmile': both((x, s) => { g.fillStyle = '#fff'; dot(x, ey + 8, 40); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(x, ey + 8, 40, 0, 7); g.stroke(); g.fillStyle = INK; dot(x, ey + 10, 23); g.fillStyle = '#fff'; dot(x + 8, ey + 2, 8); line(14, [x - s * 34, ey - 70], [x + s * 40, ey - 46]); }); if (name === 'worryrun') { mouth(44, 40, 384); sweat(66, 150, 1.1); sweat(536, 118, .9); } else { blush('#f2917d88'); arc(cx, 330, 60, .16 * Math.PI, .84 * Math.PI, 16); both((x, s) => { g.fillStyle = '#7fd0f7'; g.beginPath(); g.ellipse(x + s * 30, ey + 66, 12, 20, 0, 0, 7); g.fill(); }); } break;
      case 'tired': both(x => { g.fillStyle = INK; g.beginPath(); g.arc(x, ey + 6, 30, 0, Math.PI); g.fill(); line(14, [x - 44, ey + 4], [x + 44, ey + 4]); line(6, [x - 26, ey + 58], [x + 26, ey + 58]); }); line(14, [cx - 44, 372], [cx + 44, 372]); break;
      case 'tireddown': case 'tiredblink': both(x => { line(14, [x - 44, ey + 22], [x + 44, ey + 22]); line(6, [x - 26, ey + 58], [x + 26, ey + 58]); }); line(14, [cx - 44, 372], [cx + 44, 372]); break;
      case 'blow': both(x => arc(x, ey - 6, 34, Math.PI * .12, Math.PI * .88)); blush('#f2917d88'); g.fillStyle = '#4b1414'; dot(cx, 370, 24); break;
      case 'worry': case 'worryblink': both((x, s) => { if (name === 'worry') { g.fillStyle = '#fff'; dot(x, ey + 8, 38); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(x, ey + 8, 38, 0, 7); g.stroke(); g.fillStyle = INK; dot(x, ey + 10, 20); g.fillStyle = '#fff'; dot(x + 7, ey + 3, 7); } else line(13, [x - 34, ey + 14], [x + 34, ey + 14]); line(13, [x - s * 34, ey - 66], [x + s * 40, ey - 46]); }); arc(cx, 402, 40, Math.PI * 1.18, Math.PI * 1.82, 15); break;
      case 'resolve': both((x, s) => { g.fillStyle = INK; dot(x, ey + 12, 28); g.fillStyle = '#fff'; dot(x + 8, ey + 2, 9); line(15, [x - s * 42, ey - 40], [x + s * 34, ey - 56]); }); line(15, [cx - 36, 374], [cx + 36, 374]); break;
      case 'flat': both(x => { g.fillStyle = INK; dot(x, ey, 24); }); line(16, [cx - 48, 360], [cx + 48, 360]); break;
      case 'think': both((x, s) => { g.fillStyle = '#fff'; dot(x, ey + 4, 40); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x, ey + 4, 40, 0, 7); g.stroke(); g.fillStyle = INK; dot(x + 12, ey - 14, 21); g.fillStyle = '#fff'; dot(x + 18, ey - 21, 7); line(12, [x - 34, ey - 62], [x + 34, ey - 66 - s * 8]); }); line(15, [cx - 26, 376], [cx + 22, 368]); break;
      case 'sad': both((x, s) => { g.fillStyle = INK; dot(x, ey + 14, 28); g.fillStyle = '#fff'; dot(x + 8, ey + 4, 9); line(13, [x - s * 34, ey - 50], [x + s * 38, ey - 32]); }); arc(cx, 402, 38, Math.PI * 1.2, Math.PI * 1.8, 14); break;
      case 'harulaugh': both(x => { const X = x * .7 + cx * .3; arc(X, ey + 48, 34, Math.PI * 1.12, Math.PI * 1.88, 15); }); blush('#f2917d88'); g.fillStyle = '#4b1414'; g.beginPath(); g.moveTo(cx - 52, 342); g.quadraticCurveTo(cx, 354, cx + 52, 342); g.quadraticCurveTo(cx + 44, 412, cx, 412); g.quadraticCurveTo(cx - 44, 412, cx - 52, 342); g.fill(); break;
      case 'flattalk': both(x => { g.fillStyle = INK; dot(x, ey, 24); }); mouth(34, 26, 362, false); break;
      case 'shout': both((x, s) => { line(20, [x - s * 48, ey - 40], [x + s * 30, ey]); line(20, [x + s * 30, ey], [x - s * 48, ey + 40]); }); mouth(82, 66, 375); break;
      case 'grit': both((x, s) => line(22, [x - s * 50, ey + 10], [x + s * 45, ey - 26])); both(x => { g.fillStyle = INK; dot(x, ey + 38, 20); });
        g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.roundRect(cx - 82, 335, 164, 62, 18); g.fill(); g.stroke(); for (let i = -1; i < 2; i++) line(7, [cx + i * 40, 338], [cx + i * 40, 394]); break;
      case 'full': case 'full2': {
        const o = name === 'full2' ? 9 : 0;
        both((x, s) => { line(18, [x - 40, ey - 6], [x + 40, ey - 6 + s * -14]); line(13, [x - 26, ey + 24], [x + 26, ey + 24]); });
        both((x, s) => { g.fillStyle = '#ee8570cc'; g.beginPath(); g.ellipse(x + s * (42 + o), 350, 88 + o, 78, 0, 0, 7); g.fill(); g.strokeStyle = '#b4523f'; g.lineWidth = 8; g.beginPath(); g.arc(x + s * (42 + o), 350, 80, s > 0 ? -.4 : Math.PI - .9, s > 0 ? .9 : Math.PI + .4); g.stroke(); });
        g.fillStyle = INK; g.beginPath(); g.ellipse(cx, 372, 26 - o, 15 + o, 0, 0, 7); g.fill();
        sweat(80, 110 + o * 2, 1.1); sweat(520, 90 + o * 3, .9); break; }
      case 'strain': case 'strain2': {
        const o = name === 'strain2' ? 10 : 0;
        both((x, s) => { line(20, [x - s * 48, ey - 36], [x + s * 30, ey]); line(20, [x + s * 30, ey], [x - s * 48, ey + 36]); }); blush('#ee8570cc');
        g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(cx - 92, 340 - o / 2, 184, 66 + o, 20); g.fill(); g.stroke(); for (let i = -1; i < 2; i++) line(7, [cx + i * 45, 343], [cx + i * 45, 402]); line(7, [cx - 88, 373], [cx + 88, 373]);
        sweat(66, 120 + o * 3, 1.2); sweat(534, 96 + o * 4, 1); break; }
      case 'run': both((x, s) => { line(20, [x - s * 48, ey - 40], [x + s * 30, ey]); line(20, [x + s * 30, ey], [x - s * 48, ey + 40]); }); mouth(66, 78, 385); sweat(70, 130, 1.2); sweat(530, 100, 1); break;
      case 'love': both(x => { g.fillStyle = INK; dot(x, ey, 32); g.fillStyle = '#fff'; dot(x + 10, ey - 12, 12); dot(x - 9, ey + 11, 6); }); blush('#f2708088'); arc(cx, 335, 48, .15 * Math.PI, .85 * Math.PI); break;
      case 'lovetalk': both(x => { g.fillStyle = INK; dot(x, ey, 32); g.fillStyle = '#fff'; dot(x + 10, ey - 12, 12); }); blush('#f2708088'); mouth(44, 36, 365); break;
      case 'tape': case 'tapeshock': case 'tapehappy':
        if (name === 'tape') both(x => { g.fillStyle = INK; dot(x, ey, 27); g.fillStyle = '#fff'; dot(x + 8, ey - 10, 9); }); else if (name === 'tapeshock') wide(58); else smileEyes();
        g.save(); g.translate(cx, 372); g.rotate(-.05); g.fillStyle = '#d9dde2'; g.fillRect(-150, -46, 300, 92); g.fillStyle = '#b9c0c8'; for (let i = 0; i < 9; i++) { g.fillRect(-150, -46 + i * 11, 300, 2.5); } g.strokeStyle = '#9aa2ab'; g.lineWidth = 5; g.strokeRect(-150, -46, 300, 92); g.restore(); break;
    }
  });
}

export function person(o = {}) {
  const { skin = '#e7b48f', hair = '#2e2320', shirt = '#5aa', pants = '#2c3340', shoes = '#efece4', style = 'short', hat, tag, scale = 1, skirt, glasses, fore = .55, sleeve } = o;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const P = { root, body };
  const limb = (x, y, w, h, top, tip, tipH, shoe) => {
    const g = new THREE.Group(); g.position.set(x, y, 0);
    const a = box(w, h - tipH + .06, w, top); a.position.y = -(h - tipH) / 2; g.add(a);
    const b = box(shoe ? w * 1.06 : w * .94, tipH, shoe ? w * 1.35 : w * .94, tip); b.position.set(0, -h + tipH / 2, shoe ? w * .14 : 0); g.add(b);
    body.add(g); return g;
  };
  P.legL = limb(.5, 2, .96, 2, pants, shoes, .42, true);
  P.legR = limb(-.5, 2, .96, 2, pants, shoes, .42, true);
  P.torso = box(2, 2.05, 1.06, shirt, .12); P.torso.position.y = 3; body.add(P.torso);
  if (skirt) { const sg = new THREE.CylinderGeometry(1.45, 1.8, 1.15, 4, 1).toNonIndexed(); sg.rotateY(Math.PI / 4); sg.computeVertexNormals(); const s = new THREE.Mesh(sg, mat(skirt)); s.scale.z = .68; s.position.y = 1.75; s.castShadow = true; body.add(s); }
  P.armL = limb(1.46, 3.85, .86, 2, sleeve || shirt, skin, fore);
  P.armR = limb(-1.46, 3.85, .86, 2, sleeve || shirt, skin, fore);
  P.head = new THREE.Group(); P.head.position.y = 4.02; body.add(P.head);
  const h = box(1.76, 1.5, 1.45, skin, .16); h.position.y = .78; P.head.add(h);
  const fm = new THREE.MeshStandardMaterial({ map: face('smile'), transparent: true, roughness: .8 });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.4), fm); fp.position.set(0, .72, .735); P.head.add(fp);
  const add = (w, hh, d, x, y, z, c = hair, r = .1) => { const m = box(w, hh, d, c, r); m.position.set(x, y, z); P.head.add(m); return m; };
  if (style !== 'none') {
    add(1.96, .5, 1.68, 0, 1.58, -.02);
    add(1.96, style === 'long' ? 2.3 : 1.15, .42, 0, style === 'long' ? .55 : 1.05, -.66);
    if (style === 'long') { add(.26, 1.9, .9, .97, .62, -.2); add(.26, 1.9, .9, -.97, .62, -.2); }
    else { add(.2, .7, .9, .94, 1.12, -.2); add(.2, .7, .9, -.94, 1.12, -.2); }
    if (style === 'mop') [[-.72, .52, .46], [-.28, .44, .56], [.2, .5, .5], [.68, .46, .44]].forEach(([x, w, hh]) => add(w, hh, .24, x, 1.62 - hh / 2, .78));
    if (style === 'short' || style === 'long') add(1.9, .3, .22, 0, 1.45, .76);
    if (style === 'bun') { add(1.9, .26, .22, 0, 1.47, .76); add(.8, .7, .8, 0, 2.1, -.3, hair, .3); }
  }
  if (hat) { add(2.04, .62, 1.76, 0, 1.6, 0, hat, .2); add(2.1, .26, 1.84, 0, 1.32, 0, new THREE.Color(hat).multiplyScalar(.75).getStyle(), .1); }
  if (glasses) { [-.41, .41].forEach(x => { const t = new THREE.Mesh(new THREE.TorusGeometry(.27, .045, 8, 24), mat('#222')); t.position.set(x, .87, .79); P.head.add(t); }); add(.3, .06, .06, 0, .87, .79, '#222', 0); }
  if (tag) {
    P.tagTex = {};
    const mk = s => P.tagTex[s] ||= canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(8, 8, 240, 240, 36); g.fill(); g.strokeStyle = '#20264e'; g.lineWidth = 16; g.stroke(); g.fillStyle = '#20264e'; g.font = '900 178px P'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 138); });
    P.tag = new THREE.Mesh(new THREE.PlaneGeometry(.78, .78), new THREE.MeshStandardMaterial({ map: mk(tag), transparent: true, roughness: .7 }));
    P.tag.position.set(.42, 3.3, .56); body.add(P.tag);
    P.setTag = s => { P.tag.material.map = mk(s); };
  }
  P.face = n => { if (fm.map !== face(n)) { fm.map = face(n); } };
  P.pose = (q = {}) => {
    const { aL = 0, aR = 0, zL = .06, zR = -.06, lL = 0, lR = 0, hx = 0, hy = 0, hz = 0, lean = 0, bob = 0, squash = 1 } = q;
    P.armL.rotation.set(aL, 0, zL); P.armR.rotation.set(aR, 0, zR);
    P.legL.rotation.x = lL; P.legR.rotation.x = lR;
    P.head.rotation.set(hx, hy, hz); body.rotation.x = lean; body.position.y = bob;
    body.scale.set(1 + (1 - squash) * .5, squash, 1 + (1 - squash) * .5);
  };
  P.at = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.set(0, ry, 0); };
  P.headWorld = (dy = 1.9) => { root.updateWorldMatrix(true, true); return P.head.localToWorld(new THREE.Vector3(0, dy, 0)); };
  root.scale.setScalar(scale);
  return P;
}

export const VILLAGERS = [
  { skin: '#a56b47', shirt: '#6fbf9a', pants: '#2d3138', hat: '#a83a36', style: 'short' },
  { skin: '#f0c4a0', shirt: '#c84a4a', pants: '#39415a', hair: '#5a3620', style: 'short' },
  { skin: '#e7b48f', shirt: '#8a6bb5', pants: '#3a3340', hair: '#1f1a1c', style: 'long' },
  { skin: '#8a5636', shirt: '#e58a3c', pants: '#2c3340', hair: '#17120f', style: 'bun' },
  { skin: '#f0c4a0', shirt: '#4f86c6', pants: '#5b4a3a', hat: '#2f5d50', style: 'short' },
  { skin: '#e7b48f', shirt: '#d5708f', pants: '#454b57', hair: '#7a4a26', style: 'long' },
  { skin: '#c98d62', shirt: '#7f8f3c', pants: '#2b2f3a', hair: '#cfcac2', style: 'short', glasses: true },
  { skin: '#f0c4a0', shirt: '#3e4a66', pants: '#8b7350', hair: '#2b211d', style: 'mop' },
  { skin: '#a56b47', shirt: '#efe6d2', pants: '#7a3f3a', hat: '#3a5f8f', style: 'short' },
];
export const HERO = { skin: '#eebb95', shirt: '#f2b632', pants: '#2f3a55', hair: '#2b211d', style: 'mop', tag: '김' };
