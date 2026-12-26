<!-- Файл собран командой npm run build, вручную не править -->

# src/sections/portal

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [accept/board.js](../../src/sections/portal/accept/board.js) | 57 | Приемка: сводка в разделе "Детализация" и текст замечаний для цеха | `board`, `initAcceptBoard` |
| [accept/card.js](../../src/sections/portal/accept/card.js) | 129 | Приемка: поля фактических размеров в карточке детали | `factCard`, `openFact`, `openNext`, `syncFact`, `initAcceptCard` |
| [accept/facts.js](../../src/sections/portal/accept/facts.js) | 43 | Приемка: запись фактических размеров каждой детали и подсчет проверенных | `factKey`, `readFact`, `writeFact`, `readAll`, `countFacts`, `partName` |
| [backup/data.js](../../src/sections/portal/backup/data.js) | 58 | Копия данных: формат файла, проверка при чтении, список изменений | `makeFile`, `readFile`, `changes`, `inverse`, `kinds` |
| [backup/dialog.js](../../src/sections/portal/backup/dialog.js) | 97 | Копия данных: сохранение в файл, окно загрузки, возврат прежних данных | `initBackup` |
| [base.js](../../src/sections/portal/base.js) | 6 | Общее для разделов: вкладки, список листов | `TABS`, `SH` |
| [calc.js](../../src/sections/portal/calc.js) | 110 | Пересчет проекта и обновление всех разделов | `calc` |
| [compare/cases.js](../../src/sections/portal/compare/cases.js) | 56 | Сравнение вариантов: сохраненные размеры и стоимость каждого варианта | `cases`, `keepCase`, `count` |
| [compare/view.js](../../src/sections/portal/compare/view.js) | 81 | Сравнение вариантов: таблица и кнопки в разделе "Закупка" | `compare`, `initCompare` |
| [export/excel-buy.js](../../src/sections/portal/export/excel-buy.js) | 69 | Книга Excel: листы "Смета" и "Прайс Kronas" | `buySheets` |
| [export/excel.js](../../src/sections/portal/export/excel.js) | 99 | Книга Excel | `book`, `xls`, `initExportExcel` |
| [export/files.js](../../src/sections/portal/export/files.js) | 88 | CSV, JSON, DXF, 3D и текстовый список | `model3`, `initExportFiles` |
| [export/order-print.js](../../src/sections/portal/export/order-print.js) | 76 | Бланк заказа для печати: отдельная страница HTML с таблицами и картами деталей | `orderPage` |
| [export/order.js](../../src/sections/portal/export/order.js) | 106 | Заказ в цех: окно с проверкой и архив из книги Excel, бланка для печати и DXF | `initOrder` |
| [export/save.js](../../src/sections/portal/export/save.js) | 34 | Сохранение файла | `say`, `save` |
| [export/table.js](../../src/sections/portal/export/table.js) | 58 | Таблица деталировки | `table`, `loadExcel` |
| [fittings/view.js](../../src/sections/portal/fittings/view.js) | 60 | Нагрузка на петли и направляющие: поля веса и таблица в разделе "Детализация" | `fittings`, `initFittings` |
| [index.js](../../src/sections/portal/index.js) | 58 | Страница портала: порядок запуска разделов | `initPortal` |
| [keep.js](../../src/sections/portal/keep.js) | 48 | Раскрой с кэшем. Если лист распилен по прежней раскладке, она сохраняется: отметка связана с координатами деталей | `nestOf`, `nest`, `isFirst`, `recut`, `stale` |
| [links/guest.js](../../src/sections/portal/links/guest.js) | 72 | Чужой вариант: из ссылки или из списка сравнения | `about`, `banner`, `tab`, `good`, `keep`, `initGuest` |
| [links/link.js](../../src/sections/portal/links/link.js) | 139 | Ссылка на текущее место и переход по ней | `follow`, `share`, `initLink` |
| [links/part-card.js](../../src/sections/portal/links/part-card.js) | 125 | Карточка детали по QR-коду | `openCard`, `sheetOf`, `initPartCard` |
| [links/route.js](../../src/sections/portal/links/route.js) | 50 | Переход между разделами | `route`, `go`, `sw`, `initRoute` |
| [links/search-menu.js](../../src/sections/portal/links/search-menu.js) | 110 | Поиск: строки разделов, инструментов и файлов | `menuItems` |
| [links/search.js](../../src/sections/portal/links/search.js) | 67 | Поиск: разделы, детали, листы, инструменты, фурнитура | `initSearch` |
| [marks.js](../../src/sections/portal/marks.js) | 67 | Отметки работ и ход выполнения | `kS`, `kPart`, `kV`, `kA`, `press`, `chapKey`, `progress` |
| [mix.js](../../src/sections/portal/mix.js) | 61 | Состав шкафа в настройках: запись, чтение, описание словами | `mixOf`, `packMix`, `unpackMix`, `readMix`, `saveMix`, `usual`, `mixText`, `mixLine` |
| [model/card-events.js](../../src/sections/portal/model/card-events.js) | 105 | Кнопки карточки детали и загрузка фото | `initModelCardEvents` |
| [model/card.js](../../src/sections/portal/model/card.js) | 23 | Карточка выбранной детали | `card` |
| [model/groups.js](../../src/sections/portal/model/groups.js) | 57 | Список групп деталей | `groups2`, `show3d`, `initModelGroups` |
| [model/tools.js](../../src/sections/portal/model/tools.js) | 122 | Панель инструментов 3D и клавиши | `say3`, `tools`, `picked`, `initModelTools` |
| [model/tryon.js](../../src/sections/portal/model/tryon.js) | 62 | Примерка декоров: наборы и цвета | `TRY`, `SETS`, `trio`, `tn`, `setOn`, `wear` |
| [sizes.js](../../src/sections/portal/sizes.js) | 149 | Размеры ниши: поля, хранение, полки | `DEF`, `PF`, `packS`, `inside`, `alike`, `own`, `fromStore`, `tagsIn`, `initSizes` |
| [start.js](../../src/sections/portal/start.js) | 48 | Запуск портала | `initStart` |
| [state.js](../../src/sections/portal/state.js) | 17 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [survey/dialog.js](../../src/sections/portal/survey/dialog.js) | 142 | Обмер ниши: окно, ввод замеров, пример, очистка | `showSurvey`, `openSurvey`, `initSurvey` |
| [survey/drawing.js](../../src/sections/portal/survey/drawing.js) | 92 | Обмер ниши: чертеж с точками. Ниша и шкаф в общем масштабе, отклонения стен увеличены | `ZOOM`, `drawNiche` |
| [survey/points.js](../../src/sections/portal/survey/points.js) | 74 | Обмер ниши: точки замера, поля ввода, пример | `KEYS`, `LEVEL`, `FLOOR`, `SIDES`, `DEMO`, `split`, `mark`, `fits`, `saved`, `makeForm`, `fillForm` |
| [survey/result.js](../../src/sections/portal/survey/result.js) | 41 | Обмер ниши: вывод результата и текст для копирования | `showResult`, `surveyText` |
| [tabs/buy-list.js](../../src/sections/portal/tabs/buy-list.js) | 32 | Раздел "Закупка": строки с количеством и ценой по умолчанию | `buyList` |
| [tabs/buy.js](../../src/sections/portal/tabs/buy.js) | 129 | Раздел "Закупка" | `price`, `mon`, `source`, `buy`, `money`, `initBuy` |
| [tabs/cons.js](../../src/sections/portal/tabs/cons.js) | 114 | Состав шкафа: выбор числа ящиков, секций и дверей, влияние на детали и смету | `cons`, `initCons` |
| [tabs/cut.js](../../src/sections/portal/tabs/cut.js) | 74 | Раздел "Раскрой" | `drawSheet`, `initCut` |
| [tabs/decor-compare.js](../../src/sections/portal/tabs/decor-compare.js) | 32 | Сравнение плиты проекта с заменой: раскрой, цены, разница | `compare` |
| [tabs/decor-cost.js](../../src/sections/portal/tabs/decor-cost.js) | 27 | Стоимость варианта плиты и разница двух вариантов. Без обращения к странице | `variantCost`, `costDiff` |
| [tabs/decor-edges.js](../../src/sections/portal/tabs/decor-edges.js) | 70 | Кромка в тон плит каталога: цены Kronas из прайса, грн за метр, дата - SEEN в prices.js | `EDGES` |
| [tabs/decor-list.js](../../src/sections/portal/tabs/decor-list.js) | 74 | Каталог плит на замену: поиск декора и запись выбора в параметрах проекта | `DECORS`, `decor`, `decorOf`, `unpackM`, `packM` |
| [tabs/decor-look.js](../../src/sections/portal/tabs/decor-look.js) | 40 | Вид декора на странице: образцы, чертежи, картинка для примерки | `swatch`, `decorTint`, `useDecors` |
| [tabs/decor-row.js](../../src/sections/portal/tabs/decor-row.js) | 62 | Строка закупки для плиты и кромки: своя запись в Store и своя цена у каждого декора | `decorRow`, `priced`, `supplier` |
| [tabs/decor-solid.js](../../src/sections/portal/tabs/decor-solid.js) | 114 | Плиты на замену: однотонные декоры, цены Kronas из прайса, дата - SEEN в prices.js | `SOLID` |
| [tabs/decor-text.js](../../src/sections/portal/tabs/decor-text.js) | 49 | Решения и вопросы о плитах с учетом замены декора | `plates`, `edgeAsk`, `hdfAsk` |
| [tabs/decor-view.js](../../src/sections/portal/tabs/decor-view.js) | 91 | Вывод сравнения материалов: список плит, таблица, итог | `money`, `card`, `total` |
| [tabs/decor-wood.js](../../src/sections/portal/tabs/decor-wood.js) | 74 | Плиты на замену: древесные декоры, цены Kronas из прайса, дата - SEEN в prices.js | `WOOD` |
| [tabs/decor.js](../../src/sections/portal/tabs/decor.js) | 112 | Раздел "Сравнение материалов" в закупке: выбор замены, таблица, замена в проекте | `decors`, `openCompare`, `decorNote`, `initDecors` |
| [tabs/film-control.js](../../src/sections/portal/tabs/film-control.js) | 81 | Управление показом анимации: ползунок, щелчок по кадру, клавиши | `initFilmControl` |
| [tabs/film.js](../../src/sections/portal/tabs/film.js) | 137 | Раздел "Анимация" | `steps`, `initFilm` |
| [tabs/hardware.js](../../src/sections/portal/tabs/hardware.js) | 80 | Фурнитура: список с количеством и постоянными кодами | `hardware`, `renameOld` |
| [tabs/holes.js](../../src/sections/portal/tabs/holes.js) | 114 | Раздел "Отверстия" | `drawParts`, `where`, `xy`, `groups`, `drawPart`, `initHoles` |
| [tabs/jobs-calc.js](../../src/sections/portal/tabs/jobs-calc.js) | 54 | Работы: объем по видам, строки сметы для цеха, готовые наборы. Без доступа к странице | `parseOwn`, `holeInShop`, `jobList`, `jobLines`, `PRESETS` |
| [tabs/jobs-holes.js](../../src/sections/portal/tabs/jobs-holes.js) | 95 | Виды сверления по крепежу: виды отверстий, выполнимость своими силами, инструмент | `HOLE_JOBS` |
| [tabs/jobs-kinds.js](../../src/sections/portal/tabs/jobs-kinds.js) | 77 | Виды работ: строка сметы, объем, выполнимость своими силами, инструмент | `JOBS`, `LEVEL` |
| [tabs/jobs-text.js](../../src/sections/portal/tabs/jobs-text.js) | 20 | Работы: текст запроса в цех с размерами отверстий | `shopText` |
| [tabs/jobs-tools.js](../../src/sections/portal/tabs/jobs-tools.js) | 32 | Инструмент для работ своими силами: название и требование к нему | `TOOLS` |
| [tabs/jobs-view.js](../../src/sections/portal/tabs/jobs-view.js) | 97 | Блок "Работы: цех или сам" в разделе "Закупка" | `showJobs`, `initJobs` |
| [tabs/jobs.js](../../src/sections/portal/tabs/jobs.js) | 39 | Работы: выбор "цех или сам" из Store и суммы | `ownKey`, `setOwn`, `pickOwn`, `inShop`, `ownWorks`, `shopLines`, `jobSums` |
| [tabs/price-box.js](../../src/sections/portal/tabs/price-box.js) | 51 | Раздел "Закупка": блок "Цены из файла" - разметка, выбор и перетаскивание файла, строка состояния | `drawHead`, `initBox` |
| [tabs/price-file.js](../../src/sections/portal/tabs/price-file.js) | 101 | Цены из загруженного файла прайса: хранение, источник цены для строки сметы, поиск по артикулу | `filePrice`, `fileSource`, `loaded`, `stamp`, `savePrices`, `dropPrices` |
| [tabs/price-load.js](../../src/sections/portal/tabs/price-load.js) | 150 | Раздел "Закупка": загрузка прайса файлом, проверка совпадений, перенос цен в смету | `syncPrice`, `initPriceLoad` |
| [tabs/price-view.js](../../src/sections/portal/tabs/price-view.js) | 84 | Загрузка прайса: разметка выбора колонок и таблицы сравнения цен | `columns`, `pairs` |
| [tabs/price-work.js](../../src/sections/portal/tabs/price-work.js) | 90 | Загруженный прайс до переноса в смету: строки файла, подобранные пары, отметки пользователя | `readFile`, `ownPrice`, `match`, `choose`, `picks` |
| [tabs/prices-more.js](../../src/sections/portal/tabs/prices-more.js) | 47 | Прайс Kronas для справки под сметой: замены, крепеж и работы, которых нет в смете | `MORE` |
| [tabs/prices.js](../../src/sections/portal/tabs/prices.js) | 122 | Цены Kronas по умолчанию, грн: прайс из price/prices.sqlite. Дата - дата прайса | `SEEN`, `PAGES`, `priceOf` |
| [tabs/rest-view.js](../../src/sections/portal/tabs/rest-view.js) | 72 | Остатки листов: разметка списка, применение остатка, чертеж остатка на листе | `place`, `KEEP`, `detail`, `row`, `numbers`, `orderText`, `mark` |
| [tabs/rest-why.js](../../src/sections/portal/tabs/rest-why.js) | 53 | Почему листов столько: расчет по площади и подтвержденный раскладкой перенос деталей на листы других плит | `why` |
| [tabs/rest.js](../../src/sections/portal/tabs/rest.js) | 134 | Остатки листов в разделе "Раскрой": список, выбор применения, отметки другой раскладки | `restMarks`, `rest`, `initRest` |
| [tabs/spec-data.js](../../src/sections/portal/tabs/spec-data.js) | 115 | Принятые решения и вопросы к проекту | `DEC`, `ASK` |
| [tabs/spec.js](../../src/sections/portal/tabs/spec.js) | 99 | Раздел "Детализация" | `spec` |
