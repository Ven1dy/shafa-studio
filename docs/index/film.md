<!-- Файл собран командой npm run build, вручную не править -->

# src/film

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [bridge.js](../../src/film/bridge.js) | 37 | Что получает фильм от анимации | `K`, `initBridge` |
| [camera.js](../../src/film/camera.js) | 39 | Вывод кадра и камера анимации | `out`, `look` |
| [config.js](../../src/film/config.js) | 11 | Цвета крепежа в анимации | `HEX` |
| [flat-drill.js](../../src/film/flat-drill.js) | 77 | Плоская анимация сверления | `drillFrame`, `drillText` |
| [flat.js](../../src/film/flat.js) | 85 | Плоская анимация распила | `svg`, `cap`, `cutFrame`, `cutText` |
| [frame3d.js](../../src/film/frame3d.js) | 85 | Кадр сборки | `wrap`, `frame` |
| [index.js](../../src/film/index.js) | 100 | Анимация: раскрой, сверление, сборка, фильм | `Film` |
| [load.js](../../src/film/load.js) | 125 | Детали и крепеж анимации из расчета | `load` |
| [make3d.js](../../src/film/make3d.js) | 51 | Создание 3D-сцены анимации: порядок запуска модулей | `make3d` |
| [play.js](../../src/film/play.js) | 45 | Пуск, пауза, перемотка | `play`, `seek` |
| [player.js](../../src/film/player.js) | 82 | Вывод кадра и подписей | `render` |
| [shot.js](../../src/film/shot.js) | 61 | Размер, фон и снимок шага для альбома | `size`, `ro`, `shot`, `initShot` |
| [sound.js](../../src/film/sound.js) | 40 | Звук фильма | `snd`, `mute`, `tune`, `sound` |
| [stage.js](../../src/film/stage.js) | 99 | Рендер, свет и материалы анимации | `R`, `S`, `C`, `O`, `M`, `DS`, `SD`, `P`, `kd`, `mood`, `shadow`, `ln`, `FM`, `root`, `pins`, `initStage` |
| [state.js](../../src/film/state.js) | 30 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [steps.js](../../src/film/steps.js) | 189 | Шаги сборки: детали, направления, камера | `STEPS` |
| [timeline.js](../../src/film/timeline.js) | 84 | Отрезки и главы анимации по времени | `build`, `can`, `inMv`, `rng`, `segAt` |
