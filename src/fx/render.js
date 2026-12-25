/* Кадр с отражением в полу */

/* Кадр с отражением в полу: сначала зеркальная копия, поверх полупрозрачный пол и сама сцена */
export function render(R, S, C, o) {
  o.st.g.visible = o.k > 0.001;
  if (!(o.k > 0.001) || !o.mirror) {
    R.render(S, C);
    return;
  }
  const bg = S.background,
    hid = (o.hide || []).concat(o.st.g).map(x => [x, x.visible]);
  hid.forEach(h => (h[0].visible = false));
  o.g.forEach(g => (g.scale.y = -1));
  R.shadowMap.autoUpdate = false;
  R.render(S, C);
  o.g.forEach(g => (g.scale.y = 1));
  hid.forEach(h => (h[0].visible = h[1]));
  R.shadowMap.autoUpdate = true;
  R.autoClear = false;
  R.clearDepth();
  S.background = null;
  R.render(S, C);
  R.autoClear = true;
  S.background = bg;
}
