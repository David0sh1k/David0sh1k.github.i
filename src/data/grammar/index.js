const modules = import.meta.glob('./*.json', { eager: true });

const LEVEL_ORDER = { A1: 1, A2: 2, B1: 3 };

export const grammarLessons = Object.values(modules)
  .map((mod) => mod.default || mod)
  .sort((a, b) => {
    const levelDiff = (LEVEL_ORDER[a.level] || 99) - (LEVEL_ORDER[b.level] || 99);
    if (levelDiff !== 0) return levelDiff;
    if ((a.order ?? 999) !== (b.order ?? 999)) return (a.order ?? 999) - (b.order ?? 999);
    return (a.id || '').localeCompare(b.id || '');
  });

export function getLessonById(id) {
  return grammarLessons.find((lesson) => lesson.id === id) || null;
}
