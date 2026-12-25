<!-- Файл собран командой npm run build, вручную не править -->

# src/view/mats

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [geometry.js](../../src/view/mats/geometry.js) | 106 | Геометрия деталей: наложение рисунка, скругления, тени | `uv`, `geo`, `round`, `strip`, `blob` |
| [images.js](../../src/view/mats/images.js) | 23 | Загрузка текстур и рисование на canvas | `got`, `TILE`, `img`, `canvas` |
| [index.js](../../src/view/mats/index.js) | 18 | Общие материалы, свет и комната для 3D-модели и анимации сборки | `Mats` |
| [light.js](../../src/view/mats/light.js) | 60 | Свет сцены и отражения | `reflections`, `setup` |
| [materials.js](../../src/view/mats/materials.js) | 83 | Материалы three.js и отражения комнаты | `make` |
| [room.js](../../src/view/mats/room.js) | 119 | Комната по фото: стены, пол, потолок, мебель | `room` |
| [things.js](../../src/view/mats/things.js) | 78 | Вещи внутри шкафа | `things` |
