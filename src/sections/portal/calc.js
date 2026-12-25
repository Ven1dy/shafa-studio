/* Пересчет проекта и обновление всех разделов */
import { Album } from '../album/index.js';
import { MK } from '../../core/calc/constants.js';
import { WC } from '../../core/calc/index.js';
import { Film } from '../../three/film/index.js';
import { $ } from '../../base/lib/dom.js';
import { nf } from '../../base/lib/format.js';
import { Link } from '../../base/link/index.js';
import { board } from './accept/board.js';
import { syncFact } from './accept/card.js';
import { nest } from './base.js';
import { buy } from './tabs/buy.js';
import { buyList } from './tabs/buy-list.js';
import { drawSheet } from './tabs/cut.js';
import { steps } from './tabs/film.js';
import { drawParts, drawPart, groups, where, xy } from './tabs/holes.js';
import { progress, kS, kV, kA } from './marks.js';
import { card } from './model/card.js';
import { groups2 } from './model/groups.js';
import { picked, tools } from './model/tools.js';
import { DEF } from './sizes.js';
import { hardware, DEC, ASK } from './tabs/spec-data.js';
import { spec } from './tabs/spec.js';
import { state } from './state.js';
import { showSurvey } from './survey/dialog.js';
import { Scene } from '../../three/scene/index.js';

/* ---------- вместимость ---------- */
function room() {
  const bx = c => state.b.parts.filter(q => q.code === c),
    sh = bx('sh').reduce((a, q) => a + q.box[5], 0) + bx('p2').reduce((a, q) => a + q.box[3], 0),
    bar = state.b.m.extra.find(e => e.k === 'bar').box[3],
    wall = bx('ds')[0].box[4],
    lit = bx('db').reduce((a, q) => a + q.box[3] * q.box[5] * (wall - 18), 0) / 1e6;
  $('capn').innerHTML = [
    [nf(sh / 1000), 'метров полок'],
    [nf(bar / 1000), 'метра штанги'],
    [Math.floor(bar / 40), 'вешалок'],
    [bx('db').length, 'ящиков'],
    [Math.round(lit), 'литров в ящиках'],
  ]
    .map(x => `<div><b>${x[0]}</b>${x[1]}</div>`)
    .join('');
  $('capt').textContent =
    `Вешалки посчитаны по 40 мм на вещь. Внутри ящика ${bx('db')[0].box[5]} x ${bx('db')[0].box[3]} мм, высота ${wall - 18} мм. Чтобы увидеть вещи внутри, нажмите "Вещи" в 3D.`;
}

/* ---------- расчет ---------- */
export function calc(p, first) {
  p = Object.assign({ S: state.b ? state.b.p.S : [WC.SH0, WC.SH0] }, p);
  state.b = WC.build(p);
  state.sheets = {};
  for (const k of MK) state.sheets[k] = nest(k);
  state.T = WC.totals(state.b, state.sheets);
  state.HARD = hardware();
  state.BUY = buyList();
  if (first) Scene.init(state.b, picked, groups2, tools);
  else Scene.set(state.b);
  card(null);
  groups2();
  drawSheet();
  drawParts();
  drawPart();
  spec();
  room();
  buy();
  board();
  syncFact();
  showSurvey();
  Film.set(state.b, state.sheets);
  steps();
  progress();
  Album.set({
    b: state.b,
    sheets: state.sheets,
    T: state.T,
    HARD: state.HARD,
    DEC: DEC(),
    ASK: ASK(),
    groups,
    where,
    xy,
    link: k => Link.url({ part: k, p: state.b.p, d: DEF }),
    key: { cut: kS, drill: kV, step: kA },
  });
  if (!first && !$('p-album').hidden) Album.show();
}
