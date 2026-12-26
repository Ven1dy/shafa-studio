/* Раздел "Закупка": дата цен проекта, обновление из каталога, закрытие проекта */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { backHome } from '../links/guest.js';
import { askReopen } from '../projects/form-remove.js';
import { current } from '../projects/list.js';
import { state } from '../state.js';
import { price } from '../tabs/buy.js';
import { money } from '../tabs/decor-view.js';
import { billSum, otherSum, savedBill } from './bill.js';
import { closeWithBill, reopenWithReport } from './close.js';
import { differs } from './fix-list.js';
import { fixView } from './fix-view.js';
import { canUndo, forgetPast, refixWithUndo, undoLast } from './fix-undo.js';
import { fixed } from './rates.js';

const off = new Set(); // товары, у которых снят флажок
let open = false, // таблица раскрыта
  ask = false, // показан вопрос о закрытии проекта
  html = '';

const say = t => {
  $('fxMsg').textContent = t;
};
const sum = () => billSum(price);

/* Вызывается при каждом пересчете сметы. Без изменений разметка не заменяется */
export function showFix() {
  const guest = !!state.guest;
  if (guest) {
    ask = false;
    say('');
  }
  const next =
    fixed() || current().closed
      ? fixView({
          guest,
          closed: current().closed,
          saved: !!savedBill(),
          other: otherSum(price),
          ...differs(),
          off,
          open,
          ask,
          undo: canUndo(),
        })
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
  const before = sum();
  refixWithUndo(keys);
  showFix();
  say(`Обновлено цен: ${keys.length}. Изменение суммы сметы: ${money(sum() - before)}.`);
  focus('undo');
}

function undo() {
  if (!canUndo()) return;
  undoLast();
  showFix();
  say('Возвращены прежние цены проекта.');
}

const question = on => {
  ask = on;
  showFix();
  focus(on ? 'no' : 'close');
};

function reopen() {
  const text = reopenWithReport();
  showFix();
  say(text);
  focus('close');
}

/* Возврат из варианта, как кнопкой "Вернуть мой проект" */
function home() {
  backHome();
  showFix();
  say('Открыт ваш проект.');
  $('bFix').scrollIntoView({ block: 'nearest' });
  focus(current().closed ? 'reopen' : 'close');
}

const ACT = {
  home,
  reopen: () => askReopen(Store.project, reopen),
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
    closeWithBill();
    say('');
    focus('reopen');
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
    forgetPast();
    open = ask = false;
    say('');
    showFix();
  });
}
