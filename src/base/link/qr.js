/* QR-код: матрица и SVG */
import { qrBytes, qrVersion, qrFill, qrCost } from './qr-steps.js';
import { room, align, EC, MASK } from './qr-tables.js';

/* Наименьшая версия, в которую помещается length байт при уровне коррекции e */
function fitVersion(length, e) {
  let v = 1;
  while (v <= 12 && length + (v < 10 ? 2 : 3) > room(v, e)) v++;
  if (v > 12) throw new Error('Ссылка слишком длинная для QR-кода');
  return v;
}

/* Линии синхронизации, три угловые метки и метки выравнивания */
function drawMarks(v, n, set) {
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ])
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const d = Math.max(Math.abs(x), Math.abs(y));
        set(cx + x, cy + y, d !== 2 && d !== 4);
      }
  const al = align(v),
    z = al.length - 1;
  al.forEach((ax, i) =>
    al.forEach((ay, j) => {
      if ((!i && !j) || (!i && j === z) || (i === z && !j)) return;
      for (let y = -2; y <= 2; y++)
        for (let x = -2; x <= 2; x++) set(ax + x, ay + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }),
  );
}

/* Сведения о формате: уровень коррекции e и номер маски k с контрольными битами */
function drawFormat(k, e, n, set) {
  const d = (EC[e][2] << 3) | k;
  let r = d;
  for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const b = ((d << 10) | r) ^ 0x5412,
    q = i => (b >>> i) & 1;
  for (let i = 0; i < 6; i++) set(8, i, q(i));
  set(8, 7, q(6));
  set(8, 8, q(7));
  set(7, 8, q(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, q(i));
  for (let i = 0; i < 8; i++) set(n - 1 - i, 8, q(i));
  for (let i = 8; i < 15; i++) set(8, n - 15 + i, q(i));
  set(8, n - 8, 1);
}

/* Маска с наименьшим штрафом: накладывается на данные m, format(k) записывает ее номер */
function applyMask(n, m, fn, format) {
  const flip = f => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && !f(x, y)) m[y][x] ^= 1;
  };
  const cost = qrCost(n, m);
  let best = 0,
    low = 1e9;
  MASK.forEach((f, k) => {
    flip(f);
    format(k);
    const c = cost();
    if (c < low) {
      low = c;
      best = k;
    }
    flip(f);
  });
  flip(MASK[best]);
  format(best);
}

export function qr(text, level) {
  const data = [...new TextEncoder().encode(text)],
    e = level || 'M',
    v = fitVersion(data.length, e);
  const out = qrBytes(data, e, v);
  const n = v * 4 + 17,
    m = Array.from({ length: n }, () => Array(n).fill(0)),
    fn = m.map(r => r.slice()),
    set = (x, y, d) => {
      if (x >= 0 && y >= 0 && x < n && y < n) {
        m[y][x] = d ? 1 : 0;
        fn[y][x] = 1;
      }
    },
    format = k => drawFormat(k, e, n, set);
  drawMarks(v, n, set);
  format(0);
  qrVersion(v, n, set);
  qrFill(out, n, m, fn);
  applyMask(n, m, fn, format);
  return { n, v, m };
}

/* Код одним контуром, поле вокруг pad модулей */
export function svg(text, pad, level, cls) {
  const q = qr(text, level);
  let d = '';
  q.m.forEach((r, y) => {
    for (let x = 0; x < q.n; x++)
      if (r[x]) {
        let w = 1;
        while (r[x + w]) w++;
        d += `M${x} ${y}h${w}v1h-${w}z`;
        x += w;
      }
  });
  return `<svg class="${cls || 'qr'}" viewBox="${-pad} ${-pad} ${q.n + 2 * pad} ${q.n + 2 * pad}" shape-rendering="crispEdges" role="img" aria-label="QR-код"><path d="M${-pad} ${-pad}h${q.n + 2 * pad}v${q.n + 2 * pad}h-${q.n + 2 * pad}z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
