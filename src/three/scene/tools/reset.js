/* Сцена после смены проекта: инструменты, примерка, выделение и разборка выключены, ракурс начальный */
import { $ } from '../../../base/lib/dom.js';
import { VIEWS } from '../config.js';
import { tip } from '../input/hover.js';
import { mark } from '../input/select.js';
import { go } from '../input/views.js';
import { boomTo } from '../parts/boom.js';
import { sync } from '../parts/doors.js';
import { O, open, tint, vis } from '../render/stage.js';
import { takeShelves } from '../shelves/keys.js';
import { state } from '../state.js';
import { cmpUI } from './compare.js';
import { paint } from './paint.js';
import { IS, tool } from './tools.js';

/* Возвращает высоты полок, которые сдвинуты клавишами и еще не записаны, или null */
export function reset() {
  const shelves = takeShelves();
  if (state.edit && state.edit.drag) {
    state.edit.drag = null; // незавершенный сдвиг полки не записывается
    O.enabled = true;
  }
  for (const k in IS) if (IS[k]()) tool(k, false);
  for (const id of ['ldA', 'ldB']) $(id).value = $(id).defaultValue;
  $('ldR').checked = $('ldR').defaultChecked;
  state.split = null;
  cmpUI();
  for (const k of Object.keys(tint)) paint(k, null);
  state.anim = state.from = null;
  boomTo(0);
  state.bs = 0;
  for (const id in open) open[id] = false;
  state.cur = {};
  sync();
  for (const k in vis) vis[k] = true;
  state.showDim = false;
  $('bDim').setAttribute('aria-pressed', false);
  tip(null);
  mark(null);
  go(VIEWS[0], true);
  return shelves;
}
