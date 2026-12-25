<!-- Файл собран командой npm run build, вручную не править -->

# src/draw

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [colors.js](../../src/draw/colors.js) | 25 | Цвета отверстий и подписей на чертежах | `GR`, `col`, `ink`, `fill` |
| [index.js](../../src/draw/index.js) | 12 | Чертежи SVG: лист раскроя и карта отверстий. Все в миллиметрах, масштаб задает viewBox | `Draw`, `initDraw` |
| [part.js](../../src/draw/part.js) | 96 | Карта отверстий детали | `part` |
| [pattern.js](../../src/draw/pattern.js) | 18 | Рисунок дуба для SVG | `initPattern` |
| [sheet.js](../../src/draw/sheet.js) | 33 | Чертеж листа раскроя | `sheet` |
