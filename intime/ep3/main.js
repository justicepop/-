// 3편 "엄마가 뛰기 시작함". 엄마는 +z 로, 하루치는 -z 로 달려 길 가운데서 만남. 옆 카메라는 늘 +x 쪽
import * as THREE from 'three';
import { person, box } from '/reel/src/people.js';
import { W, H, PI, S, g2, scene, cam, pt, clamp, k, io, lerp, view, light, hms, forearm, wristLED, outlined, badge, vignette, flash, start } from '/intime/src/lib.js';
import { haruchi, mother, PEOPLE, SKIN } from '/intime/src/cast.js';
import { ink, front, sky, fx, compose, plate, halo } from '/intime/src/look.js';
import { street, bus, kitchen, lampLevel, motes } from '/intime/src/world.js';
import { bouquet, busStop, flower, doorway, car, wallClock, richCity } from '/intime/src/props.js';
import { grp, show, cast, prop, put2, blink, hop, shk, captions, run, walk, LIGHT } from '/intime/src/stage.js';
const TL = await (await fetch('/intime/ep3/timeline.json')).json(), C = TL.scenes, L = Object.fromEntries(TL.lines.map(l => [l.id, l]));
export const T = { open: 5.55, slam: 7.25, pass: 8.55, doors: 15.35, shut: 17.95, drop: 19.75, nine: 26, hold: 34, turn: 37.25, freeze: 39.3, zero: 40.45, land: 44.6, rise: 54.35, black: 59.55 }, cap = captions(TL, [T.turn, T.black]);
const glow = c => new THREE.MeshBasicMaterial({ color: c });

// ---- 세트와 사람 ----
const st = grp('street', street()), bs = grp('bus', bus()), sp = grp('stop', busStop({ roof: '#4f7f9c', trim: '#e8efe9', post: '#5b6b7c', name: '우리 동네' })), dw = grp('door', doorway()), cr = grp('car', car()), kt = grp('kitchen', kitchen()), ct = grp('city', richCity()), dark = grp('dark');
{ const a = (w, h, d, c, x, y, z, g) => { const m = box(w, h, d, c, .06); if (g) m.material = glow(c); m.position.set(x, y, z); bs.set.add(m); return m; }; a(.12, 2.6, 5, '#8fc3dc', 5.32, 5.5, 0); a(.12, .7, 2.8, '#1b1d26', 5.34, 7.0, 0); [-2.2, 2.2].forEach(z => { a(.14, .7, .9, '#fff3c4', 5.36, 2.2, z, 1); a(.14, .8, .6, '#ff3b2e', -11.76, 2.6, z, 1); }); a(.2, .5, 5.6, '#2b3038', 5.36, 1.1, 0); a(.12, 2, 4.4, '#5b7f96', -11.72, 5.6, 0); a(.14, .7, 2.2, '#f2ead8', -11.76, 3.1, 0); a(.2, .5, 5.6, '#2b3038', -11.76, 1.1, 0);
  a(2.6, 5.1, .04, '#ffdf9c', 3.4, 3.9, 3.13, 1); [0, 1, 2].forEach(i => a(2.6, .12, .06, '#c98f4a', 3.4, 1.7 + i * .55, 3.17, 1)); a(.12, 3.6, .08, '#a8743a', 3.4, 4.6, 3.17, 1); a(1.5, 1.3, .06, '#a8602f', 2.95, 3.5, 3.16, 1); bs.set.userData.rd.visible = false; }
const leaf = [-1, 1].map(s => { const g = new THREE.Group(), a = box(1.32, 5.15, .14, '#5b8fb8', .03), b = box(.9, 3.6, .06, '#8fc3dc', .04); b.position.set(0, .4, .09); g.add(a, b); g.s = s; bs.set.add(g); return g; }), doors = u => leaf.forEach(g => g.position.set(3.4 + g.s * (.67 + 1.25 * u), 3.9, 3.24)), beamL = halo('#ffe0a0', 9, .55); beamL.position.set(3.4, 3.6, 4.4); bs.set.add(beamL); const headL = [-2.2, 2.2].map(z => { const o = halo('#fff0c0', 6, .7); o.position.set(5.6, 2.2, z); bs.set.add(o); return o; });
const band = (arm, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(.98, .3, .98), glow(c)), h = halo(c, 2.2, .7); h.position.set(0, 0, 0); o.add(h); o.position.set(0, -1.32, 0); front(o); arm.add(o); return o; };
const hg = grp('haru'), h = cast(hg, haruchi()); { const pk = box(.62, .56, .1, '#7b8180', .05); pk.position.set(.5, 3.35, .55); const bt = box(2.08, .24, 1.12, '#5a4636', .04); bt.position.set(0, 2.1, 0); [pk, bt].forEach(m => { m.layers.set(1); h.body.add(m); }); } const hB = band(h.armL, '#ffd84a');
const held = (p, arm, m, z = .1) => { const g = new THREE.Group(); g.rotation.x = PI / 2; g.position.set(0, -1.72, z); g.add(m); prop(p[arm], g); return g; }, bq = held(h, 'armR', bouquet(), .3), fl1 = held(h, 'armR', flower(), .1); fl1.children[0].position.y = 1.15; fl1.children[0].scale.setScalar(.85);
const mog = grp('mom'), mo = cast(mog, mother()); { [-.62, .62].forEach(x => { const l = box(.5, 1.9, .12, '#ffd668', .05); l.position.set(x, 3.0, .55); front(l); mo.body.add(l); }); const t = box(.74, 1.9, .08, '#fbf3e2', .03); t.position.set(0, 3.0, .53); front(t); mo.body.add(t); } const mB = band(mo.armL, '#ff5b4d');
const bag = new THREE.Group(); { const b = box(1.0, .95, .6, '#b0563f', .1), hd = box(.6, .5, .1, '#7d3b2c', .04); b.position.y = -2.55; hd.position.y = -2.0; bag.add(b, hd); prop(mo.armR, bag); }
const cg = grp('crowd'), crowd = PEOPLE.map(o => cast(cg, person(o))), cl = crowd.map(p => wristLED(p, 'armL', 1.9));
const host = cast(dw, person({ skin: '#c98d62', hair: '#cfcac2', shirt: '#5f7d8c', pants: '#454b57', style: 'short', glasses: true, fore: .9 })), hostL = wristLED(host, 'armL', 1.7);
// 맞닿으려는 두 손: 손가락을 편 팔뚝
const hand = (skin, sleeve) => { const a = forearm(skin, sleeve, { upper: false }); a.children.filter(m => m.position.x === -1.6).forEach(m => m.visible = false); [[.36, .8], [.12, .95], [-.12, .9], [-.36, .7]].forEach(([y, l]) => { const f = box(l, .22, .5, skin, .08); f.position.set(-1.95 - l / 2, y, 0); a.add(f); }); return front(ink(a)); };
const hd = grp('hands'), hM = hand('#eec09a', '#f0bf3e'), hH0 = hand(SKIN.haru, '#8d9391'), hH = new THREE.Group(); hH.add(hH0); hH.scale.x = -1; hH0.digits.scale.x = -1; hd.add(hM, hH);
const petals = [...Array(18)].map((_, i) => { const m = box(.3, .07, .22, ['#ffd84a', '#fff3c4', '#f28aa0', '#ffffff'][i % 4], .03); m.castShadow = false; return prop(hg, m); });
const fd = prop(dark, flower()), dp = [...Array(4)].map(() => { const m = box(.4, .1, .3, '#ffd84a', .05); return prop(dark, m); }), pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: halo('#ffe9b0', 1).material.map, transparent: true, opacity: .1, depthWrite: false })); pool.rotation.x = -PI / 2; dark.add(pool);
{ // 엄마 자리: 가디건이 걸린 빈 의자, 뒤집어 둔 그릇
  const tb = kt.U.table; tb.children.filter(m => Math.abs(m.position.x + 2.5) < .2 && m.position.y > 3).forEach(m => m.visible = false); tb.children.filter(m => m.position.y > 3 && Math.abs(m.position.x) < 1.2).forEach(m => m.visible = false); const add = (m, x, y, z, r = [0, 0, 0]) => { m.position.set(x, y, z); m.rotation.set(...r); kt.add(m); return m; };
  const cyl = (a, b, hh, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(a, b, hh, 28), box(1, 1, 1, c, 0).material); m.castShadow = m.receiveShadow = true; return m; }; add(cyl(.5, .8, .6, '#f2ead8'), -2.5, 3.12, 1.9); add(cyl(.42, .42, .1, '#e0d4bc'), -2.5, 3.46, 1.9);
  add(box(2.3, 2.5, .62, '#f0bf3e', .16), -3, 3.55, -2.5); add(box(2.5, .5, .8, '#ffd668', .2), -3, 4.85, -2.5); [-1, 1].forEach(s => { add(box(.62, 2.3, .6, '#f0bf3e', .16), -3 + s * 1.35, 3.6, -2.35, [0, 0, s * .1]); add(box(.64, .3, .62, '#ffd668', .08), -3 + s * 1.46, 2.5, -2.35, [0, 0, s * .1]); add(box(.4, 2.2, .1, '#ffd668', .04), -3 + s * .42, 3.55, -2.16); }); [0, 1, 2].forEach(i => add(box(.16, .16, .08, '#a8743a', .03), -3 + .0, 4.2 - i * .6, -2.14)); }
const vase = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(.42, .34, 1.25, 24), new THREE.MeshStandardMaterial({ color: '#bfe3f0', transparent: true, opacity: .55, roughness: .2 })); m.position.y = .62; const f = flower(); f.position.set(.12, 2.1, 0); f.rotation.set(.35, 0, -.22); f.scale.setScalar(.82); vase.add(m, f); vase.position.set(0, 2.84, 1.5); kt.add(vase); vase.f = f; }
const fallP = box(.36, .08, .26, '#ffd84a', .04); kt.add(fallP); const clk = wallClock(); clk.scale.setScalar(1.15); clk.position.set(-4.95, 9.7, -6.5); [tbAll(), vase, fallP].flat().forEach(o => o.traverse(m => m.layers.enable(1))); kt.add(clk); const dust = motes(60, [16, 9, 10], '#ffd9a0', .1, .5); dust.position.set(0, 1, 0); kt.add(dust);

function tbAll() { return [kt.U.table, ...kt.children.filter(m => m.isMesh && m.position.y > 3 && m.position.z > 1.5)]; }
const near = (s, z) => st.set.children.filter(c => Math.abs(c.position.z - z) < 1.3 && Math.abs(c.position.x - s * 8.6) < 2.6), hide = a => a.forEach(m => m.visible = false), row = st.set.children.filter(c => Math.abs(Math.abs(c.position.x) - 8.6) < 2.6 && c.position.z < 15 && c.position.y < 9), rowR = row.filter(c => c.position.x > 0);
const ready = () => { row.forEach(m => m.visible = true); fx.dof = 0; fx.bloom = .4; sky(null); [h, mo, host, ...crowd].forEach(p => { p.root.visible = p.head.visible = true; p.root.scale.setScalar(1); p.blob.visible = true; p.root.traverse(m => m.receiveShadow = true); }); crowd.forEach(p => p.root.visible = false); bq.visible = fl1.visible = false; bag.visible = true; petals.forEach(m => { m.visible = false; m.scale.setScalar(1); }); st.U.pub.visible = false; st.U.far.forEach(m => m.visible = true); h.note.rotation.x = -.1; lampLevel(1); doors(0); beamL.visible = false; hB.visible = mB.visible = true; };
const hud = (t, f) => () => { vignette(.4); badge(3); f && f(); cap(t); }, red = (s, u = 1, o = {}) => plate(s, '', 'red', 540, 470, u, { s: 1.18, ...o }), gold = u => plate('116년', '???', 'myst', 540, 470, u);
const N = t => Math.max(1, 9 - Math.floor(t - T.nine + 1e-6)), cnt = t => () => { const f = t < T.hold ? (t - T.nine) % 1 : 9; red(hms(N(t)), 1, { s: 1.2 + .22 * Math.exp(-f * 9), sh: 1.1 * Math.exp(-f * 6) }); };
const ROAD = { ...LIGHT.NIGHT, hemi: 1.45, sun: 1.9 }, shine = (x, y, z, c = '#ffe0b8', p = 80, q = ['#8fa8ff', 40, [0, 9, 0]]) => [[c, p, [x, y, z]], q];
const sprint = (p, t, o = {}) => run(p, t, { f: 2.7, a: 1.05, ...o, x: { lean: .3, hx: -.16, ...(o.x || {}) } });
const scatter = (t, x, y, z, dir, n = 18) => petals.forEach((m, i) => { const a = (t * 1.1 + i / 18) % 1; m.visible = i < n; m.position.set(x + S(i * 2.4 + a * 5) * .8, y + .5 * S(i * 1.7) + a * (.8 - a * 2.6), z + dir * a * 9); m.rotation.set(t * 7 + i, t * 5 + i * 2, i); });

const SC = {
  // 1. 밤길을 전력으로 뛰는 엄마
  a1(t, u) {
    ready(); show('street', 'mom'); sky('night', 1.2); const z = -62 + u * 13; put2(mo, 0, 0, z, 0); mo.root.traverse(m => m.receiveShadow = false); sprint(mo, t + .07, { x: { hy: .1 * S(t * 2) } }); mo.face('worryrun'); const q = io(k(u, 0, 2.4)); view(lerp(-1.5, 1.6, q), lerp(1.6, 2.4, q) + .07 * S(t * 34), z + lerp(12.6, 11.2, q), .1, lerp(5.9, 5.7, q), z - 2, 52); light({ ...ROAD, pt: shine(-2, 6, z + 8) }); return hud(t, () => red(hms(2530 - Math.floor(t)), 1, { sh: .9 * Math.exp(-u * 5) }));
  },
  a2(t, u) {
    ready(); show('street', 'mom'); sky('night', 1.2); const z = -44 + u * 13; hide(rowR); put2(mo, -2.4, 0, z, 0); mo.root.traverse(m => m.receiveShadow = false); const st0 = env2(u, 1.25, 1.75); sprint(mo, t, { x: { lean: .3 + .32 * st0, hx: -.16 + .2 * st0 } }); mo.face('worryrun'); view(lerp(7.0, 5.4, u / 2.6), 3.2 + .06 * S(t * 31), z + lerp(9.6, 10.6, u / 2.6), -2.2, 5.8, z + lerp(.9, .3, u / 2.6), 50); light({ ...ROAD, pt: shine(4, 7, z + 4) }); return hud(t, () => red(hms(2530 - Math.floor(t))));
  },
  // 2. 문을 두드리고 차를 붙잡음
  b1(t, u) {
    ready(); show('door', 'mom'); const o = io(k(t, T.open, T.open + .28)) - io(k(t, T.slam - .16, T.slam)), kn = t < T.open ? Math.abs(S(u * 17)) : 0, bg = k(t, T.open + .2, T.open + .5) * (1 - k(t, T.slam, T.slam + .1)); dw.U.open(o); put2(mo, lerp(-1.75, -1.5, bg), 0, 2.9, PI - 1.25); mo.pose({ aL: t < T.open ? -1.75 - .4 * kn : lerp(-1.5, -1.15, bg) - .12 * S(t * 11) * bg, aR: -.35 - .7 * bg, zL: -.1, hx: .06 - .06 * S(t * 6) * bg, hy: .2, bob: .07 * Math.abs(S(t * 8)), lean: .1 * bg }); mo.face('worryrun');
    put2(host, .55, .3, -1.5 + .5 * k(t, T.open, T.open + .4), -.1); const no = k(t, 6.25, 6.45); host.pose({ aL: -1.4 * no, zL: -.22 * no, hy: .3 * S((t - 6.3) * 9) * no, hx: .06, aR: -.2 }); host.face(t > 6.9 ? 'worryblink' : 'worry'); host.root.visible = o > .02; const [sx, sy] = t > T.slam ? shk(t, .2 * Math.exp(-(t - T.slam) * 8)) : [0, 0]; view(lerp(2.6, 1.9, u / 2.7) + sx, 5.8 + sy, lerp(15.4, 14.2, u / 2.7), -.55, 5.2, 0, 46); if (no > .5 && o > .4) hostL.show('00:41:08', 1.75, .9);
    light({ ...LIGHT.NIGHT, hemi: 1.3, sun: 1.2, dir: [9, 14, 12], pt: [['#ffc678', 46, [-2.4, 8, 6]], ['#ffd0a0', 14 * clamp(o), [.8, 6.4, 1.8]]] }); return hud(t, () => red(hms(1052 - Math.floor(u))));
  },
  b2(t, u) {
    ready(); show('street', 'mom', 'car'); sky('night', 2.0); const a = t - T.pass, cz = -10 + a * 46; cr.position.set(-2.2, 0, cz); cr.rotation.y = 0; const tn = io(k(a, -.05, .35)); put2(mo, 3.3, 0, -10, lerp(-PI / 2 - .5, -PI / 2 + 1.15, tn)); mo.pose({ aL: lerp(-2.7, -.9, tn) + .35 * S(t * 15) * (1 - tn), aR: lerp(-2.5, -.5, tn) - .35 * S(t * 15) * (1 - tn), zL: .2, zR: -.2, hx: -.1, lean: .28 * tn, bob: .18 * Math.abs(S(t * 8)) * (1 - tn) }); mo.face('worryrun'); const [sx, sy] = shk(t, .16 * Math.exp(-Math.abs(a - .25) * 5)); view(2.6 + sx, 4.1 + sy, 3.6, .9, 4.6, -14, 56); light({ ...ROAD, pt: [['#fff0c8', 80 * Math.exp(-Math.abs(a) * 3), [-1, 4, clamp(cz + 5, -50, -6)]], ['#ffe0b8', 50, [2, 7, -2]]] }); return hud(t, () => red(hms(911 - Math.floor(u))));
  },
  b3(t, u) {
    ready(); show('street', 'mom', 'crowd'); sky('night', 1.2); const z = -28; put2(mo, 0, 0, z, lerp(.75, -.75, io(k(u, .2, 1.5)))); mo.pose({ aL: -1.05, aR: -1.0, zL: .2, zR: -.2, hy: lerp(.35, -.35, io(k(u, .1, 1.3))), hx: .02 + .22 * io(k(u, 1.8, 2.3)), bob: .07 * Math.abs(S(t * 8)) }); mo.face(u > 1.75 ? (blink(t, 1.9) ? 'worryblink' : 'worry') : 'worryrun');
    view(lerp(-1.5, 1.1, io(u / 2.6)), lerp(8.8, 8.0, u / 2.6), z + lerp(18.6, 17, u / 2.6), 0, 4.7, z - 1, 47); [[1, -3.5, 1.0, .7, '00:26:51'], [2, 3.5, .8, -.6, '00:19:07'], [0, -2.5, -4.0, .4, '01:12:30'], [4, 2.7, -4.2, -.3, '00:33:46']].forEach(([i, x, dz, r, s], j) => { const p = crowd[i], up = io(k(u, .12 + j * .13, .4 + j * .13)), aw = io(k(u, 1.65 + j * .07, 2.3 + j * .07)); put2(p, x + Math.sign(x) * aw * .8, 0, z + dz, r + Math.sign(x) * aw * 1.0); p.pose({ aL: lerp(-.1, -1.5, up) * (1 - aw), zL: -.1, hx: .1 + .28 * aw, hy: .22 * S(t * 8 + j) * up * (1 - aw), lL: .25 * S(t * 9 + j) * aw * (1 - aw) * 4, lR: -.25 * S(t * 9 + j) * aw * (1 - aw) * 4 }); p.face(aw > .3 ? 'tiredblink' : 'tired'); if (j < 2 && up > .5 && aw < .35) cl[i].show(s, 1.7, .9); });
    light({ ...ROAD, pt: shine(0, 8, z + 8, '#ffdcb0', 110) }); return hud(t, () => red(hms(676 - Math.floor(u))));
  },
  // 3. 정류장: 엄마만 안 내림
  c1(t, u) {
    ready(); stopSet(); show('street', 'haru', 'stop'); bq.visible = true; const lk = io(k(u, .7, 1.2)) - io(k(u, 2.0, 2.4)); put2(h, -8.7, .32, -8.4, .42); h.pose({ aR: -1.3, zR: -.06 + .05 * S(t * 3), aL: -.15, hy: .75 * lk + .05, hx: -.02 + .08 * lk, hz: .06 * S(t * 2.4), bob: .1 * Math.max(0, S(t * 5.2)), lL: .1 * S(t * 2.6), lR: -.1 * S(t * 2.6) }); h.face(blink(t, 1.9) ? 'harusmileblink' : 'harusmile'); fx.dof = 4; view(lerp(-4.2, -5.6, io(u / 2.9)), 5.6, lerp(5.6, 3.2, io(u / 2.9)), -9.3, 5.5, -10, 43); light({ ...ROAD, dir: [11, 12, 10], pt: [['#ffd9a8', 90, [-5, 8, -1]], ['#ffc873', 40, [-12, 6, -12]]] }); return hud(t, () => gold(k(u, 0, .16)));
  },
  c2(t, u) {
    ready(); stopSet(); show('street', 'haru', 'stop', 'bus', 'crowd'); sp.position.z = -24; bq.visible = true; const arr = 1 - (1 - k(u, 0, .62)) ** 3, op = io(k(t, T.doors - .1, T.doors + .2)) * (1 - io(k(t, T.shut, T.shut + .35))), go = Math.max(0, t - T.shut - .45); bs.rotation.y = -PI / 2; bs.position.set(-4.0, 0, lerp(-34, -13.4, arr) + go * go * 9); doors(op); beamL.visible = op > .1; beamL.material.opacity = .5 * op; const emp = io(k(t, 16.7, 18));
    put2(h, -10.6, .32, -11.6, .62); h.pose({ aR: lerp(-1.3, -.95, emp), zR: -.06, aL: -.1, hx: .02, hy: lerp(.1, .5, emp) + .14 * S(t * 2.2) * (1 - emp), hz: .03 * S(t * 2), bob: .12 * hop(t - T.doors - .05) }); h.face(u < 1.2 ? 'harusmile' : blink(t, 1.9) ? 'harublink' : 'haru');
    [[2, 0], [6, .42], [5, .84]].forEach(([i, d]) => { const p = crowd[i], a = t - T.doors - .12 - d, q = k(a, 0, .4), w = Math.max(0, a - .35); p.root.visible = a > 0 && w < 3.2; put2(p, lerp(-6.4, -8.7, q) - w * .25, lerp(1.4, .32, q), -10 + w * 6.2 * (i === 6 ? 1.05 : 1) + (i === 5 ? 0 : 0), lerp(-PI / 2, -.25, k(a, .2, .6))); p.root.visible = a > 0 && w < 3.2; walk(p, t + d, 1.5, { hx: .1 }); p.face('tired'); });
    view(lerp(-14.9, -14.2, emp), lerp(6.0, 5.6, emp), lerp(-.6, -2.9, emp), lerp(-8.6, -8.2, emp), lerp(4.9, 4.6, emp), lerp(-11.2, -10.9, emp), 58); light({ ...ROAD, dir: [-12, 14, 8], pt: [['#ffdf9c', 26 * op + 6, [-9.4, 5.4, -8.6]], ['#ffd9a8', 60, [-12, 8, -1]]] }, 1 - .14 * emp); return hud(t);
  },
  // 4. 꽃을 든 채 뜀
  d1(t, u) {
    ready(); stopSet(); show('street', 'haru', 'bus'); bs.rotation.y = -PI / 2; bs.position.set(-3.0, 0, 6 + u * 20); bq.visible = true; const q = io(k(t, T.drop - .35, T.drop + .1)); put2(h, -8.7, .32, -8.4, .1); h.pose({ aR: lerp(-1.25, -.55, q), zR: -.06, aL: -.1, hy: lerp(-.1, .45, io(k(u, .55, .95))), hx: .03, lean: .16 * io(k(u, 1.15, 1.5)), bob: .02 * S(t * 3) }); h.face(u < .28 ? 'haru' : 'haruwide'); fx.dof = 7; view(lerp(-8.4, -8.7, u / 1.5), 5.4, lerp(2.2, .4, io(u / 1.5)), -8.95, 5.0, -9, 42); light({ ...ROAD, dir: [8, 12, 10], pt: [['#ffd9a8', 60 * (1 - .4 * q), [-6, 7, -2]], ['#ff6a4a', 40 * Math.exp(-u * 2), [-4, 4, -5]]] }, 1 - .1 * q); return hud(t);
  },
  d2(t, u) {
    ready(); show('street', 'haru', 'car'); sky('night', 1.2); hide(rowR); bq.visible = true; const z = -2 - u * 15.5; h.root.traverse(m => m.receiveShadow = false); put2(h, -1.6, 0, z, PI); sprint(h, t, { f: 3, x: { aR: -.42 + .4 * S(t * 19), zR: -.14, lean: .36 } }); h.face('harugrit'); cr.rotation.y = PI; cr.position.set(-5.4, 0, z - 7.5 + u * 7.2); scatter(t, -1.6, 4.0, z + .8, 1); view(lerp(7.2, 5.6, u / 2.6), 3.2 + .07 * S(t * 33), z - lerp(9.4, 10.4, u / 2.6), -2.0, 5.8, z - lerp(1.4, .6, u / 2.6), 52); light({ ...ROAD, pt: shine(4, 7, z - 4) }); return hud(t, () => gold(k(u, 0, .16)));
  },
  d3(t, u) {
    ready(); show('street', 'haru'); sky('night', 2.6); bq.visible = true; const z = -20 - u * 15; h.root.traverse(m => m.receiveShadow = false); put2(h, 0, 0, z, PI); sprint(h, t, { f: 3, x: { aR: -1.15 + .35 * S(t * 19), lean: .3 } }); h.face('harushout'); scatter(t, 0, 4.5, z + 1, 1); const q = io(u / 2.9); view(lerp(1.8, -1.6, q), lerp(1.7, 2.6, q) + .08 * S(t * 35), z - lerp(10.6, 12, q), 0, lerp(6.1, 6.2, q), z + 2, 53); light({ ...ROAD, dir: [8, 14, -10], pt: shine(2, 6, z - 8, '#ffe0b8', 60) }); return hud(t, () => gold(1));
  },
  // 5. 마주 달리는 두 사람. 번갈아 짧게
  e1(t, u) {
    ready(); show('street', 'haru', 'mom'); sky('night', 1.2); bq.visible = true; const zh = -26 - u * 7, zm = -76 + u * 7; [h, mo].forEach(p => p.root.traverse(m => m.receiveShadow = false)); put2(h, -.9, 0, zh, PI); sprint(h, t, { f: 3, x: { aR: -1.15 } }); put2(mo, .7, 0, zm, 0); sprint(mo, t); mo.face('worryrun'); view(lerp(1.9, 1.3, u / 2), lerp(8.4, 7.4, u / 2), zh + lerp(15, 13, u / 2), 0, 5.4, zh - 22, 42); light({ ...ROAD, pt: [['#ffe0b8', 190, [0, 8, zm + 6]], ['#ffd9a8', 60, [2, 7, zh + 7]]] }); return hud(t, cnt(t));
  },
  e2(t, u) {
    ready(); show('street', 'mom'); sky('night', 1.2); const z = -66 + u * 13; mo.root.traverse(m => m.receiveShadow = false); put2(mo, 0, 0, z, 0); sprint(mo, t, { x: { hx: -.2 } }); mo.face('worryrun'); view(lerp(1.6, .7, u / 1.4), 3.2 + .08 * S(t * 34), z + lerp(10.4, 9, u / 1.4), 0, 6.0, z, 47); light({ ...ROAD, pt: shine(2, 7, z + 8, '#ffe0b8', 60) }); return hud(t, cnt(t));
  },
  e3(t, u) {
    ready(); show('street', 'haru'); sky('night', 2.6); bq.visible = true; const z = -34 - u * 15; h.root.traverse(m => m.receiveShadow = false); put2(h, 0, 0, z, PI); sprint(h, t, { f: 3, x: { aR: -1.15 + .35 * S(t * 19) } }); h.face('harushout'); scatter(t, 0, 4.5, z + 1, 1, 12); view(lerp(-1.7, -.8, u / 1.2), 3.0 + .08 * S(t * 35), z - lerp(10.4, 9.2, u / 1.2), 0, 6.1, z, 47); light({ ...ROAD, dir: [8, 14, -10], pt: shine(-2, 7, z - 8, '#ffe0b8', 55) }); return hud(t, () => gold(1));
  },
  e4(t, u) {
    ready(); show('street', 'mom'); sky('night', 1.2); hide(rowR); const z = -56 + u * 12, tr = S(clamp((u - .3) / .55) * PI); mo.root.traverse(m => m.receiveShadow = false); put2(mo, -1.6, 0, z, 0); sprint(mo, t, { x: { lean: .3 + .5 * tr, hx: -.16 + .1 * tr, ...(tr > .2 ? { aL: -1.5, aR: -1.3 } : {}) } }); mo.face('worryrun'); view(5.2, 2.2 + .06 * S(t * 31), z + 9.4, -1.5, 5.0, z + .9, 50); light({ ...ROAD, pt: shine(3, 6, z + 5) }); return hud(t, cnt(t));
  },
  e5(t, u) {
    ready(); show('street', 'haru'); sky('night', 1.2); hide(rowR); bq.visible = true; const z = -44 - u * 15; h.root.traverse(m => m.receiveShadow = false); put2(h, -1.6, 0, z, PI); sprint(h, t, { f: 3.1, x: { aR: -.42 + .4 * S(t * 19), zR: -.14, lean: .4 } }); h.face('harugrit'); scatter(t, -1.6, 4.4, z + .8, 1, 14); view(5.2, 2.2 + .06 * S(t * 31), z - 9.4, -1.5, 5.6, z - .9, 50); light({ ...ROAD, pt: shine(3, 6, z - 5) }); return hud(t, () => gold(1));
  },
  e6(t, u) {
    ready(); show('street', 'mom'); sky('night', 1.2); fx.dof = 4; const z = -53 + u * 9; mo.root.traverse(m => m.receiveShadow = false); put2(mo, 0, 0, z, 0); const q = io(k(u, .05, .4)); sprint(mo, t, { x: { aL: lerp(-.6, -1.75, q), aR: lerp(.4, -.3, q), hx: -.12 } }); mo.face('worrysmile'); view(-.9, 5.0 + .05 * S(t * 34), z + lerp(8.4, 7.6, u / .8), 0, 5.75, z, 43); light({ ...ROAD, pt: shine(-2, 7, z + 8, '#ffe0c0', 40) }); return hud(t, cnt(t));
  },
  e7(t, u) {
    ready(); show('street', 'haru'); sky('night', 2.6); fx.dof = 4; const z = -47 - u * 9; h.root.traverse(m => m.receiveShadow = false); put2(h, 0, 0, z, PI); const q = io(k(u, .02, .35)); sprint(h, t, { f: 3, x: { aL: lerp(-.6, -1.75, q), aR: -.5 } }); h.face('harushout'); bq.visible = true; view(.9, 5.0 + .05 * S(t * 35), z - lerp(8.6, 7.8, u / .7), 0, 5.95, z, 43); light({ ...ROAD, dir: [8, 14, -10], pt: shine(2, 7, z - 8, '#ffe0c0', 40) }); return hud(t, () => gold(1));
  },
  // 6. 손끝: 느려지다가 멈춤
  e8(t, u) { return meet(t, lerp(12.6, 8.6, 1 - (1 - u / 1.9) ** 1.7), 34.1 * 2.7 + (1 - (1 - u / 1.9) ** 1.7) * 1.1, u); },
  f1(t, u) { // 서로의 눈으로: 엄마가 본 하루치, 하루치가 본 엄마
    ready(); show('street', 'haru', 'mom'); sky('night', t < T.turn ? 1.2 : 2.6); const e = 1 - (1 - u / 2.5) ** 1.5, d = lerp(9.4, 7.7, e), c = -52, ph = 93.17 + .3 * e, a = t < T.turn, v = a ? u : t - T.turn; [h, mo].forEach(p => p.root.traverse(m => m.receiveShadow = false)); put2(h, 0, 0, c + d / 2, PI); put2(mo, 0, 0, c - d / 2, 0); [[h, ph, -.45, !a], [mo, ph + .13, .4, a]].forEach(([p, q, r, own]) => run(p, q, { f: 1, x: { aL: own ? lerp(-1.62, -1.8, e) : lerp(-1.5, -1.72, e), aR: r, zL: own ? -.42 : -.1, lean: .32, hx: -.2 } })); h.face('harushout'); mo.face('worrysmile'); bq.visible = true;
    petals.forEach((m, i) => { m.visible = true; const w = (i / 18 + t * .08) % 1; m.position.set((i % 2 ? 1 : -1) * (1.7 + (i * 7 % 9) * .24), 8 - w * 7, c + (i * 5 % 9) * .5 - 2); m.scale.setScalar(.7); m.rotation.set(t * 1.2 + i, t + i * 2, i); });
    (a ? mo : h).head.visible = false; { const s = a ? 1 : -1, b = lerp(-.7, -.1, v / 1.25); view(.25 * s, 5.5 + .03 * S(t * 5), c - s * (d / 2 - b), 0, 5.7, c + s * d / 2, 62); } fx.bloom = .46; light({ ...ROAD, hemi: 1.25, sun: 1.1, dir: [6, 14, a ? -12 : 12], pt: [['#ffe2b0', 44, [a ? 3 : -3, 7.5, c]], ['#8fa8ff', 30, [0, 8, c + (a ? -9 : 9)]]] }); return hud(t, cnt(t));
  },
  f2(t, u) {
    ready(); show('street', 'hands'); sky('night', 1.2); hide(rowR); const q = 1 - (1 - k(t, C.f2[0], T.freeze)) ** 2, gap = lerp(1.15, .13, q), z0 = t > T.zero, dn = io(k(t, T.zero + .06, T.zero + .5)), br = t < T.freeze ? .02 * S(t * 9) : 0; hd.position.set(0, 5, -52); hd.rotation.z = .34; hH.position.set(-gap / 2 - 2.9, br, 0); hH.rotation.z = .02; hM.position.set(gap / 2 + 2.9 - .5 * dn * dn, .02 - br - 2.0 * dn * dn, 0); hM.rotation.z = -.02 - .3 * dn; hH0.set('116년', '#ffd84a'); hM.set(z0 ? '00:00:00' : '00:00:01', z0 ? '#7a2a26' : '#ff6a4a'); fx.dof = 9; fx.bloom = .5; view(0, 5.4, -52 + lerp(15.6, 14.2, io(k(t, 38.5, 41))), 0, 5.35, -52, 50); light({ ...ROAD, pt: [['#ffe6c0', 70 * (1 - .5 * dn), [0, 7.5, -46]], ['#8fa8ff', 50, [-5, 8, -48]]] }, 1 - .35 * dn); return hud(t, () => { if (!z0) red('00:00:01', 1, { s: 1.2 }); else red('00:00:00', 1, { s: 1.2 }); flash(k(t, 40.8, 41) * .85, '0,0,0'); });
  },
  // 7. 검은 화면, 꽃 한 송이
  g(t, u) {
    ready(); show('dark'); st.U.far.forEach(m => m.visible = false); const a = k(t, 41.2, T.land), f = a ** 1.2, y = lerp(10.6, .42, f), b = t - T.land, r = b > 0 ? Math.exp(-b * 5) * S(b * 16) * .16 : 0; fd.scale.setScalar(1.25); fd.visible = t > 41.2; fd.position.set(S(a * 7) * .9 * (1 - a) + .5, y, 0); fd.rotation.set(lerp(.5, .25, a) + (1 - a) * S(t * 2.1) * .5, a * 5, lerp(-.6, -1.42, a) + (1 - a) * S(t * 1.7) * .45 + r); dp.forEach((m, i) => { const q = clamp((t - 41.9 - i * .45) / 3.2), w = q < 1 ? 1 : 0; m.visible = q > 0; m.position.set([-1.3, 1.9, -.5, 1.1][i] + S(t * 2 + i * 2) * .6 * (1 - q), lerp(11, .08, q), [.6, .2, 1.3, 1.6][i]); m.rotation.set(t * 2 * w + (1 - w) * 6 * 0, t * 1.6 * w + i, .3 * S(t * 3 + i) * w); }); pool.position.set(.5, 0, 0); pool.material.opacity = .34 * k(t, 42.6, T.land); fx.bloom = 0; view(0, lerp(4.6, 5.0, io(k(t, 41.4, T.land))), 13.5, 0, lerp(4.4, 1.3, io(k(t, 41.4, T.land))), 0, 44); light({ bg: '#000000', hemi: .9, hc: '#fff2d8', gc: '#1a1a24', sun: 2.4, sc: '#ffe6b8', dir: [5, 12, 8] }); return () => { cap(t); flash(1 - k(u, .0, .5), '0,0,0'); };
  },
  // 8. 다음 날 저녁 식탁
  h1(t, u) {
    ready(); show('kitchen', 'haru'); eve(t); sit(t, { hy: lerp(-.1, -.5, io(k(u, 1.2, 2))), hx: .16, aL: -1.0, aR: -1.0 }); h.face(blink(t, 2.3) ? 'harublink' : 'harudown'); view(lerp(1.3, .2, io(u / 3.4)), lerp(8.0, 7.4, u / 3.4), lerp(22.4, 20.2, io(u / 3.4)), 0, 5.6, 0, 42); return hud(t, () => flash(1 - k(u, 0, .45), '0,0,0'));
  },
  h2(t, u) {
    ready(); show('kitchen', 'haru'); eve(t); const c = L.h2.caps[1][1] + .55; sit(t, { hy: t < c ? -.75 : lerp(-.75, -.1, io(k(t, c, c + .7))), hx: t < c ? .06 : .3 * io(k(t, c, c + .7)), aL: -1.0, aR: -1.0 }); h.face(blink(t, 2.3) ? 'harublink' : 'harudown'); if (t < c) { fx.dof = 0; view(lerp(4.6, 2.6, io(k(u, 0, 2.6))), lerp(6.6, 6.2, u / 2.6), lerp(9.8, 7.6, io(k(u, 0, 2.6))), -2.9, 4.4, -1.6, 44); } else { fx.dof = 7; const q = k(t, c, C.h2[1]); view(lerp(1.6, 2.1, q), 5.3, lerp(8.8, 8.1, q), 2.85, 4.75, -1, 40); } return hud(t);
  },
  // 9. 일어나 빛나는 도시로
  i1(t, u) {
    ready(); show('kitchen', 'haru'); eve(t); vase.f.visible = false; const q = io(k(t, T.rise, T.rise + .5)); put2(h, 3, lerp(-.1, 0, q), lerp(-1.2, -.4, q), -.18); h.blob.visible = false; fl1.visible = true; h.pose({ lL: lerp(-1.5, 0, q), lR: lerp(-1.5, 0, q), aR: -1.2, zR: .1, aL: lerp(-1.0, -.1, q), hx: lerp(.38, -.02, q), hy: -.06 }); h.face(q > .75 ? 'harugrit' : 'harudown'); fx.dof = 6; view(lerp(1.2, 1.9, u / 1.9), lerp(4.6, 5.0, q), lerp(11.2, 10.4, u / 1.9), 2.8, lerp(4.4, 5.6, q), -1, 42); return hud(t);
  },
  i2(t, u) {
    ready(); show('haru', 'city'); sky('night', 1.2); fl1.visible = true; const z = 4 - u * 2.6; put2(h, -.9, 0, z, PI); walk(h, t, 1.0, { aR: -1.0 }); view(lerp(1.0, .3, u / 2.3), lerp(3.4, 5.4, io(u / 2.3)), lerp(16.4, 21, io(u / 2.3)), 0, lerp(11, 13, io(u / 2.3)), -40, 48); cityLight(z); return hud(t, () => gold(k(u, .15, .32)));
  },
  i3(t, u) {
    ready(); if (t > T.black) { show('dark'); fd.visible = false; dp.forEach(m => m.visible = false); pool.material.opacity = 0; fx.bloom = 0; view(0, 0, 10, 0, 0, 0); light({ ...LIGHT.NIGHT, bg: '#000', fog: null }); return () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H); }; }
    show('haru', 'street'); sky('night', 2.6); fl1.visible = true; const z = -40 - u * 2.8; put2(h, 0, 0, z, PI); walk(h, t, 1.15, { aR: -1.25, zR: .1, hx: -.02 }); h.face('harugrit'); fx.dof = 7; view(lerp(-.9, -.4, u / 1.3), 4.9, z - lerp(9.6, 8.0, u / 1.35), 0, 5.25, z, 42); light({ ...ROAD, dir: [6, 10, -12], sc: '#ffdca0', sun: 1.7, pt: [['#ffcf80', 34, [-2, 6, z - 7]], ['#8fa8ff', 40, [3, 8, z + 6]]] }); return hud(t, () => gold(1));
  },
};
function env2(u, a, b) { return S(clamp((u - a) / (b - a)) * PI); }
function stopSet() { sky('night', 2.0); sp.position.set(-11.6, .32, -14); sp.rotation.y = PI / 2; hide(near(-1, -3)); }
function meet(t, d, ph, u) { // 옆에서 본 두 사람. d: 사이 거리, ph: 달리기 위상
  ready(); show('street', 'haru', 'mom'); sky('night', 1.2); hide(rowR); const c = -52, q = io(k(u, .2, 1.4)); [h, mo].forEach(p => p.root.traverse(m => m.receiveShadow = false)); put2(h, -5, 0, c + d / 2, PI - .3); put2(mo, -5, 0, c - d / 2, .3); run(h, ph, { f: 1, x: { aL: lerp(-.7, -1.68, q), aR: -.5, zL: .02, lean: lerp(.3, .36, q), hx: -.18 } }); run(mo, ph + .13, { f: 1, x: { aL: lerp(-.7, -1.68, q), aR: .5, zL: .02, lean: lerp(.3, .36, q), hx: -.18 } }); h.face('harushout'); mo.face('worrysmile'); bq.visible = true;
  petals.forEach((m, i) => { m.visible = true; const a = (i / 18 + t * .1) % 1; m.position.set(-5 + S(i * 2.4) * 1.6, 7.4 - a * 6.4, c + d / 2 + 2.6 - (i * 5 % 9) * .62 + S(t + i) * .2); m.rotation.set(t * 1.2 + i, t + i * 2, i); });
  view(lerp(12.4, 10.6, io(u / 1.9)), lerp(2.4, 3.6, io(u / 1.9)), c, -5, lerp(8.6, 6.6, io(u / 1.9)), c, 70); fx.bloom = .48; light({ ...ROAD, hemi: 1.15, sun: 1.0, dir: [12, 14, 4], pt: [['#ffe2b0', 60, [1, 6, c]], ['#8fa8ff', 30, [-9, 8, c]]] }); return hud(t, cnt(t));
}
function eve(t) { kt.U.tick(t * .6); kt.U.steam.forEach(m => m.visible = m.userData.x > 0); dust.tick(t, .16); clk.userData.set(68400 + 1500 + t); vase.f.visible = true; const a = clamp((t - 50.4) / 2.0); fallP.visible = a > 0; fallP.position.set(.35 + .3 * S(a * 9) * (1 - a), lerp(4.8, 2.9, a), lerp(1.7, 2.3, a)); fallP.rotation.set(a < 1 ? t * 2 : .05, a * 4, 0); light({ bg: '#2c2430', hemi: 1.05, hc: '#dcd0e8', gc: '#5a4238', sun: .7, sc: '#a9b8ff', dir: [-4, 14, 12], pt: [['#ffc890', 95, [0, 9.4, 3.2]], ['#8fa8ff', 30, [-3, 8, -4]]] }); fx.bloom = .34; }
function sit(t, q) { put2(h, 3, -.1, -1.2, -.18); h.blob.visible = false; h.pose({ lL: -1.5, lR: -1.5, zL: -.2, zR: .2, bob: .025 * S(t * 2), ...q }); }
function cityLight(z) { light({ bg: '#1c2a5a', hemi: 1.2, hc: '#b8c0ff', gc: '#4a4460', sun: 1.8, sc: '#ffd890', dir: [2, 14, -16], fog: ['#3a3a62', 60, 420], pt: [['#ffcf8a', 60, [3, 8, z + 8]], ['#ffd890', 40, [0, 6, z - 6]]] }); fx.bloom = .3; }
start(TL, SC, () => { SC.a1(0, 0); view(-1.9, 2.0, mo.root.position.z + 12.6, 0, 4.7, mo.root.position.z - 2, 50); return () => { vignette(.35); outlined('엄마가', 1370, 150); outlined('*뛰기 시작함*', 1550, 170); red('00:42:10'); }; }, compose);
