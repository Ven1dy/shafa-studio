/* Кадр фильма */
import { ez, cl } from '../../../base/fx/math.js';
import { caption } from '../caption.js';
import { frameSheets, frameParts, frameEdges } from './frame-parts.js';
import { frameHoles, frameExtras } from './frame-tools.js';
import { prog } from './motion.js';
import { K, V, v1, v2, lab, one } from '../scene.js';
import { state } from '../state.js';
import { TL, camAt, CUT0, YB } from '../timeline.js';

const room = t => (t < TL[7] ? ez((t - TL[1]) / 1.05) : 1 - ez((t - TL[7]) / 2.3));
const even = t => ez((t - TL[8] - 5.4) / 1.8);

/* Комната, свет и камера */
function frameCamera(t, sc) {
  // комната, свет, камера
  const flat = ez((t - TL[1] - 4) / 2) * (1 - ez((t - TL[5] - 0.5) / 3));
  K.mood(room(t), even(t), 1 - 0.8 * flat, 1 - 0.3 * flat);
  K.SD.ring(cl((t - TL[1]) / 1.6) % 1 || cl((t - TL[7]) / 1.6) % 1);
  K.SD.glass(1 - 0.75 * flat);
  const sh = t > TL[1] + 3 && t < TL[5] + 3 ? 6400 : 4200;
  K.shadow(sh);
  const ps = V(camAt(t, 1, 0), camAt(t, 1, 1), camAt(t, 1, 2)),
    tg = V(camAt(t, 2, 0), camAt(t, 2, 1), camAt(t, 2, 2));
  // в начале раскроя камера ведет первую пилу
  const fw = ez((t - CUT0 + 0.3) / 1) * (1 - ez((t - CUT0 - 3) / 2.5));
  if (fw > 0) {
    const o = state.L.bs[1] || state.L.bs[0],
      a = o.pos(prog(o, Math.max(CUT0 + 0.01, t)));
    if (a) {
      smooth(o, t, v1);
      tg.lerp(v1, fw * 0.85);
      ps.lerp(v2.set(v1.x * 0.8 + 700, 1350, v1.z * 0.5 + 3000), fw * 0.85);
    }
  }
  K.look(ps, tg, sc);
}

export function frame(t) {
  const { ms, pm, C } = K;
  lab.visible = K.root.visible = true;
  one.visible = false;
  K.pins.visible = t >= TL[6] && t < TL[7] + 0.5;
  const sc = TL.findIndex((x, i) => t < TL[i + 1]);
  frameSheets(t);
  frameParts(t);
  const mm = frameEdges(t);
  const nh = frameHoles(t);
  frameExtras(t, pm);
  frameCamera(t, sc);
  return caption(t, sc, mm, nh);
}

// среднее положение пилы за секунду вокруг t: камера не дергается при переезде пилы
function smooth(o, t, out) {
  out.set(0, 0, 0);
  let n = 0;
  for (let i = -8; i <= 8; i++) {
    const a = o.pos(prog(o, Math.max(CUT0 + 0.01, t + i * 0.11)));
    if (a) {
      out.x += o.cx + a.x;
      out.z += o.cz + a.z;
      n++;
    }
  }
  out.multiplyScalar(1 / Math.max(1, n));
  out.y = YB;
}
