/* Карточка детали по QR-коду */
import { WC } from '../../../core/calc/index.js';
import { Draw } from '../../../view/draw/index.js';
import { Film } from '../../../three/film/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1, esc, nf } from '../../../base/lib/format.js';
import { Mats } from '../../../view/mats/index.js';
import { factCard } from '../accept/card.js';
import { SH } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { drawPart, drawParts } from '../tabs/holes.js';
import { press, kV } from '../marks.js';
import { show3d } from '../model/groups.js';
import { go } from './route.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';
import { Store } from '../../../base/store/index.js';

let shotN = 0;
const stepOf = r => Film.STEPS.findIndex(s => s.add && s.add[r.code]);

/* На каких листах и обрезках вырезается деталь */
function whereCut(on) {
  const full = on.filter(q => !q.s.piece).map(q => q.i + 1);
  return [
    full.length && `${full.length > 1 ? 'листы' : 'лист'} ${full.join(', ')}`,
    ...on.filter(q => q.s.piece).map(q => WC.sheetNo(q.s)),
  ]
    .filter(Boolean)
    .join(', ');
}

/* Открывает карточку исполнения. fact - прокрутить к приемке */
export function openCard(v, fact) {
  state.curV = state.b.variants.indexOf(v);
  drawParts();
  drawPart();
  sheetOf(v, fact);
}

export async function sheetOf(v, fact) {
  const r = v.row,
    e = r.e.map(x => WC.EDGE[x].s),
    on = SH().filter(q => q.s.put.some(p => p.n === r.n)),
    st = stepOf(r),
    two = v.holes.some(h => h.f === 2),
    my = ++shotN;
  $('pcN').textContent = v.key;
  $('pcT').textContent = r.name;
  $('pcQ').textContent = [v.tag, `${v.qty} шт.`].filter(Boolean).join(', ');
  $('pcS').textContent = `${f1(v.L)} x ${f1(v.W)} x ${v.mat === 'H' ? 3 : 18} мм`;
  $('pcD').innerHTML = [
    ['Материал', `<i class="sw m-${v.mat}"></i>${esc(WC.MAT[v.mat].short)}, ${esc(whereCut(on))}`],
    ['Кромка', v.E.some(Boolean) ? `длина ${esc(e[0])} / ${esc(e[1])}, ширина ${esc(e[2])} / ${esc(e[3])}` : 'нет'],
    ['Вес', nf((v.L * v.W * (v.mat === 'H' ? 3 * 850 : 18 * 680)) / 1e9) + ' кг'],
    ['Сборка', st < 0 ? 'в шагах не указана' : `шаг ${st + 1}. ${esc(Film.STEPS[st].t)}`],
    r.note ? ['Заметка', esc(r.note)] : null,
  ]
    .filter(Boolean)
    .map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`)
    .join('');
  $('pcM').innerHTML =
    v.holes.length || v.cut.length
      ? (two ? [1, 2] : [1])
          .map(f => {
            const d = Draw.part(v, f);
            return `<figure>${two ? `<figcaption>${f === 1 ? 'Лицо' : 'Оборот'}</figcaption>` : ''}<svg viewBox="0 0 ${d.box[0]} ${d.box[1]}" role="img" aria-label="Карта отверстий, ${f === 1 ? 'лицо' : 'оборот'}">${d.h}</svg></figure>`;
          })
          .join('')
      : '';
  $('pcA').hidden = st < 0;
  $('pcK').hidden = !v.holes.length && !v.cut.length;
  press('pcK', kV(v), 'Отметить: просверлено', 'Просверлено');
  $('pcI').innerHTML = '';
  $('pcI').hidden = !Scene.on;
  factCard(v);
  if (!$('pc').open) $('pc').showModal();
  $('pc').scrollTop = fact ? $('fc').offsetTop - 12 : 0;
  if (!Scene.on) return;
  await Mats.ready();
  await new Promise(y => setTimeout(y, 60));
  if (my !== shotN || !$('pc').open) return;
  const low = ['panel', 'tumba'].includes(state.b.parts.find(q => q.id === v.ids[0]).layer),
    u = Scene.shot('front', 960, 600, {
      pick: v.ids,
      n: 28,
      cam: low ? [2900, 1900, 4300] : [2250, 1850, 4350],
      at: low ? [450, 1150, 700] : [826, 1330, 0],
    });
  if (u) $('pcI').innerHTML = `<img src="${u}" alt="Где деталь стоит в шкафу">`;
}

export function initPartCard() {
  $('pcX').onclick = () => $('pc').close();
  $('pc').onclick = e => {
    if (e.target === $('pc')) $('pc').close();
  };
  $('pcH').onclick = () => {
    $('pc').close();
    go('holes');
  };
  $('pc3').onclick = () => {
    const v = state.b.variants[state.curV];
    $('pc').close();
    show3d(v.n);
    go('model');
  };
  $('pcA').onclick = () => {
    const i = stepOf(state.b.variants[state.curV].row),
      c = Film.chaps.findIndex(c => c.ph === 2 && c.i === i);
    $('pc').close();
    go('film');
    if (c >= 0) {
      Film.chap(c);
      Film.play(true);
    }
  };
  $('pcC').onclick = () => {
    state.hot = state.b.variants[state.curV].n;
    state.curS = Math.max(
      0,
      SH().findIndex(q => q.s.put.some(p => p.n === state.hot)),
    );
    $('pc').close();
    drawSheet();
    go('cut');
  };
  $('pcK').onclick = () => {
    const k = kV(state.b.variants[state.curV]);
    Store.set(k, !Store.has(k));
    press('pcK', k, 'Отметить: просверлено', 'Просверлено');
  };
}
