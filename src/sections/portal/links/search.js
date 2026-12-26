/* Поиск: разделы, детали, листы, инструменты, фурнитура, вещи */
import { WC } from '../../../core/calc/index.js';
import { pl, f1 } from '../../../base/lib/format.js';
import { SH } from '../base.js';
import { drawSheet } from '../tabs/cut.js';
import { kS, progress } from '../marks.js';
import { show3d } from '../model/groups.js';
import { go, goThen } from './route.js';
import { lobbyItems, menuItems } from './search-menu.js';
import { state } from '../state.js';
import { Shop } from '../../shop/index.js';
import { whereFound } from '../where/found.js';

const sheetItems = () =>
  SH().map((q, i) => ({
    g: 'Лист',
    t: `Режим цеха: ${WC.sheetName(q)}`,
    d: `${pl(q.s.cuts.length, 'рез', 'реза', 'резов')}, ${pl(q.s.put.length, 'деталь', 'детали', 'деталей')}`,
    f() {
      state.curS = i;
      drawSheet();
      go('cut');
      Shop.open(i);
    },
  }));

const partItems = () =>
  state.b.rows.map(r => ({
    g: 'Деталь',
    n: String(r.n),
    t: r.name,
    d: `${f1(r.L)} x ${f1(r.W)} мм, ${r.qty} шт., ${WC.MAT[r.mat].short}`,
    f() {
      show3d(r.n);
      go('model');
    },
  }));

// фурнитура: переход к строке таблицы и подсветка на 1800 мс
const hardwareItems = () =>
  state.HARD.map(h => ({
    g: 'Фурнитура',
    t: h[0],
    d: h[1] + ', ' + h[2],
    f: () =>
      goThen('spec', () => {
        const y = [...document.querySelectorAll('#thard tbody tr')].find(x => x.cells[0].textContent === h[0]);
        if (y) {
          y.scrollIntoView({ block: 'center' });
          y.animate([{ background: '#ffb765aa' }, { background: '#ffb76500' }], 1800);
        }
      }),
  }));

// на страницах вне проекта его разделы и детали не показываются
const inLobby = () => document.body.classList.contains('lobby');
const projectItems = () => [...menuItems(), ...sheetItems(), ...partItems(), ...hardwareItems(), ...whereFound()];

export function initSearch() {
  /* поиск: разделы, детали, листы, инструменты, фурнитура */
  Shop.init({
    key: kS,
    list: SH,
    rows: () => state.b.rows,
    done(i) {
      state.curS = i;
      drawSheet();
      progress();
    },
    search: () => (inLobby() ? lobbyItems() : [...projectItems(), ...lobbyItems()]),
  });
}
