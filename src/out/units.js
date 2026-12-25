/* Округление и кодировка для файлов */

export const utf = s => new TextEncoder().encode(s);
export const r2 = v => Math.round(v * 100) / 100;
export const r5 = v => Math.round(v * 1e5) / 1e5;
