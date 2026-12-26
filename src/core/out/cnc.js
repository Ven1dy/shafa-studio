/* DXF деталей и листов для станка */
import { WC } from '../calc/index.js';
import { dxf } from './dxf.js';

const num = v => String(WC.r1(v)).replace('.', '_');
const LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd' };
const key = v => v.key.replace(/[а-д]/, c => LAT[c]).replace(/^(\d)(?!\d)/, '0$1');
export const thick = m => (m === 'H' ? 3 : 18);
export const layer = h =>
  h.f ? `DRILL_D${num(h.d)}_${h.thru ? 'THRU' : 'T' + num(h.t)}` : `EDGE_D${num(h.d)}_T${num(h.t)}_Z9`;

// контур готовой детали, вырезы стоят у нижнего или верхнего края
export function outline(v) {
  const L = v.L,
    W = v.W,
    low = v.cut.filter(c => c.v < 1).sort((a, b) => a.u - b.u),
    top = v.cut.filter(c => c.v >= 1).sort((a, b) => b.u - a.u),
    p = [[0, 0]];
  for (const c of low) p.push([c.u, 0], [c.u, c.h], [c.u + c.w, c.h], [c.u + c.w, 0]);
  p.push([L, 0], [L, W]);
  for (const c of top) p.push([c.u + c.w, W], [c.u + c.w, W - c.h], [c.u, W - c.h], [c.u, W]);
  p.push([0, W]);
  return p;
}

export function part(v, face) {
  const X = u => (face === 2 ? v.L - u : u);
  return dxf(v.L, v.W, d => {
    const p = outline(v).map(q => [X(q[0]), q[1]]);
    d.poly('CONTOUR', 7, face === 2 ? p.reverse() : p);
    for (const h of v.holes) {
      if (h.f) {
        if (h.thru || h.f === face) d.circle(layer(h), h.thru ? 1 : 5, X(h.u), h.v, h.d);
      } else if (face === 1) {
        const s = { u0: [1, 0], u1: [-1, 0], v0: [0, 1], v1: [0, -1] }[h.side],
          n = [s[1], s[0]],
          r = h.d / 2,
          a = [h.u, h.v],
          z = [h.u + s[0] * h.t, h.v + s[1] * h.t];
        for (const k of [-1, 1])
          d.line(layer(h), 3, a[0] + n[0] * r * k, a[1] + n[1] * r * k, z[0] + n[0] * r * k, z[1] + n[1] * r * k);
        d.line(layer(h), 3, z[0] - n[0] * r, z[1] - n[1] * r, z[0] + n[0] * r, z[1] + n[1] * r);
      }
    }
    d.text(
      'INFO',
      8,
      0,
      -40,
      20,
      `No ${key(v)}  ${WC.r1(v.L)} x ${WC.r1(v.W)} x ${thick(v.mat)}  qty ${v.qty}  side ${face === 1 ? 'A' : 'B'}`,
    );
  });
}

export function sheet(s, k) {
  const m = WC.size(s, k);
  return dxf(m.L, m.W, d => {
    d.poly('SHEET', 8, [
      [0, 0],
      [m.L, 0],
      [m.L, m.W],
      [0, m.W],
    ]);
    const Y = y => m.W - y;
    for (const q of s.put) {
      d.poly('PARTS', 7, [
        [q.x, Y(q.y + q.h)],
        [q.x + q.w, Y(q.y + q.h)],
        [q.x + q.w, Y(q.y)],
        [q.x, Y(q.y)],
      ]);
      d.text('INFO', 8, q.x + 10, Y(q.y + q.h) + 10, Math.min(40, q.h * 0.5, q.w * 0.2), 'No ' + q.n);
    }
    s.cuts.forEach(c =>
      d.line(
        c.trim ? 'TRIM' : 'CUTS',
        c.trim ? 4 : 1,
        c.x,
        Y(c.y),
        c.x + (c.v ? 0 : c.len),
        Y(c.y + (c.v ? c.len : 0)),
      ),
    );
  });
}

/* Стороны, на которых есть сверление: 1 - A, 2 - B. Файл на каждую сторону */
export const faces = v => (v.holes.some(h => h.f === 2) ? [1, 2] : [1]);
export const partFile = (v, f) =>
  `N${key(v)}_${num(v.L)}x${num(v.W)}_${v.qty}sht${faces(v).length > 1 ? (f === 1 ? '_A' : '_B') : ''}.dxf`;

const HOME_FILE = { F: 'vanil', B: 'antracit', D: 'dub', H: 'hdf' };

/* name - название проекта для prochti.txt. В чертежи оно не выводится: в DXF R12 нет кодировки для кириллицы */
export function cnc(b, sheets, name) {
  const F = [],
    T = [];
  for (const v of b.variants) {
    for (const f of faces(v)) {
      const n = partFile(v, f);
      F.push(['detali/' + n, part(v, f)]);
      T.push([
        n,
        v.key,
        v.name + (v.tag ? ', ' + v.tag : ''),
        WC.MAT[v.mat].short,
        v.qty,
        v.holes.filter(h => (f === 1 ? h.f !== 2 : h.f === 2 || h.thru)).length,
      ]);
    }
  }
  for (const k of WC.MK)
    sheets[k].forEach((s, i) => {
      const d = WC.MAT[k].decor,
        plate = d ? `${{ F: 'fasad', B: 'korpus', D: 'panel' }[k]}_${d.id}` : HOME_FILE[k],
        own = s.piece,
        n = `raskroy/${plate}_${own ? `obrezok_${own.no}_${own.L}x${own.W}` : i + 1}.dxf`;
      F.push([n, sheet(s, k)]);
    });
  F.push([
    'prochti.txt',
    '\ufeff' +
      [
        ...(name ? ['Проект: ' + name] : []),
        `Гардероб, ниша ${b.p.niche} мм. DXF R12, все размеры в миллиметрах, масштаб 1:1.`,
        '',
        'ДЕТАЛИ, папка detali',
        'Размер готовый, с кромкой: сверлить после кромления. Ноль в левом нижнем углу.',
        'A - лицо чертежа, B - оборот (деталь перевернута слева направо). Сквозные отверстия есть на обеих сторонах, сверлить один раз.',
        'Слой CONTOUR - контур вместе с вырезами под петли.',
        'Слой DRILL_D5_T12 - сверление в пласть: диаметр 5, глубина 12. THRU - насквозь.',
        'Слой EDGE_D8_T34_Z9 - сверление в торец: диаметр 8, глубина 34, центр в 9 мм от пласти.',
        'Слой INFO - номер, размер, количество. На станок не отправлять.',
        '',
        'РАСКРОЙ, папка raskroy',
        `Детали в пильном размере, без кромки, пропил ${WC.KERF} мм. Слои PARTS, CUTS (резы), TRIM (обрезка края), SHEET (лист).`,
        '',
        'Перед серией проверьте на обрезке одну деталь.',
        '',
        ['Файл', '№', 'Деталь', 'Плита', 'Штук', 'Отверстий'].join('\t'),
        ...T.map(r => r.join('\t')),
      ].join('\r\n'),
  ]);
  return F;
}
