<!-- Файл собран командой npm run build, вручную не править -->

# src/core/out

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [cnc.js](../../src/core/out/cnc.js) | 135 | DXF деталей и листов для станка | `layer`, `outline`, `part`, `sheet`, `cnc` |
| [dxf.js](../../src/core/out/dxf.js) | 107 | DXF R12: LINE, CIRCLE, POLYLINE, TEXT | `dxf` |
| [glb-pack.js](../../src/core/out/glb-pack.js) | 52 | GLB: движение дверей и запись файла | `glbMotion`, `glbPack` |
| [glb.js](../../src/core/out/glb.js) | 108 | Модель GLB | `glb` |
| [index.js](../../src/core/out/index.js) | 8 | Выгрузка файлов: DXF, GLB, USDZ, ZIP | `Out` |
| [model3.js](../../src/core/out/model3.js) | 125 | Сетки, материалы и движение для 3D-файлов | `END`, `phase`, `parts3`, `MATS`, `NM`, `TT`, `gname` |
| [units.js](../../src/core/out/units.js) | 5 | Округление и кодировка для файлов | `utf`, `r2`, `r5` |
| [usdz.js](../../src/core/out/usdz.js) | 48 | Модель USDZ | `usdz` |
| [zip.js](../../src/core/out/zip.js) | 102 | ZIP без сжатия | `crc`, `zip` |
