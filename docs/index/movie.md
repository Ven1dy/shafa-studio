<!-- Файл собран командой npm run build, вручную не править -->

# src/three/movie

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [caption.js](../../src/three/movie/caption.js) | 55 | Подписи и счетчики фильма | `caption` |
| [frame/frame-parts.js](../../src/three/movie/frame/frame-parts.js) | 141 | Кадр фильма: листы, детали, кромка | `frameSheets`, `frameParts`, `frameEdges` |
| [frame/frame-tools.js](../../src/three/movie/frame/frame-tools.js) | 105 | Кадр фильма: сверла, фурнитура, крепеж | `frameHoles`, `frameExtras` |
| [frame/frame.js](../../src/three/movie/frame/frame.js) | 68 | Кадр фильма | `frame` |
| [frame/motion.js](../../src/three/movie/frame/motion.js) | 106 | Положение каждой детали в момент времени | `prog`, `opened`, `p0`, `qa`, `pose`, `initMotion` |
| [frame/sparks.js](../../src/three/movie/frame/sparks.js) | 34 | Искры и опилки | `sparks` |
| [index.js](../../src/three/movie/index.js) | 6 | Фильм "от листа до шкафа": сцены, звук, время | `Movie` |
| [load/load-parts.js](../../src/three/movie/load/load-parts.js) | 117 | Подготовка деталей, кромки и отверстий для фильма | `loadParts`, `orderHoles` |
| [load/load.js](../../src/three/movie/load/load.js) | 141 | Подготовка фильма из расчета | `load` |
| [make.js](../../src/three/movie/make.js) | 27 | Создание фильма: порядок запуска модулей | `make` |
| [scene.js](../../src/three/movie/scene.js) | 62 | Общие объекты фильма: векторы, группы, материалы, экземпляры | `K`, `M`, `P`, `V`, `v1`, `v2`, `v3`, `m4`, `m5`, `q1`, `q2`, `e1`, `ZERO`, `UP`, `col`, `lab`, `one`, `thk`, `dark`, `hot`, `line`, `unit`, `inst`, `fin`, `initScene` |
| [single/axes.js](../../src/three/movie/single/axes.js) | 36 | Оси детали и место отверстия | `axes`, `basis`, `spot`, `kindOf` |
| [single/board-set.js](../../src/three/movie/single/board-set.js) | 73 | Лист на столе на заданном резе: вынутые детали, линии реза, пила | `setBoard` |
| [single/board.js](../../src/three/movie/single/board.js) | 94 | Лист на столе: плита, вынутые детали, линии реза, пила | `board` |
| [single/cut-frame.js](../../src/three/movie/single/cut-frame.js) | 85 | Подробный раскрой одного листа | `cutFrame` |
| [single/drill-build.js](../../src/three/movie/single/drill-build.js) | 96 | Деталь и инструмент для подробного сверления | `buildDrillPart` |
| [single/drill-frame.js](../../src/three/movie/single/drill-frame.js) | 45 | Подробное сверление одной детали | `drillFrame` |
| [single/drill-tool.js](../../src/three/movie/single/drill-tool.js) | 65 | Движение сверла и стружка | `moveDrill`, `followDrill` |
| [single/saw.js](../../src/three/movie/single/saw.js) | 43 | Пила | `mkSaw`, `initSaw` |
| [single/single.js](../../src/three/movie/single/single.js) | 59 | Общее для подробного раскроя и сверления | `wipe`, `own`, `only`, `plate` |
| [sound/sound-events.js](../../src/three/movie/sound/sound-events.js) | 143 | Звуки фильма: фон, пилы, детали, сверление, сведение | `soundChords`, `soundSaws`, `soundParts`, `soundBells` |
| [sound/sound-tools.js](../../src/three/movie/sound/sound-tools.js) | 83 | Генераторы звука | `soundTools`, `mixSound` |
| [sound/sound.js](../../src/three/movie/sound/sound.js) | 51 | Звук: синтез по событиям фильма | `sound` |
| [state.js](../../src/three/movie/state.js) | 6 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [timeline.js](../../src/three/movie/timeline.js) | 95 | Время, названия сцен и путь камеры фильма | `AX`, `HEX`, `back`, `mix`, `PI`, `TL`, `LEN`, `CUT0`, `CUTD`, `FLIP`, `YB`, `NAMES`, `camAt` |
