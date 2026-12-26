/* Копия данных: сохранение в файл, окно загрузки, возврат прежних данных */
import { $ } from '../../../base/lib/dom.js';
import { pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { save } from '../export/save.js';
import { changes, inverse, kinds, makeFile, readFile } from './data.js';

const BIGGEST = 20e6; // байт
let loaded = null; // прочитанный файл, пока открыто окно
let undo = null; // изменения, которые возвращают данные до загрузки

const say = t => ($('bkM').textContent = t);
const records = n => pl(n, 'запись', 'записи', 'записей');

/* Пока база не ответила, данные неполные: копия и замена привели бы к потере записей */
function ready() {
  const ok = Store.mode !== 'wait' && Store.mode !== 'slow';
  if (!ok) say('Отметки еще загружаются. Повторите через несколько секунд.');
  return ok;
}

async function saveCopy() {
  if (!ready()) return;
  const now = new Date(),
    data = Store.all(),
    day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  if (!Object.keys(data).length) {
    say('Сохранять пока нечего: отметок, цен и своих размеров нет.');
    return;
  }
  await save(`garderob-dannye-${day}.json`, makeFile(data, now));
  say($('msg').textContent.replace(' Нажмите "Скопировать список".', ''));
}

async function openFile(file) {
  if (!file || !ready()) return;
  const got = file.size > BIGGEST ? { error: 'Файл слишком большой для копии данных.' } : readFile(await file.text());
  if (got.error) {
    say(got.error);
    return;
  }
  const now = Store.all(),
    all = Object.keys(changes(now, got.data, true)).length,
    add = Object.keys(changes(now, got.data, false)).length;
  if (!all) {
    say('Данные в файле и в портале совпадают.');
    return;
  }
  say('');
  loaded = got.data;
  $('bkT').textContent = isNaN(got.saved)
    ? 'Дата сохранения в файле не указана.'
    : `Файл сохранен ${got.saved.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}.`;
  const mine = Object.fromEntries(kinds(now)),
    theirs = Object.fromEntries(kinds(got.data));
  $('bkL').tBodies[0].innerHTML = kinds({ ...now, ...got.data })
    .map(
      ([name]) =>
        `<tr><td>${name}</td><td class="r">${theirs[name] || 0}</td><td class="r">${mine[name] || 0}</td></tr>`,
    )
    .join('');
  $('bkS').textContent = got.skipped ? `Не прочитано: ${records(got.skipped)} с недопустимым форматом.` : '';
  $('bkAdd').disabled = !add;
  $('bk').showModal();
}

function apply(replace) {
  if (!loaded) return; // окно закрыто, файл не выбран
  const now = Store.all(),
    change = changes(now, loaded, replace);
  undo = inverse(now, change);
  Store.put(change);
  $('bk').close();
  $('bkUndo').hidden = false;
  say(`Загружено из файла, изменено: ${records(Object.keys(change).length)}.`);
}

export function initBackup() {
  $('bkSave').onclick = saveCopy;
  $('bkLoad').onclick = () => $('bkFile').click();
  $('bkFile').onchange = async e => {
    const file = e.target.files[0];
    await openFile(file);
    e.target.value = ''; // тот же файл можно выбрать повторно
  };
  $('bkAdd').onclick = () => apply(false);
  $('bkAll').onclick = () => apply(true);
  $('bkX').onclick = () => $('bk').close();
  $('bk').addEventListener('close', () => (loaded = null));
  $('bkUndo').onclick = () => {
    if (!undo) return; // кнопка скрыта, пока нет загрузки для отмены
    Store.put(undo);
    undo = null;
    $('bkUndo').hidden = true;
    say('Возвращены данные, которые были до загрузки.');
  };
}
