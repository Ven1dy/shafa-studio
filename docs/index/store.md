<!-- Файл собран командой npm run build, вручную не править -->

# src/base/store

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [index.js](../../src/base/store/index.js) | 137 | Хранение отметок, цен и размеров по проектам: база портала на claude.ai или localStorage браузера | `Store` |
| [local.js](../../src/base/store/local.js) | 86 | Записи в браузере: прежние записи первого проекта и записи, появившиеся вместе со списком проектов, лежат отдельно | `apply`, `load`, `save`, `watch` |
| [remote.js](../../src/base/store/remote.js) | 107 | База портала на claude.ai: очередь записи и получение изменений | `push`, `forget`, `listen` |
| [scope.js](../../src/base/store/scope.js) | 25 | Области хранилища: приставка ключа у записей каждого проекта и у общих записей | `FIRST`, `prefix`, `SHARED_PREFIX`, `isId`, `isKey`, `isNew`, `part` |
| [text.js](../../src/base/store/text.js) | 10 | Подписи о том, где хранятся отметки | `TEXT` |
