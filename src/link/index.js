/* Ссылки и QR-коды */
import { url, parse, code, key } from './address.js';
import { initOffline, saved, onSave } from './offline.js';
import { qr, svg } from './qr.js';

export const Link = {
  qr,
  svg,
  url,
  parse,
  code,
  key,
  get saved() {
    return saved;
  },
  onSave(f) {
    onSave.push(f);
  },
};

export function initLink() {
  initOffline();
}
