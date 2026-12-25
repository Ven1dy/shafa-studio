<!-- Файл собран командой npm run build, вручную не править -->

# src/movie

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [axes.js](../../src/movie/axes.js) | 36 | Оси детали и место отверстия | `axes`, `basis`, `spot`, `kindOf` |
| [board.js](../../src/movie/board.js) | 126 | Лист на столе: плита, вынутые детали, линии реза, пила | `board` |
| [caption.js](../../src/movie/caption.js) | 52 | Подписи и счетчики фильма | `caption` |
| [cut-frame.js](../../src/movie/cut-frame.js) | 74 | Подробный раскрой одного листа | `cutFrame` |
| [drill-build.js](../../src/movie/drill-build.js) | 79 | Деталь и инструмент для подробного сверления | `buildDrillPart` |
| [drill-frame.js](../../src/movie/drill-frame.js) | 45 | Подробное сверление одной детали | `drillFrame` |
| [drill-tool.js](../../src/movie/drill-tool.js) | 65 | Движение сверла и стружка | `moveDrill`, `followDrill` |
| [frame-parts.js](../../src/movie/frame-parts.js) | 141 | Кадр фильма: листы, детали, кромка | `frameSheets`, `frameParts`, `frameEdges` |
| [frame-tools.js](../../src/movie/frame-tools.js) | 105 | Кадр фильма: сверла, фурнитура, крепеж | `frameHoles`, `frameExtras` |
| [frame.js](../../src/movie/frame.js) | 68 | Кадр фильма | `frame` |
| [index.js](../../src/movie/index.js) | 6 | Фильм "от листа до шкафа": сцены, звук, время | `Movie` |
| [load-parts.js](../../src/movie/load-parts.js) | 96 | Подготовка деталей, кромки и отверстий для фильма | `loadParts`, `orderHoles` |
| [load.js](../../src/movie/load.js) | 141 | Подготовка фильма из расчета | `load` |
| [make.js](../../src/movie/make.js) | 27 | Создание фильма: порядок запуска модулей | `make` |
| [motion.js](../../src/movie/motion.js) | 106 | Положение каждой детали в момент времени | `prog`, `opened`, `p0`, `qa`, `pose`, `initMotion` |
| [saw.js](../../src/movie/saw.js) | 43 | Пила | `mkSaw`, `initSaw` |
| [scene.js](../../src/movie/scene.js) | 62 | Общие объекты фильма: векторы, группы, материалы, экземпляры | `K`, `M`, `P`, `V`, `v1`, `v2`, `v3`, `m4`, `m5`, `q1`, `q2`, `e1`, `ZERO`, `UP`, `col`, `lab`, `one`, `thk`, `dark`, `hot`, `line`, `unit`, `inst`, `fin`, `initScene` |
| [single.js](../../src/movie/single.js) | 59 | Общее для подробного раскроя и сверления | `wipe`, `own`, `only`, `plate` |
| [sound-events.js](../../src/movie/sound-events.js) | 143 | Звуки фильма: фон, пилы, детали, сверление, сведение | `soundChords`, `soundSaws`, `soundParts`, `soundBells` |
| [sound-tools.js](../../src/movie/sound-tools.js) | 83 | Генераторы звука | `soundTools`, `mixSound` |
| [sound.js](../../src/movie/sound.js) | 51 | Звук: синтез по событиям фильма | `sound` |
| [sparks.js](../../src/movie/sparks.js) | 34 | Искры и опилки | `sparks` |
| [state.js](../../src/movie/state.js) | 6 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [timeline.js](../../src/movie/timeline.js) | 95 | Время, названия сцен и путь камеры фильма | `AX`, `HEX`, `back`, `mix`, `PI`, `TL`, `LEN`, `CUT0`, `CUTD`, `FLIP`, `YB`, `NAMES`, `camAt` |
