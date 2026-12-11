import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMOTIONS } from '../src/data/emotions.js';
import { QUESTIONS } from '../src/data/questions.js';
import { contribution, computePoint, computeResult, nearestEmotions } from '../src/algorithm.js';

const byId = (id) => QUESTIONS.find((q) => q.id === id);

test('una risposta centrale (3) non sposta il punto', () => {
  const c = contribution(byId('energia'), 3);
  assert.deepEqual(c, { x: 0, y: 0 });
});

test('energia 5 spinge verso il caldo, energia 1 verso il freddo', () => {
  assert.ok(contribution(byId('energia'), 5).y > 0);
  assert.ok(contribution(byId('energia'), 1).y < 0);
});

test('serenità alta porta verso il piacevole (x negativo)', () => {
  assert.ok(contribution(byId('serenita'), 5).x < 0);
});

test('una scelta multipla usa il punto dell\'opzione', () => {
  const q = byId('luogo');
  assert.deepEqual(contribution(q, 1), { x: q.options[1].x, y: q.options[1].y });
});

test('risposta non valida o assente viene ignorata', () => {
  assert.equal(contribution(byId('luogo'), 99), null);
  const p = computePoint({}, QUESTIONS);
  assert.deepEqual(p, { x: 0, y: 0, count: 0 });
});

test('il punto resta sempre dentro il piano [-1, 1]', () => {
  const extreme = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === 'scale' ? 5 : 0]));
  const p = computePoint(extreme, QUESTIONS);
  assert.ok(p.x >= -1 && p.x <= 1);
  assert.ok(p.y >= -1 && p.y <= 1);
});

test('nearestEmotions ordina per distanza e restituisce k risultati', () => {
  const r = nearestEmotions({ x: -0.9, y: 0.95 }, EMOTIONS, 3);
  assert.equal(r.length, 3);
  assert.ok(r[0].distance <= r[1].distance && r[1].distance <= r[2].distance);
  assert.equal(r[0].emotion.name, 'Euforia');
});

test('computeResult restituisce un\'emozione principale e alternative', () => {
  const answers = { energia: 5, serenita: 5, tensione: 1, soddisfazione: 5 };
  const res = computeResult(answers, QUESTIONS, EMOTIONS);
  assert.ok(res.best && res.best.id);
  assert.equal(res.neighbors.length, 3);
  assert.ok(!res.neighbors.some((n) => n.id === res.best.id));
});

test('il catalogo ha ids unici e coordinate nel piano', () => {
  const ids = new Set(EMOTIONS.map((e) => e.id));
  assert.equal(ids.size, EMOTIONS.length);
  for (const e of EMOTIONS) {
    assert.ok(e.x >= -1 && e.x <= 1 && e.y >= -1 && e.y <= 1, e.name);
    assert.ok(e.description && e.reflection, e.name);
  }
  assert.ok(EMOTIONS.length >= 80, 'almeno 80 emozioni');
});
