<!-- Файл собран командой npm run build, вручную не править -->

# src/sections/shop

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [build-view.js](../../src/sections/shop/build-view.js) | 79 | Режим сборки: экран шага, снимок и текст для чтения вслух | `draw`, `clearShots`, `picture`, `speech` |
| [build.js](../../src/sections/shop/build.js) | 138 | Режим сборки: переход по шагам, отметки, голос | `openBuild`, `initBuild` |
| [drill-drawing.js](../../src/sections/shop/drill-drawing.js) | 77 | Чертеж для сверления: вся деталь и увеличенный участок у текущего отверстия | `drillDrawing` |
| [drill-keep.js](../../src/sections/shop/drill-keep.js) | 14 | Прогресс сверления: число шагов в Store и отметка "Просверлено" | `saved`, `save` |
| [drill-mode.js](../../src/sections/shop/drill-mode.js) | 147 | Сверление по шагам: переход по отверстиям, прогресс, следующая деталь | `openDrill`, `initDrill` |
| [drill-plan.js](../../src/sections/shop/drill-plan.js) | 74 | Порядок сверления детали: сторона, сверло с глубиной, координаты; подсказки перед группой | `drillPlan`, `edges`, `tips` |
| [drill-view.js](../../src/sections/shop/drill-view.js) | 103 | Сверление по шагам: экран текущего отверстия и текст для чтения вслух | `drawDrill`, `words` |
| [find.js](../../src/sections/shop/find.js) | 94 | Поиск по порталу | `initFind` |
| [index.js](../../src/sections/shop/index.js) | 25 | Режим цеха и поиск | `Shop`, `initShop` |
| [mode.js](../../src/sections/shop/mode.js) | 108 | Режим цеха: экран текущего реза | `key`, `D`, `save`, `tell`, `draw` |
| [plan.js](../../src/sections/shop/plan.js) | 39 | Порядок резов для пилы: какая деталь отделяется каждым резом | `plan` |
| [session.js](../../src/sections/shop/session.js) | 31 | Экран не гаснет, текст читается вслух: общее для пошаговых окон мастерской | `awake`, `stopRepeat`, `canSpeak`, `hush`, `speak` |
| [state.js](../../src/sections/shop/state.js) | 10 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [steps.js](../../src/sections/shop/steps.js) | 76 | Режим цеха: переход по резам | `open`, `initSteps` |
