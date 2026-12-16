import React from 'react';

export const GENDER_STYLES = {
  der: {
    key: 'der',
    article: 'der',
    label: 'м.р.',
    fullLabel: 'Мужской род',
    solid: 'bg-blue-500 text-white border-blue-500',
    soft: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35',
    text: 'text-blue-600 dark:text-blue-400',
    ring: 'ring-blue-500/40',
    dot: 'bg-blue-500',
    button:
      'bg-blue-500/10 hover:bg-blue-500/20 active:bg-blue-500/30 text-blue-700 dark:text-blue-300 border-blue-500/40'
  },
  die: {
    key: 'die',
    article: 'die',
    label: 'ж.р.',
    fullLabel: 'Женский род',
    solid: 'bg-rose-500 text-white border-rose-500',
    soft: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35',
    text: 'text-rose-600 dark:text-rose-400',
    ring: 'ring-rose-500/40',
    dot: 'bg-rose-500',
    button:
      'bg-rose-500/10 hover:bg-rose-500/20 active:bg-rose-500/30 text-rose-700 dark:text-rose-300 border-rose-500/40'
  },
  das: {
    key: 'das',
    article: 'das',
    label: 'ср.р.',
    fullLabel: 'Средний род',
    solid: 'bg-emerald-500 text-white border-emerald-500',
    soft: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
    text: 'text-emerald-600 dark:text-emerald-400',
    ring: 'ring-emerald-500/40',
    dot: 'bg-emerald-500',
    button:
      'bg-emerald-500/10 hover:bg-emerald-500/20 active:bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
  },
  plural: {
    key: 'plural',
    article: 'die',
    label: 'мн.ч.',
    fullLabel: 'Множественное число',
    solid: 'bg-amber-500 text-slate-950 border-amber-500',
    soft: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40',
    text: 'text-amber-600 dark:text-amber-400',
    ring: 'ring-amber-500/40',
    dot: 'bg-amber-500',
    button:
      'bg-amber-500/10 hover:bg-amber-500/20 active:bg-amber-500/30 text-amber-800 dark:text-amber-300 border-amber-500/40'
  }
};

export function getGenderStyle(article, isPlural = false) {
  if (isPlural || article === 'plural' || article === 'pl') {
    return GENDER_STYLES.plural;
  }
  const normalized = (article || '').toLowerCase().trim();
  if (normalized === 'der') return GENDER_STYLES.der;
  if (normalized === 'die') return GENDER_STYLES.die;
  if (normalized === 'das') return GENDER_STYLES.das;
  return null;
}

/**
 * Detects gender color for grammar table cells like "der (м.р.)", "die (мн.ч.)", etc.
 */
export function detectCellGender(cellText) {
  if (!cellText || typeof cellText !== 'string') return null;
  const s = cellText.trim().toLowerCase();
  if (s.includes('мн.ч') || s.includes('plural') || s.includes('pl.')) return GENDER_STYLES.plural;
  if (s.startsWith('der ') || s === 'der' || s.includes('(м.р')) return GENDER_STYLES.der;
  if (s.startsWith('die ') || s === 'die' || s.includes('(ж.р')) return GENDER_STYLES.die;
  if (s.startsWith('das ') || s === 'das' || s.includes('(ср.р')) return GENDER_STYLES.das;
  return null;
}

export function GenderBadge({
  article,
  isPlural = false,
  size = 'md',
  variant = 'soft',
  showLabel = false,
  className = ''
}) {
  const style = getGenderStyle(article, isPlural);
  if (!style) return null;

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[11px] rounded-md',
    sm: 'px-2 py-0.5 text-xs rounded-lg',
    md: 'px-2.5 py-1 text-sm rounded-lg',
    lg: 'px-3.5 py-1.5 text-base rounded-xl'
  }[size];

  const colorClass = variant === 'solid' ? style.solid : style.soft;

  return (
    <span
      className={`inline-flex items-center gap-1 font-bold tracking-tight border ${sizeClasses} ${colorClass} ${className}`}
    >
      <span>{style.article}</span>
      {showLabel && <span className="font-medium opacity-80 text-[0.82em]">({style.label})</span>}
    </span>
  );
}

/**
 * Splits a German noun phrase like "der Schlüssel" into a color-coded article + noun
 */
export function GenderedWord({
  de,
  article,
  plural,
  hideArticle = false,
  size = 'md',
  className = ''
}) {
  const style = getGenderStyle(article);
  const raw = (de || '').trim();
  const nounWithoutArticle =
    style && raw.toLowerCase().startsWith(`${style.article} `)
      ? raw.slice(style.article.length + 1)
      : raw;

  const textSize = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl'
  }[size];

  return (
    <div className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <div className="inline-flex flex-wrap items-center gap-2">
        {style && !hideArticle && (
          <GenderBadge article={style.article} size={size === 'xl' ? 'lg' : size === 'lg' ? 'md' : 'sm'} />
        )}
        {style && hideArticle && (
          <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-400">
            ???
          </span>
        )}
        <span className={`font-bold tracking-tight text-slate-900 dark:text-slate-50 ${textSize}`}>
          {style ? nounWithoutArticle : raw}
        </span>
      </div>
      {plural && plural !== '—' && !hideArticle && (
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>мн.ч.: {plural.startsWith('die ') ? plural : `die ${plural}`}</span>
        </span>
      )}
    </div>
  );
}

export function GenderLegend({ compact = false, className = '' }) {
  const items = [
    { key: 'der', text: 'der (м.р.)', dot: 'bg-blue-500', badge: GENDER_STYLES.der.soft },
    { key: 'die', text: 'die (ж.р.)', dot: 'bg-rose-500', badge: GENDER_STYLES.die.soft },
    { key: 'das', text: 'das (ср.р.)', dot: 'bg-emerald-500', badge: GENDER_STYLES.das.soft },
    { key: 'plural', text: 'die (мн.ч.)', dot: 'bg-amber-500', badge: GENDER_STYLES.plural.soft }
  ];

  return (
    <div className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${className}`}>
      {items.map((item) => (
        <span
          key={item.key}
          className={`inline-flex items-center gap-1.5 border font-semibold ${item.badge} ${
            compact ? 'px-2 py-0.5 text-[11px] rounded-md' : 'px-2.5 py-1 text-xs rounded-lg'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${item.dot}`} />
          {item.text}
        </span>
      ))}
    </div>
  );
}
