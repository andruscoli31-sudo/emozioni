// Interfaccia di salvataggio separata dalla logica.
// Oggi usa localStorage nel browser; per passare a un backend basta un'altra implementazione
// con gli stessi metodi load() e save(list).

export function createStorage({ key, backend }) {
  return {
    /** Restituisce l'array salvato, o [] se non c'è nulla o il dato è corrotto. */
    load() {
      try {
        const raw = backend.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },
    /** Salva l'array. Restituisce false se il salvataggio non è riuscito (es. spazio pieno). */
    save(list) {
      try {
        backend.setItem(key, JSON.stringify(list));
        return true;
      } catch {
        return false;
      }
    },
  };
}

/** Memoria in memoria, utile per i test. */
export function createMemoryBackend() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}
