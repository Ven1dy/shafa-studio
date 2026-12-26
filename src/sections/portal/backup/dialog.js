/* Копия данных: сохранение в файл, загрузка, возврат прежних данных. Кнопки - в "Детализации" и в списке проектов */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { fileName } from '../export/file-name.js';
import { save } from '../export/save.js';
import { current, projectOf, today } from '../projects/list.js';
import { snapshot } from './areas.js';
import { changes, makeFile, makeFull } from './data.js';
import { cancel, freeName, intoProject, load, loadNew, nameFrom, undoName } from './load.js';
import { readCopy } from './read.js';
import { records, show } from './view.js';

const BIGGEST = 20e6; // байт
let loaded = null; // прочитанный файл и код проекта { file, target }, пока открыто окно
let place = 'bkM'; // поле сообщений у тех кнопок, которыми начато действие

const say = t => ($(place).textContent = t);

/* Пока база не ответила или чтение прервано, данные неполные: копия и замена привели бы к потере записей */
function ready() {
  if (!Store.ready)
    say(
      Store.mode === 'wait' || Store.mode === 'slow'
        ? 'Отметки еще загружаются. Повторите через несколько секунд.'
        : 'Нет связи с базой, данные могут быть неполными. Проверьте интернет и обновите страницу.',
    );
  return Store.ready;
}

async function saveCopy(full) {
  if (!ready()) return;
  const data = full ? snapshot() : Store.all();
  if (!Object.keys(data).length) {
    say('Сохранять пока нечего: отметок, цен и своих размеров нет.');
    return;
  }
  if (full) await save(`vse-proekty-${today()}.json`, makeFull(data, new Date()));
  else await save(fileName(`garderob-dannye-${today()}.json`), makeFile(data, new Date(), current()));
  say($('msg').textContent.replace(' Нажмите "Скопировать список".', ''));
}

/* Из "Детализации" файл загружается в открытый проект, из списка проектов - в тот, из которого он сохранен */
async function openFile(blob) {
  if (!blob || !ready()) return;
  const file = blob.size > BIGGEST ? { error: 'Файл слишком большой для копии данных.' } : readCopy(await blob.text());
  if (file.error) {
    say(file.error);
    return;
  }
  const target = file.full ? '' : place === 'bkM' ? Store.project : file.project.id;
  // из списка проектов совпадающий файл можно загрузить как еще один проект
  if (!show(file, target) && (file.full || place === 'bkM')) {
    say('Данные в файле и в портале совпадают.');
    return;
  }
  say('');
  loaded = { file, target };
  $('bk').showModal();
}

function showUndo() {
  for (const id of ['bkUndo', 'bkAllUndo']) {
    $(id).hidden = !undoName();
    $(id).textContent = `Вернуть как было: ${undoName()}`;
  }
}

function done(text) {
  showUndo();
  say(Store.mode === 'off' ? text + ' Браузер не сохранил записи: они исчезнут после закрытия страницы.' : text);
}

/* Окно закрывается до записи: при записи портал сообщает об изменении данных, и открытое окно обновилось бы */
function take() {
  const got = loaded;
  loaded = null;
  $('bk').close();
  return got;
}

function apply(replace) {
  if (!loaded) return; // окно закрыто, файл не выбран
  const { file, target } = take();
  if (!ready()) return; // связь прервана, пока окно было открыто
  const name = file.full ? 'все проекты' : `проект "${nameFrom(file.project, target) || projectOf(target).name}"`,
    count = load(name, now => (file.full ? changes(now, file.data, replace) : intoProject(now, target, file, replace)));
  done(`Загружено из файла: ${name}. Изменено: ${records(count)}.`);
}

function applyNew() {
  if (!loaded) return;
  const { file } = take();
  if (!ready()) return;
  const name = loadNew(file, freeName(file.project.name || 'Проект из файла'));
  done(`Создан проект "${name}". Он есть в списке проектов.`);
}

function back() {
  if (!undoName() || !ready()) return; // кнопка скрыта, пока нет загрузки для отмены
  const name = undoName(),
    kept = cancel();
  done(
    `Возвращены данные, которые были до загрузки: ${name}.` +
      (kept.length ? ` Не удалены проекты с новыми записями: ${kept.map(n => `"${n}"`).join(', ')}.` : ''),
  );
}

/* Кнопки копии всех проектов для страницы "Проекты" */
function mountBackup(box) {
  box.innerHTML =
    '<h3>Копия данных</h3><p class="mut">В файл сохраняются все проекты и каталог цен. Копия нужна, если данные браузера будут удалены или портал откроют на другом устройстве.</p><div class="row"><button id="bkAllSave">Сохранить все проекты и цены</button><button id="bkAllLoad">Загрузить из файла</button><button id="bkAllUndo" hidden></button></div><p id="bkAllM" class="mut small" role="status"></p>';
}

export function initBackup() {
  mountBackup($('prjBk'));
  const at = (id, where, run) =>
    ($(id).onclick = () => {
      place = where;
      run();
    });
  for (const [prefix, full] of [
    ['bk', false],
    ['bkAll', true],
  ]) {
    at(prefix + 'Save', prefix + 'M', () => saveCopy(full));
    at(prefix + 'Load', prefix + 'M', () => $('bkFile').click());
    at(prefix + 'Undo', prefix + 'M', back);
  }
  $('bkFile').onchange = async e => {
    await openFile(e.target.files[0]);
    e.target.value = ''; // тот же файл можно выбрать повторно
  };
  $('bkAdd').onclick = () => apply(false);
  $('bkAll').onclick = () => apply(true);
  $('bkNew').onclick = applyNew;
  $('bkX').onclick = () => $('bk').close();
  $('bk').addEventListener('close', () => (loaded = null));
  // данные изменила другая вкладка или другое устройство: в окне остаются верные сведения об изменениях
  Store.on(why => {
    if (loaded) show(loaded.file, loaded.target);
    if (why === 'open') $('bkM').textContent = '';
  });
}
