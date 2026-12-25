/* Вид плит в 3D: исходный декор или декор, взятый в проект */
import { MAT } from '../../core/calc/constants.js';
import { canvas, got, img } from './images.js';

const home = new WeakMap(); // исходный вид плит и перерисовка для каждого набора материалов
const woods = {}; // рисунки древесных декоров по цвету

export const keepHome = (M, redraw) => {
  const h = { redraw };
  for (const k of ['F', 'B', 'D'])
    h[k] = { map: M[k].map, bumpMap: M[k].bumpMap, bumpScale: M[k].bumpScale, color: M[k].color.clone() };
  home.set(M, h);
};

/* Волокно берется с текстуры K537, светлота переносится на цвет декора: рисунок условный */
function recolor(color) {
  const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  return canvas(1024, (g, n) => {
    g.drawImage(got.D, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n),
      a = d.data;
    let mean = 0;
    for (let i = 0; i < a.length; i += 4) mean += a[i] + a[i + 1] + a[i + 2];
    mean /= a.length / 4;
    for (let i = 0; i < a.length; i += 4) {
      const f = 1 + ((a[i] + a[i + 1] + a[i + 2]) / mean - 1) * 0.55;
      for (let j = 0; j < 3; j++) a[i + j] = rgb[j] * f;
    }
    g.putImageData(d, 0, 0);
  });
}

/* Картинка древесного декора для примерки */
export const woodImage = color =>
  img('D').then(
    () =>
      new Promise(done => {
        const i = new Image();
        i.onload = () => done(i);
        i.src = recolor(color).toDataURL('image/jpeg', 0.88);
      }),
  );

function woodTexture(color, redraw) {
  if (woods[color]) return woods[color];
  const t = (woods[color] = new THREE.Texture());
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  const set = () => {
    t.image = recolor(color);
    t.needsUpdate = true;
  };
  if (got.D) set();
  else
    img('D').then(() => {
      set();
      redraw();
    });
  return t;
}

/* Вид материала k с учетом декора из MAT */
export function lookOf(M, k) {
  const h = home.get(M),
    d = MAT[k].decor;
  if (!d) return h[k];
  if (d.oak) return h.D;
  if (!d.grain) return { ...h.F, color: new THREE.Color(d.color).convertSRGBToLinear() };
  const map = woodTexture(d.color, h.redraw);
  return { map, bumpMap: map, bumpScale: 1.2, color: new THREE.Color(1, 1, 1) };
}

export function dress(M) {
  for (const k of ['F', 'B', 'D']) {
    const q = lookOf(M, k);
    if (!M[k].map !== !q.map) M[k].needsUpdate = true; // другой набор карт требует другого шейдера
    Object.assign(M[k], q, { color: q.color.clone() });
  }
}
