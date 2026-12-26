/* Проверка правил из docs/RULES.md. Код выхода 1, если есть нарушения */
import fs from 'node:fs';
import prettier from 'prettier';
import { bundle } from './build.mjs';
import { makeIndex } from './index.mjs';
import { functions, header, LEVELS, lines, list, pack, parse } from './source.mjs';

const LIMIT = 150;
/* Предел строк функции. Вложенные функции входят в размер внешней */
const FUNCTION = 60;
/* Файлы данных, для которых пределы строк не действуют */
const LONG = ['src/three/film/steps.js'];
/* Имя папки и файла в src: строчные латинские буквы, цифры и дефис */
const NAME = /^src(\/[a-z][a-z0-9]*(-[a-z0-9]+)*)+\.(js|css)$/;
/* Имена window.*, которые разрешены: сторонние библиотеки, среда claude.ai, возможности браузера */
const WINDOW =
  /^(THREE|TEX|XLSX|claude|isSecureContext|speechSynthesis|AudioContext|OfflineAudioContext|webkitAudioContext|__\w+)$/;
/* Имена JavaScript, доступные без импорта и в браузере, и в Node. Уровень core использует только их */
const PLAIN = `TextEncoder TextDecoder Math Object Array Set Map WeakMap JSON String Number Boolean Date Error RegExp
  Promise Symbol Intl parseInt parseFloat isFinite isNaN Infinity NaN undefined Uint8Array Uint16Array Uint32Array
  Float32Array ArrayBuffer DataView`.split(/\s+/);
/* Имена страницы: браузер и скрипты из index.html */
const PAGE = `THREE TEX XLSX claude window document location navigator history localStorage sessionStorage performance
  matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio addEventListener removeEventListener
  dispatchEvent reportError requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval
  fetch FileReader print scrollTo URL Blob Image Event MouseEvent KeyboardEvent MutationObserver ResizeObserver
  IntersectionObserver AudioContext OfflineAudioContext webkitAudioContext speechSynthesis
  SpeechSynthesisUtterance`.split(/\s+/);
const GLOBALS = { core: new Set(PLAIN), page: new Set([...PLAIN, ...PAGE]) };
/* Файлы страницы, которые не нужны без интернета: картинка для списка страниц на claude.ai */
const ONLINE = ['assets/thumb.png'];

/* Из чужого пакета импортируется index.js или файл без зависимостей из этого списка */
const OPEN =
  /^src\/(base\/lib\/.+|[^/]+\/[^/]+\/index\.js|view\/draw\/colors\.js|core\/calc\/constants\.js|base\/fx\/math\.js)$/;

const bad = [];
const say = (file, text) => bad.push(`${file}: ${text}`);

async function checkText(file) {
  const text = fs.readFileSync(file, 'utf8');
  if (lines(text) > LIMIT && !LONG.includes(file)) say(file, `строк ${lines(text)}, предел ${LIMIT}`);
  if (!header(text)) say(file, 'нет комментария с назначением в первой строке');
  if (/[\u2013\u2014\u0451\u0401]/.test(text)) say(file, 'длинное тире или буква "е" с точками');
  const options = { ...(await prettier.resolveConfig(file)), filepath: file };
  if (!(await prettier.check(text, options))) say(file, 'формат: выполните npm run format');
}

function checkModule(m, exported, used) {
  const own = pack(m.file),
    core = own.level === 'core';
  for (const r of m.through)
    if (!GLOBALS[core ? 'core' : 'page'].has(r.identifier.name))
      say(
        `${m.file}:${r.identifier.loc.start.line}`,
        GLOBALS.page.has(r.identifier.name)
          ? `имя страницы ${r.identifier.name} в уровне core: он выполняется в Node`
          : `не определено имя ${r.identifier.name}`,
      );
  if (!LONG.includes(m.file))
    for (const f of functions(m.ast))
      if (f.size > FUNCTION) say(`${m.file}:${f.line}`, `функция ${f.name}: строк ${f.size}, предел ${FUNCTION}`);
  for (const [, name] of m.text.matchAll(/\bwindow\.([A-Za-z_]\w*)/g))
    if (!WINDOW.test(name)) say(m.file, `window.${name}: используйте import`);
  for (const { from } of m.imports) {
    const other = pack(from);
    if (other.dir !== own.dir && !OPEN.test(from)) say(m.file, `импорт ${from}: используйте index.js`);
    if (own.level && LEVELS.indexOf(other.level) > LEVELS.indexOf(own.level))
      say(m.file, `импорт ${from}: уровень ${other.level} выше уровня ${own.level}`);
  }
  for (const { from, name } of m.imports)
    if (!exported.has(from + '#' + name)) say(m.file, `нет экспорта ${name} в ${from}`);
  for (const v of m.vars) {
    const imported = v.defs[0]?.type === 'ImportBinding',
      read = v.references.some(r => r.isRead());
    if (imported && v.references.some(r => r.isWrite())) say(m.file, `запись в импортированное имя ${v.name}`);
    if (v.defs.length && !read && !m.exports.includes(v.name)) say(m.file, `не используется ${v.name}`);
  }
  for (const n of m.exports) if (!used.has(m.file + '#' + n)) say(m.file, `лишний export у ${n}`);
}

const files = list('src', '.js'),
  styles = list('src', '.css');
for (const f of files)
  if (pack(f).name === 'main' && f !== 'src/main.js') say(f, `файл вне пакета: src/<${LEVELS.join('|')}>/<пакет>/`);
for (const f of [...files, ...styles]) if (!NAME.test(f)) say(f, 'имя: только строчные буквы, цифры и дефис');
for (const f of styles)
  if (f.split('/').length !== 4 && f !== 'src/css/main.css') say(f, 'стиль вне папки раздела: src/css/<раздел>/');
await Promise.all([...files, ...styles, ...list('tools', '.mjs'), ...list('tests', '.js')].map(checkText));

const modules = files.map(parse),
  exported = new Set(modules.flatMap(m => m.exports.map(n => m.file + '#' + n))),
  used = new Set(modules.flatMap(m => m.imports.map(i => i.from + '#' + i.name)));
modules.forEach(m => checkModule(m, exported, used));

const same = (file, text) => fs.existsSync(file) && fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === text;
const index = makeIndex();
for (const file of list('docs/index', '.md')) if (!index[file]) say(file, 'пакета нет: выполните npm run build');
for (const [file, text] of Object.entries({ ...(await bundle()), ...index }))
  if (!same(file, text)) say(file, 'не соответствует исходникам: выполните npm run build');

/* Цвет, записанный в нескольких файлах стилей, должен быть переменной в base/theme.css */
const colors = new Map();
for (const f of styles.filter(f => f !== 'src/css/base/theme.css'))
  for (const [, value] of fs.readFileSync(f, 'utf8').matchAll(/[\w-]+\s*:\s*([^;{}]+);/g))
    for (const [c] of value.replace(/url\([^)]*\)/g, '').matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\([^)]*\)/gi)) {
      const key = c.toLowerCase().replace(/\s/g, '');
      colors.set(key, (colors.get(key) || new Set()).add(f));
    }
for (const [c, where] of colors)
  if (where.size > 1) say([...where].join(', '), `цвет ${c} в ${where.size} файлах: нужна переменная в base/theme.css`);

/* Каждый файл страницы должен быть в списке FILES в sw.js, иначе он не откроется без интернета */
const cached = [
    ...fs
      .readFileSync('sw.js', 'utf8')
      .match(/FILES = \[(.*?)\]/s)[1]
      .matchAll(/'([^']+)'/g),
  ].map(m => m[1]),
  page = ['index.html', 'manifest.webmanifest', ...files, ...styles].map(f => fs.readFileSync(f, 'utf8')).join('\n'),
  needed = new Set(page.match(/\b(?:assets|vendor|dist)\/[\w./-]+\.\w+/g));
for (const file of needed) {
  if (!fs.existsSync(file)) say(file, 'файла нет, а страница на него ссылается');
  else if (!cached.includes(file) && !ONLINE.includes(file)) say('sw.js', `нет файла ${file} в списке FILES`);
}
for (const file of cached)
  if (file !== './' && !fs.existsSync(file)) say('sw.js', `в списке FILES есть ${file}, а файла нет`);

console.log(bad.length ? bad.join('\n') + `\nНарушений: ${bad.length}` : `Нарушений нет, модулей ${files.length}`);
process.exitCode = bad.length ? 1 : 0;
