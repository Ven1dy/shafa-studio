/* Обмер ниши: вывод результата и текст для копирования */
import { $ } from '../../../base/lib/dom.js';
import { esc, f1 } from '../../../base/lib/format.js';
import { inside } from '../sizes.js';
import { ZOOM } from './drawing.js';
import { FLOOR, LEVEL, SIDES } from './points.js';

const tile = (v, text) => `<div><b>${f1(v)}</b>${text}</div>`;

/* r - результат Verify.survey */
export function showResult(r) {
  const nums = r.clear
      ? `<div class="nums">${tile(r.clear, 'мм проходит между стенами')}${tile(r.gap, 'мм наибольшая щель у фасада')}${r.shim ? tile(Math.max(...r.shim), 'мм самая толстая подкладка') : ''}</div>`
      : '',
    note = r.clear
      ? `<p class="mut small">На чертеже отклонения стен увеличены в ${ZOOM} раз. Сплошная стена у фасада, пунктир в глубине. Цифры у стен: щель, под полом: высота подкладки, мм.</p>`
      : '',
    beyond =
      r.niche && !inside('pW', r.niche)
        ? `<p class="bad">Ширина вне расчета портала: он работает для ниш от ${$('pW').min} до ${$('pW').max} мм.</p>`
        : '';
  $('svR').innerHTML =
    `${nums}<ul>${r.notes.map(n => `<li${n.bad ? ' class="bad"' : ''}>${esc(n.t)}</li>`).join('')}</ul>${note}${beyond}`;
}

export function surveyText(m, r) {
  const v = x => (x === null ? 'нет' : f1(x)),
    walls = back =>
      LEVEL.map((t, i) => `${back ? 'в глубине' : 'у фасада'}, ${t}: ${v(m.a[back + i])} / ${v(m.c[back + i])}`);
  return [
    'Обмер ниши, мм',
    'От вертикальной линии влево / вправо:',
    ...walls(0),
    ...walls(3),
    ...FLOOR.map((t, i) => `до пола ${t}: ${v(m.f[i])}`),
    ...SIDES.map((t, i) => `до потолка ${t}: ${v(m.t[i])}`),
    'Глубина слева / посередине / справа: ' + m.d.map(v).join(' / '),
    '',
    ...r.notes.map(n => n.t),
  ].join('\n');
}
