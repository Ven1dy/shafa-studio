/* База портала на claude.ai: очередь записи и получение изменений */
const queue = new Map();
const busy = new Set();
const failed = new Map(); // ключ -> отклоненная запись { v, count, time, base }
const sent = new Map(); // ключ -> последнее известное значение документа, записанного в этой вкладке
const PAUSE = 5000; // мс между повторами: снимок, который вызван самим повтором, новый повтор не начинает
const MOST = 5; // отказов базы, после которых значение больше не отправляется. Обрыв связи не считается
let col = null;
let report = () => {}; // report(ok, clean): результат последней записи, clean - отклоненных записей не осталось

const write = (k, v) => col.doc(k).set({ v });

// одна запись на документ за раз, последнее значение побеждает
async function flush(k) {
  if (!col || busy.has(k) || !queue.has(k)) return;
  busy.add(k);
  const v = queue.get(k);
  let ok = true,
    offline = false;
  try {
    await write(k, v);
  } catch (e) {
    ok = false;
    offline = e?.code === 'unavailable';
    if (offline) {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 800));
      try {
        await write(k, v);
        ok = true;
      } catch (x) {}
    }
  }
  busy.delete(k);
  // за время записи значение могло измениться: тогда результат прежнего не важен
  if (queue.get(k) === v) {
    queue.delete(k);
    if (ok) {
      failed.delete(k);
      sent.set(k, v);
    } else {
      const { count = 0, base } = failed.get(k) || {};
      failed.set(k, { v, count: count + !offline, time: Date.now(), base });
    }
  }
  report(ok, !failed.size);
  flush(k);
}

/* Повторяет отклоненные записи. Вызывается при новой записи и при ответе базы */
function retry() {
  for (const [k, f] of failed) {
    if (queue.has(k) || f.count >= MOST || Date.now() - f.time < PAUSE) continue;
    queue.set(k, f.v);
    flush(k);
  }
}

export function push(k, v) {
  failed.delete(k);
  queue.set(k, v);
  flush(k);
  retry();
}

export const forget = () => queue.clear();

/* После отказа значение остается на странице. Если в базе с тех пор появилось другое, действует оно.
   base - значение базы после отказа; свое значение в ответе базы бывает и до отказа, оно ничего не означает */
function settle(n) {
  for (const [k, f] of failed) {
    const now = n[k] ?? null;
    if (now === f.v || queue.has(k)) continue;
    if (f.base === undefined) f.base = now;
    else if (f.base !== now) failed.delete(k);
  }
}

function collect(docs) {
  const n = {};
  docs.forEach(d => {
    const v = (d.data() || {}).v,
      good = ['boolean', 'number', 'string'].includes(typeof v);
    if (good) n[d.id] = v;
    if (sent.has(d.id)) sent.set(d.id, good ? v : null);
  });
  /* Свои записи, которые еще не дошли до базы, важнее ее ответа. Удаление оставляет документ с пустым значением,
     поэтому ответ без записанного документа составлен до записи */
  settle(n);
  const own = [...sent, ...[...failed].map(([k, f]) => [k, f.v]), ...queue];
  for (const [k, v] of own) {
    if (v === null) delete n[k];
    else n[k] = v;
  }
  return n;
}

/* onData(записи, из памяти ли браузера, clean), onFail() - база недоступна, onWrite(ok, clean) - результат записи */
export function listen(db, { onData, onFail, onWrite }) {
  report = onWrite;
  col = db.collection('marks');
  col.onSnapshot(s => {
    const all = collect(s.docs);
    onData(all, s.metadata.fromCache, !failed.size);
    if (!s.metadata.fromCache) retry();
  }, onFail);
  [...queue.keys()].forEach(flush);
}
