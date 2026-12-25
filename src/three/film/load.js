/* Детали и крепеж анимации из расчета */
import { K } from './bridge.js';
import { M, ln, root, FM, pins, S, DS } from './stage/stage.js';
import { state } from './state.js';
import { STEPS } from './steps.js';
import { Mats } from '../../view/mats/index.js';
import { Movie } from '../movie/index.js';

const byId = {};

/* Детали и смещение, с которого каждая приходит на место */
function makeParts(cnt) {
  for (const q of state.b.parts) {
    const { g, c } = Mats.geo(q),
      m = new THREE.Mesh(g, M[q.mat]);
    m.castShadow = m.receiveShadow = true;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), ln));
    const u = {
      q,
      c,
      add: STEPS.findIndex(s => s.add && s.add[q.code]),
      mv: STEPS.findIndex(s => s.move && s.move.includes(q.code)),
    };
    const f = STEPS[u.add].add[q.code],
      sg = u.c[0] > state.b.W / 2 ? 1 : -1,
      tm = q.layer === 'tumba',
      zc = tm ? 364 : -304;
    u.from =
      f.length > 3
        ? [
            f[3] *
              (q.code === 'dp'
                ? q.box[0] + 9 > (q.side ? state.b.W - 207 : 207)
                  ? 1
                  : -1
                : q.code === 'df'
                  ? -sg
                  : sg),
            f[1],
            f[4] === 1 ? Math.sign(u.c[2] - zc) * 250 : f[4] ? Math.sign(u.c[2] - zc) * f[4] : f[2],
          ]
        : f;
    u.k = cnt[u.add] = (cnt[u.add] || 0) + 1;
    m.userData = u;
    byId[q.id] = u;
    state.ms.push(m);
    root.add(m);
  }
}

/* Крепеж и шаг, на котором он вставляется */
function makeJoints(code, find) {
  for (const j of state.b.joints) {
    const a = byId[j.a],
      c = byId[j.b];
    let s = Math.max(a.add, c.add);
    const ca = code(j.a),
      cb = code(j.b);
    if (j.kind === 'anchor') s = find(ca);
    else if (ca === 'st' && cb === 'b2') s = find('st');
    else if (ca === 'kf1' && cb === 'mt') s = find('kf1');
    else if (j.kind === 'runner') s = ca === 'ns' ? STEPS.findIndex(q => q.add && q.add.nds) : find('ds');
    const gk = {
        conf: 'conf',
        mini: 'mini',
        dow: 'dow',
        screw: 'scr',
        hinge: 'hinge',
        runner: 'run',
        anchor: 'an',
      }[j.kind],
      rn = j.kind === 'runner',
      hg = j.kind === 'hinge',
      g = rn
        ? new THREE.BoxGeometry(ca === 'ns' ? 250 : 350, 46, 12)
        : hg
          ? new THREE.BoxGeometry(70, 55, 20)
          : new THREE.CylinderGeometry(6, 6, j.len, 10),
      m = new THREE.Mesh(g, FM[gk]);
    if (!rn && !hg) {
      if (j.ax === 'x') m.rotation.z = Math.PI / 2;
      if (j.ax === 'd') m.rotation.x = Math.PI / 2;
    }
    const A3 = { x: 0, y: 1, d: 2 }[j.ax],
      sgn = A3 === 2 ? -1 : 1,
      p = [j.pt[0], j.pt[1], -j.pt[2]];
    if (hg) p[2] -= 12;
    else if (rn) p[2] -= 6.5;
    else p[A3] += (sgn * j.dir * j.len) / 2;
    const f = [0, 0, 0];
    f[rn ? 0 : A3] = rn ? (byId[j.a].q.side && ca !== 'ns' ? -300 : 300) : hg ? 0 : -sgn * j.dir * 160;
    if (hg) f[2] = 0;
    m.userData = { s, a, p, f };
    state.pm.push(m);
    pins.add(m);
  }
}

export function load() {
  state.ms.forEach(m => {
    m.geometry.dispose();
    root.remove(m);
  });
  state.pm.forEach(m => {
    m.geometry.dispose();
    pins.remove(m);
  });
  state.ms = [];
  state.pm = [];
  S.remove(state.rm.all);
  state.stepWas = -1;
  const cnt = {};
  Mats.dress(M);
  makeParts(cnt);
  state.ms.forEach(m => (m.userData.n = cnt[m.userData.add]));
  const code = i => byId[i].q.code,
    find = c => STEPS.findIndex(s => s.move && s.move.includes(c));
  makeJoints(code, find);
  state.rm = Mats.room(state.b, DS.M);
  S.add(state.rm.all);
  if (!state.mv) {
    state.mv = Movie.make(K);
    K.gs.push(state.mv.lab, state.mv.one);
  }
  state.mv.load();
}
