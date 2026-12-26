/* Имя выгружаемого файла и название проекта для подписей */
import { Store } from '../../../base/store/index.js';
import { current } from '../projects/list.js';

const LONGEST = 40; // знаков в части имени файла, взятой из названия проекта
const FIRST = 'garderob'; // начало имен файлов первого проекта
const HOME = 'Гардероб в нишу'; // название первого проекта по умолчанию, см. projects/list.js

/* Русские и украинские буквы. \u0451 - буква е с двумя точками. Мягкий и твердый знак пропускаются */
const LATIN = Object.fromEntries(
  `а a,б b,в v,г g,ґ g,д d,е e,\u0451 e,є ye,ж zh,з z,и i,і i,ї yi,й y,к k,л l,м m,н n,о o,п p,р r,с s,т t,у u,ф f,х h,
  ц c,ч ch,ш sh,щ sch,ъ ,ы y,ь ,э e,ю yu,я ya,' ,\u2019 ,\u02bc `
    .split(',')
    .map(pair => pair.trimStart().split(' ')),
);

/* "Кухня, Львів" -> "kuhnya-lviv". Пустая строка, если в названии нет ни букв, ни цифр */
const latin = name =>
  [...name.normalize('NFC').toLowerCase()]
    .map(c => LATIN[c] ?? c)
    .join('')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-/, '')
    .slice(0, LONGEST)
    .replace(/-$/, '');

/* Имя файла: у первого проекта прежнее, у других вместо "garderob" стоит название проекта.
   К имени без "garderob" название добавляется в начало */
export function fileName(file, { id, name } = current()) {
  if (id === Store.first) return file;
  const own = latin(name) || id;
  return file.startsWith(FIRST) ? own + file.slice(FIRST.length) : own + '-' + file;
}

/* Название для титула, колонтитулов и заказа. У первого проекта с названием по умолчанию - пустая строка: подписи
   остаются прежними */
export function ownName({ id, name } = current()) {
  return id === Store.first && name === HOME ? '' : name.replace(/[\u0000-\u0020\u007f\u2028\u2029]+/g, ' ').trim();
}
