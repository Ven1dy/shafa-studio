/* Обмер ниши: точки замера, поля ввода, пример */
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';

/* Группы замеров, как в verify/survey.js: число точек и наибольшее значение, мм */
const GROUPS = { a: [6, 2500], c: [6, 2500], f: [4, 3000], t: [2, 3500], d: [3, 3000] };
const LETTER = { a: 'Л', c: 'П', f: 'Н', t: 'В', d: 'Г' };
export const KEYS = Object.keys(GROUPS).flatMap(k => Array.from({ length: GROUPS[k][0] }, (_, i) => k + i));

export const LEVEL = ['низ, 100 мм от пола', 'середина, 1200 мм', 'верх, 2050 мм'];
export const FLOOR = ['слева у фасада', 'слева на глубине 600', 'справа у фасада', 'справа на глубине 600'];
export const SIDES = ['слева', 'справа'];

/* Выдуманные замеры для кнопки "Показать пример" */
export const DEMO = {
  a: [829, 826, 824, 828, 826, 825],
  c: [826, 827, 829, 825, 827, 828],
  f: [1000, 1002, 1003, 1004],
  t: [1706, 1708],
  d: [1129, 1127, 1130],
};

/* Замер "a2": группа a, точка 2 */
export const split = key => [key[0], +key.slice(1)];
export const mark = key => LETTER[key[0]] + (+key.slice(1) + 1);
export const fits = (key, v) => v === null || (v > 0 && v <= GROUPS[key[0]][1]);

export const saved = () => {
  const m = {};
  for (const k in GROUPS) m[k] = Array.from({ length: GROUPS[k][0] }, (_, i) => Store.num('sv-' + k + i, null));
  return m;
};

const cell = (key, name) =>
  `<label><b>${mark(key)}</b><span class="vh">${name}</span><input data-sv="${key}" inputmode="decimal" autocomplete="off" aria-label="${name}, мм"></label>`;

const row = (key, title, name) => `<span>${title}</span>${cell(key, name)}`;

function wallRows(back) {
  const where = back ? 'в глубине' : 'у фасада',
    i = back * 3;
  return (
    `<h4>${back ? 'В глубине, у задней стены' : 'У фасада'}</h4>` +
    [2, 1, 0]
      .map(
        h =>
          row('a' + (i + h), LEVEL[h], `Влево, ${where}, ${LEVEL[h]}`) +
          cell('c' + (i + h), `Вправо, ${where}, ${LEVEL[h]}`),
      )
      .join('')
  );
}

/* Поля ввода создаются один раз, при первом открытии */
export function makeForm() {
  if ($('svF').firstChild) return;
  $('svF').innerHTML =
    `<fieldset><legend>1. От вертикальной линии до стен</legend><p class="mut small">Поставьте лазерный уровень так, чтобы вертикальная линия шла вглубь ниши, перпендикулярно фасаду. Уровень не двигайте, пока не снимете все 12 размеров.</p><div class="svt"><span></span><b>влево</b><b>вправо</b>${wallRows(0)}${wallRows(1)}</div></fieldset>` +
    `<fieldset><legend>2. От горизонтальной линии до пола и потолка</legend><p class="mut small">Вниз до пола там, где встанут опоры, и вверх до потолка у фасада.</p><div class="svt two">${FLOOR.map((t, i) => row('f' + i, 'пол ' + t, 'До пола ' + t)).join('')}${SIDES.map((t, i) => row('t' + i, 'потолок ' + t, 'До потолка ' + t)).join('')}</div></fieldset>` +
    `<fieldset><legend>3. Глубина от линии фасада</legend><div class="svt two">${['слева', 'посередине', 'справа'].map((t, i) => row('d' + i, t, 'Глубина ' + t)).join('')}</div></fieldset>`;
}

/* Значения в поля. Поле под курсором и поле с ошибкой не перезаписываются, если не указано all */
export function fillForm(m, { all, locked, bad }) {
  for (const e of $('svF').querySelectorAll('[data-sv]')) {
    const key = e.dataset.sv,
      [k, i] = split(key),
      v = m[k][i];
    if (all || (document.activeElement !== e && !bad.has(key))) e.value = v === null ? '' : f1(v);
    e.readOnly = locked;
    e.setAttribute('aria-invalid', bad.has(key));
  }
}
