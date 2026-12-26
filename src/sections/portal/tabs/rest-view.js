/* Остатки листов: разметка списка, применение остатка, чертеж остатка на листе */
import { WC } from '../../../core/calc/index.js';
import { esc, f1, nf } from '../../../base/lib/format.js';

const SIDES = ['Д1', 'Д2', 'Ш1', 'Ш2'];

const mm = f => `${Math.floor(f.w)} x ${Math.floor(f.h)} мм`;
export const place = x => WC.sheetName(x);
const corner = ({ f, s }) =>
  `${Math.round(f.x)} мм от левого края ${s.piece ? 'обрезка' : 'листа'}, ${Math.round(f.y)} мм от верхнего`;

const edges = p =>
  p.e
    ? p.e.some(Boolean)
      ? ', кромка ' +
        p.e
          .map((k, i) => k && `${SIDES[i]} ${WC.EDGE[k].s}`)
          .filter(Boolean)
          .join(', ')
      : ', без кромки'
    : '';
const part = p => `${p.n ? `№${p.n} ` : ''}${p.name}, ${f1(p.L)} x ${f1(p.W)} мм, ${p.qty} шт.${edges(p)}`;

/* Остаток не режется: в список для копирования не входит */
export const KEEP = { name: 'Хранить целиком', about: '', put: [], list: [] };

/* x - остаток, use - выбранное применение из x.uses */
export function detail(x, use) {
  if (x.uses.length < 2) return '<p class="mut small">Для запасных деталей и простых вещей этот остаток мал.</p>';
  return `<div class="ruse"><div class="row"><div class="seg" aria-label="Применение остатка">${x.uses
    .map((v, n) => `<button data-u="${n}" aria-pressed="${v === use}">${esc(v.name)}</button>`)
    .join(
      '',
    )}</div><button data-go="1">На чертеж</button></div><p class="mut small">Остаток: ${corner(x)}.${use.about ? ` ${esc(use.name)}: ${esc(use.about)}.` : ''} Размеры пильные, пропил 4 мм учтен.</p><ul>${use.list.map(p => `<li>${esc(part(p))}</li>`).join('')}</ul></div>`;
}

export const row = (x, n, on, cost) =>
  `<button data-x="${n}" aria-pressed="${on}"><i class="sw m-${x.k}"></i><span>${esc(place(x))}<small>${mm(x.f)}, ${nf((x.f.w * x.f.h) / 1e6, 2)} м²</small></span><i>${cost}</i></button>`;

export const numbers = l => l.map(([a, t]) => `<div><b>${a}</b>${t}</div>`).join('');

/* Список для копирования: выбранное применение каждого остатка */
export const orderText = (list, useOf) =>
  'Вырежьте дополнительно из остатков листов. Размеры пильные, в мм.\n\n' +
  list
    .map(x => {
      const u = useOf(x);
      return `${place(x)}, остаток ${mm(x.f)} (${corner(x)})\n${u.about ? `${u.name}: ${u.about}\n` : ''}${u.list.map(p => '- ' + part(p)).join('\n')}`;
    })
    .join('\n\n');

const label = (q, t, color, max) => {
  const v = q.h > q.w,
    size = Math.min(max, Math.min(q.w, q.h) * 0.6, Math.max(q.w, q.h) / (t.length * 0.6)),
    cx = q.x + q.w / 2,
    cy = q.y + q.h / 2;
  return `<text x="${cx}" y="${cy}" font-size="${size}" fill="${color}" text-anchor="middle" dominant-baseline="central"${v ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}>${esc(t)}</text>`;
};

/* Контур остатка на чертеже. use - применение, детали которого рисуются внутри */
export function mark(f, j, use) {
  const box = (q, attr) => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" ${attr}/>`,
    inner = use?.put.length
      ? use.put
          .map(
            q =>
              box(q, 'fill="var(--bg)" stroke="var(--ink)" stroke-width="4"') +
              label(q, `${q.n ? `№${q.n} ` : ''}${f1(q.w)} x ${f1(q.h)}`, 'var(--ink)', 46),
          )
          .join('')
      : label(f, `остаток ${mm(f)}`, 'var(--ink)', 58);
  return `<g data-r="${j}">${box(f, `fill="var(--wall)" stroke="${use ? 'var(--red)' : 'var(--ink)'}" stroke-width="${use ? 14 : 5}" stroke-dasharray="30 18"`)}${inner}</g>`;
}
