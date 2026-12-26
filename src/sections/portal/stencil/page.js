/* Шаблоны 1:1: страницы А4 с рисунком, порядком работы и списком мест */
import { Stencil } from '../../../core/stencil/index.js';
import { esc, f1, pl } from '../../../base/lib/format.js';
import { drawing, ruler } from './drawing.js';

const { PAGE, SIDES } = Stencil;
const CHAR = 1.72; // ширина знака и высота строки при шрифте 2,8 мм, с запасом
const STEP = 3.7;
const LIMIT = 258; // ниже стоит горизонтальный контрольный отрезок
const HEAD = 32; // заголовки, число мест и отступы абзацев
const GAP = 14; // зазор у рисунка и вертикальный контрольный отрезок
const CHECK = 'Печатать в масштабе 100 %, без подгонки. Проверить отрезок линейкой до сверления.';

const SEEN = { bottom: 'снизу', top: 'сверху', left: 'слева', right: 'справа' };
/* "левый край" повторяет место на карте, остальные подписи полезны у самой детали */
const edge = (side, lab) =>
  lab && !lab.includes('край') ? `"${lab}" (${SEEN[side]} на карте)` : `${SEEN[side]} на карте`;

/* Строки одного места: деталь, кромка, координаты линии разметки */
function useLines(t, u) {
  const v = u.v,
    name = `№${v.key} ${v.name}${v.tag ? ', ' + v.tag : ''}`,
    from = SIDES[u.side].axis ? 'нижнего' : 'левого';
  return [
    `<b>${esc(name)}</b>, ${v.qty} шт., ${u.face === 2 ? 'оборот' : 'лицо'} карты`,
    ...(t.corner
      ? [`А ${esc(edge(u.side, u.edge))}`, `Б ${esc(edge(u.side2, u.edge2))}`]
      : [`кромка ${esc(edge(u.side, u.edge))}`, `от ${from} края карты: <b>${u.at.map(f1).join('; ')}</b>`]),
  ];
}

function steps(t) {
  return [
    'Деталь готовая, с кромкой. Вырезать по пунктиру, согнуть по линии кромки.',
    ...(t.corner
      ? ['Прижать сгибы к кромкам А и Б, закрепить скотчем.']
      : [
          'Отметить на кромке детали координату из списка.',
          'Прижать сгиб к кромке, штрихпунктир совместить с отметкой.',
        ]),
    'Накернить центры, снять бумагу, сверлить. У центра указаны диаметр x глубина.',
  ];
}

const plain = s => s.replace(/<[^>]+>/g, '').replace(/&#\d+;/g, '"');
const height = (lines, w) => lines.reduce((a, s) => a + Math.ceil((plain(s).length * CHAR) / w), 0) * STEP;

const sheet = (id, art, w, body) =>
  `<section class="st10-pg" data-t="${id}">${art}<div class="st10-c" style="width:${w}mm">${body}</div>${ruler(false)}${ruler(true)}</section>`;
const places = list => list.map(x => `<p>${x.join('<br>')}</p>`).join('');

/* Листы одного шаблона. Список мест, который не поместился рядом с рисунком, продолжается на следующем листе */
export function sheets(t) {
  const w = PAGE.w - t.paper.w - GAP,
    twin = t.mirror ? `<p>Зеркальный к шаблону ${t.mirror}. Кромки А и Б не путать, бумагу не переворачивать.</p>` : '',
    both = t.common.length
      ? `<p>Центр ${t.common.map(f1).join(', ')} мм общий для противоположных кромок: при приложении со второй стороны он должен совпасть с уже накерненным.</p>`
      : '',
    head = `<h1>Шаблон ${t.id}. ${esc(t.title)}</h1><p>${pl(t.places, 'место', 'места', 'мест')} на ${pl(t.pcs, 'детали', 'деталях', 'деталях')}</p><p class="b">${CHECK}</p>`,
    how = `<ol>${steps(t)
      .map(s => `<li>${s}</li>`)
      .join('')}</ol>${twin}${both}<h2>Где прикладывать</h2>`,
    out = [];
  let free = LIMIT - HEAD - height([CHECK, ...steps(t), twin, both].filter(Boolean), w * 0.9),
    page = [],
    width = w;
  const flush = () => {
    const first = !out.length;
    out.push(
      sheet(
        t.id,
        first ? drawing(t) : '',
        width,
        (first ? head + how : `<h1>Шаблон ${t.id}, продолжение списка</h1>`) + places(page),
      ),
    );
    page = [];
    width = PAGE.w - GAP;
    free = LIMIT - 12;
  };
  for (const u of t.uses) {
    const lines = useLines(t, u),
      need = height(lines, width) + 1.5;
    if (need > free) flush();
    page.push(lines);
    free -= need;
  }
  flush();
  return out;
}
