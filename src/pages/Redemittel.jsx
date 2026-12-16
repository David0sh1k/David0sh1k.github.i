import React, { useState, useMemo, useRef } from 'react';
import {
  MessageSquareQuote,
  Search,
  Star,
  Copy,
  Check,
  Mic,
  PenLine,
  Lightbulb
} from 'lucide-react';
import redemittelData from '../data/redemittel.json';
import { useProgress } from '../hooks/useProgress';
import { SpeakButton } from '../components/SpeakButton';
import { UmlautBar } from '../components/UmlautBar';

function highlightPlaceholders(text) {
  const parts = String(text || '').split(/(\[[^\]]+\]|\.\.\.)/g);
  return parts.map((part, i) => {
    if (/^\[[^\]]+\]$/.test(part) || part === '...') {
      return (
        <span
          key={i}
          className="inline-block px-1.5 py-0.5 mx-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

const PART_BADGE = {
  speaking: {
    label: 'Sprechen',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  },
  writing: {
    label: 'Schreiben',
    cls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
  },
  both: {
    label: 'Sprechen + Schreiben',
    cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
  }
};

export function Redemittel() {
  const { progress, toggleFavoriteRedemittel } = useProgress();
  const favoriteIds = progress.favorites?.redemittel || [];

  const [partFilter, setPartFilter] = useState('ALL'); // ALL | speaking | writing | favorites
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const searchRef = useRef(null);

  const handleCopy = async (phrase) => {
    try {
      await navigator.clipboard.writeText(phrase.de);
      setCopiedId(phrase.id);
      setTimeout(() => setCopiedId((prev) => (prev === phrase.id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures on insecure contexts
    }
  };

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return redemittelData
      .map((category) => {
        if (
          partFilter === 'speaking' &&
          category.examPart !== 'speaking' &&
          category.examPart !== 'both'
        ) {
          return null;
        }
        if (
          partFilter === 'writing' &&
          category.examPart !== 'writing' &&
          category.examPart !== 'both'
        ) {
          return null;
        }

        const phrases = (category.phrases || []).filter((p) => {
          if (partFilter === 'favorites' && !favoriteIds.includes(p.id)) return false;
          if (!q) return true;
          return (
            p.de.toLowerCase().includes(q) ||
            p.ru.toLowerCase().includes(q) ||
            (p.note || '').toLowerCase().includes(q)
          );
        });

        if (phrases.length === 0) return null;
        return { ...category, phrases };
      })
      .filter(Boolean);
  }, [partFilter, search, favoriteIds]);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="w-5 h-5 text-blue-500" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Redemittel для экзамена B1
          </h2>
        </div>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Готовые разговорные и письменные клише, которые гарантированно поднимают балл на Goethe / telc B1.
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'ALL', label: 'Все фразы' },
          { id: 'speaking', label: 'Устная (Sprechen)', icon: Mic },
          { id: 'writing', label: 'Письмо (Schreiben)', icon: PenLine },
          { id: 'favorites', label: `Избранное (${favoriteIds.length})`, icon: Star }
        ].map((item) => {
          const Icon = item.icon;
          const active = partFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPartFilter(item.id)}
              className={`touch-manipulation inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition active:scale-95 ${
                active
                  ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Search + UmlautBar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Найти клише на немецком или русском..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm sm:text-base focus:outline-none focus:border-blue-500"
          />
        </div>
        <UmlautBar inputRef={searchRef} value={search} onChange={setSearch} />
      </div>

      {/* Categories & Phrase Cards */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
          <p className="font-bold text-slate-700 dark:text-slate-200">
            {partFilter === 'favorites'
              ? 'В избранном пока нет фраз. Нажмите на звёздочку рядом с нужным клише!'
              : 'По вашему запросу ничего не найдено.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((cat) => {
            const badge = PART_BADGE[cat.examPart] || PART_BADGE.both;
            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                      {cat.title}
                    </h3>
                    {cat.description && (
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {cat.phrases.map((phrase) => {
                    const isFav = favoriteIds.includes(phrase.id);
                    const isCopied = copiedId === phrase.id;

                    return (
                      <div
                        key={phrase.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                              {highlightPlaceholders(phrase.de)}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {phrase.ru}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <SpeakButton text={phrase.de} size="sm" />
                            <button
                              type="button"
                              onClick={() => handleCopy(phrase)}
                              title="Скопировать фразу"
                              className="touch-manipulation h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition"
                            >
                              {isCopied ? (
                                <Check className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavoriteRedemittel(phrase.id)}
                              title={isFav ? 'Убрать из избранного' : 'Добавить в избранное'}
                              className={`touch-manipulation h-8 w-8 rounded-xl border flex items-center justify-center active:scale-95 transition ${
                                isFav
                                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isFav ? 'fill-amber-500' : ''}`} />
                            </button>
                          </div>
                        </div>

                        {phrase.note && (
                          <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <span>{phrase.note}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
