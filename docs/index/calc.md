<!-- Файл собран командой npm run build, вручную не править -->

# src/calc

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [added.js](../../src/calc/added.js) | 48 | Детали, которых нет на чертеже: нижние царги, задние стенки, царга под длинной полкой | `addParts` |
| [boxes.js](../../src/calc/boxes.js) | 31 | Коробки детали с учетом вырезов | `boxes` |
| [build.js](../../src/calc/build.js) | 42 | Расчет: детали, строки, отверстия, вырезы, проверка | `build` |
| [checks.js](../../src/calc/checks.js) | 38 | Проверка: отверстия не пересекаются и не попадают в вырезы | `checkHoles` |
| [constants.js](../../src/calc/constants.js) | 28 | Припуски, материалы с ХДФ, разметка петель и направляющих | `T`, `KERF`, `TRIM`, `MAT`, `MK`, `HINGE`, `RUN`, `NOTCH` |
| [drill-center.js](../../src/calc/drill-center.js) | 66 | Отверстия заднего модуля и фальшпанели | `drillBack`, `drillFrontFrame` |
| [drill-nightstand.js](../../src/calc/drill-nightstand.js) | 47 | Отверстия тумбы | `drillNightstand` |
| [drill-sides.js](../../src/calc/drill-sides.js) | 85 | Отверстия боковых модулей: полки, петли, ящики | `drillSides` |
| [drill.js](../../src/calc/drill.js) | 72 | Сверление: проверка точки и набор соединений (конфирмат, эксцентрик, шкант, саморез, анкер) | `makeDrill` |
| [index.js](../../src/calc/index.js) | 32 | Расчет проекта: детали, отверстия, раскрой, итоги | `WC` |
| [json.js](../../src/calc/json.js) | 45 | Выгрузка model.json | `DEEP`, `json` |
| [kinds.js](../../src/calc/kinds.js) | 20 | Виды отверстий: диаметр, глубина, крепеж | `KIND` |
| [nest.js](../../src/calc/nest.js) | 91 | Раскрой: гильотинный, с записью каждого реза | `nest` |
| [rows.js](../../src/calc/rows.js) | 36 | Строки деталировки и привязка деталей к ним | `listRows` |
| [shelf.js](../../src/calc/shelf.js) | 48 | Правила для подвижных полок: границы, шаг, запрещенные зоны | `SHELF` |
| [totals.js](../../src/calc/totals.js) | 43 | Итоги: отверстия, крепеж, резы, вес, кромка, скобы | `staples`, `totals` |
| [variants.js](../../src/calc/variants.js) | 129 | Исполнения деталей: одинаковые карты отверстий объединяются | `variants` |
