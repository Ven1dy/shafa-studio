/* Прайс поставщика из файла: разбор таблиц и сопоставление со сметой. Цены в гривнах */
import { sheets, sort } from './book.js';
import { detect } from './columns.js';
import { judge } from './judge.js';
import { best, byArticle, find } from './match.js';
import { items } from './rows.js';
import { code } from './text.js';
import { want } from './want.js';

export const Price = { sort, sheets, detect, items, want, judge, best, find, byArticle, code };
