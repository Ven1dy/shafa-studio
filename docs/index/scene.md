<!-- Файл собран командой npm run build, вручную не править -->

# src/three/scene

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [config.js](../../src/three/scene/config.js) | 32 | Настройки 3D: крепеж, слои, ракурсы | `FAST`, `LAY`, `VIEWS` |
| [index.js](../../src/three/scene/index.js) | 86 | 3D-модель: команды для остальных разделов портала | `Scene` |
| [input/camera.js](../../src/three/scene/input/camera.js) | 37 | Перелет камеры и подлет к выбранным деталям | `focus`, `to`, `initCamera` |
| [input/click.js](../../src/three/scene/input/click.js) | 45 | Щелчок по модели | `initClick` |
| [input/hover.js](../../src/three/scene/input/hover.js) | 50 | Подсказка под указателем | `tip`, `initHover` |
| [input/keys.js](../../src/three/scene/input/keys.js) | 31 | Клавиши 3D: Esc закрывает инструмент или снимает выделение, цифры - ракурсы | `key` |
| [input/pointer.js](../../src/three/scene/input/pointer.js) | 45 | Поиск детали под указателем | `ray`, `cv`, `dn`, `hitAt`, `initPointer` |
| [input/select.js](../../src/three/scene/input/select.js) | 66 | Видимость и выделение деталей | `apply`, `hl`, `mark` |
| [input/views.js](../../src/three/scene/input/views.js) | 38 | Готовые ракурсы | `go`, `initViews` |
| [load/mode.js](../../src/three/scene/load/mode.js) | 92 | Нагрузка на полки: вход, выход, камера, ползунки | `loadOn`, `initLoadMode` |
| [load/view.js](../../src/three/scene/load/view.js) | 118 | Нагрузка: изогнутые полки, цвет показывает отношение прогиба к пределу | `bent`, `bendShelves`, `initLoadView` |
| [make.js](../../src/three/scene/make.js) | 143 | Создание сцены: порядок запуска модулей | `make` |
| [parts/boom.js](../../src/three/scene/parts/boom.js) | 107 | Разборка на детали | `boomTo`, `burst`, `initBoom` |
| [parts/doors.js](../../src/three/scene/parts/doors.js) | 71 | Двери, ящики и кнопки показа | `doorsOpen`, `doorButtons`, `sync`, `initDoors` |
| [parts/place.js](../../src/three/scene/parts/place.js) | 58 | Положение деталей: двери, ящики, разборка | `place`, `mats`, `wipe` |
| [parts/rebuild.js](../../src/three/scene/parts/rebuild.js) | 133 | Сборка сцены из расчета | `rebuild`, `fill` |
| [render/light.js](../../src/three/scene/render/light.js) | 75 | Вечерний свет и подсветка внутри шкафа | `setEve`, `strips`, `glow`, `initLight` |
| [render/loop.js](../../src/three/scene/render/loop.js) | 143 | Цикл кадров: какие плавные переходы идут и нужен ли следующий кадр | `draw` |
| [render/materials.js](../../src/three/scene/render/materials.js) | 81 | Материалы, лампы и линии 3D-модели | `M`, `LT`, `day`, `DS`, `SD`, `lamp`, `lamp2`, `ln`, `lnG`, `lnS`, `gh`, `lnX`, `XM`, `FM`, `SM`, `plane`, `clipped`, `root`, `initMaterials` |
| [render/quality.js](../../src/three/scene/render/quality.js) | 125 | Фотокачество: накопление кадров, пока камера стоит | `shell`, `PH`, `stopAcc`, `startAcc`, `initQuality` |
| [render/render.js](../../src/three/scene/render/render.js) | 79 | Вывод кадра и сравнение декоров | `tone`, `shoot`, `render1`, `initRender` |
| [render/resize.js](../../src/three/scene/render/resize.js) | 54 | Размер холста и фон | `bg`, `size`, `ro`, `initResize` |
| [render/shot-keep.js](../../src/three/scene/render/shot-keep.js) | 93 | Состояние сцены до снимка и его возврат | `rememberStage`, `restoreStage` |
| [render/shot.js](../../src/three/scene/render/shot.js) | 103 | Снимки: PNG для пользователя и кадры для альбома | `photo`, `poseStage`, `pickParts` |
| [render/stage.js](../../src/three/scene/render/stage.js) | 34 | Рендер, сцена, камера и управление мышью | `st`, `R`, `S`, `C`, `O`, `vis`, `open`, `hidden`, `tint`, `initStage` |
| [shelves/buttons.js](../../src/three/scene/shelves/buttons.js) | 67 | Правка полок: кнопки панели | `initShelvesButtons` |
| [shelves/edit.js](../../src/three/scene/shelves/edit.js) | 80 | Правка полок: перемещение и сохранение | `copyS`, `mirror`, `edMove`, `edSave`, `grab`, `drop` |
| [shelves/keys.js](../../src/three/scene/shelves/keys.js) | 59 | Правка полок: клавиатура | `kSave`, `initShelvesKeys` |
| [shelves/mode.js](../../src/three/scene/shelves/mode.js) | 86 | Правка полок: вход, выход, камера | `shelfOn`, `initShelvesMode` |
| [shelves/pointer.js](../../src/three/scene/shelves/pointer.js) | 54 | Правка полок: мышь и палец | `initShelvesPointer` |
| [shelves/view.js](../../src/three/scene/shelves/view.js) | 124 | Правка полок: ручки, проемы, запрещенные зоны | `SV`, `SF`, `shM`, `yAt`, `gapsOf`, `edBuild`, `edPos`, `edBar`, `initShelvesView` |
| [start.js](../../src/three/scene/start.js) | 19 | Первый запуск сцены | `initStart` |
| [state.js](../../src/three/scene/state.js) | 50 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [tools/compare.js](../../src/three/scene/tools/compare.js) | 44 | Шторка сравнения декоров | `cmpUI`, `initCompare` |
| [tools/cut.js](../../src/three/scene/tools/cut.js) | 65 | Разрез плоскостью | `setPlane`, `setCut`, `lookCut`, `initCut` |
| [tools/dims.js](../../src/three/scene/tools/dims.js) | 76 | Размерные линии | `mkDims` |
| [tools/paint.js](../../src/three/scene/tools/paint.js) | 65 | Примерка декора: только в 3D | `look`, `base`, `paint`, `wear`, `rebase`, `initPaint` |
| [tools/tags.js](../../src/three/scene/tools/tags.js) | 64 | Подписи групп в разобранном виде | `tags`, `initTags` |
| [tools/tape.js](../../src/three/scene/tools/tape.js) | 130 | Рулетка: две точки с прилипанием | `TG`, `px`, `snap`, `tapeUI`, `initTape` |
| [tools/tools.js](../../src/three/scene/tools/tools.js) | 131 | Переключение инструментов 3D | `IS`, `tool`, `initTools` |
| [tools/walk-input.js](../../src/three/scene/tools/walk-input.js) | 109 | Управление прогулкой: клавиши, взгляд, джойстик | `initWalkInput` |
| [tools/walk.js](../../src/three/scene/tools/walk.js) | 125 | Прогулка по комнате | `keys`, `WK`, `walkOn`, `walkOff`, `eyes`, `stride` |
