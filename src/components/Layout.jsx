import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Dumbbell,
  Layers,
  MessageSquareQuote,
  Settings as SettingsIcon,
  Flame
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useProgress } from '../hooks/useProgress';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Главная', shortLabel: 'Главная', icon: LayoutDashboard },
  { id: 'grammar', label: 'Грамматика', shortLabel: 'Уроки', icon: BookOpen },
  { id: 'drills', label: 'Тренажёры', shortLabel: 'Дриллы', icon: Dumbbell },
  { id: 'vocab', label: 'Словарь SRS', shortLabel: 'Слова', icon: Layers },
  { id: 'redemittel', label: 'Redemittel B1', shortLabel: 'Клише', icon: MessageSquareQuote },
  { id: 'settings', label: 'Настройки', shortLabel: 'Настр.', icon: SettingsIcon }
];

const MOBILE_BOTTOM_TABS = NAV_ITEMS.slice(0, 5);

export function Layout({ activePage, onNavigate, children }) {
  const { activeStreak, todayTotal, progress } = useProgress();
  const dailyGoal = progress.settings.dailyGoal || 20;
  const goalPct = Math.min(100, Math.round((todayTotal / dailyGoal) * 100));

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-30">
        {/* Brand */}
        <div className="px-5 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full text-left group"
          >
            <div className="flex items-center gap-1.5 mb-2">
              <span className="h-1.5 w-6 rounded-full bg-blue-500" />
              <span className="h-1.5 w-6 rounded-full bg-rose-500" />
              <span className="h-1.5 w-6 rounded-full bg-emerald-500" />
              <span className="h-1.5 w-6 rounded-full bg-amber-500" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                  Deutsch B1
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  A1 → B1 Master · Офлайн PWA
                </p>
              </div>
              <ThemeToggle />
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition ${
                  active
                    ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/20'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Daily Progress Footer Card */}
        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="text-slate-600 dark:text-slate-300">Цель на сегодня</span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {activeStreak} дн.
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500 transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Выполнено: <strong className="text-slate-700 dark:text-slate-200">{todayTotal}</strong> / {dailyGoal}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5">
        <div className="flex items-center justify-between gap-2 max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex flex-col gap-0.5">
              <span className="w-2.5 h-1 rounded-full bg-blue-500" />
              <span className="w-2.5 h-1 rounded-full bg-rose-500" />
              <span className="w-2.5 h-1 rounded-full bg-emerald-500" />
              <span className="w-2.5 h-1 rounded-full bg-amber-500" />
            </div>
            <div>
              <span className="block text-base font-extrabold leading-tight tracking-tight">
                Deutsch B1
              </span>
              <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                A1 → B1 Master
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold"
              title="Дней подряд"
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{activeStreak}</span>
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Настройки"
              title="Настройки"
              className={`touch-manipulation inline-flex items-center justify-center w-10 h-10 rounded-xl border transition active:scale-95 ${
                activePage === 'settings'
                  ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 md:pl-64 lg:pl-72 w-full">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 md:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Мобильная навигация"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 max-w-xl mx-auto px-1 py-1.5">
          {MOBILE_BOTTOM_TABS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`touch-manipulation flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition active:scale-95 ${
                  active
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-500/10'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className="text-[11px] font-semibold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
