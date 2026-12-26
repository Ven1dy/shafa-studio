/* Экран не гаснет, текст читается вслух: общее для пошаговых окон мастерской */
let lock = null;

export async function awake(on) {
  try {
    if (on && navigator.wakeLock) lock = await navigator.wakeLock.request('screen');
    else if (lock) {
      await lock.release();
      lock = null;
    }
  } catch (e) {
    lock = null;
  }
}

/* Удержание Enter на кнопке не отмечает несколько шагов подряд */
export const stopRepeat = e => e.repeat && e.key === 'Enter' && e.preventDefault();

export const canSpeak = () => !!window.speechSynthesis;

export const hush = () => canSpeak() && speechSynthesis.cancel();

/* Новый текст прерывает прежний */
export function speak(text) {
  if (!canSpeak()) return;
  hush();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  u.rate = 0.95;
  speechSynthesis.speak(u);
}
