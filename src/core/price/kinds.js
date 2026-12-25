/* Вид товара и производитель по словам названия. Шаблоны записаны для текста после norm() */
const KINDS = [
  ['cut', /пори[зс]к|порез[ка]|розпил|распил|розкри|раскро/],
  ['band', /кромкуван|кромкован|поклейк|приклеюван|облицюван/],
  ['bore', /присадк|свердлин|сверлен/],
  ['other', /заглушк|свердл[оа]|сверл[оа]|фрез|кондуктор|ключ|шаблон|зразок|образец|каталог|доставк|демпфер|амортиз/],
  ['top', /стилниц|столешниц/],
  ['ply', /фанер|(^|[^a-z])osb/],
  ['hdf', /хдф|двп|hdf/],
  ['mdf', /мдф|mdf/],
  ['dsp', /дсп|dsp/],
  ['edge', /кромк|крайк|(^|[^a-z])abs/],
  ['hinge', /петл|завис/],
  ['slide', /направляющ|направляюч|напрямн/],
  ['handle', /ручк/],
  ['conf', /конф[еи]рмат/],
  ['cam', /ексцентри|минификс/],
  ['euro', /евро\s?(винт|гвинт|шуруп|вруб)/],
  ['dowel', /шкант/],
  ['anchor', /дюбел/],
  ['angle', /уголок|уголк|кутник|куточ/],
  ['screw', /саморез|самориз|шуруп/],
  ['staple', /скоб/],
  ['foot', /опор|нижк|ножк|пидятник|подпятник/],
  ['glue', /кле[йя]|жидкие гвозд|ридки цвях/],
  ['flange', /фланец|фланц/],
  ['rod', /штанг|труба/],
  ['plate', /планк/],
];

/* Вид определяет слово, которое стоит раньше: "Заглушка для конфирмата" не конфирмат */
export function kind(text) {
  let best = null,
    at = Infinity;
  for (const [k, re] of KINDS) {
    const i = text.search(re);
    if (i >= 0 && i < at) [best, at] = [k, i];
  }
  if (best === 'screw' && /евро|euro/.test(text)) return 'euro';
  return best || (/стяжк/.test(text) ? 'tie' : null);
}

/* Плита, к которой относится работа: "Порезка ДВП" -> hdf */
export const base = text => (/двп|хдф|hdf/.test(text) && !/дсп/.test(text) ? 'hdf' : /дсп/.test(text) ? 'dsp' : null);

const BRANDS = [
  ['swisspan', /swis+pan|свиспан|swiss? ?krono/],
  ['kronospan', /kronospan|кроноспан/],
  ['egger', /egger|егер/],
  ['kastamonu', /kastamonu|кастамону/],
  ['cleaf', /cleaf|клиф/],
  ['maag', /maag|мааг|маг(?![а-я])/],
  ['rehau', /rehau|рехау/],
  ['giff', /gif+(?![a-z])|гиф(?![а-я])/],
  ['blum', /blum|блюм/],
  ['hettich', /hettich|хетих/],
  ['hafele', /hafele|häfele|хефеле/],
  ['rejs', /rejs|рейс/],
  ['muller', /muller|мюлер/],
  ['gtv', /(^|[^a-z])gtv/],
];

export const brand = text => (BRANDS.find(([, re]) => re.test(text)) || [null])[0];
