/* Отметки работ и ход выполнения */
import { WC } from '../../core/calc/index.js';
import { Film } from '../../three/film/index.js';
import { $ } from '../../base/lib/dom.js';
import { countFacts } from './accept/facts.js';
import { SH } from './base.js';
import { usual } from './mix.js';
import { state } from './state.js';
import { Store } from '../../base/store/index.js';

/* ---------- отметки работ ---------- */
const sig = s => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

// ключ зависит от раскладки и декора: после смены размеров или плиты старая отметка не переносится на другой лист
export const kS = q =>
  `cut-${q.k}${q.i + 1}-${sig(q.s.put.map(p => [p.n, p.x, p.y, p.w, p.h].map(Math.round).join()).join(';'))}${WC.MAT[q.k].decor ? '-' + WC.MAT[q.k].decor.id : ''}`;

/* Ключ исполнения без количества: им пользуется приемка, где у каждой штуки своя запись */
export const kPart = v => `drill-${v.n}-${sig([v.key, v.L, v.W, ...v.holes.map(h => [h.kind, h.u, h.v])].join())}`;

// если состав изменил число таких деталей, добавленные еще не просверлены: отметка начинается заново
export const kV = v => {
  const was = usual(state.b.p).variants.find(x => x.n === v.n && kPart(x) === kPart(v));
  return kPart(v) + (was && was.qty === v.qty ? '' : '-q' + v.qty);
};
export const kA = i => Film.STEPS[i].mark;

const marks = () => ({
  cut: SH().map(kS),
  drill: state.b.variants.filter(v => v.holes.length || v.cut.length).map(kV),
  step: Film.STEPS.map((_, i) => kA(i)),
  buy: state.BUY.filter(x => !/^job/.test(x.id)).map(x => 'buy-' + x.id),
});

export const press = (id, k, a, z) => {
  const on = Store.has(k);
  $(id).setAttribute('aria-pressed', on);
  $(id).textContent = on ? z : a;
};

export const chapKey = i => {
  const c = Film.chaps[i];
  return c.ph === 0 ? kS(SH()[i]) : c.ph === 1 ? kV(c.v) : kA(Film.chaps.slice(0, i).filter(x => x.ph === 2).length);
};

export function progress() {
  const facts = countFacts(),
    done = Object.entries(marks()).map(([k, l]) => [k, [l.filter(Store.has).length, l.length]]),
    m = Object.fromEntries([...done, ['got', [facts.got, facts.all]]]);
  $('prog').innerHTML = [
    ['buy', 'Куплено', 'позиций', 'buy'],
    ['cut', 'Распилено', 'листов', 'cut'],
    ['drill', 'Просверлено', 'видов деталей', 'holes'],
    ['got', 'Проверено', 'деталей из цеха', 'spec'],
    ['step', 'Собрано', 'шагов', 'film'],
  ]
    .map(
      ([k, t, u, h]) =>
        `<a href="#${h}"><b>${t}</b><progress max="${m[k][1]}" value="${m[k][0]}" aria-label="${t}"></progress><span>${m[k][0]} из ${m[k][1]} ${u}</span></a>`,
    )
    .join('');
  $('stT').textContent = $('stB').textContent = Store.text;
}
