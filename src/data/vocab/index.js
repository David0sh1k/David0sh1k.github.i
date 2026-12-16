const modules = import.meta.glob('./*.json', { eager: true });

export const vocabDecks = Object.values(modules)
  .map((mod) => mod.default || mod)
  .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'ru'));

export function getDeckById(id) {
  return vocabDecks.find((deck) => deck.id === id) || null;
}

export function getAllVocabCards() {
  return vocabDecks.flatMap((deck) =>
    (deck.cards || []).map((card) => ({ ...card, deckId: deck.id, deckTitle: deck.title }))
  );
}
