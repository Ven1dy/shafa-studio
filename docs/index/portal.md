<!-- Файл собран командой npm run build, вручную не править -->

# src/sections/portal

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [accept/board.js](../../src/sections/portal/accept/board.js) | 57 | Приемка: сводка в разделе "Детализация" и текст замечаний для цеха | `board`, `initAcceptBoard` |
| [accept/card.js](../../src/sections/portal/accept/card.js) | 129 | Приемка: поля фактических размеров в карточке детали | `factCard`, `openFact`, `openNext`, `syncFact`, `initAcceptCard` |
| [accept/facts.js](../../src/sections/portal/accept/facts.js) | 43 | Приемка: запись фактических размеров каждой детали и подсчет проверенных | `factKey`, `readFact`, `writeFact`, `readAll`, `countFacts`, `partName` |
| [base.js](../../src/sections/portal/base.js) | 14 | Общее для разделов: вкладки, раскрой с кэшем, список листов | `nest`, `TABS`, `SH` |
| [calc.js](../../src/sections/portal/calc.js) | 87 | Пересчет проекта и обновление всех разделов | `calc` |
| [export/excel-buy.js](../../src/sections/portal/export/excel-buy.js) | 54 | Книга Excel: листы "Смета" и "Прайс Kronas" | `buySheets` |
| [export/excel.js](../../src/sections/portal/export/excel.js) | 107 | Книга Excel | `book`, `xls`, `initExportExcel` |
| [export/files.js](../../src/sections/portal/export/files.js) | 88 | CSV, JSON, DXF, 3D и текстовый список | `model3`, `initExportFiles` |
| [export/save.js](../../src/sections/portal/export/save.js) | 34 | Сохранение файла | `say`, `save` |
| [export/table.js](../../src/sections/portal/export/table.js) | 51 | Таблица деталировки | `table`, `lib` |
| [index.js](../../src/sections/portal/index.js) | 42 | Страница портала: порядок запуска разделов | `initPortal` |
| [links/guest.js](../../src/sections/portal/links/guest.js) | 63 | Вариант из чужой ссылки | `about`, `banner`, `tab`, `good`, `keep`, `initGuest` |
| [links/link.js](../../src/sections/portal/links/link.js) | 139 | Ссылка на текущее место и переход по ней | `follow`, `share`, `initLink` |
| [links/part-card.js](../../src/sections/portal/links/part-card.js) | 125 | Карточка детали по QR-коду | `openCard`, `sheetOf`, `initPartCard` |
| [links/route.js](../../src/sections/portal/links/route.js) | 48 | Переход между разделами | `route`, `go`, `sw`, `initRoute` |
| [links/search.js](../../src/sections/portal/links/search.js) | 139 | Поиск: разделы, детали, листы, инструменты, фурнитура | `initSearch` |
| [marks.js](../../src/sections/portal/marks.js) | 58 | Отметки работ и ход выполнения | `kS`, `kV`, `kA`, `press`, `chapKey`, `progress` |
| [model/card-events.js](../../src/sections/portal/model/card-events.js) | 80 | Кнопки карточки детали и загрузка фото | `initModelCardEvents` |
| [model/card.js](../../src/sections/portal/model/card.js) | 23 | Карточка выбранной детали | `card` |
| [model/groups.js](../../src/sections/portal/model/groups.js) | 57 | Список групп деталей | `groups2`, `show3d`, `initModelGroups` |
| [model/tools.js](../../src/sections/portal/model/tools.js) | 115 | Панель инструментов 3D и клавиши | `say3`, `tools`, `picked`, `initModelTools` |
| [model/tryon.js](../../src/sections/portal/model/tryon.js) | 56 | Примерка декоров: наборы и цвета | `TRY`, `SETS`, `trio`, `tn`, `setOn`, `wear` |
| [sizes.js](../../src/sections/portal/sizes.js) | 123 | Размеры ниши: поля, хранение, полки | `DEF`, `PF`, `packS`, `inside`, `alike`, `own`, `fromStore`, `tagsIn`, `initSizes` |
| [start.js](../../src/sections/portal/start.js) | 38 | Запуск портала | `initStart` |
| [state.js](../../src/sections/portal/state.js) | 17 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [survey/dialog.js](../../src/sections/portal/survey/dialog.js) | 142 | Обмер ниши: окно, ввод замеров, пример, очистка | `showSurvey`, `openSurvey`, `initSurvey` |
| [survey/drawing.js](../../src/sections/portal/survey/drawing.js) | 92 | Обмер ниши: чертеж с точками. Ниша и шкаф в общем масштабе, отклонения стен увеличены | `ZOOM`, `drawNiche` |
| [survey/points.js](../../src/sections/portal/survey/points.js) | 74 | Обмер ниши: точки замера, поля ввода, пример | `KEYS`, `LEVEL`, `FLOOR`, `SIDES`, `DEMO`, `split`, `mark`, `fits`, `saved`, `makeForm`, `fillForm` |
| [survey/result.js](../../src/sections/portal/survey/result.js) | 41 | Обмер ниши: вывод результата и текст для копирования | `showResult`, `surveyText` |
| [tabs/buy-list.js](../../src/sections/portal/tabs/buy-list.js) | 66 | Раздел "Закупка": строки с количеством и ценой по умолчанию | `buyList` |
| [tabs/buy.js](../../src/sections/portal/tabs/buy.js) | 115 | Раздел "Закупка" | `price`, `buy`, `money`, `initBuy` |
| [tabs/cut.js](../../src/sections/portal/tabs/cut.js) | 71 | Раздел "Раскрой" | `drawSheet`, `initCut` |
| [tabs/film-control.js](../../src/sections/portal/tabs/film-control.js) | 81 | Управление показом анимации: ползунок, щелчок по кадру, клавиши | `initFilmControl` |
| [tabs/film.js](../../src/sections/portal/tabs/film.js) | 115 | Раздел "Анимация" | `steps`, `initFilm` |
| [tabs/holes.js](../../src/sections/portal/tabs/holes.js) | 114 | Раздел "Отверстия" | `drawParts`, `where`, `xy`, `groups`, `drawPart`, `initHoles` |
| [tabs/prices.js](../../src/sections/portal/tabs/prices.js) | 130 | Цены Kronas по умолчанию, грн. Дата - день поиска, дата самих страниц неизвестна | `SEEN`, `priceOf`, `MORE` |
| [tabs/spec-data.js](../../src/sections/portal/tabs/spec-data.js) | 124 | Фурнитура, принятые решения и вопросы | `hardware`, `DEC`, `ASK` |
| [tabs/spec.js](../../src/sections/portal/tabs/spec.js) | 74 | Раздел "Детализация" | `spec` |
