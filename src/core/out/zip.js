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

/* Время и дата в формате MS-DOS: секунды с шагом 2, год от 1980 */
const stamp = now => [
  (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
  ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
];

/* Длина дополнительного поля, байт: после него данные файла начинаются с адреса, кратного align */
function gap(at, nameLength, align) {
  let ex = 0;
  if (align) {
    ex = (align - ((at + 30 + nameLength) % align)) % align;
    // поле не короче своего заголовка из 4 байт
    if (ex && ex < 4) ex += align;
  }
  return ex;
}

/* Заголовок файла: len 30 - перед данными, len 46 - запись оглавления.
   entry: dt время и дата, sum контрольная сумма, size и nameSize длины данных и имени, ex длина поля, start адрес */
function head(sig, len, entry) {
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
  w(entry.dt[0], 2);
  w(entry.dt[1], 2);
  w(entry.sum, 4);
  w(entry.size, 4);
  w(entry.size, 4);
  w(entry.nameSize, 2);
  w(len === 46 ? 0 : entry.ex, 2);
  if (len === 46) {
    w(0, 2);
    w(0, 2);
    w(0, 2);
    w(0, 4);
    w(entry.start, 4);
  }
  return new Uint8Array(v.buffer);
}

/* Дополнительное поле из нулей длиной ex байт */
function filler(ex) {
  const e = new Uint8Array(ex);
  new DataView(e.buffer).setUint16(0, 0x1986, true);
  new DataView(e.buffer).setUint16(2, ex - 4, true);
  return e;
}

/* Конец архива: число файлов, длина и адрес оглавления */
function tail(count, dirSize, dirStart) {
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, count, true);
  e.setUint16(10, count, true);
  e.setUint32(12, dirSize, true);
  e.setUint32(16, dirStart, true);
  return new Uint8Array(e.buffer);
}

/* Части подряд в одном массиве длиной size байт */
function join(parts, size) {
  const all = new Uint8Array(size);
  let p = 0;
  for (const a of parts) {
    all.set(a, p);
    p += a.length;
  }
  return all;
}

export function zip(files, align) {
  const out = [],
    dir = [],
    dt = stamp(new Date());
  let at = 0;
  const put = a => {
    out.push(a);
    at += a.length;
  };
  for (const [name, body] of files) {
    const n = utf(name),
      d = typeof body === 'string' ? utf(body) : body,
      entry = { dt, sum: crc(d), size: d.length, nameSize: n.length, ex: gap(at, n.length, align), start: at };
    put(head(0x04034b50, 30, entry));
    put(n);
    if (entry.ex) put(filler(entry.ex));
    put(d);
    dir.push(head(0x02014b50, 46, entry), n);
  }
  const at0 = at;
  dir.forEach(put);
  put(tail(files.length, at - at0, at0));
  return join(out, at);
}
