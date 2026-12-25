<!-- Файл собран командой npm run build, вручную не править -->

# src/album

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [anim/glint.js](../../src/album/anim/glint.js) | 92 | Короткая анимация уже просмотренной страницы | `glint` |
| [anim/movie.js](../../src/album/anim/movie.js) | 90 | Живые снимки: двери открываются, шкаф разбирается | `movie`, `rise` |
| [anim/play-parts.js](../../src/album/anim/play-parts.js) | 97 | Анимация страниц по видам: раскрой, детали, остальные | `playSheet`, `playParts`, `playRest` |
| [anim/play.js](../../src/album/anim/play.js) | 99 | Анимация страницы при первом показе | `halt`, `alive` |
| [blocks.js](../../src/album/blocks.js) | 41 | Блоки страниц: таблицы, отметки, раскладка по высоте | `tb`, `tbn`, `mkb`, `seal`, `bk`, `add`, `measure` |
| [book/base.js](../../src/album/book/base.js) | 36 | Книга: цвета разделов, номера страниц и разворотов | `st`, `cl`, `ez`, `CLR`, `seen`, `slots`, `leaves`, `small`, `single`, `right`, `left`, `last`, `real`, `at`, `here`, `shift`, `press` |
| [book/drag.js](../../src/album/book/drag.js) | 43 | Движение указателя над книгой: угол страницы, поворот модели | `liftCorner`, `turnModel` |
| [book/flip.js](../../src/album/book/flip.js) | 98 | Перелистывание | `begin`, `pose`, `end`, `finish` |
| [book/fly.js](../../src/album/book/fly.js) | 83 | Перелистывание: движение до конца или обратно, переход к развороту | `fly`, `go`, `to`, `turn` |
| [book/layout.js](../../src/album/book/layout.js) | 100 | Размер книги, неподвижные страницы, закладки | `layout`, `place` |
| [book/leaf.js](../../src/album/book/leaf.js) | 92 | Перелистываемый лист и его изгиб | `leaf`, `bend` |
| [book/peek.js](../../src/album/book/peek.js) | 69 | Приподнятый угол страницы | `lift`, `unpeek`, `initBookPeek` |
| [book/pointer.js](../../src/album/book/pointer.js) | 145 | Перелистывание мышью и пальцем | `dr`, `spot`, `initBookPointer` |
| [book/render.js](../../src/album/book/render.js) | 81 | Вывод разворота и подготовка соседних | `drop`, `lower`, `render`, `ahead` |
| [book/slots.js](../../src/album/book/slots.js) | 29 | Копии страниц для разворотов | `paper`, `slot`, `put` |
| [book/use.js](../../src/album/book/use.js) | 10 | Выбор готового документа | `use` |
| [book/wheel.js](../../src/album/book/wheel.js) | 27 | Перелистывание колесом | `initBookWheel` |
| [config.js](../../src/album/config.js) | 3 | x | `done` |
| [dock.js](../../src/album/dock.js) | 127 | Нижняя панель альбома | `stop`, `initDock` |
| [index.js](../../src/album/index.js) | 63 | Альбом чертежей и бирки | `Album`, `initAlbum` |
| [ink/draw.js](../../src/album/ink/draw.js) | 104 | Пометки: рисование и ластик | `inkDown`, `inkMove`, `inkUp`, `pen`, `initInkDraw` |
| [ink/ink.js](../../src/album/ink/ink.js) | 101 | Пометки: хранение и вывод | `inkKey`, `inkOf`, `inkPut`, `inks`, `inkAt`, `inkSave` |
| [jump.js](../../src/album/jump.js) | 63 | Переходы по ссылкам внутри альбома | `jump`, `spot1`, `initJump` |
| [keys.js](../../src/album/keys.js) | 89 | Клавиши, полный экран, выбор документа | `pickDoc`, `initKeys` |
| [lens.js](../../src/album/lens.js) | 56 | Лупа | `lensOn`, `glass`, `lensFill`, `lensMove`, `lens` |
| [model3d.js](../../src/album/model3d.js) | 103 | Модель над книгой | `popped`, `popRaf`, `stance`, `scene3`, `pop`, `flat` |
| [notes.js](../../src/album/notes.js) | 86 | Подсказки и подсветка деталей | `partAt`, `light`, `note`, `hover` |
| [pages/hardware.js](../../src/album/pages/hardware.js) | 86 | Страницы: петли и направляющие | `schemes` |
| [pages/labels.js](../../src/album/pages/labels.js) | 55 | Бирки: 24 на лист, 70 x 37 мм, в порядке раскроя | `labels` |
| [pages/make.js](../../src/album/pages/make.js) | 41 | Сборка альбома: порядок страниц и содержание | `make` |
| [pages/part.js](../../src/album/pages/part.js) | 39 | Страницы: деталь с картой отверстий | `partBlock` |
| [pages/sections.js](../../src/album/pages/sections.js) | 143 | Страницы: обложка, материалы, раскрой, детали | `firstPages`, `materialPages`, `sheetPages`, `partPages` |
| [pages/steps.js](../../src/album/pages/steps.js) | 56 | Страницы: фурнитура, шаги сборки, проверка, содержание | `stepPages`, `checkPages` |
| [pages/views.js](../../src/album/pages/views.js) | 105 | Страницы: виды и план | `views` |
| [ribbon.js](../../src/album/ribbon.js) | 86 | Лента-закладка и кнопки инструментов | `rib`, `ribbon`, `say`, `initRibbon` |
| [show.js](../../src/album/show.js) | 72 | Показ раздела и изменение размера окна | `show`, `initShow` |
| [sound.js](../../src/album/sound.js) | 37 | Звук страниц | `rustle` |
| [stamps.js](../../src/album/stamps.js) | 79 | Штампы "Распилено", "Просверлено", "Собрано" | `stamps`, `stamp`, `initStamps` |
| [state.js](../../src/album/state.js) | 34 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [svg.js](../../src/album/svg.js) | 65 | Чертежи для страниц: проекции, размеры, место детали в шкафу | `dimH`, `dimV`, `elev`, `svg`, `inRoom`, `locDefs`, `loc` |
| [wall/fill.js](../../src/album/wall/fill.js) | 63 | Содержание: миниатюры страниц | `wall`, `grid`, `TXT`, `mini`, `fillWall` |
| [wall/open.js](../../src/album/wall/open.js) | 120 | Содержание: открыть и закрыть | `openWall`, `shutWall` |
| [wall/search.js](../../src/album/wall/search.js) | 44 | Содержание: поиск | `sift`, `initWallSearch` |
