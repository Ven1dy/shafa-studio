<!-- Файл собран командой npm run build, вручную не править -->

# src/popup

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [build.js](../../src/popup/build.js) | 76 | Сцена объемной модели над альбомом | `PER`, `ez`, `build` |
| [draw.js](../../src/popup/draw.js) | 47 | Камера повторяет CSS-перспективу книги | `draw` |
| [index.js](../../src/popup/index.js) | 92 | Объемная модель над раскрытым альбомом | `Popup`, `initPopup` |
| [model.js](../../src/popup/model.js) | 104 | Детали и плавный переход к нужному виду | `set`, `ctx`, `dress`, `tick` |
| [pick.js](../../src/popup/pick.js) | 9 | Поиск детали под указателем | `V`, `Q`, `initPick` |
| [state.js](../../src/popup/state.js) | 6 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
