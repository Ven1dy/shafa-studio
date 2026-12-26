<!-- Файл собран командой npm run build, вручную не править -->

# src/base/link

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [address.js](../../src/base/link/address.js) | 76 | Адрес: сборка и разбор ссылки | `web`, `code`, `key`, `url`, `parse` |
| [index.js](../../src/base/link/index.js) | 23 | Ссылки и QR-коды | `Link`, `initLink` |
| [offline.js](../../src/base/link/offline.js) | 31 | Работа без интернета: подключение sw.js | `saved`, `onSave`, `initOffline` |
| [qr-steps.js](../../src/base/link/qr-steps.js) | 110 | QR-код: данные, служебные области, выбор маски | `qrBytes`, `qrVersion`, `qrFill`, `qrCost` |
| [qr-tables.js](../../src/base/link/qr-tables.js) | 72 | QR-код: таблицы, коррекция ошибок, маски | `EC`, `raw`, `room`, `poly`, `rest`, `align`, `MASK` |
| [qr.js](../../src/base/link/qr.js) | 116 | QR-код: матрица и SVG | `qr`, `svg` |
