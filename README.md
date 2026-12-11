# Come stai?

Un'app per individuare e conoscere le emozioni che descrivono meglio il momento in cui ti trovi.

## Cosa fa

- **Come stai?** — una serie di domande, alcune da 1 a 5 e altre a scelta multipla. Alla fine un algoritmo sceglie l'emozione più affine e ne mostra la scheda.
- **Emozioni** — un catalogo di emozioni di base, tradizioni culturali di tutto il mondo e stati misti. Ognuna ha un colore che segue il sistema degli assi caldo/freddo e piacevole/spiacevole, con contrasto WCAG AA per il testo.
- **Memorie** — salva quante memorie vuoi, anche nello stesso giorno. Ogni memoria ha ora, emozione, intensità da 1 a 5 e una nota facoltativa. Puoi modificarle ed eliminarle.

## Avvio

L'app è statica: non serve nessun build.

```bash
npm start            # server locale su http://localhost:8000
npm test             # esegue i test (richiede Node 18 o superiore)
```

Oppure apri la cartella con un qualsiasi server statico. Per via dei moduli ES, non funziona aprendo direttamente `index.html` dal file system.

## Struttura

```
index.html            pagina unica con le tre sezioni e la scheda
css/style.css         stile, tema chiaro e scuro, mobile first
src/app.js            interfaccia (DOM)
src/algorithm.js      trasformazione delle risposte in punto ed emozione
src/color.js          colore dal sistema degli assi e contrasto del testo
src/memories.js       logica delle memorie (pura, senza DOM)
src/storage.js        salvataggio separato dalla logica (oggi localStorage)
src/data/emotions.js  catalogo delle emozioni
src/data/questions.js domande e pesi
tests/                test di algoritmo, colore e memorie
docs/algoritmo.md     spiegazione dell'algoritmo
```

## Aggiungere un'emozione

In `src/data/emotions.js` aggiungi una riga all'array `RAW`:

```js
['Nome', 'Origine', 'base' | 'cultura' | 'misti', x, y, 'Descrizione.', 'Domanda di riflessione?'],
```

`x` va da -1 (piacevole) a +1 (spiacevole), `y` da -1 (freddo) a +1 (caldo). L'id e il colore si calcolano automaticamente.

## Aggiungere o modificare una domanda

In `src/data/questions.js` ogni domanda a scala ha `weights` con `x` e `y`. Ogni domanda a scelta multipla ha `options`, ciascuna con il proprio `x` e `y`. Dettagli in `docs/algoritmo.md`.

## Dati

Le memorie restano nel browser (localStorage). Non vengono inviate a nessuno. Per un backend basta una nuova implementazione in `src/storage.js` con gli stessi metodi `load()` e `save(list)`.

## Stato

Versione iniziale. Da fare: esportazione delle memorie, cronologia dei risultati, PWA installabile.
