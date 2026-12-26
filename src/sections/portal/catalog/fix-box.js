/* Раздел "Закупка": дата цен проекта, обновление из каталога, закрытие проекта */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { packFix } from '../../../core/catalog/index.js';
import { current } from '../projects/list.js';
import { state } from '../state.js';
import { price } from '../tabs/buy.js';
import { money } from '../tabs/decor-view.js';
import { differs } from './fix-list.js';
import { fixView } from './fix-view.js';
import { closeProject, fixed, refix, reopenProject } from './rates.js';

const off = new Set(); // товары, у которых снят флажок
let open = false, // таблица раскрыта
  ask = false, // показан вопрос о закрытии проекта
  past = [], // обновления, которые можно отменить: { date, was, now }, was и now - цены по ключам товаров
  html = '';

const say = t => {
  $('fxMsg').textContent = t;
};
const sum = () => state.BUY.reduce((a, x) => a + price(x) * x.q, 0);

/* Цены могли обновить на другом устройстве: тогда прежние цены не возвращаются */
const canUndo = () => {
  const rates = fixed()?.rates,
    last = past.at(-1);
  return !!(rates && last) && Object.keys(last.now).every(k => rates[k] === last.now[k]);
};

/* Вызывается при каждом пересчете сметы. Без изменений разметка не заменяется */
export function showFix() {
  const next =
    fixed() || current().closed
      ? fixView({ closed: current().closed, ...differs(), off, open, ask, undo: canUndo() })
      : '';
  if (next === html) return;
  html = next;
  const at = document.activeElement?.closest('#fxBox') && document.activeElement.dataset.f;
  $('fxBox').innerHTML = html;
  if (at) focus(at);
}

const focus = f =>
  [...$('fxBox').querySelectorAll('[data-f]')].find(e => e.dataset.f === f)?.focus({ preventScroll: true });

function update(keys) {
  if (!keys.length) return;
  const before = sum(),
    { date, rates } = fixed();
  refix(keys);
  const now = fixed().rates;
  past.push({
    date,
    was: Object.fromEntries(keys.map(k => [k, rates[k] || 0])),
    now: Object.fromEntries(keys.map(k => [k, now[k]])),
  });
  showFix();
  say(`Обновлено цен: ${keys.length}. Изменение суммы сметы: ${money(sum() - before)}.`);
  focus('undo');
}

function undo() {
  if (!canUndo()) return;
  const { date, was } = past.pop(),
    rates = { ...fixed().rates };
  for (const k in was) {
    if (was[k]) rates[k] = was[k];
    else delete rates[k];
  }
  Store.set('fix', packFix({ date, rates }));
  showFix();
  say('Возвращены прежние цены проекта.');
}

const question = on => {
  ask = on;
  showFix();
  focus(on ? 'no' : 'close');
};

const ACT = {
  some: () =>
    update(
      differs()
        .rows.map(x => x.key)
        .filter(k => !off.has(k)),
    ),
  all: () => update(differs().rows.map(x => x.key)),
  rest: () => update(differs().rest.map(x => x.key)),
  undo,
  close: () => question(true),
  no: () => question(false),
  yes() {
    ask = false;
    closeProject();
    say('');
    focus('reopen');
  },
  reopen() {
    reopenProject();
    say('Проект открыт, цены остались прежними.');
    focus('close');
  },
};

export function initFixBox() {
  const box = $('fxBox');
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) ACT[b.dataset.f]?.();
  });
  box.addEventListener('change', e => {
    const { key } = e.target.dataset;
    if (!key) return;
    if (e.target.checked) off.delete(key);
    else off.add(key);
    showFix();
  });
  // событие toggle не всплывает
  box.addEventListener(
    'toggle',
    e => {
      open = e.target.open;
    },
    true,
  );
  Store.on(why => {
    if (why !== 'open') return;
    off.clear();
    past = [];
    open = ask = false;
    say('');
    showFix();
  });
}
