/* Вещи в общем поиске портала: выбор открывает 3D на месте вещи */
import { WC } from '../../../core/calc/index.js';
import { $ } from '../../../base/lib/dom.js';
import { Store } from '../../../base/store/index.js';
import { Scene } from '../../../three/scene/index.js';
import { inModel } from '../links/route.js';
import { state } from '../state.js';
import { records } from './data.js';

function openAt(id, here) {
  const run = () => {
    Scene.tool('where', true);
    if (here) Scene.toPlace(id);
    else $('whG').scrollIntoView({ block: 'start' });
  };
  inModel(run);
}

export function whereFound() {
  if (state.guest) return [];
  const places = WC.places(state.b);
  return Object.entries(records(Store.all())).flatMap(([id, items]) => {
    const here = places.some(p => p.id === id),
      name = WC.placeName(state.b, id);
    return items.map(item => ({
      g: 'Вещь',
      t: item,
      d: here ? name : name + ', места больше нет',
      f: () => openAt(id, here),
    }));
  });
}
