/* Загрузка текстур и рисование на canvas */

const imgs = {}; // обещания загрузки
export const got = {}; // загруженные рисунки
export const TILE = 1300; // размер рисунка на плите, мм

export const img = k =>
  imgs[k] ||
  (imgs[k] = new Promise(y => {
    const i = new Image();
    i.onload = () => {
      got[k] = i;
      y(i);
    };
    i.src = TEX[k];
  }));

export const canvas = (n, f) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  f(c.getContext('2d'), n);
  return c;
};
