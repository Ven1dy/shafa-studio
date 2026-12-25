/* Хранение отметок, цен и размеров: база портала на claude.ai или localStorage браузера */
import { TEXT } from './text.js';

const KEY = 'garderob-v1';
const subs = [];
const queue = new Map();
const busy = new Set();
let m = {};
let col = null;
let mode = window.claude ? 'wait' : 'local';
const emit = why => subs.forEach(f => f(why));

const readLocal = () => {
  try {
    m = Object.assign(JSON.parse(localStorage.getItem(KEY)) || {}, m);
  } catch (e) {
    mode = 'off';
  }
};

const saveLocal = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch (e) {
    mode = 'off';
  }
};

// одна запись на документ за раз, последнее значение побеждает
async function flush(k) {
  if (!col || busy.has(k) || !queue.has(k)) return;
  busy.add(k);
  const v = queue.get(k);
  let bad = false;
  try {
    await col.doc(k).set({ v });
  } catch (e) {
    bad = true;
    if (e && e.code === 'unavailable') {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 800));
      try {
        await col.doc(k).set({ v });
        bad = false;
      } catch (x) {}
    }
  }
  busy.delete(k);
  if (queue.get(k) === v) queue.delete(k);
  if (bad) {
    mode = 'fail';
    emit('mode');
  } else if (mode === 'fail') {
    mode = 'db';
    emit('mode');
  }
  flush(k);
}

/* Записывает несколько значений сразу, null удаляет запись. why - причина для подписчиков */
function put(map, why) {
  let changed = false;
  const local = mode === 'local' || mode === 'off';
  for (const k of Object.keys(map)) {
    const v = map[k] === false || map[k] === '' || map[k] === undefined ? null : map[k];
    if ((m[k] === undefined ? null : m[k]) === v) continue;
    changed = true;
    if (v === null) delete m[k];
    else m[k] = v;
    if (local) continue;
    queue.set(k, v);
    flush(k);
  }
  if (!changed) return;
  if (local) saveLocal();
  emit(why);
}

async function start() {
  if (mode === 'local') {
    readLocal();
    return;
  }
  const slow = setTimeout(() => {
    if (mode === 'wait') {
      mode = 'slow';
      emit('mode');
    }
  }, 10000);
  let db = null;
  try {
    db = await claude.use('db');
  } catch (e) {}
  if (!db) {
    clearTimeout(slow);
    mode = 'local';
    queue.clear();
    readLocal();
    emit('remote');
    return;
  }
  col = db.collection('marks');
  col.onSnapshot(
    s => {
      const n = {};
      s.docs.forEach(d => {
        const v = (d.data() || {}).v;
        if (['boolean', 'number', 'string'].includes(typeof v)) n[d.id] = v;
      });
      queue.forEach((v, k) => {
        if (v === null) delete n[k];
        else n[k] = v;
      });
      m = n;
      if (!s.metadata.fromCache) {
        clearTimeout(slow);
        mode = 'db';
      }
      emit('remote');
    },
    () => {
      clearTimeout(slow);
      mode = 'fail';
      emit('mode');
    },
  );
  [...queue.keys()].forEach(flush);
}

export const Store = {
  get: k => m[k],
  has: k => m[k] === true,
  num: (k, d) => (typeof m[k] === 'number' && isFinite(m[k]) ? m[k] : d),
  all: () => ({ ...m }),
  set: (k, v) => put({ [k]: v }, 'own'),
  // запись из файла или переноса ключей: подписчики перечитывают и размеры
  put: map => put(map, 'remote'),
  on: f => subs.push(f),
  start,
  get text() {
    return TEXT[mode];
  },
  get mode() {
    return mode;
  },
};
