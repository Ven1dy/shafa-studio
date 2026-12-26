/* Видимость и выделение деталей */
import { $ } from '../../../base/lib/dom.js';
import { bent } from '../load/view.js';
import { draw } from '../render/loop.js';
import { gh, XM, lnS, lnG, lnX, ln } from '../render/materials.js';
import { vis, hidden } from '../render/stage.js';
import { state } from '../state.js';

// двери закрывают полки, плоские полки и царга заменены изогнутыми
const off = q =>
  ((state.edit || state.load) && ['glux', 'doors'].includes(q.layer)) ||
  (state.load && ['sh', 'sn', 'p2', 'cf', 'handle'].includes(q.code));

// глухой фасад, боковина за ним и открытые двери закрывают полки и ящики: щелчок проходит сквозь них
const through = q => state.where && (q.layer === 'doors' || ['fix', 'nak'].includes(q.code));

export function apply() {
  state.kOn = state.bs > 0.02 && !state.lin;
  for (const m of state.items) {
    const u = m.userData,
      on = !through(u.q) && (!state.sel || !state.ghost || state.sel.includes(m));
    m.visible = vis[u.q.layer] !== false && !hidden.has(m) && !off(u.q);
    m.material = state.sel && state.sel.includes(m) ? u.hl : !on ? gh : state.xray ? XM[u.q.mat] : u.mt;
    m.castShadow = on && !state.xray;
    m.children[0].material = state.sel && state.sel.includes(m) ? lnS : !on ? lnG : state.xray ? lnX : ln;
    for (let i = 1; i < m.children.length; i++) m.children[i].visible = (state.xray || state.kOn) && on;
  }
  if (state.stuff)
    state.stuff.forEach(
      m =>
        (m.visible =
          state.stuff.on &&
          !state.load &&
          !(state.edit && state.edit.drag) &&
          !state.boom &&
          !state.xray &&
          !(state.sel && state.ghost)),
    );
  bent.visible = !!state.load && vis.shelf !== false;
  $('legend').hidden = !state.xray;
  $('cutbar').hidden = !state.cut;
  state.dims.visible = state.showDim && !state.boom;
  state.dims.children.forEach(
    o => (o.visible = !o.userData.only || state.view[0] === 'top' || state.view[0] === 'back'),
  );
  state.rm.all.visible = state.dis < 0.999 && !(state.lin && state.boom);
  state.rm.furn.visible = state.showFurn && !(state.sel && state.ghost);
}

export const hl = m => {
  const f = x => {
    const c = x.clone();
    c.emissive = new THREE.Color(0xc4142b);
    c.emissiveIntensity = 0.38;
    c.clippingPlanes = x.clippingPlanes;
    c.onBeforeCompile = x.onBeforeCompile;
    return c;
  };
  m.userData.hl = Array.isArray(m.userData.mt) ? m.userData.mt.map(f) : f(m.userData.mt);
};

export function mark(l, g) {
  if (state.sel) for (const m of state.sel) [].concat(m.userData.hl).forEach(x => x.dispose());
  state.sel = l && l.length ? l : null;
  state.ghost = !!g;
  if (state.sel) state.sel.forEach(hl);
  apply();
  draw();
}
