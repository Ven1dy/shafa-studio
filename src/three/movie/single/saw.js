/* Пила */
import { M } from '../scene.js';
import { PI } from '../timeline.js';

let blade;
let hub;

export const mkSaw = to => {
  const g = new THREE.Group(),
    d = new THREE.Mesh(blade, M.steel);
  d.castShadow = true;
  g.add(d, new THREE.Mesh(hub, M.black));
  g.userData.d = d;
  to.add(g);
  return g;
};

export function initSaw() {
  /* пила: диск с зубьями */
  blade = (() => {
    const s = new THREE.Shape(),
      n = 36,
      r = 165;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = a + (1.3 * PI) / n;
      s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a));
      s.lineTo(r * 0.9 * Math.cos(b), r * 0.9 * Math.sin(b));
    }
    s.closePath();
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Path(),
        a = (i * 2 * PI) / 5;
      h.absarc(95 * Math.cos(a), 95 * Math.sin(a), 15, 0, 2 * PI, true);
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false, curveSegments: 8 });
    g.translate(0, 0, -2);
    return g;
  })();
  hub = new THREE.CylinderGeometry(36, 36, 26, 24);
  hub.rotateX(PI / 2);
}
