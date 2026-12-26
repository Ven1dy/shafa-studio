/* "Где что лежит": разметка списка мест, результатов поиска и записей без места */
import { WC } from '../../../core/calc/index.js';
import { esc } from '../../../base/lib/format.js';
import { lost, pack, search } from './data.js';

const MOST = 60; // результатов поиска на панели

const line = (id, on, title, note) =>
  `<button data-p="${id}"${on === null ? '' : ` aria-pressed="${on}"`}><span>${esc(title)}<small>${esc(note)}</small></span></button>`;

function results(b, rec, query) {
  const hits = search(rec, query);
  return hits.length
    ? hits
        .slice(0, MOST)
        .map(q => line(q.id, null, q.item, WC.placeName(b, q.id)))
        .join('')
    : '<p class="mut">Такой вещи в записях нет.</p>';
}

/* Все места сверху вниз, как в шкафу, или найденные вещи, если есть запрос */
export function listHtml(b, rec, places, query, cur) {
  if (query.trim()) return results(b, rec, query);
  const group = p => (p.side === null ? 2 : p.side);
  return places
    .slice()
    .sort((a, z) => group(a) - group(z) || z.box[1] - a.box[1])
    .map(p => line(p.id, p.id === cur, p.name, pack(rec[p.id] || [])))
    .join('');
}

export function lostHtml(b, rec, places) {
  const ids = lost(rec, places);
  if (!ids.length) return '';
  const options = places.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  return `<h3>Места больше нет</h3><p class="mut small">После изменения состава шкафа этих мест нет. Перенесите вещи в другое место или удалите запись.</p>${ids
    .map(id => {
      const name = esc(WC.placeName(b, id));
      return `<div class="whl"><b>${name}</b><p>${esc(pack(rec[id]))}</p><select name="${id}" aria-label="Куда перенести: ${name}">${options}</select><button data-mv="${id}">Перенести</button><button data-rm="${id}">Удалить</button></div>`;
    })
    .join('')}`;
}
