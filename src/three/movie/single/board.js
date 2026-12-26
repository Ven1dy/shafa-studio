/* Лист на столе: плита, вынутые детали, линии реза, пила */
import { WC } from '../../../core/calc/index.js';
import { ez, cl } from '../../../base/fx/math.js';
import { Mats } from '../../../view/mats/index.js';
import { mkSaw } from './saw.js';
import { setBoard } from './board-set.js';
import { thk, M, inst, unit, dark, hot } from '../scene.js';
import { YB, mix, PI } from '../timeline.js';

/* Плита листа: m - материал из WC.MAT, t - толщина. Рисунок декора повторяется через Mats.TILE мм */
function slabMesh(m, t, material) {
  const geo = new THREE.BoxGeometry(m.L, t, m.W),
    uv = geo.attributes.uv,
    p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / Mats.TILE + 0.5, p.getX(i) / Mats.TILE + 0.5);
  const slab = new THREE.Mesh(geo, material);
  slab.position.y = YB + t / 2;
  slab.castShadow = slab.receiveShadow = true;
  return slab;
}

/* Накопленная длительность резов в условных единицах: длинный рез идет дольше */
function cutSums(cuts) {
  const w = cuts.map(c => 0.28 + c.len / 2600),
    cum = [0];
  w.forEach(x => cum.push(cum[cum.length - 1] + x));
  return cum;
}

/* Положение пилы: n - число резов с долей текущего. Первые 0.2 реза - перелет от конца прошлого реза */
function sawAt(s, m, top, n) {
  const j = Math.floor(n),
    c = s.cuts[j];
  if (!c || n < 0) return null;
  const u = n - j,
    e = ez(u / 0.2),
    r = cl((u - 0.2) / 0.8),
    pr = s.cuts[j - 1],
    at = (c, r) => [c.x + (c.v ? 2 : c.len * r) - m.L / 2, c.y + (c.v ? c.len * r : 2) - m.W / 2],
    a = at(c, r),
    b = pr ? at(pr, 1) : [a[0] - 300, a[1]];
  return {
    x: mix(b[0], a[0], e),
    z: mix(b[1], a[1], e),
    y: top + 95 + (u < 0.2 ? 170 * Math.sin(PI * cl(u / 0.2)) : 0),
    v: c.v,
    on: u > 0.2,
    r,
  };
}

/* лист на столе: плита, вынутые детали, линии реза, пила */
export function board(k, s, to, cx, cz) {
  const m = WC.size(s, k),
    t = thk(k),
    g = new THREE.Group(),
    sm = M[k].clone();
  g.position.set(cx, 0, cz);
  sm.transparent = true;
  const slab = slabMesh(m, t, sm),
    holes = inst(unit, dark.clone(), s.put.length, g),
    kerf = inst(unit, hot(), s.cuts.length, g);
  holes.material.transparent = true;
  g.add(slab);
  to.add(g);
  const saw = mkSaw(g),
    top = YB + t,
    bd = {
      g,
      k,
      s,
      t,
      m,
      top,
      slab,
      holes,
      kerf,
      saw,
      cum: cutSums(s.cuts),
      pos: n => sawAt(s, m, top, n),
      cx,
      cz,
      dispose() {
        to.remove(g);
        slab.geometry.dispose();
        sm.dispose();
      },
      // n - число резов с долей текущего, fade - плита исчезает
      set(n, fade, spin) {
        setBoard(bd, n, fade, spin);
      },
    };
  return bd;
}
