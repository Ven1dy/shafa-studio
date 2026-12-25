<!-- Файл собран командой npm run build, вручную не править -->

# src/out

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [cnc.js](../../src/out/cnc.js) | 135 | DXF деталей и листов для станка | `layer`, `outline`, `part`, `sheet`, `cnc` |
| [dxf.js](../../src/out/dxf.js) | 107 | DXF R12: LINE, CIRCLE, POLYLINE, TEXT | `dxf` |
| [glb-pack.js](../../src/out/glb-pack.js) | 52 | GLB: движение дверей и запись файла | `glbMotion`, `glbPack` |
| [glb.js](../../src/out/glb.js) | 108 | Модель GLB | `glb` |
| [index.js](../../src/out/index.js) | 8 | Выгрузка файлов: DXF, GLB, USDZ, ZIP | `Out` |
| [model3.js](../../src/out/model3.js) | 125 | Сетки, материалы и движение для 3D-файлов | `END`, `phase`, `parts3`, `MATS`, `NM`, `TT`, `gname` |
| [units.js](../../src/out/units.js) | 5 | Округление и кодировка для файлов | `utf`, `r2`, `r5` |
| [usdz.js](../../src/out/usdz.js) | 48 | Модель USDZ | `usdz` |
| [zip.js](../../src/out/zip.js) | 102 | ZIP без сжатия | `crc`, `zip` |
