/* Приведение названий к общему виду: украинские и русские буквы, размеры, коды декоров, слова */
const LOOK = { а: 'a', в: 'b', с: 'c', е: 'e', н: 'h', к: 'k', м: 'm', о: 'o', р: 'p', т: 't', у: 'y', х: 'x' };

/* "Ваніль 2800 х 2070 х 18" -> "ванил 2800x2070x18" */
export const norm = s =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[\s\u00a0\u202f]+/g, ' ')
    .replace(/[\u0451єэ]/g, 'е')
    .replace(/[іїы]/g, 'и')
    .replace(/ґ/g, 'г')
    .replace(/[ьъ'`"\u2019\u02bc\u00ab\u00bb]/g, '')
    .replace(/([а-лн-я])\1+/g, '$1')
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/(\d)\s*(?:мм?|mm)?\s*[xх×*]\s*(?=\d)/g, '$1x')
    .trim();

/* Строка для поиска: "К537" кириллицей и латиницей одинаковы */
export const fold = s => latin(norm(s));

const latin = s => s.replace(/[а-я]/g, c => LOOK[c] || c);

/* Код без разделителей, похожих букв и нулей в начале: "К537" и "K-537" -> "k537" */
export const code = s =>
  fold(s)
    .replace(/[^a-zа-я0-9]/g, '')
    .replace(/^0+(?=.)/, '');

export const SIZE = /\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)?/g;
const COUNT = /\d+(?:\.\d+)?\s*(?:мм|mm|шт|м2|м|кг|г|грн|°|%)(?![a-zа-я0-9])/g;

/* Коды из названия. parts добавляет половины составных: "KS-K537" -> "ksk537", "k537" */
export function codes(text, parts) {
  const out = new Set(),
    put = s => {
      const c = code(s);
      if (/\d/.test(c) && c.length > 2) out.add(c);
    };
  for (const t of text
    .replace(SIZE, ' ')
    .replace(COUNT, ' ')
    .split(/[\s,;()[\]+]+/)) {
    if (/^\d+\/\d+$/.test(t) || (/[а-я]{4}/.test(t) && !parts)) continue;
    put(t);
    if (parts) t.split(/[-/.]/).forEach(put);
  }
  return out;
}

/* Буква после кода обозначает поверхность или цвет: "k537rw" подходит к "k537" */
export const sameCode = (want, have) =>
  [...have].some(c => c === want || (c.startsWith(want) && /^[a-z]{1,3}$/.test(c.slice(want.length))));

const SAME = [
  [/^чорн/, 'черн'],
  [/^бил/, 'бел'],
  [/^мебл/, 'мебе'],
  [/^anth?rac/, 'антр'],
  [/^vanil/, 'вани'],
  [/^oak$/, 'дуб'],
  [/^отв(ир|ор)/, 'отве'],
];
/* Служебные слова и слова, которые уже учтены как вид товара или производитель */
const STOP =
  /^(для|под|при|тон|без|або|или|над|цвет|колир|лист|плит|фасад|купит|петл|завис|кромк|крайк|шкант|самор|шуруп|конф[еи]рм|евро|дюбел|угол|кутник|куточ|скоб|опор|нижк|клей|штанг|ручк|планк|направл|напрям|лдсп|дсп|двп|хдф|мдф|лхдф|abs|pvc|пвх|hdf|mdf|ldsp|кроноспан|kronospan|swis+pan|свиспан|egger|егер|maag|rehau|gif+|blum|блюм|hettich|хетих|hafele|хефел|rejs|kastamonu|шт|упак|рулон|мм$|распил|порез|пориз|розпил|сверл|свердл)/;

export const words = text =>
  new Set(
    text
      .replace(SIZE, ' ')
      .split(/[^a-zа-я0-9]+/)
      .filter(t => t.length > 2 && !/\d/.test(t) && !STOP.test(t))
      .map(t => (SAME.find(([re]) => re.test(t)) || [0, t.slice(0, 4)])[1]),
  );

/* Поверхность плиты: PE, RW, SU, ST2 */
export const surface = text =>
  text
    .split(/[^a-zа-я0-9]+/)
    .map(latin)
    .find(t => /^(pe|rw|su|sn|sm|bs|pr|pw|mg|ml|sl|fp|ms|hg|st\d{1,2})$/.test(t)) || null;
