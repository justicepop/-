import * as THREE from 'three';
import { person, box } from '/reel/src/people.js';
import { W, H, PI, S, g2, scene, cam, pt, clamp, k, io, lerp, outBack, view, light, YEL, hms, forearm, wristLED, proj, outlined, badge, tag, fitW, receipt, vignette, flash, start } from '/intime/src/lib.js';
import { haruchi, will, mother, centuryMan, PEOPLE, SKIN, WORK, STRIPE } from '/intime/src/cast.js';
import { room, party, cafe, hall, alley, bar } from '/intime/src/sets.js';
const TL = await (await fetch('/intime/ep1/timeline.json')).json(), C = TL.scenes, L = Object.fromEntries(TL.lines.map(l => [l.id, l]));
const world = {}, grp = (n, set) => { const g = new THREE.Group(); if (set) { g.add(set); g.set = set; } g.visible = false; scene.add(g); return world[n] = g; }, show = n => { for (const q in world) world[q].visible = q === n; };
const cast = (g, p) => { g.add(p.root); return p; };
const flap = (t, id) => { const l = L[id]; return t >= l.at && t < l.at + l.dur - .08 && Math.floor((t - l.at) * 9) % 2 === 0; };
const cap = (t, id, fs = 88, hold = .3, y) => { const l = L[id]; if (t >= l.at - .05 && t < l.at + l.dur + hold) outlined(l.text, y || ((fs = fitW(l.text, fs)), l.text.includes('\n') ? 1576 - 1.2 * fs : 1490), fs, k(t, l.at - .05, l.at + .1)); };
const env = (t, a, b, up = .18, dn = .22) => io(k(t, a, a + up)) * (1 - io(k(t, b, b + dn))); // 부드럽게 올렸다 내리기

const gR = grp('room', room()), h = cast(gR, haruchi()), hA = forearm(SKIN.haru, '#8d9391'), hL = wristLED(h, 'armL', 1.5); gR.add(hA);
const corn = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff0b8', roughness: .8 })); corn.position.set(0, -2.08, .1); h.armR.add(corn);
const gP = grp('party', party()), w = cast(gP, will()), wA = forearm(SKIN.will, WORK, { stripe: STRIPE }); gP.add(wA); const mo = cast(gP, mother()), fr = [0, 3, 7].map(i => cast(gP, person(PEOPLE[i])));
const hats = [w, mo, ...fr].map((p, i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.3, 24), new THREE.MeshStandardMaterial({ color: ['#e8c04a', '#d9785a', '#7fa3a8', '#e58a8f', '#8a6bb5'][i], roughness: .7 })); c.position.set(.15, i === 3 ? 2.9 : 2.4, 0); c.rotation.z = -.12; if (i !== 2) p.head.add(c); return c; });
const gC = grp('cafe', cafe()), clerk = cast(gC, person({ skin: '#c98d62', hair: '#2b1d18', shirt: '#f1eadc', pants: '#333', style: 'bun', fore: .8 })), cA = forearm(SKIN.will, WORK, { upper: false, stripe: STRIPE }), clL = wristLED(clerk, 'armR', 1.15); gC.add(cA); { const ap = box(1.7, 1.5, .1, '#2f5d50', .05); ap.position.set(0, 2.75, .56); clerk.body.add(ap); }
const gH = grp('hall', hall()), FACE = { skin: '#f3cfae', hair: '#5a3222', style: 'long', fore: .9 }, W3 = [['#7d5a9e', '#5f4180'], ['#2f7d6c', '#235d51'], ['#e58aa5', '#c65f80']].map(([a, b]) => cast(gH, person({ ...FACE, shirt: a, pants: FACE.skin, skirt: b })));
W3.forEach(p => { const n = box(1.3, .16, .1, '#f0cd6a', .05); n.position.set(0, 3.86, .56); p.body.add(n); });
const wL = W3.map((p, i) => wristLED(p, i === 2 ? 'armL' : 'armR', 1.6)), pL = [mo, ...fr].map((p, i) => wristLED(p, i % 2 ? 'armL' : 'armR', 1.0));
const gA = grp('alley', alley()), wR = cast(gA, will()), run = PEOPLE.map(o => cast(gA, person(o))), aL = [wR, ...run].map((p, i) => wristLED(p, i === 1 ? 'armR' : 'armL', i ? 1.3 : 1.7));
const gB = grp('bar', bar()), cm = cast(gB, centuryMan()), mA = forearm('#ecc6a4', '#6d5a48', { upper: false }), pat = [0, 1, 2, 3, 4, 5, 6].map(i => cast(gB, person(PEOPLE[i]))), wB = cast(gB, will()), bL = [...pat, wB].map(p => wristLED(p, 'armR', 1.2)), bL2 = [...pat, wB].map(p => wristLED(p, 'armL', 1.2)); gB.add(mA);

const NIGHT = { bg: '#141a3a', hemi: 2.0, hc: '#dedcff', gc: '#7a6068', sun: 1.9, sc: '#eeeeff', dir: [3, 9, 18], pt: [['#ffb469', 30, [6, 9, 1]], ['#a9ccff', 22, [0, 4.6, 6.5]]] };
const TVCUT = { bg: '#141a3a', hemi: 1.6, hc: '#c4caff', gc: '#4a3a5a', sun: 1.3, sc: '#9fc0ff', dir: [3, 10, -9], pt: [['#ffb890', 60, [0, 5, 7.6]]] };
const PARTY = { bg: '#22313c', hemi: 1.9, hc: '#fff2e4', gc: '#6a5a58', sun: 1.35, sc: '#ffe8cc', dir: [5, 16, 14], pt: [['#ffb266', 12, [0, 4.8, 5.0]], ['#ffd84a', 0, [0, 3.6, 4.2]]] };
const CAFE = { bg: '#3f6a63', hemi: 2.1, hc: '#fff4e2', sun: 1.7, sc: '#fff0d8', dir: [7, 20, 16] };
const HALL = { bg: '#e9dcc4', hemi: 2.3, hc: '#fffaf0', sun: 1.9, sc: '#fff0d0', dir: [8, 24, 18] };
const DAWN = { bg: '#dc9474', hemi: 2.0, hc: '#ffe4d2', gc: '#7a6470', sun: 2.2, sc: '#ffc49a', dir: [-6, 13, 20], fog: ['#dc9474', 26, 84] };
const BAR = { bg: '#20120f', hemi: 1.5, hc: '#ffe4cc', gc: '#5a382c', sun: 1.1, sc: '#ffd2a0', dir: [4, 18, 14], pt: [['#ffbb66', 46, [-3, 10, 4]], ['#ffd48a', 30, [0, 8.6, -3.6]]] };
const BAR2 = { ...BAR, hemi: 2.4, sun: 1.7, sc: '#fff0dc', dir: [-3, 5, -18], pt: [['#ffd070', 34, [0, 3.6, -2.4]]] };
const tv = t => 1 + .07 * S(t * 7.3) + .05 * S(t * 13.1 + 1) + .03 * S(t * 23);
const day = 86400, clockH = t => hms(day - 1 - Math.floor(t));
const sit = p => { p.at(0, .05, -.55, 0); }, SITQ = { lL: -1.5, lR: -1.5, aL: -.2, aR: -.2 };
const blink = (t, p = 2.3) => t % p > p - .13;

const wallBits = gR.set.children.filter(m => m.position.z < -4.6), wallClock = wallBits.find(m => Math.abs(m.position.x - 2.3) < .01 && Math.abs(m.position.y - 9.3) < .01), walls = (on, clk = true) => { wallBits.forEach(m => m.visible = on); wallClock.visible = on && clk; };
const SC = {
  // 1. 손목 클로즈업
  s1(t) {
    show('room'); walls(true, false); sit(h); gR.set.userData.tvg.visible = gR.set.userData.back.visible = false; gR.set.userData.hands(0); corn.visible = false; h.armL.visible = false; const zero = t > 2.86 && t < 3.46, wide = t > .75;
    h.pose({ ...SITQ, hx: .14 * io(k(t, .55, .8)) - .04 + .17 * env(t, 1.95, 2.9, .25, .08) + (zero ? .5 * io(k(t, 2.86, 3.08)) : 0), hy: .14 * S(t * 2.6) * (1 - k(t, 1.9, 2.1)) * k(t, 1.1, 1.4), hz: zero ? .2 * io(k(t, 2.86, 3.08)) : .05 * S(t * 3.1), bob: (zero ? .12 : 0) + wide ? Math.exp(-(t - .75) * 5) * Math.abs(S((t - .75) * 14)) * .16 : 0 }); h.face(zero ? 'harublink' : wide && !(t > 2.3 && t < 2.42) ? 'haruwide' : t > 2 ? 'harublink' : 'haru');
    hA.visible = true; hA.position.set(-.02, 3.4 + S(t * 2.2) * .03 + .06 * io(k(t, .55, .8)) + .13 * env(t, 1.95, 2.9, .25, .1) - (zero ? .3 * io(k(t, 2.86, 3.1)) : 0), 1.75); hA.rotation.set(-.08, 0, S(t * 1.6) * .015); hA.set(zero ? '00:00:00' : clockH(t), zero ? '#ff4a3d' : YEL);
    const z = lerp(12.6, 13.2, io(k(t, 1.2, 2.6))) - .95 * env(t, .72, 1.3, .12, .9) - (zero ? 1.1 * io(k(t, 2.86, 3.03)) : 0), sh = zero ? .05 : 0; view(-.3 + S(t * 70) * sh, 3.95, z, -.3 + S(t * 63) * sh * .6, 3.86, 0, 35); light(NIGHT, zero ? .3 : tv(t));
    return () => { vignette(.45); badge(1); cap(t, 'a1', 112, .15); cap(t, 'a2', 130, .4); if (zero) flash(.1, '255,40,30'); };
  },
  // 2. 오늘 뭐 했지
  s2(t, u) {
    show('room'); sit(h); hA.visible = false; h.armL.visible = true; const TVC = t < 5.44, off = 5.2, ud = gR.set.userData; ud.tvg.visible = ud.back.visible = TVC; walls(!TVC); corn.visible = t > 8.08 && t < 8.5; corn.scale.setScalar(1 - io(k(t, 8.38, 8.5))); h.note.rotation.x = -.1;
    if (TVC) { // 소파 뒤에서 본 TV
      h.at(-1.0, -1.05, 4, 0); h.pose({ ...SITQ, hz: .09 * S(u * 2.6), hx: t > off ? -.05 * io(k(t, off, off + .1)) : 0 }); ud.tv(t, k(t, off, off + .2)); const zz = io(k(u, 0, 1.6)); view(lerp(1.5, 1.3, zz), 8.9, lerp(-11, -10.2, zz), .1, 4.2, 8, 36); light(TVCUT, t > off ? .55 : tv(t * 2)); if (t > off) pt[0].intensity = 0; return () => { vignette(.55); badge(1); cap(t, 'b1', 108, .35); };
    }
    const a = 5.44, d = t - a, hop = Math.max(0, S(clamp(d / .4) * PI)) * .9, st = io(k(t, a, a + .2)) * (1 - io(k(t, 6.35, 6.65))), up = io(k(t, a, a + .16)), armD = 1 - io(k(t, 6.95, 7.25)), pnt = io(k(t, 5.95, 6.2)), jab = pnt * .22 * Math.max(0, S((t - 6.2) * 9.5)), eat = env(t, 8.02, 8.52, .3, .25), nod = t > 7.75 && t < 8.1 ? S((t - 7.75) / .35 * PI) * .22 : 0;
    h.at(0, .05, lerp(-.55, 1.25, st), 0); h.pose({ lL: -1.5 * (1 - st), lR: -1.5 * (1 - st), aL: lerp(-.35, -1.3 - hop * 1.3, up), aR: lerp(-.35, lerp(-.35, lerp(-2.6, -1.32 - jab, pnt), armD), up) - 1.55 * eat, zR: lerp(-.06, lerp(-.2, .12, pnt) * armD - .06, up) + .8 * eat, zL: .08 + .4 * io(k(t, 7.4, 7.75)), bob: hop, hz: .2 * (1 - up) + .07 * S(t * 3.4) * up * (1 - eat), hy: .12 * S(u * 1.4) * (1 - up) + .2 * S(t * 2.3) * up * (1 - eat), hx: lerp(.06, -.08, up) + nod + (t > 8.62 ? .05 * S(t * 16) : 0) + .06 * eat });
    h.face(flap(t, 'b1') ? 'harutalk' : flap(t, 'b2') || flap(t, 'b3') || (t > 8.2 && t < 8.48) ? 'haruaha' : t > 8.62 && Math.floor(t * 8) % 2 ? 'harutalk' : blink(t) ? 'harublink' : 'haru');
    const z = lerp(17.0, 16.4, io(k(t, a, C.s2[1]))); view(lerp(.7, -.7, k(t, a, C.s2[1])), 6.0, z, 0, 4.95, -1.5, 40); const dim = t < 5.7 ? lerp(.6, .92, k(t, 5.44, 5.7)) : t > L.b3.at ? lerp(1, .5, k(t, L.b3.at, L.b3.at + .12)) : .92; light(NIGHT, dim); if (t > off) pt[1].intensity = 0; hL.show(clockH(t));
    return () => { vignette(.45); badge(1); cap(t, 'b1', 108, .35); cap(t, 'b2', 96, .12);
      const q = k(t, L.b3.at - .03, L.b3.at + .15); if (q > 0) { g2.save(); g2.globalAlpha = q; g2.font = '700 52px P'; g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.shadowColor = '#000'; g2.shadowBlur = 20; g2.fillText('주인장 인생 영화', W / 2, 1265); g2.shadowColor = YEL; g2.shadowBlur = 46; g2.fillStyle = YEL; g2.font = '900 270px P'; g2.textBaseline = 'middle'; const s = lerp(1.25, 1, outBack(q)); g2.translate(W / 2, 1430); g2.scale(s, s); g2.fillText('인타임', 0, 0); g2.restore(); } };
  },
  // 3. 스물다섯 생일
  s3(t, u) {
    show('party'); const bl = 11.2, off = t > bl, on = L.c2.at - .1, cut = 11.8, U = gP.set.userData; U.table.position.y = t < cut ? 0 : -.12; U.cake.scale.setScalar(t < cut ? .92 : .68); hats[0].visible = true; U.flames.forEach((f, i) => { f.visible = !off; f.scale.set(1 + S(t * 21 + i) * .08, 1 + S(t * 17 + i * 2) * .14, 1); f.rotation.z = t > bl - .35 ? S(t * 40) * .25 : 0; });
    U.smoke.forEach((m, i) => { const a = t - bl - i * .05; m.visible = a > 0 && a < 1.2; m.visible = a > 0 && a < .75 && t < cut; m.position.set((i % 2 ? .42 : -.42) + S(a * 6 + i) * .1, 1.86 + a * 1.1, .5); m.scale.setScalar(.3 + a * .8); m.material.opacity = .42 * (1 - a / .75); });
    const cl = Math.abs(S(t * 13)) * .22, near = t < cut; [mo, ...fr].forEach((p, i) => { p.root.visible = near || i < 2; p.at([-2.55, 2.6, -5.0, 5.1][i] * (near ? 1 : .85), 0, [-2.7, -2.6, -4.6, -4.7][i] - (near ? 0 : 2.2), [.22, -.22, .3, -.3][i]); const jq = io(k(t, bl, bl + .24)), joy = jq * Math.abs(S((t - bl) * 9 + i)) * .2; p.pose({ aL: -1.45, aR: -1.45, zL: -.62 + cl, zR: .62 - cl, bob: cl * .5 + joy * 1.6, hz: S(t * 3 + i) * .05 }); p.face(t > bl + .1 || i % 2 ? 'happy' : 'smile'); });
    w.armL.visible = near;
    if (near) {
      wA.visible = false; const b = env(t, 10.65, 11.35, .4, .25); w.at(0, 0, -.7); w.pose({ lean: .2 * b, hx: .16 * b, aL: -.2 - .1 * b, aR: -.2 - .1 * b, hz: .05 * S(t * 4) * (1 - b), bob: .05 * Math.abs(S(t * 5)) * (1 - b) }); w.face(t > 10.95 && t < 11.45 ? 'blow' : off ? 'happy' : 'smile');
      view(lerp(-1.2, .4, k(u, 0, 2.7)), 6.6, lerp(18.4, 17.2, k(u, 0, 2.7)), 0, 3.75, 0, 40); light(PARTY, off ? .78 : 1);
    } else {
      const q = t - on, hit = q > 0 ? Math.exp(-q * 5) : 0; w.at(0, 0, -.7); w.pose({ hx: q > 0 ? .1 - .1 * io(k(q, .5, .8)) : .2, aL: -.2, aR: -.2, bob: hit * Math.abs(S(q * 14)) * .2, hz: q > .7 ? S(q * 5) * .06 : 0 }); w.face(q <= 0 ? 'happy' : q > .75 ? 'happy' : 'shock');
      wA.visible = true; wA.position.set(-.02, 3.4 + hit * Math.abs(S(q * 14)) * .1, 1.6); wA.rotation.set(-.08, 0, S(t * 2) * .012); wA.digits.visible = q > 0 && !(q > .08 && q < .16); wA.set('1년');
      view(-.2, 3.95, lerp(13.0, 12.2, k(t, cut, C.s3[1])), -.2, 3.8, 0, 35); light(PARTY, .95); pt[0].intensity = 0; pt[1].intensity = q > 0 ? 7 + 20 * hit : 0;
    }
    pL.forEach((m, i) => { if (near) m.show(hms([11565, 66041, 22329, 40000][i] - Math.floor(t - 9)), i < 2 ? 1.5 : .01); });
    return () => { vignette(.4); badge(1); if (t > 9.35 && t < cut) { tag('윌 · 25살', 812, 520, k(t, 9.35, 9.55), { fs: 64, bg: YEL, down: false }); } cap(t, 'c1', 88, 0); cap(t, 'c2', 118, .3); const q = t - on; if (q > 0) flash(.4 * Math.exp(-q * 10), '255,216,74'); };
  },
  // 4. 시간이 돈
  s4(t, u) {
    show('cafe'); const pay = t > 15.62, give = io(k(t, 16.12, 16.5)), hi = io(k(t, 16.55, 16.85)), U = gC.set.userData; clerk.at(-.3, 1.3, -1.7, 0); clerk.pose({ aL: -.4 + .25 * S(t * 4), bob: .07 * Math.abs(S(t * 4.5)) + .3 * Math.max(0, S(k(t, 15.72, 16.05) * PI)), hy: .16 * S(t * 1.9), aR: -1.0 - .4 * give - .75 * hi, zR: -.34 - .12 * give - .3 * hi + .12 * hi * S(t * 9), hx: .1 + .09 * S(t * 5), hz: S(t * 3) * .08 });
    U.steam.forEach((m, i) => { const a = (t * .8 + i / 5) % 1; m.position.set(S(a * 6 + i) * .16, 1.4 + a * 1.3, 0); m.scale.setScalar(.5 + a * .9); m.material.opacity = .34 * io(k(t, 16.7, 17.0)) * (1 - a) * Math.min(1, a * 6); }); clerk.face(pay ? 'happy' : blink(t, 1.9) ? 'smileblink' : 'smile');
    const sl = outBack(k(u, .12, .6)), tap = Math.max(0, S(k(t, 15.45, 15.7) * PI)) * .22; cA.position.set(lerp(7, 1.1, sl), 4.72 - tap + .02 * S(t * 3), 2.6); cA.rotation.set(-.38, 0, .015 * S(t * 2.3)); const dec = io(k(t, 15.7, 16.9)); cA.set(hms(23 * 3600 + 14 * 60 + Math.max(0, Math.ceil(15.7 - t)) - Math.round(dec * 240)), dec > 0 && dec < 1 ? '#ff7a5a' : YEL); U.led.material.color.set(pay ? '#ff5b4d' : '#5fe08a');
    U.cup.visible = t > 16.02; U.cup.position.set(lerp(-6.4, -2.15, io(k(t, 16.02, 16.42))), 3.95, 1.6);
    view(lerp(-1.1, -.3, k(u, 0, 4)), 7.4, lerp(18.0, 17.1, k(u, 0, 4)), -.42, 4.25, 0, 36.5); light(CAFE); const lw = 1.15 * (t < 16.6 ? 1 - io(k(t, 16.3, 16.36)) : io(k(t, 16.62, 16.8))); if (lw > .02) clL.show(hms(66727 - Math.floor(u)), lw);
    return () => { vignette(.35); badge(1); const [rx, ry] = proj(new THREE.Vector3(.6, 3.56, 3.45)); if (t > 16.1) receipt(rx, ry, 460, [['커피', '-4분', 1]], Math.floor(k(t, 16.1, 16.6) * 6) / 6, '영수증', .72);
      if (t > 16.05) { const a = t - 16.05, [x, y] = proj(new THREE.Vector3(1.6, 5.9, 2.6)); outlined('-4분', y - 30 - 70 * io(k(a, 0, .5)), 120, k(a, 0, .15), '#ff5b4d', Math.min(x + 75, 890)); } if (u < 1.55) tag('몇 년 뒤', 800, 440, Math.min(k(u, .1, .28), 1 - k(u, 1.4, 1.55)), { fs: 74, bg: '#17181e', fg: '#fff', down: false }); cap(t, 'd1', 104, .15); cap(t, 'd2', 100, .3); };
  },
  // 5. 할머니, 엄마, 딸
  s5(t, u) {
    show('hall'); const e2 = L.e2.at, ws = [e2 + .55, e2 + 1.44, e2 + 2.24], e3 = L.e3.at, close = t > e3 - .04;
    W3[1].armL.visible = false; /* 등 뒤로 둔 팔: 옆 사람 옷을 뚫고 보여서 숨김 */ W3.forEach((p, i) => { const d = t - ws[i], hop = d > 0 ? Math.max(0, S(clamp(d / .34) * PI)) * .45 : 0, fwd = env(t, ws[i], ws[i] + .5, .15, .25) * .5; p.root.scale.setScalar(1); p.at((i - 1) * 2.32 - (i === 2 ? .34 * env(t, ws[2], ws[2] + .4, .1, .3) : 0), 0, (i === 1 ? .55 : -.1) + fwd, -(i - 1) * .1); const lift = io(k(u, .15 + i * .12, .4 + i * .12)); p.pose({ aL: (i === 1 ? .3 : -.12) - (i === 2) * 1.05 * lift, aR: -.12 - (i !== 2) * 1.05 * lift, zL: .06 - (i === 2) * .34 * lift, zR: -.06 + (i !== 2) * (i ? .98 : .5) * lift, bob: hop + (close ? Math.abs(S((t - e3) * 7)) * .1 : 0), hy: i === 1 ? -.2 * env(t, 18.35, 18.75) + .2 * env(t, 19.05, 19.45) : (i ? -.3 : .3) * env(t, i ? 19.1 : 18.4, i ? 19.6 : 18.9), hz: lerp(S(t * 2.4 + i) * .07, S((t - e3) * 7) * .07, io(k(t, e3, e3 + .3))), hx: d > 0 && d < .6 ? S(clamp(d / .6) * PI) * -.12 : 0 }); p.face(close || (d > 0 && d < .75) ? 'happy' : blink(t + i * .4, 1.7) ? 'smileblink' : 'smile'); });
    { const c5 = io(k(t, e3 - .3, e3 + .15)); view(lerp(lerp(-.6, .3, k(u, 0, 4.8)), 0, c5), lerp(5.2, 5.0, c5), lerp(lerp(20.6, 19.2, k(u, 0, 4.8)), 20.0 - .5 * k(t, e3, C.s5[1]), c5), 0, lerp(3.75, 4.1, c5), 0, 37); } light(HALL); wL.forEach((m, i) => { if (u > .2 + i * .12) m.show(['9,999년', '8,760년', '7,320년'][i], 1.56); });
    return () => { vignette(.25); badge(1); W3.forEach((p, i) => { const [x, y] = proj(p.headWorld(2.05)); tag(['할머니', '엄마', '딸'][i], clamp(x, 150, W - 130), y - 28, k(t, ws[i], ws[i] + .18), { fs: 66, bg: ['#cdb3ea', '#a9e0d0', '#ffc2d3'][i] }); });
      cap(t, 'e1', 108, .15); cap(t, 'e2', 92, .1); cap(t, 'e3', 124, .3); };
  },
  // 6. 하루치 벌어서 하루
  s6(t, u) {
    show('alley'); const z0 = u * 9, all = [wR, ...run], c2 = t > L.f2.at - .1, q = io(k(t, L.f2.at - .3, L.f2.at + .4)), sp = lerp(1, 1.12, q), pos = [[0, 3.4], [-2.55, .3], [3.0, -.5], [-1.7, -9.6], [1.75, -10.4], [-4.6, -18], [4.6, -19], [.1, -14], [-2.4, -21]];
    all.forEach((p, i) => { const f = 2.35 + (i % 3) * .12, s = S((t + i * .17) * f * 2 * PI), gl = i > 2 ? 0 : [[24.7, 25.3], [27.9, 28.4], [25.7, 26.3]][i].reduce((a, b) => env(t, a, b, .15, .18)), look = i < 3 ? 1 : io(clamp(S(t * 1.6 + i * 1.7) * 2 + .5)); p.at(pos[i][0] * (i && i < 3 ? sp : 1) + S(t * 1.3 + i) * .08, 0, z0 + pos[i][1], 0); p.pose({ lL: s * (i ? .95 : .6), lR: -s * (i ? .95 : .6), aL: i === 1 ? -s : lerp(-s * 1.2, (i ? (i === 2 ? -1.3 : -1.35) : lerp(-1.4, -1.65, q)) + s * .05, look), zL: lerp(.06, i === 1 ? .06 : i === 2 ? -.85 : -.4, look), aR: i === 1 ? -1.5 + s * .05 : s * (i ? 1.2 : .75), zR: i === 1 ? .9 : -.06, lean: .16, bob: Math.abs(s) * .34, hx: (i === 1 ? -.14 : lerp(-.05, .2, look)) + (i === 1 ? .2 : .42) * gl, hy: .16 * look + .1 * gl }); p.face(i === 0 ? 'grit' : ['run', 'grit', 'shockshut'][i % 3]); });
    view(lerp(-.3, 0, q), lerp(6.4, 10.4, q) + S(t * 15) * .04, z0 + lerp(18.6, 21, q), 0, lerp(4.4, 4.3, q), z0 + lerp(0, -1, q), 42); light(DAWN);
    const T0 = [23 * 3600 + 600, 9 * 3600 + 1330, 13 * 3600 + 2411, 5 * 3600 + 912, 7 * 3600 + 3012, 20000, 30500, 41000, 28000]; aL.forEach((m, i) => i < 3 && m.show(hms(T0[i] - Math.floor(u)), undefined, i === 2 ? 4.5 : .78));
    return () => { vignette(.35); badge(1); if (c2) [['커피 4분', 0, 0], ['버스 1시간', 1, 0], ['월세 8시간', 2, 0]].forEach(([s, i, dy], j) => { const a = L.f2.at + .1 + j * .32, [x, y] = proj(all[i].headWorld(2.0)); tag(s, clamp(x, 180, W - 180), y - 8 - dy, k(t, a, a + .16), { fs: 54, bg: i ? '#fff' : YEL }); }); { const [x, y] = proj(wR.headWorld(2.0)), q1 = Math.min(k(t, 24.75, 24.9), 1 - k(t, 26.3, 26.42)); if (q1 > 0) tag('일당 하루치', x, y - 8, q1, { fs: 62, bg: YEL }); } cap(t, 'f1', 96, .15); cap(t, 'f2', 86, .3); };
  },
  // 7. 하루 영수증
  s7(t, u) {
    show('room'); walls(true, false); sit(h); gR.set.userData.tvg.visible = gR.set.userData.back.visible = false; gR.set.userData.hands(.01); corn.visible = false; h.armL.visible = false; const look = io(k(t, 32.2, 32.6)), up = io(k(t, 33.3, 33.6)); h.pose({ ...SITQ, hx: .22 - .2 * up + .2 * env(t, 30.95, 32.0, .25, .25), bob: .07 * env(t, 33.15, 33.55, .14, .25), hz: .12 * look, hy: .12 * S(t * 1.3) * (1 - up) }); h.face(u < 1.5 ? 'haruwide' : flap(t, 'g') && t > 32 ? 'harutalk' : blink(t, 1.5) ? 'harublink' : 'haru');
    hA.visible = true; hA.position.set(-.02, 3.5 + .1 * env(t, 33.15, 33.55, .14, .25) + .03 * S(t * 2.6), 1.75); hA.rotation.set(-.08, 0, S(t * 31) * (u < 1.2 ? .008 : 0) + .01 * S(t * 1.7)); hA.set(clockH(t)); view(-.25, 3.4, lerp(14.9, 13.9, k(u, 0, 4.7)), -.25, lerp(3.2, 3.3, k(u, 0, 4.7)), 0, 35); light(NIGHT, tv(t)); pt[1].intensity = 0;
    return () => { vignette(.45); badge(1); const [x, y] = proj(new THREE.Vector3(.0, hA.position.y - .44, 2.2)); receipt(x, y, 600, [['어제 받은 시간', '24시간'], ['쓴 곳', '?', 1]], Math.floor(k(u, .2, 1.15) * 9) / 9); cap(t, 'g', 88, .3); };
  },
  // 8. 116년 가진 남자
  s8(t, u) {
    show('bar'); const fz = 36.45, stop = t > fz, U = gB.set.userData, all = [...pat, wB], re = t > 38.42 && t < 39.3, show116 = t > 37.25, rise = outBack(k(t, 37.25, 37.47)); U.front.visible = re; U.corner.visible = !re; cm.armL.visible = cm.armR.visible = !show116; cm.root.visible = !re; mA.visible = show116 && !re;
    const lift = io(k(t, 39.55, 39.95)); cm.at(0, 0, -7.6, 0); cm.pose({ aL: -.45, aR: -.45, zR: .3, zL: -.3, hx: lerp(.24, -.04, lift) + .015 * S(t * 2), hy: (.03 + .09 * lift) * S(t * 1.8), hz: .05 * lift * S(t * 2.3), lL: -1.4, lR: -1.4 }); cm.root.position.y = -.2; cm.face(lift < .4 || (t > 40.3 && t < 40.42) ? 'tireddown' : 'tired');
    const P = [[-6.6, 1.6, 1.2], [-3.4, 4.6, -2.6], [-2.6, 1.0, -1.2], [6.9, 2.6, -1.3], [3.2, 4.9, 2.4], [-7.6, -6.2, .2], [-4.2, -6.4, -.3], [3.6, .9, .7]], P2 = [[-2.05, 4.0], [-1.2, 7.4], null, [2.07, 3.9], [1.25, 7.6], null, null, [0, 2.3]];
    all.forEach((p, i) => { const [x0, z, r] = P[i], part = io(k(t, fz - .02, fz + .42)), out = Math.sign(x0) * (i !== 1 && i !== 4 ? 6 * io(k(t, 36.5, 37.0)) : 3.2 * io(k(t, 36.7, 37.15))), x = (i === 1 ? lerp(-2.4, x0, part) : i === 4 ? lerp(3.5, x0, part) : x0) + out, a = Math.atan2(0 - x, -7.6 - z), qq = io(k(t, fz + i * .03, fz + .3 + i * .03)); const d = ((a - r + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, o = 1 - qq;
      if (re) { p.root.visible = !!P2[i]; if (!P2[i]) return; const v = t - 38.42 - i * .02, j = Math.max(0, S(clamp(v / .28) * PI)) * .22; p.at(P2[i][0], 0, P2[i][1], PI - P2[i][0] * .1); p.pose({ aL: -1.3, aR: -1.3, zL: i === 7 ? -.4 : -.3, zR: i === 7 ? .4 : .3, bob: j, hx: -.05, lean: i === 7 ? .08 * io(k(v, .2, .6)) : 0 }); p.face(i === 7 ? 'shock' : i % 2 ? 'shockshut' : 'shock'); return; }
      p.root.visible = t < 37.25; p.at(x, 0, z, r + d * qq * .85); const inR = x < 0, sh = i === 2 || i === 7 ? .3 : .1; p.pose({ aL: lerp(-.3, i === 4 ? -.75 + S(t * 4) * .14 : -1.5 + S(t * 4 + i * 2) * .5, o), aR: lerp(-.3, i === 1 ? -.75 + S(t * 5) * .14 : -.4 + S(t * 5 + i) * .4, o), zL: lerp(i === 4 ? 1.0 : .06, inR ? .1 : sh, qq), zR: lerp(i === 1 ? -1.0 : -.06, inR ? -sh : -.1, qq), hz: S(t * 5 + i) * .1 * o, bob: Math.abs(S(t * 6 + i)) * .14 * o }); p.face(stop ? 'shockshut' : i % 2 ? 'happy' : 'talk'); });
    mA.position.set(lerp(4.2, 0, rise), 3.5 + .035 * S(t * 3.2), -4.95); mA.scale.setScalar(.98); mA.rotation.set(-.12, 0, .01 * S(t * 1.4)); mA.set('116년'); const push = io(k(t, fz + .1, 37.9)), cl = t < 39 ? .35 * k(t, 37.6, 38.42) : k(t, 39.3, C.s8[1]);
    if (re) { view(0, 5.7, -11.4, 0, 4.0, 2.3, 41.5); light(BAR2); } else { view(lerp(lerp(1.4, .8, k(u, 0, 2)), -.15, push), lerp(8.4, 4.9, push), lerp(lerp(21, 19.8, k(u, 0, 2)), 5.6 - cl * .8, push), lerp(0, -.15, push), lerp(4.6, 3.85, push), lerp(-2, -7.6, push), lerp(42, 36, push)); light(BAR, stop ? lerp(1, .88, k(t, fz, fz + .4)) : 1); if (!stop) pt[1].intensity *= .35; }
    U.cone.material.opacity = re ? 0 : (stop ? .15 : .055) * (1 - k(push, .15, .6)); const TS = [11 * 3600 + 122, 3 * 3600 + 622, 9 * 3600 + 77, 14 * 3600 + 1240, 2 * 3600 + 2467, 3 * 3600, 5 * 3600, 22 * 3600 + 2705]; if (re || t < 37.25) all.forEach((p, i) => { if (!p.root.visible || (!re && ![1, 4].includes(i)) || (re && ![0, 3, 7].includes(i))) return; const s = hms(TS[i] - Math.floor(u)); (re ? i !== 3 : P[i][0] > 0) ? bL2[i].show(s, re ? (i < 7 ? 1.05 : 1.1) : 1.5, re ? (i < 7 ? 3.6 : .78) : 4.5, re || t < 36.7) : bL[i].show(s, re ? 1.05 : 1.5, re ? 3.6 : 4.5, re || t < 36.7); });
    const cutb = t > C.s8[1] - .28;
    return () => { vignette(lerp(.42, .55, push)); if (show116) flash(Math.min(.8, 1.2 * Math.exp(-(t - 37.25) * 14)), '255,240,196'); badge(1); cap(t, 'h1', 100, .1); cap(t, 'h2', 92, .27); if (cutb) { g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H); } };
  },
};
start(TL, SC, () => { SC.s1(1.6); view(-.3, 4.0, 13.2, -.3, 3.7, 0, 35); light(NIGHT, 1.05); return () => { vignette(.35); outlined('내 손목에', 1375, 120); outlined('*하루치* 남음', 1530, 175); }; });
