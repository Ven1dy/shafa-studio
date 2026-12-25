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

## Поток данных

```
размеры (portal/sizes.js, адрес страницы, localStorage)
  -> WM.build   model/   список деталей с координатами
  -> WC.build   calc/    строки деталировки, отверстия, соединения, исполнения, ошибки
  -> WC.nest    calc/    листы раскроя с порядком резов
  -> WC.totals  calc/    отверстия, крепеж, кромка
  -> portal/calc.js передает результат разделам: Scene.set, Film.set, Album.set
```

Разделы читают результат и не меняют его. При изменении размера `portal/calc.js` выполняет расчет заново.

## Пакеты

Пакет - папка `src/<уровень>/<пакет>`. Пакет импортирует только свой уровень и уровни выше по таблице, это
контролирует `npm run check`. Далее в тексте пути указаны от папки уровня: `scene/state.js` - это
`src/three/scene/state.js`.

| Уровень | Папка | Пакеты | От чего зависят |
|---|---|---|---|
| Основа | `base/` | `lib`, `store`, `fx`, `photo`, `link` | от `lib` |
| Расчет | `core/` | `model`, `calc`, `verify`, `out` | от `lib` и друг от друга, без доступа к странице: выполняются в Node |
| Вывод | `view/` | `mats`, `draw` | от расчета и основы |
| 3D | `three/` | `scene`, `movie`, `film`, `popup` | от вывода и расчета |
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
| Допустимые высоты полок | `calc/shelf.js` |
| Отверстия и крепеж | `calc/drill*.js`, виды отверстий - `calc/kinds.js` |
| Раскрой: пропил, обрезка, порядок резов | `calc/constants.js`, `calc/nest.js` |
| Материалы и свет в 3D, комната, вещи | `mats/` |
| Инструмент 3D (рулетка, разрез, прогулка) | файл инструмента в `scene/tools/`, включение - `scene/tools/tools.js`, кнопка - `index.html` |
| Нагрузка на полки: расчет прогиба и вид в 3D | `verify/beam.js`, `verify/plate.js`, `verify/shelves.js`, `scene/load/` |
| Обмер ниши: расчет, чертеж и поля | `verify/survey.js`, `portal/survey/` |
| Приемка деталей: допуски, карточка, сводка | `verify/accept.js`, `portal/accept/` |
| Ракурсы и группы деталей | `scene/config.js` |
| Шаги сборки в анимации и альбоме | `film/steps.js` |
| Сцены и звук фильма | `movie/timeline.js`, `movie/frame/`, `movie/sound/` |
| Чертеж листа или карта отверстий | `draw/sheet.js`, `draw/part.js` |
| Страница альбома | `album/pages/`, порядок страниц - `album/pages/make.js` |
| Перелистывание, лупа, пометки, штампы | `album/book/`, `album/tools/lens.js`, `album/ink/`, `album/tools/stamps.js` |
| Фурнитура, решения, вопросы | `portal/tabs/spec-data.js` |
| Цены поставщика и прайс для справки | `portal/tabs/prices.js` |
| Список закупки и количество | `portal/tabs/buy-list.js`, вывод - `portal/tabs/buy.js` |
| Новый раздел страницы | `TABS` в `portal/base.js`, `<main id="p-...">` в `index.html`, модуль в `portal/tabs/` |
| Формат ссылок и QR-код | `link/address.js`, `link/qr.js` |
| Файлы для станка, GLB, USDZ, Excel | `out/`, `portal/export/` |
| Стили | `css/`, порядок - `css/main.css` |

## Прочие файлы

| Файл | Назначение |
|---|---|
| `tools/build.mjs` | сборка |
| `tools/index.mjs` | индекс |
| `tools/check.mjs` | проверка правил |
| `tools/source.mjs` | разбор исходников для индекса и проверки |
| `tests/calc.js` | расчет для ниш 1600, 1650 и 1700 мм, запись `exports/model.json` |
| `tests/files.js` | GLB, USDZ, DXF, ссылки, QR-код |
| `tests/verify.js` | обмер ниши, прогиб полок, допуски приемки |
| `sw.js` | копия страницы для работы без интернета |
