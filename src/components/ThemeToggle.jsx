import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';

export function ThemeToggle({ className = '' }) {
  const { progress, updateSettings } = useProgress();
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const toggle = () => {
    const currentlyDark =
      progress.settings.theme === 'dark' ||
      (progress.settings.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    updateSettings({ theme: currentlyDark ? 'light' : 'dark' });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Переключить светлую или тёмную тему"
      title={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      className={`touch-manipulation inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95 transition ${className}`}
    >
      <Sun className="w-5 h-5 hidden dark:block text-amber-400" />
      <Moon className="w-5 h-5 block dark:hidden text-slate-700" />
    </button>
  );
}
