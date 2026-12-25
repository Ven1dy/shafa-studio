/* Анимация: фильм целиком, резка листов, сверление деталей, сборка. Кадр полностью задается временем, поэтому перемотка точная. */
window.Film = (() => {
const $ = i => document.getElementById(i), { f1, esc, col, GR } = Draw;
const HEX = { conf: 0xc4142b, mini: 0x2f7fd6, dow: 0xb87a10, hinge: 0x8a3bb5, run: 0x0d8f7a, scr: 0x6b5d54, an: 0x111111 };
let b, sheets, segs = [], chaps = [], total = 0, det = 0, time = 0, speed = 2, mspeed = 1, flat = false, playing = false, visible = false, last = 0, key = '', A = null, onCh = () => {};

/* ---------- шаги сборки ---------- */
const ROOM = [0, 0, 1500];
const STEPS = [
  { t: 'Модуль 2: каркас', s: 'Боковины, полка, перегородка, царги и крышка собираются в комнате на конфирматах 7x50.', add: { b2: [0, 0, 0, 500], p2: [0, 0, 500], per: [0, 0, 500], ca: [0, 0, -500], t2: [0, 500, 0] }, hold: [0, -1600, 2300], cam: [[2500, 1500, 4300], [824, 280, 1450]] },
  { t: 'Модуль 2: задняя стенка', s: 'ХДФ 3 мм крепится скобами через 100 мм к полке, крышке, боковинам и царгам.', add: { h2: [0, 0, -700] }, hold: [0, -1600, 2300], cam: [[2300, 1500, -900], [824, 280, 1350]] },
  { t: 'Модуль 2: на место', s: 'Поднять под крышку 2100 мм и закрепить к стене через две царги, 8 точек.', move: ['b2', 'p2', 'per', 'ca', 't2', 'h2'], cam: [[2300, 2300, 4600], [824, 1500, -300]] },
  { t: 'Модули 1 и 3: фасад и боковина ящиков', s: 'Боковина с двумя вырезами под петли притягивается к глухому фасаду саморезами 4x30.', add: { fix: [0, 0, 500], nak: [0, 0, -500] }, hold: ROOM, cam: [[2900, 2100, -900], [824, 950, 1400]] },
  { t: 'Модули 1 и 3: стойки, полки, крышки', s: 'Эксцентрики держат, шканты выставляют. Нижняя царга связывает низ стойки.', add: { sh: [0, 0, -500], mt: [0, 350, 0], cz: [0, 0, -500], st: [0, 0, -900] }, hold: ROOM, cam: [[3000, 2300, -1300], [824, 1050, 1300]] },
  { t: 'Модули 1 и 3: задняя стенка', s: 'ХДФ пристреливается скобами к торцам пяти полок, пока модуль стоит в комнате.', add: { h1: [1, 0, 0, 500] }, hold: ROOM, cam: [[-2500, 2100, 3700], [500, 1250, 1200]] },
  { t: 'Модули 1 и 3: на место', s: 'Поставить на опоры 6 мм, задвинуть и стянуть стойки с боковинами модуля 2.', move: ['fix', 'nak', 'sh', 'mt', 'cz', 'st', 'h1'], cam: [[2500, 1900, 4700], [824, 1150, 0]] },
  { t: 'Фальшпанель: каркас', s: 'Ребра между верхом и низом на конфирматах, планки по 100 мм.', add: { kf1: [0, 0, -400], kf2: [0, 0, -700], kf3: [0, 0, -500], kf4: [0, 0, -500] }, hold: [0, -2060, 1600], cam: [[2300, 1500, -300], [824, 330, 1500]] },
  { t: 'Фальшпанель: фасады', s: 'Четыре фасада притянуты планками изнутри, саморезы 4x30, по каркасу уголки.', add: { fal1: [0, 0, 600], fal2: [0, 0, 600] }, hold: [0, -2060, 1600], cam: [[2300, 1500, 4100], [824, 330, 1500]] },
  { t: 'Фальшпанель: на место', s: 'Поставить на крышки модулей, закрепить к ним и к боковым стенам.', move: ['kf1', 'kf2', 'kf3', 'kf4', 'fal1', 'fal2'], cam: [[2200, 2300, 4700], [824, 1500, 0]] },
  { t: 'Ящики: короба', s: 'Десять коробов 350 x 510 мм на конфирматах, дно вкладное.', add: { ds: [0, 0, 0, 0, 300], dp: [1, 0, 0, 350], db: [0, 250, 0] }, hold: ROOM, cam: [[2300, 2200, 4300], [824, 550, 1200]] },
  { t: 'Ящики: фасады', s: 'Фасад 525 x 173 мм крепится изнутри четырьмя саморезами 4x30.', add: { df: [-1, 0, 0, 300] }, hold: ROOM, cam: [[1500, 2300, 3900], [824, 550, 1200]] },
  { t: 'Ящики: на направляющие', s: 'Hettich KA 5632 длиной 350 мм, зазор 13 мм на сторону.', move: ['ds', 'dp', 'db', 'df'], via: 380, cam: [[900, 1900, 3400], [824, 600, -100]] },
  { t: 'Двери', s: 'По пять петель Blum 79B9550 на дверь, планка 3 мм в 21,5 мм от края глухого фасада.', add: { door: [0, 0, 800] }, cam: [[2300, 1700, 4300], [824, 1150, 0]] },
  { t: 'Стеновая панель', s: 'Три щита K537 на монтажном клее. Вырезы под розетки по месту.', add: { pr: [500, 0, 0], pc: [500, 0, 0], pl: [500, 0, 0] }, cam: [[3900, 1900, 3900], [300, 800, 1300]] },
  { t: 'Тумба: корпус', s: 'Эксцентрики и шканты, снаружи крепежа не видно.', add: { nt: [0, 250, 0], ns: [0, 0, 0, 0, 1], nb: [0, -200, 0], nz: [-250, 0, 0] }, hold: [650, 250, 0], cam: [[2100, 1300, 1500], [700, 650, 360]] },
  { t: 'Тумба: на стену', s: 'Три анкера через заднюю царгу и панель.', move: ['nt', 'ns', 'nb', 'nz'], cam: [[2000, 1200, 1700], [250, 450, 380]] },
  { t: 'Тумба: ящик', s: 'Направляющие 250 мм. Открывается только при закрытой левой двери.', add: { nds: [600, 0, 0], ndp: [600, 0, 0], ndb: [600, 0, 0], nf: [800, 0, 0] }, cam: [[1800, 1200, 1500], [250, 450, 380]] },
  { t: 'Готово', s: 'Проверить зазоры 3 / 2 / 3 мм, ход дверей и ящиков.', demo: 1, cam: [[2900, 1700, 5000], [700, 1150, 500]] }
];

function build() {
  segs = []; chaps = []; total = 0;
  const seg = (o, d) => { o.t0 = total; o.dur = d; segs.push(o); total += d; }, chap = (ph, t, x) => chaps.push(Object.assign({ ph, t, t0: total }, x));
  for (const k of WC.MK) sheets[k].forEach((s, i) => { chap(0, `${WC.MAT[k].short}, лист ${i + 1}`, { k, i }); const o = { ph: 0, k, i, s, ch: chaps.length - 1 };
    seg(Object.assign({ c: -1 }, o), .9); s.cuts.forEach((c, j) => seg(Object.assign({ c: j }, o), .28 + c.len / 2600)); seg(Object.assign({ c: s.cuts.length }, o), 1.4); });
  for (const v of b.variants.filter(v => v.holes.length)) { chap(1, `№${v.n} ${v.name}${v.tag ? ', ' + v.tag : ''}`, { v });
    const ord = v.holes.map((h, i) => [h, i]).sort((p, q) => (p[0].f === 2) - (q[0].f === 2) || !p[0].f - !q[0].f || (p[0].side || '').localeCompare(q[0].side || '') || p[0].kind.localeCompare(q[0].kind) || p[0].u - q[0].u || p[0].v - q[0].v);
    const o = { ph: 1, v, ord, ch: chaps.length - 1 }; seg(Object.assign({ c: -1 }, o), .9); ord.forEach((h, j) => { if (h[0].f === 2 && (!j || ord[j - 1][0].f !== 2)) seg(Object.assign({ c: j, flip: 1 }, o), .9); seg(Object.assign({ c: j }, o), .26); }); seg(Object.assign({ c: ord.length }, o), .7); }
  STEPS.forEach((s, i) => { chap(2, s.t, { i }); seg({ ph: 2, i, ch: chaps.length - 1 }, s.demo ? 8 : 5.2); });
  det = total; if (can()) Movie.NAMES.forEach((t, i) => { chap(3, t, { i }); seg({ ph: 3, i, ch: chaps.length - 1 }, Movie.TL[i + 1] - Movie.TL[i]); });
}
let gl = null; const can = () => { if (gl === null) { gl = false; try { gl = !!(window.THREE && THREE.OrbitControls && window.Movie && document.createElement('canvas').getContext('webgl')); } catch (e) {} } return gl; };
const inMv = () => det > 0 && time >= det && total > det, rng = () => inMv() ? [det, total] : [0, det];

/* ---------- 2D кадры ---------- */
const svg = (vb, h) => { $('fsvg').innerHTML = `<svg viewBox="${vb}" role="img" aria-label="Анимация">${h}</svg>`; return $('fsvg').firstChild; };
const cap = (t, s) => { const c = $('fcap'); c.children[0].textContent = t; c.children[1].textContent = s; };
const teeth = r => { let d = ''; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = a + .2; d += `${i ? 'L' : 'M'}${r * Math.cos(a)} ${r * Math.sin(a)}L${r * .86 * Math.cos(q)} ${r * .86 * Math.sin(q)}`; } return d + 'Z'; };
function cutFrame(g, u) {
  const s = g.s, m = WC.MAT[g.k], id = 'c' + g.k + g.i;
  if (key !== id) { key = id; svg(`-90 -90 ${m.L + 180} ${m.W + 490}`, Draw.sheet(s, g.k, { cuts: 0 }) + `<path id="fDone" fill="none" stroke="var(--red)" stroke-width="7"/><path id="fNow" fill="none" stroke="var(--red)" stroke-width="10"/><path id="fNext" fill="none" stroke="var(--red)" stroke-width="5" stroke-dasharray="34 22"/><g id="fSaw"><path d="${teeth(95)}" fill="#8d8a86" stroke="#241a15" stroke-width="5"/><circle r="26" fill="#241a15"/></g>`); }
  const n = Math.max(0, Math.min(g.c, s.cuts.length)), ln = (c, p) => `M${c.x} ${c.y}${c.v ? 'v' : 'h'}${c.len * p}`;
  $('fDone').setAttribute('d', s.cuts.slice(0, n).map(c => ln(c, 1)).join('')); const c = s.cuts[g.c], saw = $('fSaw');
  document.querySelectorAll('#fsvg g[data-i]').forEach(e => e.setAttribute('opacity', s.put[e.dataset.i].done <= n ? 1 : 0));
  if (c) { $('fNow').setAttribute('d', ln(c, u)); $('fNext').setAttribute('d', ln(c, 1)); saw.setAttribute('transform', `translate(${c.x + (c.v ? 0 : c.len * u)} ${c.y + (c.v ? c.len * u : 0)}) rotate(${time * 900 % 360})`); saw.setAttribute('opacity', 1); }
  else { $('fNow').setAttribute('d', ''); $('fNext').setAttribute('d', ''); saw.setAttribute('opacity', 0); }
  cutText(g, u);
}
function cutText(g) {
  const s = g.s, m = WC.MAT[g.k], n = Math.max(0, Math.min(g.c, s.cuts.length)), c = s.cuts[g.c], ready = s.put.filter(q => q.done <= n).length;
  cap(`${m.short}, лист ${g.i + 1}: ${c ? `рез ${n + 1} из ${s.cuts.length}` : n ? 'лист раскроен' : `лист ${m.L} x ${m.W}`}`, c ? `${c.trim ? 'Обрезка края' : c.v ? 'Поперек листа' : 'Вдоль листа'}, ${Math.round(c.len)} мм. Готово деталей: ${ready} из ${s.put.length}` : n ? `Деталей ${s.put.length}, занято ${Math.round(s.used * 100)} % листа` : `Пропил ${WC.KERF} мм, обрезка края ${WC.TRIM} мм`);
}
let dr = null;
function drillFrame(g, u) {
  if (g.flip) u = 0;
  const v = g.v, cur = g.ord[Math.max(0, Math.min(g.c, g.ord.length - 1))][0], face = cur.f === 2 ? 2 : 1, id = 'd' + v.key + face;
  if (key !== id) { key = id; dr = Draw.part(v, face, { bare: true, hide: true }); const [w, h] = dr.box, F = dr.F, H = Math.max(h + F * 5, w * .42);
    svg(`0 ${(h + F * 4 - H) / 2} ${w} ${H}`, dr.h + `<g id="fBit"><path id="fRod" stroke="#8d8a86"/><circle id="fRing" fill="none" stroke="var(--red)"/><path id="fX" stroke="var(--red)"/></g>`); }
  document.querySelectorAll('#fsvg g[data-h]').forEach(e => e.setAttribute('opacity', 0));
  g.ord.slice(0, Math.max(0, g.c + (u > .6 ? 1 : 0))).forEach(([, i]) => { const e = document.querySelector(`#fsvg g[data-h="${i}"]`); if (e) e.setAttribute('opacity', 1); });
  const bit = $('fBit'), F = dr.F, h = g.ord[g.c] && g.ord[g.c][0];
  if (h) { const pr = g.c > 0 ? g.ord[g.c - 1][0] : h, k = Math.min(1, u / .45), e = k * k * (3 - 2 * k), px = q => [dr.X(q.u), dr.Y(q.v)], [x1, y1] = px(pr), [x2, y2] = px(h), x = x1 + (x2 - x1) * e, y = y1 + (y2 - y1) * e, r = Math.max(h.d / 2, F * .3) + F * .5, q = Math.max(0, (u - .45) / .55), s = h.f ? null : { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side];
    bit.setAttribute('opacity', 1); $('fRing').setAttribute('r', r); $('fRing').setAttribute('stroke-width', F * .16); $('fX').setAttribute('stroke-width', F * .12); $('fX').setAttribute('d', `M${-r * 1.5} 0H${r * 1.5}M0 ${-r * 1.5}V${r * 1.5}`); $('fRing').parentNode.setAttribute('transform', `translate(${x} ${y})`);
    const rod = $('fRod'); if (s) { const dep = h.t * Math.sin(Math.PI * Math.min(1, q)), sy = -s[1]; rod.setAttribute('d', `M${s[0] * dep} ${sy * dep}L${s[0] * (dep - F * 3.6)} ${sy * (dep - F * 3.6)}`); rod.setAttribute('stroke-width', Math.max(h.d, F * .4)); } else rod.setAttribute('d', ''); }
  else bit.setAttribute('opacity', 0);
  drillText(g);
}
function drillText(g) {
  const v = g.v, h = g.ord[g.c] && g.ord[g.c][0], face = (h || g.ord[g.ord.length - 1][0]).f === 2 ? 2 : 1, K = h && WC.KIND[h.kind];
  cap(`№${v.n} ${v.name}${v.tag ? ', ' + v.tag : ''}${face === 2 ? ' (оборот)' : ''}`, h ? `${K.n}: Ø${f1(h.d)} x ${h.thru ? 'насквозь' : f1(h.t)}, X ${f1(face === 2 ? v.L - h.u : h.u)}, Y ${f1(h.v)}. Отверстие ${g.c + 1} из ${g.ord.length}` : `${f1(v.L)} x ${f1(v.W)} мм, отверстий ${v.holes.length}, таких деталей ${v.qty}`);
}

/* ---------- 3D сборка ---------- */
function make3d() {
  const st = $('f3d'), T3 = window.THREE; let R; if (!T3) return null; try { R = new T3.WebGLRenderer({ antialias: true }); } catch (e) { return null; }
  st.append(R.domElement); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T3.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  const S = new T3.Scene(), C = new T3.PerspectiveCamera(38, 1, 50, 30000), O = new T3.OrbitControls(C, R.domElement); O.enableDamping = false; O.minDistance = 300; O.maxDistance = 16000;
  const M = Mats.make(R, () => { if (!playing) out(); }), LT = Mats.setup(R, S, M, 4200), DS = FX.dissolve(M), SD = FX.studio(S, 13000), P = FX.points(7000); S.add(P.m);
  const lamp = new T3.PointLight(0xffc58a, 0, 6500, 1.4), lamp2 = new T3.PointLight(0xffb877, 0, 2600, 1.6), night = new T3.Color(FX.BG), day = {}; let dayBg = new T3.Color(0xd8d4cc), kd = 0, busy = false; lamp.position.set(1750, 2380, 1900); lamp2.position.set(380, 980, 560); S.add(lamp, lamp2); for (const k in M) if (M[k].isMaterial) day[k] = M[k].envMapIntensity;
  // настроение: d - комната растворена, ev - вечерний свет
  function mood(d, ev, rim, env) { kd = d; DS.set(rm, d); SD.light(d * (rim === undefined ? 1 : rim)); env = env || 1; LT.sun.intensity = .3 - .27 * ev; LT.hemi.intensity = .2 - .15 * ev; lamp.intensity = .62 * ev; lamp2.intensity = .5 * ev; for (const k in day) { M[k].envMapIntensity = day[k] * (1 - .78 * ev) * env; if (DS.mats.includes(k)) DS.M[k].envMapIntensity = M[k].envMapIntensity; } S.background = dayBg.clone().lerp(night, FX.ez(d)); }
  function shadow(w) { const c = LT.sun.shadow.camera; if (c.right === w) return; Object.assign(c, { left: -w, right: w, top: w, bottom: -w }); c.updateProjectionMatrix(); }
  const ln = new T3.LineBasicMaterial({ color: 0x1c1512, transparent: true, opacity: .45 }), FM = {}; for (const k in HEX) FM[k] = new T3.MeshLambertMaterial({ color: HEX[k], emissive: HEX[k], emissiveIntensity: .55 });
  const root = new T3.Group(), pins = new T3.Group(); S.add(root, pins); let ms = [], pm = [], user = false, stepWas = -1, rm = { all: new T3.Group(), furn: new T3.Group() }, rel = null, mv = null;
  O.addEventListener('start', () => user = true); O.addEventListener('change', () => { if (!playing && !busy) out(); });
  function out() { FX.render(R, S, C, { st: SD, k: kd, g: K.gs, hide: [rm.all, P.m], mirror: $('fstage').clientWidth > 620 || K.hq }); }
  // камера: сама ведет кадр, пока ее не повернули рукой; на следующей сцене плавно возвращается
  function look(ps, tg, key) { if (stepWas !== key) { rel = user && stepWas !== -1 ? { p: C.position.clone(), t: O.target.clone(), s: performance.now() } : null; user = false; stepWas = key; } if (user) return; const k = C.aspect < 1.2 ? Math.min(1.9, 1.3 / C.aspect) : 1; ps.sub(tg).multiplyScalar(k).add(tg); if (rel) { const e = 1 - FX.ez((performance.now() - rel.s) / 900); if (e > 0) { ps.lerp(rel.p, e); tg.lerp(rel.t, e); } else rel = null; } C.position.copy(ps); O.target.copy(tg); O.update(); }
  const K = { M, S, C, R, SD, P, root, pins, STEPS, mood, shadow, look, gs: [root, pins], get b() { return b; }, get sheets() { return sheets; }, get ms() { return ms; }, get pm() { return pm; } };
  const byId = {};
  function load() {
    ms.forEach(m => { m.geometry.dispose(); root.remove(m); }); pm.forEach(m => { m.geometry.dispose(); pins.remove(m); }); ms = []; pm = []; S.remove(rm.all); stepWas = -1;
    const cnt = {};
    for (const q of b.parts) { const { g, c } = Mats.geo(q), m = new T3.Mesh(g, M[q.mat]); m.castShadow = m.receiveShadow = true; m.add(new T3.LineSegments(new T3.EdgesGeometry(g), ln));
      const u = { q, c, add: STEPS.findIndex(s => s.add && s.add[q.code]), mv: STEPS.findIndex(s => s.move && s.move.includes(q.code)) };
      const f = STEPS[u.add].add[q.code], sg = u.c[0] > b.W / 2 ? 1 : -1, tm = q.layer === 'tumba', zc = tm ? 364 : -304;
      u.from = f.length > 3 ? [f[3] * (q.code === 'dp' ? (q.box[0] + 9 > (q.side ? b.W - 207 : 207) ? 1 : -1) : q.code === 'df' ? -sg : sg), f[1], f[4] === 1 ? Math.sign(u.c[2] - zc) * 250 : f[4] ? Math.sign(u.c[2] - zc) * f[4] : f[2]] : f;
      u.k = cnt[u.add] = (cnt[u.add] || 0) + 1; m.userData = u; byId[q.id] = u; ms.push(m); root.add(m); }
    ms.forEach(m => m.userData.n = cnt[m.userData.add]);
    const code = i => byId[i].q.code, find = c => STEPS.findIndex(s => s.move && s.move.includes(c));
    for (const j of b.joints) { const a = byId[j.a], c = byId[j.b]; let s = Math.max(a.add, c.add); const ca = code(j.a), cb = code(j.b);
      if (j.kind === 'anchor') s = find(ca); else if (ca === 'st' && cb === 'b2') s = find('st'); else if (ca === 'kf1' && cb === 'mt') s = find('kf1'); else if (j.kind === 'runner') s = ca === 'ns' ? STEPS.findIndex(q => q.add && q.add.nds) : find('ds');
      const gk = { conf: 'conf', mini: 'mini', dow: 'dow', screw: 'scr', hinge: 'hinge', runner: 'run', anchor: 'an' }[j.kind], rn = j.kind === 'runner', hg = j.kind === 'hinge', g = rn ? new T3.BoxGeometry(ca === 'ns' ? 250 : 350, 46, 12) : hg ? new T3.BoxGeometry(70, 55, 20) : new T3.CylinderGeometry(6, 6, j.len, 10), m = new T3.Mesh(g, FM[gk]);
      if (!rn && !hg) { if (j.ax === 'x') m.rotation.z = Math.PI / 2; if (j.ax === 'd') m.rotation.x = Math.PI / 2; }
      const A3 = { x: 0, y: 1, d: 2 }[j.ax], sgn = A3 === 2 ? -1 : 1, p = [j.pt[0], j.pt[1], -j.pt[2]]; if (hg) p[2] -= 12; else if (rn) p[2] -= 6.5; else p[A3] += sgn * j.dir * j.len / 2;
      const f = [0, 0, 0]; f[rn ? 0 : A3] = rn ? (byId[j.a].q.side && ca !== 'ns' ? -300 : 300) : hg ? 0 : -sgn * j.dir * 160; if (hg) f[2] = 0; m.userData = { s, a, p, f }; pm.push(m); pins.add(m); }
    rm = Mats.room(b, DS.M); S.add(rm.all); if (!mv) { mv = Movie.make(K); K.gs.push(mv.lab, mv.one); } mv.load();
  }
  const ez = FX.ez, V3 = a => new T3.Vector3(...a);
  const wrap = f => { busy = true; P.begin(); const o = f(); C.updateMatrixWorld(); P.end(R, C); out(); busy = false; return o; };
  function off(u, i, p) { // смещение детали на шаге i, доля p
    const h = STEPS[u.add].hold || [0, 0, 0]; if (u.add === i) { const st = u.n > 1 ? (u.k - 1) / u.n * .3 : 0, e = 1 - ez((p - st) / .3); return h.map((v, k) => v + u.from[k] * e); }
    if (u.mv < 0 || u.mv > i) return h; if (u.mv < i) return [0, 0, 0];
    const via = STEPS[i].via, e = ez(p / .6); if (!via) return h.map(v => v * (1 - e)); const x = via * (u.q.side ? -1 : 1), e1 = ez(p / .15), e2 = ez((p - .15) / .3), e3 = ez((p - .45) / .2); return [x * e1 * (1 - e3), h[1] * (1 - e2), h[2] * (1 - e2)];
  }
  const frame = (i, p) => wrap(() => {
    mv.lab.visible = mv.one.visible = false; root.visible = pins.visible = true; mood(0, 0); rm.furn.visible = false; shadow(4200);
    for (const m of ms) { const u = m.userData; m.scale.set(1, 1, 1); m.visible = u.add <= i; if (!m.visible) continue; const o = off(u, i, p); let x = u.c[0] + o[0], y = u.c[1] + o[1], z = u.c[2] + o[2], a = 0; const mv = u.q.move;
      if (STEPS[i].demo && mv && mv.id !== 'n') { const dk = ez(p / .22) * (1 - ez((p - .78) / .2)), wk = ez((p - .24) / .2) * (1 - ez((p - .56) / .2)); if (mv.t === 'door') { a = -mv.dir * dk * 1.6; const dx = u.c[0] - mv.px; x = mv.px + dx * Math.cos(a) + u.c[2] * Math.sin(a); z = -dx * Math.sin(a) + u.c[2] * Math.cos(a); } else x += mv.dir * 300 * wk; }
      m.position.set(x, y, z); m.rotation.y = a; }
    for (const m of pm) { const u = m.userData; m.visible = u.s === i && p > .58 && p < .985; if (!m.visible) continue; const e = 1 - ez((p - .58) / .24), o = off(u.a, i, p); m.position.set(u.p[0] + o[0] + u.f[0] * e, u.p[1] + o[1] + u.f[1] * e, u.p[2] + o[2] + u.f[2] * e); }
    const c = STEPS[i].cam, q = STEPS[i - 1] ? STEPS[i - 1].cam : c, e = ez(p / .22); look(V3(q[0]).lerp(V3(c[0]), e), V3(q[1]).lerp(V3(c[1]), e), i);
  });
  const size = () => { const w = $('fstage').clientWidth, h = $('fstage').clientHeight; if (!w || !h) return; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); render(); }, ro = new ResizeObserver(size);
  const bg = () => { dayBg = new T3.Color(getComputedStyle($('stage')).backgroundColor); }; bg(); new MutationObserver(() => { bg(); render(); }).observe(document.documentElement, { attributes: true }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { bg(); render(); });
  const shot = (i, w, h) => { const pr = R.getPixelRatio(), as = C.aspect, bgw = dayBg, u0 = user; user = false; stepWas = -1; dayBg = new T3.Color(0xd8d4cc); R.setPixelRatio(1); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); frame(i, STEPS[i].demo ? .5 : STEPS[i].via ? .97 : .9); const u = R.domElement.toDataURL('image/jpeg', .88); dayBg = bgw; R.setPixelRatio(pr); C.aspect = as; C.updateProjectionMatrix(); user = u0; stepWas = -1; return u; };
  load(); return { shot, frame, load, movie: t => wrap(() => { rm.furn.visible = true; return mv.frame(t); }), cut: (g, u) => wrap(() => mv.cut(g, u, time)), drill: (g, u) => wrap(() => mv.drill(g, u, time)), get marks() { return mv.marks; },
    // кадр фильма для записи в файл
    grab(t, w, h) { if (!K.hq) { K.hq = 1; ro.disconnect(); R.setPixelRatio(1); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); } user = false; const cap = wrap(() => { rm.furn.visible = true; return mv.frame(t); }); return { c: R.domElement, cap }; }, start() { ro.observe($('fstage')); size(); } };
}

/* ---------- плеер ---------- */
const segAt = t => { let a = 0, z = segs.length - 1; while (a < z) { const m = (a + z + 1) >> 1; if (segs[m].t0 <= t) a = m; else z = m - 1; } return segs[a]; };
let chWas = -1;
let bigWas = '';
function big(a) { const e = $('fbig'), [x, y, n, k] = a, o = e.lastElementChild, d = e.firstElementChild; if (bigWas !== x) { bigWas = x; d.children[0].textContent = x; if (!calm.matches && playing) d.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); } if (d.children[1].textContent !== y) d.children[1].textContent = y; o.hidden = n === undefined; if (n !== undefined) { o.firstChild.textContent = n; o.lastChild.textContent = k; } }
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function render() {
  if (!visible || !segs.length) return; const g = segAt(time), u = Math.max(0, Math.min(1, (time - g.t0) / g.dur)), m = g.ph === 3, d3 = g.ph > 1 || !flat && can();
  if (d3 && A === null) A = make3d() || false; const v3 = d3 && A;
  $('fstage').classList.toggle('dark', !!v3 && g.ph !== 2); $('fsvg').hidden = d3; $('f3d').hidden = !v3; $('fcap').hidden = m; $('fbig').hidden = !m; $('fFlat').hidden = g.ph > 1 || !can(); $('fSnd').hidden = !m || !window.OfflineAudioContext;
  $('fStart').hidden = !m || playing || time > det + .1 && time < total - .1;
  if (A && !A.on && d3) { A.on = 1; A.start(); return; }
  if (g.ph === 0) { if (v3) { cutText(g, u); A.cut(g, u); } else cutFrame(g, u); } else if (g.ph === 1) { if (v3) { drillText(g); A.drill(g, u); } else drillFrame(g, u); } else if (m) big(A.movie(time - det)); else { if (A) A.frame(g.i, u); cap(`${g.i + 1}. ${STEPS[g.i].t}`, A ? STEPS[g.i].s : STEPS[g.i].s + ' (3D в этом браузере недоступно)'); }
  const [r0, r1] = rng(); $('fBar').value = (time - r0) / (r1 - r0) * 1000; if (chWas !== g.ch) { chWas = g.ch; const same = chaps.filter(c => c.ph === g.ph); $('fPos').textContent = `${['Лист', 'Деталь', 'Шаг', 'Сцена'][g.ph]} ${same.indexOf(chaps[g.ch]) + 1} из ${same.length}`; onCh(g.ch); }
}
/* звук фильма: включается кнопкой, идет только на обычной скорости */
const snd = { on: false, ctx: null, buf: null, src: null, t0: 0, b0: 0 };
function mute() { if (snd.src) { try { snd.src.stop(); } catch (e) {} snd.src = null; } }
function tune() { mute(); if (!snd.on || !snd.buf || !playing || !inMv() || mspeed !== 1) return; const s = snd.ctx.createBufferSource(); s.buffer = snd.buf; s.connect(snd.ctx.destination); snd.t0 = snd.ctx.currentTime + .03; snd.b0 = time - det; s.start(snd.t0, snd.b0); snd.src = s; }
async function sound(on) { snd.on = on; if (!on) { tune(); return; } snd.ctx = snd.ctx || new (window.AudioContext || window.webkitAudioContext)(); snd.ctx.resume(); if (!snd.buf && A) snd.buf = await Movie.sound(A.marks); tune(); }
let raf = 0;
function tick(now) { raf = 0; if (!playing || !visible) return; const [, r1] = rng(), mv = inMv(); if (snd.src) time = Math.min(r1 - .001, det + snd.b0 + Math.max(0, snd.ctx.currentTime - snd.t0)); else time = Math.min(r1 - .001, time + Math.max(0, Math.min(.1, (now - last) / 1000)) * (mv ? mspeed : speed)); last = now; const end = time >= r1 - .01; if (end) play(false); render(); if (!end && !raf) raf = requestAnimationFrame(tick); }
function play(on) { const [r0, r1] = rng(); if (on && time >= r1 - .02) time = r0; playing = on; $('fPlay').textContent = on ? 'Пауза' : 'Пуск'; tune(); if (on) { last = performance.now(); if (!raf) raf = requestAnimationFrame(tick); } render(); }
const seek = t => { time = Math.max(0, Math.min(total - .001, t)); render(); tune(); };
return { STEPS, shot(i, w, h) { if (A === null) A = make3d() || false; return A ? A.shot(i, w, h) : ''; }, set(m, s) { const f = !b, mv = f || inMv(), k = f ? 0 : time - (mv ? det : 0); b = m; sheets = s; build(); key = ''; chWas = -1; time = Math.min(total - .001, (mv && total > det ? det : 0) + k); snd.buf = null; mute(); if (A) A.load(); render(); }, show(v) { visible = v; if (!v) { if (playing) play(false); } else if (playing) play(true); else render(); }, play, seek, get playing() { return playing; }, get time() { return time; }, get total() { return total; }, get range() { return rng(); }, get movie() { return inMv(); }, get rate() { return inMv() ? mspeed : speed; }, sound, get ready() { return can(); }, flat(v) { flat = v; key = ''; render(); }, grab(t, w, h) { if (A === null) A = make3d() || false; return A.grab(t, w, h); }, marks: () => A && A.marks, get chaps() { return chaps; }, get cur() { return chWas; },
  chap(i) { if (chaps[i]) seek(chaps[i].t0 + .001); }, step(d) { const g = segAt(time); const n = g.ch + d; this.chap(d < 0 && time - chaps[g.ch].t0 > 1.2 || !chaps[n] || (chaps[n].ph === 3) !== (g.ph === 3) ? g.ch : n); }, speed(v) { if (inMv()) mspeed = v; else speed = v; tune(); }, on(f) { onCh = f; } };
})();
