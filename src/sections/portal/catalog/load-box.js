/* Каталог цен: блок "Цены из файла" - разметка, выбор и перетаскивание файла */
import { $ } from '../../../base/lib/dom.js';
import { go } from '../links/route.js';

const HTML = `<h3>Цены из файла</h3><p class="mut">Скачайте прайс поставщика и загрузите его сюда: XLSX, XLS или CSV. После вашей проверки цены попадут в каталог. Цены в проектах при этом не изменятся: чтобы взять новые, обновите цены в самом проекте. Файл не отправляется в интернет.</p>
<div class="row"><button id="pfPick"></button><input type="file" id="pfFile" accept=".xlsx,.xls,.xlsm,.ods,.csv,.txt" hidden><span class="mut small pf-hint">или перетащите файл сюда</span></div>
<p id="pfMsg" role="status"></p>
<div id="pfWork" hidden><div id="pfCols"></div><div id="pfList"></div><div class="row" id="pfBar"><button id="pfGo" class="go"></button><button id="pfNo">Не переносить</button></div></div>`;

/* busy - файл открыт, цены еще не перенесены */
export function drawHead(busy) {
  $('pfPick').textContent = busy ? 'Загрузить другой файл' : 'Выбрать файл';
  $('pfPick').classList.toggle('go', !busy);
}

/* Файл принимается на всей странице: иначе браузер откроет его вместо сайта */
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
  const box = $('ctgFile');
  box.innerHTML = HTML;
  $('pfPick').onclick = () => $('pfFile').click();
  $('pfFile').onchange = e => {
    open(e.target.files[0]);
    e.target.value = ''; // тот же файл можно выбрать повторно
  };
  initDrag(box, $('p-prices'), open);
  // прайс, который перетащили в закупку, проверяется в каталоге
  initDrag(box, $('p-buy'), file => {
    go('prices');
    open(file);
  });
  return box;
}
