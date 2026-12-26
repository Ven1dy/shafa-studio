/* База портала на claude.ai: очередь записи и получение изменений */
const queue = new Map();
const busy = new Set();
let col = null;
let report = () => {}; // report(ok): результат последней записи

const write = (k, v) => col.doc(k).set({ v });

// одна запись на документ за раз, последнее значение побеждает
async function flush(k) {
  if (!col || busy.has(k) || !queue.has(k)) return;
  busy.add(k);
  const v = queue.get(k);
  let ok = true;
  try {
    await write(k, v);
  } catch (e) {
    ok = false;
    if (e && e.code === 'unavailable') {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 800));
      try {
        await write(k, v);
        ok = true;
      } catch (x) {}
    }
  }
  busy.delete(k);
  if (queue.get(k) === v) queue.delete(k);
  report(ok);
  flush(k);
}

export function push(k, v) {
  queue.set(k, v);
  flush(k);
}

export const forget = () => queue.clear();

function collect(docs) {
  const n = {};
  docs.forEach(d => {
    const v = (d.data() || {}).v;
    if (['boolean', 'number', 'string'].includes(typeof v)) n[d.id] = v;
  });
  // свои записи, которые еще не дошли до базы, важнее ее ответа
  queue.forEach((v, k) => {
    if (v === null) delete n[k];
    else n[k] = v;
  });
  return n;
}

/* onData(записи, из памяти ли браузера), onFail() - база недоступна, onWrite(ok) - результат записи */
export function listen(db, { onData, onFail, onWrite }) {
  report = onWrite;
  col = db.collection('marks');
  col.onSnapshot(s => onData(collect(s.docs), s.metadata.fromCache), onFail);
  [...queue.keys()].forEach(flush);
}
