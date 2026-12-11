# Algoritmo "Come stai?"

L'app trasforma le risposte in un punto su un piano a due assi, poi sceglie l'emozione più vicina a quel punto.

## Gli assi

- **x**: da piacevole (-1) a spiacevole (+1)
- **y**: da freddo (-1) a caldo (+1)

Sono gli stessi assi usati per il colore delle emozioni, così posizione e colore raccontano la stessa cosa.

## 1. Contributo di ogni risposta

**Domanda a scala (1-5)**: il valore viene convertito in `t`, da -1 a +1, con la formula `t = (valore - 3) / 2`. Il contributo è `t × peso`, separatamente per x e per y. Il valore 3 è neutro e non sposta il punto.

Esempio: "Quanta energia senti?" ha peso `y = 1`. Una risposta 5 dà `t = +1`, quindi spinge verso il caldo. Una risposta 1 spinge verso il freddo.

**Domanda a scelta multipla**: ogni opzione ha già un punto `{x, y}` e il contributo è quel punto.

I pesi e i punti sono in `src/data/questions.js` e si possono ritoccare senza cambiare il codice.

## 2. Punto finale

Il punto è la media dei contributi delle domande a cui si è risposto, moltiplicata per un fattore `GAIN = 1.5` e limitata all'intervallo [-1, 1]. Le domande senza risposta non entrano nella media.

Senza risposte il punto è il centro `(0, 0)`, cioè lo stato neutro.

## 3. Emozione più affine

Per ogni emozione del catalogo si calcola la distanza euclidea dal punto:

```
distanza = √((x_punto - x_emozione)² + (y_punto - y_emozione)²)
```

L'emozione principale è quella con la distanza minima. Le tre successive sono le alternative vicine. A parità di distanza vince l'ordine del catalogo, così il risultato è sempre lo stesso per le stesse risposte.

## Limiti

- È un modello semplificato a due dimensioni: non distingue tutte le sfumature di un'emozione.
- Il risultato è una suggestione per la riflessione, non una diagnosi.
- I pesi sono un punto di partenza ragionato, da calibrare con l'uso.

## Test

I test in `tests/algorithm.test.js` verificano che il centro sia neutro, che il punto resti nel piano, che l'ordinamento per distanza sia corretto e che il catalogo abbia id unici e coordinate valide.
