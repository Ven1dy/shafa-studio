/* Нагрузка на петли и направляющие: поля веса и таблица в разделе "Детализация" */
import { $ } from '../../../base/lib/dom.js';
import { f1, parseNum, pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';

/* поле: [ключ в Store, вес по умолчанию, кг] */
const FIELDS = { ftD: ['load-door', 1], ftB: ['load-drawer', 10] };
const MOST = 100; // кг

const loadOf = id => Store.num(...FIELDS[id]);

const NAME = {
  door: r => `Дверь, ${pl(r.hinges, 'петля', 'петли', 'петель')} Blum 79B9550`,
  drawer: () => 'Ящик модуля, Hettich KA 5632',
  nightstand: () => 'Ящик тумбы, HAFELE 422.25.258',
};

function verdict(r) {
  if (r.limit === null) return ['', 'Нагрузка по каталогу не найдена, уточните в паспорте направляющих'];
  if (!r.ok) return ['no', r.free < 0 ? `Перегрузка на ${f1(-r.free)} кг` : 'Размер двери вне таблицы Blum'];
  const spare = r.need && r.need < r.hinges ? `, по таблице хватило бы ${r.need} петель` : '';
  return ['yes', `Проходит, запас ${f1(r.free)} кг${spare}`];
}

export function fittings() {
  const rows = Verify.fittings(state.b, { door: loadOf('ftD'), drawer: loadOf('ftB') });
  for (const id in FIELDS) if (document.activeElement !== $(id)) $(id).value = f1(loadOf(id));
  $('ftT').tBodies[0].innerHTML = rows
    .map(r => {
      const [tone, text] = verdict(r);
      return `<tr>${[
        ['Узел', NAME[r.kind](r) + (r.qty > 1 ? `, ${r.qty} шт.` : '')],
        ['Свой вес, кг', f1(r.own)],
        ['С нагрузкой, кг', f1(r.all)],
        ['Предел, кг', r.limit === null ? '-' : f1(r.limit)],
        ['Результат', text],
      ]
        .map(([title, x], i) => `<td data-l="${title}"${i === 4 ? ` class="${tone}"` : ''}>${x}</td>`)
        .join('')}</tr>`;
    })
    .join('');
}

export function initFittings() {
  for (const id in FIELDS) {
    const [key, usual] = FIELDS[id];
    $(id).addEventListener('input', e => {
      const v = parseNum(e.target.value),
        ok = v === null || (v >= 0 && v <= MOST);
      e.target.setAttribute('aria-invalid', !ok);
      if (ok) Store.set(key, v === null || v === usual ? null : v);
    });
    $(id).addEventListener('blur', e => {
      e.target.removeAttribute('aria-invalid');
      fittings();
    });
  }
}
