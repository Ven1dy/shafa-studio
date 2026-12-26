/* Хранилище записей в базе портала: ожидание ответа, очередь, сбой записи и чтения, отсутствие базы */
import assert from 'node:assert/strict';
import { box, disk, env, KEY, NEW, openTab, rest } from './store-tab.js';

/* База не найдена: записи, сделанные до ответа в двух проектах, сохраняются в браузере */
box.set(KEY, '{"step-1":true,"step-2":true}');
let answer;
const e = await openTab({ use: () => new Promise(r => (answer = r)) });
assert.deepEqual([e.Store.mode, e.Store.ready], ['wait', false]);
e.Store.set('step-3', true);
env.timers.at(-1)();
assert.deepEqual([e.Store.mode, e.Store.ready], ['slow', false]);
e.Store.open('p2');
e.Store.set('step-4', true);
answer(null);
await e.started;
assert.deepEqual([e.Store.mode, e.Store.ready], ['local', true]);
assert.deepEqual(e.events, ['own', 'mode', 'open', 'own', 'remote']);
assert.deepEqual(disk(), { 'step-1': true, 'step-2': true, 'step-3': true });
assert.deepEqual(disk(NEW), { 'p2__step-4': true });

/* База: очередь, снимок из памяти, сбой записи и чтения */
const docs = { 'step-1': true, all__x: 'y', bad: { a: 1 } },
  log = [];
let fail = null,
  snap,
  lost;
const shot = fromCache =>
  snap({ docs: Object.entries(docs).map(([id, v]) => ({ id, data: () => ({ v }) })), metadata: { fromCache } });
const db = {
  collection: () => ({
    doc: k => ({
      async set({ v }) {
        log.push(k);
        if (fail) throw fail;
        docs[k] = v;
      },
    }),
    onSnapshot(f, g) {
      [snap, lost] = [f, g];
    },
  }),
};
const f = await openTab({ use: () => new Promise(r => (answer = r)) });
f.Store.open('p3');
f.Store.set('n', 1);
f.Store.set('n', 2);
answer(db);
await f.started;
shot(true);
assert.deepEqual([f.Store.mode, f.Store.ready], ['wait', false], 'снимок из памяти браузера');
assert.deepEqual([f.Store.num('n'), f.Store.shared.get('x')], [2, 'y'], 'своя запись важнее ответа базы');
shot(false);
await rest();
assert.deepEqual([f.Store.mode, f.Store.ready, docs.p3__n, log.length], ['db', true, 2, 1], 'последнее значение');
assert.deepEqual(f.Store.of('garderob').all(), { 'step-1': true }, 'недопустимое значение пропущено');
f.events.length = 0;
fail = { code: 'permission-denied' };
f.Store.set('n', 3);
await rest();
f.Store.set('n', 4);
await rest();
assert.deepEqual([f.Store.mode, f.Store.ready, f.events], ['fail', true, ['own', 'mode', 'own', 'mode']]);
fail = { code: 'unavailable' };
log.length = 0;
f.Store.set('n', 5);
await rest();
assert.equal(log.length, 2, 'повтор при недоступной базе');
fail = null;
f.Store.set('n', 6);
await rest();
assert.deepEqual([f.Store.mode, docs.p3__n], ['db', 6]);
lost();
assert.deepEqual([f.Store.mode, f.Store.ready], ['fail', false]);
f.Store.set('n', 7);
await rest();
assert.deepEqual([f.Store.mode, f.Store.ready], ['db', false], 'запись прошла, но чтение остановлено');
console.log('верно  хранилище: ожидание базы, очередь, сбой записи и чтения');
