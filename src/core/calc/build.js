/* Расчет: детали, строки, отверстия, вырезы, проверка */
import { addParts } from './added.js';
import { checkHoles } from './checks.js';
import { drillBack, drillFrontFrame } from './drill-center.js';
import { drillNightstand } from './drill-nightstand.js';
import { drillSides } from './drill-sides.js';
import { makeDrill } from './drill.js';
import { listRows } from './rows.js';
import { variants } from './variants.js';
import { WM } from '../model/index.js';

export function build(p) {
  p = Object.assign({ niche: 1650, H: 2697, P: 694, S: [WM.SH0, WM.SH0], ...WM.MIX }, p);
  const W = p.niche - 2,
    m = WM.build(Object.assign({}, p, { W, Wb: W })),
    parts = m.parts.map(q => Object.assign({}, q, { box: q.box.slice(), holes: [], cutouts: [] }));
  const by = c => parts.filter(q => q.code === c);
  const sideOf = q => (q.box[0] + q.box[3] / 2 > W / 2 ? 1 : 0);

  // фасады ящиков: лицо петли доходит до d = 18 + 23 = 41, фасад начинаем с 45
  if (p.doors) {
    for (const q of by('df')) {
      q.box[2] = 45;
      q.box[5] = 525;
      q.L = 525;
      q.note = 'на 7 мм уже чертежа: место под петлю двери';
    }
    for (const q of by('nak')) q.note = '2 выреза 75 x 80 мм под петли; 2 мм - к проходу';
  }
  addParts(p, W, parts);

  const rows = listRows(parts, sideOf);

  const { joints, errs, drill, J, conf, mini, dow, screw, anchor } = makeDrill();

  drillSides({ p, W, parts, by, drill, J, conf, mini, dow, screw });
  const mid = drillBack(p, W, by, conf, anchor);
  drillFrontFrame({ p, W, by, conf, screw, anchor, mid });
  drillNightstand({ by, J, conf, mini, dow, screw, anchor });

  checkHoles(parts, errs);

  return { p, W, parts, rows, joints, errs, LP: m.LP, m, variants: variants(parts, rows) };
}
