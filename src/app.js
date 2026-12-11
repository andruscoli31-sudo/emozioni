// Interfaccia: tre sezioni (Come stai?, Emozioni, Memorie) e una scheda a schermo intero.
// Tutto il testo viene inserito con textContent, mai come HTML.

import { EMOTIONS, GROUP_LABELS, emotionById } from './data/emotions.js';
import { QUESTIONS } from './data/questions.js';
import { computeResult } from './algorithm.js';
import { emotionTheme } from './color.js';
import { createMemory, updateMemory, deleteMemory, groupByDay } from './memories.js';
import { createStorage } from './storage.js';
import { formatDayLabel, localTime } from './utils.js';

// ---------- helper DOM ----------
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'style') Object.assign(node.style, v);
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(children)) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

function themedStyle(emotion) {
  const t = emotionTheme(emotion.x, emotion.y);
  return { background: t.bg, color: t.color };
}

// ---------- stato ----------
const storage = createStorage({ key: 'come-stai-memorie-v1', backend: localStorage });
let memories = storage.load();
let editingMemoryId = null;
let lastResult = null;

const $ = (id) => document.getElementById(id);
const toast = (text) => {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
};

// ---------- navigazione ----------
function showView(name) {
  for (const v of document.querySelectorAll('[data-view]')) {
    v.hidden = v.dataset.view !== name;
  }
  for (const b of document.querySelectorAll('[data-tab]')) {
    b.setAttribute('aria-selected', String(b.dataset.tab === name));
  }
  if (name === 'memorie') renderMemories();
  if (name === 'emozioni') renderLibrary();
}

// ---------- Come stai? ----------
function renderQuestions() {
  const form = $('quiz');
  form.innerHTML = '';
  QUESTIONS.forEach((q, qi) => {
    const fieldset = el('fieldset', { class: 'question' }, [
      el('legend', { text: `${qi + 1}. ${q.text}` }),
    ]);
    if (q.type === 'scale') {
      const row = el('div', { class: 'scale' });
      row.append(el('span', { class: 'scale-end', text: q.low }));
      for (let v = 1; v <= 5; v++) {
        const id = `${q.id}-${v}`;
        row.append(
          el('input', { type: 'radio', id, name: q.id, value: v, class: 'scale-input' }),
          el('label', { for: id, class: 'scale-label', text: String(v) }),
        );
      }
      row.append(el('span', { class: 'scale-end', text: q.high }));
      fieldset.append(row);
    } else {
      q.options.forEach((opt, oi) => {
        const id = `${q.id}-${oi}`;
        fieldset.append(el('div', { class: 'option' }, [
          el('input', { type: 'radio', id, name: q.id, value: oi }),
          el('label', { for: id, text: opt.label }),
        ]));
      });
    }
    form.append(fieldset);
  });
  form.append(el('div', { class: 'actions' }, [
    el('button', { type: 'submit', class: 'btn primary', text: 'Scopri la tua emozione' }),
    el('p', { id: 'quiz-msg', class: 'muted', role: 'status' }),
  ]));
}

function collectAnswers() {
  const data = new FormData($('quiz'));
  const answers = {};
  for (const q of QUESTIONS) {
    const v = data.get(q.id);
    if (v !== null) answers[q.id] = v;
  }
  return answers;
}

function onQuizSubmit(ev) {
  ev.preventDefault();
  const answers = collectAnswers();
  if (Object.keys(answers).length === 0) {
    $('quiz-msg').textContent = 'Rispondi ad almeno una domanda.';
    return;
  }
  lastResult = computeResult(answers, QUESTIONS, EMOTIONS);
  renderResult(lastResult);
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderResult({ best, neighbors }) {
  const box = $('result');
  box.hidden = false;
  const noteId = 'result-note';
  box.innerHTML = '';
  box.append(
    el('div', { class: 'hero', style: themedStyle(best) }, [
      el('p', { class: 'kicker', text: 'La tua emozione di oggi' }),
      el('h2', { text: best.name }),
      best.origin ? el('p', { class: 'origin', text: best.origin }) : null,
    ]),
    el('div', { class: 'result-body' }, [
      el('p', { text: best.description }),
      el('p', { class: 'reflection', text: best.reflection }),
      neighbors.length
        ? el('p', { class: 'muted', text: `Vicine a te: ${neighbors.map((n) => n.name).join(', ')}` })
        : null,
      el('div', { class: 'save-form' }, [
        el('label', { for: 'result-intensity', text: 'Quanto la senti? (1-5)' }),
        el('input', { type: 'range', id: 'result-intensity', min: 1, max: 5, value: 3 }),
        el('label', { for: noteId, text: 'Nota (facoltativa)' }),
        el('textarea', { id: noteId, rows: 3, placeholder: 'Cosa è successo, cosa senti...' }),
        el('div', { class: 'actions' }, [
          el('button', { class: 'btn', onclick: () => openScheda(best), text: 'Apri la scheda' }),
          el('button', { class: 'btn primary', onclick: saveFromResult, text: 'Salva come memoria' }),
        ]),
      ]),
    ]),
  );
}

function saveFromResult() {
  if (!lastResult) return;
  const memory = createMemory({
    emotion: lastResult.best,
    intensity: Number($('result-intensity').value),
    note: $('result-note').value,
  });
  memories = [...memories, memory];
  storage.save(memories) ? toast('Memoria salvata') : toast('Impossibile salvare: spazio pieno');
}

// ---------- Emozioni ----------
function renderLibrary() {
  const root = $('library');
  if (root.childElementCount) return;
  for (const group of ['base', 'cultura', 'misti']) {
    const items = EMOTIONS.filter((e) => e.group === group)
      .sort((a, b) => a.name.localeCompare(b.name, 'it'));
    root.append(
      el('h2', { class: 'group-title', text: `${GROUP_LABELS[group]} (${items.length})` }),
      el('div', { class: 'cards' }, items.map((e) =>
        el('button', {
          class: 'card-emotion',
          style: themedStyle(e),
          onclick: () => openScheda(e),
        }, [
          el('span', { class: 'card-name', text: e.name }),
          e.origin ? el('span', { class: 'card-origin', text: e.origin }) : null,
        ]))),
    );
  }
}

function openScheda(e) {
  const dlg = $('scheda');
  const t = emotionTheme(e.x, e.y);
  $('scheda-content').innerHTML = '';
  $('scheda-content').append(
    el('div', { class: 'scheda-head', style: { background: t.bg, color: t.color } }, [
      el('p', { class: 'kicker', text: GROUP_LABELS[e.group] }),
      el('h2', { text: e.name }),
      e.origin ? el('p', { class: 'origin', text: e.origin }) : null,
    ]),
    el('div', { class: 'scheda-body' }, [
      el('p', { text: e.description }),
      el('p', { class: 'reflection' }, [el('strong', { text: 'Domanda per te: ' }), e.reflection]),
      el('p', { class: 'muted small', text: `Posizione sul piano: ${e.y > 0.15 ? 'caldo' : e.y < -0.15 ? 'freddo' : 'neutro'} · ${e.x < -0.15 ? 'piacevole' : e.x > 0.15 ? 'spiacevole' : 'indifferente'} · colore ${t.bg}` }),
    ]),
  );
  dlg.showModal();
}

// ---------- Memorie ----------
function emotionSelectOptions(select, selectedId) {
  select.innerHTML = '';
  for (const group of ['base', 'cultura', 'misti']) {
    const og = el('optgroup', { label: GROUP_LABELS[group] });
    EMOTIONS.filter((e) => e.group === group)
      .sort((a, b) => a.name.localeCompare(b.name, 'it'))
      .forEach((e) => og.append(el('option', {
        value: e.id,
        selected: e.id === selectedId,
        text: e.origin ? `${e.name} (${e.origin})` : e.name,
      })));
    select.append(og);
  }
}

function resetMemoryForm() {
  editingMemoryId = null;
  $('memory-form').reset();
  $('memory-intensity-val').textContent = '3';
  $('memory-submit').textContent = 'Salva memoria';
  $('memory-cancel').hidden = true;
  emotionSelectOptions($('memory-emotion'), EMOTIONS[0].id);
}

function onMemorySubmit(ev) {
  ev.preventDefault();
  const emotion = emotionById($('memory-emotion').value);
  const intensity = Number($('memory-intensity').value);
  const note = $('memory-note').value;
  if (editingMemoryId) {
    memories = updateMemory(memories, editingMemoryId, { emotion, intensity, note }, EMOTIONS);
    toast('Memoria aggiornata');
  } else {
    memories = [...memories, createMemory({ emotion, intensity, note })];
    toast('Memoria salvata');
  }
  storage.save(memories);
  resetMemoryForm();
  renderMemories();
}

function editMemory(m) {
  editingMemoryId = m.id;
  emotionSelectOptions($('memory-emotion'), m.emotionId);
  $('memory-intensity').value = m.intensity;
  $('memory-intensity-val').textContent = String(m.intensity);
  $('memory-note').value = m.note;
  $('memory-submit').textContent = 'Aggiorna memoria';
  $('memory-cancel').hidden = false;
  $('memory-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function removeMemory(id) {
  if (!confirm('Eliminare questa memoria?')) return;
  memories = deleteMemory(memories, id);
  storage.save(memories);
  if (editingMemoryId === id) resetMemoryForm();
  renderMemories();
}

function renderMemories() {
  const list = $('memory-list');
  list.innerHTML = '';
  const days = groupByDay(memories);
  if (!days.length) {
    list.append(el('p', { class: 'muted', text: 'Nessuna memoria ancora. Salvane una dalla sezione Come stai?.' }));
    return;
  }
  for (const { day, items } of days) {
    list.append(el('section', { class: 'day' }, [
      el('h3', { text: formatDayLabel(day) }),
      el('ul', { class: 'memory-items' }, items.map((m) => {
        const e = emotionById(m.emotionId) || m;
        return el('li', { class: 'memory' }, [
          el('div', { class: 'memory-head' }, [
            el('span', { class: 'chip', style: themedStyle(e), text: m.emotionName }),
            el('time', { datetime: m.createdAt, text: localTime(new Date(m.createdAt)) }),
            el('span', { class: 'muted small', text: `intensità ${m.intensity}/5` }),
          ]),
          m.note ? el('p', { class: 'memory-note', text: m.note }) : null,
          el('div', { class: 'actions' }, [
            el('button', { class: 'btn ghost', onclick: () => editMemory(m), text: 'Modifica' }),
            el('button', { class: 'btn ghost danger', onclick: () => removeMemory(m.id), text: 'Elimina' }),
          ]),
        ]);
      })),
    ]));
  }
}

// ---------- avvio ----------
function init() {
  renderQuestions();
  $('quiz').addEventListener('submit', onQuizSubmit);
  $('quiz').addEventListener('change', () => { $('quiz-msg').textContent = ''; });

  emotionSelectOptions($('memory-emotion'), EMOTIONS[0].id);
  $('memory-intensity').addEventListener('input', (ev) => {
    $('memory-intensity-val').textContent = ev.target.value;
  });
  $('memory-form').addEventListener('submit', onMemorySubmit);
  $('memory-cancel').addEventListener('click', resetMemoryForm);

  for (const b of document.querySelectorAll('[data-tab]')) {
    b.addEventListener('click', () => showView(b.dataset.tab));
  }
  $('scheda-close').addEventListener('click', () => $('scheda').close());
  $('scheda').addEventListener('click', (ev) => { if (ev.target === $('scheda')) $('scheda').close(); });

  showView('home');
}

init();
