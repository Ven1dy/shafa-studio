/* CSV, JSON, DXF, 3D и текстовый список */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { f1 } from '../../../base/lib/format.js';
import { Out } from '../../../core/out/index.js';
import { fileName, ownName } from './file-name.js';
import { save, say } from './save.js';
import { table } from './table.js';
import { state } from '../state.js';
import { Scene } from '../../../three/scene/index.js';

// рисунок дуба для 3D-модели нужен в JPEG
const oak = () =>
  new Promise((y, n) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 1024;
      c.getContext('2d').drawImage(i, 0, 0, 1024, 1024);
      c.toBlob(async q => (q ? y(new Uint8Array(await q.arrayBuffer())) : n()), 'image/jpeg', 0.86);
    };
    i.onerror = n;
    i.src = TEX.D;
  });

export const model3 = async all => {
  const t = {},
    j = await oak();
  for (const k of ['F', 'B', 'D']) {
    const q = Scene.tint(k);
    if (q && q.color) t[k] = q.color;
  }
  return [
    [fileName('garderob.usdz'), Out.usdz(state.b, j, { all, tint: t })],
    [fileName('garderob.glb'), Out.glb(state.b, j, { all, tint: t })],
  ];
};

export function initExportFiles() {
  $('csv').onclick = () =>
    save(
      fileName('garderob-detali.csv'),
      '\ufeff' +
        table()
          .map(r => r.map(c => '"' + (typeof c === 'number' ? f1(c) : String(c).replace(/"/g, '""')) + '"').join(';'))
          .join('\r\n'),
    );
  $('mj').onclick = () => {
    const J = WC.json(state.b);
    save(
      fileName('model.json'),
      '{"units":"mm","parts":[\n' + J.parts.map(q => JSON.stringify(q)).join(',\n') + '\n]}\n',
    );
  };
  $('cnc').onclick = async () => {
    say('Готовлю DXF...');
    await save(fileName('garderob-dxf.zip'), new Blob([Out.zip(Out.cnc(state.b, state.sheets, ownName()))]));
  };
  $('m3d').onclick = () => $('ar').showModal();
  $('arX').onclick = () => $('ar').close();
  $('ar').onclick = e => {
    if (e.target === $('ar')) $('ar').close();
  };
  $('arGo').onclick = async () => {
    $('arM').textContent = 'Готовлю модель...';
    try {
      await save(fileName('garderob-3d.zip'), new Blob([Out.zip(await model3($('arAll').checked))]));
      $('arM').textContent = $('msg').textContent.replace(' Нажмите "Скопировать список".', '');
    } catch (e) {
      $('arM').textContent = 'Модель не собралась. Обновите страницу и попробуйте еще раз.';
    }
  };
  $('copy').onclick = async () => {
    const t =
      MK.map(
        k =>
          WC.MAT[k].name +
          '\n' +
          state.b.rows
            .filter(r => r.mat === k)
            .map(r => `${r.n}. ${r.name}: ${f1(r.L)}x${f1(r.W)} - ${r.qty} шт.`)
            .join('\n'),
      ).join('\n\n') + '\n\nРазмеры готовые, с кромкой.';
    try {
      await navigator.clipboard.writeText(t);
      say('Список скопирован.');
    } catch (e) {
      say('Браузер не разрешил скопировать.');
    }
  };
}
