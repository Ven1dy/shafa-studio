/* Подготовка фильма из расчета */
import { WC } from '../../../core/calc/index.js';
import { FX } from '../../../base/fx/index.js';
import { Mats } from '../../../view/mats/index.js';
import { board } from '../single/board.js';
import { loadParts, orderHoles } from './load-parts.js';
import { lab, M, V, one, K, inst, hot, unit, col } from '../scene.js';
import { state } from '../state.js';
import { TL, HEX } from '../timeline.js';

function drop() {
  if (!state.L) return;
  state.L.bs.forEach(b => b.dispose());
  for (const i of [state.L.band, state.L.disc, state.L.bits, state.L.chuck]) lab.remove(i);
  lab.remove(...state.L.ext, ...state.L.things);
  state.L.ext.concat(state.L.things).forEach(m => m.geometry.dispose());
  state.L = null;
}

/* Раскладка листов в два ряда */
function orderSheets(sheets, bs) {
  let ord = [];
  for (const k of WC.MK) sheets[k].forEach((s, i) => ord.push([k, s]));
  const D = ord.findIndex(o => o[0] === 'D');
  if (D >= 0) {
    const o = ord.splice(D, 1)[0];
    ord.splice(1, 0, o);
  } // дуб в середине переднего ряда
  const cols = Math.max(3, Math.ceil(ord.length / 2));
  ord.forEach(([k, s], i) => {
    const r = Math.floor(i / cols),
      c = i % cols;
    bs.push(board(k, s, lab, 825 + (c - (cols - 1) / 2) * 3050, 200 + (r ? -1 : 1) * 1190));
  });
  return ord;
}

/* Время шагов сборки */
function stepTimes(STEPS) {
  // время шагов сборки
  const adds = STEPS.map((s, i) => (s.add ? i : -1)).filter(i => i >= 0),
    sd = (TL[7] - TL[6] - 1.5) / adds.length,
    st = [];
  let last = TL[6] + 0.3;
  STEPS.forEach((s, i) => {
    const j = adds.indexOf(i);
    if (j >= 0) last = TL[6] + 0.3 + j * sd;
    st[i] = [last, sd];
  });
  return { adds, sd, st };
}

/* Ручки, опоры, штанга и розетки */
function loadExtras(b, STEPS, st) {
  // ручки, опоры, штанга, розетки и вещи внутри
  const XM = {
      handle: ['doors', 'black', 'door'],
      leg: ['korpus', 'black', 'st'],
      bar: ['korpus', 'steel', 'b2'],
      sock: ['panel', 'white', 'pr'],
      wire: ['panel', 'black', 'pr'],
    },
    ext = b.m.extra.map((e, i) => {
      const [layer, mt, code] = XM[e.k],
        { g, c } = Mats.geo({ box: e.box, mat: '', n: 0 }),
        m = new THREE.Mesh(g, M[mt]),
        q = { box: e.box, layer, code: e.k, mat: '', id: 200 + i },
        pull = FX.pull(b, q),
        j = STEPS.findIndex(s => s.add && s.add[code]);
      m.castShadow = true;
      const dd = layer === 'doors' ? 1 : 0;
      m.userData = {
        c: V(...c),
        bp: V(c[0] + pull[0], c[1] + pull[1], c[2] + pull[2]),
        b2: V(c[0] + pull[0] + 1950 * dd, c[1] + pull[1], c[2] + pull[2] - 700 * dd),
        ts: st[j][0],
        lag: FX.lag(q),
        mv: e.move,
      };
      lab.add(m);
      return m;
    });
  return ext;
}

export function load() {
  drop();
  one.userData.id = '';
  const { b, sheets, ms, STEPS } = K,
    X = [],
    bs = [];
  const ord = orderSheets(sheets, bs);
  const slot = {};
  bs.forEach((o, bi) => o.s.put.forEach((p, i) => (slot[p.n] = slot[p.n] || []).push([bi, p])));
  const { adds, sd, st } = stepTimes(STEPS);
  const holes = [],
    strips = [];
  loadParts({ b, ms, X, bs, slot, sd, st, holes, strips });
  orderHoles(X, holes);
  const disc = inst(new THREE.CylinderGeometry(1, 1, 1, 14), hot(), holes.length, lab),
    band = inst(unit, hot(), strips.length, lab),
    bg = new THREE.CylinderGeometry(5, 5, 110, 8),
    cg = new THREE.CylinderGeometry(22, 17, 80, 14);
  bg.translate(0, 55, 0);
  cg.translate(0, 140, 0);
  holes.forEach((h, j) => disc.setColorAt(j, col.setHex(HEX[h.kind]).convertSRGBToLinear()));
  const NB = 90,
    bits = inst(bg, M.steel, NB, lab),
    chuck = inst(cg, M.black, NB, lab);
  chuck.castShadow = true;
  const ext = loadExtras(b, STEPS, st);
  const things = Mats.things(b, M);
  lab.add(...things);
  const dr = [
    ...new Set(
      b.parts.filter(q => q.mv !== 0 && q.move && q.move.t === 'drawer' && q.move.id !== 'n').map(q => q.move.id),
    ),
  ].sort((x, y) => {
    const f = i => b.parts.find(q => q.move && q.move.id === i).box;
    return f(x)[1] - f(y)[1] || f(x)[0] - f(y)[0];
  });
  state.L = {
    X,
    bs,
    holes,
    strips,
    disc,
    band,
    bits,
    chuck,
    NB,
    ext,
    things,
    st,
    dr,
    adds,
    tot: WC.totals(b, sheets),
    nCut: ord.reduce((a, o) => a + o[1].cuts.length, 0),
    mEdge: strips.reduce((a, s) => a + s.len, 0) / 1000,
  };
}
