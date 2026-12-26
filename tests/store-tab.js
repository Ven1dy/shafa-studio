/* Вкладка браузера для проверки хранилища: своя копия модулей store, общий localStorage */
import { readFileSync } from 'node:fs';

export const KEY = 'garderob-v1'; // прежние записи первого проекта
export const NEW = 'garderob-projects'; // записи, появившиеся вместе со списком проектов
export const box = new Map(); // содержимое localStorage
export const env = { broken: '', timers: [] }; // broken: 'read' - доступ запрещен, 'write' - место закончилось, ключ - нет места для него
let listeners = [];
let tabs = 0;

const pause = globalThis.setTimeout;
/* Паузы выполняются сразу, кроме ожидания базы 10 с: его обработчик попадает в timers */
globalThis.setTimeout = (f, ms) => (ms === 10000 ? env.timers.push(f) : pause(f, 0));
globalThis.addEventListener = (_, f) => listeners.push(f);
globalThis.localStorage = {
  getItem(k) {
    if (env.broken === 'read') throw new Error('SecurityError');
    return box.get(k) ?? null;
  },
  setItem(k, v) {
    if (['read', 'write', k].includes(env.broken)) throw new Error('QuotaExceededError');
    box.set(k, v);
  },
};

export const rest = () => new Promise(r => pause(r, 5));
export const disk = (key = KEY) => JSON.parse(box.get(key) || '{}');

/* Модуль с зависимостями в виде адреса data:. Номер вкладки делает адрес новым, и модуль выполняется заново */
const packed = name =>
  'data:text/javascript,' +
  encodeURIComponent(
    readFileSync(new URL('../src/base/store/' + name, import.meta.url), 'utf8').replace(
      /from '\.\/([\w-]+\.js)'/g,
      (_, x) => `from ${JSON.stringify(packed(x))}`,
    ) + `\n/* ${tabs} */`,
  );

/* { Store, events, started, hear }: events - события подписчика, hear(key) - изменение localStorage другой вкладкой */
export async function openTab(claude) {
  tabs++;
  globalThis.window = claude ? { claude } : {};
  globalThis.claude = claude;
  const { Store } = await import(packed('index.js')),
    events = [];
  Store.on(why => events.push(why));
  listeners = [];
  const started = Store.start(),
    mine = listeners;
  if (!claude) await started;
  return { Store, events, started, hear: key => mine.forEach(f => f({ key })) };
}
