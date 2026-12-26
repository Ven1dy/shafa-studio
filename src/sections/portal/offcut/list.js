/* Свои обрезки в Store. У открытого чужого варианта (state.guest) они не применяются */
import { WC } from '../../../core/calc/index.js';
import { state } from '../state.js';
import { Store } from '../../../base/store/index.js';

const KEY = 'own-pieces';

export const ownList = () => WC.OWN.read(Store.get(KEY));
export const saveOwn = list => Store.set(KEY, WC.OWN.write(list) || null);

/* Список, от которого зависит раскрой, одной строкой */
export const ownKey = () => (state.guest ? '' : Store.get(KEY) || '');

/* Обрезки материала k только того декора, который назначен материалу: id декора, пусто - исходная плита */
export const piecesOf = (k, id = '') => (state.guest ? [] : WC.OWN.pieces(ownList(), k, id));
