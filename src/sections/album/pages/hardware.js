/* Страницы: петли и направляющие */
import { add, bk } from './blocks.js';
import { svg, dimH, dimV } from './svg.js';
import { WC } from '../../../core/calc/index.js';
import { f1 } from '../../../base/lib/format.js';
import { state } from '../state.js';

export function schemes() {
  const L = (x, y, t, a) =>
      `<text x="${x}" y="${y}" font-size="6" text-anchor="${a || 'middle'}" fill="#222325">${t}</text>`,
    R = (x, y, w, h, f) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#222325" stroke-width=".5"/>`,
    O = (x, y, r, k) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${k ? `var(--k-${k})` : '#fff'}" stroke="#222325" stroke-width=".5"/>`;
  const top = svg(
    '255 -52 250 118',
    R(300, 0, 100, 18, 'var(--F)') +
      R(403, 0, 90, 18, 'var(--F)') +
      R(300, -18, 25, 18, 'var(--B)') +
      `<rect x="408" y="0" width="35" height="13" fill="#7a2fa0"/><path d="M425 0V-14Q400 -26 378 -6V0" fill="none" stroke="#7a2fa0" stroke-width="5"/>` +
      dimH(403, 425.5, -30, '22,5', 6) +
      dimH(378.5, 400, -30, '21,5', 6) +
      L(401.5, 41, 'зазор 3') +
      L(340, 30, 'глухой фасад') +
      L(460, 30, 'дверь') +
      L(296, -6, 'боковина ящиков, вырез 75', 'end').replace(
        'text-anchor="end"',
        'text-anchor="start" transform="translate(-36 -18)"',
      ) +
      dimV(0, 18, 290, 18, 6) +
      L(330, 58, 'сечение сверху, комната внизу'),
  );
  const face = svg(
    '255 -62 250 130',
    R(300, -50, 100, 100, 'var(--F)') +
      R(403, -50, 90, 100, 'var(--F)') +
      O(425.5, 0, 17.5, 'hinge') +
      O(435, -22.5, 1.8, 'hinge') +
      O(435, 22.5, 1.8, 'hinge') +
      O(378.5, -16, 1.8, 'hinge') +
      O(378.5, 16, 1.8, 'hinge') +
      dimV(-22.5, 22.5, 455, 45, 6) +
      dimV(-16, 16, 366, 32, 6) +
      dimH(403, 435, 38, 32, 6) +
      dimH(378.5, 400, 38, '21,5', 6) +
      L(425.5, 2, 'Ø35').replace('#222325', '#fff') +
      L(340, 62, 'глухой фасад изнутри') +
      L(455, 62, 'дверь изнутри'),
  );
  const line = (pts, y0, t, k) =>
    `<rect x="0" y="${y0}" width="350" height="46" fill="#d5d3cf" stroke="#222325" stroke-width=".6"/>` +
    pts
      .map(
        ([x, dy], i) =>
          O(x, y0 + 23 + dy, 3, k) +
          `<text x="${x}" y="${y0 + 60}" font-size="9" text-anchor="middle" fill="#222325">${f1(x)}</text>`,
      )
      .join('') +
    `<text x="0" y="${y0 - 6}" font-size="9" fill="#222325">${t}</text>`;
  const run = svg(
    '-20 -20 420 190',
    line(
      [...WC.RUN.cab.map(x => [x, 0]), [WC.RUN.rear, 14.5]],
      0,
      'На корпусе: 3 отверстия Ø5 x 13 и заднее Ø3 x 12 на 14,5 мм ниже',
      'run',
    ) +
      line(
        WC.RUN.box.map(x => [x, 0]),
        95,
        'На боковине ящика: 3 отверстия Ø3 x 12',
        'run',
      ),
  );
  const { doors, drawers } = state.D.b.p,
    names = [doors ? 'петли' : '', drawers.some(Boolean) ? 'направляющие' : ''].filter(Boolean).join(' и ');
  if (!names) return;
  add(
    'Фурнитура',
    names[0].toUpperCase() + names.slice(1),
    (doors
      ? bk(
          'Петля Blum CLIP top BLUMOTION 79B9550, планка 173H7130 (3 мм)',
          `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="plan" style="background:#f4f2ee">${top}</div><div class="plan" style="background:#f4f2ee">${face}</div></div><p style="margin-top:8px">По 5 петель на дверь, высота центров от пола: ${WC.HINGE.y.join(', ')} мм. Чашка Ø35 x 13. Размеры из каталога Blum 2022/2023, с. 95 и 146.</p>`,
        )
      : '') +
      (drawers.some(Boolean)
        ? bk(
            'Направляющая Hettich KA 5632 Silent System 350 мм, арт. 9221467',
            `<div class="plan" style="background:#f4f2ee">${run}</div><p style="margin-top:8px">Размеры от переднего торца, мм. Зазор 13 мм на сторону. По инструкции Hettich MS 10924. Перед серией проверьте на обрезке.</p>`,
          )
        : ''),
  );
}
