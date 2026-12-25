<!-- Файл собран командой npm run build, вручную не править -->

# src/portal

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [accept/board.js](../../src/portal/accept/board.js) | 57 | Приемка: сводка в разделе "Детализация" и текст замечаний для цеха | `board`, `initAcceptBoard` |
| [accept/card.js](../../src/portal/accept/card.js) | 129 | Приемка: поля фактических размеров в карточке детали | `factCard`, `openFact`, `openNext`, `syncFact`, `initAcceptCard` |
| [accept/facts.js](../../src/portal/accept/facts.js) | 43 | Приемка: запись фактических размеров каждой детали и подсчет проверенных | `factKey`, `readFact`, `writeFact`, `readAll`, `countFacts`, `partName` |
| [base.js](../../src/portal/base.js) | 14 | Общее для разделов: вкладки, раскрой с кэшем, список листов | `nest`, `TABS`, `SH` |
| [buy.js](../../src/portal/buy.js) | 149 | Раздел "Закупка" | `buyList`, `price`, `buy`, `money`, `initBuy` |
| [calc.js](../../src/portal/calc.js) | 86 | Пересчет проекта и обновление всех разделов | `calc` |
| [cut.js](../../src/portal/cut.js) | 71 | Раздел "Раскрой" | `drawSheet`, `initCut` |
| [export/excel.js](../../src/portal/export/excel.js) | 132 | Книга Excel | `book`, `xls`, `initExportExcel` |
| [export/files.js](../../src/portal/export/files.js) | 88 | CSV, JSON, DXF, 3D и текстовый список | `model3`, `initExportFiles` |
| [export/save.js](../../src/portal/export/save.js) | 34 | Сохранение файла | `say`, `save` |
| [export/table.js](../../src/portal/export/table.js) | 51 | Таблица деталировки | `table`, `lib` |
| [film.js](../../src/portal/film.js) | 138 | Раздел "Анимация" | `steps`, `initFilm` |
| [guest.js](../../src/portal/guest.js) | 63 | Вариант из чужой ссылки | `about`, `banner`, `tab`, `good`, `keep`, `initGuest` |
| [holes.js](../../src/portal/holes.js) | 114 | Раздел "Отверстия" | `drawParts`, `where`, `xy`, `groups`, `drawPart`, `initHoles` |
| [index.js](../../src/portal/index.js) | 42 | Страница портала: порядок запуска разделов | `initPortal` |
| [link.js](../../src/portal/link.js) | 139 | Ссылка на текущее место и переход по ней | `follow`, `share`, `initLink` |
| [marks.js](../../src/portal/marks.js) | 58 | Отметки работ и ход выполнения | `kS`, `kV`, `kA`, `press`, `chapKey`, `progress` |
| [model/card-events.js](../../src/portal/model/card-events.js) | 80 | Кнопки карточки детали и загрузка фото | `initModelCardEvents` |
| [model/card.js](../../src/portal/model/card.js) | 23 | Карточка выбранной детали | `card` |
| [model/groups.js](../../src/portal/model/groups.js) | 57 | Список групп деталей | `groups2`, `show3d`, `initModelGroups` |
| [model/tools.js](../../src/portal/model/tools.js) | 115 | Панель инструментов 3D и клавиши | `say3`, `tools`, `picked`, `initModelTools` |
| [model/tryon.js](../../src/portal/model/tryon.js) | 56 | Примерка декоров: наборы и цвета | `TRY`, `SETS`, `trio`, `tn`, `setOn`, `wear` |
| [part-card.js](../../src/portal/part-card.js) | 125 | Карточка детали по QR-коду | `openCard`, `sheetOf`, `initPartCard` |
| [route.js](../../src/portal/route.js) | 48 | Переход между разделами | `route`, `go`, `sw`, `initRoute` |
| [search.js](../../src/portal/search.js) | 139 | Поиск: разделы, детали, листы, инструменты, фурнитура | `initSearch` |
| [sizes.js](../../src/portal/sizes.js) | 123 | Размеры ниши: поля, хранение, полки | `DEF`, `PF`, `packS`, `inside`, `alike`, `own`, `fromStore`, `tagsIn`, `initSizes` |
| [spec-data.js](../../src/portal/spec-data.js) | 124 | Фурнитура, принятые решения и вопросы | `hardware`, `DEC`, `ASK` |
| [spec.js](../../src/portal/spec.js) | 74 | Раздел "Детализация" | `spec` |
| [start.js](../../src/portal/start.js) | 38 | Запуск портала | `initStart` |
| [state.js](../../src/portal/state.js) | 17 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [survey/dialog.js](../../src/portal/survey/dialog.js) | 142 | Обмер ниши: окно, ввод замеров, пример, очистка | `showSurvey`, `openSurvey`, `initSurvey` |
| [survey/drawing.js](../../src/portal/survey/drawing.js) | 92 | Обмер ниши: чертеж с точками. Ниша и шкаф в общем масштабе, отклонения стен увеличены | `ZOOM`, `drawNiche` |
| [survey/points.js](../../src/portal/survey/points.js) | 74 | Обмер ниши: точки замера, поля ввода, пример | `KEYS`, `LEVEL`, `FLOOR`, `SIDES`, `DEMO`, `split`, `mark`, `fits`, `saved`, `makeForm`, `fillForm` |
| [survey/result.js](../../src/portal/survey/result.js) | 41 | Обмер ниши: вывод результата и текст для копирования | `showResult`, `surveyText` |
