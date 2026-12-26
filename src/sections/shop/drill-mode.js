/* Сверление по шагам: переход по отверстиям, прогресс, следующая деталь */
import { $ } from '../../base/lib/dom.js';
import { Store } from '../../base/store/index.js';
import { save, saved } from './drill-keep.js';
import { drillPlan, tips } from './drill-plan.js';
import { drawDrill, words } from './drill-view.js';
import { awake, canSpeak, hush, speak, stopRepeat } from './session.js';

const D = () => $('drill');

let hands = null; // данные и обработчики от portal: list, key, done
let v = null; // открытое исполнение
let mark = ''; // ключ отметки "Просверлено" этого исполнения
let plan = []; // шаги одного экземпляра
let all = 0; // шагов во всех экземплярах
let n = 0; // сделано шагов, all - деталь готова
let tip = []; // подсказки, которые показаны перед шагом n
let from = -1; // место до нажатия "Экземпляр готов", -1 - нажатия не было
let voice = false;

const works = q => q.holes.length + q.cut.length > 0;

/* Номер следующей непросверленной детали по кругу, -1 - таких нет */
function nextPart() {
  const list = hands.list(),
    at = list.indexOf(v);
  for (let k = 1; k < list.length; k++) {
    const i = (at + k) % list.length;
    if (works(list[i]) && !Store.has(hands.key(list[i]))) return i;
  }
  return -1;
}

function show() {
  const next = n >= all ? hands.list()[nextPart()] : null,
    view = { v, plan, all, n, tip, next };
  drawDrill(view);
  if (voice) speak(words(view));
}

function place(to, fresh) {
  n = to;
  tip = n < all ? tips(v, plan, n, fresh) : [];
}

function load(i) {
  v = hands.list()[i];
  mark = hands.key(v);
  plan = drillPlan(v);
  all = plan.length * v.qty;
  from = -1;
  place(saved(mark, all), true);
}

function go() {
  if (n >= all) {
    const i = nextPart();
    if (i < 0) return D().close();
    load(i);
  } else if (tip.length) tip = [];
  else {
    from = -1;
    place(n + 1);
    save(mark, n, all);
  }
  show();
}

function back() {
  if (n < all && !tip.length && tips(v, plan, n).length) {
    tip = tips(v, plan, n);
  } else if (n > 0) {
    place(from < 0 ? n - 1 : from);
    if (from < 0) tip = [];
    from = -1;
    save(mark, n, all);
  }
  show();
}

function copyDone() {
  if (n >= all) return;
  const was = n;
  place((Math.floor(n / plan.length) + 1) * plan.length);
  save(mark, n, all);
  from = was;
  show();
}

/* Записи изменены на другом устройстве или пересчитаны размеры */
function refresh() {
  if (!D().open) return;
  const i = hands.list().findIndex(q => hands.key(q) === mark);
  if (i < 0) return D().close();
  v = hands.list()[i];
  if (saved(mark, all) === n) return;
  load(i);
  show();
}

export function openDrill(i, h) {
  hands = h;
  if (!works(hands.list()[i])) i = hands.list().findIndex(works);
  load(i);
  if (!D().open) D().showModal();
  awake(true);
  show();
  $('drGo').focus();
}

export function initDrill() {
  $('drGo').onclick = go;
  $('drBack').onclick = back;
  $('drAll').onclick = copyDone;
  $('drX').onclick = () => D().close();
  D().addEventListener('close', () => {
    awake(false);
    hush();
    const i = hands.list().indexOf(v);
    if (i >= 0) hands.done(i);
  });
  $('drV').hidden = !canSpeak();
  $('drV').onclick = e => {
    voice = !voice;
    e.currentTarget.setAttribute('aria-pressed', voice);
    if (voice) show();
    else hush();
  };
  // после нажатия на чертеж фокус вне окна, поэтому обработчик на документе; клавиши разделов страницы не срабатывают
  document.addEventListener('keydown', e => {
    if (!D().open) return;
    e.stopPropagation();
    stopRepeat(e);
    if (e.repeat || (e.code !== 'ArrowRight' && e.code !== 'ArrowLeft')) return;
    e.preventDefault();
    if (e.code === 'ArrowRight') go();
    else back();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && D().open) awake(true);
  });
  // расчет с новыми размерами идет в другом подписчике, поэтому проверка после всех
  Store.on(why => {
    if (why === 'open' && D().open) D().close();
    if (why !== 'mode') setTimeout(refresh);
  });
}
