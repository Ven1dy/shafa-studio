/* Проверка правил из docs/RULES.md. Код выхода 1, если есть нарушения */
import fs from 'node:fs';
import prettier from 'prettier';
import { bundle } from './build.mjs';
import { makeIndex } from './index.mjs';
import { header, LEVELS, lines, list, pack, parse } from './source.mjs';

const LIMIT = 150;
/* Файлы данных, для которых предел строк не действует */
const LONG = ['src/three/film/steps.js'];
/* Имена window.*, которые разрешены: сторонние библиотеки, среда claude.ai, возможности браузера */
const WINDOW =
  /^(THREE|TEX|XLSX|claude|isSecureContext|speechSynthesis|AudioContext|OfflineAudioContext|webkitAudioContext|__\w+)$/;
/* Глобальные имена, доступные без импорта: браузер, JavaScript и скрипты из index.html */
const GLOBALS = new Set(
  `THREE TEX XLSX claude window document location navigator history localStorage sessionStorage performance
  matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio addEventListener removeEventListener
  dispatchEvent reportError requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval
  fetch FileReader print scrollTo URL Blob Image Event MouseEvent KeyboardEvent MutationObserver ResizeObserver
  IntersectionObserver AudioContext OfflineAudioContext webkitAudioContext speechSynthesis
  SpeechSynthesisUtterance TextEncoder TextDecoder Math Object Array Set Map WeakMap JSON String Number Boolean
  Date Error RegExp Promise Symbol Intl parseInt parseFloat isFinite isNaN Infinity NaN undefined Uint8Array
  Uint16Array Uint32Array Float32Array ArrayBuffer DataView`.split(/\s+/),
);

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
  for (const r of m.through)
    if (!GLOBALS.has(r.identifier.name))
      say(`${m.file}:${r.identifier.loc.start.line}`, `не определено имя ${r.identifier.name}`);
  for (const [, name] of m.text.matchAll(/\bwindow\.([A-Za-z_]\w*)/g))
    if (!WINDOW.test(name)) say(m.file, `window.${name}: используйте import`);
  const own = pack(m.file);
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

const files = list('src', '.js');
for (const f of files)
  if (pack(f).name === 'main' && f !== 'src/main.js') say(f, `файл вне пакета: src/<${LEVELS.join('|')}>/<пакет>/`);
await Promise.all([...files, ...list('src', '.css'), ...list('tools', '.mjs'), ...list('tests', '.js')].map(checkText));

const modules = files.map(parse),
  exported = new Set(modules.flatMap(m => m.exports.map(n => m.file + '#' + n))),
  used = new Set(modules.flatMap(m => m.imports.map(i => i.from + '#' + i.name)));
modules.forEach(m => checkModule(m, exported, used));

const same = (file, text) => fs.existsSync(file) && fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n') === text;
const index = makeIndex();
for (const file of list('docs/index', '.md')) if (!index[file]) say(file, 'пакета нет: выполните npm run build');
for (const [file, text] of Object.entries({ ...(await bundle()), ...index }))
  if (!same(file, text)) say(file, 'не соответствует исходникам: выполните npm run build');

/* Каждый файл страницы должен быть в списке FILES в sw.js, иначе он не откроется без интернета */
const sw = fs.readFileSync('sw.js', 'utf8');
for (const [, file] of fs
  .readFileSync('index.html', 'utf8')
  .matchAll(/<(?:script src|link rel="stylesheet" href)="([^"#:]+)"/g))
  if (!sw.includes(`'${file}'`)) say('sw.js', `нет файла ${file} в списке FILES`);

console.log(bad.length ? bad.join('\n') + `\nНарушений: ${bad.length}` : `Нарушений нет, модулей ${files.length}`);
process.exitCode = bad.length ? 1 : 0;
