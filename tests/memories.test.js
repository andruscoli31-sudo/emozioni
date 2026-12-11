import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMemory, updateMemory, deleteMemory, groupByDay } from '../src/memories.js';
import { createStorage, createMemoryBackend } from '../src/storage.js';
import { EMOTIONS } from '../src/data/emotions.js';

const gioia = EMOTIONS.find((e) => e.name === 'Gioia');
const tristezza = EMOTIONS.find((e) => e.name === 'Tristezza');

test('si possono salvare più memorie nello stesso giorno, ognuna con la sua ora', () => {
  const day = new Date(2026, 11, 11, 9, 15);
  let list = [];
  list = [...list, createMemory({ emotion: gioia, now: day })];
  list = [...list, createMemory({ emotion: tristezza, now: new Date(2026, 11, 11, 21, 40) })];
  const groups = groupByDay(list);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].items.length, 2);
  // Dalla più recente alla più vecchia
  assert.equal(groups[0].items[0].emotionName, 'Tristezza');
});

test('le memorie senza limite e ordinate per giorno, dal più recente', () => {
  const list = [
    createMemory({ emotion: gioia, now: new Date(2026, 11, 10, 8) }),
    createMemory({ emotion: gioia, now: new Date(2026, 11, 11, 8) }),
    createMemory({ emotion: tristezza, now: new Date(2026, 11, 11, 18) }),
  ];
  const groups = groupByDay(list);
  assert.deepEqual(groups.map((g) => g.day), ['2026-12-11', '2026-12-10']);
  assert.equal(groups[0].items.length, 2);
});

test('l\'intensità è limitata tra 1 e 5 e la nota viene pulita', () => {
  const m = createMemory({ emotion: gioia, intensity: 99, note: '  ciao  ' });
  assert.equal(m.intensity, 5);
  assert.equal(m.note, 'ciao');
});

test('updateMemory modifica i campi indicati e mantiene id e data', () => {
  const m = createMemory({ emotion: gioia, intensity: 2, note: 'prima' });
  const [edited] = updateMemory([m], m.id, { intensity: 4, note: 'dopo' }, EMOTIONS);
  assert.equal(edited.id, m.id);
  assert.equal(edited.createdAt, m.createdAt);
  assert.equal(edited.intensity, 4);
  assert.equal(edited.note, 'dopo');
});

test('deleteMemory rimuove solo la memoria indicata', () => {
  const a = createMemory({ emotion: gioia });
  const b = createMemory({ emotion: tristezza });
  assert.deepEqual(deleteMemory([a, b], a.id).map((m) => m.id), [b.id]);
});

test('lo storage salva e ricarica, e gestisce dati corrotti', () => {
  const backend = createMemoryBackend();
  const storage = createStorage({ key: 'k', backend });
  assert.deepEqual(storage.load(), []);
  const m = createMemory({ emotion: gioia });
  assert.equal(storage.save([m]), true);
  assert.equal(storage.load()[0].id, m.id);
  backend.setItem('k', '{non json');
  assert.deepEqual(storage.load(), []);
});
