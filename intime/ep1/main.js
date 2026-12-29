import * as THREE from 'three';
import { person, box } from '/reel/src/people.js';
import { W, H, PI, S, g2, scene, cam, clamp, k, io, lerp, outBack, view, light, YEL, seg, hms, forearm, proj, outlined, badge, hud, tag, receipt, vignette, flash, start } from '/intime/src/lib.js';
import { haruchi, will, mother, centuryMan, PEOPLE, SKIN } from '/intime/src/cast.js';
import { room, party, cafe, hall, alley, bar } from '/intime/src/sets.js';
const TL = await (await fetch('/intime/ep1/timeline.json')).json(), C = TL.scenes, L = Object.fromEntries(TL.lines.map(l => [l.id, l]));
const world = {}, grp = (n, set) => { const g = new THREE.Group(); if (set) { g.add(set); g.set = set; } g.visible = false; scene.add(g); return world[n] = g; }, show = n => { for (const q in world) world[q].visible = q === n; };
const cast = (g, p) => { g.add(p.root); return p; };
const flap = (t, id) => { const l = L[id]; return t >= l.at && t < l.at + l.dur - .08 && Math.floor((t - l.at) * 9) % 2 === 0; };
const cap = (t, id, y = 1470, fs = 88, hold = .3) => { const l = L[id]; if (t >= l.at - .05 && t < l.at + l.dur + hold) outlined(l.text, y, fs, k(t, l.at - .05, l.at + .1)); };

const gR = grp('room', room()), h = cast(gR, haruchi()), hA = forearm(SKIN.haru, '#8d9391'); gR.add(hA);
const gP = grp('party', party()), w = cast(gP, will()), wA = forearm(SKIN.will, '#7a828c'); gP.add(wA); const mo = cast(gP, mother()), fr = [0, 3, 7].map(i => cast(gP, person(PEOPLE[i])));
const hats = []; [w, mo, ...fr].forEach((p, i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.5, 24), new THREE.MeshStandardMaterial({ color: ['#e8c04a', '#d9785a', '#7fa3a8', '#e58a8f', '#8a6bb5'][i], roughness: .7 })); c.position.set(.15, 2.45, 0); c.rotation.z = -.12; if (i !== 2) p.head.add(c); hats.push(c); });
const gC = grp('cafe', cafe()), clerk = cast(gC, person({ skin: '#c98d62', hair: '#2b1d18', shirt: '#f1eadc', pants: '#333', style: 'bun', fore: .8 })), cA = forearm(SKIN.will, '#7a828c'); gC.add(cA); { const ap = box(1.7, 1.5, .1, '#2f5d50', .05); ap.position.set(0, 2.75, .56); clerk.body.add(ap); }
const gH = grp('hall', hall()), FACE = { skin: '#f3cfae', hair: '#5a3222', style: 'long', fore: .9 }, W3 = [['#7d5a9e', '#5f4180'], ['#2f7d6c', '#235d51'], ['#e58aa5', '#c65f80']].map(([a, b]) => cast(gH, person({ ...FACE, shirt: a, pants: FACE.skin, skirt: b })));
W3.forEach((p, i) => { const n = box(1.3, .16, .1, '#f0cd6a', .05); n.position.set(0, 3.86, .56); p.body.add(n); });
const gA = grp('alley', alley()), wR = cast(gA, will()), run = PEOPLE.map(o => cast(gA, person(o)));
const gB = grp('bar', bar()), cm = cast(gB, centuryMan()), mA = forearm('#ecc6a4', '#6d5a48'), pat = [0, 1, 2, 3, 4, 5, 6].map(i => cast(gB, person(PEOPLE[i]))), wB = cast(gB, will()); gB.add(mA);

const NIGHT = { bg: '#141a3a', hemi: 2.0, hc: '#dedcff', gc: '#7a6068', sun: 1.9, sc: '#eeeeff', dir: [3, 9, 18], pt: [['#ffb469', 30, [6, 9, 1]]] };
const WARM = { bg: '#2a1c18', hemi: 1.6, hc: '#ffe9d4', gc: '#6a4a3a', sun: 1.0, sc: '#ffe0bd', dir: [5, 16, 14], pt: [['#ffb266', 13, [0, 5.4, 4.6]]] };
const CAFE = { bg: '#3f6a63', hemi: 2.1, hc: '#fff4e2', sun: 1.7, sc: '#fff0d8', dir: [7, 20, 16] };
const HALL = { bg: '#e9dcc4', hemi: 2.3, hc: '#fffaf0', sun: 1.9, sc: '#fff0d0', dir: [8, 24, 18] };
const DAWN = { bg: '#e79a72', hemi: 1.9, hc: '#ffe0cc', gc: '#7a6470', sun: 2.1, sc: '#ffb98a', dir: [-9, 15, 16], fog: ['#dc9474', 28, 120] };
const BAR = { bg: '#20120f', hemi: 1.4, hc: '#ffe0c4', gc: '#5a382c', sun: 1.0, sc: '#ffc890', dir: [4, 18, 14], pt: [['#ffbb66', 50, [-3, 10, 4]], ['#ffd48a', 30, [0, 8.6, -3.6]]] };
const tv = t => 1 + .1 * S(t * 7.3) + .07 * S(t * 13.1 + 1) + .05 * S(t * 23); // TV 불빛 깜빡임
const day = 86400, clockH = t => hms(day - 1 - Math.floor(t));
const sit = (p, z = -.55) => { p.at(0, .05, z, 0); };

const SC = {
  // 1. 손목 클로즈업
  s1(t) {
    show('room'); sit(h); gR.set.userData.hands(0); h.pose({ lL: -1.5, lR: -1.5, aL: -.2, aR: -.2, hx: .1 + .05 * k(t, 1.9, 2.3) }); const wide = t > L.a2.at - .05; h.face(wide ? 'haruwide' : t > 1.2 && t < 1.32 ? 'harublink' : 'haru');
    hA.visible = true; hA.position.set(-.05, 3.4 + S(t * 2.2) * .02, 1.75); hA.rotation.set(-.08, 0, S(t * 1.6) * .012); hA.set(clockH(t));
    const zq = io(k(t, .2, 2.0)), z = lerp(9.3, 10.7, zq), sh = wide ? Math.exp(-(t - L.a2.at) * 6) * .06 : 0; view(S(t * 70) * sh, lerp(3.9, 4.25, zq), z, 0, lerp(3.78, 4.12, zq), 0, 35); light(NIGHT, tv(t));
    return () => { vignette(.5); badge(1, k(t, 2.05, 2.3)); cap(t, 'a1', 1510, 118, .15); cap(t, 'a2', 1500, 130, .4); };
  },
  // 2. 오늘 뭐 했지
  s2(t, u) {
    show('room'); sit(h); hA.visible = false; const up = t >= L.b2.at - .08, d = t - L.b2.at + .08, hop = up ? Math.max(0, S(clamp(d / .42) * PI)) * .9 : 0;
    h.pose(up ? { lL: lerp(-1.5, -1.5 + hop, 1), lR: -1.5 + hop, aL: -.35 - hop * 2.2, aR: d < 1.9 ? -2.75 : -.4, zR: -.18, zL: .12, bob: hop, hx: -.08 } : { lL: -1.5, lR: -1.5, aL: -.45, aR: -.45, hz: .2 * io(k(u, .1, .6)), hy: .2 * S(u * 1.4), hx: .06 });
    h.face(up ? (flap(t, 'b2') || flap(t, 'b3') ? 'haruaha' : 'haru') : flap(t, 'b1') ? 'harutalk' : u % 1.6 > 1.45 ? 'harublink' : 'haru'); h.note.rotation.x = -.1 - hop * .5;
    const z = lerp(16.2, 14.6, io(k(t, L.b2.at, C.s2[1]))); view(lerp(.6, 0, k(u, 0, 3)), 6.0, z, 0, 5.2, -1.5, 40); light(NIGHT, t > L.b3.at ? lerp(1, .34, k(t, L.b3.at, L.b3.at + .12)) : tv(t));
    return () => { vignette(.5); badge(1); hud(h.armL.localToWorld(new THREE.Vector3(0, -1.4, .4)), clockH(t), up ? 0 : k(u, .05, .25), { dx: 70, dy: 10, h: 50 }); cap(t, 'b1', 1530, 108, .35); cap(t, 'b2', 1500, 96, .12);
      const q = k(t, L.b3.at - .03, L.b3.at + .15); if (q > 0) { g2.save(); g2.globalAlpha = q; g2.font = '700 52px P'; g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.fillText('주인장 인생 영화', W / 2, 1310); g2.shadowColor = YEL; g2.shadowBlur = 46; g2.fillStyle = YEL; g2.font = '900 270px P'; g2.textBaseline = 'middle'; const s = lerp(1.25, 1, outBack(q)); g2.translate(W / 2, 1480); g2.scale(s, s); g2.fillText('인타임', 0, 0); g2.restore(); g2.save(); g2.globalAlpha = q;  g2.restore(); } };
  },
  // 3. 스물다섯 생일
  s3(t, u) {
    show('party'); gP.set.userData.table.visible = t < 11.72; hats[0].visible = t < 11.72; const bl = 11.25, off = t > bl, on = L.c2.at - .1, cut = 11.72; gP.set.userData.flames.forEach((f, i) => { f.visible = !off; f.scale.set(1 + S(t * 21 + i) * .08, 1 + S(t * 17 + i * 2) * .14, 1); f.rotation.z = t > bl - .35 ? -.0 + S(t * 40) * .25 : 0; });
    gP.set.userData.smoke.forEach((m, i) => { const a = t - bl - i * .05; m.visible = a > 0 && a < 1.2; m.position.set((i % 2 ? .42 : -.42) + S(a * 5 + i) * .15, 2.3 + a * 1.9, .2); m.scale.setScalar(.6 + a * 1.4); m.material.opacity = .5 * (1 - a / 1.2); });
    const cl = Math.abs(S(t * 13)) * .22; [mo, ...fr].forEach((p, i) => { p.at([-3.5, 3.6, -5.7, 6.1][i], 0, [-1.6, -1.4, -2.9, -3][i], [.35, -.35, .5, -.5][i]); p.pose({ aL: -1.45, aR: -1.45, zL: -.42 + cl, zR: .42 - cl, bob: cl * .5, hz: S(t * 3 + i) * .05 }); p.face(i % 2 ? 'smile' : 'happy'); });
    if (t < cut) {
      wA.visible = false; const b = io(k(t, 10.7, 11.15)) * (1 - io(k(t, 11.35, 11.6))); w.at(0, 0, -.7); w.pose({ lean: .2 * b, hx: .16 * b, aL: -.2, aR: -.2 }); w.face(t > 10.95 && t < 11.5 ? 'blow' : off ? 'happy' : 'smile');
      view(lerp(-1.4, .5, k(u, 0, 2.8)), 7.2, lerp(16.6, 15.2, k(u, 0, 2.8)), 0, 4.7, 0, 40); light(WARM, off ? .62 : 1);
    } else {
      w.at(0, 0, -.7); w.pose({ hx: .12, aL: -.2, aR: -.2 }); w.face(t > on ? 'shock' : 'flat'); wA.visible = true; wA.position.set(-.05, 3.4, 1.6); wA.rotation.set(-.08, 0, 0); const q = t - on; wA.digits.visible = q > 0 && !(q > .08 && q < .16); wA.set(q < .55 ? '1년' : '1년');
      const z = lerp(11.0, 10.3, k(t, cut, C.s3[1])); view(0, 4.25, z, 0, 4.05, 0, 35); light(WARM, .72);
    }
    return () => { vignette(.5); badge(1); if (t > 10.0 && t < cut) tag('25살', 850, 620, k(t, 10.0, 10.2), { fs: 84, bg: YEL, down: false }); cap(t, 'c1', 1520, 88, 0); cap(t, 'c2', 1510, 118, .3); const q = t - on; if (q > 0) flash(.55 * Math.exp(-q * 9), '255,216,74'); };
  },
  // 4. 시간이 돈
  s4(t, u) {
    show('cafe'); clerk.at(0, 1.0, -1.7, 0); const pay = t > 15.62; clerk.pose({ aL: -.4, aR: -.4 - 1.1 * io(k(t, 16.0, 16.5)), hx: .1, hz: S(t * 3) * .04 }); clerk.face(pay ? 'happy' : 'smile');
    const sl = io(k(u, .15, .75)); cA.position.set(lerp(6.5, .15, sl), lerp(6, 4.6, sl), 2.6); cA.rotation.set(-.42, 0, lerp(.25, 0, sl)); const dec = io(k(t, 15.7, 16.95)); cA.set(hms(23 * 3600 + 14 * 60 - Math.round(dec * 240))); gC.set.userData.led.material.color.set(pay ? '#ff5b4d' : '#5fe08a');
    clerk.root.updateMatrixWorld(true); const cp = clerk.armR.localToWorld(new THREE.Vector3(0, -1.85, .1)); gC.set.userData.cup.visible = t > 16.0; gC.set.userData.cup.position.set(cp.x, cp.y - .1, cp.z + .35);
    view(lerp(-.7, .2, k(u, 0, 4)), 7.6, lerp(17.2, 15.8, io(k(u, 0, 4))), 0, 5.4, 0, 38); light(CAFE);
    return () => { vignette(.38); badge(1); const [x, y] = proj(new THREE.Vector3(1.0, 5.6, 2.6)); if (t > 16.05) { const a = t - 16.05; outlined('-4분', y - 20 - 70 * io(k(a, 0, .5)), 120, k(a, 0, .15), '#ff5b4d', Math.min(x + 60, 850)); } cap(t, 'd1', 1500, 104, .15); cap(t, 'd2', 1500, 100, .3); };
  },
  // 5. 할머니, 엄마, 딸
  s5(t, u) {
    show('hall'); const e2 = L.e2.at, ws = [e2 + .55, e2 + 1.44, e2 + 2.24], e3 = L.e3.at;
    W3.forEach((p, i) => { const s = ws[i], d = t - s, hop = d > 0 ? Math.max(0, S(clamp(d / .3) * PI)) * .35 : 0; p.root.scale.setScalar(.78); p.at((i - 1) * 3.02, 0, i === 1 ? .3 : -.2, -(i - 1) * .12); p.pose({ aL: -.1, aR: d > 0 && d < .9 ? -2.6 : -.1, zR: d > 0 && d < .9 ? -.3 + S(t * 15) * .22 : -.06, bob: hop, hz: t > e3 ? .1 : S(t * 1.8 + i) * .04 }); p.face(t > e3 ? 'happy' : 'smile'); });
    const q = io(k(t, e3 - .15, e3 + .35)); view(0, 4.9, lerp(lerp(25, 23.6, k(u, 0, 4)), 22.4, q), 0, lerp(4.7, 4.4, q), 0, 40); light(HALL);
    return () => { vignette(.28); badge(1); W3.forEach((p, i) => { const [x, y] = proj(p.headWorld(2.25)); tag(['할머니', '엄마', '딸'][i], x, y - 30, k(t, ws[i], ws[i] + .18), { fs: 60, bg: ['#cdb3ea', '#a9e0d0', '#ffc2d3'][i] }); if (t < e2 + .5) hud(p.armL.localToWorld(new THREE.Vector3(0, -1.5, .4)), ['9,999년', '8,760년', '7,320년'][i], k(t, L.e1.at + .2 + i * .2, L.e1.at + .4 + i * .2), { dx: -10, dy: 20, h: 40 }); });
      cap(t, 'e1', 1500, 108, .2); cap(t, 'e2', 1500, 92, .1); cap(t, 'e3', 1500, 116, .3); };
  },
  // 6. 하루치 벌어서 하루
  s6(t, u) {
    show('alley'); const z0 = u * 9, all = [wR, ...run], pos = [[0, 3.2], [-3.3, .6], [3.4, 1.2], [-1.9, -3.4], [2.1, -3.0], [-4.6, -5.4], [4.7, -5.8], [0, -7.2], [-2.8, -10]];
    all.forEach((p, i) => { const f = 2.35 + (i % 3) * .12, s = S((t + i * .17) * f * 2 * PI), look = i === 0 || (Math.floor(t * .8 + i * 1.3) % 3 === 0); p.at(pos[i][0] + S(t * 1.3 + i) * .15, 0, z0 + pos[i][1], 0); p.pose({ lL: s * .95, lR: -s * .95, aL: look ? -1.55 + s * .08 : -s * 1.2, zL: look ? -.35 : .06, aR: s * 1.2, lean: .16, bob: Math.abs(s) * .34, hx: look ? .22 : -.05, hy: look ? .18 : 0 }); p.face(i === 0 ? 'grit' : ['run', 'grit', 'shockshut'][i % 3]); });
    const c2 = t > L.f2.at - .1, q = io(k(t, L.f2.at - .3, L.f2.at + .4)); view(lerp(1.2, 0, q), lerp(5.4, 9.2, q) + S(t * 15) * .04, z0 + lerp(15.6, 21, q), 0, lerp(5.6, 5.4, q), z0 + lerp(0, -1, q), 42); light(DAWN);
    return () => { vignette(.42); badge(1); const h0 = 23 * 3600 + 600 - Math.floor(u); hud(wR.armL.localToWorld(new THREE.Vector3(0, -1.6, .3)), hms(h0), k(u, .2, .4) * (c2 ? 1 - k(t, L.f2.at, L.f2.at + .1) : 1), { dx: 60, dy: 0, h: 56 });
      if (c2) [['커피 4분', 0], ['버스 1시간', 1], ['월세 8시간', 2], ['빵 30분', 3], ['전화 2분', 4]].forEach(([s, i], j) => { const a = L.f2.at + .1 + j * .27, [x, y] = proj(all[i].headWorld(2.0)); tag(s, clamp(x, 170, W - 170), y - (i > 2 ? 70 : 8), k(t, a, a + .16), { fs: i < 3 ? 52 : 44, bg: i ? '#fff' : YEL }); }); cap(t, 'f1', 1530, 96, .15); cap(t, 'f2', 1530, 86, .3); };
  },
  // 7. 하루 영수증
  s7(t, u) {
    show('room'); sit(h); gR.set.userData.hands(.01); h.pose({ lL: -1.5, lR: -1.5, aL: -.2, aR: -.2, hx: .2, hz: .16 * io(k(t, 32.2, 32.7)) }); h.face(t > 31.4 ? (u % 1.3 > 1.18 ? 'harublink' : 'haru') : 'haruwide');
    hA.visible = true; hA.position.set(-.05, 3.45, 1.75); hA.rotation.set(-.08, 0, S(t * 31) * (t < 31.1 ? .006 : 0)); hA.set(clockH(t)); view(0, 3.7, lerp(14.6, 13.6, k(u, 0, 4.7)), 0, lerp(3.35, 3.5, k(u, 0, 4.7)), 0, 35); light(NIGHT, tv(t));
    return () => { vignette(.5); badge(1); const [x, y] = proj(new THREE.Vector3(.07, 3.0, 2.2)); receipt(x, y, 580, [['어제 받은 시간', '24시간'], ['쓴 곳', '?', 1]], Math.floor(k(u, .2, 1.15) * 9) / 9); cap(t, 'g', 1560, 88, .3); };
  },
  // 8. 116년 가진 남자
  s8(t, u) {
    show('bar'); const fz = 36.45, stop = t > fz; cm.at(0, .0, -7.6, 0); cm.pose({ aL: -1.15, aR: -1.05, zR: .2, zL: -.25, hx: .14 - .1 * io(k(t, 37.4, 38)), lL: -1.4, lR: -1.4 }); cm.root.position.y = -.2; cm.face('tired');
    const P = [[-6.6, 1.6, 1.2], [-3.4, 4.6, -2.6], [-2.6, 1.0, -1.2], [6.9, 2.6, -1.3], [3.2, 4.9, 2.4], [-7.6, -6.2, .2], [-4.2, -6.4, -.3]]; const all = [...pat, wB];
    [...P, [3.6, .9, .7]].forEach(([x, z, r], i) => { const p = all[i], a = Math.atan2(0 - x, -7.6 - z), qq = io(k(t, fz + i * .03, fz + .3 + i * .03)); let d = ((a - r + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; p.at(x, 0, z, r + d * qq * .85); p.pose(stop ? { aL: -.3, aR: -.3, hx: 0 } : { aL: -1.5 + S(t * 4 + i * 2) * .5, aR: -.4 + S(t * 5 + i) * .4, hz: S(t * 5 + i) * .1, bob: Math.abs(S(t * 6 + i)) * .14 }); p.face(stop ? 'shockshut' : i % 2 ? 'happy' : 'talk'); });
    mA.visible = t > 37.25; mA.scale.setScalar(.78); mA.position.set(.35, 3.62, -4.55); mA.rotation.set(-.32, 0, 0); mA.set('116년'); const push = io(k(t, fz + .1, 38.1)), cl = k(t, 38.6, C.s8[1]);
    view(lerp(lerp(1.4, .8, k(u, 0, 2)), 0, push), lerp(8.4, 5.9, push), lerp(lerp(21, 19.8, k(u, 0, 2)), 3.8 - cl * .5, push), 0, lerp(5.6, 4.15, push), lerp(-2, -7.6, push), 42); const cutb = t > C.s8[1] - .28; light(BAR, stop ? lerp(1, .8, k(t, fz, fz + .4)) : 1); gB.set.userData.cone.material.opacity = .1 * (1 - k(push, .15, .6)); all.forEach((p, i) => p.root.visible = push < .5 || i > 4 && i < 7 || p === wB && push < .5);
    return () => { vignette(lerp(.45, .72, push)); badge(1); cap(t, 'h1', 1500, 100, .1); cap(t, 'h2', 1530, 92, .8); if (t > 37.25) flash(.35 * Math.exp(-(t - 37.25) * 9), '255,216,74'); if (cutb) { g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H); } };
  },
};
start(TL, SC, () => { const o = SC.s1(2.6); view(0, 4.0, 11.4, 0, 3.75, 0, 35); light(NIGHT, 1.12); return () => { vignette(.4); outlined('내 손목에', 1375, 120); outlined('*하루치* 남음', 1530, 175); void o; }; });
