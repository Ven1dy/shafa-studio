/* Раздел "Закупка": блок "Цены из файла" - разметка, выбор и перетаскивание файла, строка состояния */
import { $ } from '../../../base/lib/dom.js';
import { esc, pl } from '../../../base/lib/format.js';
import { loaded } from './price-file.js';

const HTML = `<h3>Цены из файла</h3><p class="mut" id="pfNow"></p>
<div class="row"><button id="pfPick"></button><button id="pfDrop">Убрать цены из файла</button><input type="file" id="pfFile" accept=".xlsx,.xls,.xlsm,.ods,.csv,.txt" hidden><span class="mut small pf-hint">или перетащите файл сюда</span></div>
<p id="pfMsg" role="status"></p>
<div id="pfWork" hidden><div id="pfCols"></div><div id="pfList"></div><div class="row" id="pfBar"><button id="pfGo" class="go"></button><button id="pfNo">Не переносить</button></div></div>`;

/* busy - файл открыт, цены еще не перенесены */
export function drawHead(busy) {
  const now = loaded();
  $('pfNow').innerHTML = now
    ? `В смете ${pl(now.count, 'цена', 'цены', 'цен')} из файла: ${now.files.map(f => `<b>${esc(f[0])}</b>, загружен ${esc(f[1])}`).join('; ')}.`
    : 'Скачайте прайс поставщика и загрузите его сюда: XLSX, XLS или CSV. Цены попадут в смету после вашей проверки. Файл не отправляется в интернет.';
  $('pfPick').textContent = now || busy ? 'Загрузить другой файл' : 'Выбрать файл';
  $('pfPick').classList.toggle('go', !now && !busy);
  $('pfDrop').hidden = !now;
}

/* Файл принимается на всей странице раздела: иначе браузер откроет его вместо сайта */
function initDrag(box, page, open) {
  const files = e => [...(e.dataTransfer?.types || [])].includes('Files');
  page.addEventListener('dragover', e => {
    if (!files(e)) return;
    e.preventDefault();
    box.classList.add('drag');
  });
  page.addEventListener('dragleave', e => {
    if (!page.contains(e.relatedTarget)) box.classList.remove('drag');
  });
  page.addEventListener('drop', e => {
    if (!files(e)) return;
    e.preventDefault();
    box.classList.remove('drag');
    open(e.dataTransfer.files[0]);
  });
}

export function initBox(open) {
  const box = $('bPrice');
  box.innerHTML = HTML;
  $('pfPick').onclick = () => $('pfFile').click();
  $('pfFile').onchange = e => {
    open(e.target.files[0]);
    e.target.value = ''; // тот же файл можно выбрать повторно
  };
  initDrag(box, $('p-buy'), open);
  return box;
}
