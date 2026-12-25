<!-- Файл собран командой npm run build, вручную не править -->

# src/scene

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [boom.js](../../src/scene/boom.js) | 107 | Разборка на детали | `boomTo`, `burst`, `initBoom` |
| [camera.js](../../src/scene/camera.js) | 37 | Перелет камеры и подлет к выбранным деталям | `focus`, `to`, `initCamera` |
| [click.js](../../src/scene/click.js) | 45 | Щелчок по модели | `initClick` |
| [compare.js](../../src/scene/compare.js) | 44 | Шторка сравнения декоров | `cmpUI`, `initCompare` |
| [config.js](../../src/scene/config.js) | 32 | Настройки 3D: крепеж, слои, ракурсы | `FAST`, `LAY`, `VIEWS` |
| [cut.js](../../src/scene/cut.js) | 65 | Разрез плоскостью | `setPlane`, `setCut`, `lookCut`, `initCut` |
| [dims.js](../../src/scene/dims.js) | 66 | Размерные линии | `mkDims` |
| [doors.js](../../src/scene/doors.js) | 59 | Двери, ящики и кнопки показа | `sync`, `initDoors` |
| [hover.js](../../src/scene/hover.js) | 50 | Подсказка под указателем | `tip`, `initHover` |
| [index.js](../../src/scene/index.js) | 86 | 3D-модель: команды для остальных разделов портала | `Scene` |
| [keys.js](../../src/scene/keys.js) | 31 | Клавиши 3D: Esc закрывает инструмент или снимает выделение, цифры - ракурсы | `key` |
| [light.js](../../src/scene/light.js) | 72 | Вечерний свет и подсветка внутри шкафа | `setEve`, `strips`, `glow`, `initLight` |
| [load/mode.js](../../src/scene/load/mode.js) | 78 | Нагрузка на полки: вход, выход, камера, ползунки | `loadOn`, `initLoadMode` |
| [load/view.js](../../src/scene/load/view.js) | 118 | Нагрузка: изогнутые полки, цвет показывает отношение прогиба к пределу | `bent`, `bendShelves`, `initLoadView` |
| [loop.js](../../src/scene/loop.js) | 143 | Цикл кадров: какие плавные переходы идут и нужен ли следующий кадр | `draw` |
| [make.js](../../src/scene/make.js) | 132 | Создание сцены: порядок запуска модулей | `make` |
| [materials.js](../../src/scene/materials.js) | 81 | Материалы, лампы и линии 3D-модели | `M`, `LT`, `day`, `DS`, `SD`, `lamp`, `lamp2`, `ln`, `lnG`, `lnS`, `gh`, `lnX`, `XM`, `FM`, `SM`, `plane`, `clipped`, `root`, `initMaterials` |
| [paint.js](../../src/scene/paint.js) | 59 | Примерка декора: только в 3D | `look`, `base`, `paint`, `wear`, `initPaint` |
| [place.js](../../src/scene/place.js) | 58 | Положение деталей: двери, ящики, разборка | `place`, `mats`, `wipe` |
| [pointer.js](../../src/scene/pointer.js) | 45 | Поиск детали под указателем | `ray`, `cv`, `dn`, `hitAt`, `initPointer` |
| [quality.js](../../src/scene/quality.js) | 125 | Фотокачество: накопление кадров, пока камера стоит | `shell`, `PH`, `stopAcc`, `startAcc`, `initQuality` |
| [rebuild.js](../../src/scene/rebuild.js) | 117 | Сборка сцены из расчета | `rebuild`, `fill` |
| [render.js](../../src/scene/render.js) | 79 | Вывод кадра и сравнение декоров | `tone`, `shoot`, `render1`, `initRender` |
| [resize.js](../../src/scene/resize.js) | 54 | Размер холста и фон | `bg`, `size`, `ro`, `initResize` |
| [select.js](../../src/scene/select.js) | 66 | Видимость и выделение деталей | `apply`, `hl`, `mark` |
| [shelves/buttons.js](../../src/scene/shelves/buttons.js) | 62 | Правка полок: кнопки панели | `initShelvesButtons` |
| [shelves/edit.js](../../src/scene/shelves/edit.js) | 80 | Правка полок: перемещение и сохранение | `copyS`, `mirror`, `edMove`, `edSave`, `grab`, `drop` |
| [shelves/keys.js](../../src/scene/shelves/keys.js) | 59 | Правка полок: клавиатура | `kSave`, `initShelvesKeys` |
| [shelves/mode.js](../../src/scene/shelves/mode.js) | 86 | Правка полок: вход, выход, камера | `shelfOn`, `initShelvesMode` |
| [shelves/pointer.js](../../src/scene/shelves/pointer.js) | 52 | Правка полок: мышь и палец | `initShelvesPointer` |
| [shelves/view.js](../../src/scene/shelves/view.js) | 121 | Правка полок: ручки, проемы, запрещенные зоны | `SV`, `SF`, `shM`, `yAt`, `gapsOf`, `edBuild`, `edPos`, `edBar`, `initShelvesView` |
| [shot-keep.js](../../src/scene/shot-keep.js) | 93 | Состояние сцены до снимка и его возврат | `rememberStage`, `restoreStage` |
| [shot.js](../../src/scene/shot.js) | 103 | Снимки: PNG для пользователя и кадры для альбома | `photo`, `poseStage`, `pickParts` |
| [stage.js](../../src/scene/stage.js) | 34 | Рендер, сцена, камера и управление мышью | `st`, `R`, `S`, `C`, `O`, `vis`, `open`, `hidden`, `tint`, `initStage` |
| [start.js](../../src/scene/start.js) | 19 | Первый запуск сцены | `initStart` |
| [state.js](../../src/scene/state.js) | 50 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [tags.js](../../src/scene/tags.js) | 64 | Подписи групп в разобранном виде | `tags`, `initTags` |
| [tape.js](../../src/scene/tape.js) | 130 | Рулетка: две точки с прилипанием | `TG`, `px`, `snap`, `tapeUI`, `initTape` |
| [tools.js](../../src/scene/tools.js) | 116 | Переключение инструментов 3D | `IS`, `tool`, `initTools` |
| [views.js](../../src/scene/views.js) | 38 | Готовые ракурсы | `go`, `initViews` |
| [walk-input.js](../../src/scene/walk-input.js) | 102 | Управление прогулкой: клавиши, взгляд, джойстик | `initWalkInput` |
| [walk.js](../../src/scene/walk.js) | 120 | Прогулка по комнате | `keys`, `WK`, `walkOn`, `walkOff`, `eyes`, `stride` |
