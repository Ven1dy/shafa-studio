/* Хранилище записей: отказ базы, повтор отклоненных записей, возврат из режима off после нехватки места */
import assert from 'node:assert/strict';
import { box, disk, env, NEW, openTab, rest } from './store-tab.js';

/* База, которая, как настоящая, сначала показывает свою запись, а после отказа присылает прежнее значение */
let time = 1e12;
Date.now = () => time;
const docs = {},
  sent = [];
let refuse = () => null, // ключ -> код ошибки или null
  snap,
  answer;
const shot = extra =>
  snap({
    docs: Object.entries({ ...docs, ...extra }).map(([id, v]) => ({ id, data: () => ({ v }) })),
    metadata: { fromCache: false },
  });
const db = {
  collection: () => ({
    onSnapshot: f => (snap = f),
    doc: k => ({
      async set({ v }) {
        sent.push(k);
        shot({ [k]: v });
        await null;
        const code = refuse(k);
        if (!code) docs[k] = v;
        shot();
        if (code) throw { code };
      },
    }),
  }),
};
const { Store, started } = await openTab({ use: () => new Promise(r => (answer = r)) });
answer(db);
await started;
shot();
const set = async (k, v) => {
  Store.shared.set(k, v);
  await rest();
};
const seen = () => [Store.mode, Store.shared.get('pr-p1')];
const count = k => sent.filter(x => x === 'all__' + k).length;

/* Отказ одного ключа: значение остается на странице, удачная запись другого ключа сбой не скрывает */
refuse = k => /pr-/.test(k) && 'permission-denied';
await set('pr-p1', 'Дача');
assert.deepEqual(seen(), ['fail', 'Дача']);
await set('cat-x', '1');
shot();
assert.deepEqual([...seen(), docs['all__cat-x'], count('pr-p1')], ['fail', 'Дача', '1', 1], 'повтор не раньше 5 с');
assert.match(Store.text, /не сохранилась/);

/* Повтор при снимке и при записи, после пяти отказов попыток больше нет */
for (let i = 0; i < 9; i++) {
  time += 6000;
  if (i % 2) shot();
  else Store.shared.set('cat-x', String(i));
  await rest();
}
assert.deepEqual([...seen(), count('pr-p1')], ['fail', 'Дача', 5]);
await set('pr-p1', 'Дом');
assert.equal(count('pr-p1'), 6, 'новое значение отправляется снова');

/* База снова принимает записи: режим возвращается после записи всех отклоненных */
await set('pr-p2', 'Кухня');
refuse = k => /pr-p2/.test(k) && 'permission-denied';
time += 6000;
await set('cat-x', '9');
assert.deepEqual([Store.mode, docs['all__pr-p1']], ['fail', 'Дом'], 'осталась запись p2');
refuse = () => null;
time += 6000;
shot();
await rest();
assert.deepEqual([Store.mode, docs['all__pr-p2']], ['db', 'Кухня']);

/* Обрыв связи в пределе повторов не считается */
refuse = () => 'unavailable';
await set('pr-p1', 'Дача 2');
for (let i = 0; i < 9; i++) {
  time += 6000;
  await set('cat-x', 'a' + i);
}
refuse = () => null;
time += 6000;
await set('cat-x', 'b');
assert.deepEqual([Store.mode, docs['all__pr-p1'], docs['all__cat-x']], ['db', 'Дача 2', 'b']);

/* Другое устройство изменило значение после отказа: действует оно. Отклоненное удаление тоже остается на странице */
refuse = k => /pr-/.test(k) && 'permission-denied';
await set('pr-p1', 'Мое');
await set('pr-p2', null);
assert.deepEqual([...seen(), Store.shared.get('pr-p2')], ['fail', 'Мое', undefined]);
docs['all__pr-p1'] = 'Чужое';
shot();
assert.deepEqual(seen(), ['fail', 'Чужое']);
docs['all__pr-p2'] = 'Чужая кухня';
shot();
assert.deepEqual([Store.mode, Store.shared.get('pr-p2')], ['db', 'Чужая кухня']);

/* Ответ базы, составленный до записи: документа в нем нет, действует последнее известное значение */
refuse = () => null;
await set('pr-p9', 'Баня');
const late = docs['all__pr-p9'];
delete docs['all__pr-p9'];
shot();
assert.deepEqual([late, Store.shared.get('pr-p9')], ['Баня', 'Баня'], 'запоздавший ответ');
docs['all__pr-p9'] = 'Баня 2';
shot();
assert.equal(Store.shared.get('pr-p9'), 'Баня 2');
delete docs['all__pr-p9'];
shot();
assert.equal(Store.shared.get('pr-p9'), 'Баня 2', 'прежний ответ пришел после нового');
docs['all__pr-p9'] = null;
shot();
assert.equal(Store.shared.get('pr-p9'), undefined, 'удален на другом устройстве');

/* Браузер: место появилось, записано и недостающее. Полный запрет остается режимом off */
const b = await openTab();
env.broken = 'write';
b.Store.shared.set('cat-x', '1');
assert.equal(b.Store.mode, 'off');
env.broken = NEW;
b.Store.set('step-1', true);
assert.equal(b.Store.mode, 'off', 'записано не все');
env.broken = '';
b.events.length = 0;
b.Store.set('step-2', true);
assert.deepEqual([b.Store.mode, b.events, disk(NEW)], ['local', ['mode', 'own'], { 'all__cat-x': '1' }]);
box.clear();
env.broken = 'read';
const c = await openTab();
for (const k of ['step-1', 'step-2']) c.Store.set(k, true);
assert.equal(c.Store.mode, 'off');
console.log('верно  хранилище: отказ базы, повторы, нехватка места');
