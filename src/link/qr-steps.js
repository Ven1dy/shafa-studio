/* QR-код: данные, служебные области, выбор маски */
import { room, EC, raw, poly, rest } from './qr-tables.js';

/* Биты: режим, длина, данные, добивка, коррекция */
export function qrBytes(data, e, v) {
  // биты: режим, длина, данные, добивка
  const bits = [],
    put = (x, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1);
    },
    cap = room(v, e) * 8;
  put(4, 4);
  put(data.length, v < 10 ? 8 : 16);
  data.forEach(b => put(b, 8));
  put(0, Math.min(4, cap - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xfd) put(p, 8);
  const code = [];
  for (let i = 0; i < bits.length; i += 8) code.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const nb = EC[e][1][v - 1],
    ne = EC[e][0][v - 1],
    all = raw(v) >> 3,
    short = nb - (all % nb),
    sl = Math.floor(all / nb),
    g = poly(ne),
    B = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = code.slice(k, k + sl - ne + (i < short ? 0 : 1));
    k += d.length;
    const c = rest(d, g);
    if (i < short) d.push(-1);
    B.push(d.concat(c));
  }
  const out = [];
  for (let i = 0; i < B[0].length; i++)
    B.forEach(b => {
      if (b[i] >= 0) out.push(b[i]);
    });
  return out;
}

/* Номер версии, начиная с седьмой */
export function qrVersion(v, n, set) {
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const a = n - 11 + (i % 3),
        c = Math.floor(i / 3);
      set(a, c, (b >>> i) & 1);
      set(c, a, (b >>> i) & 1);
    }
  }
}

/* Данные змейкой */
export function qrFill(out, n, m, fn) {
  let i = 0;
  for (let r = n - 1; r >= 1; r -= 2) {
    if (r === 6) r = 5;
    for (let k = 0; k < n; k++)
      for (let j = 0; j < 2; j++) {
        const x = r - j,
          y = ((r + 1) & 2) === 0 ? n - 1 - k : k;
        if (!fn[y][x] && i < out.length * 8) {
          m[y][x] = (out[i >>> 3] >>> (7 - (i & 7))) & 1;
          i++;
        }
      }
  }
}

/* Штраф: длинные полосы, квадраты 2 x 2, рисунок угловой метки, перекос по яркости */
export function qrCost(n, m) {
  // штраф: длинные полосы, квадраты 2 x 2, рисунок угловой метки, перекос по яркости
  const cost = () => {
    let s = 0,
      dark = 0;
    const line = f => {
      let run = 0,
        was = -1,
        t = '';
      for (let k = 0; k < n; k++) {
        const c = f(k);
        t += c;
        if (c === was) {
          run++;
          if (run === 5) s += 3;
          else if (run > 5) s++;
        } else {
          was = c;
          run = 1;
        }
      }
      for (const w of ['10111010000', '00001011101'])
        for (let p = t.indexOf(w); p >= 0; p = t.indexOf(w, p + 1)) s += 40;
    };
    for (let y = 0; y < n; y++) {
      line(k => m[y][k]);
      line(k => m[k][y]);
      for (let x = 0; x < n; x++) {
        dark += m[y][x];
        if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3;
      }
    }
    return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
  };
  return cost;
}
