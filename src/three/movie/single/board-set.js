/* Лист на столе на заданном резе: вынутые детали, линии реза, пила */
import { cl } from '../../../base/fx/math.js';
import { m4, v1, q1, v2, ZERO, fin, col } from '../scene.js';
import { PI } from '../timeline.js';

/* Темное место под деталью, которую отделил рез n */
function showTaken({ s, m, top, holes }, n) {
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
}

/* Линии резов: текущий рез растет по длине, пройденный светится и гаснет */
function showKerf({ s, m, top, kerf }, n) {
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
}

/* Пила над текущим резом, spin - время для вращения диска, с */
function moveSaw({ saw, pos }, n, fade, spin) {
  const a = pos(n);
  saw.visible = !!a && fade === 0;
  if (a) {
    saw.position.set(a.x, a.y, a.z);
    saw.rotation.y = a.v ? -PI / 2 : 0;
    saw.userData.d.rotation.z = -spin * 34;
  }
}

/* bd - лист от board(), n - число резов с долей текущего, fade - плита исчезает (0..1) */
export function setBoard(bd, n, fade, spin) {
  const { g, slab, holes, kerf } = bd,
    sm = slab.material;
  g.visible = fade < 1;
  if (!g.visible) return;
  sm.opacity = 1 - fade;
  sm.depthWrite = fade < 0.02;
  holes.material.opacity = 1 - fade;
  slab.castShadow = fade < 0.3;
  kerf.visible = fade < 0.02;
  showTaken(bd, n);
  showKerf(bd, n);
  moveSaw(bd, n, fade, spin);
}
