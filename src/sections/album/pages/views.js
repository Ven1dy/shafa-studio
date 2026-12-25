/* Страницы: виды и план */
import { add, bk, tb } from './blocks.js';
import { state } from '../state.js';
import { inRoom } from './svg.js';
import { closedView, insideView, roomView, planView } from './views-svg.js';

export function views() {
  const b = state.D.b,
    W = b.W,
    H = b.p.H,
    LP = b.LP,
    wd = b.parts.filter(q => !inRoom(q)),
    rm = b.parts.filter(inRoom),
    hd = b.m.extra.filter(e => e.k === 'handle' || e.k === 'bar').map(e => Object.assign({ mat: '' }, e));
  const a = closedView(b, wd, hd),
    c = insideView(b, wd, hd),
    s = roomView(b, rm),
    p = planView(b),
    boxes = b.p.drawers.some(Boolean);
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
