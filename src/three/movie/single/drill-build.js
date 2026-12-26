/* Деталь и инструмент для подробного сверления */
import { Mats } from '../../../view/mats/index.js';
import { spot, kindOf } from './axes.js';
import { one, thk, V, M, inst, hot, dark, col, line } from '../scene.js';
import { wipe, own } from './single.js';
import { state } from '../state.js';
import { PI, HEX } from '../timeline.js';

/* Контур детали v с вырезами: lo - от нижней кромки, hi - от верхней, остальные - окна внутри */
function outline(v) {
  const s = new THREE.Shape(),
    Lh = v.L / 2,
    Wh = v.W / 2,
    lo = v.cut.filter(c => c.v < 1).sort((a, b) => a.u - b.u),
    hi = v.cut.filter(c => c.v >= 1 && c.v + c.h > v.W - 1).sort((a, b) => b.u - a.u);
  s.moveTo(-Lh, -Wh);
  for (const c of lo) {
    s.lineTo(c.u - Lh, -Wh);
    s.lineTo(c.u - Lh, c.h - Wh);
    s.lineTo(c.u + c.w - Lh, c.h - Wh);
    s.lineTo(c.u + c.w - Lh, -Wh);
  }
  s.lineTo(Lh, -Wh);
  s.lineTo(Lh, Wh);
  for (const c of hi) {
    s.lineTo(c.u + c.w - Lh, Wh);
    s.lineTo(c.u + c.w - Lh, Wh - c.h);
    s.lineTo(c.u - Lh, Wh - c.h);
    s.lineTo(c.u - Lh, Wh);
  }
  s.lineTo(-Lh, Wh);
  s.closePath();
  for (const c of v.cut)
    if (!lo.includes(c) && !hi.includes(c)) {
      const h = new THREE.Path(),
        x = c.u - Lh,
        y = c.v - Wh;
      h.moveTo(x, y);
      h.lineTo(x, y + c.h);
      h.lineTo(x + c.w, y + c.h);
      h.lineTo(x + c.w, y);
      h.closePath();
      s.holes.push(h);
    }
  return s;
}

/* Плита детали толщиной th: лежит пластью вверх, центр в начале координат */
function partGeometry(v, th) {
  const ge = new THREE.ExtrudeGeometry(outline(v), { depth: th, bevelEnabled: false });
  ge.translate(0, 0, -th / 2);
  ge.rotateX(-PI / 2);
  const pa = ge.attributes.position,
    uv = ge.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pa.getZ(i) / Mats.TILE + 0.3, pa.getX(i) / Mats.TILE + 0.3);
  return ge;
}

/* Инструмент: сверло bit и головка hd из патрона и шпинделя */
function drillTool() {
  const tool = new THREE.Group(),
    bit = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), M.steel),
    ck = own(new THREE.Mesh(new THREE.CylinderGeometry(20, 15, 70, 20), M.black)),
    sp = own(new THREE.Mesh(new THREE.CylinderGeometry(27, 27, 120, 24), M.steel));
  own(bit);
  ck.position.y = 35;
  sp.position.y = 130;
  ck.castShadow = sp.castShadow = true;
  const hd = new THREE.Group();
  hd.add(ck, sp);
  tool.add(bit, hd);
  return { tool, bit, hd };
}

/* Деталь, отверстия и инструмент создаются один раз на деталь */
export function buildDrillPart(g, v, id) {
  if (one.userData.id !== id) {
    wipe();
    one.userData.id = id;
    const th = thk(v.mat),
      ge = partGeometry(v, th),
      a = { u: V(1, 0, 0), v: V(0, 0, -1), n: V(0, 1, 0), l: v.L, w: v.W, t: th },
      pg = new THREE.Group(),
      m = own(new THREE.Mesh(ge, M[v.mat])),
      hs = g.ord.map(([h]) => Object.assign(spot(h, a), { h, kind: kindOf(h) })),
      z = Math.max(v.L * 0.62, v.W * 1.5, 420),
      rg = inst(new THREE.CylinderGeometry(1, 1, 1, 24), hot(), hs.length, pg),
      dk = inst(new THREE.CylinderGeometry(1, 1, 1, 24), dark, hs.length, pg);
    m.castShadow = m.receiveShadow = true;
    hs.forEach((h, j) => rg.setColorAt(j, col.setHex(HEX[h.kind]).convertSRGBToLinear()));
    const { tool, bit, hd } = drillTool();
    pg.add(m, own(new THREE.LineSegments(new THREE.EdgesGeometry(ge, 30), line)), tool);
    one.add(pg);
    state.O = { pg, hs, z, rg, dk, tool, bit, hd, s: Math.max(1, Math.min(2.6, z / 620)) };
  }
}
