import React, { useState } from 'react';
import { ArrowBigUp } from 'lucide-react';

const LOWER_CHARS = ['ä', 'ö', 'ü', 'ß'];
const UPPER_CHARS = ['Ä', 'Ö', 'Ü', 'ß'];

/**
 * Clickable German umlaut keyboard bar rendered below every German text input.
 * Prevents focus loss on mobile & desktop and inserts characters at the cursor position.
 */
export function UmlautBar({
  inputRef,
  value = '',
  onChange,
  disabled = false,
  extraKeys = [],
  className = ''
}) {
  const [uppercase, setUppercase] = useState(false);

  const chars = uppercase ? UPPER_CHARS : LOWER_CHARS;

  const insertText = (textToInsert) => {
    if (disabled || typeof onChange !== 'function') return;

    const inputEl = inputRef?.current;
    const currentValue = typeof value === 'string' ? value : '';

    if (inputEl && typeof inputEl.selectionStart === 'number') {
      const start = inputEl.selectionStart;
      const end = inputEl.selectionEnd ?? start;
      const nextValue = currentValue.slice(0, start) + textToInsert + currentValue.slice(end);
      const nextCursor = start + textToInsert.length;

      onChange(nextValue);

      requestAnimationFrame(() => {
        if (inputRef?.current) {
          inputRef.current.focus();
          try {
            inputRef.current.setSelectionRange(nextCursor, nextCursor);
          } catch {
            // Some input types do not support setSelectionRange
          }
        }
      });
    } else {
      onChange(currentValue + textToInsert);
      requestAnimationFrame(() => {
        inputRef?.current?.focus();
      });
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2 select-none ${className}`}
      role="group"
      aria-label="Немецкие умлауты и эсцет"
    >
      {chars.map((char) => (
        <button
          key={char}
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insertText(char)}
          className="touch-manipulation flex-1 sm:flex-none min-w-[48px] min-h-[44px] px-3 py-2 rounded-xl font-bold text-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-xs hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95 active:bg-blue-50 dark:active:bg-blue-950/50 transition disabled:opacity-40 disabled:pointer-events-none"
          title={`Вставить ${char}`}
        >
          {char}
        </button>
      ))}

      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setUppercase((u) => !u)}
        aria-pressed={uppercase}
        title="Переключить регистр (Ä, Ö, Ü)"
        className={`touch-manipulation min-w-[44px] min-h-[44px] px-2.5 py-2 rounded-xl border flex items-center justify-center transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none ${
          uppercase
            ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
        }`}
      >
        <ArrowBigUp className="w-5 h-5" />
      </button>

      {extraKeys.length > 0 && (
        <div className="flex items-center gap-1.5 ml-auto">
          {extraKeys.map((key) => (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertText(key)}
              className="touch-manipulation min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition disabled:opacity-40"
            >
              {key.trim()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
