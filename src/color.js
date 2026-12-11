// Colore delle emozioni dal sistema degli assi.
// Asse verticale: caldo (alto, rosso) -> freddo (basso, blu).
// Asse orizzontale: piacevole (sinistra, verde) -> spiacevole (destra, viola scuro).

const V_STOPS = [
  ['#C8102E', 0], ['#E8552B', 0.2], ['#F4A62A', 0.38], ['#EFE7D6', 0.5],
  ['#8FD3E8', 0.66], ['#3A8FD0', 0.82], ['#1B2F8C', 1],
];
const H_STOPS = [
  ['#0E8A55', 0], ['#7DBE8E', 0.25], ['#B9B6B0', 0.5], ['#8A5A9E', 0.78], ['#2A0F36', 1],
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function hexToRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function sample(stops, t) {
  const tt = clamp(t, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const [ca, ta] = stops[i];
    const [cb, tb] = stops[i + 1];
    if (tt <= tb) {
      const f = (tt - ta) / ((tb - ta) || 1);
      const A = hexToRgb(ca);
      const B = hexToRgb(cb);
      return A.map((c, k) => c + (B[k] - c) * f);
    }
  }
  return hexToRgb(stops[stops.length - 1][0]);
}

/** RGB (array di 3 numeri) per un punto (x, y) con x e y in [-1, 1]. */
export function cellRGB(x, y) {
  const v = sample(V_STOPS, (1 - y) / 2);
  const h = sample(H_STOPS, (x + 1) / 2);
  const k = 0.75 * Math.abs(x);
  return v.map((c, i) => c + (h[i] - c) * k);
}

export function toHex(rgb) {
  return '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
}

export function cellHex(x, y) {
  return toHex(cellRGB(x, y));
}

function channel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Luminanza relativa secondo WCAG, da 0 (nero) a 1 (bianco). */
export function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapporto di contrasto WCAG tra due colori esadecimali (da 1 a 21). */
export function contrastRatio(hexA, hexB) {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const INK = '#000000';
const PAPER = '#FFFFFF';

/**
 * Sceglie testo nero o bianco, quello con il contrasto più alto sullo sfondo.
 * Per qualunque sfondo il contrasto risultante è almeno 4.5:1 (WCAG AA).
 */
export function readableTextOn(bgHex) {
  const onInk = contrastRatio(bgHex, INK);
  const onPaper = contrastRatio(bgHex, PAPER);
  return onInk >= onPaper
    ? { color: INK, ratio: onInk }
    : { color: PAPER, ratio: onPaper };
}

/** Colore dell'emozione in un punto del piano, con il testo leggibile già scelto. */
export function emotionTheme(x, y) {
  const bg = cellHex(x, y);
  return { bg, ...readableTextOn(bg) };
}
