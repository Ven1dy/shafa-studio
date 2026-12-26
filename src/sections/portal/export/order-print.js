/* Бланк заказа для печати: отдельная страница HTML с таблицами и картами деталей */
import { Draw } from '../../../view/draw/index.js';
import { esc, f1 } from '../../../base/lib/format.js';

const STYLE = `:root{--bg:#fff;--ink:#222;--mut:#62605d;--line:#bbb;--red:#b8142a;--F:#f4ead9;--B:#e2e2e2;--D:#c2ab9a;--H:#e8e8e8;--k-conf:#c4142b;--k-mini:#1f5fa8;--k-dow:#a85f00;--k-hinge:#7a2fa0;--k-run:#0d6f5f;--k-scr:#6b5d54;--k-an:#111}
@page{size:A4 landscape;margin:10mm}
*{box-sizing:border-box}
body{font:12px/1.35 Arial,sans-serif;color:var(--ink);background:#fff;margin:16px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1{font-size:22px;margin:0 0 10px}h2{font-size:17px;margin:22px 0 8px;break-after:avoid}h3{font-size:14px;margin:0 0 2px}
table{border-collapse:collapse;width:100%}td,th{border:1px solid var(--line);padding:3px 5px;text-align:left;vertical-align:top}
thead{display:table-header-group}tr{break-inside:avoid}th{background:#eee}.wide{font-size:10px}.wide td:nth-child(4){min-width:118px}.wide td:nth-child(n+11):nth-child(-n+14){white-space:nowrap}
.t td{border:0;border-bottom:1px solid #ddd}.t .h td{border:0;font-weight:700;padding-top:12px}
.sch{max-width:620px;display:block;margin:6px 0 14px}
.maps{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0;border:1px solid var(--line);padding:8px;break-inside:avoid}
figure svg{width:100%;max-height:78mm}figure p{margin:0;color:var(--mut)}
@media print{body{margin:0}.new{break-before:page}}
@media(max-width:700px){.maps{grid-template-columns:1fr}.scroll{overflow-x:auto}}`;

const SCHEME = `<svg class="sch" viewBox="0 0 620 190" role="img" aria-label="Стороны детали и начало координат" font-family="Arial" font-size="15">
<rect x="150" y="34" width="330" height="116" fill="#f4ead9" stroke="#222" stroke-width="2"/>
<path d="M150 150h110m-9-5 9 5-9 5M150 150V84m-5 9 5-9 5 9" fill="none" stroke="#b8142a" stroke-width="3"/>
<circle cx="150" cy="150" r="5" fill="#b8142a"/><path d="M290 72h150m-9-5 9 5-9 5" fill="none" stroke="#62605d" stroke-width="2"/>
<g text-anchor="middle"><text x="315" y="24">ВЕРХ</text><text x="315" y="175">НИЗ</text><text x="365" y="64">волокна, длина</text><text x="380" y="118" font-weight="700">сторона A</text></g>
<text x="138" y="98" text-anchor="end">ЛЕВО</text><text x="492" y="98">ПРАВО</text>
<g fill="#b8142a"><text x="240" y="140">X</text><text x="160" y="92">Y</text><text x="138" y="166" text-anchor="end">0 ; 0</text></g></svg>`;

const cell = x => esc(typeof x === 'number' ? f1(x) : (x ?? ''));

const grid = rows =>
  `<div class="scroll"><table class="${rows[0].length > 12 ? 'wide' : ''}"><thead><tr>${rows[0].map(x => `<th>${cell(x)}</th>`).join('')}</tr></thead><tbody>${rows
    .slice(1)
    .map(r => `<tr>${r.map(x => `<td>${cell(x)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>`;

/* Имена файлов DXF на бумаге не нужны, без них таблица деталей помещается на А4 */
const forPaper = rows => {
  const skip = rows[0].indexOf('Файл DXF');
  return rows.map(r => r.filter((_, i) => i !== skip));
};

/* Титул: заголовки разделов набраны прописными буквами, схема ячейками заменяется рисунком */
function title(rows) {
  const from = rows.findIndex(r => r[0] === 'СХЕМА СТОРОН'),
    to = rows.findIndex((r, i) => i > from && !r.length),
    part = list =>
      `<div class="scroll"><table class="t">${list
        .filter(r => r.length)
        .map(
          r =>
            `<tr${r[0].length > 4 && r[0] === r[0].toUpperCase() ? ' class="h"' : ''}>${r.map((x, i) => `<td${i === r.length - 1 ? ` colspan="${9 - i}"` : ''}>${cell(x)}</td>`).join('')}</tr>`,
        )
        .join('')}</table></div>`;
  return `<h1>${esc(rows[0][0])}</h1>${part(rows.slice(1, from))}<h2>Схема сторон</h2>${SCHEME}${part(rows.slice(to))}`;
}

const map = ({ v, key, name, tag, qty, files }) =>
  files
    .map((_, i) => {
      const d = Draw.part(v, i + 1);
      return `<figure><h3>№${key} ${esc(name)}${tag ? ', ' + esc(tag) : ''}${files.length > 1 ? ', сторона ' + 'AB'[i] : ''}</h3><p>${f1(v.L)} x ${f1(v.W)} мм, ${qty} шт.</p><svg viewBox="0 0 ${d.box[0]} ${d.box[1]}">${d.h}</svg></figure>`;
    })
    .join('');

/* sheets - листы книги от Out.orderSheets, координаты отверстий вместо таблицы показаны на картах. name - название проекта */
export function orderPage(o, sheets, name) {
  const maps = o.lines.filter(l => l.holes.length || l.cuts.length);
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Заказ в цех${name ? ': ' + esc(name) : ''}</title><style>${STYLE}</style></head><body>${sheets
    .map(([name, rows]) =>
      name === 'Титул'
        ? title(rows)
        : name === 'Присадка'
          ? `<h2 class="new">Карты отверстий</h2><p>Толстая линия по краю - кромка 2 мм, тонкая - кромка тоньше 2 мм, без линии - нет кромки. Диаметр и глубина каждого отверстия - в книге Excel и файлах DXF.</p><div class="maps">${maps.map(map).join('')}</div>`
          : `<h2 class="new">${esc(name)}</h2>${grid(forPaper(rows))}`,
    )
    .join('')}</body></html>`;
}
