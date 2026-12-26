<!-- Файл собран командой npm run build, вручную не править -->

# src/core/out

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [cnc.js](../../src/core/out/cnc.js) | 146 | DXF деталей и листов для станка | `thick`, `layer`, `outline`, `part`, `sheet`, `faces`, `partFile`, `cnc` |
| [dxf.js](../../src/core/out/dxf.js) | 112 | DXF R12: LINE, CIRCLE, POLYLINE, TEXT | `dxf` |
| [glb-pack.js](../../src/core/out/glb-pack.js) | 57 | GLB: движение дверей и запись файла | `glbMotion`, `glbPack` |
| [glb.js](../../src/core/out/glb.js) | 140 | Модель GLB | `glb` |
| [index.js](../../src/core/out/index.js) | 25 | Выгрузка файлов: DXF, GLB, USDZ, ZIP, заказ в цех | `Out` |
| [model3.js](../../src/core/out/model3.js) | 130 | Сетки, материалы и движение для 3D-файлов | `END`, `phase`, `parts3`, `MATS`, `matName`, `TT`, `gname` |
| [order-sheets.js](../../src/core/out/order-sheets.js) | 105 | Листы книги заказа: титул, детали, присадка, вырезы, раскрой | `orderSheets` |
| [order-title.js](../../src/core/out/order-title.js) | 147 | Титул заказа: правила чтения размеров, схема сторон, плиты, кромка, состав работ, вопросы | `edge`, `title` |
| [order.js](../../src/core/out/order.js) | 94 | Заказ в цех: строки раскроя, кромка по сторонам, отверстия, вырезы и проверка перед выгрузкой | `order`, `orderCheck` |
| [units.js](../../src/core/out/units.js) | 5 | Округление и кодировка для файлов | `utf`, `r2`, `r5` |
| [usdz.js](../../src/core/out/usdz.js) | 48 | Модель USDZ | `usdz` |
| [zip.js](../../src/core/out/zip.js) | 122 | ZIP без сжатия | `crc`, `zip` |
