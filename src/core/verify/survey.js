/* Обмер ниши: ширина с учетом наклона стен, щели, подкладки, запас по высоте и глубине */
import { WC } from '../calc/index.js';
import { f1, r1 } from '../../base/lib/format.js';

/* Лазерный уровень строит вертикальную плоскость вглубь ниши и горизонтальную линию. Замеры:
   a, c - от вертикальной линии до левой и правой стены: 3 высоты у фасада, затем 3 в глубине;
   f - от горизонтальной линии вниз до пола под опорами: слева и справа, у фасада и на глубине 600;
   t - от нее вверх до потолка у фасада, слева и справа; d - глубина в 3 точках */
export const HGT = [100, 1200, 2050]; // высоты замера стен от пола
const LEG = 6; // толщина опоры
const GAP = 3; // щель, которую закрывает герметик
const FLOOR = 15; // перепад пола, который выравнивают подкладками

const full = (l, n) => Array.isArray(l) && l.length === n && l.every(v => Number.isFinite(v) && v > 0);

/* Ширина прямоугольника, который проходит между стенами во всех точках сразу, и щели у фасада */
function walls(p, m, o, say, bad) {
  const left = Math.min(...m.a),
    right = Math.min(...m.c);
  o.clear = r1(left + right);
  o.niche = Math.floor(o.clear + 1e-6);
  o.narrow = r1(Math.min(...m.a.map((a, i) => a + m.c[i])));
  o.fits = p.niche <= o.clear + 0.05;
  // если шкаф из проекта не входит, щели считаются для предложенной ширины; изделие уже ниши на 2 мм
  o.at = o.fits ? p.niche : o.niche;
  const side = (o.clear - (o.at - 2)) / 2,
    lost = r1(o.narrow - o.clear);
  o.gapL = m.a.map(a => r1(a - left + side));
  o.gapR = m.c.map(c => r1(c - right + side));
  o.gap = Math.max(...o.gapL.slice(0, 3), ...o.gapR.slice(0, 3));
  if (!o.fits) bad(`Шкаф под нишу ${f1(p.niche)} мм не войдет: между стенами проходит ${f1(o.clear)} мм.`);
  else if (o.niche > p.niche)
    say(`Шкаф под нишу ${f1(p.niche)} мм войдет, но останется лишний зазор ${f1(o.clear - p.niche)} мм.`);
  else say(`Шкаф под нишу ${f1(p.niche)} мм войдет.`);
  if (lost > 0.5)
    say(`Самая узкая ширина ${f1(o.narrow)} мм, но из-за наклона стен прямой шкаф получает на ${f1(lost)} мм меньше.`);
  if (o.gap > GAP)
    say(
      `Наибольшая щель у фасада ${f1(o.gap)} мм, если ставить шкаф под нишу ${f1(o.at)} мм. До ${GAP} мм закрывает герметик, шире нужна планка или подрезка фасада по стене.`,
    );
}

/* Подкладки под опоры от самой высокой точки пола и запас до потолка */
function levels(p, m, o, say, bad) {
  const top = Math.min(...m.f),
    drop = r1(Math.max(...m.f) - top);
  o.shim = m.f.map(v => r1(LEG + v - top));
  say(drop ? `Перепад пола ${f1(drop)} мм. Все высоты считайте от самой высокой точки.` : 'Пол ровный.');
  if (drop > FLOOR) bad(`Перепад пола больше ${FLOOR} мм: подкладками не выровнять, нужна стяжка или цоколь.`);
  if (!full(m.t, 2)) return;
  const high = r1(top + Math.min(...m.t)),
    over = r1(high - p.H);
  if (over < 0) bad(`Фальшпанель ${f1(p.H)} мм не войдет: от высокой точки пола до потолка ${f1(high)} мм.`);
  else say(`До потолка над фальшпанелью останется ${f1(over)} мм.`);
}

function depth(m, say, bad) {
  const have = Math.min(...m.d),
    spare = r1(have - WC.DEEP);
  if (spare < 0) bad(`Глубины не хватает на ${f1(-spare)} мм: нужно ${WC.DEEP}, есть ${f1(have)}.`);
  else say(spare ? `Запас по глубине ${f1(spare)} мм.` : 'Глубина совпадает с нужной.');
}

/* p - размеры проекта, m - замеры { a, c, f, t, d }. Группа с пропущенным замером не рассчитывается */
export function survey(p, m) {
  const o = { ok: true, notes: [] },
    say = t => o.notes.push({ t }),
    bad = t => {
      o.ok = false;
      o.notes.push({ bad: true, t });
    };
  if (full(m.a, 6) && full(m.c, 6)) walls(p, m, o, say, bad);
  if (full(m.f, 4)) levels(p, m, o, say, bad);
  if (full(m.d, 3)) depth(m, say, bad);
  return o;
}
