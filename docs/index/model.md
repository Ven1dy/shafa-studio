<!-- Файл собран командой npm run build, вручную не править -->

# src/core/model

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [body.js](../../src/core/model/body.js) | 90 | Детали модели: боковые модули с ящиками и задний модуль | `addSideModules`, `addBackModule` |
| [build.js](../../src/core/model/build.js) | 46 | Состав корпуса: список деталей с координатами для заданных размеров | `build` |
| [edges.js](../../src/core/model/edges.js) | 14 | Метраж кромки по видам | `edges` |
| [front.js](../../src/core/model/front.js) | 53 | Детали модели: фасады, фальшпанель и ее каркас | `addFronts`, `addFrontFrame` |
| [index.js](../../src/core/model/index.js) | 8 | Модель гардероба: единый источник размеров для 3D, деталировки и раскроя. Оси: x вдоль фасада (0 - левая стена), y вверх от пола, d вглубь ниши (0 - лицо фасадов, минус - в комнату). Все в мм, размеры готовые, с кромкой | `WM` |
| [materials.js](../../src/core/model/materials.js) | 45 | Материалы плит, кромки и исходные размеры шкафа | `T`, `MAT`, `EDGE`, `SH0`, `DEF` |
| [mix.js](../../src/core/model/mix.js) | 13 | Состав шкафа: ящики слева и справа, перегородки, двери | `MIX`, `LOW`, `wallsAt` |
| [room.js](../../src/core/model/room.js) | 86 | Детали модели: стеновая панель, тумба и покупные изделия | `addWallPanel`, `addNightstand`, `addExtras` |
| [rows.js](../../src/core/model/rows.js) | 32 | Сборка строк деталировки: одинаковые детали в одну строку | `listRows` |
