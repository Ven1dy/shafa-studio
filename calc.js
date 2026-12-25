/* Расчет для цеха: детали = модель + задняя стенка + поправки под петли, стыки, отверстия, раскрой с порядком резов.
   Модель (model.js) не меняется. Оси те же: x вдоль фасада, y вверх, d вглубь ниши. Все в мм. */
(function (root) {
const M = typeof module !== 'undefined' ? require('./model.js') : root.WM, T = 18, KERF = 4, TRIM = 10;
const r1 = v => Math.round(v * 10) / 10;
const MAT = Object.assign({}, M.MAT, { H: { name: 'ХДФ 3 мм в тон антрацита', use: 'задняя стенка', short: 'ХДФ 3 мм', grain: false, L: 2800, W: 2070 } });
const MK = ['F', 'B', 'D', 'H'];

/* Петля Blum 79B9550, планка 173H7130 (каталог 2022/2023, с. 95 и 146); направляющая Hettich KA 5632/350 (MS 10924) */
const HINGE = { TB: 5, cup: 35, cupDepth: 13, sx: 9.5, sy: 22.5, plate: 21.5, py: 16, deep: 23, y: [196, 596, 1128, 1549, 1962] };
const RUN = { cab: [37, 133, 197], rear: 346.3, rearDy: -14.5, box: [37, 165, 266.5] };
const NOTCH = { w: 75, h: 80 };
/* Полки модулей 1 и 3. bad: где низ полки стоять не может. Петля: 40 мм от центра до пласти полки; винт стяжки с модулем 2: 20 мм под отвертку */
const SHELF = { fix: 1010, top: 2082, gap: 120, min: 2, max: 5,
  bad: [...HINGE.y.filter(y => y > 1010).map(y => [y - 40 - T, y + 40, 'петля']), ...[1700, 1900, 2040].map(y => [y - 20 - T, y + 20, 'винт стяжки'])].sort((a, b) => a[0] - b[0]),
  // ближайшее допустимое место для полки i в списке l; null, если между соседями его нет
  fit(l, i, y) { const lo = (i ? l[i - 1] : this.fix) + T + this.gap, hi = (i < l.length - 1 ? l[i + 1] : this.top) - T - this.gap, ok = v => v >= lo && v <= hi && !this.bad.some(b => v > b[0] && v < b[1]);
    y = Math.round(Math.max(lo, Math.min(hi, y))); if (hi < lo) return null; if (ok(y)) return y; const c = [lo, hi, ...this.bad.flatMap(b => [b[0], b[1]])].filter(ok).sort((a, b) => Math.abs(a - y) - Math.abs(b - y)); return c.length ? c[0] : null; },
  // новая полка в проеме над полкой i (-1: над нижней)
  add(l, i) { if (l.length >= this.max) return null; const a = i < 0 ? this.fix : l[i], z = i < l.length - 1 ? l[i + 1] : this.top, n = l.slice(); n.splice(i + 1, 0, 0); const y = this.fit(n, i + 1, (a + T + z) / 2 - T / 2); if (y === null) return null; n[i + 1] = y; return n; },
  valid(l) { return Array.isArray(l) && l.length >= this.min && l.length <= this.max && l.every((y, i) => Number.isInteger(y) && this.fit(l, i, y) === y); } };

/* Виды отверстий: d диаметр, t глубина (0 = насквозь) */
const KIND = {
  kt: { d: 7, t: 0, n: 'Конфирмат, проход', s: 'сквозное, зенковка 10' },
  ke: { d: 5, t: 36, n: 'Конфирмат, торец', s: 'в торец' },
  eb: { d: 5, t: 12, n: 'Шток эксцентрика', s: 'в пласть' },
  ee: { d: 8, t: 34, n: 'Канал штока', s: 'в торец' },
  eh: { d: 15, t: 14, n: 'Корпус эксцентрика', s: 'в пласть, центр 34 мм от торца' },
  df: { d: 8, t: 12, n: 'Шкант, пласть', s: 'в пласть' },
  de: { d: 8, t: 20, n: 'Шкант, торец', s: 'в торец' },
  sc: { d: 4.5, t: 0, n: 'Саморез, проход', s: 'сквозное' },
  hc: { d: 35, t: 13, n: 'Чашка петли', s: 'центр 22,5 мм от края двери' },
  hs: { d: 2.5, t: 10, n: 'Саморезы чашки', s: 'наколка под 3,5x15' },
  hp: { d: 2.5, t: 12, n: 'Планка петли', s: '21,5 мм от края фасада' },
  rc: { d: 5, t: 13, n: 'Направляющая, корпус', s: 'евровинт 6x14' },
  rr: { d: 3, t: 12, n: 'Направляющая, заднее', s: 'саморез 4x14' },
  rb: { d: 3, t: 12, n: 'Направляющая, ящик', s: 'саморез 4x14' },
  an: { d: 8, t: 0, n: 'Крепление к стене', s: 'сквозное под дюбель' }
};

function build(p) {
  p = Object.assign({ niche: 1650, H: 2697, P: 694, S: [M.SH0, M.SH0] }, p);
  const W = p.niche - 2, m = M.build({ W, Wb: W, H: p.H, P: p.P, S: p.S }), parts = m.parts.map(q => Object.assign({}, q, { box: q.box.slice(), holes: [], cutouts: [] }));
  const by = c => parts.filter(q => q.code === c);
  const sideOf = q => q.box[0] + q.box[3] / 2 > W / 2 ? 1 : 0;

  // фасады ящиков: лицо петли доходит до d = 18 + 23 = 41, фасад начинаем с 45
  for (const q of by('df')) { q.box[2] = 45; q.box[5] = 525; q.L = 525; q.note = 'на 7 мм уже чертежа: место под петлю двери'; }
  for (const q of by('nak')) q.note = '2 выреза 75 x 80 мм под петли; 2 мм - к проходу';
  const add = (code, name, mat, ax, e, box, o) => { const dim = { x: box[3], y: box[4], d: box[5] }; const q = Object.assign({ code, name, mat, L: dim[ax[0]], Wd: dim[ax[1]], ax, e: e.split(','), box, layer: 'korpus', note: '', holes: [], cutouts: [], extra: true }, o); parts.push(q); return q; };
  for (const s of [0, 1]) {
    add('cz', 'Царга нижняя модуля', 'B', 'dy', 'A0,A0,,', [s ? W - 28 : 10, 6, 36, T, 100, 536], { note: 'добавлена: связывает низ стойки, на чертеже нет' });
    add('h1', 'Задняя стенка модуля', 'H', 'yd', ',,,', [s ? W - 10 : 7, 1010, 19, 3, 1070, 552], { layer: 'back', note: 'скобами к торцам полок' });
  }
  add('h2', 'Задняя стенка модуля 2', 'H', 'xy', ',,,', [2, 1626, 1120, W - 4, 472, 3], { layer: 'back', note: 'скобами к полке, крышке, боковинам и царгам' });

  // строки деталировки
  const rows = [], idx = {};
  parts.forEach((q, i) => {
    q.id = i;
    if (!(q.code in idx)) { idx[q.code] = rows.length; const t = q.e.map(k => M.EDGE[k].t);
      rows.push({ n: rows.length + 1, code: q.code, name: q.name, mat: q.mat, L: r1(q.L), W: r1(q.Wd), qty: 0, e: q.e, note: q.note, cL: r1(q.L - t[2] - t[3]), cW: r1(q.Wd - t[0] - t[1]) }); }
    rows[idx[q.code]].qty++; q.n = rows[idx[q.code]].n;
    const s = sideOf(q); q.side = s;
    q.e0 = { st: 1 - s, nak: 1 - s, mt: 1 - s, sh: 1 - s, ds: 1, dp: 1, nds: 1, ndp: 1, nt: 1, nb: 1 }[q.code] || 0; // сторона первой кромки: 1 = дальняя по ширине
  });

  // ---------- сверление
  const A = { x: 0, y: 1, d: 2 }, joints = [], errs = [];
  const drill = (q, pt, ax, dir, kind) => {
    const b = q.box, k = KIND[kind], tax = ['x', 'y', 'd'].find(a => !q.ax.includes(a)), th = b[A[tax] + 3], start = dir > 0 ? b[A[ax]] : b[A[ax]] + b[A[ax] + 3];
    if (Math.abs(pt[A[ax]] - start) > .05) errs.push(`${q.name}: ${kind} не на поверхности (${pt.map(r1)})`);
    for (const a of ['x', 'y', 'd']) if (a !== ax && (pt[A[a]] < b[A[a]] + k.d / 2 || pt[A[a]] > b[A[a]] + b[A[a] + 3] - k.d / 2)) errs.push(`${q.name}: ${kind} за краем по ${a} (${pt.map(r1)})`);
    // лицо F1: длина вправо, ширина вверх, без зеркала
    const even = ['xyd', 'ydx', 'dxy'].includes(q.ax + tax), u = pt[A[q.ax[0]]] - b[A[q.ax[0]]], v = pt[A[q.ax[1]]] - b[A[q.ax[1]]];
    const h = { kind, d: k.d, t: k.t || th };
    if (ax === tax) Object.assign(h, { f: (dir > 0) === even ? 1 : 2, u: r1(u), v: r1(v), thru: !k.t });
    else if (ax === q.ax[0]) Object.assign(h, { f: 0, side: dir > 0 ? 'u0' : 'u1', u: dir > 0 ? 0 : r1(q.L), v: r1(v) });
    else Object.assign(h, { f: 0, side: dir > 0 ? 'v0' : 'v1', u: r1(u), v: dir > 0 ? 0 : r1(q.Wd) });
    if (h.f && Math.min(u, v, q.L - u, q.Wd - v) - k.d / 2 < 4) errs.push(`${q.name}: ${kind} у самого края, до кромки ${r1(Math.min(u, v, q.L - u, q.Wd - v) - k.d / 2)} мм`);
    if (h.f && !h.thru && h.t > th - 3) errs.push(`${q.name}: ${kind} глубже ${th - 3} мм`);
    q.holes.push(h);
  };
  const mv = (pt, ax, v) => { const r = pt.slice(); r[A[ax]] += v; return r; };
  const J = (kind, pt, ax, dir, len, a, b) => joints.push({ kind, pt, ax, dir, len, a: a.id, b: b ? b.id : a.id });
  // конфирмат: pt на внешней пласти Q, идет по dir в торец P
  const conf = (Q, P, pt, ax, dir) => { drill(Q, pt, ax, dir, 'kt'); drill(P, mv(pt, ax, dir * T), ax, dir, 'ke'); J('conf', pt, ax, dir, 50, Q, P); };
  // эксцентрик: pt в плоскости стыка, dir внутрь P, корпус со стороны hs по оси hax
  const mini = (Q, P, pt, ax, dir, hax, hs) => { drill(Q, pt, ax, -dir, 'eb'); drill(P, pt, ax, dir, 'ee'); const c = mv(pt, ax, dir * 34), b = P.box; c[A[hax]] = hs > 0 ? b[A[hax]] + b[A[hax] + 3] : b[A[hax]]; drill(P, c, hax, -hs, 'eh'); J('mini', pt, ax, dir, 34, Q, P); };
  const dow = (Q, P, pt, ax, dir) => { drill(Q, pt, ax, -dir, 'df'); drill(P, pt, ax, dir, 'de'); J('dow', mv(pt, ax, -dir * 11), ax, dir, 30, Q, P); };
  const screw = (Q, P, pt, ax, dir) => { drill(Q, pt, ax, dir, 'sc'); J('screw', pt, ax, dir, 30, Q, P); };
  const anchor = (Q, pt, ax, dir) => { drill(Q, pt, ax, dir, 'an'); J('anchor', pt, ax, dir, 60, Q); };

  for (const s of [0, 1]) {
    const X = x => s ? W - x : x, sg = s ? -1 : 1, on = c => by(c).filter(q => q.side === s);
    const fix = on('fix')[0], st = on('st')[0], nak = on('nak')[0], mt = on('mt')[0], cz = on('cz')[0], door = on('door')[0], b2 = on('b2')[0];
    for (const q of [...on('sh'), mt]) { const y = q.box[1] + 9;
      const top = q === mt; // верх фасада на 2 мм ниже крышки: к фасаду крышка идет на уголках
      for (const x of [60, 340]) { if (!top) mini(fix, q, [X(x), y, 18], 'd', 1, 'y', -1); mini(st, q, [X(x), y, 572], 'd', -1, 'y', -1); }
      if (!top) dow(fix, q, [X(200), y, 18], 'd', 1); dow(st, q, [X(200), y, 572], 'd', -1); }
    for (const x of [40, 300]) for (const y of [40, 396, 740, 980]) screw(nak, fix, [X(x), y, 36], 'd', -1);
    for (const y of [31, 81]) { mini(nak, cz, [X(19), y, 36], 'd', 1, 'x', sg); mini(st, cz, [X(19), y, 572], 'd', -1, 'x', sg); }
    // петли
    for (const y of HINGE.y) {
      const e = X(403), cx = e + sg * (HINGE.TB + 17.5);
      drill(door, [cx, y, 18], 'd', -1, 'hc'); for (const k of [-1, 1]) { drill(door, [cx + sg * HINGE.sx, y + k * HINGE.sy, 18], 'd', -1, 'hs'); drill(fix, [X(400 - HINGE.plate), y + k * HINGE.py, 18], 'd', -1, 'hp'); }
      J('hinge', [X(400), y, 18], 'x', sg, 60, fix, door);
      if (y < 1010) nak.cutouts.push({ u: y - NOTCH.h / 2 - 6, v: s ? 0 : 400 - NOTCH.w, w: NOTCH.h, h: NOTCH.w });
    }
    // ящики
    for (let i = 0; i < 5; i++) {
      const D = parts.filter(q => q.move && q.move.id === 's' + s + i), c = 90 + 200 * i, y0 = 20 + 200 * i, F = k => D.filter(q => q.code === k);
      const [d1, d2] = F('ds').sort((a, b) => a.box[2] - b.box[2]), [pf, pb] = F('dp').sort((a, b) => sg * (b.box[0] - a.box[0])), db = F('db')[0], df = F('df')[0];
      for (const x of RUN.cab) { drill(nak, [X(382 - x), c, 36], 'd', -1, 'rc'); drill(st, [X(382 - x), c, 572], 'd', 1, 'rc'); }
      drill(nak, [X(382 - RUN.rear), c + RUN.rearDy, 36], 'd', -1, 'rr'); drill(st, [X(382 - RUN.rear), c + RUN.rearDy, 572], 'd', 1, 'rr');
      for (const x of RUN.box) { drill(d1, [X(382 - x), c, 49], 'd', 1, 'rb'); drill(d2, [X(382 - x), c, 559], 'd', -1, 'rb'); }
      J('runner', [X(207), c, 36], 'd', 1, 13, nak, d1); J('runner', [X(207), c, 559], 'd', 1, 13, st, d2);
      for (const [q, d, dr] of [[d1, 49, 1], [d2, 559, -1]]) { for (const h of [30, 115]) { conf(q, pf, [X(373), y0 + h, d], 'd', dr); conf(q, pb, [X(41), y0 + h, d], 'd', dr); } for (const x of [130, 290]) conf(q, db, [X(x), y0 + 9, d], 'd', dr); }
      for (const d of [167, 441]) { conf(pf, db, [X(382), y0 + 9, d], 'x', -sg); conf(pb, db, [X(32), y0 + 9, d], 'x', sg); }
      for (const d of [130, 478]) for (const h of [50, 110]) screw(pf, df, [X(364), y0 + h, d], 'x', sg);
    }
    // стойка к навесной боковине модуля 2
    for (const y of [1700, 1900, 2040]) conf(st, b2, [X(9), y, 572], 'd', 1);
  }
  // модуль 2
  const t2 = by('t2')[0], p2 = by('p2')[0], per = by('per')[0], [c1, c2] = by('ca'), bL = by('b2')[0], bR = by('b2')[1], mid = W / 2;
  for (const [q, x, o, dr] of [[bL, 9, 0, 1], [bR, W - 9, W, -1]]) {
    for (const d of [690, 1020]) conf(t2, q, [x, 2100, d], 'y', -1);
    for (const d of [640, 855, 1060]) conf(q, p2, [o, 1833, d], 'x', dr);
    for (const [c, ys] of [[c1, [2022, 2062]], [c2, [1764, 1804]]]) for (const y of ys) conf(q, c, [o, y, 1111], 'x', dr);
  }
  for (const d of [690, 1000]) { conf(t2, per, [mid, 2100, d], 'y', -1); conf(p2, per, [mid, 1824, d], 'y', 1); }
  for (const x of [300, W - 300]) { conf(t2, c1, [x, 2100, 1111], 'y', -1); conf(p2, c2, [x, 1842, 1111], 'y', -1); }
  for (const x of [200, mid - 150, mid + 150, W - 200]) { anchor(c1, [x, 2042, 1102], 'd', 1); anchor(c2, [x, 1784, 1102], 'd', 1); }
  // фальшпанель
  const H = p.H, [k1, k2] = by('kf1');
  by('kf2').forEach((r, i) => { for (const d of [43, 93]) { conf(k1, r, [r.box[0] + 9, 2100, d], 'y', 1); conf(k2, r, [r.box[0] + 9, H, d], 'y', -1); }
    if (i === 0 || i === 3) for (const y of [2220, H - 100]) anchor(r, [i ? W - 18 : 18, y, 68], 'x', i ? 1 : -1); });
  const f1 = by('fal1'), f2 = by('fal2');
  by('kf3').forEach((k, i) => { for (const x of [42, 332]) for (const h of [25, 75]) screw(k, f1[i], [k.box[0] + x, k.box[1] + h, 36], 'd', -1); });
  { const k = by('kf4')[0]; for (const x of [450, mid - 60, mid + 60, W - 450]) for (const h of [25, 75]) screw(k, f2[x > mid ? 1 : 0], [x, k.box[1] + h, 36], 'd', -1); }
  for (const s of [0, 1]) for (const x of [100, 300]) screw(k1, by('mt')[s], [s ? W - x : x, 2118, 60], 'y', -1);
  // тумба
  { const g = c => by(c), nt = g('nt')[0], ns = g('ns'), nb = g('nb')[0], nz = g('nz')[0], nf = g('nf')[0], [a1, a2] = g('nds'), [pf, pb] = g('ndp'), db = g('ndb')[0];
    ns.forEach((n, i) => { const c = n.box[2] + 9, pl = i ? -19 : -709, dr = i ? -1 : 1, hs = i ? -1 : 1;
      mini(nt, n, [50, 482, c], 'y', -1, 'd', hs); dow(nt, n, [290, 482, c], 'y', -1);
      for (const x of [90, 250]) mini(n, nb, [x, 369, pl], 'd', dr, 'y', -1);
      for (const y of [405, 455]) dow(n, nz, [27, y, pl], 'd', dr); });
    for (const d of [-600, -128]) mini(nt, nz, [27, 482, d], 'y', -1, 'x', 1);
    for (const d of [-650, -364, -78]) conf(nb, nz, [27, 360, d], 'y', 1);
    for (const d of [-540, -364, -188]) anchor(nz, [36, 430, d], 'x', -1);
    for (const [q, d, dr] of [[a1, -696, 1], [a2, -32, -1]]) { for (const h of [28, 68]) { conf(q, pf, [311, 389 + h, d], 'd', dr); conf(q, pb, [79, 389 + h, d], 'd', dr); } for (const x of [140, 250]) conf(q, db, [x, 398, d], 'd', dr); }
    for (const d of [-578, -150]) { conf(pf, db, [320, 398, d], 'x', -1); conf(pb, db, [70, 398, d], 'x', 1); }
    for (const d of [-560, -168]) for (const h of [35, 62]) screw(pf, nf, [302, 389 + h, d], 'x', 1);
    J('runner', [195, 429, -709], 'd', 1, 13, ns[0], a1); J('runner', [195, 429, -32], 'd', 1, 13, ns[1], a2); }

  // пересечения отверстий внутри детали
  const seg = (q, h) => h.f ? { a: [h.u, h.v, h.f === 1 ? 0 : T], b: [h.u, h.v, h.f === 1 ? h.t : T - h.t] } : (() => { const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side]; return { a: [h.u, h.v, 9], b: [h.u + s[0] * h.t, h.v + s[1] * h.t, 9] } })();
  for (const q of parts) for (let i = 0; i < q.holes.length; i++) for (let j = i + 1; j < q.holes.length; j++) {
    const a = q.holes[i], b = q.holes[j], sa = seg(q, a), sb = seg(q, b); let best = 1e9;
    for (let k = 0; k <= 20; k++) for (let l = 0; l <= 20; l++) { let s = 0; for (let c = 0; c < 3; c++) s += (sa.a[c] + (sa.b[c] - sa.a[c]) * k / 20 - sb.a[c] - (sb.b[c] - sb.a[c]) * l / 20) ** 2; if (s < best) best = s; }
    const pair = [a.kind, b.kind].sort().join(); if (Math.sqrt(best) < (a.d + b.d) / 2 && pair !== 'ee,eh') errs.push(`${q.name}: пересечение ${pair} (${a.u};${a.v}) и (${b.u};${b.v})`);
  }
  for (const q of parts) for (const c of q.cutouts) for (const h of q.holes) if (h.u + h.d / 2 > c.u && h.u - h.d / 2 < c.u + c.w && h.v + h.d / 2 > c.v && h.v - h.d / 2 < c.v + c.h) errs.push(`${q.name}: отверстие в вырезе`);

  return { p, W, parts, rows, joints, errs, LP: m.LP, m, variants: variants(parts, rows) };
}

/* Подписи сторон чертежа: слева, справа, снизу, сверху */
function ends(q, dirs) {
  const nm = { y: ['низ', 'верх'], d: q.layer === 'tumba' || q.layer === 'panel' ? ['от шкафа', 'к шкафу'] : ['к комнате', 'вглубь'],
    x: q.layer === 'tumba' ? ['к стене', 'в комнату'] : ['fix', 'st', 'nak', 'mt', 'sh', 'ds', 'db'].includes(q.code) ? (q.side ? ['к проходу', 'к стене'] : ['к стене', 'к проходу']) : ['левый край', 'правый край'] };
  const a = nm[q.ax[0]], b = nm[q.ax[1]]; return [...(dirs[0] < 0 ? [a[1], a[0]] : a), ...(dirs[1] < 0 ? [b[1], b[0]] : b)];
}

/* Одинаковые по сверлению детали собираются в вариант: деталь можно развернуть или перевернуть, но не отразить */
function variants(parts, rows) {
  const out = [];
  for (const r of rows) {
    const set = {};
    for (const q of parts.filter(q => q.code === r.code)) {
      const L = r1(q.L), W = r1(q.Wd), S = { u0: 'u1', u1: 'u0' }, V = { v0: 'v1', v1: 'v0' };
      const ops = [[0, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1]].map(([fu, fv, ff]) => {
        const hs = q.holes.map(h => Object.assign({}, h, { u: r1(fu ? L - h.u : h.u), v: r1(fv ? W - h.v : h.v), f: h.f && ff ? 3 - h.f : h.f, side: h.side && (fu && S[h.side] || fv && V[h.side] || h.side) }));
        hs.forEach(h => { if (h.thru) h.f = 1; });
        const cs = q.cutouts.map(c => Object.assign({}, c, { u: r1(fu ? L - c.u - c.w : c.u), v: r1(fv ? W - c.v - c.h : c.v) })).sort((a, b) => a.u - b.u);
        const dirs = [fu ? -1 : 1, fv ? -1 : 1];
        const e = [q.e0 ? q.e[1] : q.e[0], q.e0 ? q.e[0] : q.e[1], q.e[2], q.e[3]]; // v0, v1, u0, u1
        const E = [fv ? e[1] : e[0], fv ? e[0] : e[1], fu ? e[3] : e[2], fu ? e[2] : e[3]];
        hs.sort((a, b) => a.f - b.f || (a.side || '').localeCompare(b.side || '') || a.u - b.u || a.v - b.v || a.kind.localeCompare(b.kind));
        return { hs, cs, E, dirs, key: JSON.stringify([hs.map(h => [h.kind, h.f, h.side, h.u, h.v]), cs, E]), one: hs.filter(h => h.f === 1).length };
      }).sort((a, b) => b.one - a.one || (a.key < b.key ? -1 : 1));
      const c = ops.slice().sort((a, b) => a.key < b.key ? -1 : 1)[0];
      if (!set[c.key]) set[c.key] = { row: r, n: r.n, name: r.name, L, W, mat: r.mat, holes: ops[0].hs, cut: ops[0].cs, E: ops[0].E, ids: [], sides: new Set() };
      const lb = ends(q, ops[0].dirs); set[c.key].lab = set[c.key].lab ? set[c.key].lab.map((x, i) => x === lb[i] ? x : '') : lb;
      set[c.key].ids.push(q.id); set[c.key].sides.add(q.side);
    }
    const vs = Object.values(set);
    vs.forEach((v, i) => { v.qty = v.ids.length; const one = v.sides.size === 1; const more = vs.length === 2 && v.holes.length > vs[1 - i].holes.length;
      v.tag = vs.length === 1 ? '' : r.code === 'kf1' ? (more ? 'низ' : 'верх') : r.code === 'kf2' ? (more ? 'у стены' : 'средние') : r.code === 'dp' || r.code === 'ndp' ? (more ? 'перед' : 'зад') : r.code === 'ns' ? (parts[v.ids[0]].box[2] > -100 ? 'ближняя к шкафу' : 'дальняя') : vs.length === 2 && one && vs[0].sides.has(0) !== vs[1].sides.has(0) ? (v.sides.has(0) ? 'лев' : 'прав') + (r.code === 'fix' ? 'ый' : 'ая') : i ? 'зеркальная' : 'прямая'; v.key = r.n + (vs.length > 1 ? 'абвгд'[i] : ''); out.push(v); });
  }
  return out;
}

/* Раскрой: гильотинный, с записью каждого реза */
function nest(rows, key, tries) {
  const m = MAT[key], SL = m.L - 2 * TRIM, SW = m.W - 2 * TRIM, items = [];
  for (const r of rows) if (r.mat === key) for (let i = 0; i < r.qty; i++) items.push({ n: r.n, L: r.cL, W: r.cW });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let best = null;
  for (let t = 0; t < (tries || 300); t++) {
    const rule = t % 4, split = (t >> 2) % 3, jit = t < 12 ? 0 : .35, kf = {};
    const big = i => [Math.max(i.L, i.W) * 10 + Math.min(i.L, i.W), i.L * i.W / 100, Math.min(i.L, i.W) * 10 + Math.max(i.L, i.W) / 10, i.L + i.W][rule];
    const ord = items.map(i => { kf[i.n] = kf[i.n] || 1 + (rnd() - .5) * jit; return [big(i) * kf[i.n], i]; }).sort((a, b) => b[0] - a[0]).map(a => a[1]), sheets = [];
    for (const it of ord) {
      let c = null;
      for (let s = 0; s < sheets.length && !(c && split !== 2 && c.s < s); s++) sheets[s].free.forEach((F, f) => { for (const ro of m.grain ? [0] : [0, 1]) { const w = ro ? it.W : it.L, h = ro ? it.L : it.W; if (w <= F.w + .01 && h <= F.h + .01) { const sc = Math.min(F.w - w, F.h - h); if (!c || sc < c.sc) c = { s, f, w, h, sc }; } } });
      if (!c) { sheets.push({ free: [{ x: TRIM, y: TRIM, w: SL, h: SW }], put: [], cuts: [] }); const ro = !m.grain && it.W > it.L; c = { s: sheets.length - 1, f: 0, w: ro ? it.W : it.L, h: ro ? it.L : it.W }; }
      const S = sheets[c.s], F = S.free.splice(c.f, 1)[0], dw = F.w - c.w, dh = F.h - c.h, rw = dw - KERF, rh = dh - KERF, hz = split === 0 ? rw < rh : split === 1 ? rw >= rh : c.w * rh > c.h * rw;
      const cutH = () => dh > .05 && S.cuts.push({ x: F.x, y: F.y + c.h, len: hz ? F.w : c.w, v: 0 }), cutV = () => dw > .05 && S.cuts.push({ x: F.x + c.w, y: F.y, len: hz ? c.h : F.h, v: 1 });
      if (hz) { cutH(); cutV(); } else { cutV(); cutH(); }
      S.put.push({ n: it.n, x: F.x, y: F.y, w: c.w, h: c.h, done: S.cuts.length });
      if (rw > 0) S.free.push({ x: F.x + c.w + KERF, y: F.y, w: rw, h: hz ? c.h : F.h });
      if (rh > 0) S.free.push({ x: F.x, y: F.y + c.h + KERF, w: hz ? F.w : c.w, h: rh });
    }
    const last = sheets[sheets.length - 1].put.reduce((a, b) => a + b.w * b.h, 0), nc = sheets.reduce((a, s) => a + s.cuts.length, 0), score = sheets.length * 1e8 + last + nc * 2e4;
    if (!best || score < best.score) best = { score, sheets };
  }
  for (const s of best.sheets) {
    s.used = s.put.reduce((a, b) => a + b.w * b.h, 0) / (m.L * m.W);
    s.cuts = [{ x: 0, y: TRIM, len: m.L, v: 0, trim: 1 }, { x: 0, y: m.W - TRIM, len: m.L, v: 0, trim: 1 }, { x: TRIM, y: 0, len: m.W, v: 1, trim: 1 }, { x: m.L - TRIM, y: 0, len: m.W, v: 1, trim: 1 }, ...s.cuts];
    s.put.forEach(q => q.done += 4); s.len = s.cuts.reduce((a, c) => a + c.len, 0) / 1000; s.rest = s.free.filter(f => f.w > 250 && f.h > 250).sort((a, b) => b.w * b.h - a.w * a.h);
  }
  return best.sheets;
}

/* Скобы: шаг 100 мм, минимум по одной у каждого края */
const row = (l, step) => Math.floor((l - 40) / (step || 100)) + 1;
function staples(b) { const w = b.W; return b.parts.filter(q => q.code === 'sh').length * row(552) + 2 * row(w - 4) + 2 * row(472) + 2 * row(w - 36); }

function totals(b, sheets) {
  const cnt = {}, j = {}; for (const q of b.parts) for (const h of q.holes) cnt[h.kind] = (cnt[h.kind] || 0) + 1; for (const q of b.joints) j[q.kind] = (j[q.kind] || 0) + 1;
  const holes = Object.keys(KIND).filter(k => cnt[k]).map(k => Object.assign({ k, qty: cnt[k] }, KIND[k]));
  const area = {}; for (const r of b.rows) area[r.mat] = (area[r.mat] || 0) + r.L * r.W * r.qty / 1e6;
  const cuts = MK.map(k => ({ k, sheets: sheets[k].length, cuts: sheets[k].reduce((a, s) => a + s.cuts.length, 0), len: sheets[k].reduce((a, s) => a + s.len, 0), used: sheets[k].reduce((a, s) => a + s.used, 0) / sheets[k].length, area: area[k], kg: area[k] * (k === 'H' ? .003 * 850 : .018 * 680) }));
  return { holes, drilled: holes.reduce((a, h) => a + h.qty, 0), j, cuts, staples: staples(b), notches: b.parts.reduce((a, q) => a + q.cutouts.length, 0), pcs: b.parts.length, edges: M.edges(b.rows) };
}
/* Коробки детали: без вырезов одна, с вырезами вдоль длины - полоса на всю длину и куски между вырезами */
function boxes(q) {
  if (!q.cutouts || !q.cutouts.length) return [q.box.slice()];
  const A = { x: 0, y: 1, d: 2 }, a = A[q.ax[0]], w = A[q.ax[1]], c = q.cutouts.slice().sort((p, r) => p.u - r.u), low = c[0].v < 1, h = c[0].h, out = [];
  const put = (u, l, v, t) => { if (l < .05) return; const b = q.box.slice(); b[a] += u; b[a + 3] = l; b[w] += v; b[w + 3] = t; out.push(b.map(r1)); };
  put(0, q.L, low ? h : 0, q.Wd - h); let u = 0;
  for (const k of c) { put(u, k.u - u, low ? 0 : q.Wd - h, h); u = k.u + k.w; } put(u, q.L - u, low ? 0 : q.Wd - h, h);
  return out;
}

/* model.json: начало в левом заднем нижнем углу ниши, x вправо, y вверх, z к комнате. Двери и ящики закрыты. */
const DEEP = 1123; // глубина ниши: корпус 1120 и задняя стенка 3
function json(b) {
  const bx = c => [r1(c[0] + 1), r1(c[1]), r1(DEEP - c[2] - c[5]), r1(c[3]), r1(c[4]), r1(c[5])], n = {}, tot = {}, all = [...b.parts, ...b.m.extra.filter(e => ['handle', 'leg', 'bar'].includes(e.k))];
  const code = q => q.code || q.k, side = q => q.box[0] + q.box[3] / 2 > b.W / 2 ? 'справа' : 'слева'; all.forEach(q => tot[code(q)] = (tot[code(q)] || 0) + 1);
  const X = { handle: 'Ручка LENTIS', leg: 'Опора 6 мм', bar: 'Штанга' };
  const open = m => !m ? null : m.t === 'door' ? { type: 'hinge', side: m.dir > 0 ? 'left' : 'right' } : { type: 'slide', dir: [m.dir, 0, 0] };
  return { units: 'mm', parts: all.map(q => { const c = code(q), k = n[c] = (n[c] || 0) + 1, dr = q.move && /^s\d/.test(q.move.id) ? `, ящик ${+q.move.id[2] + 1}` : '', mid = Math.abs(q.box[0] + q.box[3] / 2 - b.W / 2) < 1, tag = tot[c] === 1 ? '' : mid || ['panel', 'tumba'].includes(q.layer) ? ` ${k}` : ` ${side(q)}${dr || (tot[c] > 2 ? ` ${k}` : '')}`;
    return { id: `${c}-${k}`, name: (q.name || X[q.k]) + tag, material: !q.mat ? 'metal' : q.mat === 'H' ? 'hdf3' : 'ldsp18', boxes: boxes(q).map(bx), open: open(q.move) }; }) };
}
const api = { build, boxes, json, DEEP, SHELF, SH0: M.SH0, nest, totals, staples, MAT, MK, KIND, HINGE, RUN, KERF, TRIM, EDGE: M.EDGE, r1 };
if (typeof module !== 'undefined') module.exports = api; else root.WC = api;
})(this);
