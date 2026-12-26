/* Список проектов: чтение, создание, изменение, удаление, открытие */
import { Store } from '../../../base/store/index.js';
import { newId, packProject, readProject } from '../../../core/project/index.js';

const { first: FIRST, isId } = Store;
const LAST = 'garderob-project'; // последний открытый проект: в sessionStorage - вкладки, в localStorage - браузера
const COPY = /^(dim-|(shelves|mix|decors)$)/; // размеры, полки, состав и плиты

/* Первый проект есть всегда: на него ведут ссылки и QR-коды без кода проекта */
const DEFAULT = { name: 'Гардероб в нишу', model: 'wardrobe', made: '', closed: '', note: '' };

/* Временное название: проект создан по ссылке, настоящее название придет с копией данных. К нему бывает добавлен номер */
export const LINKED = 'Проект из ссылки';
export const isLinked = name => name.startsWith(LINKED) && /^( \d+)?$/.test(name.slice(LINKED.length));

export const today = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
};

export function projectOf(id) {
  const p = readProject(Store.shared.get('pr-' + id));
  return p ? { id, ...p } : id === FIRST ? { id, ...DEFAULT } : null;
}

/* Все проекты: первый, затем по порядку создания */
export const projects = () => [
  projectOf(FIRST),
  ...Object.keys(Store.shared.all())
    .filter(k => k.startsWith('pr-') && k !== 'pr-' + FIRST && isId(k.slice(3)))
    .sort()
    .map(k => projectOf(k.slice(3)))
    .filter(Boolean),
];

export const current = () => projectOf(Store.project) || { id: Store.project, ...DEFAULT };

const write = (id, p) => Store.shared.set('pr-' + id, packProject({ ...DEFAULT, ...p }));

/* Меняет поля проекта. Пока записи не прочитаны, прежние поля неизвестны, и запись заменила бы их исходными */
export function saveProject(id, patch) {
  if (!Store.ready) return;
  const { id: _, ...old } = projectOf(id) || DEFAULT;
  write(id, { ...old, ...patch });
}

/* Создает проект и возвращает его код. from - код проекта, из которого берутся размеры, полки, состав и плиты.
   code - код из ссылки, проекта с таким кодом в списке быть не должно */
export function createProject({ name, note = '', from = '', code = '' }) {
  const id =
    code ||
    newId(
      projects().map(p => p.id),
      Date.now(),
      Math.random(),
    );
  write(id, { name: name.trim(), note, made: today() });
  if (from) Store.of(id).put(Object.fromEntries(Object.entries(Store.of(from).all()).filter(([k]) => COPY.test(k))));
  return id;
}

export function openProject(id) {
  try {
    sessionStorage.setItem(LAST, id);
    localStorage.setItem(LAST, id);
  } catch (e) {}
  Store.open(id);
}

export function remembered() {
  try {
    const id = sessionStorage.getItem(LAST) || localStorage.getItem(LAST);
    return isId(id) ? id : FIRST;
  } catch (e) {
    return FIRST;
  }
}

/* Удаляет проект со всеми записями. Первый проект не удаляется. Сначала проект убирается из списка: иначе другое
   устройство, на котором он открыт, успевает снова записать в него цены */
export function removeProject(id) {
  if (id === FIRST) return;
  if (Store.project === id) openProject(FIRST);
  try {
    if (localStorage.getItem(LAST) === id) localStorage.setItem(LAST, FIRST);
    localStorage.removeItem('garderob-ribbon-' + id); // закладка альбома
  } catch (e) {}
  const all = Store.of(id).all();
  Store.shared.set('pr-' + id, null);
  Store.of(id).put(Object.fromEntries(Object.keys(all).map(k => [k, null])));
}
