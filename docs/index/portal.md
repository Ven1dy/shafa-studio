<!-- Файл собран командой npm run build, вручную не править -->

# src/sections/portal

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [accept/board.js](../../src/sections/portal/accept/board.js) | 57 | Приемка: сводка в разделе "Детализация" и текст замечаний для цеха | `board`, `initAcceptBoard` |
| [accept/card.js](../../src/sections/portal/accept/card.js) | 136 | Приемка: поля фактических размеров в карточке детали | `factCard`, `openFact`, `openNext`, `syncFact`, `forgetFact`, `initAcceptCard` |
| [accept/facts.js](../../src/sections/portal/accept/facts.js) | 43 | Приемка: запись фактических размеров каждой детали и подсчет проверенных | `factKey`, `readFact`, `writeFact`, `readAll`, `countFacts`, `partName` |
| [backup/areas.js](../../src/sections/portal/backup/areas.js) | 70 | Копия данных: записи всех проектов и каталога цен одним списком, ключ с приставкой проекта | `SHARED`, `keyOf`, `recordOf`, `withArea`, `split`, `byArea`, `idsIn`, `snapshot`, `removedBy`, `write` |
| [backup/data.js](../../src/sections/portal/backup/data.js) | 93 | Копия данных: формат файла, проверка записей, разница между записями портала и файла, виды записей | `makeFile`, `makeFull`, `fits`, `pick`, `renamed`, `readFile`, `changes`, `PRICES`, `inverse`, `kinds` |
| [backup/dialog.js](../../src/sections/portal/backup/dialog.js) | 146 | Копия данных: сохранение в файл, загрузка, возврат прежних данных. Кнопки - в "Детализации" и в списке проектов | `initBackup` |
| [backup/load.js](../../src/sections/portal/backup/load.js) | 86 | Копия данных: загрузка в портал | `recordFrom`, `intoProject`, `load`, `freeName`, `loadNew` |
| [backup/plan.js](../../src/sections/portal/backup/plan.js) | 76 | Копия данных: что загрузка сделает с каждым проектом и с каталогом цен | `SAME`, `plan`, `warnings` |
| [backup/read.js](../../src/sections/portal/backup/read.js) | 35 | Копия данных: чтение файла одного проекта или всех проектов с каталогом цен | `readCopy` |
| [backup/undo.js](../../src/sections/portal/backup/undo.js) | 85 | Копия данных: возврат записей, которые были до загрузки | `undoName`, `track`, `cancel` |
| [backup/view.js](../../src/sections/portal/backup/view.js) | 101 | Окно загрузки копии данных: из какого проекта файл, куда он загружается, что изменится | `records`, `show`, `mountBackup` |
| [base.js](../../src/sections/portal/base.js) | 8 | Общее для разделов: вкладки, список листов | `TABS`, `PAGES`, `SH` |
| [calc.js](../../src/sections/portal/calc.js) | 127 | Пересчет проекта и обновление всех разделов | `calc` |
| [catalog/bill.js](../../src/sections/portal/catalog/bill.js) | 43 | Смета, которую показывает портал: сохраненная у закрытого проекта, посчитанная у открытого | `BILL`, `savedBill`, `billLines`, `billSum`, `otherSum`, `origin` |
| [catalog/close.js](../../src/sections/portal/catalog/close.js) | 54 | Закрытие проекта с сохранением сметы и открытие снова | `closeWithBill`, `reopenWithReport` |
| [catalog/fix-box.js](../../src/sections/portal/catalog/fix-box.js) | 147 | Раздел "Закупка": дата цен проекта, обновление из каталога, закрытие проекта | `showFix`, `initFixBox` |
| [catalog/fix-input.js](../../src/sections/portal/catalog/fix-input.js) | 46 | Ввод цены в смете: запись с задержкой в тот проект, в котором цена введена | `pending`, `flush`, `typed` |
| [catalog/fix-list.js](../../src/sections/portal/catalog/fix-list.js) | 59 | Цены проекта, которые отличаются от каталога: товары сметы и остальные товары | `day`, `num`, `since`, `differs` |
| [catalog/fix-undo.js](../../src/sections/portal/catalog/fix-undo.js) | 40 | Отмена обновления цен проекта: прежние цены хранятся, пока открыта страница | `canUndo`, `forgetPast`, `refixWithUndo`, `undoLast` |
| [catalog/fix-view.js](../../src/sections/portal/catalog/fix-view.js) | 68 | Блок цен проекта в закупке: разметка таблицы изменений и кнопок | `CLOSING`, `fixView` |
| [catalog/goods.js](../../src/sections/portal/catalog/goods.js) | 77 | Товары каталога: все плиты, кромка, фурнитура и работы, для которых проекту нужна цена | `keyOfRow`, `keyOfPlate`, `keyOfEdge`, `pastKeys`, `goods`, `goodOf` |
| [catalog/load-box.js](../../src/sections/portal/catalog/load-box.js) | 50 | Каталог цен: блок "Цены из файла" - разметка, выбор и перетаскивание файла | `drawHead`, `initBox` |
| [catalog/load-view.js](../../src/sections/portal/catalog/load-view.js) | 83 | Загрузка прайса: разметка выбора колонок и таблицы сравнения цен | `columns`, `pairs` |
| [catalog/load-want.js](../../src/sections/portal/catalog/load-want.js) | 47 | Загрузка прайса: что искать в файле для товара каталога | `wants` |
| [catalog/load-work.js](../../src/sections/portal/catalog/load-work.js) | 119 | Загруженный прайс до переноса в каталог: строки файла, подобранные пары, отметки пользователя, запись цен | `readFile`, `match`, `choose`, `recheck`, `transfer` |
| [catalog/load.js](../../src/sections/portal/catalog/load.js) | 148 | Каталог цен: загрузка прайса файлом, проверка совпадений, перенос цен в каталог | `initPriceLoad` |
| [catalog/moved.js](../../src/sections/portal/catalog/moved.js) | 5 | Замены ключей товаров: по прежнему ключу читаются цены, записанные в проектах и в каталоге | `MOVED` |
| [catalog/page.js](../../src/sections/portal/catalog/page.js) | 49 | Страница "Каталог цен": заголовок, место для загрузки прайса, поиск, таблица товаров | `showCatalog`, `initCatalog` |
| [catalog/rates.js](../../src/sections/portal/catalog/rates.js) | 98 | Цена товара: сначала зафиксированная в проекте, затем из общего каталога | `ownRate`, `catalogPrice`, `setRate`, `fixed`, `rateOf`, `ensureFix`, `newer`, `refix`, `closeProject`, `reopenProject` |
| [catalog/row-edit.js](../../src/sections/portal/catalog/row-edit.js) | 73 | Ввод цены в каталоге: проверка, запись с задержкой, возврат цены прайса | `editing`, `initRowEdit` |
| [catalog/row.js](../../src/sections/portal/catalog/row.js) | 50 | Строка каталога цен: разметка, цена, источник цены | `rowHtml`, `markRow`, `drawRow` |
| [catalog/table.js](../../src/sections/portal/catalog/table.js) | 84 | Таблица каталога цен: группы товаров, поиск, отбор товаров без цены, сводка | `drawTable`, `resetKept`, `initTable` |
| [compare/cases.js](../../src/sections/portal/compare/cases.js) | 57 | Сравнение вариантов: сохраненные размеры и стоимость каждого варианта | `cases`, `keepCase`, `count` |
| [compare/view.js](../../src/sections/portal/compare/view.js) | 87 | Сравнение вариантов: таблица и кнопки в разделе "Закупка" | `compare`, `initCompare` |
| [export/excel-buy.js](../../src/sections/portal/export/excel-buy.js) | 80 | Книга Excel: листы "Смета" и "Прайс Kronas" | `buySheets` |
| [export/excel.js](../../src/sections/portal/export/excel.js) | 114 | Книга Excel | `book`, `xls`, `initExportExcel` |
| [export/file-name.js](../../src/sections/portal/export/file-name.js) | 41 | Имя выгружаемого файла и название проекта для подписей | `fileName`, `ownName` |
| [export/files.js](../../src/sections/portal/export/files.js) | 92 | CSV, JSON, DXF, 3D и текстовый список | `model3`, `initExportFiles` |
| [export/order-print.js](../../src/sections/portal/export/order-print.js) | 76 | Бланк заказа для печати: отдельная страница HTML с таблицами и картами деталей | `orderPage` |
| [export/order.js](../../src/sections/portal/export/order.js) | 114 | Заказ в цех: окно с проверкой и архив из книги Excel, бланка для печати и DXF | `initOrder` |
| [export/save.js](../../src/sections/portal/export/save.js) | 34 | Сохранение файла | `say`, `save` |
| [export/table.js](../../src/sections/portal/export/table.js) | 58 | Таблица деталировки | `table`, `loadExcel` |
| [fields.js](../../src/sections/portal/fields.js) | 68 | Поля размеров ниши: ввод, проверка, пересчет и запись | `takeFields`, `initFields` |
| [fittings/view.js](../../src/sections/portal/fittings/view.js) | 60 | Нагрузка на петли и направляющие: поля веса и таблица в разделе "Детализация" | `fittings`, `initFittings` |
| [index.js](../../src/sections/portal/index.js) | 74 | Страница портала: порядок запуска разделов | `initPortal` |
| [keep.js](../../src/sections/portal/keep.js) | 63 | Раскрой с кэшем. Если лист распилен по прежней раскладке, она сохраняется: отметка связана с координатами деталей | `nestOf`, `plain`, `nest`, `isFirst`, `recut`, `stale` |
| [links/follow.js](../../src/sections/portal/links/follow.js) | 123 | Переход по ссылке: проект, размеры, примерка цвета, место | `follow`, `initFollow` |
| [links/guest.js](../../src/sections/portal/links/guest.js) | 110 | Чужой вариант: из ссылки или из списка сравнения | `about`, `banner`, `notice`, `tab`, `tabGuest`, `good`, `keep`, `backHome`, `initGuest` |
| [links/link.js](../../src/sections/portal/links/link.js) | 84 | Ссылка и QR-код на текущее место | `share`, `initLink` |
| [links/part-card.js](../../src/sections/portal/links/part-card.js) | 133 | Карточка детали по QR-коду | `openCard`, `sheetOf`, `initPartCard` |
| [links/route.js](../../src/sections/portal/links/route.js) | 72 | Переход между разделами | `route`, `go`, `goThen`, `inModel`, `sw`, `initRoute` |
| [links/search-menu.js](../../src/sections/portal/links/search-menu.js) | 112 | Поиск: строки разделов, инструментов и файлов | `lobbyItems`, `menuItems` |
| [links/search.js](../../src/sections/portal/links/search.js) | 72 | Поиск: разделы, детали, листы, инструменты, фурнитура, вещи | `initSearch` |
| [marks.js](../../src/sections/portal/marks.js) | 74 | Отметки работ и ход выполнения | `kS`, `kPart`, `kV`, `kA`, `press`, `chapKey`, `progress` |
| [mix.js](../../src/sections/portal/mix.js) | 66 | Состав шкафа в настройках: запись, чтение, описание словами | `mixOf`, `packMix`, `unpackMix`, `readMix`, `mixRecord`, `saveMix`, `usual`, `mixText`, `mixLine` |
| [model/card-events.js](../../src/sections/portal/model/card-events.js) | 109 | Кнопки карточки детали и загрузка фото | `initModelCardEvents` |
| [model/card.js](../../src/sections/portal/model/card.js) | 23 | Карточка выбранной детали | `card` |
| [model/groups.js](../../src/sections/portal/model/groups.js) | 57 | Список групп деталей | `groups2`, `show3d`, `initModelGroups` |
| [model/tools.js](../../src/sections/portal/model/tools.js) | 129 | Панель инструментов 3D и клавиши | `say3`, `tools`, `picked`, `initModelTools` |
| [model/tryon.js](../../src/sections/portal/model/tryon.js) | 62 | Примерка декоров: наборы и цвета | `TRY`, `SETS`, `trio`, `tn`, `setOn`, `wear` |
| [offcut/change.js](../../src/sections/portal/offcut/change.js) | 26 | Изменение списка обрезков: предупреждение, если по показанному раскрою уже пилят, запись и пересчет | `lost`, `apply` |
| [offcut/list.js](../../src/sections/portal/offcut/list.js) | 15 | Свои обрезки в Store. У открытого чужого варианта (state.guest) они не применяются | `ownList`, `saveOwn`, `ownKey`, `piecesOf` |
| [offcut/result.js](../../src/sections/portal/offcut/result.js) | 85 | Свои обрезки: что они дают в раскрое и в смете | `summary`, `about` |
| [offcut/view.js](../../src/sections/portal/offcut/view.js) | 123 | Блок "Мои обрезки" в разделе "Раскрой": поля, список, итог, предупреждение | `offcuts`, `forgetOffcut`, `initOffcut` |
| [projects/card-menu.js](../../src/sections/portal/projects/card-menu.js) | 88 | Действия с карточками проектов: открыть, раскрыть меню, закрыть проект, открыть снова | `menuOf`, `say`, `initCardMenu` |
| [projects/card.js](../../src/sections/portal/projects/card.js) | 49 | Карточка проекта: размеры, ход работ, даты, заметка, меню | `sizesOf`, `card` |
| [projects/form-remove.js](../../src/sections/portal/projects/form-remove.js) | 68 | Вопрос перед удалением и перед закрытием проекта | `askRemove`, `askClose`, `askReopen`, `initRemove` |
| [projects/form.js](../../src/sections/portal/projects/form.js) | 76 | Диалог проекта: создание, название и заметка | `refusal`, `newProject`, `editProject`, `initForm` |
| [projects/leave.js](../../src/sections/portal/projects/leave.js) | 44 | Смена проекта: незаписанные правки прежнего проекта и сброс того, что относилось только к нему | `takeUnsaved`, `forgetProject` |
| [projects/list.js](../../src/sections/portal/projects/list.js) | 91 | Список проектов: чтение, создание, изменение, удаление, открытие | `LINKED`, `isLinked`, `today`, `projectOf`, `projects`, `current`, `saveProject`, `createProject`, `openProject`, `remembered`, `removeProject` |
| [projects/page.js](../../src/sections/portal/projects/page.js) | 115 | Страница "Проекты": список, создание, открытие; название проекта в шапке | `showProjects`, `initProjects` |
| [projects/switch.js](../../src/sections/portal/projects/switch.js) | 44 | Смена проекта: разделы прежнего проекта сбрасываются, расчет выполняется по записям нового | `fixPrices`, `initSwitch` |
| [sizes.js](../../src/sections/portal/sizes.js) | 119 | Размеры ниши и полки: чтение из Store, записи для Store, обновление разделов после записи | `DEF`, `PF`, `packS`, `inside`, `alike`, `dimsOf`, `shelvesOf`, `recordsOf`, `own`, `fromStore`, `tagsIn`, `initSizes` |
| [start.js](../../src/sections/portal/start.js) | 62 | Запуск портала | `initStart` |
| [state.js](../../src/sections/portal/state.js) | 17 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [stencil/dialog.js](../../src/sections/portal/stencil/dialog.js) | 106 | Шаблоны отверстий 1:1: окно выбора и печать | `showStencils`, `initStencils` |
| [stencil/drawing.js](../../src/sections/portal/stencil/drawing.js) | 107 | Шаблоны 1:1: рисунок SVG, единица viewBox равна одному миллиметру бумаги | `size`, `drawing`, `ruler` |
| [stencil/page.js](../../src/sections/portal/stencil/page.js) | 90 | Шаблоны 1:1: страницы А4 с рисунком, порядком работы и списком мест | `sheets` |
| [stencil/print.js](../../src/sections/portal/stencil/print.js) | 15 | Шаблоны 1:1: печать. Листы лежат в #st10P, класс st10-on на время печати скрывает остальную страницу | `clearPrint`, `printSheets` |
| [survey/dialog.js](../../src/sections/portal/survey/dialog.js) | 142 | Обмер ниши: окно, ввод замеров, пример, очистка | `showSurvey`, `openSurvey`, `initSurvey` |
| [survey/drawing.js](../../src/sections/portal/survey/drawing.js) | 92 | Обмер ниши: чертеж с точками. Ниша и шкаф в общем масштабе, отклонения стен увеличены | `ZOOM`, `drawNiche` |
| [survey/points.js](../../src/sections/portal/survey/points.js) | 74 | Обмер ниши: точки замера, поля ввода, пример | `KEYS`, `LEVEL`, `FLOOR`, `SIDES`, `DEMO`, `split`, `mark`, `fits`, `saved`, `makeForm`, `fillForm` |
| [survey/result.js](../../src/sections/portal/survey/result.js) | 41 | Обмер ниши: вывод результата и текст для копирования | `showResult`, `surveyText` |
| [tabs/build-steps.js](../../src/sections/portal/tabs/build-steps.js) | 97 | Пошаговая сборка: детали, фурнитура и инструмент каждого шага для окна мастерской | `initBuildButton` |
| [tabs/buy-list.js](../../src/sections/portal/tabs/buy-list.js) | 32 | Раздел "Закупка": строки с количеством и ценой по умолчанию | `buyList` |
| [tabs/buy.js](../../src/sections/portal/tabs/buy.js) | 138 | Раздел "Закупка" | `price`, `mon`, `source`, `buy`, `money`, `initBuy` |
| [tabs/cons.js](../../src/sections/portal/tabs/cons.js) | 114 | Состав шкафа: выбор числа ящиков, секций и дверей, влияние на детали и смету | `cons`, `initCons` |
| [tabs/cut.js](../../src/sections/portal/tabs/cut.js) | 77 | Раздел "Раскрой" | `drawSheet`, `initCut` |
| [tabs/decor-compare.js](../../src/sections/portal/tabs/decor-compare.js) | 32 | Сравнение плиты проекта с заменой: раскрой, цены, разница | `compare` |
| [tabs/decor-cost.js](../../src/sections/portal/tabs/decor-cost.js) | 28 | Стоимость варианта плиты и разница двух вариантов. Без обращения к странице | `variantCost`, `costDiff` |
| [tabs/decor-edges.js](../../src/sections/portal/tabs/decor-edges.js) | 70 | Кромка в тон плит каталога: цены Kronas из прайса, грн за метр, дата - SEEN в prices.js | `EDGES` |
| [tabs/decor-list.js](../../src/sections/portal/tabs/decor-list.js) | 74 | Каталог плит на замену: поиск декора и запись выбора в параметрах проекта | `DECORS`, `decor`, `decorOf`, `unpackM`, `packM` |
| [tabs/decor-look.js](../../src/sections/portal/tabs/decor-look.js) | 40 | Вид декора на странице: образцы, чертежи, картинка для примерки | `swatch`, `decorTint`, `useDecors` |
| [tabs/decor-row.js](../../src/sections/portal/tabs/decor-row.js) | 100 | Строка закупки для плиты и кромки: своя запись в Store и своя цена у каждого декора | `decorRow`, `priced`, `supplier` |
| [tabs/decor-solid.js](../../src/sections/portal/tabs/decor-solid.js) | 115 | Плиты на замену: однотонные декоры, цены Kronas из прайса, дата - SEEN в prices.js | `NO`, `SOLID` |
| [tabs/decor-text.js](../../src/sections/portal/tabs/decor-text.js) | 49 | Решения и вопросы о плитах с учетом замены декора | `plates`, `edgeAsk`, `hdfAsk` |
| [tabs/decor-view.js](../../src/sections/portal/tabs/decor-view.js) | 93 | Вывод сравнения материалов: список плит, таблица, итог | `money`, `card`, `total` |
| [tabs/decor-wood.js](../../src/sections/portal/tabs/decor-wood.js) | 75 | Плиты на замену: древесные декоры, цены Kronas из прайса, дата - SEEN в prices.js | `WOOD` |
| [tabs/decor.js](../../src/sections/portal/tabs/decor.js) | 121 | Раздел "Сравнение материалов" в закупке: выбор замены, таблица, замена в проекте | `decors`, `forgetPicks`, `openCompare`, `decorNote`, `initDecors` |
| [tabs/film-control.js](../../src/sections/portal/tabs/film-control.js) | 81 | Управление показом анимации: ползунок, щелчок по кадру, клавиши | `initFilmControl` |
| [tabs/film.js](../../src/sections/portal/tabs/film.js) | 137 | Раздел "Анимация" | `steps`, `initFilm` |
| [tabs/hardware.js](../../src/sections/portal/tabs/hardware.js) | 80 | Фурнитура: список с количеством и постоянными кодами | `hardware`, `renameOld` |
| [tabs/holes.js](../../src/sections/portal/tabs/holes.js) | 103 | Раздел "Отверстия" | `drawParts`, `xy`, `where`, `groups`, `drawPart`, `initHoles` |
| [tabs/jobs-calc.js](../../src/sections/portal/tabs/jobs-calc.js) | 57 | Работы: объем по видам, строки сметы для цеха, готовые наборы. Без доступа к странице | `JOB_ROWS`, `parseOwn`, `holeInShop`, `jobList`, `jobLines`, `PRESETS` |
| [tabs/jobs-holes.js](../../src/sections/portal/tabs/jobs-holes.js) | 95 | Виды сверления по крепежу: виды отверстий, выполнимость своими силами, инструмент | `HOLE_JOBS` |
| [tabs/jobs-kinds.js](../../src/sections/portal/tabs/jobs-kinds.js) | 77 | Виды работ: строка сметы, объем, выполнимость своими силами, инструмент | `JOBS`, `LEVEL` |
| [tabs/jobs-text.js](../../src/sections/portal/tabs/jobs-text.js) | 20 | Работы: текст запроса в цех с размерами отверстий | `shopText` |
| [tabs/jobs-tools.js](../../src/sections/portal/tabs/jobs-tools.js) | 32 | Инструмент для работ своими силами: название и требование к нему | `TOOLS` |
| [tabs/jobs-view.js](../../src/sections/portal/tabs/jobs-view.js) | 100 | Блок "Работы: цех или сам" в разделе "Закупка" | `showJobs`, `initJobs` |
| [tabs/jobs.js](../../src/sections/portal/tabs/jobs.js) | 51 | Работы: выбор "цех или сам" из Store и суммы | `ownKey`, `setOwn`, `pickOwn`, `inShop`, `ownWorks`, `shopLines`, `jobSums` |
| [tabs/price-box.js](../../src/sections/portal/tabs/price-box.js) | 43 | Раздел "Закупка": цены из файла, загруженного в проект до появления каталога, и их удаление | `syncPrice`, `initPriceBox` |
| [tabs/price-file.js](../../src/sections/portal/tabs/price-file.js) | 76 | Цены из файла, загруженного в проект до появления каталога: чтение, источник цены строки сметы, удаление | `filePrice`, `fileSource`, `loaded`, `stamp`, `dropPrices` |
| [tabs/prices-more.js](../../src/sections/portal/tabs/prices-more.js) | 47 | Прайс Kronas для справки под сметой: замены, крепеж и работы, которых нет в смете | `MORE` |
| [tabs/prices.js](../../src/sections/portal/tabs/prices.js) | 128 | Цены Kronas по умолчанию, грн: прайс из price/prices.sqlite. Дата - дата прайса | `SEEN`, `PAGES`, `priceOf` |
| [tabs/rest-view.js](../../src/sections/portal/tabs/rest-view.js) | 73 | Остатки листов: разметка списка, применение остатка, чертеж остатка на листе | `place`, `KEEP`, `detail`, `row`, `numbers`, `orderText`, `mark` |
| [tabs/rest-why.js](../../src/sections/portal/tabs/rest-why.js) | 53 | Почему листов столько: расчет по площади и подтвержденный раскладкой перенос деталей на листы других плит | `why` |
| [tabs/rest.js](../../src/sections/portal/tabs/rest.js) | 136 | Остатки листов в разделе "Раскрой": список, выбор применения, отметки другой раскладки | `restMarks`, `rest`, `initRest` |
| [tabs/spec-data.js](../../src/sections/portal/tabs/spec-data.js) | 115 | Принятые решения и вопросы к проекту | `DEC`, `ASK` |
| [tabs/spec.js](../../src/sections/portal/tabs/spec.js) | 101 | Раздел "Детализация" | `spec` |
| [where/data.js](../../src/sections/portal/where/data.js) | 60 | Записи о вещах: ключи в Store, разбор списка, поиск | `keyOf`, `split`, `merge`, `pack`, `records`, `lost`, `search`, `moved` |
| [where/found.js](../../src/sections/portal/where/found.js) | 32 | Вещи в общем поиске портала: выбор открывает 3D на месте вещи | `whereFound` |
| [where/html.js](../../src/sections/portal/where/html.js) | 42 | "Где что лежит": разметка списка мест, результатов поиска и записей без места | `listHtml`, `lostHtml` |
| [where/lost.js](../../src/sections/portal/where/lost.js) | 38 | "Где что лежит": записи без места - перенос, удаление, возврат | `forget`, `canUndo`, `initLost` |
| [where/panel.js](../../src/sections/portal/where/panel.js) | 133 | "Где что лежит": боковая панель, поиск вещи, выбор места, перенос записей | `showWhere`, `initWhere` |
| [where/text.js](../../src/sections/portal/where/text.js) | 84 | "Где что лежит": поле ввода вещей выбранного места и сохранение | `loading`, `save`, `takeText`, `showText`, `leave`, `focusText`, `initText` |
