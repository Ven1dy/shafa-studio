/* Режим сборки: экран шага, снимок и текст для чтения вслух */
import { $ } from '../../base/lib/dom.js';
import { esc, pl } from '../../base/lib/format.js';

const shots = new Map(); // снимки шагов, пока открыто окно

const part = (p, step, taken) => {
  const key = `${step.mark}|${p.key}|${p.qty}`;
  return `<li><button data-t="${esc(key)}" aria-pressed="${taken.has(key)}"><b>№${esc(p.key)}</b><span>${esc(p.name)}<small>${esc(p.size)}</small></span><i>${p.qty} шт.</i></button></li>`;
};

const hard = h =>
  `<li><span class="dot"${h.dot ? ` style="background:var(--k-${h.dot})"` : ''}></span><span>${esc(h.name)}${h.note ? `<small>${esc(h.note)}</small>` : ''}</span><i>${esc(h.qty)}</i></li>`;

const block = (title, items, cls) => (items.length ? `<h3>${title}</h3><ul class="${cls}">${items.join('')}</ul>` : '');

/* Чего нет в списках шага: собранный ранее модуль или пояснение, что брать нечего */
function noParts(s) {
  if (s.parts.length) return '';
  return `<p>${s.from.length ? `Новых деталей нет. Ставится собранное на ${s.from.length > 1 ? 'шагах' : 'шаге'} ${s.from.join(', ')}.` : 'Детали и крепеж не нужны.'}</p>`;
}

export function draw(list, cur, { count, marked, taken }) {
  const s = list[cur];
  $('bsP').max = list.length;
  $('bsP').value = count;
  $('bsN').textContent = s ? `Шаг ${cur + 1} из ${list.length}${marked ? ', собран' : ''}` : 'Все шаги отмечены';
  $('bsW').textContent = s ? s.title : 'Шкаф собран';
  $('bsS').textContent = s ? s.text : '';
  $('bsL').innerHTML = s
    ? block(
        'Взять',
        s.parts.map(p => part(p, s, taken)),
        'bsp',
      ) +
      noParts(s) +
      block('Крепеж', s.hard.map(hard), 'bsh') +
      (s.tools.length ? `<h3>Инструмент</h3><p>${s.tools.map(esc).join('<br>')}</p>` : '') +
      (s.rest.length ? `<h3>Не входит в шаги</h3><p>${s.rest.map(esc).join('<br>')}</p>` : '')
    : '';
  $('bsFilm').hidden = !s;
  $('bsNext').textContent = s ? 'Собрано' : 'Закрыть';
}

export const clearShots = () => shots.clear();

/* Снимок строится после вывода текста: на телефоне первый кадр 3D занимает заметное время */
export function picture(i, shot) {
  const img = $('bsImg'),
    { clientWidth: w, clientHeight: h } = $('bsI'),
    k = Math.min(devicePixelRatio || 1, 2, 1600 / Math.max(w, h, 1));
  img.dataset.i = i;
  img.setAttribute('aria-busy', !shots.has(i));
  setTimeout(() => {
    if (+img.dataset.i !== i) return;
    if (!shots.has(i)) shots.set(i, w && h ? shot(i, Math.round(w * k), Math.round(h * k)) : '');
    const url = shots.get(i);
    img.hidden = !url;
    $('bsNo').hidden = !!url;
    if (url) img.src = url;
    img.removeAttribute('aria-busy');
  }, 30);
}

const plain = t => t.split(', ')[0].replace(/(\d)\s*x\s*(?=\d)/g, '$1 на ');

export function speech(list, cur) {
  const s = list[cur];
  if (!s) return 'Все шаги отмечены. Шкаф собран.';
  const parts = s.parts.map(p => `номер ${p.key}, ${p.name}, ${pl(p.qty, 'штука', 'штуки', 'штук')}`),
    fix = s.hard.map(h => [plain(h.name), h.say].filter(Boolean).join(', '));
  return [
    `Шаг ${cur + 1}. ${s.title}`,
    parts.length && `Взять: ${parts.join('; ')}`,
    fix.length && `Крепеж: ${fix.join('; ')}`,
  ]
    .filter(Boolean)
    .join('. ');
}
