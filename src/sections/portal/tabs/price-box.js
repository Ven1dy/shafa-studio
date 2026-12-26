/* Раздел "Закупка": цены из файла, загруженного в проект до появления каталога, и их удаление */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { Store } from '../../../base/store/index.js';
import { current } from '../projects/list.js';
import { state } from '../state.js';
import { buy } from './buy.js';
import { dropPrices, loaded, stamp } from './price-file.js';

let shown = '', // проект, его состояние и записи, по которым построен блок
  seen = ''; // записи, по которым построена смета

/* Закрытый проект цен не меняет, поэтому кнопки в нем нет */
function draw() {
  const now = loaded(),
    files = now?.files.map(f => `<b>${esc(f[0])}</b>, загружен ${esc(f[1])}`).join('; ');
  $('bPrice').innerHTML = now
    ? `<h3>Цены из файла</h3><p class="mut">В смете ${pl(now.count, 'цена', 'цены', 'цен')} из файла${files ? `: ${files}` : ''}. Они действуют вместо цен проекта. Новые прайсы загружаются в <a href="#prices">каталог цен</a>.</p>${current().closed ? '' : '<div class="row"><button id="pfDrop">Убрать цены из файла</button></div>'}`
    : '';
}

/* Блок и смета обновляются, если цены файла изменились здесь, на другом устройстве или открыт другой проект */
export function syncPrice() {
  const file = stamp(),
    now = [Store.project, current().closed, file].join();
  if (seen !== file) {
    seen = file;
    buy();
  }
  if (shown === now) return;
  shown = now;
  draw();
}

export function initPriceBox() {
  $('bPrice').addEventListener('click', e => {
    if (e.target.id !== 'pfDrop') return;
    dropPrices(state.BUY);
    $('msg2').textContent = 'Цены из файла удалены, действуют ваши цены и цены проекта.';
  });
  Store.on(syncPrice);
  draw();
}
