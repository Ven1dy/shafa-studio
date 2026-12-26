/* Лист на столе: плита, вынутые детали, линии реза, пила */
import { WC } from '../../../core/calc/index.js';
import { ez, cl } from '../../../base/fx/math.js';
import { Mats } from '../../../view/mats/index.js';
import { mkSaw } from './saw.js';
import { thk, M, inst, unit, dark, hot, m4, v1, q1, v2, ZERO, fin, col } from '../scene.js';
import { YB, mix, PI } from '../timeline.js';

/* лист на столе: плита, вынутые детали, линии реза, пила */
export function board(k, s, to, cx, cz) {
  const m = WC.size(s, k),
    t = thk(k),
    g = new THREE.Group(),
    sm = M[k].clone(),
    geo = new THREE.BoxGeometry(m.L, t, m.W),
    uv = geo.attributes.uv,
    p = geo.attributes.position;
  g.position.set(cx, 0, cz);
  sm.transparent = true;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getZ(i) / Mats.TILE + 0.5, p.getX(i) / Mats.TILE + 0.5);
  const slab = new THREE.Mesh(geo, sm);
  slab.position.y = YB + t / 2;
  slab.castShadow = slab.receiveShadow = true;
  const holes = inst(unit, dark.clone(), s.put.length, g),
    kerf = inst(unit, hot(), s.cuts.length, g);
  holes.material.transparent = true;
  g.add(slab);
  to.add(g);
  const saw = mkSaw(g),
    top = YB + t,
    w = s.cuts.map(c => 0.28 + c.len / 2600),
    cum = [0];
  w.forEach(x => cum.push(cum[cum.length - 1] + x));
  const pos = n => {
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
  };
  return {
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
    cum,
    pos,
    cx,
    cz,
    dispose() {
      to.remove(g);
      geo.dispose();
      sm.dispose();
    },
    // n - число резов с долей текущего, fade - плита исчезает
    set(n, fade, spin) {
      g.visible = fade < 1;
      if (!g.visible) return;
      sm.opacity = 1 - fade;
      sm.depthWrite = fade < 0.02;
      holes.material.opacity = 1 - fade;
      slab.castShadow = fade < 0.3;
      kerf.visible = fade < 0.02;
      s.put.forEach((q, i) => {
        const on = n >= q.done - 0.001;
        holes.setMatrixAt(
          i,
          on
            ? m4.compose(
                v1.set(q.x + q.w / 2 - m.L / 2, top + 0.3, q.y + q.h / 2 - m.W / 2),
                q1.identity(),
                v2.set(q.w - 2, 0.6, q.h - 2),
              )
            : ZERO,
        );
      });
      fin(holes);
      s.cuts.forEach((c, j) => {
        const r = n >= j + 1 ? 1 : cl((n - j - 0.2) / 0.8);
        if (r <= 0) {
          kerf.setMatrixAt(j, ZERO);
          kerf.setColorAt(j, col.setRGB(0, 0, 0));
          return;
        }
        const l = c.len * r,
          h = Math.exp(-Math.max(0, n - j - 1) * 0.55);
        kerf.setMatrixAt(
          j,
          m4.compose(
            v1.set(c.x + (c.v ? 2 : l / 2) - m.L / 2, top + 0.9, c.y + (c.v ? l / 2 : 2) - m.W / 2),
            q1.identity(),
            v2.set(c.v ? 7 : l, 1, c.v ? l : 7),
          ),
        );
        kerf.setColorAt(j, col.setRGB(0.03 + 1.2 * h, 0.02 + 0.5 * h, 0.02 + 0.12 * h));
      });
      fin(kerf);
      const a = pos(n);
      saw.visible = !!a && fade === 0;
      if (a) {
        saw.position.set(a.x, a.y, a.z);
        saw.rotation.y = a.v ? -PI / 2 : 0;
        saw.userData.d.rotation.z = -spin * 34;
      }
    },
  };
}
