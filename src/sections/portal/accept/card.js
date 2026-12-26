/* Приемка: поля фактических размеров в карточке детали */
import { $ } from '../../../base/lib/dom.js';
import { f1, parseNum } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { openCard } from '../links/part-card.js';
import { state } from '../state.js';
import { Verify } from '../../../core/verify/index.js';
import { factKey, readAll, readFact, writeFact } from './facts.js';

/* Поля: id, ключ записи, наибольшее значение, мм */
const FIELDS = [
  ['fcL', 'L', 5000],
  ['fcW', 'W', 5000],
  ['fcD', 'D', 50],
];

let cur = null; // исполнение детали в карточке
let at = 0; // номер штуки в исполнении
let seen = ''; // ключ штуки, значения которой сейчас в полях

export function factCard(v) {
  const l = readAll(v);
  if (cur !== v) {
    cur = v;
    at = Math.max(0, l.indexOf(null));
  }
  const r = l[at],
    got = l.filter(Boolean).length,
    wrong = l.filter(x => x && !x.ok).length,
    // поле под курсором не перезаписывается, пока в карточке та же штука
    same = seen === factKey(v, at);
  seen = factKey(v, at);
  $('fcT').textContent = v.qty > 1 ? `Деталь ${at + 1} из ${v.qty}` : 'Одна деталь';
  $('fcP').disabled = !at;
  $('fcN').disabled = at === v.qty - 1;
  $('fcP').hidden = $('fcN').hidden = v.qty < 2;
  for (const [id, k] of FIELDS) {
    const e = $(id);
    if (!same || document.activeElement !== e) {
      e.value = r && typeof r.fact[k] === 'number' ? f1(r.fact[k]) : '';
      e.setAttribute('aria-invalid', false);
    }
    e.placeholder = f1(k === 'D' ? 0 : v[k]);
  }
  $('fcI').textContent =
    `Допуск ${f1(Verify.TOL)} мм на размер, до ${Verify.SQ} мм на разность диагоналей. Диагональ по проекту ${f1(Verify.diag(v))} мм.`;
  const text = !r ? 'Не проверена' : r.ok ? 'В размере' : r.l.join(', ');
  $('fcS').className = !r ? '' : r.ok ? 'yes' : 'no';
  $('fcS').textContent = text[0].toUpperCase() + text.slice(1);
  $('fcA').textContent = v.qty > 1 ? `Остальные в размере: ${v.qty - got}` : 'В размере';
  $('fcA').hidden = got === v.qty;
  $('fcC').hidden = !got;
  $('fcG').textContent = `Проверено ${got} из ${v.qty}${wrong ? `, с отклонением ${wrong}` : ''}`;
}

/* Открывает карточку на штуке i исполнения v */
export function openFact(v, i) {
  cur = v;
  at = i;
  seen = '';
  openCard(v, true);
}

/* Следующее исполнение с непроверенными деталями, поиск по кругу после v */
function nextPart(v) {
  const l = state.b.variants,
    i = v ? l.indexOf(v) + 1 : 0;
  return [...l.slice(i), ...l.slice(0, i)].find(x => readAll(x).includes(null));
}

export function openNext(after) {
  const v = nextPart(after);
  if (v) openFact(v, readAll(v).indexOf(null));
  return !!v;
}

/* Размеры или записи изменились, в том числе с другого устройства. Если открытая деталь пересчитана, карточка
   строится заново, если такой детали больше нет - закрывается */
export function syncFact() {
  if (!cur) return;
  const v = state.b.variants.find(x => x.key === cur.key),
    changed = v !== cur;
  if (changed) {
    cur = v || null;
    at = v ? Math.min(at, v.qty - 1) : 0;
    seen = '';
  }
  if (!$('pc').open) return;
  if (!v) $('pc').close();
  else if (changed) openCard(v, true);
  else factCard(v);
}

/* Открыт другой проект: выбранная деталь относилась к прежнему */
export function forgetFact() {
  cur = null;
  at = 0;
  seen = '';
}

function typed() {
  const values = FIELDS.map(([id]) => parseNum($(id).value)),
    ok = values.map((x, i) => x === null || (Math.abs(x) <= FIELDS[i][2] && (x > 0 || FIELDS[i][1] === 'D')));
  FIELDS.forEach(([id], i) => $(id).setAttribute('aria-invalid', !ok[i]));
  if (ok.includes(false)) return;
  writeFact(cur, at, values);
  factCard(cur);
}

/* Записывает value всем штукам, для которых test вернул true */
function setAll(value, test) {
  const v = cur;
  for (let i = 0; i < v.qty; i++) if (test(readFact(v, i))) Store.set(factKey(v, i), value);
  seen = '';
  factCard(v);
}

export function initAcceptCard() {
  $('fcP').onclick = () => {
    at--;
    factCard(cur);
  };
  $('fcN').onclick = () => {
    at++;
    factCard(cur);
  };
  for (const [id] of FIELDS) $(id).addEventListener('input', typed);
  $('fcA').onclick = () => setAll('ok', r => !r);
  $('fcC').onclick = () => {
    at = 0;
    setAll(null, r => r);
  };
  $('fcX').onclick = () => {
    if (!openNext(cur)) $('fcG').textContent = 'Все детали проверены.';
  };
}
