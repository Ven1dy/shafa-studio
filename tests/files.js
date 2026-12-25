/* Проверка выгрузки и ссылок: заголовки файлов GLB, USDZ, ZIP, DXF, разбор собственных ссылок, QR-код */
import assert from 'node:assert/strict';

// модули ссылок читают адрес страницы при загрузке, в Node его нет
globalThis.window = {};
globalThis.location = { protocol: 'file:', hostname: '', origin: '', pathname: '', search: '' };
const { WC } = await import('../src/core/calc/index.js');
const { Out } = await import('../src/core/out/index.js');
const { Link } = await import('../src/base/link/index.js');

const b = WC.build({}),
  sheets = Object.fromEntries(WC.MK.map(k => [k, WC.nest(b.rows, k, 60)])),
  text = u => new TextDecoder('latin1').decode(u);

const glb = Out.glb(b, new Uint8Array(64), {}),
  head = new DataView(glb.buffer);
assert.equal(text(glb.slice(0, 4)), 'glTF');
assert.equal(head.getUint32(8, true), glb.length, 'длина GLB в заголовке');
const json = JSON.parse(new TextDecoder().decode(glb.slice(20, 20 + head.getUint32(12, true))));
assert.equal(json.animations.length, 1);
assert.ok(json.meshes.length >= b.parts.length - b.parts.filter(p => ['panel', 'tumba'].includes(p.layer)).length);

const usdz = Out.usdz(b, new Uint8Array(64), {});
assert.equal(text(usdz.slice(0, 2)), 'PK');
assert.ok(text(usdz).includes('#usda 1.0'));

const zip = text(Out.zip(Out.cnc(b, sheets)));
assert.equal(zip.slice(0, 2), 'PK');
assert.equal(zip.split('$ACADVER').length - 1 > b.variants.length, true, 'DXF на каждое исполнение и лист');

const d = {
    niche: 1650,
    H: 2650,
    P: 700,
    S: [
      [1240, 1450],
      [1240, 1450],
    ],
  },
  p = {
    ...d,
    niche: 1700,
    S: [
      [1240, 1450],
      [1300, 1600],
    ],
  },
  back = Link.parse(new URL(Link.url({ part: '9б', p, d, tint: { F: '9aa593' } })).hash);
assert.deepEqual({ part: back.part, p: back.p, tint: back.tint }, { part: '9б', p, tint: { F: '9aa593' } });
assert.equal(Link.parse('#zzz'), null);

const q = Link.qr('https://example.com/#12', 'M');
assert.equal(q.n, q.v * 4 + 17);
assert.deepEqual(q.m[0].slice(0, 8), [1, 1, 1, 1, 1, 1, 1, 0], 'угловая метка QR');
console.log('верно  выгрузка, ссылки, QR-код');
