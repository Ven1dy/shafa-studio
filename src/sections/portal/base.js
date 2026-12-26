/* Общее для разделов: вкладки, список листов */
import { MK } from '../../core/calc/constants.js';
import { state } from './state.js';

export const TABS = ['model', 'cut', 'holes', 'film', 'spec', 'buy', 'album'];
/* Страницы вне проекта: список проектов и общий каталог цен */
export const PAGES = ['projects', 'prices'];
export const SH = () => MK.flatMap(k => state.sheets[k].map((s, i) => ({ k, i, s })));
