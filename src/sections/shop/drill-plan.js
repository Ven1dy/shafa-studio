/* Порядок сверления детали: сторона, сверло с глубиной, координаты; подсказки перед группой */
import { WC } from '../../core/calc/index.js';
import { f1 } from '../../base/lib/format.js';

const SIDES = [1, 2, 'u0', 'u1', 'v0', 'v1'];

/* Шаги одного экземпляра. Отверстие: h, i - номер в v.holes, side, x, y, d, t (0 - насквозь). Вырез: cut, i - номер в v.cut */
export function drillPlan(v) {
  const steps = [];
  let tool = '';
  for (const side of SIDES) {
    const sets = new Map();
    v.holes.forEach((h, i) => {
      if ((h.f || h.side) !== side) return;
      const [x, y] = WC.xy(v, h),
        t = h.thru ? 0 : h.t,
        key = h.d + 'x' + t;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push({ h, i, side, x, y, d: h.d, t });
    });
    // сверло, которое уже в патроне, идет первым: меньше перестановок при смене стороны
    const order = [...sets].sort(
      ([a, [p]], [c, [q]]) => (c === tool) - (a === tool) || p.d - q.d || (p.t || 1e9) - (q.t || 1e9),
    );
    for (const [key, list] of order) {
      steps.push(...list.sort((a, c) => a.x - c.x || a.y - c.y));
      tool = key;
    }
    if (side === 1) v.cut.forEach((cut, i) => steps.push({ cut, i, side }));
  }
  return steps;
}

const deep = s => (s.t ? `упор глубины ${f1(s.t)} мм` : 'сверлить насквозь, без упора');

function toolTip(s, was) {
  if (was && was.d === s.d) return was.t === s.t ? '' : `Сверло прежнее Ø${f1(s.d)}, ${deep(s)}`;
  return `Поставить сверло Ø${f1(s.d)}, ${deep(s)}`;
}

/* Подписи левого и нижнего края показанной стороны. Подпись "левый край" слева ничего не добавляет */
export function edges(v, back) {
  const left = v.lab[back ? 1 : 0];
  return [left === 'левый край' ? '' : left, v.lab[2]];
}

function layTip(v, back) {
  const [left, low] = edges(v, back),
    at = [left && `слева край "${left}"`, low && `снизу край "${low}"`].filter(Boolean).join(', ');
  return `Положить деталь ${back ? 'оборотом' : 'лицом'} вверх${at ? ': ' + at : ''}`;
}

/* Что сделать перед шагом n по всем экземплярам, пустой список - ничего. fresh - окно только открыто, инструмент неизвестен */
export function tips(v, plan, n, fresh) {
  const at = n % plan.length,
    s = plan[at],
    first = fresh || !at,
    was = first ? null : plan[at - 1],
    out = [];
  if (first && v.qty > 1) out.push(`Взять деталь ${Math.floor(n / plan.length) + 1} из ${v.qty}`);
  if (first) out.push(layTip(v, s.side === 2));
  else if (s.side !== was.side && (s.side === 2 || was.side === 2)) out.push('Перевернуть деталь слева направо');
  if (s.h && !s.h.f && (first || s.side !== was.side))
    out.push(`${first ? 'Сверлить' : 'Повернуть деталь, сверлить'} ${WC.where(v, s.h)}`);
  if (s.cut) {
    if (first || !was.cut) out.push(`Вырезы лобзиком: ${v.cut.length} шт.`);
    return out;
  }
  let last = null;
  for (let k = n - 1; !fresh && k >= 0 && k >= n - plan.length && !last; k--)
    if (plan[k % plan.length].h) last = plan[k % plan.length];
  const change = toolTip(s, last);
  return change ? [...out, change] : out;
}
