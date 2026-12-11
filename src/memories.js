// Logica pura della sezione Memorie: nessun accesso al DOM né allo storage.
// Ogni memoria ha un id, un momento preciso di creazione (ISO), un'emozione,
// un'intensità da 1 a 5, una nota facoltativa e il colore dell'emozione al momento del salvataggio.

import { localDayKey, makeId, clamp } from './utils.js';

/**
 * Crea una nuova memoria. Le memorie non hanno limite: più di una nello stesso giorno è normale.
 * @param {{emotion: object, intensity?: number, note?: string, now?: Date}} input
 */
export function createMemory({ emotion, intensity = 3, note = '', now = new Date() }) {
  if (!emotion) throw new Error('Serve un\'emozione per creare una memoria');
  return {
    id: makeId(),
    createdAt: now.toISOString(),
    emotionId: emotion.id,
    emotionName: emotion.name,
    x: emotion.x,
    y: emotion.y,
    intensity: clamp(Math.round(Number(intensity) || 3), 1, 5),
    note: String(note).trim(),
  };
}

/** Modifica i campi indicati di una memoria esistente, senza cambiarne id e data. */
export function updateMemory(memories, id, changes, emotions) {
  return memories.map((m) => {
    if (m.id !== id) return m;
    const next = { ...m };
    if (changes.intensity !== undefined) {
      next.intensity = clamp(Math.round(Number(changes.intensity) || 3), 1, 5);
    }
    if (changes.note !== undefined) next.note = String(changes.note).trim();
    if (changes.emotion) {
      const e = changes.emotion;
      next.emotionId = e.id;
      next.emotionName = e.name;
      next.x = e.x;
      next.y = e.y;
    } else if (changes.emotionId && emotions) {
      const e = emotions.find((item) => item.id === changes.emotionId);
      if (e) {
        next.emotionId = e.id;
        next.emotionName = e.name;
        next.x = e.x;
        next.y = e.y;
      }
    }
    return next;
  });
}

export function deleteMemory(memories, id) {
  return memories.filter((m) => m.id !== id);
}

/**
 * Raggruppa le memorie per giorno locale.
 * Restituisce un array di { day: 'YYYY-MM-DD', items } con giorni dal più recente
 * e memorie dello stesso giorno dalla più recente alla più vecchia.
 */
export function groupByDay(memories) {
  const groups = new Map();
  const sorted = [...memories].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  for (const m of sorted) {
    const day = localDayKey(new Date(m.createdAt));
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day).push(m);
  }
  return [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0))
    .map(([day, items]) => ({ day, items }));
}
