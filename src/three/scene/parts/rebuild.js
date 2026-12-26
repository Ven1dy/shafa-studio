/* Сборка сцены из расчета */
import { FX } from '../../../base/fx/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Mats } from '../../../view/mats/index.js';
import { FAST } from '../config.js';
import { doorButtons } from './doors.js';
import { mkDims } from '../tools/dims.js';
import { strips } from '../render/light.js';
import { bendShelves } from '../load/view.js';
import { draw } from '../render/loop.js';
import { root, ln, M, DS, FM } from '../render/materials.js';
import { wipe, mats } from './place.js';
import { rebase } from '../tools/paint.js';
import { shell } from '../render/quality.js';
import { apply } from '../input/select.js';
import { shM, edBuild } from '../shelves/view.js';
import { hidden, S } from '../render/stage.js';
import { state } from '../state.js';
import { renewPlace } from '../where/mode.js';

/* Ручки, опоры, штанга, розетки: группа, название, материал */
const EXTRA = {
  handle: ['doors', 'Ручка LENTIS 1180/1200', 'black'],
  leg: ['korpus', 'Опора 6 мм', 'black'],
  bar: ['korpus', 'Штанга, ставит заказчик', 'steel'],
  sock: ['panel', 'Место розеток, вырез по месту', 'white'],
  wire: ['panel', 'Вывод провода, 953 мм от пола', 'black'],
};

/* Добавляет деталь q с материалом mt в сцену и в state.items */
function put(q, mt) {
  const { g, c } = Mats.geo(q),
    m = new THREE.Mesh(g, mt);
  m.castShadow = m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), ln));
  m.userData = { q, c, mt, pull: FX.pull(state.b, q), lag: FX.lag(q), tw: (FX.hash(state.items.length) - 0.5) * 0.5 };
  state.items.push(m);
  root.add(m);
}

export function rebuild() {
  const old = state.edit && [0, 1].map(s => shM(s).map(m => m.userData.c[1] + (m.userData.dy || 0)));
  state.items.forEach(m => {
    wipe(m);
    root.remove(m);
  });
  state.items = [];
  state.sel = null;
  rebase();
  for (const q of state.b.parts) put(q, mats(q));
  for (const e of state.b.m.extra) {
    const [layer, name, material] = EXTRA[e.k];
    put({ box: e.box, layer, name, move: e.move, mat: '', n: 0, code: e.k }, M[material]);
  }
  if (old) {
    state.edit.S = state.b.p.S.map(l => l.slice());
    old.forEach((l, s) => {
      const n = shM(s);
      if (n.length === l.length) n.forEach((m, i) => (m.userData.dy = l[i] - m.userData.c[1]));
    });
  }
  fasten();
  if (state.stuff) {
    state.stuff.forEach(m => {
      m.geometry.dispose();
      root.remove(m);
    });
    const on = state.stuff.on;
    state.stuff = null;
    if (on) fill(true);
  }
  hidden.clear();
  if (state.rm) {
    wipe(state.rm.all, true);
    S.remove(state.rm.all);
  }
  state.rm = Mats.room(state.b, DS.M);
  S.add(state.rm.all);
  shell();
  strips();
  doorButtons();
  mkDims();
  apply();
  if (state.edit) edBuild();
  if (state.load) bendShelves();
  renewPlace();
  draw();
}

// крепеж приклеен к своей детали, поэтому едет вместе с дверью, ящиком и разборкой
function fasten() {
  const by = {};
  state.items.forEach(m => {
    if (m.userData.q.n) by[m.userData.q.id] = m;
  });
  for (const j of state.b.joints) {
    const m = by[j.a],
      rn = j.kind === 'runner',
      hg = j.kind === 'hinge',
      tb = m.userData.q.layer === 'tumba',
      g = rn
        ? new THREE.BoxGeometry(tb ? 250 : 350, 46, 12)
        : hg
          ? new THREE.BoxGeometry(70, 55, 20)
          : new THREE.CylinderGeometry(j.kind === 'dow' ? 4 : 5, j.kind === 'dow' ? 4 : 5, j.len, 8),
      k = new THREE.Mesh(g, FM[j.kind]);
    if (!rn && !hg) {
      if (j.ax === 'x') k.rotation.z = Math.PI / 2;
      if (j.ax === 'd') k.rotation.x = Math.PI / 2;
    }
    const i = { x: 0, y: 1, d: 2 }[j.ax],
      p = [j.pt[0], j.pt[1], -j.pt[2]];
    if (hg) p[2] -= 12;
    else if (rn) p[2] -= 6.5;
    else p[i] += ((i === 2 ? -1 : 1) * j.dir * j.len) / 2;
    const o = [0, 0, 0];
    if (!hg) o[rn ? 0 : i] = rn ? (m.userData.q.side ? -260 : 260) : (i === 2 ? 1 : -1) * j.dir * 150;
    k.userData = { p: p.map((v, n) => v - m.userData.c[n]), f: o };
    k.position.set(...k.userData.p);
    k.visible = false;
    m.add(k);
  }
  $('legend').innerHTML = Object.keys(FAST)
    .filter(kind => state.b.joints.some(j => j.kind === kind))
    .map(kind => `<span><i class="dot" style="background:var(--k-${FAST[kind][2]})"></i>${FAST[kind][0]}</span>`)
    .join('');
}

export function fill(on) {
  if (on && !state.stuff) {
    state.stuff = Mats.things(state.b, M);
    root.add(...state.stuff);
  }
  if (state.stuff) state.stuff.on = on;
}
