/* Работа без интернета: подключение sw.js */
import { web } from './address.js';

/* ---------- работа без интернета: только на открытой странице ---------- */
export let saved = false;

export const onSave = [];

export function initOffline() {
  if (
    window.isSecureContext &&
    !window.claude &&
    navigator.serviceWorker &&
    (web || /[?&]offline=1/.test(location.search))
  ) {
    document.head.insertAdjacentHTML(
      'beforeend',
      '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="assets/icons/icon-192.png">',
    );
    addEventListener('load', () =>
      navigator.serviceWorker
        .register('sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => {
          saved = true;
          onSave.forEach(f => f());
        })
        .catch(() => {}),
    );
  }
}
