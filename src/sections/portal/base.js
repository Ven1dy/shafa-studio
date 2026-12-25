/* Общее для разделов: вкладки, раскрой с кэшем, список листов */
import { MK } from '../../core/calc/constants.js';
import { WC } from '../../core/calc/index.js';
import { state } from './state.js';

const NC = {};

export const nest = k => {
  const key = k + JSON.stringify(state.b.rows.filter(r => r.mat === k).map(r => [r.n, r.cL, r.cW, r.qty]));
  return NC[key] || (NC[key] = WC.nest(state.b.rows, k, 260));
};

export const TABS = ['model', 'cut', 'holes', 'film', 'spec', 'buy', 'album'];
export const SH = () => MK.flatMap(k => state.sheets[k].map((s, i) => ({ k, i, s })));
