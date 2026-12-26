/* Смена проекта: незаписанные правки прежнего проекта и сброс того, что относилось только к нему */
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { Film } from '../../../three/film/index.js';
import { Scene } from '../../../three/scene/index.js';
import { forgetFact } from '../accept/card.js';
import { takeFields } from '../fields.js';
import { tab } from '../links/guest.js';
import { forgetOffcut } from '../offcut/view.js';
import { dimsOf, recordsOf, shelvesOf } from '../sizes.js';
import { state } from '../state.js';
import { forgetPicks } from '../tabs/decor.js';
import { takeText } from '../where/text.js';

/* Поля поиска и сообщения о действиях в прежнем проекте */
const FILTERS = ['q', 'q2', 'whQ'];
const NOTES = ['perr', 'msg', 'msg2', 'fcM', 'cvM', 'jMsg', 'say3'];

/* Записи прежнего проекта id, которые ждали таймера: { ключ: значение }. Таймеры остановлены, инструменты 3D выключены */
export function takeUnsaved(id) {
  const text = takeText(Store.of(id)), // до Scene.reset(): выключение инструмента записывает текст в открытый проект
    dims = takeFields(),
    S = Scene.reset();
  if (!dims && !S) return text;
  const p = { ...state.b.p, ...dims, ...(S && { S }) };
  // правка чужого варианта делает его своим целиком, как keep() в links/guest.js
  if (state.guest) return { ...text, ...recordsOf(p) };
  return { ...text, ...(dims && dimsOf(p)), ...(S && { shelves: shelvesOf(S) }) };
}

export function forgetProject() {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  // поле под курсором разделы не перезаписывают, в нем осталось бы значение прежнего проекта
  if (document.activeElement?.matches('input, textarea')) document.activeElement.blur();
  state.guest = null;
  tab(null);
  Object.assign(state, { curS: 0, curV: 0, sel: null, hot: 0, tryK: '', opened: 'doors' });
  for (const id of FILTERS) $(id).value = '';
  for (const id of NOTES) $(id).textContent = '';
  forgetFact();
  forgetOffcut();
  forgetPicks();
  Film.reset();
}
