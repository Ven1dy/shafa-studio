/* Выбор готового документа */
import { done } from '../config.js';
import { state } from '../state.js';
import { $ } from '../../../base/lib/dom.js';

export const use = () => {
  ({ pages: state.pages } = done[state.doc]);
  if ($('pages').dataset.d !== state.doc || !$('pages').firstChild) $('pages').innerHTML = done[state.doc].html;
  $('pages').dataset.d = state.doc;
};
