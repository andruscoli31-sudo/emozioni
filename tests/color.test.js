import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellHex, readableTextOn, contrastRatio, emotionTheme } from '../src/color.js';

test('il colore è un esadecimale valido', () => {
  for (const x of [-1, -0.5, 0, 0.5, 1]) {
    for (const y of [-1, -0.5, 0, 0.5, 1]) {
      assert.match(cellHex(x, y), /^#[0-9a-f]{6}$/);
    }
  }
});

test('il bianco e il nero hanno contrasto massimo di 21', () => {
  assert.ok(Math.abs(contrastRatio('#000000', '#FFFFFF') - 21) < 0.01);
});

test('il testo scelto ha sempre almeno 4.5:1 su tutto il piano (WCAG AA)', () => {
  for (let i = 0; i <= 40; i++) {
    for (let j = 0; j <= 40; j++) {
      const x = -1 + (2 * i) / 40;
      const y = -1 + (2 * j) / 40;
      const t = emotionTheme(x, y);
      assert.ok(t.ratio >= 4.5, `contrasto ${t.ratio.toFixed(2)} in (${x}, ${y}) su ${t.bg}`);
    }
  }
});

test('readableTextOn sceglie nero su sfondi chiari e bianco su sfondi scuri', () => {
  assert.equal(readableTextOn('#F5F5F5').color, '#000000');
  assert.equal(readableTextOn('#1B2F8C').color, '#FFFFFF');
});
