/* Примерка декоров: наборы и цвета */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { sw } from '../links/route.js';
import { decorNote } from '../tabs/decor.js';
import { decorOf, DECORS } from '../tabs/decor-list.js';
import { swatch } from '../tabs/decor-look.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';

export const TRY = [
  ['Белый', '#f2f1ed'],
  ['Кашемир', '#d9cdbd'],
  ['Светло-серый', '#c3c4c3'],
  ['Графит', '#3f4245'],
  ['Шалфей', '#9aa593'],
  ['Синий', '#3c4f63'],
  ['Терракота', '#a5604a'],
];

export const SETS = [
  ['Кашемир и графит', '#d9cdbd', '#3f4245', 0],
  ['Белый и дуб', '#f2f1ed', '#c3c4c3', 0],
  ['Шалфей и дуб', '#9aa593', '#d9cdbd', 0],
  ['Графит и дуб', '#3f4245', '#3f4245', 0],
  ['Синий и белый', '#3c4f63', '#f2f1ed', '#d9cdbd'],
  ['Терракота и кашемир', '#a5604a', '#d9cdbd', 0],
];

const NAME = { F: 'фасадов', B: 'корпуса', D: 'панели и тумбы' };

export function trio() {
  const on = ['F', 'B', 'D'].filter(k => Scene.tint(k));
  $('card').innerHTML = `<h2>Материалы</h2><div class="trio">${['F', 'B', 'D']
    .map(k => {
      const t = Scene.tint(k);
      const plates = DECORS.filter(
        d => (d.home !== k || WC.MAT[k].decor) && d !== WC.MAT[k].decor && (d.id !== 'k537' || k === 'D'),
      );
      return `<button data-try="${k}" aria-expanded="${state.tryK === k}"><i class="sw m-${k}"${t ? ` style="background:${t.img ? `url(${t.img.src}) center/cover` : t.color}"` : ''}></i><span>${esc(WC.MAT[k].name.replace(/^Л?ДСП | 18 мм$/g, ''))}<small>${t ? 'примерка: ' + esc(t.name) : `${WC.MAT[k].use}, ${pl(WC.bought(state.sheets[k]).length, 'лист', 'листа', 'листов')}`}</small></span></button>${state.tryK === k ? `<div class="try"><p class="mut small">Примерить другой цвет для ${NAME[k]}. Меняется только картинка, раскрой и закупка остаются.</p><div class="pal">${TRY.map(([n, c]) => `<button data-c="${c}" data-nm="${n}" title="${n}" aria-label="${n}" aria-pressed="${!!t && t.color === c}" style="background:${c}"></button>`).join('')}${k === 'D' ? '' : `<button data-dec="k537" title="Дуб K537" aria-label="Дуб K537" aria-pressed="${!!t && t.oak === 1}" style="${sw('D')}"></button>`}</div><p class="mut small">Плиты с ценой:</p><div class="pal">${plates.map(d => `<button data-dec="${d.id}" title="${esc(d.short)}" aria-label="${esc(d.short)}" aria-pressed="${decorOf(t) === d}" style="${swatch(d)}"></button>`).join('')}</div>${decorNote(k, decorOf(t))}<div class="row"><label class="pick">Свой цвет<input type="color" id="tC" value="${t && t.color ? t.color : '#c8b89c'}"></label><label class="pick">Фото декора<input type="file" id="tF" accept="image/*"></label>${t ? '<button data-back="1">Вернуть</button>' : ''}</div></div>` : ''}`;
    })
    .join(
      '',
    )}</div>${state.tryK ? '' : `<p class="mut small">Готовые сочетания, только для примерки:</p><div class="sets">${SETS.map(([n, f, k, d], i) => (!d && WC.MAT.D.decor ? '' : `<button data-set="${i}" title="${n}" aria-label="${n}" aria-pressed="${setOn(i)}"><i style="background:${f}"></i><i style="background:${k}"></i><i style="${d ? 'background:' + d : sw('D')}"></i></button>`)).join('')}</div>`}${on.length ? `<div class="row"><button data-cmp="1" aria-pressed="${!!Scene.is('cmp')}">Сравнить</button>${state.tryK ? '' : '<button data-back="all">Вернуть свои декоры</button>'}</div>` : ''}`;
}

export const tn = (c, n) => (c ? { color: c, name: n } : null);

export const setOn = i => {
  const [, f, k, d] = SETS[i],
    c = q => {
      const t = Scene.tint(q);
      return t ? t.color || 1 : 0;
    };
  return c('F') === f && c('B') === k && c('D') === d;
};

export const wear = v => {
  Scene.wear({ [state.tryK]: v });
  trio();
};
