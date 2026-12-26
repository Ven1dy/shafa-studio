/* Блок "Мои обрезки" в разделе "Раскрой": поля, список, итог, предупреждение */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { esc, parseNum } from '../../../base/lib/format.js';
import { state } from '../state.js';
import { apply, lost } from './change.js';
import { ownList } from './list.js';
import { about, summary } from './result.js';

let wait = null; // новый список, который ждет подтверждения
let waitFrom = ''; // список, к которому относится подтверждение

const FORM = `<h3 id="ocH">Мои обрезки</h3>
<p class="mut small" id="ocI"></p>
<div id="ocS" role="status" tabindex="-1"></div><div id="ocL"></div>
<div id="ocW" role="alert" class="rnote" hidden><p></p><div class="row"><button data-ok="1" class="go">Применить</button><button data-no="1">Отменить</button></div></div>
<form id="ocF" novalidate>
<label class="wide">Плита<select id="ocK"></select></label>
<label><span id="ocT"></span><input id="ocA" inputmode="numeric" autocomplete="off" aria-describedby="ocE"></label>
<label>Ширина, мм<input id="ocB" inputmode="numeric" autocomplete="off" aria-describedby="ocE"></label>
<label>Количество<input id="ocN" inputmode="numeric" autocomplete="off" value="1" aria-describedby="ocE"></label>
<label class="wide occ"><input id="ocC" type="checkbox"><span>Кромка чистая, край не обрезать<small class="mut">Без отметки с каждой стороны снимается ${WC.TRIM} мм, как у покупного листа.</small></span></label>
<button class="go" id="ocGo">Добавить обрезок</button></form><p id="ocE" role="alert"></p>`;

const INFO =
  'Плиты, которые уже есть дома или в цехе. Раскрой занимает их, если покупных листов становится меньше или их остаток крупнее. Обрезок не удаляйте до конца распила: по нему построена раскладка.';

function row(p, i) {
  const a = about(p);
  return `<div class="ocr${a.now ? '' : ' off'}"><i class="sw${a.now ? ` m-${p.k}` : ''}"${a.now ? '' : ` style="${a.paint}"`}></i><span>${esc(a.name)}, ${WC.MAT[p.k].use}<small>${p.L} x ${p.W} мм, ${p.n} шт.${p.clean ? ', кромка чистая' : ''}</small><small>${esc(a.state)}</small></span><button data-del="${i}" aria-label="Удалить обрезок ${esc(a.name)}, ${p.L} x ${p.W} мм">Удалить</button></div>`;
}

const grainText = () => ($('ocT').textContent = WC.MAT[$('ocK').value].grain ? 'Длина вдоль рисунка, мм' : 'Длина, мм');

/* Поля при перерисовке не меняются: пользователь мог начать ввод */
export function offcuts() {
  const list = ownList(),
    guest = !!state.guest,
    k = $('ocK').value || 'B';
  $('ocI').textContent = guest ? 'Открыт другой вариант проекта. Ваши обрезки к нему не применяются.' : INFO;
  $('ocF').hidden = $('ocL').hidden = $('ocS').hidden = guest;
  // список изменен на другом устройстве: подтверждение затерло бы его
  if (guest || JSON.stringify(list) !== waitFrom) wait = null;
  $('ocW').hidden = !wait;
  if (guest) return;
  $('ocK').innerHTML = MK.map(
    x => `<option value="${x}"${x === k ? ' selected' : ''}>${esc(WC.MAT[x].short)}, ${WC.MAT[x].use}</option>`,
  ).join('');
  grainText();
  $('ocS').innerHTML = list.length
    ? summary()
        .map((t, i) => (i ? `<p>${esc(t)}</p>` : `<p><b>${esc(t)}</b></p>`))
        .join('')
    : '';
  $('ocL').innerHTML = list.map(row).join('');
}

/* Открыт другой проект: список на подтверждении и введенные размеры относились к прежнему */
export function forgetOffcut() {
  wait = null;
  $('ocF').reset();
  say('');
}

const say = t => ($('ocE').textContent = t);

/* Изменение применяется сразу, если не затрагивает распиленные и начатые листы */
function change(list) {
  const cut = lost(list);
  wait = cut.length ? list : null;
  waitFrom = JSON.stringify(ownList());
  if (!wait) {
    apply(list);
    offcuts();
    return;
  }
  $('ocW').firstChild.textContent =
    `Уже распилено или начато: ${cut.map(WC.sheetName).join('; ')}. С новым списком обрезков раскладка этих листов другая, и отметки к ней не подойдут.`;
  $('ocW').hidden = false;
  $('ocW').scrollIntoView({ block: 'nearest' });
}

function submit(e) {
  e.preventDefault();
  const k = $('ocK').value,
    p = { k, d: WC.MAT[k].decor?.id || '', clean: $('ocC').checked },
    fields = { L: 'ocA', W: 'ocB', n: 'ocN' };
  for (const f in fields) p[f] = parseNum($(fields[f]).value);
  const bad = Object.keys(fields).find(f => WC.OWN.wrong({ L: 1000, W: 1000, n: 1, [f]: p[f] })),
    list = bad ? WC.OWN.wrong(p) : WC.OWN.add(ownList(), p, WC.MAT[k].grain);
  for (const f in fields) $(fields[f]).setAttribute('aria-invalid', f === bad);
  if (typeof list === 'string') {
    say(list);
    if (bad) $(fields[bad]).focus();
    return;
  }
  say('');
  $('ocA').value = $('ocB').value = '';
  $('ocN').value = 1;
  change(list);
}

export function initOffcut() {
  $('oc').innerHTML = FORM;
  $('ocF').onsubmit = submit;
  $('ocK').onchange = grainText;
  $('ocL').onclick = e => {
    const i = e.target.dataset.del;
    if (!i) return;
    say('');
    change(ownList().filter((_, n) => n !== +i));
    if (!wait) $('ocS').focus({ preventScroll: true });
  };
  $('ocW').onclick = e => {
    const { ok, no } = e.target.dataset;
    if (!ok && !no) return;
    const list = wait;
    wait = null;
    if (ok) apply(list);
    offcuts();
  };
}
