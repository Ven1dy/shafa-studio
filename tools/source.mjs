/* Чтение исходников: список файлов, заголовок, экспорты, импорты, области видимости */
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import { analyze } from 'eslint-scope';

/* Все файлы папки с данным расширением, пути через "/" */
export function list(dir, ext) {
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter(e => e.isFile() && e.name.endsWith(ext))
    .map(e => path.join(e.parentPath, e.name).replaceAll('\\', '/'))
    .sort();
}

/* Уровни src снизу вверх: пакет импортирует только свой уровень и уровни левее */
export const LEVELS = ['base', 'core', 'view', 'three', 'sections'];

/* Пакет файла: { level, name, dir }. src/<уровень>/<пакет>/..., стили - пакет css, файлы прямо в src - пакет main */
export function pack(file) {
  const [, level, name, inner] = file.split('/');
  if (LEVELS.includes(level) && inner) return { level, name, dir: `src/${level}/${name}/` };
  return level === 'css' ? { level: '', name: 'css', dir: 'src/css/' } : { level: '', name: 'main', dir: 'src/' };
}

export const lines = text => text.split('\n').length - 1;

/* Комментарий в первой строке файла: он попадает в индекс как назначение */
export const header = text => (/^\/\* (.+?) \*\/\n/.exec(text) || [])[1] || '';

const names = p =>
  p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap(q => names(q.value)) : [];

/* Все функции узла с числом строк: [{ name, line, size }]. Вложенная функция входит в размер внешней */
export function functions(node, out = []) {
  if (/Function/.test(node.type)) {
    const { start, end } = node.loc;
    out.push({ name: node.id?.name || 'без имени', line: start.line, size: end.line - start.line + 1 });
  }
  for (const v of Object.values(node))
    for (const x of Array.isArray(v) ? v : [v]) if (x && typeof x.type === 'string') functions(x, out);
  return out;
}

/* { file, text, ast, exports: [имя], imports: [{ from, name }], through: внешние имена, vars: переменные модуля } */
export function parse(file) {
  const text = fs.readFileSync(file, 'utf8'),
    ast = acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'module', ranges: true, locations: true }),
    scopes = analyze(ast, { ecmaVersion: 2022, sourceType: 'module' }),
    out = {
      file,
      text,
      ast,
      exports: [],
      imports: [],
      through: scopes.globalScope.through,
      vars: scopes.scopes[1].variables,
    };
  for (const n of ast.body) {
    if (n.type === 'ExportNamedDeclaration' && n.declaration) {
      const d = n.declaration;
      out.exports.push(...(d.id ? [d.id.name] : d.declarations.flatMap(q => names(q.id))));
    }
    if (n.type === 'ImportDeclaration') {
      const from = path.posix.join(path.posix.dirname(file), n.source.value);
      n.specifiers.forEach(s => out.imports.push({ from, name: s.imported ? s.imported.name : s.type }));
    }
  }
  return out;
}
