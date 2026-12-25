/* Страницы: виды и план */
import { add, bk, tb } from './blocks.js';
import { WC } from '../../../core/calc/index.js';
import { state } from '../state.js';
import { inRoom, svg, elev, dimH, dimV } from './svg.js';

export function views() {
  const b = state.D.b,
    W = b.W,
    H = b.p.H,
    LP = b.LP,
    wd = b.parts.filter(q => !inRoom(q)),
    rm = b.parts.filter(inRoom),
    hd = b.m.extra.filter(e => e.k === 'handle' || e.k === 'bar').map(e => Object.assign({ mat: '' }, e));
  const fx = x => [x[0], x[3]],
    fy = x => [-x[1] - x[4], x[4]],
    far = x => x[2],
    F = 78,
    body = wd.filter(q => !['doors', 'glux', 'falsh'].includes(q.layer) && q.code !== 'nak');
  const fr = (l, dims) =>
    svg(`-330 ${-H - 260} ${W + 520} ${H + 420}`, elev(l, fx, fy, far) + dims, 'max-height:520px');
  const a = fr(
    [...wd, ...hd.filter(e => e.k === 'handle')],
    dimH(0, W, -H - 90, W, F) +
      dimV(-H, 0, -190, H, F) +
      dimV(-2100, 0, -60, 2100, F) +
      dimV(-H, -2100, -60, H - 2100, F) +
      dimH(0, 400, 110, 400, F) +
      dimH(400, W - 400, 110, W - 800, F) +
      dimH(W - 400, W, 110, 400, F),
  );
  const heights = b.p.S.map((l, i) => [...WC.LOW[b.p.drawers[i]], 1010, ...l]);
  const c = fr(
    [...body, ...hd.filter(e => e.k === 'bar')],
    dimH(0, W, -H - 90, W, F) +
      heights
        .map((l, i) =>
          i && String(l) === String(heights[0])
            ? ''
            : l
                .map(
                  y =>
                    `<text x="${i ? W + 20 : -20}" y="${-y}" font-size="${F * 0.8}" text-anchor="${i ? 'start' : 'end'}" fill="#222325">${y}</text>`,
                )
                .join(''),
        )
        .join('') +
      dimV(-2100, 0, -230, 2100, F),
  );
  const s = svg(
    `-240 -1420 ${LP + 420} 1640`,
    elev(
      rm,
      x => [x[2] + LP, x[5]],
      x => [-x[1] - x[4], x[4]],
      x => -x[0],
    ) +
      dimH(0, b.p.P, -1270, b.p.P, F) +
      dimH(b.p.P, b.p.P + 1718, -1270, 1718, F) +
      dimH(LP - 727, LP, -1270, 727, F) +
      dimV(-1200, 0, -80, 1200, F) +
      dimV(-500, 0, LP - 780, 500, F) +
      `<text x="${LP / 2}" y="130" font-size="${F}" text-anchor="middle" fill="#222325">справа гардероб</text>`,
  );
  // под сечением 950 мм видны верхний ящик или верхняя полка из тех, что вместо ящиков
  const top = [0, 1].map(s => Math.max(0, ...WC.LOW[b.p.drawers[s]])),
    boxes = b.p.drawers.some(Boolean);
  const pl = b.parts.filter(q =>
      q.layer === 'drawers'
        ? q.move.id.endsWith('4')
        : (q.code === 'sn' && q.box[1] === top[q.side]) ||
          inRoom(q) ||
          (q.box[1] < 1000 && q.box[1] + q.box[4] > 900 && q.layer !== 'back'),
    ),
    p = svg(
      `-330 -1290 ${W + 520} 2290`,
      elev(
        pl,
        fx,
        x => [-x[2] - x[5], x[5]],
        x => -x[1],
      ) +
        `<path d="M-1 1000V-1123H${W + 1}V0h170" fill="none" stroke="#222325" stroke-width="14"/>` +
        dimH(0, W, -1170, W, F) +
        dimV(-1120, 0, -110, 1120, F) +
        dimH(400, W - 400, 130, W - 800, F),
      'max-height:560px',
    );
  add(
    'Проект',
    'Виды спереди',
    `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${bk(b.p.doors ? 'Двери закрыты' : 'Спереди', a)}${bk('Внутри, без фасадов', c)}</div>` +
      bk('Стеновая панель и тумба, вид из комнаты', s),
  );
  add(
    'Проект',
    'План',
    bk(`Сечение на высоте 950 мм${boxes ? ', ящики закрыты' : ''}`, p) +
      bk(
        'Габариты',
        tb(
          ['Узел', 'Ширина', 'Высота', 'Глубина'],
          [
            ['Гардероб', W, H, 1123],
            ['Проход между модулями', W - 800, 2100, 1120],
            ['Стеновая панель', LP, 1200, 18],
            ['Тумба', 726, 150, 320],
          ],
        ),
      ) +
      `<p>${[boxes ? 'Ящики гардероба выдвигаются в проход, а не в комнату.' : '', b.p.doors ? 'Ящик тумбы открывается при закрытой левой двери.' : ''].filter(Boolean).join(' ')}</p>`,
    { clip: 950 },
  );
}
