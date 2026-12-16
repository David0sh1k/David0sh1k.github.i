import React, { useMemo } from 'react';
import {
  Flame,
  BookOpen,
  Layers,
  Dumbbell,
  MessageSquareQuote,
  ArrowRight,
  CheckCircle2,
  Target,
  Sparkles
} from 'lucide-react';
import { grammarLessons } from '../data/grammar';
import { getAllVocabCards } from '../data/vocab';
import { useProgress } from '../hooks/useProgress';
import { getDeckStats } from '../hooks/useSRS';
import { GenderLegend } from '../components/GenderBadge';

const LEVEL_META = [
  {
    level: 'A1',
    title: 'База и выживание',
    color: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  },
  {
    level: 'A2',
    title: 'Уверенный быт',
    color: 'from-blue-500 to-cyan-500',
    badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
  },
  {
    level: 'B1',
    title: 'Экзамен и свобода',
    color: 'from-violet-500 to-indigo-500',
    badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
  }
];

export function Dashboard({ onNavigate }) {
  const { progress, activeStreak, todayTotal } = useProgress();

  const allCards = useMemo(() => getAllVocabCards(), []);
  const srsStats = useMemo(() => getDeckStats(allCards, progress.srs), [allCards, progress.srs]);

  const levelProgress = useMemo(() => {
    return LEVEL_META.map((meta) => {
      const lessons = grammarLessons.filter((l) => l.level === meta.level);
      const completed = lessons.filter((l) => progress.grammar?.[l.id]?.completed).length;
      const pct = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;
      return { ...meta, total: lessons.length, completed, pct };
    });
  }, [progress.grammar]);

  const nextLesson = useMemo(() => {
    return (
      grammarLessons.find((l) => !progress.grammar?.[l.id]?.completed) ||
      grammarLessons[0] ||
      null
    );
  }, [progress.grammar]);

  const totalDrillAttempts = useMemo(() => {
    const d = progress.drills || {};
    return (
      (d.articles?.attempts || 0) +
      (d.cases?.attempts || 0) +
      (d.satzbau?.attempts || 0) +
      (d.verbs?.attempts || 0) +
      (d.verbPreps?.attempts || 0)
    );
  }, [progress.drills]);

  const dailyGoal = progress.settings?.dailyGoal || 20;
  const goalPct = Math.min(100, Math.round((todayTotal / dailyGoal) * 100));

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white p-5 sm:p-7 shadow-lg relative overflow-hidden">
        {/* Decorative gender stripes */}
        <div className="flex items-center gap-1.5 mb-4">
          <span className="h-1.5 w-8 rounded-full bg-blue-500" />
          <span className="h-1.5 w-8 rounded-full bg-rose-500" />
          <span className="h-1.5 w-8 rounded-full bg-emerald-500" />
          <span className="h-1.5 w-8 rounded-full bg-amber-500" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Guten Tag! Готов к немецкому?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl">
              Грамматика на пальцах, тренажёры на автоматизм и умные карточки SRS — всё работает офлайн.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 flex items-center gap-2">
              <Flame className="w-5 h-5 fill-amber-400 text-amber-400" />
              <div>
                <div className="text-lg font-extrabold leading-none">{activeStreak} дн.</div>
                <div className="text-[11px] text-slate-300">Серия</div>
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-lg font-extrabold leading-none">
                  {todayTotal}/{dailyGoal}
                </div>
                <div className="text-[11px] text-slate-300">Сегодня</div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily goal progress bar */}
        <div className="mt-5">
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Today's SRS Cards + Next Lesson */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Cards due today */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <Layers className="w-4 h-4" />
                Карточки на сегодня
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Изучено: {srsStats.learned}/{srsStats.total}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                {srsStats.due}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                слов ждут повторения
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Новых: {srsStats.newCount} · К повторению: {srsStats.reviewDue}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('vocab', 'all')}
            className="touch-manipulation w-full py-3 px-4 rounded-2xl font-extrabold text-sm bg-blue-500 hover:bg-blue-600 text-white active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            {srsStats.due > 0 ? 'Начать повторение' : 'Открыть словарь'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Next Grammar Lesson */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <BookOpen className="w-4 h-4" />
                Рекомендуемый урок
              </span>
              {nextLesson && (
                <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  {nextLesson.level}
                </span>
              )}
            </div>
            {nextLesson ? (
              <>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {nextLesson.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                  {nextLesson.shortDesc}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">Все доступные уроки пройдены!</p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              nextLesson ? onNavigate('grammar', nextLesson.id) : onNavigate('grammar')
            }
            className="touch-manipulation w-full py-3 px-4 rounded-2xl font-extrabold text-sm bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition flex items-center justify-center gap-2"
          >
            Открыть урок
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Progress A1 / A2 / B1 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Прогресс по уровням A1 → B1
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Дриллов решено: {totalDrillAttempts}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {levelProgress.map((item) => (
            <button
              key={item.level}
              type="button"
              onClick={() => onNavigate('grammar')}
              className="touch-manipulation text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-blue-400 transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-lg text-sm font-extrabold ${item.badge}`}>
                  {item.level}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {item.total > 0 ? `${item.completed} / ${item.total} ур.` : 'Скоро'}
                </span>
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</p>
                <div className="mt-2 w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-300`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Start Trainers */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Быстрый старт</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {[
            {
              title: 'Артикли',
              sub: 'der / die / das',
              accent: 'border-l-4 border-l-blue-500',
              onClick: () => onNavigate('drills', 'articles')
            },
            {
              title: 'Падежи',
              sub: 'Akk · Dat · Gen',
              accent: 'border-l-4 border-l-rose-500',
              onClick: () => onNavigate('drills', 'cases')
            },
            {
              title: 'Satzbau',
              sub: 'Порядок слов',
              accent: 'border-l-4 border-l-emerald-500',
              onClick: () => onNavigate('drills', 'satzbau')
            },
            {
              title: '3 формы',
              sub: 'Сильные глаголы',
              accent: 'border-l-4 border-l-amber-500',
              onClick: () => onNavigate('drills', 'verbs')
            },
            {
              title: 'Управление',
              sub: 'Verben + Präp.',
              accent: 'border-l-4 border-l-violet-500 col-span-2 sm:col-span-1',
              onClick: () => onNavigate('drills', 'verbPreps')
            }
          ].map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={tile.onClick}
              className={`touch-manipulation text-left rounded-2xl border border-slate-200 dark:border-slate-800 ${tile.accent} bg-white dark:bg-slate-900 p-4 hover:shadow-sm active:scale-[0.98] transition`}
            >
              <Dumbbell className="w-4 h-4 text-slate-400 mb-2" />
              <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                {tile.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{tile.sub}</div>
            </button>
          ))}
        </div>

        {/* Redemittel shortcut */}
        <button
          type="button"
          onClick={() => onNavigate('redemittel')}
          className="touch-manipulation w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3 hover:border-blue-400 active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                Шпаргалка Redemittel B1
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Клише для устной части (Sprechen) и писем (Schreiben)
              </div>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Gender Color Reminder Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          Цветовая система родов во всём приложении
        </div>
        <GenderLegend />
      </section>
    </div>
  );
}
