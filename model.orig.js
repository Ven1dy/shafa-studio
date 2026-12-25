/* Модель гардероба: единый источник размеров для 3D, деталировки и раскроя.
   Оси: x — вдоль фасада (0 = левая стена), y — вверх от пола,
   d — вглубь ниши (0 = лицо фасадов; минус — в комнату). Всё в мм, размеры готовые (с кромкой). */
(function (root) {
const T = 18;
const MAT = {
  F: { name: 'ДСП Kronospan 0564 PE Миндаль 18 мм — фасады, кромка ПУР', short: '0564 фасад', grain: false, L: 2800, W: 2070, spec: 1 },
  B: { name: 'ДСП Kronospan 0564 PE Миндаль 18 мм — корпус', short: '0564 корпус', grain: false, L: 2800, W: 2070, spec: 4 },
  D: { name: 'ДСП Kronospan K537 RW Дуб Барокко Ристретто 18 мм', short: 'K537', grain: true, L: 2800, W: 2070, spec: 1 }
};
const EDGE = {
  P2: { t: 2, name: 'Миндаль 23×2 ПУР (REHAU 67959)', s: '2 ПУР' },
  A2: { t: 2, name: 'Миндаль 23×2 (REHAU 67959)', s: '2' },
  A0: { t: 0.4, name: 'Миндаль 22×0,4 (REHAU 67959)', s: '0,4' },
  K2: { t: 2, name: 'Чёрная 23×2 (REHAU 98522)', s: '2 чёрн.' },
  D2: { t: 2, name: 'Дуб коричневый тёмный 23×2 (4510W)', s: '2 дуб' },
  D0: { t: 0.8, name: 'Дуб коричневый тёмный 23×0,8 (4510W)', s: '0,8 дуб' },
  '': { t: 0, name: '', s: '—' }
};
const DEF = { W: 1652, Wb: 1650, H: 2697, P: 694 };

function build(p) {
  p = Object.assign({}, DEF, p);
  const { W, Wb, H, P } = p, parts = [], extra = [];
  // axes: какая ось — длина L и какая — ширина Wd детали
  const add = (code, name, mat, ax, e, box, o) => {
    const dim = { x: box[3], y: box[4], d: box[5] };
    parts.push(Object.assign({ code, name, mat, L: dim[ax[0]], Wd: dim[ax[1]], ax, e: e.split(','), box, layer: 'korpus', note: '' }, o));
  };
  const mir = (side, x, w) => side ? W - x - w : x; // зеркало для правого модуля
  const pass = W - 800, dw = (pass - 8) / 2, fh = H - 2100, off = (W - Wb) / 2;
  const PUR = 'P2,P2,P2,P2';

  // --- фасады
  for (const s of [0, 1]) add('fix', 'Фасад глухой', 'F', 'yx', PUR, [mir(s, 0, 400), 6, 0, 400, 2092, T], { layer: 'glux', note: '6 мм от пола' });
  add('door', 'Дверь', 'F', 'yx', PUR, [403, 8, 0, dw, 2089, T], { layer: 'doors', move: { t: 'door', id: 'dl', px: 403, dir: 1 }, note: '8 мм от пола; зазоры 3/2/3 мм' });
  add('door', 'Дверь', 'F', 'yx', PUR, [403 + dw + 2, 8, 0, dw, 2089, T], { layer: 'doors', move: { t: 'door', id: 'dr', px: W - 403, dir: -1 }, note: '8 мм от пола; зазоры 3/2/3 мм' });
  add('fal1', 'Фальшпанель крайняя', 'F', 'yx', PUR, [0, 2100, 0, 400, fh, T], { layer: 'falsh' });
  add('fal1', 'Фальшпанель крайняя', 'F', 'yx', PUR, [W - 400, 2100, 0, 400, fh, T], { layer: 'falsh' });
  add('fal2', 'Фальшпанель средняя', 'F', 'yx', PUR, [400, 2100, 0, pass / 2, fh, T], { layer: 'falsh' });
  add('fal2', 'Фальшпанель средняя', 'F', 'yx', PUR, [400 + pass / 2, 2100, 0, pass / 2, fh, T], { layer: 'falsh' });

  // --- каркас фальшпанели (на него крепится натяжной потолок)
  add('kf1', 'Каркас фальшпанели: верх и низ', 'B', 'xd', 'A2,A0,A0,A0', [0, 2100, T, W, T, 100], { layer: 'falsh' });
  add('kf1', 'Каркас фальшпанели: верх и низ', 'B', 'xd', 'A2,A0,A0,A0', [0, H - T, T, W, T, 100], { layer: 'falsh' });
  const ribs = [0, 391, W - 409, W - T];
  for (const x of ribs) add('kf2', 'Каркас фальшпанели: ребро', 'B', 'yd', 'A0,A0,,', [x, 2118, T, T, fh - 36, 100], { layer: 'falsh' });
  const ys = Math.round(H - 280 - 50);
  add('kf3', 'Каркас фальшпанели: планка крайняя', 'B', 'xy', 'A0,A0,,', [T, ys, T, 373, 100, T], { layer: 'falsh', note: 'стягивает фасады изнутри' });
  add('kf4', 'Каркас фальшпанели: планка средняя', 'B', 'xy', 'A0,A0,,', [409, ys, T, W - 818, 100, T], { layer: 'falsh', note: 'перекрывает стык средних фальшпанелей' });
  add('kf3', 'Каркас фальшпанели: планка крайняя', 'B', 'xy', 'A0,A0,,', [W - 391, ys, T, 373, 100, T], { layer: 'falsh', note: 'стягивает фасады изнутри' });

  // --- модули 1 и 3
  const shelfY = [1010, 1228, 1446, 1635, 1824];
  for (const s of [0, 1]) {
    add('st', 'Стойка модуля', 'B', 'yx', 'A2,A0,A0,A0', [mir(s, 0, 400), 6, 572, 400, 2094, T], { note: 'на опорах 6 мм; 2 мм — к проходу' });
    add('nak', 'Боковина ящиков (за глухим фасадом)', 'B', 'yx', 'A2,A0,A0,A0', [mir(s, 0, 400), 6, T, 400, 1004, T], { note: 'даёт 36 мм с фасадом; 2 мм — к проходу' });
    add('mt', 'Крышка модуля', 'B', 'dx', 'A2,A0,A0,A0', [mir(s, 0, 400), 2082, T, 400, T, 554], { note: '2 мм — к проходу' });
    for (const y of shelfY) add('sh', 'Полка модуля', 'B', 'dx', 'A2,A0,A0,A0', [mir(s, 10, 390), y, T, 390, T, 554], { layer: 'shelf', note: 'короче на 10 мм для проветривания; 2 мм — к проходу' });
    for (let i = 0; i < 5; i++) {
      const y = 10 + 200 * i, mv = { t: 'drawer', id: 's' + s + i, dir: s ? -1 : 1, dist: 330, ax: 'x' }, o = { layer: 'drawers', move: mv };
      add('df', 'Фасад ящика', 'F', 'dy', PUR, [mir(s, 382, T), y, 38, T, 173, 532], Object.assign({ note: 'без ручек, захват в зазоре 27 мм' }, o));
      add('ds', 'Ящик: боковина', 'B', 'xy', 'A0,,,', [mir(s, 32, 350), y + 10, 49, 350, 140, T], o);
      add('ds', 'Ящик: боковина', 'B', 'xy', 'A0,,,', [mir(s, 32, 350), y + 10, 541, 350, 140, T], o);
      add('dp', 'Ящик: перед и зад', 'B', 'dy', 'A0,,,', [mir(s, 364, T), y + 10, 67, T, 140, 474], o);
      add('dp', 'Ящик: перед и зад', 'B', 'dy', 'A0,,,', [mir(s, 32, T), y + 10, 67, T, 140, 474], o);
      add('db', 'Ящик: дно', 'B', 'dx', ',,,', [mir(s, 50, 314), y + 10, 67, 314, T, 474], Object.assign({ note: 'вкладное, ДСП (ДВП в заказе нет)' }, o));
    }
    for (const d of [36, 572]) for (const x of [40, 340]) extra.push({ k: 'leg', box: [mir(s, x, 30), 0, d === 36 ? 18 : 572, 30, 6, T] });
  }

  // --- модуль 2 (задняя зона)
  add('t2', 'Крышка модуля 2', 'B', 'xd', 'A2,A0,A0,A0', [off, 2082, 590, Wb, T, 530], { note: '2 мм — к проходу' });
  add('p2', 'Полка модуля 2', 'B', 'xd', 'A2,A0,A0,A0', [off + T, 1824, 590, Wb - 36, T, 530], { layer: 'shelf', note: 'низ полки 1824 мм от пола' });
  add('b2', 'Боковина навесная модуля 2', 'B', 'dy', 'A2,A0,A0,A0', [off, 1624, 590, T, 458, 530], { note: '2 мм — низ' });
  add('b2', 'Боковина навесная модуля 2', 'B', 'dy', 'A2,A0,A0,A0', [off + Wb - T, 1624, 590, T, 458, 530], { note: '2 мм — низ' });
  add('per', 'Перегородка модуля 2', 'B', 'dy', ',,A2,A0', [W / 2 - 9, 1842, 590, T, 240, 512], { note: '2 мм — к проходу' });
  add('ca', 'Царга к стене', 'B', 'xy', 'A2,A0,,', [off + T, 2002, 1102, Wb - 36, 80, T], { note: 'крепление к стене; 2 мм — низ' });
  add('ca', 'Царга к стене', 'B', 'xy', 'A2,A0,,', [off + T, 1744, 1102, Wb - 36, 80, T], { note: 'крепление к стене; 2 мм — низ' });

  // --- стеновая панель
  const K = 'K2,K2,K2,K2', LP = 727 + 1718 + P;
  add('pr', 'Панель правая (у гардероба)', 'D', 'yd', K, [0, 0, -727, T, 1200, 727], { layer: 'panel', note: 'вырез под розетки 223 мм: от левого края 127 мм, от пола 621 мм; вывод провода: 515 мм от правого края, 953 мм от пола' });
  add('pc', 'Панель средняя (за кроватью)', 'D', 'yd', K, [0, 0, -2445, T, 1200, 1718], { layer: 'panel' });
  add('pl', 'Панель левая', 'D', 'yd', K, [0, 0, -LP, T, 1200, P], { layer: 'panel', note: 'вырез под розетки 226 мм: от правого края 127 мм, от пола 618 мм' });
  extra.push({ k: 'sock', box: [T, 621, -600, 2, 87, 223] }, { k: 'sock', box: [T, 618, -2445 - 353, 2, 87, 226] }, { k: 'wire', box: [T, 945, -523, 2, 16, 16] });

  // --- тумба
  const n = { layer: 'tumba' }, nm = Object.assign({ move: { t: 'drawer', id: 'n', dir: 1, dist: 235, ax: 'x' } }, n);
  add('nt', 'Тумба: крышка', 'D', 'dx', 'D2,D0,D2,D2', [T, 482, -727, 320, T, 726], n);
  add('ns', 'Тумба: боковина', 'D', 'xy', 'D2,D0,D0,D0', [T, 360, -727, 302, 122, T], Object.assign({ note: '2 мм — низ' }, n));
  add('ns', 'Тумба: боковина', 'D', 'xy', 'D2,D0,D0,D0', [T, 360, -19, 302, 122, T], Object.assign({ note: '2 мм — низ' }, n));
  add('nb', 'Тумба: низ', 'D', 'dx', 'D2,D0,,', [T, 360, -709, 302, T, 690], n);
  add('nz', 'Тумба: задняя царга', 'D', 'dy', 'D0,D0,,', [T, 378, -709, T, 104, 690], Object.assign({ note: 'добавлена для крепления к стене, на чертеже её нет' }, n));
  add('nf', 'Тумба: фасад', 'D', 'dy', 'D2,D2,D2,D2', [320, 350, -725, T, 130, 722], Object.assign({ note: 'ниже дна на 10 мм для открывания' }, nm));
  add('nds', 'Тумба, ящик: боковина', 'D', 'xy', 'D0,,,', [70, 389, -696, 250, 80, T], nm);
  add('nds', 'Тумба, ящик: боковина', 'D', 'xy', 'D0,,,', [70, 389, -50, 250, 80, T], nm);
  add('ndp', 'Тумба, ящик: перед и зад', 'D', 'dy', 'D0,,,', [302, 389, -678, T, 80, 628], nm);
  add('ndp', 'Тумба, ящик: перед и зад', 'D', 'dy', 'D0,,,', [70, 389, -678, T, 80, 628], nm);
  add('ndb', 'Тумба, ящик: дно', 'D', 'dx', ',,,', [88, 389, -678, 214, T, 628], nm);

  // --- покупное и чужое, только для 3D
  extra.push({ k: 'handle', box: [403 + dw - 38, 8, -3, 38, 1192, 3], move: { t: 'door', id: 'dl', px: 403, dir: 1 } });
  extra.push({ k: 'handle', box: [403 + dw + 2, 8, -3, 38, 1192, 3], move: { t: 'door', id: 'dr', px: W - 403, dir: -1 } });
  extra.push({ k: 'bar', box: [off + T, 1690, 845, Wb - 36, 25, 25] });

  // --- деталировка: одинаковые детали в строку
  const rows = [], idx = {};
  for (const q of parts) {
    if (!(q.code in idx)) {
      idx[q.code] = rows.length;
      const t = q.e.map(k => EDGE[k].t);
      rows.push({ n: rows.length + 1, code: q.code, name: q.name, mat: q.mat, L: r1(q.L), W: r1(q.Wd), qty: 0, e: q.e, note: q.note,
        cL: r1(q.L - t[2] - t[3]), cW: r1(q.Wd - t[0] - t[1]) });
    }
    rows[idx[q.code]].qty++; q.n = rows[idx[q.code]].n;
  }
  return { p, parts, extra, rows, LP };
}
const r1 = v => Math.round(v * 10) / 10;

/* Раскрой: гильотинный, пила 4 мм, обрезка листа 10 мм, много попыток с разным порядком */
function nest(rows, key, tries) {
  const m = MAT[key], K = 4, TR = 10, SL = m.L - 2 * TR, SW = m.W - 2 * TR;
  const items = [];
  for (const r of rows) if (r.mat === key) for (let i = 0; i < r.qty; i++) items.push({ n: r.n, L: r.cL, W: r.cW });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let best = null;
  for (let t = 0; t < (tries || 300); t++) {
    const rule = t % 4, split = (t >> 2) % 3, jit = t < 12 ? 0 : 0.35;
    const big = i => [Math.max(i.L, i.W) * 10 + Math.min(i.L, i.W), i.L * i.W / 100, Math.min(i.L, i.W) * 10 + Math.max(i.L, i.W) / 10, i.L + i.W][rule];
    const kf = {}; const ord = items.map(i => { kf[i.n] = kf[i.n] || 1 + (rnd() - .5) * jit; return [big(i) * kf[i.n], i]; }).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    const sheets = [];
    for (const it of ord) {
      let c = null;
      const rots = m.grain ? [0] : [0, 1];
      for (let s = 0; s < sheets.length && !(c && split !== 2 && c.s < s); s++) for (let f = 0; f < sheets[s].free.length; f++) {
        const F = sheets[s].free[f];
        for (const ro of rots) {
          const w = ro ? it.W : it.L, h = ro ? it.L : it.W;
          if (w <= F.w + .01 && h <= F.h + .01) { const sc = Math.min(F.w - w, F.h - h); if (!c || sc < c.sc) c = { s, f, ro, w, h, sc }; }
        }
      }
      if (!c) {
        sheets.push({ free: [{ x: 0, y: 0, w: SL, h: SW }], put: [] });
        const ro = !m.grain && it.W > it.L ? 1 : 0;
        c = { s: sheets.length - 1, f: 0, ro, w: ro ? it.W : it.L, h: ro ? it.L : it.W };
      }
      const S = sheets[c.s], F = S.free.splice(c.f, 1)[0];
      S.put.push({ n: it.n, x: F.x + TR, y: F.y + TR, w: c.w, h: c.h });
      const rw = F.w - c.w - K, rh = F.h - c.h - K, horiz = split === 0 ? rw < rh : split === 1 ? rw >= rh : c.w * rh > c.h * rw;
      if (rw > 0) S.free.push({ x: F.x + c.w + K, y: F.y, w: rw, h: horiz ? c.h : F.h });
      if (rh > 0) S.free.push({ x: F.x, y: F.y + c.h + K, w: horiz ? F.w : c.w, h: rh });
    }
    const last = sheets[sheets.length - 1].put.reduce((a, b) => a + b.w * b.h, 0);
    const score = sheets.length * 1e8 + last;
    if (!best || score < best.score) best = { score, sheets };
  }
  best.sheets.forEach(s => { s.used = s.put.reduce((a, b) => a + b.w * b.h, 0) / (m.L * m.W); });
  return best.sheets;
}

function edges(rows) {
  const a = {};
  for (const r of rows) r.e.forEach((k, i) => { if (k) a[k] = (a[k] || 0) + (i < 2 ? r.L : r.W) * r.qty / 1000; });
  return Object.keys(EDGE).filter(k => a[k]).map(k => ({ k, name: EDGE[k].name, m: Math.ceil(a[k] * 10) / 10, buy: Math.ceil(a[k] * 1.1) }));
}
const HARD = [
  ['Направляющие HAFELE с доводкой 350 мм, 422.25.356', '10 компл.', 'по спецификации'],
  ['Направляющие HAFELE с доводкой 250 мм, 422.25.258', '1 компл.', 'по спецификации'],
  ['Ручка профильная LENTIS 1180/1200 чёрная матовая, REJS', '2 шт.', 'по спецификации'],
  ['Толкатель TIP-ON', '2 шт.', 'по спецификации'],
  ['Опоры 6 мм', '8 шт.', 'по спецификации'],
  ['Крепёж тумбы', '1 шт.', 'по спецификации'],
  ['Петли дверей', '2 двери', 'в спецификации НЕТ, тип уточнить'],
  ['Стяжки, конфирматы, крепёж к стене', '—', 'в спецификации НЕТ'],
  ['Штанга', '1 шт.', 'ставит заказчик']
];
const ASK = [
  ['Петли дверей', 'В спецификации их нет. На чертеже у каждой двери кружки сверху и снизу — похоже на осевые петли. От типа зависят зазоры 3 мм и присадка.'],
  ['Ширина ниши', 'На чертеже 1652* спереди и 1650* сзади, обе со звёздочкой. Крышка модуля 2 стоит в распор между стенами: перемерьте на высоте 1,8–2,1 м и введите фактический размер минус 2–3 мм.'],
  ['Верх 597**', 'Тоже под замер: высота фальшпанели зависит от потолка (в расчёте 2697 при потолке 2702).'],
  ['Длина стеновой панели', 'Листы расходятся: вид спереди 694 + 1718 + 727 = 3139, вид сверху 696 + 1720 + 726 = 3142. Взят вид спереди.'],
  ['Короба ящиков', 'На чертеже их конструкции нет. Рассчитаны под шариковые направляющие: 13 мм на сторону, стенки 140 мм, дно из ДСП 18. Проверьте по паспорту HAFELE.'],
  ['Ручка LENTIS', 'Проверьте, как она садится на торец двери: возможно, дверь надо сузить или профрезеровать.'],
  ['Розетки', 'Высота вырезов на чертеже не указана (по масштабу около 87 мм). Резать лучше по месту.'],
  ['Низ модулей с ящиками', 'На последнем чертеже дна под нижним ящиком нет, стойки снизу ничем не связаны. Спросите сборщика про царгу у стены.'],
  ['Тумба и левая дверь', 'Ящик тумбы выдвигается прямо в зону открытой левой двери: пользоваться им можно только при закрытой. Так заложено в чертеже.'],
  ['Декор панели', 'В спецификации K537 Дуб Барокко Ристретто, а на фото есть образец Swiss Krono 4025 Дуб Конкордия. В расчёте K537.']
];
const api = { T, MAT, EDGE, DEF, build, nest, edges, HARD, ASK, r1 };
if (typeof module !== 'undefined') module.exports = api; else root.WM = api;
})(this);
