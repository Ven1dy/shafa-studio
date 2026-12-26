/* Кнопки карточки детали и загрузка фото */
import { $ } from '../../../base/lib/dom.js';
import { SH } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { openCompare } from '../tabs/decor.js';
import { decor } from '../tabs/decor-list.js';
import { decorTint } from '../tabs/decor-look.js';
import { drawParts, drawPart } from '../tabs/holes.js';
import { share } from '../links/link.js';
import { card } from './card.js';
import { groups2 } from './groups.js';
import { say3 } from './tools.js';
import { trio, wear, SETS, setOn, tn } from './tryon.js';
import { go } from '../links/route.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';
import { Scene } from '../../../three/scene/index.js';

/* Кнопки примерки декора. Возвращает false, если кнопка не относится к примерке */
function fitClick(d) {
  if (d.try) {
    state.tryK = state.tryK === d.try ? '' : d.try;
    trio();
    const f = $('card').querySelector(`[data-try="${d.try}"]`);
    if (f) f.focus();
  } else if (d.c) wear({ color: d.c, name: d.nm });
  else if (d.dec) {
    const k = state.tryK,
      id = Store.project;
    decorTint(decor(d.dec)).then(v => {
      if (Store.project !== id) return; // пока рисунок загружался, открыт другой проект
      Scene.wear({ [k]: v });
      trio();
    });
  } else if (d.var) openCompare(d.k, d.var);
  else if (d.back) {
    Scene.wear(d.back === 'all' ? { F: null, B: null, D: null } : { [state.tryK]: null });
    trio();
  } else if (d.set) {
    const q = SETS[d.set],
      n = q[0].toLowerCase();
    Scene.wear(setOn(+d.set) ? { F: null, B: null, D: null } : { F: tn(q[1], n), B: tn(q[2], n), D: tn(q[3], n) });
    trio();
  } else if (d.cmp) {
    Scene.tool('cmp');
    trio();
    say3(Scene.is('cmp') ? 'Слева декоры проекта, справа примерка. Границу можно двигать.' : '');
  } else return false;
  return true;
}

/* Кнопки выбранной детали: вид, ссылка, скрытие, переход к отверстиям и к листу раскроя */
function partClick(d) {
  if (d.a === 'z') Scene.focus();
  else if (d.a === 'q') share();
  else if (d.a === 'i') {
    Scene.hide();
    card(null);
    groups2();
  } else if (d.a === 'x') {
    Scene.clear();
    card(null);
    groups2();
  } else if (d.a === 'h') {
    state.curV = +d.v;
    drawParts();
    drawPart();
    go('holes');
  } else if (d.a === 's') {
    state.curS = SH().findIndex(q => q.s.put.some(p => p.n === state.sel));
    state.hot = state.sel;
    drawSheet();
    go('cut');
  }
}

function cardClick(e) {
  const x = e.target.closest('button');
  if (!x) return;
  const d = x.dataset;
  if (!fitClick(d)) partClick(d);
}

/* Свой цвет показывается на модели, пока движется указатель в палитре */
function colorInput(e) {
  if (e.target.id === 'tC') Scene.paint(state.tryK, { color: e.target.value, name: 'свой цвет' });
}

/* Выбор своего цвета закончен или выбран файл фото для примерки */
function cardChange(e) {
  if (e.target.id === 'tC') trio();
  if (e.target.id === 'tF' && e.target.files[0]) {
    const r = new FileReader(),
      id = Store.project;
    r.onload = () => {
      const i = new Image();
      i.onload = () => Store.project === id && wear({ img: i, name: 'ваше фото' });
      i.onerror = () => say3('Этот файл не открывается как картинка.');
      i.src = r.result;
    };
    r.readAsDataURL(e.target.files[0]);
  }
}

export function initModelCardEvents() {
  $('card').onclick = cardClick;
  $('card').addEventListener('input', colorInput);
  $('card').addEventListener('change', cardChange);
}
