<!-- Файл собран командой npm run build, вручную не править -->

# src/three/film

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [bridge.js](../../src/three/film/bridge.js) | 40 | Что получает фильм от анимации | `K`, `initBridge` |
| [config.js](../../src/three/film/config.js) | 11 | Цвета крепежа в анимации | `HEX` |
| [flat/flat-drill.js](../../src/three/film/flat/flat-drill.js) | 77 | Плоская анимация сверления | `drillFrame`, `drillText` |
| [flat/flat.js](../../src/three/film/flat/flat.js) | 86 | Плоская анимация распила | `svg`, `cap`, `cutFrame`, `cutText` |
| [index.js](../../src/three/film/index.js) | 117 | Анимация: раскрой, сверление, сборка, фильм | `Film` |
| [load.js](../../src/three/film/load.js) | 120 | Детали и крепеж анимации из расчета | `load` |
| [play.js](../../src/three/film/play.js) | 45 | Пуск, пауза, перемотка | `play`, `seek` |
| [player.js](../../src/three/film/player.js) | 82 | Вывод кадра и подписей | `render` |
| [sound.js](../../src/three/film/sound.js) | 40 | Звук фильма | `snd`, `mute`, `tune`, `sound` |
| [stage/camera.js](../../src/three/film/stage/camera.js) | 39 | Вывод кадра и камера анимации | `out`, `look` |
| [stage/focus.js](../../src/three/film/stage/focus.js) | 35 | Выделение деталей шага на снимке: новые или перемещаемые - цветом, остальные прежние | `focus` |
| [stage/frame3d.js](../../src/three/film/stage/frame3d.js) | 85 | Кадр сборки | `wrap`, `frame` |
| [stage/make3d.js](../../src/three/film/stage/make3d.js) | 51 | Создание 3D-сцены анимации: порядок запуска модулей | `make3d` |
| [stage/shot.js](../../src/three/film/stage/shot.js) | 67 | Размер, фон и снимок шага для альбома | `size`, `ro`, `shot`, `initShot` |
| [stage/stage.js](../../src/three/film/stage/stage.js) | 99 | Рендер, свет и материалы анимации | `R`, `S`, `C`, `O`, `M`, `DS`, `SD`, `P`, `kd`, `mood`, `shadow`, `ln`, `FM`, `root`, `pins`, `initStage` |
| [state.js](../../src/three/film/state.js) | 31 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [steps.js](../../src/three/film/steps.js) | 255 | Шаги сборки: детали, направления, камера | `STEPS`, `setSteps` |
| [timeline.js](../../src/three/film/timeline.js) | 84 | Отрезки и главы анимации по времени | `build`, `can`, `inMv`, `rng`, `segAt` |
