/* Таблица деталировки */
import { MK } from '../../../core/calc/constants.js';
import { WC } from '../../../core/calc/index.js';
import { state } from '../state.js';

const HEAD = [
  '№',
  'Материал',
  'Деталь',
  'Длина готовая',
  'Ширина готовая',
  'Кол-во',
  'Кромка Д1',
  'Кромка Д2',
  'Кромка Ш1',
  'Кромка Ш2',
  'Длина пильная',
  'Ширина пильная',
  'Текстура',
  'Примечание',
];

export const table = () => [
  HEAD,
  ...MK.flatMap(k =>
    state.b.rows
      .filter(r => r.mat === k)
      .map(r => [
        r.n,
        WC.MAT[k].name,
        r.name,
        r.L,
        r.W,
        r.qty,
        ...r.e.map(e => WC.EDGE[e].name),
        r.cL,
        r.cW,
        WC.MAT[k].grain ? 'вдоль длины, не вращать' : 'можно вращать',
        r.note,
      ]),
  ),
];

const lib = u =>
  new Promise((y, n) => {
    const s = document.createElement('script');
    s.src = u;
    s.onload = y;
    s.onerror = n;
    document.head.append(s);
  });

/* Библиотека Excel загружается при первом обращении */
export const loadExcel = async () =>
  window.XLSX ||
  lib(
    window.claude ? 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js' : 'vendor/xlsx.full.min.js',
  );
