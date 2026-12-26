<!-- Файл собран командой npm run build, вручную не править -->

# src/three/popup

| Файл | Строк | Назначение | Экспорт |
|---|---|---|---|
| [build.js](../../src/three/popup/build.js) | 102 | Сцена объемной модели над альбомом | `PER`, `ez`, `build` |
| [draw.js](../../src/three/popup/draw.js) | 47 | Камера повторяет CSS-перспективу книги | `draw` |
| [index.js](../../src/three/popup/index.js) | 92 | Объемная модель над раскрытым альбомом | `Popup`, `initPopup` |
| [model.js](../../src/three/popup/model.js) | 105 | Детали и плавный переход к нужному виду | `set`, `ctx`, `dress`, `tick` |
| [pick.js](../../src/three/popup/pick.js) | 9 | Поиск детали под указателем | `V`, `Q`, `initPick` |
| [state.js](../../src/three/popup/state.js) | 6 | Общее изменяемое состояние пакета: поля, которые меняют несколько файлов | `state` |
