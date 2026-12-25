/* Вещи внутри шкафа */
import { round } from './geometry.js';

/* Места коробов шириной 330 мм на длинной полке, в долях длины: между перегородками, с равными просветами */
function boxesAt(walls, w) {
  if (walls === 1) return [0.13, 0.36, 0.64, 0.87];
  const part = 1 / (walls + 1),
    n = Math.max(1, Math.floor((w * part - 20) / 350));
  return Array.from({ length: (walls + 1) * n }, (_, i) => (Math.floor(i / n) + ((i % n) + 0.5) / n) * part);
}

/* Набор расстановки: out - готовые вещи, rnd - число от a до z из постоянной последовательности, mat - цвет вещи наугад */
function kitOf(M) {
  const out = [];
  let s = 11;
  const rnd = (a, z) => a + ((s = (s * 16807) % 2147483647) / 2147483647) * (z - a),
    mat = () => M['t' + Math.floor(rnd(0, 7.99))];
  const put = (g, m, x, y, d, move) => {
    const q = new THREE.Mesh(g, m);
    q.castShadow = q.receiveShadow = true;
    q.userData = { q: { move }, c: [x, y, -d], pull: [0, 0, 0] };
    out.push(q);
  };
  return { out, M, rnd, mat, put };
}

/* Одежда на плечиках: th - толщина, h - длина вниз от плечиков, w - половина ширины */
function wear(th, h, w) {
  const p = new THREE.Shape();
  p.moveTo(-55, 0);
  p.quadraticCurveTo(0, -26, 55, 0);
  p.lineTo(w - 25, -52);
  p.quadraticCurveTo(w, -66, w, -110);
  p.lineTo(w - 18, -h);
  p.lineTo(18 - w, -h);
  p.lineTo(-w, -110);
  p.quadraticCurveTo(-w, -66, 25 - w, -52);
  p.closePath();
  const g = new THREE.ExtrudeGeometry(p, {
    depth: th - 12,
    bevelEnabled: true,
    bevelThickness: 6,
    bevelSize: 7,
    bevelSegments: 2,
    curveSegments: 5,
  });
  g.translate(0, 0, -(th - 12) / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

/* Одежда на штанге по ширине шкафа W: из каждых 26 вещей 11 средней длины, 7 длинных и 8 коротких */
function hang(W, { rnd, mat, put }) {
  for (let x = 70, i = 0; x < W - 60; i++) {
    const th = rnd(24, 40),
      z = i % 26,
      h = z < 11 ? rnd(690, 780) : z < 18 ? rnd(980, 1120) : rnd(620, 700);
    put(wear(th, h, rnd(205, 238)), mat(), x + th / 2, 1682, 857);
    x += th + rnd(8, 20);
  }
}

/* Стопка: до n сложенных вещей размером w на l, общая высота не больше max */
function pile({ rnd, mat, put }, x, y, d, w, l, n, max, move) {
  let t = y;
  for (let i = 0; i < n; i++) {
    const h = rnd(26, 40);
    if (t + h > y + max) break;
    const g = round(w - rnd(0, 18), h, l - rnd(0, 16), 12);
    put(g, mat(), x + rnd(-6, 6), t + h / 2, d + rnd(-5, 5), move);
    t += h + 1;
  }
}

/* Стопки на полках и в ящиках, короба на длинной полке. Стопка в ящике получает его движение move */
function fill(b, kit) {
  const W = b.W,
    { M, rnd, put } = kit;
  for (const q of b.parts) {
    const [x, y, d, w, h, t] = q.box;
    if (q.code === 'sh' || q.code === 'sn')
      for (const k of [0.27, 0.75])
        pile(kit, x + w / 2 + (x < W / 2 ? 12 : -12), y + h, d + t * k, 300, 236, 3 + Math.floor(rnd(0, 2.5)), 150);
    if (q.code === 'db')
      for (const k of [0.18, 0.5, 0.82]) pile(kit, x + w / 2, y + h, d + t * k, 270, 140, 3, 100, q.move);
    if (q.code === 'p2')
      for (const k of boxesAt(b.p.walls, w)) {
        put(round(330, 190, 420, 14), M['t' + (k < 0.5 ? 1 : 4)], x + w * k, y + h + 96, d + 240);
        put(new THREE.BoxGeometry(90, 34, 3), M.t7, x + w * k, y + h + 100, d + 28);
      }
  }
}

/* Коробки у пола в один и в два яруса: середина по x, низ y, номер цвета */
function floorBoxes({ M, put }) {
  for (const [x, y, k] of [
    [520, 0, 4],
    [520, 121, 6],
    [870, 0, 1],
    [1150, 0, 5],
    [1150, 121, 3],
  ])
    put(round(320, 120, 210, 6), M['t' + k], x, y + 60, 900);
}

/* Вещи для оценки вместимости: одежда на штанге, стопки, короба. Размеры примерные. */
export function things(b, M) {
  const kit = kitOf(M);
  hang(b.W, kit);
  fill(b, kit);
  floorBoxes(kit);
  return kit.out;
}
