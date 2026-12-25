/* Сохранение файла */
import { $ } from '../../../base/lib/dom.js';

/* ---------- выгрузка ---------- */
export const say = t => {
  $('msg').textContent = t;
};

export async function save(filename, data) {
  let d = null;
  if (window.claude && claude.use) d = await claude.use('downloads');
  if (d) {
    try {
      await d.save({ filename, data });
      say('Файл сохранен: ' + filename);
    } catch (e) {
      say(
        e && e.code === 'declined'
          ? 'Сохранение отменено.'
          : 'Здесь файл не сохраняется. Нажмите "Скопировать список".',
      );
    }
    return;
  }
  if (window.claude) {
    say('Здесь файл не сохраняется. Нажмите "Скопировать список".');
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = filename;
  a.click();
  say('Файл сохранен: ' + filename);
}
