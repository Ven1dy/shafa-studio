/* Приемка: запись фактических размеров каждой детали и подсчет проверенных */
import { Store } from '../../../base/store/index.js';
import { kPart } from '../marks.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';

/* Ключ содержит номер, размеры и отверстия детали: после смены размеров или состава старая запись не используется */
export const factKey = (v, i) => `${kPart(v).replace('drill', 'fact')}-${i + 1}`;

/* Значение: "ok" или "длина|ширина|разность диагоналей", пустое поле не проверялось. null - детали не проверяли */
export function readFact(v, i) {
  const s = Store.get(factKey(v, i));
  if (typeof s !== 'string') return null;
  if (s === 'ok') return { ok: true, l: [], fact: {} };
  const [L, W, D] = s.split('|').map(x => (x === '' ? undefined : +x)),
    fact = { L, W, D };
  return { ...Verify.accept(v, fact), fact };
}

/* values: [длина, ширина, разность диагоналей], null - не измеряли */
export const writeFact = (v, i, values) =>
  Store.set(
    factKey(v, i),
    values.every(x => x === null) ? null : values.map(x => (x === null ? '' : Math.round(x * 10) / 10)).join('|'),
  );

export const readAll = v => Array.from({ length: v.qty }, (_, i) => readFact(v, i));

export function countFacts() {
  let all = 0,
    got = 0;
  const wrong = [];
  for (const v of state.b.variants)
    readAll(v).forEach((r, i) => {
      all++;
      if (r) got++;
      if (r && !r.ok) wrong.push({ v, i, r });
    });
  return { all, got, wrong };
}

export const partName = (v, i) =>
  `№${v.key} ${v.name}${v.tag ? ', ' + v.tag : ''}${v.qty > 1 ? `, ${i + 1}-я из ${v.qty}` : ''}`;
