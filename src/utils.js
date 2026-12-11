// Piccole utilità condivise.

/** Trasforma un testo in un identificativo stabile: "Wabi-sabi" -> "wabi-sabi". */
export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const pad = (n) => String(n).padStart(2, '0');

/** Chiave del giorno nel fuso locale: "2026-12-11". */
export function localDayKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Orario locale: "19:35". */
export function localTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Data leggibile in italiano: "venerdì 11 dicembre 2026". */
export function formatDayLabel(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function makeId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
