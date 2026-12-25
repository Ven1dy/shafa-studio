/* Правка полок: ручки, проемы, запрещенные зоны */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { cv, ray } from '../input/pointer.js';
import { C } from '../render/stage.js';
import { state } from '../state.js';
import { px } from '../tools/tape.js';

/* полки: тянуть мышью, пальцем или стрелками; отверстия пересчитываются, когда полку отпустили */
export const SV = $('shv');

export const SF = WC.SHELF;
const SN = ['слева', 'справа'];
export const shM = s => state.items.filter(m => m.userData.q.code === 'sh' && m.userData.q.side === s);
let front;
let hitP;

export const yAt = e => {
  const r = cv.getBoundingClientRect();
  ray.setFromCamera(
    new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
    C,
  );
  return ray.ray.intersectPlane(front, hitP) ? hitP.y : null;
};

export const gapsOf = l => [SF.fix, ...l].map((y, i) => [y + 18, i < l.length ? l[i] : SF.top]);

export function edBuild() {
  const f = document.activeElement,
    fk = f && SV.contains(f) ? f.dataset : null;
  let h = '';
  // без дверей зоны петель сохраняются: двери можно вернуть, не переставляя полки
  const name = t => (t === 'петля' && !state.b.p.doors ? 'место для петли' : t);
  for (const s of [0, 1])
    SF.bad.forEach((z, k) => (h += `<i class="zone" data-s="${s}" data-k="${k}">${name(z[2])}</i>`));
  state.edit.S.forEach((l, s) => {
    gapsOf(l).forEach((g, j) => {
      h += `<span class="gap" data-s="${s}" data-j="${j}"><b></b>${SF.add(l, j - 1) ? `<button class="plus" data-s="${s}" data-j="${j}" aria-label="Добавить полку ${SN[s]}, проем ${j + 1}" title="Добавить полку">+</button>` : ''}</span>`;
    });
    l.forEach(
      (y, i) =>
        (h += `<button class="grip" role="slider" aria-orientation="vertical" aria-valuemin="${SF.fix}" aria-valuemax="${SF.top}" data-s="${s}" data-i="${i}" aria-label="Полка ${i + 2} ${SN[s]}, низ от пола, мм"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4"/></svg><b></b></button>`),
    );
  });
  SV.innerHTML = h;
  const [s, i] = state.edit.sel;
  if (i >= state.edit.S[s].length) state.edit.sel[1] = state.edit.S[s].length - 1;
  state.edit.pos = 1;
  if (fk && fk.i !== undefined) {
    const g = SV.querySelector(`.grip[data-s="${state.edit.sel[0]}"][data-i="${state.edit.sel[1]}"]`);
    if (g) g.focus({ preventScroll: true });
  }
  edPos();
  edBar();
}

export function edPos() {
  const W = state.b.W,
    at = (s, y) => px(hitP.set(s ? W - 205 : 205, y, -18)),
    dy = shM(0).concat(shM(1)),
    off = [0, 1].map(s => [
      0,
      ...shM(s)
        .slice(1)
        .map(m => m.userData.dy || 0),
    ]);
  SV.classList.toggle('drag', !!state.edit.drag);
  if (!dy.length) return;
  SV.querySelectorAll('.grip').forEach(g => {
    const s = +g.dataset.s,
      i = +g.dataset.i,
      y = state.edit.S[s][i],
      p = at(s, y + 9 + (off[s][i + 1] || 0));
    g.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`;
    g.lastChild.textContent = y;
    g.setAttribute('aria-valuenow', y);
    g.classList.toggle(
      'on',
      (state.edit.sel[0] === s && state.edit.sel[1] === i) ||
        (!!state.edit.drag && state.edit.both && state.edit.sel[1] === i),
    );
  });
  SV.querySelectorAll('span.gap').forEach(g => {
    const s = +g.dataset.s,
      j = +g.dataset.j,
      G = gapsOf(state.edit.S[s]),
      [a, z] = G[j],
      p = at(s, z),
      q = at(s, a),
      v = z - a;
    g.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
    g.style.height = Math.max(0, q[1] - p[1]) + 'px';
    g.firstChild.textContent = v;
    g.classList.toggle(
      'eq',
      G.some((k, i) => i !== j && Math.abs(i - j) === 1 && Math.abs(k[1] - k[0] - v) < 1.5),
    );
  });
  SV.querySelectorAll('.zone').forEach(g => {
    const s = +g.dataset.s,
      [a, z] = SF.bad[g.dataset.k],
      x0 = px(hitP.set(s ? W - 400 : 0, z + 18, -18)),
      x1 = px(hitP.set(s ? W : 400, a, -18));
    g.style.cssText = `transform:translate(${Math.min(x0[0], x1[0]).toFixed(1)}px,${x0[1].toFixed(1)}px);width:${Math.abs(x1[0] - x0[0]).toFixed(1)}px;height:${Math.max(0, x1[1] - x0[1]).toFixed(1)}px`;
  });
}

export function edBar() {
  const [s, i] = state.edit.sel,
    l = state.edit.S[s],
    G = gapsOf(l)[i + 1];
  $('edT').innerHTML =
    `<b>Полка ${i + 2} ${state.edit.both ? 'с обеих сторон' : SN[s]}</b><span>${l[i]} мм от пола, над ней ${G[1] - G[0]} мм</span>`;
  $('shBoth').checked = state.edit.both;
  $('shDel').disabled = l.length <= SF.min;
  $('shUndo').disabled = !state.edit.hist.length;
  $('shBase').disabled = [0, 1].every(k => String(state.edit.S[k]) === String(WC.SH0));
}

export function initShelvesView() {
  front = new THREE.Plane(new THREE.Vector3(0, 0, 1), 18);
  hitP = new THREE.Vector3();
}
