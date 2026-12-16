import React from 'react';
import { Volume2, Turtle } from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech';

export function SpeakButton({
  text,
  size = 'md',
  showSlow = false,
  label = '',
  className = ''
}) {
  const { speak, speakingText, isSupported } = useSpeech();

  if (!isSupported || !text) return null;

  const isPlaying = speakingText === text;

  const sizeClass = {
    sm: 'h-8 min-w-8 px-2 text-xs',
    md: 'h-10 min-w-10 px-2.5 text-sm',
    lg: 'h-11 min-w-11 px-3.5 text-sm'
  }[size];

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          speak(text);
        }}
        title="Произнести по-немецки (de-DE)"
        aria-label={`Произнести: ${text}`}
        className={`touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border font-medium transition active:scale-95 ${sizeClass} ${
          isPlaying
            ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400'
        }`}
      >
        <Volume2 className={`w-4 h-4 shrink-0 ${isPlaying ? 'animate-pulse' : ''}`} />
        {label && <span>{label}</span>}
      </button>

      {showSlow && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            speak(text, { slow: true });
          }}
          title="Произнести медленно"
          aria-label={`Произнести медленно: ${text}`}
          className={`touch-manipulation inline-flex items-center justify-center rounded-xl border bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition ${sizeClass}`}
        >
          <Turtle className="w-4 h-4 shrink-0" />
        </button>
      )}
    </div>
  );
}
