/* Копия данных: что загрузка сделает с каждым проектом и с каталогом цен */
import { Store } from '../../../base/store/index.js';
import { readProject } from '../../../core/project/index.js';
import { projectOf, projects } from '../projects/list.js';
import { byArea, idsIn, recordOf, removedBy, SHARED } from './areas.js';
import { kinds } from './data.js';

const PRICES = /^(fix$|price-|pfile)/; // записи, от которых зависят цены сметы проекта

const listed = part =>
  kinds(part)
    .map(([name, n]) => `${name.toLowerCase()} - ${n}`)
    .join(', ');

const effect = (part, record) =>
  [record !== undefined && 'название или состояние', part && listed(part)].filter(Boolean).join(', ');

/* Действие с проектом: known - проект есть в портале, record - новая запись в списке проектов, null - удаление */
function fate(id, known, part, record) {
  if (id !== Store.first && record === null) return 'удалится';
  if (!known) return record ? 'добавится' : 'не добавится';
  const text = effect(part, record);
  return text ? 'изменится: ' + text : 'без изменений';
}

/* Строки окна: [{ name, add, all }], add и all - результат кнопок "Добавить" и "Заменить все" */
export function plan(now, data, add, all) {
  const old = idsIn(now),
    parts = [byArea(add), byArea(all)],
    rows = [...new Set([...old, ...idsIn(data)])].map(id => {
      const mine = projectOf(id)?.name,
        theirs = readProject(data[recordOf(id)])?.name,
        fates = [add, all].map((change, i) => fate(id, old.includes(id), parts[i].get(id), change[recordOf(id)]));
      return {
        name: mine && theirs && mine !== theirs ? `${mine} (в файле: ${theirs})` : mine || theirs || id,
        add: fates[0],
        all: fates[1],
      };
    }),
    rates = parts.map(p => {
      const cat = Object.entries(p.get(SHARED) || {}).filter(([k]) => !k.startsWith('pr-'));
      return cat.length ? 'изменится: ' + listed(Object.fromEntries(cat)) : 'без изменений';
    });
  return [...rows, { name: 'Каталог цен', add: rates[0], all: rates[1] }];
}

/* Что изменение сделает с закрытыми проектами портала: [{ name, what }] */
function closedHit(change) {
  const parts = byArea(change),
    removed = removedBy(change);
  return projects()
    .filter(p => p.closed && !removed.includes(p.id))
    .flatMap(p => {
      const record = change[recordOf(p.id)],
        opened = record !== undefined && !readProject(record)?.closed;
      return [
        Object.keys(parts.get(p.id) || {}).some(k => PRICES.test(k)) && 'изменит его цены',
        opened && 'снова откроет его',
      ]
        .filter(Boolean)
        .map(what => ({ name: p.name, what }));
    });
}

/* Предупреждения о закрытых проектах и об удалении */
export function warnings(add, all) {
  const byAdd = closedHit(add).map(x => x.name + x.what),
    gone = removedBy(all).map(id => projectOf(id)?.name || id);
  return [
    ...closedHit(all).map(
      ({ name, what }) =>
        `Проект "${name}" закрыт. ${byAdd.includes(name + what) ? 'Загрузка' : 'Кнопка "Заменить все"'} ${what}.`,
    ),
    ...(gone.length ? [`Кнопка "Заменить все" удалит проекты: ${gone.map(n => `"${n}"`).join(', ')}.`] : []),
  ];
}
