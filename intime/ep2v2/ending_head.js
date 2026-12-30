const mW = wristLED(mo, 'armL', 1.5), Z = { face: .85, near: 1.7, cut: 1.95, dim: 2.2 }, ENDS = (await (await fetch('/intime/ep2v2/ends.json')).json());
const fr = box(1.94, .16, .2, '#6b4229', .05); fr.position.set(0, 1.285, .78); front(fr); mo.head.add(fr); fr.visible = false;   // 앞머리 밑 외곽선 덮기
const redden = a => { g2.save(); g2.globalCompositeOperation = 'multiply'; const r = g2.createRadialGradient(540, 860, 200, 540, 900, 1250); r.addColorStop(0, `rgba(255,${255 - 60 * a | 0},${255 - 70 * a | 0},1)`); r.addColorStop(1, `rgba(${150 - 20 * a | 0},${70 - 66 * a | 0},${70 - 66 * a | 0},1)`); g2.fillStyle = r; g2.fillRect(0, 0, W, H); g2.restore(); };
const nextEp = u => { if (u <= 0) return; g2.save(); g2.globalAlpha = clamp(u * 2 - .4); g2.font = '700 40px P'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = 8; g2.strokeStyle = '#0a0a0f'; g2.strokeText('주인장 인생 영화 · 인타임', W / 2, 1112); g2.fillStyle = '#fff'; g2.fillText('주인장 인생 영화 · 인타임', W / 2, 1112); g2.restore();
  g2.save(); const s = lerp(1.12, 1, io(clamp(u))); g2.globalAlpha = clamp(u * 1.6); g2.translate(W / 2, 1224); g2.scale(s, s); g2.font = '900 128px P'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowColor = '#ffc21a'; g2.shadowBlur = 38; g2.fillStyle = YEL; g2.fillText('다음 편에서 계속', 0, 0); g2.shadowBlur = 14; g2.fillText('다음 편에서 계속', 0, 0); g2.restore(); };
const ending = (t, u, v) => {
  ready(); const E = ENDS[v];
  if ((u >= Z.cut && u < Z.dim) || u >= E.end) { show('dark'); h.root.visible = false; fx.bloom = 0; view(0, 0, 10, 0, 0, 0); light({ ...LIGHT.NIGHT, bg: '#000', fog: null }); return () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H); }; }
  show('street', 'mom'); st.U.pub.visible = false; sky('dusk', 1.2); lampLevel(1); bag.visible = true; const dim = u >= Z.dim; fr.visible = true; const near = u >= Z.near && !dim, face = u >= Z.face && !near && !dim, up = dim || face || near ? 0 : 1; put2(mo, 0, 0, 0, 0);
  mo.pose({ hx: face || near ? .02 : .3 * up, aL: -1.3 * up, zL: .42 * up, bob: .03 * S(u * 3) }); mo.face((face && u > Z.face + .42 && u < Z.face + .55) || (dim && (u - Z.dim) % 1.7 > 1.55) ? 'worryblink' : 'worry'); fx.dof = 7; light({ ...LIGHT.DUSK, dir: [-11, 8, 5], pt: [['#ffc9a8', 60, [-3, 7, 9]]] }, .92); fx.bloom = .4;
  const left = `01:29:${String(53 - Math.floor(u + .134)).padStart(2, '0')}`;
  if (dim) { const q = (u - Z.dim) / (E.end - Z.dim); view(0, 5.3, lerp(9.0, 8.1, q), 0, 5.25, 0, 40); }
  else if (near) view(0, 5.25, 4.3 - .25 * (u - Z.near) / .25, 0, 5.1, 0, 40);
  else if (face) view(0, 5.4, lerp(7.2, 6.9, (u - Z.face) / .85), 0, 5.4, 0, 40);
  else { mo.root.visible = false; bag.visible = false; mU.visible = true; mU.scale.setScalar(1); mU.position.set(0, 5, 0); mU.rotation.set(-.08, 0, .05 + .012 * S(u * 9)); mU.set(left, '#ff6a4a'); view(.1, 5.2, lerp(8.0, 7.1, u / .85), .1, 5.0, 0, 40); }
  const hit = Math.min(u >= Z.face ? 9 : u, u >= Z.face ? u - Z.face : 9, near ? u - Z.near : 9), last = E.flip && u >= E.flip;
  return () => {
    if (!dim) { redden(near ? 1 : .35); flash(.6 * Math.exp(-Math.max(0, hit) * 22)); if (E.lead) { const [s, a, b] = E.lead; if (u >= a - .03 && u < Math.min(b + .05, Z.near)) outlined(s, 1510, 92, k(u, a - .03, a + .1), '#fff', W / 2, .2); } return; }
    const f = io(k(u, Z.dim, Z.dim + .3)); g2.fillStyle = `rgba(3,3,8,${lerp(1, .8, f)})`; g2.fillRect(0, 0, W, H); if (!last) { g2.save(); g2.globalAlpha = .5 * f; plate(left, '', 'red', 540, 470, 1, { s: 1.18 }); g2.restore(); }
    if (last) { const a = u - E.flip; plate(a < .27 ? hms(Math.round(5390 * (1 - a / .27))) : '00:00:01', '', 'red', 540, 470, k(a, 0, .14), { s: 1.3 + .12 * Math.exp(-(a % 1) * 7), sh: .6 * Math.exp(-a * 5) }); }
    if (E.lead) outlined(E.lead[0], 670 - 20 * io(k(u, E.next - .05, E.next + .18)), 62, k(u, 2.24, 2.4), '#d9d9e4', W / 2, .2); const up2 = 20 * io(k(u, E.next - .05, E.next + .18)); E.lines.forEach(([s, a], i) => { if (u >= a - .03) outlined(s, 818 + i * 142 - up2, 101, k(u, a - .03, a + .12), '#fff', W / 2, .2); }); nextEp(k(u, E.next, E.next + .2)); vignette(.3);
  };
};
