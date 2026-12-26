/* Обложка альбома: заголовок и полосы материалов */
import { WC } from '../../../core/calc/index.js';
import { ink } from '../../../view/draw/colors.js';
import { state } from '../state.js';
import { esc } from '../../../base/lib/format.js';

const home = () => [
  ['F', 'background:#ecddc8;color:#222325', '1301 Ваниль'],
  ['B', 'background:#707070;color:#fff', 'SwissPan Антрацит'],
  ['D', `background-image:url(${TEX.D});color:#fff`, 'K537 Дуб Барокко Ристретто'],
];

export const band = () =>
  home()
    .map(([k, s, t]) =>
      WC.MAT[k].decor
        ? `<div class="m-${k}" style="color:${ink(k)}">${esc(WC.MAT[k].short)}</div>`
        : `<div style="${s}">${t}</div>`,
    )
    .join('');

/* Заголовок обложки. Длинное название набирается мельче, чтобы не закрыть полосы материалов */
export const heading = () =>
  state.name
    ? `<h2 style="overflow-wrap:anywhere${state.name.length > 40 ? ';font-size:34px' : ''}">${esc(state.name)}</h2>`
    : '<h2>Гардероб в нишу</h2>';
