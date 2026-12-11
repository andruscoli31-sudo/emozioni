// Domande della sezione "Come stai?".
//
// type 'scale': risposta da 1 a 5. Il valore viene trasformato in t da -1 a +1
//   (1 -> -1, 3 -> 0, 5 -> +1) e moltiplicato per i pesi:
//   x: contributo sull'asse piacevole ↔ spiacevole (positivo = spiacevole)
//   y: contributo sull'asse caldo ↔ freddo (positivo = caldo)
// type 'choice': una delle opzioni, ognuna con il proprio punto {x, y}.
//
// I pesi sono un punto di partenza: si possono ritoccare senza cambiare il codice.

export const QUESTIONS = [
  {
    id: 'energia',
    type: 'scale',
    text: 'Quanta energia senti in questo momento?',
    low: 'Pochissima',
    high: 'Moltissima',
    weights: { x: 0, y: 1 },
  },
  {
    id: 'serenita',
    type: 'scale',
    text: 'Quanto ti senti sereno/a?',
    low: 'Per niente',
    high: 'Moltissimo',
    weights: { x: -1, y: -0.4 },
  },
  {
    id: 'tensione',
    type: 'scale',
    text: 'Quanta tensione o agitazione hai addosso?',
    low: 'Nessuna',
    high: 'Tantissima',
    weights: { x: 0.8, y: 0.8 },
  },
  {
    id: 'soddisfazione',
    type: 'scale',
    text: 'Quanto sei soddisfatto/a di come sta andando la tua giornata?',
    low: 'Per niente',
    high: 'Molto',
    weights: { x: -1, y: 0.2 },
  },
  {
    id: 'socialita',
    type: 'scale',
    text: 'Quanta voglia hai di stare con altre persone?',
    low: 'Nessuna',
    high: 'Tantissima',
    weights: { x: -0.5, y: 0.3 },
  },
  {
    id: 'stanchezza',
    type: 'scale',
    text: 'Quanto ti senti stanco/a?',
    low: 'Per niente',
    high: 'Moltissimo',
    weights: { x: 0.4, y: -1 },
  },
  {
    id: 'tristezza',
    type: 'scale',
    text: 'Quanta tristezza senti?',
    low: 'Nessuna',
    high: 'Moltissima',
    weights: { x: 0.8, y: -0.8 },
  },
  {
    id: 'curiosita',
    type: 'scale',
    text: 'Quanta curiosità hai verso ciò che non conosci?',
    low: 'Nessuna',
    high: 'Tantissima',
    weights: { x: -0.7, y: 0.5 },
  },
  {
    id: 'preoccupazione',
    type: 'scale',
    text: 'Quanto ti preoccupa il futuro?',
    low: 'Per niente',
    high: 'Moltissimo',
    weights: { x: 0.6, y: 0.4 },
  },
  {
    id: 'gratitudine',
    type: 'scale',
    text: 'Quanta gratitudine senti per qualcosa o qualcuno?',
    low: 'Nessuna',
    high: 'Tanta',
    weights: { x: -0.8, y: 0 },
  },
  {
    id: 'mente',
    type: 'choice',
    text: 'Cosa occupa di più la tua mente?',
    options: [
      { label: 'Lavoro o studio', x: 0.2, y: 0.3 },
      { label: 'Le relazioni con gli altri', x: -0.3, y: 0.1 },
      { label: 'Il mio corpo e come sto', x: 0, y: -0.3 },
      { label: 'Una decisione da prendere', x: 0.3, y: 0.5 },
      { label: 'Niente di particolare', x: -0.2, y: -0.5 },
    ],
  },
  {
    id: 'luogo',
    type: 'choice',
    text: 'In quale luogo vorresti essere adesso?',
    options: [
      { label: 'In un bosco silenzioso', x: -0.6, y: -0.7 },
      { label: 'A una festa con gli amici', x: -0.7, y: 0.9 },
      { label: 'In una città da esplorare', x: -0.3, y: 0.5 },
      { label: 'A casa, nel mio letto', x: -0.2, y: -0.8 },
    ],
  },
  {
    id: 'tempo',
    type: 'choice',
    text: 'Come scorre il tempo dentro di te?',
    options: [
      { label: 'Veloce e pieno', x: 0, y: 0.8 },
      { label: 'Lento e sospeso', x: 0.1, y: -0.6 },
      { label: 'Ordinato, come previsto', x: -0.2, y: 0 },
      { label: 'Confuso, senza un ritmo', x: 0.5, y: 0.2 },
    ],
  },
];
