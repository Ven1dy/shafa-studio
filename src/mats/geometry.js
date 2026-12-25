/* Геометрия деталей: наложение рисунка, скругления, тени */
import { TILE, canvas } from './images.js';

/* Координаты текстуры в мм: волокно всегда вдоль длины детали, стеновые щиты идут одним рисунком */
export function uv(g, q, c) {
  const p = g.attributes.position,
    n = g.attributes.normal,
    u = g.attributes.uv,
    oak = q.mat === 'D',
    ax = q.ax ? q.ax[0] : 'y',
    wall = q.layer === 'panel',
    off = wall ? 0 : (q.n * 211) % 900,
    S = TILE;
  for (let i = 0; i < u.count; i++) {
    const P = { x: p.getX(i) + c[0], y: p.getY(i) + c[1], d: p.getZ(i) + c[2] },
      N = { x: n.getX(i), y: n.getY(i), d: n.getZ(i) },
      face = Object.keys(N).find(k => Math.abs(N[k]) > 0.5) || 'x',
      o = ['x', 'y', 'd'].filter(k => k !== face),
      l = o.includes(ax) ? ax : o[0],
      w = o.find(k => k !== l);
    u.setXY(i, (P[w] + off) / S, (P[l] + (wall ? 40 : off)) / S);
  }
}

/* Геометрия детали: коробка или щит с вырезами */
export function geo(q) {
  const b = q.box,
    c = [b[0] + b[3] / 2, b[1] + b[4] / 2, -(b[2] + b[5] / 2)];
  let g;
  if (q.cutouts && q.cutouts.length) {
    // щит в плоскости фасада, длина по y
    const w = b[3],
      h = b[4],
      low = q.cutouts[0].v < 1,
      X = low ? -w / 2 : w / 2,
      k = low ? 1 : -1,
      s = new THREE.Shape(),
      cs = q.cutouts.slice().sort((a, d) => a.u - d.u);
    s.moveTo(-X, -h / 2);
    s.lineTo(X, -h / 2);
    for (const t of cs) {
      const y = t.u - h / 2;
      s.lineTo(X, y);
      s.lineTo(X + k * t.h, y);
      s.lineTo(X + k * t.h, y + t.w);
      s.lineTo(X, y + t.w);
    }
    s.lineTo(X, h / 2);
    s.lineTo(-X, h / 2);
    s.closePath();
    g = new THREE.ExtrudeGeometry(s, { depth: b[5], bevelEnabled: false });
    g.translate(0, 0, -b[5] / 2);
  } else g = new THREE.BoxGeometry(b[3], b[4], b[5]);
  uv(g, q, c);
  return { g, c };
}

export const round = (w, h, d, r) => {
  const s = new THREE.Shape(),
    x = w / 2 - r,
    y = h / 2 - r;
  s.absarc(x, y, r * 0.999, 0, Math.PI / 2);
  s.absarc(-x, y, r * 0.999, Math.PI / 2, Math.PI);
  s.absarc(-x, -y, r * 0.999, Math.PI, Math.PI * 1.5);
  s.absarc(x, -y, r * 0.999, Math.PI * 1.5, Math.PI * 2);
  const e = Math.min(r, d / 2 - 1) * 0.8,
    g = new THREE.ExtrudeGeometry(s, {
      depth: d - 2 * e,
      bevelEnabled: true,
      bevelSize: 0,
      bevelThickness: e,
      bevelSegments: 4,
      curveSegments: 8,
      bevelOffset: 0,
    });
  g.translate(0, 0, -(d - 2 * e) / 2);
  return g;
};

let stripT = null;
let blobT = null;

export const strip = () =>
  stripT ||
  (stripT = new THREE.CanvasTexture(
    canvas(128, (g, n) => {
      const l = g.createLinearGradient(0, 0, 0, n);
      l.addColorStop(0, 'rgba(20,14,10,.75)');
      l.addColorStop(0.3, 'rgba(20,14,10,.28)');
      l.addColorStop(1, 'rgba(20,14,10,0)');
      g.fillStyle = l;
      g.fillRect(0, 0, n, n);
    }),
  ));

export const blob = () =>
  blobT ||
  (blobT = new THREE.CanvasTexture(
    canvas(256, (g, n) => {
      g.shadowColor = 'rgba(20,14,10,.95)';
      g.shadowBlur = 26;
      g.shadowOffsetX = n;
      g.fillStyle = '#000';
      g.fillRect(28 - n, 34, n - 56, n - 68);
    }),
  ));
