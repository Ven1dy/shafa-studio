/* Выделение деталей шага на снимке: новые или перемещаемые - цветом, остальные прежние */
import { M, ln } from './stage.js';
import { state } from '../state.js';

const HOT = 0xff9a2e;

/* Подменяет материалы деталей шага i, возвращает функцию возврата */
export function focus(i) {
  const copies = {},
    tint = new THREE.Color(HOT).convertSRGBToLinear(),
    edge = new THREE.LineBasicMaterial({ color: 0x5a2600 }),
    hot = state.ms.filter(m => m.userData.add === i || m.userData.mv === i),
    // материалы плит меняются вместе с декором, поэтому копии создаются на один снимок
    paint = k => {
      if (copies[k]) return copies[k];
      const c = (copies[k] = M[k].clone());
      c.onBeforeCompile = M[k].onBeforeCompile;
      c.color.lerp(tint, 0.85);
      c.emissive.copy(tint);
      c.emissiveIntensity = 0.22;
      return c;
    };
  for (const m of hot) {
    m.material = paint(m.userData.q.mat);
    m.children[0].material = edge;
  }
  return () => {
    for (const m of hot) {
      m.material = M[m.userData.q.mat];
      m.children[0].material = ln;
    }
    edge.dispose();
    Object.values(copies).forEach(c => c.dispose());
  };
}
