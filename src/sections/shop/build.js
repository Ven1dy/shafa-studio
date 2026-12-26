/* Режим сборки: переход по шагам, отметки, голос */
import { $ } from '../../base/lib/dom.js';
import { Store } from '../../base/store/index.js';
import { clearShots, draw, picture, speech } from './build-view.js';
import { awake, canSpeak, hush, speak, stopRepeat } from './session.js';
import { state } from './state.js';

let list = []; // шаги от portal
let cur = 0; // открытый шаг, list.length - все собрано
let version = ''; // размеры и состав, для которых получен list
let voice = false;
let past = []; // отметки шагов, собранных в этом окне, по порядку: по ним идет "Назад"
const taken = new Set(); // взятые детали: "отметка шага|деталь|количество", до перезагрузки страницы

const D = () => $('bs');
const done = i => Store.has(list[i].mark);

/* Первый несобранный шаг после from, затем с начала списка */
function next(from) {
  const open = list.map((_, i) => i).filter(i => !done(i));
  return open.find(i => i > from) ?? open[0] ?? list.length;
}

function show(quiet) {
  draw(list, cur, { count: list.filter((_, i) => done(i)).length, marked: cur < list.length && done(cur), taken });
  $('bsBack').disabled = !cur && !past.length;
  if (quiet) return;
  $('bsSide').scrollTop = 0;
  picture(Math.min(cur, list.length - 1), state.H.build.shot);
  if (voice) speak(speech(list, cur));
}

function load() {
  list = state.H.build.list();
  version = state.H.build.version();
  clearShots();
}

export function openBuild() {
  load();
  cur = next(-1);
  if (!D().open) D().showModal();
  past = [];
  awake(true);
  show();
  $('bsNext').focus();
}

/* Как в режиме распила: "Назад" возвращает работу и снимает ее отметку */
function step(d) {
  if (d > 0) {
    if (cur >= list.length) {
      D().close();
      return;
    }
    past.push(list[cur].mark);
    Store.set(list[cur].mark, true);
    cur = next(cur);
  } else {
    // уже отмеченные шаги были пропущены, возврат идет к шагу, с которого пришли
    const from = list.findIndex(s => s.mark === past.at(-1));
    past.pop();
    if (from < 0 && !cur) return;
    cur = from < 0 ? cur - 1 : from;
    Store.set(list[cur].mark, null);
  }
  show();
}

/* Отметки или состав изменены на другом устройстве */
function sync() {
  if (!D().open) return;
  if (state.H.build.version() === version) {
    show(true);
    return;
  }
  const mark = cur < list.length ? list[cur].mark : '';
  load();
  const same = list.findIndex(s => s.mark === mark);
  cur = same < 0 ? next(-1) : same;
  show();
}

/* Открыт другой проект: у его шагов такие же отметки, взятые детали прежнего проекта к ним не относятся */
function forget() {
  if (D().open) D().close();
  list = [];
  past = [];
  taken.clear();
  clearShots();
}

export function initBuild() {
  $('bsNext').onclick = () => step(1);
  $('bsBack').onclick = () => step(-1);
  $('bsX').onclick = () => D().close();
  $('bsFilm').onclick = () => {
    const i = cur;
    D().close();
    state.H.build.film(i);
  };
  $('bsL').onclick = e => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    const k = b.dataset.t,
      on = !taken.has(k);
    if (on) taken.add(k);
    else taken.delete(k);
    b.setAttribute('aria-pressed', on);
  };
  $('bsV').hidden = !canSpeak();
  $('bsV').onclick = e => {
    voice = !voice;
    e.currentTarget.setAttribute('aria-pressed', voice);
    if (voice) speak(speech(list, cur));
    else hush();
  };
  D().addEventListener('close', () => {
    awake(false);
    hush();
  });
  D().addEventListener('keydown', e => {
    stopRepeat(e);
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.code];
    if (!d) return;
    e.preventDefault();
    // удержание клавиши не отмечает несколько шагов подряд
    if (!e.repeat) step(d);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && D().open) awake(true);
  });
  // portal пересчитывает проект в своем обработчике, список читается после него
  Store.on(why => {
    if (why === 'remote') Promise.resolve().then(sync);
    if (why === 'open') forget();
  });
}
