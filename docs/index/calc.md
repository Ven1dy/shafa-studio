<!-- Файл собран командой npm run build, вручную не править -->

# src/core/calc

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [added.js](../../src/core/calc/added.js) | 83 | Детали, которых нет на чертеже: нижние царги, задние стенки, царга под длинной полкой, полки под полкой 1010 | `addParts` |
| [assembly.js](../../src/core/calc/assembly.js) | 62 | Сборка по шагам: детали и крепеж каждого шага. steps - список шагов, add - коды новых деталей, move - перемещаемых | `jointStep`, `assembly` |
| [boxes.js](../../src/core/calc/boxes.js) | 31 | Коробки детали с учетом вырезов | `boxes` |
| [build.js](../../src/core/calc/build.js) | 44 | Расчет: детали, строки, отверстия, вырезы, проверка | `build` |
| [checks.js](../../src/core/calc/checks.js) | 50 | Проверка: отверстия не пересекаются и не попадают в вырезы | `checkHoles` |
| [constants.js](../../src/core/calc/constants.js) | 30 | Припуски, материалы с ХДФ, разметка петель и направляющих | `T`, `KERF`, `TRIM`, `MAT`, `MK`, `DENSITY`, `HINGE`, `RUN`, `NOTCH` |
| [drill-center.js](../../src/core/calc/drill-center.js) | 69 | Отверстия заднего модуля и фальшпанели | `drillBack`, `drillFrontFrame` |
| [drill-nightstand.js](../../src/core/calc/drill-nightstand.js) | 47 | Отверстия тумбы | `drillNightstand` |
| [drill-sides.js](../../src/core/calc/drill-sides.js) | 115 | Отверстия боковых модулей: полки, петли, ящики | `drillSides` |
| [drill.js](../../src/core/calc/drill.js) | 77 | Сверление: проверка точки и набор соединений (конфирмат, эксцентрик, шкант, саморез, анкер) | `makeDrill` |
| [holes.js](../../src/core/calc/holes.js) | 31 | Отверстия исполнения: координаты и сторона, как в таблице и на чертеже | `where`, `xy`, `groups` |
| [index.js](../../src/core/calc/index.js) | 69 | Расчет проекта: детали, отверстия, раскрой, итоги | `WC` |
| [json.js](../../src/core/calc/json.js) | 45 | Выгрузка model.json | `DEEP`, `json` |
| [kinds.js](../../src/core/calc/kinds.js) | 20 | Виды отверстий: диаметр, глубина, крепеж | `KIND` |
| [nest-move.js](../../src/core/calc/nest-move.js) | 75 | Можно ли убрать лист: перенос скрытых деталей на свободное место листов другого цвета той же толщины | `fewer` |
| [nest-pack.js](../../src/core/calc/nest-pack.js) | 106 | Раскладка деталей по порядку: деталь ставится в самый тесный свободный прямоугольник, остаток делят два реза | `order`, `pack`, `fill` |
| [nest-tail.js](../../src/core/calc/nest-tail.js) | 58 | Последний лист: детали сдвигаются к одному краю, первый рез отделяет цельный остаток | `usable`, `biggest`, `tail` |
| [nest.js](../../src/core/calc/nest.js) | 137 | Раскрой: гильотинный, с записью каждого реза. Меньше листов, затем крупнее остаток последнего, затем короче резы | `need`, `sheetCount`, `nest`, `nestFirst` |
| [offcut-list.js](../../src/core/calc/offcut-list.js) | 50 | Список своих обрезков: запись одной строкой, проверка ввода, добавление | `wrong`, `read`, `write`, `add`, `pieces` |
| [offcut.js](../../src/core/calc/offcut.js) | 69 | Раскрой со своими обрезками: обрезок берется, только если покупных листов меньше или их остаток крупнее | `useful`, `lastRest`, `nestOwn` |
| [places.js](../../src/core/calc/places.js) | 93 | Места хранения: проемы над полками, ящики, секции над проходом, зона штанги, ящик тумбы | `places`, `placeName` |
| [rows.js](../../src/core/calc/rows.js) | 38 | Строки деталировки и привязка деталей к ним | `listRows` |
| [sheet.js](../../src/core/calc/sheet.js) | 32 | Лист раскроя: покупной или свой обрезок. Размер, название, число покупных листов | `size`, `sheetNo`, `sheetName`, `bought`, `ownOnes`, `countText`, `trims`, `boughtOnly` |
| [shelf.js](../../src/core/calc/shelf.js) | 48 | Правила для подвижных полок: границы, шаг, запрещенные зоны | `SHELF` |
| [spare.js](../../src/core/calc/spare.js) | 96 | Применение остатков листа: запасные детали проекта и простые вещи. Каждый вариант проверен укладкой с пропилом | `spares` |
| [swap.js](../../src/core/calc/swap.js) | 38 | Замена декоров плит: единственное место, где меняются свойства MAT и EDGE | `TONED`, `HOME`, `HOME_EDGE`, `swap`, `tooBig` |
| [totals.js](../../src/core/calc/totals.js) | 60 | Итоги: отверстия, крепеж, резы, вес, кромка, скобы | `staplesAt`, `staples`, `totals` |
| [variant-turns.js](../../src/core/calc/variant-turns.js) | 51 | Положения детали при сверлении: развороты и переворот без отражения | `turns` |
| [variants.js](../../src/core/calc/variants.js) | 94 | Исполнения деталей: одинаковые карты отверстий объединяются | `variants` |
