/* Хранение отметок, цен и размеров по проектам: база портала на claude.ai или localStorage браузера */
import { apply, load, save, watch } from './local.js';
import { forget, listen, push } from './remote.js';
import { FIRST, isId, isKey, part, prefix, SHARED_PREFIX } from './scope.js';
import { TEXT } from './text.js';

const subs = [];
let m = {}; // записи всех проектов и общие, ключи с приставками
let project = FIRST; // открытый проект
let mode = window.claude ? 'wait' : 'local';
let loaded = !window.claude; // записи прочитаны полностью
const emit = why => subs.forEach(f => f(why));

const setMode = next => {
  mode = next;
  emit('mode');
};

/* Полная запись после сбоя означает, что место появилось: вместе с ней записано и недостающее */
const saveLocal = change => {
  if (!save(change)) mode = 'off';
  else if (mode === 'off') setMode('local');
};

/* Записывает несколько значений сразу, null удаляет запись. why - причина для подписчиков, pre - приставка области */
function put(map, why, pre = prefix(project)) {
  const change = {};
  for (const key of Object.keys(map).filter(isKey)) {
    const k = pre + key,
      v = map[key] === false || map[key] === '' || map[key] === undefined ? null : map[key];
    if ((m[k] === undefined ? null : m[k]) !== v) change[k] = v;
  }
  if (!Object.keys(change).length) return;
  apply(m, change);
  if (mode === 'local' || mode === 'off') saveLocal(change);
  else for (const k of Object.keys(change)) push(k, change[k]);
  emit(why);
}

function startLocal() {
  const early = { ...m }; // записано до ответа базы
  mode = 'local';
  loaded = true;
  try {
    m = Object.assign(load(), early);
  } catch (e) {
    mode = 'off';
  }
  if (Object.keys(early).length) saveLocal(early);
  watch(() => {
    try {
      m = load(m);
    } catch (e) {
      return;
    }
    emit('remote');
  });
}

async function start() {
  if (mode === 'local') return startLocal();
  const slow = setTimeout(() => mode === 'wait' && setMode('slow'), 10000);
  let db = null;
  try {
    db = await claude.use('db');
  } catch (e) {}
  if (!db) {
    clearTimeout(slow);
    forget();
    startLocal();
    return emit('remote');
  }
  listen(db, {
    onData(all, cached, clean) {
      m = all;
      if (!cached) {
        clearTimeout(slow);
        mode = clean ? 'db' : 'fail';
        loaded = true;
      }
      emit('remote');
    },
    onFail() {
      clearTimeout(slow);
      loaded = false; // изменения больше не приходят, записи могли устареть
      setMode('fail');
    },
    onWrite(ok, clean) {
      if (!ok) setMode('fail');
      else if (mode === 'fail' && clean) setMode('db');
    },
  });
}

/* Чтение и запись одной области. pre - функция: приставка открытого проекта меняется */
const area = pre => ({
  get: k => m[pre() + k],
  has: k => m[pre() + k] === true,
  num: (k, d) => (typeof m[pre() + k] === 'number' && isFinite(m[pre() + k]) ? m[pre() + k] : d),
  all: () => part(m, pre()),
  set: (k, v) => put({ [k]: v }, 'own', pre()),
  // запись из файла или переноса ключей: подписчики перечитывают и размеры
  put: map => put(map, 'remote', pre()),
});

export const Store = {
  ...area(() => prefix(project)),
  /* Общие записи: список проектов и каталог цен */
  shared: area(() => SHARED_PREFIX),
  /* Записи другого проекта */
  of: id => area(() => prefix(id)),
  /* Открывает проект. Подписчики получают 'open' и заменяют все, что относилось к прежнему проекту */
  open(id) {
    if (!isId(id) || id === project) return;
    project = id;
    emit('open');
  },
  /* first - вызывать раньше остальных: при смене проекта расчет выполняется до вывода разделов */
  on: (f, first) => (first ? subs.unshift(f) : subs.push(f)),
  first: FIRST,
  isId,
  start,
  /* Данные прочитаны полностью: до этого нельзя судить, что записи нет. Режим db этого не означает:
     он включается и после удачной записи, когда чтение не удалось */
  get ready() {
    return loaded;
  },
  get project() {
    return project;
  },
  get text() {
    return TEXT[mode === 'fail' && !loaded ? 'lost' : mode];
  },
  get mode() {
    return mode;
  },
};
