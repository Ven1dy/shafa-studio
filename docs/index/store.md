<!-- Файл собран командой npm run build, вручную не править -->

# src/base/store

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [index.js](../../src/base/store/index.js) | 151 | Хранение отметок, цен и размеров по проектам: база портала на claude.ai или localStorage браузера | `Store` |
| [remote.js](../../src/base/store/remote.js) | 60 | База портала на claude.ai: очередь записи и получение изменений | `push`, `forget`, `listen` |
| [scope.js](../../src/base/store/scope.js) | 19 | Области хранилища: приставка ключа у записей каждого проекта и у общих записей | `FIRST`, `prefix`, `SHARED_PREFIX`, `isId`, `part` |
| [text.js](../../src/base/store/text.js) | 9 | Подписи о том, где хранятся отметки | `TEXT` |
