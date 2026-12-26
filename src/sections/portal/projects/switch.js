/* Смена проекта: разделы прежнего проекта сбрасываются, расчет выполняется по записям нового */
import { Store } from '../../../base/store/index.js';
import { flush } from '../catalog/fix-input.js';
import { ensureFix, fixed } from '../catalog/rates.js';
import { calc } from '../calc.js';
import { banner } from '../links/guest.js';
import { own, PF, tagsIn } from '../sizes.js';
import { $ } from '../../../base/lib/dom.js';
import { forgetProject, takeUnsaved } from './leave.js';
import { projectOf } from './list.js';

let shown = ''; // проект, по которому построены разделы

function opened() {
  const was = shown,
    late = takeUnsaved(was);
  shown = Store.project;
  forgetProject();
  const p = own();
  for (const i in PF) $(i).value = p[PF[i]];
  calc(p);
  banner();
  tagsIn();
  // запись сообщает о себе всем разделам, поэтому выполняется после расчета нового проекта
  flush();
  if (projectOf(was)) Store.of(was).put(late); // проект могли удалить на другом устройстве
  ensureFix();
}

/* На страницах списка и каталога цену могут вводить с опечаткой и исправлять, поэтому там она в проекте не фиксируется.
   Исключение - проект без зафиксированных цен: до первого открытия раздела каталог изменил бы его смету */
export function fixPrices() {
  if (!document.body.classList.contains('lobby') || !fixed()) ensureFix();
}

export function initSwitch() {
  shown = Store.project;
  Store.on(why => {
    if (why === 'open') opened();
    else if (why !== 'mode') fixPrices();
  }, true);
  // подписка идет после initRoute(): route() уже открыл проект из ссылки и обновил класс lobby
  addEventListener('hashchange', fixPrices);
}
