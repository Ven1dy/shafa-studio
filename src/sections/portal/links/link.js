/* Ссылка и QR-код на текущее место */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Link } from '../../../base/link/index.js';
import { TABS, SH } from '../base.js';
import { current } from '../projects/list.js';
import { initFollow } from './follow.js';
import { about } from './guest.js';
import { DEF } from '../sizes.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';
import { Store } from '../../../base/store/index.js';

const paintCode = () => {
  const o = {};
  for (const k of ['F', 'B', 'D']) {
    const t = Scene.tint(k);
    if (t && t.oak) o[k] = 'oak';
    else if (t && /^#[0-9a-f]{6}$/i.test(t.color || '')) o[k] = t.color.slice(1).toLowerCase();
  }
  return o;
};

function place() {
  const t = TABS.find(x => !$('p-' + x).hidden),
    N = { model: '3D-модель', film: 'анимация', spec: 'детализация', buy: 'закупка' };
  if ($('pc').open || t === 'holes' || (t === 'model' && state.sel)) {
    const v =
      $('pc').open || t === 'holes' ? state.b.variants[state.curV] : state.b.variants.find(v => v.n === state.sel);
    return [{ part: v.key }, `карточка детали №${v.key}, ${v.name}`];
  }
  if (t === 'cut') {
    const q = SH()[state.curS];
    return [{ tab: t, n: state.curS + 1 }, `раскрой, ${WC.sheetName(q)}`];
  }
  if (t === 'album') return [{ tab: t }, 'альбом чертежей'];
  return [{ tab: t }, N[t]];
}

/* Что откроется по ссылке на другом устройстве. Ссылка ведет на общедоступную страницу, где записей портала claude.ai нет */
const farText = () =>
  ['local', 'off'].includes(Store.mode)
    ? 'Проект хранится только на этом устройстве: на другом по ссылке будет создан проект с этими размерами, без названия, цен и отметок.'
    : 'В портале на claude.ai проект виден на всех ваших устройствах. Ссылка ведет на общедоступную страницу: там будет создан проект с этими размерами, без названия, цен и отметок.';

export function share() {
  const [o, n] = place(),
    tint = paintCode(),
    first = Store.project === Store.first,
    u = Link.url(Object.assign({ j: Store.project, p: state.b.p, d: DEF, tint: o.part ? {} : tint }, o));
  $('lkI').textContent =
    `Наведите камеру телефона на код. Откроется ${n}. ${about(state.b.p)[0].toUpperCase() + about(state.b.p).slice(1)}${!o.part && Object.keys(tint).length ? ', с примеркой цвета' : ''}.${o.tab === 'cut' && state.T.cuts.some(c => c.own) ? ' Свои обрезки в ссылку не входят: на другом устройстве без копии ваших данных раскрой будет без них, а номера листов могут отличаться.' : ''}${first ? '' : ' ' + farText()}`;
  $('lkF').hidden = !first;
  $('lkQ').innerHTML = Link.svg(u, 3, 'M');
  $('lkU').value = u;
  $('lkC').textContent = 'Скопировать ссылку';
  $('lkS').hidden = !Link.saved;
  $('lkG').hidden = !navigator.share;
  $('lk').showModal();
}

export function initLink() {
  initFollow();
  $('bLink').onclick = share;
  $('lkX').onclick = () => $('lk').close();
  $('lk').onclick = e => {
    if (e.target === $('lk')) $('lk').close();
  };
  $('lkU').onfocus = e => e.target.select();
  Link.onSave(() => {
    $('lkS').hidden = false;
  });
  $('lkC').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('lkU').value);
      $('lkC').textContent = 'Скопировано';
    } catch (e) {
      $('lkU').focus();
      $('lkU').select();
      $('lkC').textContent = 'Нажмите Ctrl C';
    }
  };
  $('lkG').onclick = () => navigator.share({ title: current().name, url: $('lkU').value }).catch(() => {});
}
