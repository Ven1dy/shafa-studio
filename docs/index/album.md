<!-- Файл собран командой npm run build, вручную не править -->

# src/sections/album

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [anim/glint.js](../../src/sections/album/anim/glint.js) | 116 | Короткая анимация уже просмотренной страницы | `glint` |
| [anim/movie.js](../../src/sections/album/anim/movie.js) | 90 | Живые снимки: двери открываются, шкаф разбирается | `movie`, `rise` |
| [anim/play-parts.js](../../src/sections/album/anim/play-parts.js) | 97 | Анимация страниц по видам: раскрой, детали, остальные | `playSheet`, `playParts`, `playRest` |
| [anim/play.js](../../src/sections/album/anim/play.js) | 107 | Анимация страницы при первом показе | `halt`, `alive` |
| [book/base.js](../../src/sections/album/book/base.js) | 36 | Книга: цвета разделов, номера страниц и разворотов | `st`, `cl`, `ez`, `CLR`, `seen`, `slots`, `leaves`, `small`, `single`, `right`, `left`, `last`, `real`, `at`, `here`, `shift`, `press` |
| [book/drag.js](../../src/sections/album/book/drag.js) | 44 | Движение указателя над книгой: угол страницы, поворот модели | `liftCorner`, `turnModel` |
| [book/flip.js](../../src/sections/album/book/flip.js) | 100 | Перелистывание | `begin`, `pose`, `end`, `finish` |
| [book/fly.js](../../src/sections/album/book/fly.js) | 86 | Перелистывание: движение до конца или обратно, переход к развороту | `fly`, `go`, `to`, `turn` |
| [book/layout.js](../../src/sections/album/book/layout.js) | 103 | Размер книги, неподвижные страницы, закладки | `layout`, `place` |
| [book/leaf.js](../../src/sections/album/book/leaf.js) | 92 | Перелистываемый лист и его изгиб | `leaf`, `bend` |
| [book/peek.js](../../src/sections/album/book/peek.js) | 138 | Приподнятый угол страницы | `lift`, `settle`, `dropPeek`, `unpeek`, `takePeek`, `initBookPeek` |
| [book/pointer-move.js](../../src/sections/album/book/pointer-move.js) | 51 | Движение указателя по окну: прокрутка увеличенной страницы и перелистывание за указателем | `pointerMove` |
| [book/pointer.js](../../src/sections/album/book/pointer.js) | 112 | Перелистывание мышью и пальцем | `dr`, `spot`, `initBookPointer` |
| [book/render.js](../../src/sections/album/book/render.js) | 96 | Вывод разворота и подготовка соседних | `drop`, `closeBook`, `lower`, `render`, `ahead` |
| [book/slots.js](../../src/sections/album/book/slots.js) | 29 | Копии страниц для разворотов | `paper`, `slot`, `put` |
| [book/use.js](../../src/sections/album/book/use.js) | 10 | Выбор готового документа | `use` |
| [book/wheel.js](../../src/sections/album/book/wheel.js) | 27 | Перелистывание колесом | `initBookWheel` |
| [config.js](../../src/sections/album/config.js) | 3 | x | `done` |
| [index.js](../../src/sections/album/index.js) | 92 | Альбом чертежей и бирки | `Album`, `initAlbum` |
| [ink/draw.js](../../src/sections/album/ink/draw.js) | 104 | Пометки: рисование и ластик | `inkDown`, `inkMove`, `inkUp`, `pen`, `initInkDraw` |
| [ink/ink.js](../../src/sections/album/ink/ink.js) | 101 | Пометки: хранение и вывод | `inkKey`, `inkOf`, `inkPut`, `inks`, `inkAt`, `inkSave` |
| [model3d.js](../../src/sections/album/model3d.js) | 103 | Модель над книгой | `popped`, `popRaf`, `stance`, `scene3`, `pop`, `flat` |
| [pages/band.js](../../src/sections/album/pages/band.js) | 26 | Обложка альбома: заголовок и полосы материалов | `band`, `heading` |
| [pages/blocks.js](../../src/sections/album/pages/blocks.js) | 41 | Блоки страниц: таблицы, отметки, раскладка по высоте | `tb`, `tbn`, `mkb`, `seal`, `bk`, `add`, `measure` |
| [pages/hardware.js](../../src/sections/album/pages/hardware.js) | 113 | Страницы: петли и направляющие | `schemes` |
| [pages/labels.js](../../src/sections/album/pages/labels.js) | 59 | Бирки: 24 на лист, 70 x 37 мм, в порядке раскроя | `labels` |
| [pages/make.js](../../src/sections/album/pages/make.js) | 44 | Сборка альбома: порядок страниц и содержание | `make` |
| [pages/part.js](../../src/sections/album/pages/part.js) | 39 | Страницы: деталь с картой отверстий | `partBlock` |
| [pages/sections.js](../../src/sections/album/pages/sections.js) | 150 | Страницы: обложка, материалы, раскрой, детали | `firstPages`, `materialPages`, `sheetPages`, `partPages` |
| [pages/steps.js](../../src/sections/album/pages/steps.js) | 56 | Страницы: фурнитура, шаги сборки, проверка, содержание | `stepPages`, `checkPages` |
| [pages/svg.js](../../src/sections/album/pages/svg.js) | 65 | Чертежи для страниц: проекции, размеры, место детали в шкафу | `dimH`, `dimV`, `elev`, `svg`, `inRoom`, `locDefs`, `loc` |
| [pages/views-svg.js](../../src/sections/album/pages/views-svg.js) | 109 | Чертежи видов: спереди с фасадами и без них, из комнаты, план | `closedView`, `insideView`, `roomView`, `planView` |
| [pages/views.js](../../src/sections/album/pages/views.js) | 45 | Страницы: виды и план | `views` |
| [show.js](../../src/sections/album/show.js) | 74 | Показ раздела и изменение размера окна | `show`, `initShow` |
| [sound.js](../../src/sections/album/sound.js) | 37 | Звук страниц | `rustle` |
| [state.js](../../src/sections/album/state.js) | 35 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [tools/dock-bar.js](../../src/sections/album/tools/dock-bar.js) | 52 | Нижняя панель альбома: поле номера страницы и ползунок с уменьшенной страницей | `enterPage`, `selectNumber`, `showPeek`, `seekPage`, `hidePeek` |
| [tools/dock.js](../../src/sections/album/tools/dock.js) | 112 | Нижняя панель альбома | `stop`, `initDock` |
| [tools/jump.js](../../src/sections/album/tools/jump.js) | 63 | Переходы по ссылкам внутри альбома | `jump`, `spot1`, `initJump` |
| [tools/keys.js](../../src/sections/album/tools/keys.js) | 97 | Клавиши, полный экран, выбор документа | `openDoc`, `pickDoc`, `initKeys` |
| [tools/lens.js](../../src/sections/album/tools/lens.js) | 56 | Лупа | `lensOn`, `glass`, `lensFill`, `lensMove`, `lens` |
| [tools/notes.js](../../src/sections/album/tools/notes.js) | 86 | Подсказки и подсветка деталей | `partAt`, `light`, `note`, `hover` |
| [tools/ribbon.js](../../src/sections/album/tools/ribbon.js) | 97 | Лента-закладка и кнопки инструментов | `rib`, `readRibbon`, `ribbon`, `say`, `initRibbon` |
| [tools/stamps.js](../../src/sections/album/tools/stamps.js) | 80 | Штампы "Распилено", "Просверлено", "Собрано" | `stamps`, `stamp`, `initStamps` |
| [wall/fill.js](../../src/sections/album/wall/fill.js) | 63 | Содержание: миниатюры страниц | `wall`, `grid`, `TXT`, `mini`, `fillWall` |
| [wall/open.js](../../src/sections/album/wall/open.js) | 120 | Содержание: открыть и закрыть | `openWall`, `shutWall` |
| [wall/search.js](../../src/sections/album/wall/search.js) | 44 | Содержание: поиск | `sift`, `initWallSearch` |
