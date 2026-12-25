/* 3D-фильм от листа до готового шкафа, объемная резка и сверление. Кадр полностью задается временем t, поэтому перемотка точная. */
window.Movie = (() => {
const { cl, ez, hash } = FX, AX = { x: 0, y: 1, d: 2 }, HEX = { conf: 0xff3b4e, mini: 0x3d8ff0, dow: 0xf0a02c, scr: 0xb9a99c, hinge: 0xb768e6, run: 0x1fc4a4, an: 0xf4f1ea };
const back = x => { x = cl(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; }, mix = (a, b, k) => a + (b - a) * k, PI = Math.PI;
/* Начало каждой сцены, с; последнее число - конец фильма */
const TL = [0, 4.6, 12, 26, 32, 43, 49, 62, 67.5, 78.5, 86], LEN = TL[10], CUT0 = TL[2] + .7, CUTD = 12.6, FLIP = TL[4] + 5.7, YB = 60;
const NAMES = ['Готовый гардероб', 'Разборка на детали', 'Раскрой листов', 'Кромка', 'Отверстия', 'Детали летят на сборку', 'Сборка', 'Комната', 'Что внутри', 'Итог'];
/* Камера: время, откуда, куда */
const CAM = [[0, [2650, 1850, 4500], [760, 1290, 300]], [4.4, [2350, 1650, 4100], [800, 1320, 200]], [7.6, [4300, 2500, 6700], [700, 1300, 100]], [10, [3600, 5200, 7600], [825, 400, 200]], [12, [900, 3900, 6300], [825, 60, 900]],
  [14, [900, 1700, 4300], [800, 60, 1300]], [17, [1700, 1900, 4700], [900, 60, 1100]], [21, [5200, 3900, 5600], [900, 0, 300]], [25.6, [1500, 7600, 5400], [825, 0, 300]], [28, [-700, 2100, 4300], [500, 200, 900]], [31.6, [-2600, 1500, 4300], [-300, 250, 800]],
  [34, [-2300, 1450, 4700], [-900, 260, 700]], [37, [3000, 1700, 5000], [2500, 260, 500]], [39, [2300, 2900, 6300], [1100, 250, 100]], [40.6, [300, 1500, 4600], [300, 280, 700]], [42.8, [4300, 1700, 4600], [2700, 300, 300]], [45.5, [5200, 2600, 6400], [825, 900, 0]], [49, [4700, 2400, 7000], [700, 1300, 0]],
  [52.5, [3300, 2300, 5400], [800, 1300, -100]], [56.5, [-1300, 1900, 5300], [780, 1150, 0]], [61.5, [1900, 1700, 5700], [780, 1200, 100]], [65, [2600, 1750, 4500], [800, 1290, 300]], [67.5, [2300, 1650, 4050], [820, 1300, 200]],
  [70.5, [1350, 1600, 3100], [826, 1150, -300]], [73, [900, 1500, 2700], [826, 950, -300]], [75.5, [1500, 1750, 2300], [800, 1300, -500]], [78.5, [2000, 1700, 3300], [820, 1150, 0]], [82, [2500, 1750, 4200], [820, 1290, 250]], [86, [2650, 1800, 4450], [800, 1290, 300]]];
/* Гладкая кривая через ключи камеры */
function camAt(t, n, i) {
  let a = 0; while (a < CAM.length - 2 && CAM[a + 1][0] <= t) a++; const k0 = CAM[Math.max(0, a - 1)], k1 = CAM[a], k2 = CAM[a + 1], k3 = CAM[Math.min(CAM.length - 1, a + 2)], h = k2[0] - k1[0], u = cl((t - k1[0]) / h);
  const v = k => k[n][i], m1 = k2 === k0 || k1 === k0 ? 0 : (v(k2) - v(k0)) / (k2[0] - k0[0]) * h, m2 = k3 === k2 ? 0 : (v(k3) - v(k1)) / (k3[0] - k1[0]) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v(k1) + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * v(k2) + (u3 - u2) * m2;
}

function make(K) {
  const T = THREE, { M, S, P } = K, V = (x, y, z) => new T.Vector3(x, y, z), v1 = V(), v2 = V(), v3 = V(), m4 = new T.Matrix4(), m5 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(), ZERO = new T.Matrix4().makeScale(0, 0, 0), ONE = V(1, 1, 1), UP = V(0, 1, 0), col = new T.Color();
  const lab = new T.Group(), one = new T.Group(); S.add(lab, one); let L = null, thk = k => WC.MAT[k].t || (k === 'H' ? 3 : 18);
  const dark = new T.MeshBasicMaterial({ color: 0x0b0c0d }), hot = () => new T.MeshBasicMaterial({ color: 0xffffff }), line = new T.LineBasicMaterial({ color: 0x120d0a, transparent: true, opacity: .55 }), unit = new T.BoxGeometry(1, 1, 1);
  const inst = (g, m, n, to) => { const i = new T.InstancedMesh(g, m, Math.max(1, n)); i.frustumCulled = false; for (let k = 0; k < n; k++) i.setMatrixAt(k, ZERO); to.add(i); return i; };
  const fin = i => { i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true; };

  /* пила: диск с зубьями */
  const blade = (() => { const s = new T.Shape(), n = 36, r = 165; for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, b = a + 1.3 * PI / n; s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); s.lineTo(r * .9 * Math.cos(b), r * .9 * Math.sin(b)); } s.closePath(); for (let i = 0; i < 5; i++) { const h = new T.Path(), a = i * 2 * PI / 5; h.absarc(95 * Math.cos(a), 95 * Math.sin(a), 15, 0, 2 * PI, true); s.holes.push(h); } const g = new T.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -2); return g; })();
  const hub = new T.CylinderGeometry(36, 36, 26, 24); hub.rotateX(PI / 2);
  const mkSaw = to => { const g = new T.Group(), d = new T.Mesh(blade, M.steel); d.castShadow = true; g.add(d, new T.Mesh(hub, M.black)); g.userData.d = d; to.add(g); return g; };

  /* лист на столе: плита, вынутые детали, линии реза, пила */
  function board(k, s, to, cx, cz) {
    const m = WC.MAT[k], t = thk(k), g = new T.Group(), sm = M[k].clone(), geo = new T.BoxGeometry(m.L, t, m.W), uv = geo.attributes.uv, p = geo.attributes.position; g.position.set(cx, 0, cz); sm.transparent = true;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / Mats.TILE + .5, p.getX(i) / Mats.TILE + .5); const slab = new T.Mesh(geo, sm); slab.position.y = YB + t / 2; slab.castShadow = slab.receiveShadow = true;
    const holes = inst(unit, dark.clone(), s.put.length, g), kerf = inst(unit, hot(), s.cuts.length, g); holes.material.transparent = true; g.add(slab); to.add(g); const saw = mkSaw(g), top = YB + t, w = s.cuts.map(c => .28 + c.len / 2600), cum = [0]; w.forEach(x => cum.push(cum[cum.length - 1] + x));
    const pos = n => { const j = Math.floor(n), c = s.cuts[j]; if (!c || n < 0) return null; const u = n - j, e = ez(u / .2), r = cl((u - .2) / .8), pr = s.cuts[j - 1], at = (c, r) => [c.x + (c.v ? 2 : c.len * r) - m.L / 2, c.y + (c.v ? c.len * r : 2) - m.W / 2], a = at(c, r), b = pr ? at(pr, 1) : [a[0] - 300, a[1]]; return { x: mix(b[0], a[0], e), z: mix(b[1], a[1], e), y: top + 95 + (u < .2 ? 170 * Math.sin(PI * cl(u / .2)) : 0), v: c.v, on: u > .2, r }; };
    return { g, k, s, t, m, top, slab, holes, kerf, saw, cum, pos, cx, cz, dispose() { to.remove(g); geo.dispose(); sm.dispose(); },
      // n - число резов с долей текущего, fade - плита исчезает
      set(n, fade, spin) { g.visible = fade < 1; if (!g.visible) return; sm.opacity = 1 - fade; sm.depthWrite = fade < .02; holes.material.opacity = 1 - fade; slab.castShadow = fade < .3; kerf.visible = fade < .02;
        s.put.forEach((q, i) => { const on = n >= q.done - .001; holes.setMatrixAt(i, on ? m4.compose(v1.set(q.x + q.w / 2 - m.L / 2, top + .3, q.y + q.h / 2 - m.W / 2), q1.identity(), v2.set(q.w - 2, .6, q.h - 2)) : ZERO); }); fin(holes);
        s.cuts.forEach((c, j) => { const r = n >= j + 1 ? 1 : cl((n - j - .2) / .8); if (r <= 0) { kerf.setMatrixAt(j, ZERO); kerf.setColorAt(j, col.setRGB(0, 0, 0)); return; } const l = c.len * r, h = Math.exp(-Math.max(0, n - j - 1) * .55); kerf.setMatrixAt(j, m4.compose(v1.set(c.x + (c.v ? 2 : l / 2) - m.L / 2, top + .9, c.y + (c.v ? l / 2 : 2) - m.W / 2), q1.identity(), v2.set(c.v ? 7 : l, 1, c.v ? l : 7))); kerf.setColorAt(j, col.setRGB(.03 + 1.2 * h, .02 + .5 * h, .02 + .12 * h)); }); fin(kerf);
        const a = pos(n); saw.visible = !!a && fade === 0; if (a) { saw.position.set(a.x, a.y, a.z); saw.rotation.y = a.v ? -PI / 2 : 0; saw.userData.d.rotation.z = -spin * 34; } } };
  }
  /* искры и опилки: at(age) - положение пилы age секунд назад */
  function sparks(at, t, cx, cz, n, rate, z) { const i0 = Math.floor(t * rate); for (let j = 0; j < n; j++) { const id = i0 - j, age = t - id / rate, a = at(age); if (!a || !a.on) continue; const h = hash(id + cx), h2 = hash(id * 1.7 + 5), h3 = hash(id * 2.3 + 9), k = 1 - age * rate / n, f = -(500 + 1700 * h) * age, sd = (h2 - .5) * 900 * age, y = a.y - 90 + (300 + 1300 * h3) * age - 2300 * age * age; if (k <= 0 || y < 0) continue; const w = id % 3; P.add(cx + a.x + (a.v ? sd : f), y, cz + a.z + (a.v ? f : sd), z * (w ? 1 : 2.2) * (.5 + k), k * (w ? 1.6 : .34), k * k * (w ? .8 : .26), k * k * (w ? .22 : .16)); }
    const a = at(0); if (a && a.on) P.add(cx + a.x, a.y - 88, cz + a.z, z * 16, .75, .34, .1); }

  /* оси детали в мире: u вдоль длины, v вдоль ширины, n - лицо чертежа */
  const unitV = a => a === 'd' ? V(0, 0, -1) : a === 'x' ? V(1, 0, 0) : V(0, 1, 0);
  function axes(q) { const u = unitV(q.ax[0]), v = unitV(q.ax[1]), n = u.clone().cross(v); return { u, v, n, l: q.box[3 + AX[q.ax[0]]], w: q.box[3 + AX[q.ax[1]]], t: Math.min(...q.box.slice(3)) }; }
  const basis = (u, v, n) => new T.Matrix4().makeBasis(u, v, n), SIDE = { u0: ['u', -1], u1: ['u', 1], v0: ['v', -1], v1: ['v', 1] };
  // место отверстия в системе детали: точка на поверхности и направление наружу
  function spot(h, a) { const out = h.f === 1 ? a.n.clone() : h.f === 2 ? a.n.clone().negate() : a[SIDE[h.side][0]].clone().multiplyScalar(SIDE[h.side][1]); const p = a.u.clone().multiplyScalar(cl(h.u, 0, a.l) - a.l / 2).add(a.v.clone().multiplyScalar(cl(h.v, 0, a.w) - a.w / 2)); if (h.f) p.add(out.clone().multiplyScalar(a.t / 2)); return { p, out, q: new T.Quaternion().setFromUnitVectors(UP, out) }; }
  const kindOf = h => Draw.GR[h.kind];

  function drop() { if (!L) return; L.bs.forEach(b => b.dispose()); for (const i of [L.band, L.disc, L.bits, L.chuck]) lab.remove(i); lab.remove(...L.ext, ...L.things); L.ext.concat(L.things).forEach(m => m.geometry.dispose()); L = null; }
  function load() {
    drop(); one.userData.id = ''; const { b, sheets, ms, STEPS } = K, X = [], bs = []; let ord = [];
    for (const k of WC.MK) sheets[k].forEach((s, i) => ord.push([k, s])); const D = ord.findIndex(o => o[0] === 'D'); if (D >= 0) { const o = ord.splice(D, 1)[0]; ord.splice(1, 0, o); } // дуб в середине переднего ряда
    const cols = Math.max(3, Math.ceil(ord.length / 2)); ord.forEach(([k, s], i) => { const r = Math.floor(i / cols), c = i % cols; bs.push(board(k, s, lab, 825 + (c - (cols - 1) / 2) * 3050, 200 + (r ? -1 : 1) * 1190)); });
    const slot = {}; bs.forEach((o, bi) => o.s.put.forEach((p, i) => (slot[p.n] = slot[p.n] || []).push([bi, p])));
    // время шагов сборки
    const adds = STEPS.map((s, i) => s.add ? i : -1).filter(i => i >= 0), sd = (TL[7] - TL[6] - 1.5) / adds.length, st = []; let last = TL[6] + .3; STEPS.forEach((s, i) => { const j = adds.indexOf(i); if (j >= 0) last = TL[6] + .3 + j * sd; st[i] = [last, sd]; });
    const holes = [], strips = [];
    ms.forEach((m, i) => { const u = m.userData, q = u.q, a = axes(q), [bi, p] = (slot[q.n] || []).shift() || [0, { x: 0, y: 0, w: a.l, h: a.w, done: 0 }], o = bs[bi], rot = Math.abs(p.w - b.rows[q.n - 1].cL) > .5;
      const N = basis(...(rot ? [V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)] : [V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)])).multiply(basis(a.u, a.v, a.n).transpose()), nq = new T.Quaternion().setFromRotationMatrix(N), pull = FX.pull(b, q), h0 = hash(i * 3.1 + 1), n = u.n || 1;
      const fr = o.cum[Math.max(0, Math.min(o.cum.length - 1, p.done))] / o.cum[o.cum.length - 1], td = CUT0 + CUTD * Math.pow(fr, 1 / 1.45), ts = st[u.add][0] + (n > 1 ? (u.k - 1) / n * sd * .55 : 0), hs = q.holes.map(h => { const x = Object.assign(spot(h, a), { h, i, kind: kindOf(h) }); holes.push(x); return x; });
      const it = { m, q, a, c: V(...u.c), bp: V(u.c[0] + pull[0], u.c[1] + pull[1], u.c[2] + pull[2]), b2: V(u.c[0] + pull[0] + (q.layer === 'doors' ? 1950 : 0), u.c[1] + pull[1], u.c[2] + pull[2] - (q.layer === 'doors' ? 700 : 0)), np: V(o.cx + p.x + p.w / 2 - o.m.L / 2, YB + o.t / 2, o.cz + p.y + p.h / 2 - o.m.W / 2), nq, o, td, ts, lag: FX.lag(q), sg: h0, tw: (hash(i) - .5) * .5, flip: hs.some(x => x.h.f === 2), fa: rot ? V(0, 0, 1) : V(1, 0, 0), hw: a.w / 2, mv: q.move };
      ['v0', 'v1', 'u0', 'u1'].forEach((sd, k) => { if (!q.e[k]) return; const al = k < 2 ? 'u' : 'v', cr = k < 2 ? 'v' : 'u', len = k < 2 ? a.l : a.w, sg = k % 2 ? 1 : -1; strips.push({ i, al: a[al], cr: a[cr], n: a.n, len, off: sg * (k < 2 ? a.w : a.l) / 2, t: a.t, th: WC.EDGE[q.e[k]].t, k, t0: TL[3] + 1.1 + (cl((it.np.x + 3700) / 9000) * .55 + k * .11 + h0 * .12) * 3.6 }); });
      X.push(it); });
    // порядок сверления: волна слева направо, сначала лицо и торцы, потом оборот
    for (const h of holes) { const w = cl((X[h.i].np.x + 3700) / 9000), r = hash(h.p.x + h.p.z * 3 + h.i); h.s = h.h.f === 2 ? 1 : 0; h.o = w * .86 + r * .14; } for (const s of [0, 1]) { const l = holes.filter(h => h.s === s).sort((x, y) => x.o - y.o), t0 = s ? FLIP + 1.7 : TL[4] + .5, d = s ? TL[5] - FLIP - 2.1 : FLIP - TL[4] - .9; l.forEach((h, j) => h.t = t0 + d * j / l.length); }
    holes.sort((x, y) => x.t - y.t); const disc = inst(new T.CylinderGeometry(1, 1, 1, 14), hot(), holes.length, lab), band = inst(unit, hot(), strips.length, lab), bg = new T.CylinderGeometry(5, 5, 110, 8), cg = new T.CylinderGeometry(22, 17, 80, 14); bg.translate(0, 55, 0); cg.translate(0, 140, 0);
    holes.forEach((h, j) => disc.setColorAt(j, col.setHex(HEX[h.kind]).convertSRGBToLinear())); const NB = 90, bits = inst(bg, M.steel, NB, lab), chuck = inst(cg, M.black, NB, lab); chuck.castShadow = true;
    // ручки, опоры, штанга, розетки и вещи внутри
    const XM = { handle: ['doors', 'black', 'door'], leg: ['korpus', 'black', 'st'], bar: ['korpus', 'steel', 'b2'], sock: ['panel', 'white', 'pr'], wire: ['panel', 'black', 'pr'] }, ext = b.m.extra.map((e, i) => { const [layer, mt, code] = XM[e.k], { g, c } = Mats.geo({ box: e.box, mat: '', n: 0 }), m = new T.Mesh(g, M[mt]), q = { box: e.box, layer, code: e.k, mat: '', id: 200 + i }, pull = FX.pull(b, q), j = STEPS.findIndex(s => s.add && s.add[code]); m.castShadow = true; const dd = layer === 'doors' ? 1 : 0; m.userData = { c: V(...c), bp: V(c[0] + pull[0], c[1] + pull[1], c[2] + pull[2]), b2: V(c[0] + pull[0] + 1950 * dd, c[1] + pull[1], c[2] + pull[2] - 700 * dd), ts: st[j][0], lag: FX.lag(q), mv: e.move }; lab.add(m); return m; });
    const things = Mats.things(b, M); lab.add(...things); const dr = [...new Set(b.parts.filter(q => q.mv !== 0 && q.move && q.move.t === 'drawer' && q.move.id !== 'n').map(q => q.move.id))].sort((x, y) => { const f = i => b.parts.find(q => q.move && q.move.id === i).box; return f(x)[1] - f(y)[1] || f(x)[0] - f(y)[0]; });
    L = { X, bs, holes, strips, disc, band, bits, chuck, NB, ext, things, st, dr, adds, tot: WC.totals(b, sheets), nCut: ord.reduce((a, o) => a + o[1].cuts.length, 0), mEdge: strips.reduce((a, s) => a + s.len, 0) / 1000 };
  }

  const prog = (o, t) => { const x = Math.pow(cl((t - CUT0) / CUTD), 1.45) * o.cum[o.cum.length - 1], n = o.cum.length - 1; if (t >= CUT0 + CUTD) return n; let j = 0; while (j < n - 1 && o.cum[j + 1] <= x) j++; return j + cl((x - o.cum[j]) / (o.cum[j + 1] - o.cum[j])); };
  const doorK = t => ez((t - TL[8]) / 1.7) * (1 - ez((t - TL[9]) / 1.7)), drawK = (t, i) => ez((t - TL[8] - 1.9 - i * .17) / .9) * (1 - ez((t - TL[8] - 6.8 - i * .1) / .9));
  // двери и ящики: k - доля открытия
  function opened(mv, c, t, p, q) { p.copy(c); q.identity(); if (!mv || t < TL[8] || mv.id === 'n') return; if (mv.t === 'door') { const a = -mv.dir * doorK(t) * 1.6, dx = c.x - mv.px; p.set(mv.px + dx * Math.cos(a) + c.z * Math.sin(a), c.y, -dx * Math.sin(a) + c.z * Math.cos(a)); q.setFromAxisAngle(UP, a); } else p.x += mv.dir * 300 * drawK(t, L.dr.indexOf(mv.id)); }
  /* Положение детали в момент t */
  function nest(it, t, p, q) { const o = it.o, e = ez((t - TL[3]) / 1.5), sc = 1 + .11 * e; p.copy(it.np); p.x = o.cx + (p.x - o.cx) * sc; p.z = o.cz + (p.z - o.cz) * sc; p.y += 130 * back((t - it.td) / .55) * (t > it.td ? 1 : 0) + 190 * e; q.copy(it.nq);
    if (it.flip) { const f = ez((t - FLIP - it.sg * .55) / 1); p.y += Math.sin(PI * f) * (it.hw + 90); if (f > 0) q.premultiply(q2.setFromAxisAngle(it.fa, PI * f)); } }
  const p0 = V(), p2 = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), CX = 825, CZ = -200;
  function pose(it, t, p, q) {
    if (t < TL[2]) { const k = FX.part(cl((t - TL[1]) / 2.9), it.lag), w = Math.sin(PI * k) * it.tw; p.copy(it.c).lerp(it.bp, k); p.y += Math.abs(w) * 260; q.setFromEuler(e1.set(w * .5, 0, w)); const e = ez((t - TL[1] - 3.2 - it.sg * 1.3) / 2.3); if (e > 0) { p.lerp(it.np, e); p.y += Math.sin(PI * e) * 900; q.slerp(it.nq, e); } return; }
    if (t < TL[5]) { nest(it, t, p, q); return; }
    if (t < TL[6]) { nest(it, TL[5], p, q); const e = ez((t - TL[5] - it.sg * 1.5) / 3.9); if (e <= 0) return; const a0 = Math.atan2(p.z - CZ, p.x - CX), r0 = Math.hypot(p.z - CZ, p.x - CX), a1 = Math.atan2(it.b2.z - CZ, it.b2.x - CX), r1 = Math.hypot(it.b2.z - CZ, it.b2.x - CX); let da = a1 - a0; while (da < PI * .55) da += 2 * PI; const a = a0 + da * e, r = mix(r0, r1, e) * (1 - .25 * Math.sin(PI * e)); p.set(CX + r * Math.cos(a), mix(p.y, it.b2.y, e) + Math.sin(PI * e) * (500 + 1500 * it.sg), CZ + r * Math.sin(a)); q.slerp(qb.identity(), e); return; }
    if (t < TL[8]) { const e = ez((t - it.ts) / .95); p.copy(it.b2).lerp(it.c, e); p.y += Math.sin(t * 1.7 + it.sg * 6) * 14 * (1 - e) * ez((t - TL[6]) / .6); q.identity(); return; }
    opened(it.mv, it.c, t, p, q);
  }

  const room = t => t < TL[7] ? ez((t - TL[1]) / 1.05) : 1 - ez((t - TL[7]) / 2.3), even = t => ez((t - TL[8] - 5.4) / 1.8);
  function frame(t) {
    const { ms, pm, C } = K; lab.visible = K.root.visible = true; one.visible = false; K.pins.visible = t >= TL[6] && t < TL[7] + .5; const sc = TL.findIndex((x, i) => t < TL[i + 1]);
    // листы
    const cut = t >= TL[2] - .02 && t < TL[3] + 1.2; for (const o of L.bs) { o.set(t < CUT0 ? -1 : prog(o, t), cut ? cl((t - TL[3]) / 1.1) : 1, t); if (cut && t > CUT0 && t < CUT0 + CUTD) sparks(a => t - a > CUT0 ? o.pos(prog(o, t - a)) : null, t, o.cx, o.cz, o === L.bs[1] ? 90 : 36, o === L.bs[1] ? 150 : 70, 26); }
    // вспышка: детали стали целыми листами
    const fl = cl((t - TL[2] + .02) / .7); if (t >= TL[2] - .02 && fl < 1) for (const o of L.bs) for (let j = 0; j < 40; j++) { const x = hash(j * 1.3 + o.cx), z = hash(j * 2.9 + 4), a = 1 - fl; P.add(o.cx + (x - .5) * o.m.L, o.top + 20 + 300 * fl * hash(j), o.cz + (z - .5) * o.m.W, 90, a * .9, a * .5, a * .18); }
    // детали
    for (const it of L.X) { const m = it.m; m.visible = !(t >= TL[2] - .02 && t < it.td); m.scale.set(1, 1, 1); if (!m.visible) { m.matrix.copy(ZERO); continue; } pose(it, t, m.position, m.quaternion); m.updateMatrix();
      if (t >= TL[2] && t < TL[3]) { const a = t - it.td; if (a < .5) for (let j = 0; j < 5; j++) { const k = 1 - a / .5; P.add(it.np.x + (hash(j + it.sg * 50) - .5) * it.a.l * (it.fa.x || .3), m.position.y + 20 + a * 200 * hash(j * 7), it.np.z + (hash(j * 5 + it.sg) - .5) * it.a.w, 60, k * .8, k * .45, k * .15); } }
      if (t > TL[5] && t < TL[6] || t > TL[1] + 3.2 && t < TL[2]) for (let j = 1; j < 8; j++) { pose(it, t - j * .045, p0, qa); if (p0.distanceToSquared(m.position) < 900) break; const k = 1 - j / 8; P.add(p0.x, p0.y, p0.z, 46 * k + 12, k * .5, k * .3, k * .12); }
      if (t >= TL[6] && t < TL[7] + 1) { const a = t - it.ts - .85; if (a > 0 && a < .45) for (let j = 0; j < 7; j++) { const k = 1 - a / .45, x = i => (hash(j * (i + 2.3) + it.sg * 90) - .5); P.add(it.c.x + x(1) * it.q.box[3] * 1.04, it.c.y + x(2) * it.q.box[4] * 1.04, it.c.z + x(3) * it.q.box[5] * 1.04 + a * 120, 44 * k + 10, k, k * .62, k * .25); } } }
    // кромка
    const eb = t >= TL[3] && t < TL[6] + 2; L.band.visible = eb; let mm = 0; if (eb || t >= TL[6]) L.strips.forEach((s, j) => { const r = cl((t - s.t0) / .75), it = L.X[s.i]; mm += s.len * r; if (!eb) return; if (r <= 0 || !it.m.visible || t > it.ts + .6) { L.band.setMatrixAt(j, ZERO); L.band.setColorAt(j, col.setRGB(0, 0, 0)); return; } const h = Math.exp(-Math.max(0, t - s.t0 - .7) * 1.5), w = 3.4; m5.makeBasis(s.al, s.n, v3.copy(s.al).cross(s.n)); q1.setFromRotationMatrix(m5); v1.copy(s.al).multiplyScalar(-s.len / 2 * (1 - r)).add(v2.copy(s.cr).multiplyScalar(s.off + Math.sign(s.off) * w / 2 * h)); m4.compose(v1, q1, v2.set(s.len * r, s.t * .98, w * h + .6)); m4.premultiply(it.m.matrix); L.band.setMatrixAt(j, m4); const B = it.q.mat === 'F' ? [.82, .68, .52] : it.q.mat === 'D' ? [.05, .03, .02] : [.12, .12, .12]; L.band.setColorAt(j, col.setRGB(B[0] + 1.4 * h, B[1] + .5 * h, B[2] + .1 * h));
      if (r < 1) { v1.copy(s.al).multiplyScalar(-s.len / 2 + s.len * r).add(v2.copy(s.cr).multiplyScalar(s.off)).applyMatrix4(it.m.matrix); P.add(v1.x, v1.y, v1.z, 130, 1, .5, .14); } }); if (eb) fin(L.band);
    // отверстия и сверла
    const hv = t >= TL[4] && t < TL[7]; L.disc.visible = hv; L.bits.visible = L.chuck.visible = t >= TL[4] && t < TL[5] + .3; let nh = 0, ib = 0; if (t >= TL[4]) L.holes.forEach((h, j) => { const a = t - h.t, it = L.X[h.i]; if (a >= 0) nh++; if (!hv) return; if (a < 0 || t > it.ts + .9) L.disc.setMatrixAt(j, ZERO); else { const pop = 1 + 2.4 * Math.exp(-a * 7), r = Math.max(h.h.d / 2, 7) * pop; m4.compose(h.p, h.q, v1.set(r, 1.4, r)).premultiply(it.m.matrix); L.disc.setMatrixAt(j, m4); }
      if (Math.abs(a) < .24 && ib < L.NB && L.bits.visible) { const k = Math.abs(a) / .24, d = 6 + 230 * k * k, s = Math.max(1, h.h.d / 14); m4.compose(v1.copy(h.p).add(v2.copy(h.out).multiplyScalar(d)), h.q, v2.set(s, 1, s)).premultiply(it.m.matrix); L.bits.setMatrixAt(ib, m4); L.chuck.setMatrixAt(ib++, m4); }
      if (a > 0 && a < .4) { v1.copy(h.p).applyMatrix4(it.m.matrix); const k = 1 - a / .4; P.add(v1.x, v1.y, v1.z, 120 * k, k, k * .6, k * .25); for (let i = 0; i < 4; i++) { const g = hash(j * 5 + i) * 2 * PI, rr = 260 * a; P.add(v1.x + Math.cos(g) * rr, v1.y + (600 * hash(j + i * 3) * a - 1500 * a * a) * (h.out.y < -5 ? -1 : 1), v1.z + Math.sin(g) * rr, 17, k, k * .7, k * .35); } } });
    if (hv) fin(L.disc); if (L.bits.visible) { for (let j = ib; j < L.NB; j++) { L.bits.setMatrixAt(j, ZERO); L.chuck.setMatrixAt(j, ZERO); } fin(L.bits); fin(L.chuck); }
    // ручки, опоры, вещи
    for (const m of L.ext) { const u = m.userData, a = t < TL[2] ? 1 - ez((t - TL[1] - 3) / .5) : ez((t - TL[6] + 1.2) / .8); m.visible = a > .01; if (!m.visible) continue; m.scale.setScalar(a); if (t < TL[2]) { m.position.copy(u.c).lerp(u.bp, FX.part(cl((t - TL[1]) / 2.9), u.lag)); m.quaternion.identity(); } else if (t < TL[8]) { m.position.copy(u.b2).lerp(u.c, ez((t - u.ts) / .95)); m.quaternion.identity(); } else opened(u.mv, u.c, t, m.position, m.quaternion); }
    L.things.forEach((m, i) => { const a = t - TL[8] - .5 - i * .028; m.visible = a > 0; if (!m.visible) return; const u = m.userData; m.scale.setScalar(Math.max(.01, back(a / .5))); opened(u.q.move, v3.set(...u.c), t, m.position, m.quaternion); m.scale.y = Math.max(.01, back(a / .5)); });
    // крепеж входит на своих местах
    if (K.pins.visible) for (const m of pm) { const u = m.userData, a = t - L.st[u.s][0] - .75; m.visible = a > 0 && a < 1.1; if (!m.visible) continue; const e = 1 - ez(a / .5); m.position.set(u.p[0] + u.f[0] * e * 1.6, u.p[1] + u.f[1] * e * 1.6, u.p[2] + u.f[2] * e * 1.6); }
    // комната, свет, камера
    const flat = ez((t - TL[1] - 4) / 2) * (1 - ez((t - TL[5] - .5) / 3)); K.mood(room(t), even(t), 1 - .8 * flat, 1 - .3 * flat); K.SD.ring(cl((t - TL[1]) / 1.6) % 1 || cl((t - TL[7]) / 1.6) % 1);
    K.SD.glass(1 - .75 * flat); const sh = t > TL[1] + 3 && t < TL[5] + 3 ? 6400 : 4200; K.shadow(sh);
    const ps = V(camAt(t, 1, 0), camAt(t, 1, 1), camAt(t, 1, 2)), tg = V(camAt(t, 2, 0), camAt(t, 2, 1), camAt(t, 2, 2));
    // в начале раскроя камера ведет первую пилу
    const fw = ez((t - CUT0 + .3) / 1) * (1 - ez((t - CUT0 - 3) / 2.5)); if (fw > 0) { const o = L.bs[1] || L.bs[0], a = o.pos(prog(o, Math.max(CUT0 + .01, t))); if (a) { smooth(o, t, v1); tg.lerp(v1, fw * .85); ps.lerp(v2.set(v1.x * .8 + 700, 1350, v1.z * .5 + 3000), fw * .85); } }
    K.look(ps, tg, sc);
    // подпись
    const T0 = L.tot, step = L.adds.reduce((a, i) => t >= L.st[i][0] ? i : a, L.adds[0]), land = L.X.filter(i => t > i.ts + .9).length, W = K.b.p.niche, H = K.b.p.H, nc = L.bs.reduce((a, o) => a + Math.floor(t < CUT0 ? 0 : prog(o, t) + 1e-6), 0), fm = v => Draw.f1(v);
    const pl = (n, a, b, c) => { const m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; }, Z = L.X.length;
    return [['Гардероб в нишу', `${fm(W)} x ${fm(H)} мм, стеновая панель и подвесная тумба`], [`${Z} ${pl(Z, 'деталь', 'детали', 'деталей')}`, 'Каждая ложится на свое место в раскрое'], ['Раскрой', `${L.bs.length} ${pl(L.bs.length, 'лист', 'листа', 'листов')}, пропил ${WC.KERF} мм. Порядок резов для форматного станка`, nc, `${pl(nc, 'рез', 'реза', 'резов')} из ${L.nCut}`], ['Кромка', 'Торцы закрываются лентой ABS 0,4, 0,8 и 2 мм', Math.round(mm / 1000), 'м кромки'],
      ['Отверстия', t < FLIP ? 'Лицо и торцы: конфирматы, эксцентрики, шканты, петли' : 'Оборот: направляющие, эксцентрики, крепление фасадов', nh, `${pl(nh, 'отверстие', 'отверстия', 'отверстий')} из ${L.holes.length}`], ['На сборку', 'Кромка и отверстия готовы'], ['Сборка', K.STEPS[step].t, land, `${pl(land, 'деталь', 'детали', 'деталей')} из ${Z}`], ['На своем месте', `Ниша ${fm(W)} мм закрыта от стены до стены`], ['Внутри', `${L.dr.length} ящиков, полки, антресоль и штанга`], ['Готово', `${L.bs.length} ${pl(L.bs.length, 'лист', 'листа', 'листов')}, ${L.nCut} ${pl(L.nCut, 'рез', 'реза', 'резов')}, ${L.holes.length} ${pl(L.holes.length, 'отверстие', 'отверстия', 'отверстий')}, ${Z} ${pl(Z, 'деталь', 'детали', 'деталей')}`]][sc];
  }
  // среднее положение пилы за секунду вокруг t: камера не дергается при переезде пилы
  function smooth(o, t, out) { out.set(0, 0, 0); let n = 0; for (let i = -8; i <= 8; i++) { const a = o.pos(prog(o, Math.max(CUT0 + .01, t + i * .11))); if (a) { out.x += o.cx + a.x; out.z += o.cz + a.z; n++; } } out.multiplyScalar(1 / Math.max(1, n)); out.y = YB; }

  /* ---------- подробный раскрой одного листа ---------- */
  let O = null; const wipe = () => { if (!O) return; if (O.bd) O.bd.dispose(); one.traverse(o => { if (o.geometry && o.userData.own) o.geometry.dispose(); if (o.userData.tx) { o.material.map.dispose(); o.material.dispose(); } }); one.clear(); O = null; };
  const own = m => { m.userData.own = 1; return m; };
  const only = () => { lab.visible = K.root.visible = K.pins.visible = false; one.visible = true; K.mood(1, 0, .2, .72); K.SD.ring(0); K.SD.glass(.3); K.shadow(3000); };
  const plate = (txt, w, h) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.font = '600 76px "Golos Text",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.strokeStyle = '#151617'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeText(txt, 128, 52); x.fillText(txt, 128, 52); const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; const m = own(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }))); m.userData.tx = 1; m.rotation.x = -PI / 2; return m; };
  function cutFrame(g, u, t) {
    const id = 'c' + g.k + g.i; only(); if (one.userData.id !== id) { wipe(); one.userData.id = id; const bd = board(g.k, g.s, one, 825, 200); O = { bd, ps: g.s.put.map(p => { const o = new T.Group(), ge = new T.BoxGeometry(p.w, bd.t, p.h), a = ge.attributes, r = Math.abs(p.w - K.b.rows[p.n - 1].cL) > .5; for (let i = 0; i < a.uv.count; i++) { const l = r ? a.position.getZ(i) : a.position.getX(i), w = r ? a.position.getX(i) : a.position.getZ(i); a.uv.setXY(i, w / Mats.TILE + p.n * .16, l / Mats.TILE + p.n * .16); } const m = own(new T.Mesh(ge, M[g.k])); m.castShadow = m.receiveShadow = true; const e = own(new T.LineSegments(new T.EdgesGeometry(ge), line)), s = Math.min(190, Math.min(p.w, p.h) * 1.7, Math.max(p.w, p.h) * .8), l = plate('№' + p.n, s, s * .375); l.position.y = bd.t / 2 + 1.5; if (p.h > p.w * 1.2) l.rotation.z = PI / 2; o.add(m, e, l); o.position.set(825 + p.x + p.w / 2 - bd.m.L / 2, 0, 200 + p.y + p.h / 2 - bd.m.W / 2); one.add(o); return { o, p, d: Math.hypot(p.x + p.w / 2 - bd.m.L / 2, p.y + p.h / 2 - bd.m.W / 2) }; }) }; }
    const bd = O.bd, n = g.c < 0 ? -1 : g.c >= g.s.cuts.length ? g.s.cuts.length + u : g.c + u; bd.set(n, 0, t); for (const x of O.ps) { const a = n - x.p.done; x.o.visible = a >= 0; if (a >= 0) { x.o.position.y = YB + bd.t / 2 + 70 * back(a / 1.3); if (a < 1) for (let j = 0; j < 10; j++) P.add(x.o.position.x + (hash(j + x.d) - .5) * x.p.w, x.o.position.y + 16, x.o.position.z + (hash(j * 3 + x.d) - .5) * x.p.h, 46, (1 - a) * .8, (1 - a) * .42, (1 - a) * .14); } }
    const c = g.s.cuts[g.c]; if (c) sparks(a => bd.pos(g.c + u - a / g.dur > g.c ? g.c + u - a / g.dur : -1), t, 825, 200, 110, 190, 15);
    const s = bd.pos(cl(n, 0, g.s.cuts.length - .001)), k = s ? .1 : 0; K.look(V(825 + (s ? s.x * k : 0) + 500, 2950, 2500), V(825 + (s ? s.x * k : 0), 0, 260 + (s ? s.z * k : 0)), 'cut' + id);
  }
  /* ---------- подробное сверление одной детали ---------- */
  function drillFrame(g, u, t) {
    const v = g.v, id = 'd' + v.key + v.L; only(); if (one.userData.id !== id) { wipe(); one.userData.id = id; const th = thk(v.mat), s = new T.Shape(), Lh = v.L / 2, Wh = v.W / 2, lo = v.cut.filter(c => c.v < 1).sort((a, b) => a.u - b.u), hi = v.cut.filter(c => c.v >= 1 && c.v + c.h > v.W - 1).sort((a, b) => b.u - a.u);
      s.moveTo(-Lh, -Wh); for (const c of lo) { s.lineTo(c.u - Lh, -Wh); s.lineTo(c.u - Lh, c.h - Wh); s.lineTo(c.u + c.w - Lh, c.h - Wh); s.lineTo(c.u + c.w - Lh, -Wh); } s.lineTo(Lh, -Wh); s.lineTo(Lh, Wh); for (const c of hi) { s.lineTo(c.u + c.w - Lh, Wh); s.lineTo(c.u + c.w - Lh, Wh - c.h); s.lineTo(c.u - Lh, Wh - c.h); s.lineTo(c.u - Lh, Wh); } s.lineTo(-Lh, Wh); s.closePath();
      for (const c of v.cut) if (!lo.includes(c) && !hi.includes(c)) { const h = new T.Path(), x = c.u - Lh, y = c.v - Wh; h.moveTo(x, y); h.lineTo(x, y + c.h); h.lineTo(x + c.w, y + c.h); h.lineTo(x + c.w, y); h.closePath(); s.holes.push(h); }
      const ge = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); ge.translate(0, 0, -th / 2); ge.rotateX(-PI / 2); const pa = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pa.getZ(i) / Mats.TILE + .3, pa.getX(i) / Mats.TILE + .3);
      const a = { u: V(1, 0, 0), v: V(0, 0, -1), n: V(0, 1, 0), l: v.L, w: v.W, t: th }, pg = new T.Group(), m = own(new T.Mesh(ge, M[v.mat])), hs = g.ord.map(([h]) => Object.assign(spot(h, a), { h, kind: kindOf(h) })), z = Math.max(v.L * .62, v.W * 1.5, 420), rg = inst(new T.CylinderGeometry(1, 1, 1, 24), hot(), hs.length, pg), dk = inst(new T.CylinderGeometry(1, 1, 1, 24), dark, hs.length, pg); m.castShadow = m.receiveShadow = true;
      hs.forEach((h, j) => rg.setColorAt(j, col.setHex(HEX[h.kind]).convertSRGBToLinear())); const tool = new T.Group(), bit = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 12), M.steel), ck = own(new T.Mesh(new T.CylinderGeometry(20, 15, 70, 20), M.black)), sp = own(new T.Mesh(new T.CylinderGeometry(27, 27, 120, 24), M.steel)); own(bit); ck.position.y = 35; sp.position.y = 130; ck.castShadow = sp.castShadow = true; const hd = new T.Group(); hd.add(ck, sp); tool.add(bit, hd);
      pg.add(m, own(new T.LineSegments(new T.EdgesGeometry(ge, 30), line)), tool); one.add(pg); O = { pg, hs, z, rg, dk, tool, bit, hd, s: Math.max(1, Math.min(2.6, z / 620)) }; }
    const N = g.ord.length, j = Math.max(0, Math.min(N, g.c)), h = O.hs[g.c], f2 = O.hs.findIndex(x => x.h.f === 2), fl = f2 < 0 ? 0 : g.flip ? ez(u) : g.c >= f2 ? 1 : 0, Y = 620;
    O.pg.position.set(825, Y + Math.sin(PI * fl) * (v.W * .5 + 60), 200); O.pg.rotation.x = PI * fl; O.pg.updateMatrix(); const du = g.flip ? 0 : u, r0 = Math.max(1.1, 4.4 * O.z / 1500);
    O.hs.forEach((x, i) => { const on = i < j || i === g.c && du > .62; if (!on) { O.rg.setMatrixAt(i, ZERO); O.dk.setMatrixAt(i, ZERO); return; } const a = i === g.c ? cl((du - .62) / .38) : 1, r = Math.max(x.h.d / 2, r0 * .7), pop = 1 + 1.6 * (1 - a); O.rg.setMatrixAt(i, m4.compose(x.p, x.q, v1.set((r + r0) * pop, .8, (r + r0) * pop))); O.dk.setMatrixAt(i, m4.compose(v2.copy(x.p).addScaledVector(x.out, .4), x.q, v1.set(r, .8, r))); }); fin(O.rg); fin(O.dk);
    O.tool.visible = !!h && !g.flip; if (h && !g.flip) { const pr = O.hs[g.c - 1] && O.hs[g.c - 1].h.f === h.h.f ? O.hs[g.c - 1] : h, e = ez(du / .42), k = cl((du - .42) / .58), dep = Math.min(h.h.t, 60) * Math.sin(PI * k), len = (h.h.d > 12 ? 40 : 62) * O.s, gap = 26 * O.s; v1.copy(pr.p).lerp(h.p, e); v2.copy(pr.out).lerp(h.out, e).normalize(); O.tool.position.copy(v1).addScaledVector(v2, gap * (1 - Math.sin(PI * k)) - dep); O.tool.quaternion.setFromUnitVectors(UP, v2); O.bit.scale.set(Math.max(h.h.d / 2, r0 * .5), len, Math.max(h.h.d / 2, r0 * .5)); O.bit.position.y = len / 2; O.hd.position.y = len; O.hd.scale.setScalar(O.s); O.bit.rotation.y = t * 60;
      if (k > .1 && k < 1) { v3.copy(h.p).applyMatrix4(O.pg.matrix); const n = v2.copy(h.out).applyQuaternion(q1.setFromEuler(O.pg.rotation)); for (let i = 0; i < 26; i++) { const a = (hash(i * 3 + g.c) + k * 1.6) % 1, an = hash(i + g.c * 7) * 2 * PI, rr = 46 * O.s * a, w = 1 - a; P.add(v3.x + Math.cos(an) * rr + n.x * 60 * a, v3.y + n.y * 90 * O.s * a * w + 10 * a, v3.z + Math.sin(an) * rr + n.z * 60 * a, 7 * O.s, w, w * .68, w * .34); } P.add(v3.x, v3.y, v3.z, 120 * O.s * Math.sin(PI * k), .8, .4, .12); } }
    // камера плавно ведет место сверления
    let sx = 0, sz = 0, sw = 1e-4; O.hs.forEach((x, i) => { const w = Math.exp(-(((i - g.c - du) * .26 / .8) ** 2)); sx += x.p.x * w; sz += x.p.z * w; sw += w; }); const kx = v.L > 700 ? .72 : .2, tx = 825 + sx / sw * kx, tz = 200 + sz / sw * .2, d = O.z * 1.5; K.look(V(tx + d * .22, Y + d * .74, tz + d * .66), V(tx, Y - 10, tz), 'dr' + id);
  }
  return { lab, one, load, frame, cut: cutFrame, drill: drillFrame, get marks() { return L; } };
}

/* ---------- звук: синтез по событиям фильма ---------- */
async function sound(L) {
  const F = 32000, X = new OfflineAudioContext(2, Math.ceil(LEN * F), F), out = X.createGain(), rnd = X.createBuffer(1, F * 2, F), d = rnd.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = hash(i * .731) * 2 - 1;
  const cmp = X.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; out.gain.value = .8; out.connect(cmp); cmp.connect(X.destination);
  const env = (p, t, l) => { p.setValueAtTime(.0001, Math.max(0, t)); for (const [dt, v] of l) p.linearRampToValueAtTime(Math.max(.0001, v), t + dt); };
  const osc = (type, f, t, len, l, pan, cut) => { const o = X.createOscillator(), g = X.createGain(), q = X.createStereoPanner(); o.type = type; o.frequency.value = f; q.pan.value = pan || 0; env(g.gain, t, l); let n = o; if (cut) { const b = X.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; o.connect(b); n = b; } n.connect(g); g.connect(q); q.connect(out); o.start(t); o.stop(t + len); return o; };
  const noise = (type, f, Q, t, len, l, pan) => { const s = X.createBufferSource(), b = X.createBiquadFilter(), g = X.createGain(), q = X.createStereoPanner(); s.buffer = rnd; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = Q; q.pan.value = pan || 0; env(g.gain, t, l); s.connect(b); b.connect(g); g.connect(q); q.connect(out); s.start(t, hash(t) * 1.5); s.stop(t + len); return b; };
  // фон: аккорды по восемь секунд
  const CH = [[110, 220, 277.2, 329.6], [92.5, 185, 277.2, 440], [146.8, 220, 293.7, 370], [82.4, 207.7, 246.9, 329.6]]; for (let i = 0; i * 8 < LEN; i++) { const c = CH[i % 4], t = i * 8; c.forEach((f, j) => [-1.2, 1.3].forEach((dt, n) => osc(j ? 'triangle' : 'sawtooth', f + dt * f / 440, t, 9.8, [[2, j ? .028 : .04], [7.4, j ? .024 : .036], [9.7, 0]], n ? .5 : -.5, j ? 1500 : 260))); }
  // бит появляется на раскрое и держится до конца сборки
  const hits = []; // короткие звуки: время, длина, громкость, сторона, форма волны
  const sweep = (f0, f1, k) => x => Math.sin(2 * PI * (f1 * x + (f0 - f1) * (1 - Math.exp(-x * k)) / k));
  const kick = sweep(125, 48, 32), knock = sweep(210, 68, 26); for (let t = TL[2]; t < TL[7]; t += .6) { hits.push([t, .3, .3, 0, x => kick(x) * Math.exp(-x * 12)]); if (t > TL[2] + 2.4) hits.push([t + .3, .06, .035, .2, (x, i) => (d[i * 3 % F] - d[(i * 3 + 1) % F]) * Math.exp(-x * 70)]); }
  const whoosh = (t, len, v) => { const b = noise('bandpass', 300, 1.1, t, len, [[len * .45, v], [len * .98, 0]]); b.frequency.setValueAtTime(240, t); b.frequency.exponentialRampToValueAtTime(2600, t + len * .5); b.frequency.exponentialRampToValueAtTime(300, t + len); };
  whoosh(TL[1] - .1, 1.6, .5); whoosh(TL[1] + 3.2, 3.4, .32); whoosh(TL[5], 5.4, .5); whoosh(TL[7], 2.4, .45); whoosh(FLIP, 1.5, .28);
  // пилы: шум и гудение
  const s1 = noise('bandpass', 3100, 5, CUT0, CUTD, [[.6, .1], [CUTD - .8, .15], [CUTD - .05, 0]]), s2 = noise('bandpass', 5600, 7, CUT0, CUTD, [[.6, .05], [CUTD - .8, .08], [CUTD - .05, 0]], .4); for (let i = 0; i < CUTD * 5; i++) { s1.frequency.setValueAtTime(2700 + 900 * hash(i), CUT0 + i / 5); s2.frequency.setValueAtTime(5200 + 1400 * hash(i + 50), CUT0 + i / 5); } osc('sawtooth', 118, CUT0, CUTD, [[.6, .05], [CUTD - .8, .06], [CUTD - .05, 0]], -.2, 700);
  for (const p of L.X) { const f = 660 + 220 * Math.floor(hash(p.td) * 3), w = 2 * PI * f; hits.push([p.td, .16, .03, hash(p.sg) - .5, x => Math.sin(w * x) * Math.exp(-x * 22)]); hits.push([p.ts + .85, .2, .13, (p.c.x - 825) / 1400, (x, i) => knock(x) * Math.exp(-x * 20) + .5 * d[i] * Math.exp(-x * 130)]); }
  L.holes.forEach((h, i) => { if (i % 3) return; const w = 2 * PI * (1500 + 1700 * hash(i)), o = Math.floor(hash(i + 9) * F); hits.push([h.t - .05, .1, .06, hash(i * 3) * 1.4 - .7, (x, j) => (Math.sin(w * x) * .5 + d[o + j] * .8) * Math.min(1, x / .012) * Math.exp(-x * 38)]); });
  for (let i = 0; i < 26; i++) osc('sine', [880, 1108.7, 1318.5, 1760][i % 4], TL[3] + 1.2 + i * .17, .5, [[.01, .022], [.48, 0]], hash(i) - .5);
  [440, 554.4, 659.3, 880, 1108.7].forEach((f, i) => { osc('sine', f, TL[7] + 1.3 + i * .09, 3, [[.02, .06], [2.9, 0]], i / 4 - .5); osc('sine', f, TL[9] + 1.6 + i * .09, 4, [[.02, .06], [3.9, 0]], .5 - i / 4); });
  const r = await X.startRendering(), n = r.length, ch = [r.getChannelData(0), r.getChannelData(1)]; for (const [t, len, v, pan, f] of hits) { const i0 = Math.max(0, Math.round(t * F)), m = Math.min(n - i0, Math.round(len * F)), q = Math.max(-1, Math.min(1, pan)), a = v * Math.cos((q + 1) * PI / 4) * 1.4, b = v * Math.sin((q + 1) * PI / 4) * 1.4; for (let i = 0; i < m; i++) { const y = f(i / F, i); ch[0][i0 + i] += y * a; ch[1][i0 + i] += y * b; } }
  const fade = F * 2.5; let pk = .01; for (let c = 0; c < 2; c++) for (const v of r.getChannelData(c)) pk = Math.max(pk, Math.abs(v));
  for (let c = 0; c < 2; c++) { const a = r.getChannelData(c); for (let i = 0; i < n; i++) a[i] *= .85 / pk; for (let i = 0; i < fade; i++) a[n - 1 - i] *= i / fade; } return r;
}
return { make, sound, TL, LEN, NAMES, HEX };
})();
