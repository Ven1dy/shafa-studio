/* Сборка по шагам: детали и крепеж каждого шага. steps - список шагов, add - коды новых деталей, move - перемещаемых */
import { staplesAt } from './totals.js';

/* Код фурнитуры (как в списке закупки) для вида соединения и вида отверстия */
const JOINT = { conf: 'confirmat', mini: 'minifix', dow: 'dowel', screw: 'screw-30', hinge: 'hinge', anchor: 'anchor' };
const HOLE = { hs: 'screw-15', hp: 'screw-17', rc: 'euro', rr: 'screw-14', rb: 'screw-14' };

const adds = (steps, code) => steps.findIndex(s => s.add && s.add[code]);
const moves = (steps, code) => steps.findIndex(s => s.move && s.move.includes(code));

/* Шаг, на котором ставится соединение: когда на месте обе детали. a и b - коды деталей */
export function jointStep(steps, kind, a, b) {
  if (kind === 'anchor') return moves(steps, a);
  if (kind === 'runner') return a === 'ns' ? adds(steps, 'nds') : moves(steps, 'ds');
  // стойка с модулем 2 и фальшпанель с крышкой соединяются после установки в нишу
  if ((a === 'st' && b === 'b2') || (a === 'kf1' && b === 'mt')) return moves(steps, a);
  return Math.max(adds(steps, a), adds(steps, b));
}

/* Для каждого шага: parts - исполнения { v, qty }, hard - фурнитура { code, qty }, from - номера шагов (с нуля), на
   которых собрано то, что теперь перемещается. qty = null: расчет не делит количество по шагам */
export function assembly(b, steps) {
  const out = steps.map(() => ({ parts: [], hard: [], from: [] })),
    code = Object.fromEntries(b.parts.map(q => [q.id, q.code])),
    count = steps.map(() => ({})),
    use = (i, key, n) => {
      if (n && out[i]) count[i][key] = (count[i][key] || 0) + n;
    },
    extra = k => b.m.extra.filter(x => x.k === k).length;

  for (const v of b.variants) out[adds(steps, v.row.code)].parts.push({ v, qty: v.qty });
  steps.forEach((s, i) => {
    out[i].from = [...new Set((s.move || []).map(c => adds(steps, c)).filter(n => n >= 0))].sort((x, y) => x - y);
  });

  for (const j of b.joints) {
    const i = jointStep(steps, j.kind, code[j.a], code[j.b]);
    if (j.kind !== 'runner') use(i, JOINT[j.kind], 1);
    // на ящик две направляющие, они продаются комплектом
    else use(i, code[j.a] === 'ns' ? 'rail-n' : 'rail', 0.5);
    if (j.kind === 'hinge') use(i, 'plate', 1);
  }
  const doors = adds(steps, 'door'),
    rails = moves(steps, 'ds');
  for (const q of b.parts)
    for (const h of q.holes) if (HOLE[h.kind]) use(/^h/.test(h.kind) ? doors : rails, HOLE[h.kind], 1);
  use(doors, 'handle', extra('handle'));
  use(moves(steps, 'st'), 'leg', extra('leg'));
  const { back, sides } = staplesAt(b);
  use(adds(steps, 'h2'), 'staple', back);
  use(adds(steps, 'h1'), 'staple', sides);

  out.forEach((s, i) => (s.hard = Object.entries(count[i]).map(([c, qty]) => ({ code: c, qty }))));
  // уголки соединяют крышки модулей с фасадами и фальшпанель с каркасом, клей держит стеновую панель
  for (const [c, part] of [
    ['bracket', 'mt'],
    ['bracket', 'fal1'],
    ['glue', 'pl'],
  ])
    out[adds(steps, part)].hard.push({ code: c, qty: null });
  return out;
}
