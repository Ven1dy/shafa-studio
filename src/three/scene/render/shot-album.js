/* Снимок сцены для альбома: вид, доли открытия, разборка */
import { place } from '../parts/place.js';
import { apply } from '../input/select.js';
import { PH } from './quality.js';
import { rememberStage, restoreStage } from './shot-keep.js';
import { pickParts, poseStage } from './shot.js';
import { C, R, S } from './stage.js';
import { state } from '../state.js';

export function shot(name, w, h, o) {
  o = o || {};
  const { keep, v } = rememberStage(name);
  const { led0, ed0 } = poseStage(w, h, o, v);
  const pk = pickParts(o);
  apply();
  place();
  if (PH && state.slow < 6) {
    PH.begin(w, h);
    for (let i = 0; i < (o.n || 128); i++) PH.sample(C);
    PH.present(1);
  } else R.render(S, C);
  const u = R.domElement.toDataURL('image/jpeg', 0.9);
  restoreStage(keep, led0, ed0, pk);
  return u;
}
