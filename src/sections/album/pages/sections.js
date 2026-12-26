/* Страницы: обложка, материалы, раскрой, детали */
import { add, bk, tb, mkb, seal, tbn, measure } from './blocks.js';
import { band } from './band.js';
import { partBlock } from './part.js';
import { state } from '../state.js';
import { svg } from './svg.js';
import { WC } from '../../../core/calc/index.js';
import { col } from '../../../view/draw/colors.js';
import { Draw } from '../../../view/draw/index.js';
import { esc, nf, f1, pl } from '../../../base/lib/format.js';
import { Scene } from '../../../three/scene/index.js';

// число покупных листов и своих обрезков
const plates = S => [S.filter(q => !q.s.piece).length, S.filter(q => q.s.piece).length];

/* Обложка, содержание и общий вид */
export function firstPages(b, T, S, im) {
  add(
    '',
    'Обложка',
    `<img src="${Scene.shot('room', 794, 760, { furn: 1, cam: [3700, 1750, 4900], at: [980, 1230, 500] })}" alt=""><div class="ct"><h2>Гардероб в нишу</h2><p>Альбом чертежей: ${pl(T.pcs, 'деталь', 'детали', 'деталей')}, ${WC.countText(...plates(S))}, ${pl(T.drilled, 'отверстие', 'отверстия', 'отверстий')}. Ниша ${b.p.niche} мм.</p></div><div class="bandm">${band()}</div>`,
    { cover: 1 },
  );
  add('', 'Содержание', '');
  const all = [...new Set(b.parts.filter(q => q.move && q.move.id !== 'n').map(q => q.move.id))];
  const vD = { cam: [1500, 1900, 4600], at: [826, 1330, 0] },
    vB = { cam: [4700, 2500, 7600], at: [700, 1350, 100] },
    live = (k, h) => `<div class="live" data-live="${k}">${h}</div>`;
  const { doors, drawers } = b.p,
    parts = [doors ? 'Двери' : '', drawers.some(Boolean) ? 'ящики' : ''].filter(Boolean).join(' и ');
  add(
    'Проект',
    'Общий вид',
    bk(
      parts ? `${parts[0].toUpperCase() + parts.slice(1)} открыты` : 'Вид спереди',
      live('doors', im(Scene.shot('front', 1396, 900, Object.assign({ open: all }, vD)), 440)),
    ) +
      bk('Разборка на детали', live('boom', im(Scene.shot('front', 1396, 900, Object.assign({ boom: 0.8 }, vB)), 420))),
    {
      live: 1,
      frames: {
        doors: [...Array(9)].map((_, i) =>
          Object.assign({ n: 14, open: all.slice(0, Math.round((all.length * i) / 8)) }, vD),
        ),
        boom: [...Array(13)].map((_, i) => Object.assign({ n: 14, boom: (0.8 * i) / 12 }, vB)),
      },
    },
  );
}

/* Плиты, кромка, отверстия */
export function materialPages(T) {
  add(
    'Материалы',
    'Плиты и кромка',
    `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px">${T.cuts.map(c => `<div><div class="m-${c.k}" style="height:120px"></div><b>${esc(WC.MAT[c.k].name)}</b><br>${WC.MAT[c.k].use}</div>`).join('')}</div>` +
      bk(
        'Листы и резы',
        tb(
          ['Материал', 'Лист, мм', 'Листов', 'Занято', 'Резов', 'Длина, м', 'Вес, кг'],
          T.cuts.map(c => [
            WC.MAT[c.k].short,
            WC.MAT[c.k].L + ' x ' + WC.MAT[c.k].W,
            c.sheets + (c.own ? ` и своих обрезков ${c.own}` : ''),
            Math.round(c.used * 100) + ' %',
            c.cuts,
            nf(c.len),
            nf(c.kg, 0),
          ]),
        ),
      ) +
      bk(
        'Кромка',
        tb(
          ['Кромка', 'На детали, м', 'С запасом 10 %, м'],
          T.edges.map(e => [esc(e.name), nf(e.m), e.buy]),
        ),
      ),
  );
  add(
    'Материалы',
    'Отверстия',
    bk(
      'Отверстия по видам',
      tb(
        ['Вид', 'Ø x глубина, мм', 'Кол-во'],
        T.holes.map(h => [
          `<span class="dot" style="background:${col(h.k)}"></span>${h.n}`,
          `${f1(h.d)} x ${h.t || 'насквозь'}`,
          h.qty,
        ]),
      ),
    ),
  );
}

/* Листы раскроя */
export function sheetPages(b, S) {
  const pool = {};
  state.lst = {};
  b.variants.forEach(v => v.ids.forEach(i => (pool[v.n] = pool[v.n] || []).push(i)));
  S.forEach(({ k, i, s }) => {
    const m = WC.size(s, k),
      cut = WC.trims(s) ? ['обрезка края 10 мм', ', резы 1-4 обрезают край'] : ['край не обрезается', ''],
      c = {},
      own = s.put
        .slice()
        .sort((a, z) => a.done - z.done)
        .map(p => pool[p.n].shift());
    s.put.forEach(q => (c[q.n] = (c[q.n] || 0) + 1));
    add(
      'Раскрой',
      WC.sheetName({ k, i, s }),
      bk(
        `<span>${esc(WC.MAT[k].name)}, ${s.piece ? 'свой обрезок ' : ''}${m.L} x ${m.W} мм</span>${mkb(state.D.key && state.D.key.cut({ k, i, s }), 'Распилено')}`,
        svg(`-6 -6 ${m.L + 12} ${m.W + 12}`, Draw.sheet(s, k, { order: true })) +
          seal(state.D.key && state.D.key.cut({ k, i, s }), 'Распилено'),
      ) +
        `<p>Занято ${Math.round(s.used * 100)} %, резов ${s.cuts.length}, пропил 4 мм, ${cut[0]}. Цифра в круге: номер реза${cut[1]}. Размеры пильные.</p>` +
        tbn(
          ['№', 'Деталь', 'Пильный, мм', 'Готовый, мм', 'Шт.'],
          Object.keys(c).map(n => {
            const r = b.rows[n - 1];
            return [n, esc(r.name), `${f1(r.cL)} x ${f1(r.cW)}`, `${f1(r.L)} x ${f1(r.W)}`, c[n]];
          }),
        ),
      { put: s.put.map(q => q.done), cuts: s.cuts.length, ids: own },
    );
    Object.keys(c).forEach(n => (state.lst[n] = state.lst[n] || []).push(state.pages.length));
  });
}

/* Детали. Возвращает страницу каждой детали */
export function partPages(b) {
  const part = {};
  measure(b.variants.map(partBlock)).forEach((h, i, a) =>
    add(
      'Детали',
      `Детали и отверстия, ${i + 1} из ${a.length}`,
      h,
      (l => {
        l.forEach(v => {
          part[v.n] = part[v.n] || state.pages.length + 1;
        });
        return { ids: l.flatMap(v => v.ids) };
      })([...h.matchAll(/data-v="(\d+)"/g)].map(x => b.variants[x[1]])),
    ),
  );
  return part;
}
