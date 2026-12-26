/* Переход по ссылке: проект, размеры, примерка цвета, место */
import { Album } from '../../album/index.js';
import { Film } from '../../../three/film/index.js';
import { Link } from '../../../base/link/index.js';
import { TABS } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { decorOf } from '../tabs/decor-list.js';
import { decorTint } from '../tabs/decor-look.js';
import { good, tab, notice } from './guest.js';
import { drawParts, drawPart } from '../tabs/holes.js';
import { TRY, trio } from '../model/tryon.js';
import { freeName } from '../backup/load.js';
import { createProject, LINKED, openProject, projectOf } from '../projects/list.js';
import { sheetOf } from './part-card.js';
import { route } from './route.js';
import { DEF, fromStore, recordsOf } from '../sizes.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';
import { Store } from '../../../base/store/index.js';

let waiting = false; // проекта из ссылки нет в списке, но список не прочитан

/* Полный набор размеров из ссылки или null, если ссылка повреждена */
function sizesOf(k) {
  const p = k.bad ? null : Object.assign({}, DEF, k.p, { S: (k.p && k.p.S) || DEF.S, M: k.m || '' }, k.mix);
  return good(p) ? p : null;
}

/* Открывает проект ссылки и возвращает сообщение. p - размеры из ссылки. Ссылка без кода относится к первому проекту:
   такие QR-коды уже наклеены на детали. Если проекта нет, он создается с тем же кодом: отметки не попадут в первый
   проект, а копия данных с другого устройства подойдет по коду. Пока список не прочитан, follow() сюда не доходит */
function toProject(p, id = Store.first) {
  const found = !!projectOf(id);
  if (!found) {
    createProject({ name: freeName(LINKED), code: id });
    Store.of(id).put(recordsOf(p));
  }
  if (id !== Store.project) openProject(id);
  return found
    ? ''
    : 'Проекта из ссылки на этом устройстве не было, он создан с размерами из ссылки. Название, отметки и цены перенесите копией данных.';
}

/* Проект не прочитан, и другим его заменять нельзя: отметки записались бы в чужой проект. Адрес ссылки остается в строке */
function wait() {
  document.body.classList.remove('lobby'); // на страницах вне проекта сообщение скрыто
  notice(
    Store.mode === 'wait'
      ? 'Загружаю проект из ссылки...'
      : 'База не отвечает, проект из ссылки откроется после загрузки.',
    true,
  );
}

function wear(tint) {
  const w = {},
    id = Store.project;
  for (const m in tint) {
    const c = tint[m],
      q = TRY.find(x => x[1] === '#' + c),
      d = decorOf(c === 'oak' ? { oak: 1 } : { color: '#' + c });
    if (d)
      decorTint(d).then(v => {
        if (Store.project !== id) return; // цвет загружен после смены проекта
        Scene.wear({ [m]: v });
        if (!state.sel) trio();
      });
    else w[m] = { color: '#' + c, name: q ? q[0].toLowerCase() : 'из ссылки' };
  }
  if (Object.keys(w).length) {
    Scene.wear(w);
    trio();
  }
}

/* Открывает раздел ссылки. v - исполнение детали. Адрес заменяется обычным, чтобы повторное сканирование сработало */
function toPlace(k, v) {
  const t = v ? 'holes' : TABS.includes(k.tab) ? k.tab : 'model';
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
}

export function follow(k) {
  const p = sizesOf(k);
  waiting = !!p && !!k.j && !Store.ready && !projectOf(k.j);
  if (waiting) return wait();
  const said = p ? toProject(p, k.j) : 'Ссылка повреждена, поэтому открыт ваш проект.';
  if (p) {
    state.guest = p;
    tab(p);
    fromStore();
  }
  wear(k.tint);
  const v =
    k.part && p
      ? state.b.variants.find(v => v.key === k.part) || state.b.variants.find(v => v.n === parseInt(k.part))
      : null;
  toPlace(k, v);
  const no = p && k.part && !v ? `Детали №${k.part} в этом проекте нет.` : '';
  notice([said, no].filter(Boolean).join(' '));
  if (v) sheetOf(v);
}

/* Отложенный переход: route() снова вызывает follow(), и тот открывает проект или продолжает ждать */
export function initFollow() {
  Store.on(() => {
    if (!waiting) return;
    waiting = false;
    if (Link.parse(location.hash)) route(); // пользователь мог уйти в другой раздел
  });
}
