/* Сборка: src/main.js -> dist/app.js, src/css/main.css -> dist/app.css, затем обновление индекса в docs/index */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { writeIndex } from './index.mjs';

const HEAD = '/* Файл собран из src командой npm run build, вручную не править */';

async function make(entry, ext, options) {
  const r = await build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
    write: false,
    logLevel: 'warning',
    banner: { [ext]: HEAD },
    ...options,
  });
  return r.outputFiles[0].text;
}

/* Содержимое собранных файлов: { имя: текст } */
export const bundle = async () => ({
  'dist/app.js': await make('src/main.js', 'js', { format: 'iife', target: 'es2022' }),
  'dist/app.css': await make('src/css/main.css', 'css', { external: ['*.woff2'], target: 'chrome123' }),
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = await bundle();
  for (const [f, text] of Object.entries(out)) {
    fs.mkdirSync('dist', { recursive: true });
    fs.writeFileSync(f, text);
    console.log(`${f}: ${Math.round(Buffer.byteLength(text) / 1024)} КБ`);
  }
  console.log(`docs/index: файлов ${writeIndex()}`);
}
