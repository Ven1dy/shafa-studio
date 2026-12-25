<!-- Файл собран командой npm run build, вручную не править -->

# src/portal

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [base.js](../../src/portal/base.js) | 14 | Общее для разделов: вкладки, раскрой с кэшем, список листов | `nest`, `TABS`, `SH` |
| [buy.js](../../src/portal/buy.js) | 149 | Раздел "Закупка" | `buyList`, `price`, `buy`, `money`, `initBuy` |
| [calc.js](../../src/portal/calc.js) | 80 | Пересчет проекта и обновление всех разделов | `calc` |
| [cut.js](../../src/portal/cut.js) | 71 | Раздел "Раскрой" | `drawSheet`, `initCut` |
| [export/excel.js](../../src/portal/export/excel.js) | 132 | Книга Excel | `book`, `xls`, `initExportExcel` |
| [export/files.js](../../src/portal/export/files.js) | 88 | CSV, JSON, DXF, 3D и текстовый список | `model3`, `initExportFiles` |
| [export/save.js](../../src/portal/export/save.js) | 34 | Сохранение файла | `say`, `save` |
| [export/table.js](../../src/portal/export/table.js) | 51 | Таблица деталировки | `table`, `lib` |
| [film.js](../../src/portal/film.js) | 138 | Раздел "Анимация" | `steps`, `initFilm` |
| [guest.js](../../src/portal/guest.js) | 63 | Вариант из чужой ссылки | `about`, `banner`, `tab`, `good`, `keep`, `initGuest` |
| [holes.js](../../src/portal/holes.js) | 114 | Раздел "Отверстия" | `drawParts`, `where`, `xy`, `groups`, `drawPart`, `initHoles` |
| [index.js](../../src/portal/index.js) | 36 | Страница портала: порядок запуска разделов | `initPortal` |
| [link.js](../../src/portal/link.js) | 139 | Ссылка на текущее место и переход по ней | `follow`, `share`, `initLink` |
| [marks.js](../../src/portal/marks.js) | 55 | Отметки работ и ход выполнения | `kS`, `kV`, `kA`, `press`, `chapKey`, `progress` |
| [model/card-events.js](../../src/portal/model/card-events.js) | 80 | Кнопки карточки детали и загрузка фото | `initModelCardEvents` |
| [model/card.js](../../src/portal/model/card.js) | 23 | Карточка выбранной детали | `card` |
| [model/groups.js](../../src/portal/model/groups.js) | 57 | Список групп деталей | `groups2`, `show3d`, `initModelGroups` |
| [model/tools.js](../../src/portal/model/tools.js) | 113 | Панель инструментов 3D и клавиши | `say3`, `tools`, `picked`, `initModelTools` |
| [model/tryon.js](../../src/portal/model/tryon.js) | 56 | Примерка декоров: наборы и цвета | `TRY`, `SETS`, `trio`, `tn`, `setOn`, `wear` |
| [part-card.js](../../src/portal/part-card.js) | 114 | Карточка детали по QR-коду | `sheetOf`, `initPartCard` |
| [route.js](../../src/portal/route.js) | 48 | Переход между разделами | `route`, `go`, `sw`, `initRoute` |
| [search.js](../../src/portal/search.js) | 119 | Поиск: разделы, детали, листы, инструменты, фурнитура | `initSearch` |
| [sizes.js](../../src/portal/sizes.js) | 117 | Размеры ниши: поля, хранение, полки | `DEF`, `PF`, `packS`, `inside`, `alike`, `own`, `fromStore`, `tagsIn`, `initSizes` |
| [spec-data.js](../../src/portal/spec-data.js) | 112 | Фурнитура, принятые решения и вопросы | `hardware`, `DEC`, `ASK` |
| [spec.js](../../src/portal/spec.js) | 74 | Раздел "Детализация" | `spec` |
| [start.js](../../src/portal/start.js) | 38 | Запуск портала | `initStart` |
| [state.js](../../src/portal/state.js) | 17 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
