  // 새 시작: 2편 마지막 얼굴 그대로 → 걷는 사이 해가 지고 시계가 42분까지 줄어듦 → 뛰기 시작 (make.py가 3편 main.js에 끼워 넣음)
  xi(t, u) {
    const c = [1.22, 1.82, 2.4], s = c.filter(x => u >= x).length, v = u - (c[s - 1] || 0); ready(); show('street', 'mom'); mo.root.traverse(m => m.receiveShadow = false);
    const D = { ...LIGHT.DUSK, dir: [-11, 8, 5], pt: [['#ffc9a8', 60, [-3, 7, 9]]] };
    if (s === 0) { sky('dusk', 1.2); put2(mo, 0, 0, 0, 0); mo.pose({ hx: .02, bob: .03 * S(u * 3) }); mo.face(u > .62 && u < .74 ? 'worryblink' : 'worry'); fx.dof = 7; view(0, 5.3, lerp(8.1, 6.9, io(u / 1.22)), 0, 5.2, 0, 40); light(D, .95); }
    if (s === 1) { sky('dusk', 1.2); put2(mo, 0, 0, u * 3, 0); walk(mo, t, 1.5, { hx: .1 }); mo.face('worry'); view(-2.6, 3.0, u * 3 + 11.5, 0, 5.2, u * 3, 46); light(D, .85); }
    if (s === 2) { sky('dusk', 3.1); put2(mo, 0, 0, -30 + u * 3.4, PI); mo.root.rotation.y = PI; put2(mo, 0, 0, -20 - u * 3.4, PI); walk(mo, t, 1.7, { hx: .12 }); view(0, 6.6, -20 - u * 3.4 + 15, 0, 5.6, -50, 46); light({ ...LIGHT.DUSK, dir: [-11, 8, -9], pt: [['#ffc98a', 50, [0, 8, 0]]] }, .6); }
    if (s === 3) { sky('night', 1.2); const z = -60 + u * 5; hide(rowR); put2(mo, -2.4, 0, z, 0); walk(mo, t, 2.1, { hx: .02, lean: .12 }); mo.face('worry'); view(5.6, 3.4, z + 9.6, -2.2, 5.6, z + .8, 48); light({ ...ROAD, pt: shine(2, 5, z + 7, '#ffe0b8', 70) }); }
    return () => { vignette(.4); badge(3); const p = io(k(u, 1.2, 2.86)); red(hms(Math.round(lerp(5385, 2531, p))), 1, { s: 1.18 + .14 * Math.exp(-v * 9) * (s > 0) }); if (u < .22) { g2.fillStyle = `rgba(3,3,8,${.5 * (1 - u / .22)})`; g2.fillRect(0, 0, W, H); } if (s) flash(.28 * Math.exp(-v * 20)); X.lead.forEach(([q, a, b]) => { if (u >= a - .03 && u < b) outlined(q, 1440, 92, k(u, a - .03, a + .1), '#fff', W / 2, .2); }); };
  },
  // 새 마무리: 손목 → 얼굴 → 눈앞 → 암전 → 빛나는 동네를 느긋하게 걷는 사람들 앞의 하루치
  xe(t, u) {
    if ((u >= Z.cut && u < Z.dim) || u >= X.end) { ready(); return black(); }
    ready(); const dim = u >= Z.dim, near = u >= Z.near && !dim, face = u >= Z.face && !near && !dim, hit = near ? u - Z.near : face ? u - Z.face : u, seen = io(k(u, X.lines[1][1] - .1, X.lines[1][1] + .5));
    if (dim) {
      show('haru', 'city', 'rich'); sky('night', 1.2); put2(h, 0, 0, 4, 0); h.pose({ aL: -.08, aR: -.08, hx: .02, hy: .22 * S((u - 3) * .9) * seen, bob: .03 * S(u * 3) }); h.face((u - Z.dim) % 1.9 > 1.76 ? 'harublink' : seen > .3 ? 'haruwide' : 'harugrit');
      RP.forEach((p, i) => { const s = i % 2 ? -1 : 1, x = [-4.9, 4.7, -3.4, 3.2][i] + s * (u - 5.4) * .5; put2(p, x, 0, [1.5, -1.5, -7, -11][i], s * PI / 2 * .82); walk(p, t + i * .7, .42, { aR: .2 * S(t * 2.4 + i) }); p.face(['smile', 'smile', 'smileblink', 'flat'][i]); }); fx.dof = 0; const q = (u - Z.dim) / (X.end - Z.dim); const o = io(k(u, X.lines[1][1] - .15, X.lines[1][1] + .9)); view(0, lerp(5.3, 6.2, o), 4 + lerp(9.4, 17.5, o) + q, 0, lerp(5.35, 8.3, o), 4, 42); cityLight(4);
    } else {
      show('haru', 'street'); sky('night', 2.6); st.position.z = 146; st.U.far.forEach(m => m.visible = false); h.root.traverse(m => m.receiveShadow = false); const z = -46; put2(h, 0, 0, z, PI); light({ ...ROAD, dir: [6, 10, -12], sc: '#ffdca0', sun: 1.7, pt: [['#ffcf80', 34, [-2, 6, z - 7]], ['#8fa8ff', 40, [3, 8, z + 6]]] }); fx.dof = 7;
      if (!face && !near) { h.root.visible = false; wU.visible = true; wU.position.set(0, 5, z); wU.rotation.set(.08, PI, -.05 + .012 * S(u * 9)); wU.set('116년', '#ffd84a'); view(-.1, 5.2, z - lerp(8.0, 7.1, u / .85), -.1, 5.0, z, 40); }
      else { h.pose({ hx: 0, bob: .03 * S(u * 3) }); h.face(face && u > Z.face + .36 && u < Z.face + .48 ? 'harublink' : 'harugrit'); near ? view(0, 5.05, z - 4.3 + .25 * (u - Z.near) / .25, 0, 4.85, z, 40) : view(0, 5.4, z - lerp(7.4, 7.1, (u - Z.face) / .85), 0, 5.4, z, 40); }
    }
    return () => {
      if (!dim) { redden(near ? 1 : .35); flash(.6 * Math.exp(-Math.max(0, hit) * 22)); return; }
      const f = io(k(u, Z.dim, Z.dim + .3)); g2.fillStyle = `rgba(3,3,8,${lerp(1, lerp(.8, lerp(.34, .66, io(k(u, X.next - .1, X.next + .2))), seen), f)})`; g2.fillRect(0, 0, W, H); g2.save(); g2.globalAlpha = .6 * f; gold(1); g2.restore();
      const up = 20 * io(k(u, X.next - .05, X.next + .18)); X.lines.forEach(([s, a], i) => { if (u >= a - .03) outlined(s, 818 + i * 142 - up, 104, k(u, a - .03, a + .12), '#fff', W / 2, .2); }); nextEp(k(u, X.next, X.next + .2)); vignette(.3);
    };
  },
