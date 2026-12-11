// Algoritmo che trasforma le risposte in un punto sul piano e sceglie l'emozione più affine.
// Descrizione completa in docs/algoritmo.md.

import { clamp } from './utils.js';

/** Quanto le risposte "allontanano" il punto dal centro. Con 1 il punto resta mediato. */
export const GAIN = 1.5;

/**
 * Contributo di una risposta sul piano {x, y}, entrambi in [-1, 1].
 * @param {object} question  voce di QUESTIONS
 * @param {number|string} answer  valore 1-5 per 'scale', indice dell'opzione per 'choice'
 */
export function contribution(question, answer) {
  if (question.type === 'scale') {
    const v = clamp(Number(answer), 1, 5);
    const t = (v - 3) / 2; // da -1 a +1
    return { x: t * question.weights.x, y: t * question.weights.y };
  }
  if (question.type === 'choice') {
    const option = question.options[Number(answer)];
    if (!option) return null;
    return { x: option.x, y: option.y };
  }
  return null;
}

/**
 * Punto finale: media dei contributi delle domande con risposta, moltiplicata per GAIN.
 * Le domande senza risposta vengono ignorate.
 * @param {Object<string, number|string>} answers  mappa id domanda -> risposta
 * @param {Array} questions
 * @returns {{x:number, y:number, count:number}}
 */
export function computePoint(answers, questions) {
  let sx = 0;
  let sy = 0;
  let count = 0;
  for (const q of questions) {
    if (!(q.id in answers)) continue;
    const c = contribution(q, answers[q.id]);
    if (!c) continue;
    sx += c.x;
    sy += c.y;
    count += 1;
  }
  if (count === 0) return { x: 0, y: 0, count: 0 };
  return {
    x: clamp((sx / count) * GAIN, -1, 1),
    y: clamp((sy / count) * GAIN, -1, 1),
    count,
  };
}

/** Distanza euclidea tra due punti sul piano. */
export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Le k emozioni più vicine al punto, dalla più vicina alla meno vicina.
 * A parità di distanza vince l'ordine del catalogo, così il risultato è deterministico.
 */
export function nearestEmotions(point, emotions, k = 4) {
  return emotions
    .map((emotion, index) => ({ emotion, index, distance: distance(point, emotion) }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, k)
    .map(({ emotion, distance: d }) => ({ emotion, distance: d }));
}

/**
 * Risultato completo: punto, emozione principale e alternative vicine.
 * Se non c'è nessuna risposta, il punto è il centro (neutro).
 */
export function computeResult(answers, questions, emotions, k = 4) {
  const point = computePoint(answers, questions);
  const ranked = nearestEmotions(point, emotions, k);
  return {
    point,
    best: ranked[0].emotion,
    neighbors: ranked.slice(1).map((r) => r.emotion),
  };
}
