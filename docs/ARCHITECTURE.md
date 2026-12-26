# Устройство проекта

## Папки

```
index.html, sw.js, manifest.webmanifest   страница; остаются в корне: GitHub Pages публикует корень ветки main,
                                          а sw.js обслуживает только свою папку и вложенные
src/        исходники: main.js, пакеты по уровням (base, core, view, three, sections), стили css
dist/       сборка: app.js, app.css
assets/     fonts/, icons/, textures/tex.js, thumb.png
vendor/     сторонние библиотеки
exports/    готовые файлы проекта: album.pdf, birki.pdf, film.mp4, model.json
docs/       документы, index/ - индекс исходников, images/ - картинки для README
tools/      сборка, индекс, проверка правил
tests/      тесты
```

## Файлы страницы

`index.html` загружает `vendor/three.min.js`, `vendor/OrbitControls.js`, `assets/textures/tex.js` (текстуры в base64, глобальное имя
`TEX`) и `dist/app.js`. SheetJS загружается при первом нажатии "Скачать Excel". Сервер и база данных не нужны.

```
src/main.js      -> esbuild -> dist/app.js
src/css/main.css -> esbuild -> dist/app.css
```

Последний `<script type="module">` в `index.html` - единственный код страницы вне `src`. На claude.ai он через
`claude.hot` запоминает значения полей ввода, которые изменил пользователь, и возвращает их после обновления страницы.
Без `claude.hot` скрипт только отслеживает ввод и на страницу не влияет. В сборку и в `npm run check` он не входит.

## Поток данных

```
размеры и состав (portal/sizes.js, portal/mix.js, адрес страницы, localStorage)
  -> WM.build   model/   список деталей с координатами
  -> WC.build   calc/    строки деталировки, отверстия, соединения, исполнения, ошибки
  -> WC.nest    calc/    листы раскроя с порядком резов
  -> WC.totals  calc/    отверстия, крепеж, кромка
  -> portal/calc.js передает результат разделам: Scene.set, Film.set, Album.set
```

Перед расчетом `portal/calc.js` передает параметр `M` (декоры плит, взятые в проект) в `WC.swap`: это единственное место,
где меняются свойства `WC.MAT` и `WC.EDGE`. `M` хранится, передается по ссылке и сравнивается так же, как размеры ниши.
Без `M` действуют исходные материалы из `model/materials.js`, их копия - `WC.HOME`.

Разделы читают результат и не меняют его. При изменении размера `portal/calc.js` выполняет расчет заново.

## Пакеты

Пакет - папка `src/<уровень>/<пакет>`. Пакет импортирует только свой уровень и уровни выше по таблице, это
контролирует `npm run check`. Далее в тексте пути указаны от папки уровня: `scene/state.js` - это
`src/three/scene/state.js`.

| Уровень | Папка | Пакеты | От чего зависят |
|---|---|---|---|
| Основа | `base/` | `lib`, `store`, `fx`, `photo`, `link` | от `lib` |
| Расчет | `core/` | `model`, `calc`, `verify`, `out`, `price` | от `lib` и друг от друга, без доступа к странице: выполняются в Node (проверка) |
| Вывод | `view/` | `mats`, `draw` | от расчета и основы |
| 3D | `three/` | `scene`, `movie`, `film`, `popup` | от вывода, расчета и основы (`lib`, `fx`, `photo`) |
| Разделы | `sections/` | `album`, `shop`, `side`, `portal` | от всех уровней выше |

Состав каждого пакета - в [index/README.md](index/README.md).

## Запуск

`main.js` вызывает `init...` пакетов в порядке `draw`, `popup`, `album`, `shop`, `side`, `link`, `portal`. Ошибка в
одном `init` выводится в консоль, остальные выполняются. Сцена
создается позже: `portal/calc.js` при первом расчете вызывает `Scene.init`, тот вызывает `scene/make.js`. Анимация создает
3D-сцену при первом показе раздела (`film/stage/make3d.js`), альбом собирает страницы при первом открытии.

`make()` в `scene`, `film` и `movie` вызывает `init` модулей в заданном порядке: рендер, материалы, управление, первый
расчет. `make()` в `scene` и `film` возвращает `null`, если WebGL недоступен, остальные разделы при этом работают.

## Кадры 3D

`scene/render/loop.js` запрашивает кадр только при изменении: `draw()` ставит один `requestAnimationFrame`, переходы
(`stepEffects`, `stepCamera`, `stepDoors`) возвращают `true`, если нужен следующий. Когда изменений нет,
`scene/render/quality.js` складывает кадры с разным положением света (`photo/`), любое изменение сбрасывает накопление.

`film/player.js` рисует кадр по времени `state.time`. Одно и то же время всегда дает один и тот же кадр: положение
деталей вычисляется заново, а не накапливается.

## Где что менять

| Задача | Файл |
|---|---|
| Размеры, состав корпуса, материалы | `model/build.js`, `model/body.js`, `model/front.js`, `model/room.js`, `model/materials.js` |
| Детали, которых нет на чертеже | `calc/added.js` |
| Состав шкафа: исходный состав, высоты полок вместо ящиков, места перегородок | `model/mix.js` |
| Допустимые сочетания ящиков, перегородок и дверей, причины отказа | `verify/mix.js` |
| Состав шкафа: выбор и разница с исходным, запись в `Store` | `portal/tabs/cons.js`, `portal/mix.js` |
| Допустимые высоты полок | `calc/shelf.js` |
| Отверстия и крепеж | `calc/drill*.js`, виды отверстий - `calc/kinds.js` |
| Раскрой: пропил, обрезка, порядок резов | `calc/constants.js`, `calc/nest.js`, укладка `calc/nest-pack.js`, последний лист `calc/nest-tail.js` |
| Остатки листов: применение, перенос деталей | `calc/spare.js`, `calc/nest-move.js`, вывод - `portal/tabs/rest*.js` |
| Прежняя раскладка для распиленных листов | `portal/keep.js`, `nestFirst` в `calc/nest.js` |
| Материалы и свет в 3D, комната, вещи | `mats/` |
| Инструмент 3D (рулетка, разрез, прогулка) | файл инструмента в `scene/tools/`, включение - `scene/tools/tools.js`, кнопка - `index.html` |
| Нагрузка на полки: расчет прогиба и вид в 3D | `verify/beam.js`, `verify/plate.js`, `verify/shelves.js`, `scene/load/` |
| Обмер ниши: расчет, чертеж и поля | `verify/survey.js`, `portal/survey/` |
| Нагрузка на петли и направляющие | `verify/fittings.js`, `portal/fittings/` |
| Копия данных: формат файла, окно загрузки | `portal/backup/` |
| Сравнение вариантов | `portal/compare/` |
| Приемка деталей: допуски, карточка, сводка | `verify/accept.js`, `portal/accept/` |
| Ракурсы и группы деталей | `scene/config.js` |
| Шаги сборки в анимации и альбоме | `film/steps.js` |
| Сцены и звук фильма | `movie/timeline.js`, `movie/frame/`, `movie/sound/` |
| Чертеж листа или карта отверстий | `draw/sheet.js`, `draw/part.js` |
| Страница альбома | `album/pages/`, порядок страниц - `album/pages/make.js` |
| Перелистывание, лупа, пометки, штампы | `album/book/`, `album/tools/lens.js`, `album/ink/`, `album/tools/stamps.js` |
| Фурнитура: список, количество, коды | `portal/tabs/hardware.js`. Код строки входит в ключи цен и отметок, у существующих строк его не менять |
| Решения и вопросы | `portal/tabs/spec-data.js` |
| Цены поставщика и прайс для справки | `portal/tabs/prices.js`, `portal/tabs/prices-more.js`, значения - из базы, [PRICES.md](PRICES.md) |
| Плиты на замену: названия, цены, артикулы, цвета | `portal/tabs/decor-solid.js`, `portal/tabs/decor-wood.js`, кромка в тон - `portal/tabs/decor-edges.js` |
| Сравнение материалов: расчет разницы и вывод | `portal/tabs/decor-cost.js`, `portal/tabs/decor-compare.js`, `portal/tabs/decor.js`, `portal/tabs/decor-view.js` |
| Замена материалов в проекте | `calc/swap.js`, вид в 3D - `mats/dress.js`, на чертежах - `portal/tabs/decor-look.js`, `draw/colors.js` |
| Цены из файла: чтение таблиц, колонки, сопоставление со сметой | `price/`, слова и виды товаров - `price/kinds.js`, `price/text.js`, правила совпадения - `price/judge.js` |
| Цены из файла: загрузка, таблица сравнения, хранение | `portal/tabs/price-load.js`, `portal/tabs/price-view.js`, `portal/tabs/price-file.js` |
| Список закупки и количество | `portal/tabs/buy-list.js`, вывод - `portal/tabs/buy.js` |
| Работы "цех или сам": виды, пояснения, инструмент | `portal/tabs/jobs-kinds.js`, `jobs-holes.js`, `jobs-tools.js`, суммы и наборы - `jobs-calc.js`, вывод - `jobs-view.js` |
| Новый раздел страницы | `TABS` в `portal/base.js`, `<main id="p-...">` в `index.html`, модуль в `portal/tabs/` |
| Формат ссылок и QR-код | `link/address.js`, `link/qr.js` |
| Файлы для станка, GLB, USDZ, Excel | `out/`, `portal/export/` |
| Заказ в цех: строки, стороны кромки, проверка перед выгрузкой | `out/order.js`, листы книги - `out/order-sheets.js` и `out/order-title.js` |
| Заказ в цех: окно, состав архива, бланк для печати | `portal/export/order.js`, `portal/export/order-print.js` |
| Стили | `css/`, порядок - `css/main.css` |

## Прочие файлы

| Файл | Назначение |
|---|---|
| `tools/build.mjs` | сборка |
| `tools/index.mjs` | индекс |
| `tools/check.mjs` | проверка правил |
| `tools/source.mjs` | разбор исходников для индекса и проверки |
| `tools/price.mjs` | команда `npm run price`: загрузка прайсов из `price/` в базу и поиск цен, описание - [PRICES.md](PRICES.md) |
| `tools/price-book.mjs`, `tools/price-db.mjs`, `tools/price-query.mjs` | чтение XLSX, таблицы SQLite и запись загрузок, запросы |
| `tests/calc.js` | расчет для ниш 1600, 1650 и 1700 мм, запись `exports/model.json` |
| `tests/files.js` | GLB, USDZ, DXF, ссылки, QR-код |
| `tests/order.js`, `tests/order-read.js` | заказ в цех для ниш 1600, 1650 и 1700 мм и трех других составов: книга Excel читается заново и сверяется с расчетом и DXF |
| `tests/nest.js`, `tests/nest-rest.js` | раскрой: резы насквозь, число листов не больше прежнего; остатки и перенос деталей. Общие функции - `tests/saw.js` |
| `tests/jobs.js` | работы: отверстия по видам, готовые наборы, сумма цеха и снятая сумма |
| `tests/decors.js` | замена материалов: разница в цене, раскрой под другой лист, ссылка, возврат |
| `tests/price.js`, `tests/price-rules.js` | прайс из файла: чтение, сопоставление, хранение; составленные примеры в `tests/price-made.js` |
| `tests/price-base.js` | база цен: загрузки на разные даты, цена на дату, поиск |
| `tests/verify.js` | обмер ниши, прогиб полок, нагрузка на фурнитуру, допуски приемки |
| `tests/mix.js`, `tests/checks.js` | состав шкафа: отпечаток исходного расчета, 1008 сочетаний ящиков, перегородок и дверей для четырех ниш |
| `tests/data.js` | копия данных, коды фурнитуры и замена прежних ключей |
| `sw.js` | копия страницы для работы без интернета |
