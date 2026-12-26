/* Пересчет проекта и обновление всех разделов */
import { Album } from '../album/index.js';
import { MK } from '../../core/calc/constants.js';
import { WC } from '../../core/calc/index.js';
import { Film } from '../../three/film/index.js';
import { $ } from '../../base/lib/dom.js';
import { nf, pl } from '../../base/lib/format.js';
import { Link } from '../../base/link/index.js';
import { board } from './accept/board.js';
import { syncFact } from './accept/card.js';
import { ownName } from './export/file-name.js';
import { nest } from './keep.js';
import { fittings } from './fittings/view.js';
import { buy } from './tabs/buy.js';
import { buyList } from './tabs/buy-list.js';
import { cons } from './tabs/cons.js';
import { decors } from './tabs/decor.js';
import { useDecors } from './tabs/decor-look.js';
import { drawSheet } from './tabs/cut.js';
import { steps } from './tabs/film.js';
import { drawParts, drawPart, groups, where, xy } from './tabs/holes.js';
import { progress, kS, kV, kA } from './marks.js';
import { mixOf } from './mix.js';
import { card } from './model/card.js';
import { groups2 } from './model/groups.js';
import { picked, tools } from './model/tools.js';
import { DEF } from './sizes.js';
import { hardware } from './tabs/hardware.js';
import { DEC, ASK } from './tabs/spec-data.js';
import { spec } from './tabs/spec.js';
import { state } from './state.js';
import { showStencils } from './stencil/dialog.js';
import { showSurvey } from './survey/dialog.js';
import { showWhere } from './where/panel.js';
import { Scene } from '../../three/scene/index.js';
import { Store } from '../../base/store/index.js';

/* ---------- вместимость ---------- */
function room() {
  const bx = c => state.b.parts.filter(q => q.code === c),
    sh = [...bx('sh'), ...bx('sn')].reduce((a, q) => a + q.box[5], 0) + bx('p2').reduce((a, q) => a + q.box[3], 0),
    bar = state.b.m.extra.find(e => e.k === 'bar').box[3],
    box = bx('db')[0],
    deep = box ? bx('ds')[0].box[4] - 18 : 0,
    lit = bx('db').reduce((a, q) => a + q.box[3] * q.box[5] * deep, 0) / 1e6;
  $('capn').innerHTML = [
    [nf(sh / 1000), 'метров полок'],
    [nf(bar / 1000), 'метра штанги'],
    [Math.floor(bar / 40), 'вешалок'],
    ...(box
      ? [
          [bx('db').length, pl(bx('db').length, 'ящик', 'ящика', 'ящиков').split(' ')[1]],
          [Math.round(lit), 'литров в ящиках'],
        ]
      : []),
  ]
    .map(x => `<div><b>${x[0]}</b>${x[1]}</div>`)
    .join('');
  const moves = [state.b.p.doors ? 'двери' : '', box ? 'ящики' : ''].filter(Boolean).join(' и ');
  $('arO').textContent = moves ? `${moves[0].toUpperCase() + moves.slice(1)} сами открываются и закрываются.` : '';
  $('capt').textContent =
    `Вешалки посчитаны по 40 мм на вещь. ${box ? `Внутри ящика ${box.box[5]} x ${box.box[3]} мм, высота ${deep} мм. ` : ''}Чтобы увидеть вещи внутри, нажмите "Вещи" в 3D.`;
}

/* Номер исполнения old в новом расчете: при другом составе номера деталей сдвигаются, код и буква остаются */
function reopen(old) {
  const letter = v => v.key.slice(String(v.n).length),
    like = state.b.variants.filter(v => old && v.row.code === old.row.code),
    v = like.find(x => letter(x) === letter(old)) || like[0];
  return Math.max(0, state.b.variants.indexOf(v));
}

/* ---------- расчет ---------- */
export function calc(p, first) {
  // чего нет в p, остается прежним: поля размеров не меняют полки, состав и плиты
  p = Object.assign(
    { S: [WC.SH0, WC.SH0], M: '' },
    state.b && { S: state.b.p.S, M: state.b.p.M, ...mixOf(state.b.p) },
    p,
  );
  const opened = state.b?.variants[state.curV];
  useDecors(p.M);
  state.b = WC.build(p);
  state.curV = reopen(opened);
  state.sheets = {};
  for (const k of MK) state.sheets[k] = nest(k);
  state.T = WC.totals(state.b, state.sheets);
  state.HARD = hardware(state.T);
  state.BUY = buyList(state.T, state.HARD);
  // шаги сборки зависят от состава, на них ссылаются карточка детали и ход работ
  Film.set(state.b, state.sheets, ownName);
  if (first) Scene.init(state.b, picked, groups2, tools);
  else Scene.set(state.b);
  card(null);
  groups2();
  drawSheet();
  drawParts();
  drawPart();
  spec();
  room();
  fittings();
  showWhere();
  buy();
  decors();
  cons();
  board();
  syncFact();
  showSurvey();
  showStencils();
  steps();
  progress();
  Album.set({
    name: ownName,
    b: state.b,
    sheets: state.sheets,
    T: state.T,
    HARD: state.HARD,
    DEC: DEC(),
    ASK: ASK(),
    groups,
    where,
    xy,
    link: k => Link.url({ j: Store.project, part: k, p: state.b.p, d: DEF }),
    key: { cut: kS, drill: kV, step: kA },
  });
  if (!first && !$('p-album').hidden) Album.show();
}
