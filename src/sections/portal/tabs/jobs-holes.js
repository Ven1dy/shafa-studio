/* Виды сверления по крепежу: виды отверстий, выполнимость своими силами, инструмент */
import { T as THICK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { f1 } from '../../../base/lib/format.js';

const K = WC.KIND;

/* Поля описаны в jobs-kinds.js */
export const HOLE_JOBS = [
  {
    id: 'mini',
    line: 'job-hole',
    name: 'Эксцентрики',
    holes: ['eb', 'ee', 'eh'],
    level: 'hard',
    shop: true,
    how: `Корпус ${K.eh.d} мм сверлят сверлом Форстнера ровно на ${K.eh.t} мм: до обратной стороны плиты остается ${THICK - K.eh.t} мм. Канал ${K.ee.d} мм в торце требует кондуктора, ось канала должна совпасть со штоком.`,
    tools: ['driver', 'forst15', 'jig', 'd8', 'd5', 'stop'],
  },
  {
    id: 'dow',
    line: 'job-hole',
    name: 'Шканты',
    holes: ['df', 'de'],
    level: 'hard',
    shop: true,
    how: `Два отверстия ${K.de.d} мм, в торце и в пласти, должны лежать на одной оси. Без кондуктора детали смещаются или стык не закрывается.`,
    tools: ['driver', 'jig', 'd8', 'stop'],
  },
  {
    id: 'cup',
    line: 'job-hole-cup',
    name: 'Чашки петель',
    holes: ['hc'],
    level: 'hard',
    shop: true,
    how: `Сверло Форстнера ${K.hc.d} мм, глубина ровно ${K.hc.t} мм: до лица фасада остается ${THICK - K.hc.t} мм. Нужна стойка для дрели: ошибку в глубине или месте не исправить.`,
    tools: ['driver', 'forst35', 'stand'],
  },
  {
    id: 'rail',
    line: 'job-hole',
    name: 'Направляющие на корпусе',
    holes: ['rc'],
    level: 'hard',
    shop: true,
    how: `Отверстия ${K.rc.d} мм под евровинт. Точки слева и справа должны стоять на одной высоте, иначе ящик перекашивает. Без цеха нужен шаблон.`,
    tools: ['driver', 'd5', 'stop', 'template'],
  },
  {
    id: 'conf',
    line: 'job-hole',
    name: 'Конфирматы',
    holes: ['kt', 'ke'],
    level: 'yes',
    how: 'Ступенчатое сверло за один проход делает отверстие в пласти, зенковку и отверстие в торце. Детали сжимают струбцинами и сверлят шуруповертом при сборке, оси совпадают сами.',
    tools: ['driver', 'step', 'clamp'],
  },
  {
    id: 'screw',
    line: 'job-hole',
    name: 'Саморезы',
    holes: ['sc'],
    level: 'yes',
    how: `Сквозное отверстие ${f1(K.sc.d)} мм и зенковка под головку. Сверлят шуруповертом при сборке.`,
    tools: ['driver', 'd45'],
  },
  {
    id: 'hinge',
    line: 'job-hole',
    name: 'Саморезы петель и планок',
    holes: ['hs', 'hp'],
    level: 'yes',
    how: `Направляющие отверстия ${f1(K.hs.d)} мм. Саморезы чашки размечают по самой петле, планку - по карте отверстий. Небольшую ошибку исправляет регулировка петли.`,
    tools: ['driver', 'd25', 'stop'],
  },
  {
    id: 'box',
    line: 'job-hole',
    name: 'Направляющие на ящике и сзади',
    holes: ['rr', 'rb'],
    level: 'yes',
    how: `Отверстия ${K.rb.d} мм под саморезы размечают по самой направляющей, когда она приложена к детали.`,
    tools: ['driver', 'd3', 'stop'],
  },
  {
    id: 'wall',
    line: 'job-hole',
    name: 'Крепление к стене',
    holes: ['an'],
    level: 'yes',
    how: `Отверстие ${K.an.d} мм сверлят на месте, через него же размечают стену под дюбель.`,
    tools: ['driver', 'd8', 'hammer'],
  },
];
