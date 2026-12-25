/* ZIP без сжатия */
import { utf } from './units.js';

/* ---------- ZIP: файлы лежат как есть. align - выравнивание данных, для USDZ нужно 64 ---------- */
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

export const crc = d => {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

export function zip(files, align) {
  const out = [],
    dir = [],
    now = new Date(),
    dt = [
      (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
      ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
    ];
  let at = 0;
  const put = a => {
    out.push(a);
    at += a.length;
  };
  for (const [name, body] of files) {
    const n = utf(name),
      d = typeof body === 'string' ? utf(body) : body,
      sum = crc(d);
    let ex = 0;
    if (align) {
      ex = (align - ((at + 30 + n.length) % align)) % align;
      if (ex && ex < 4) ex += align;
    }
    const h = (sig, len, tail) => {
        const v = new DataView(new ArrayBuffer(len));
        let p = 0;
        const w = (x, s) => {
          s === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true);
          p += s;
        };
        w(sig, 4);
        if (len === 46) w(20, 2);
        w(20, 2);
        w(0x800, 2);
        w(0, 2);
        w(dt[0], 2);
        w(dt[1], 2);
        w(sum, 4);
        w(d.length, 4);
        w(d.length, 4);
        w(n.length, 2);
        w(len === 46 ? 0 : ex, 2);
        tail && tail(w);
        return new Uint8Array(v.buffer);
      },
      start = at;
    put(h(0x04034b50, 30));
    put(n);
    if (ex) {
      const e = new Uint8Array(ex);
      new DataView(e.buffer).setUint16(0, 0x1986, true);
      new DataView(e.buffer).setUint16(2, ex - 4, true);
      put(e);
    }
    put(d);
    dir.push(
      h(0x02014b50, 46, w => {
        w(0, 2);
        w(0, 2);
        w(0, 2);
        w(0, 4);
        w(start, 4);
      }),
      n,
    );
  }
  const at0 = at;
  dir.forEach(put);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, at - at0, true);
  e.setUint32(16, at0, true);
  put(new Uint8Array(e.buffer));
  const all = new Uint8Array(at);
  let p = 0;
  for (const a of out) {
    all.set(a, p);
    p += a.length;
  }
  return all;
}
