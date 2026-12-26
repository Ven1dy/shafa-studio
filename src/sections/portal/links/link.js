/* Ссылка на текущее место и переход по ней */
import { Album } from '../../album/index.js';
import { WC } from '../../../core/calc/index.js';
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Link } from '../../../base/link/index.js';
import { TABS, SH } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { decorOf } from '../tabs/decor-list.js';
import { decorTint } from '../tabs/decor-look.js';
import { good, tab, about } from './guest.js';
import { drawParts, drawPart } from '../tabs/holes.js';
import { TRY, trio } from '../model/tryon.js';
import { sheetOf } from './part-card.js';
import { route } from './route.js';
import { DEF, fromStore } from '../sizes.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';

/* Переход по ссылке: сначала размеры, потом место. Адрес заменяется обычным, чтобы повторное сканирование сработало */
export function follow(k) {
  let p = k.bad ? null : Object.assign({}, DEF, k.p, { S: (k.p && k.p.S) || DEF.S, M: k.m || '' }, k.mix);
  const bad = k.bad || !good(p);
  if (bad) p = null;
  if (p) {
    state.guest = p;
    tab(p);
    fromStore();
  }
  const w = {};
  for (const m in k.tint) {
    const c = k.tint[m],
      q = TRY.find(x => x[1] === '#' + c),
      d = decorOf(c === 'oak' ? { oak: 1 } : { color: '#' + c });
    if (d)
      decorTint(d).then(v => {
        Scene.wear({ [m]: v });
        if (!state.sel) trio();
      });
    else w[m] = { color: '#' + c, name: q ? q[0].toLowerCase() : 'из ссылки' };
  }
  if (Object.keys(w).length) {
    Scene.wear(w);
    trio();
  }
  const v =
      k.part && !bad
        ? state.b.variants.find(v => v.key === k.part) || state.b.variants.find(v => v.n === parseInt(k.part))
        : null,
    t = v ? 'holes' : TABS.includes(k.tab) ? k.tab : 'model';
  if (v) {
    state.curV = state.b.variants.indexOf(v);
    drawParts();
    drawPart();
  }
  if (t === 'cut' && k.n) {
    state.curS = k.n - 1;
    state.hot = 0;
    drawSheet();
  }
  if (t === 'film' && k.n && Film.chaps[k.n - 1]) Film.chap(k.n - 1);
  history.replaceState(null, '', '#' + t);
  route();
  if (t === 'album' && k.n) Album.page(k.n);
  const no = bad
    ? 'Ссылка повреждена, поэтому открыт ваш проект.'
    : k.part && !v
      ? `Детали №${k.part} в этом проекте нет.`
      : '';
  if (no) {
    $('guest').hidden = false;
    $('guest').firstChild.textContent = no;
    $('guest').classList.add('bad');
  }
  if (v) sheetOf(v);
}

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

export function share() {
  const [o, n] = place(),
    tint = paintCode(),
    u = Link.url(Object.assign({ p: state.b.p, d: DEF, tint: o.part ? {} : tint }, o));
  $('lkI').textContent =
    `Наведите камеру телефона на код. Откроется ${n}. ${about(state.b.p)[0].toUpperCase() + about(state.b.p).slice(1)}${!o.part && Object.keys(tint).length ? ', с примеркой цвета' : ''}.${o.tab === 'cut' && state.T.cuts.some(c => c.own) ? ' Свои обрезки в ссылку не входят: на другом устройстве без копии ваших данных раскрой будет без них, а номера листов могут отличаться.' : ''}`;
  $('lkQ').innerHTML = Link.svg(u, 3, 'M');
  $('lkU').value = u;
  $('lkC').textContent = 'Скопировать ссылку';
  $('lkS').hidden = !Link.saved;
  $('lkG').hidden = !navigator.share;
  $('lk').showModal();
}

export function initLink() {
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
  $('lkG').onclick = () => navigator.share({ title: 'Гардероб в нишу', url: $('lkU').value }).catch(() => {});
}
