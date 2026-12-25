<!-- Файл собран командой npm run build, вручную не править -->

# src/shop

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [find.js](../../src/shop/find.js) | 94 | Поиск по порталу | `initFind` |
| [index.js](../../src/shop/index.js) | 18 | Режим цеха и поиск | `Shop`, `initShop` |
| [mode.js](../../src/shop/mode.js) | 97 | Режим цеха: экран текущего реза | `key`, `D`, `save`, `tell`, `draw` |
| [plan.js](../../src/shop/plan.js) | 39 | Порядок резов для пилы: какая деталь отделяется каждым резом | `plan` |
| [state.js](../../src/shop/state.js) | 11 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
| [steps.js](../../src/shop/steps.js) | 79 | Режим цеха: переход по резам | `open`, `initSteps` |
