<!-- Файл собран командой npm run build, вручную не править -->

# src/view/draw

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [colors.js](../../src/view/draw/colors.js) | 41 | Цвета отверстий и подписей на чертежах | `GR`, `col`, `ink`, `fill`, `pale` |
| [index.js](../../src/view/draw/index.js) | 12 | Чертежи SVG: лист раскроя и карта отверстий. Все в миллиметрах, масштаб задает viewBox | `Draw`, `initDraw` |
| [part-axes.js](../../src/view/draw/part-axes.js) | 43 | Карта отверстий: координаты отверстий на осях длины и ширины | `axes` |
| [part.js](../../src/view/draw/part.js) | 93 | Карта отверстий детали | `part` |
| [pattern.js](../../src/view/draw/pattern.js) | 18 | Рисунок дуба для SVG | `initPattern` |
| [sheet.js](../../src/view/draw/sheet.js) | 33 | Чертеж листа раскроя | `sheet` |
