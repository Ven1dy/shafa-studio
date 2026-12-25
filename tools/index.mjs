/* Индекс проекта: docs/index/README.md (пакеты) и по файлу на пакет (файлы, назначение, экспорты) */
import fs from 'node:fs';
import { header, lines, list, pack, parse } from './source.mjs';

const DIR = 'docs/index/',
  NOTE = '<!-- Файл собран командой npm run build, вручную не править -->\n\n';

const cell = s => s.replaceAll('|', '\\|');

function page(name, files) {
  const css = name === 'css',
    { dir } = pack(files[0]),
    rows = files.map(f => {
      const text = fs.readFileSync(f, 'utf8'),
        n = f.slice(dir.length),
        exp = css
          ? ''
          : ` ${parse(f)
              .exports.map(x => '`' + x + '`')
              .join(', ')} |`;
      return `| [${n}](../../${f}) | ${lines(text)} | ${cell(header(text))} |${exp}`;
    });
  return (
    `${NOTE}# ${dir.slice(0, -1)}\n\n` +
    `| Файл | Строк | Назначение |${css ? '' : ' Экспорт |'}\n|---|---|---|${css ? '' : '---|'}\n${rows.join('\n')}\n`
  );
}

/* Содержимое индекса: { путь: текст } */
export function makeIndex() {
  const files = [...list('src', '.js'), ...list('src', '.css')],
    packs = new Map();
  for (const f of files) packs.set(pack(f).name, [...(packs.get(pack(f).name) || []), f]);
  const out = {},
    rows = [];
  /* Порядок строк - по папкам: пакеты одного уровня стоят рядом */
  const place = ([, l]) => pack(l[0]).dir;
  for (const [name, l] of [...packs].sort((a, b) => (place(a) < place(b) ? -1 : 1))) {
    const { dir } = pack(l[0]),
      main = l.find(f => /^(index\.js|main\.js|main\.css)$/.test(f.slice(dir.length))) || l[0],
      sum = l.reduce((a, f) => a + lines(fs.readFileSync(f, 'utf8')), 0);
    out[`${DIR}${name}.md`] = page(name, l);
    const about = { css: 'Стили по разделам', lib: 'Общие функции без привязки к разделу' }[name];
    rows.push(
      `| [${name}](${name}.md) | \`${dir}\` | ${l.length} | ${sum} | ${cell(about || header(fs.readFileSync(main, 'utf8')))} |`,
    );
  }
  out[`${DIR}README.md`] =
    `${NOTE}# Индекс исходников\n\nПакет - папка \`src/<уровень>/<пакет>\`. Страница пакета содержит назначение и экспорты каждого файла.\n\n` +
    `| Пакет | Папка | Файлов | Строк | Назначение |\n|---|---|---|---|---|\n${rows.join('\n')}\n`;
  return out;
}

/* Записывает индекс и удаляет страницы пакетов, которых больше нет. Возвращает число страниц */
export function writeIndex() {
  const out = makeIndex();
  fs.mkdirSync(DIR, { recursive: true });
  for (const f of list(DIR, '.md')) if (!out[f]) fs.rmSync(f);
  for (const [f, text] of Object.entries(out)) fs.writeFileSync(f, text);
  return Object.keys(out).length;
}
