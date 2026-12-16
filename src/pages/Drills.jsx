import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  Flame,
  Lightbulb,
  Undo2,
  RotateCcw,
  Search,
  Table2,
  Dumbbell,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import articlesData from '../data/drills/articles.json';
import casesData from '../data/drills/cases.json';
import satzbauData from '../data/drills/satzbau.json';
import verbPrepsData from '../data/drills/verb_prepositions.json';
import dawoData from '../data/drills/verb_prepositions_dawo.json';
import verbsData from '../data/verbs.json';
import { useProgress } from '../hooks/useProgress';
import { GenderBadge, GENDER_STYLES, GenderLegend } from '../components/GenderBadge';
import { UmlautBar } from '../components/UmlautBar';
import { SpeakButton } from '../components/SpeakButton';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalize(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?])/g, '$1')
    .toLowerCase();
}

const DRILL_TABS = [
  { id: 'articles', label: 'Артикли', sub: 'der / die / das' },
  { id: 'cases', label: 'Падежи', sub: 'Akk · Dat · Gen' },
  { id: 'satzbau', label: 'Satzbau', sub: 'Порядок слов' },
  { id: 'verbs', label: '3 формы', sub: 'Глаголы + Таблица' },
  { id: 'verbPreps', label: 'Управление', sub: 'Verben + Präp.' }
];

const TOPIC_LABELS = {
  ALL: 'Все темы',
  akkusativ: 'Akkusativ',
  dativ: 'Dativ',
  wechsel: 'Wechsel (Wo/Wohin)',
  genitiv: 'Genitiv'
};

/* ============================================================
   1. ARTICLES DRILL (der / die / das + Hotkeys 1 / 2 / 3)
   ============================================================ */
function ArticlesTrainer() {
  const { progress, recordDrillAttempt } = useProgress();
  const stats = progress.drills?.articles || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };

  const [queue, setQueue] = useState(() => shuffle(articlesData));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);

  const current = queue[idx] || articlesData[0];
  const answered = picked !== null;
  const isCorrect = answered && picked === current.article;

  const handleNext = useCallback(() => {
    setPicked(null);
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(articlesData));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
  }, [idx, queue.length]);

  const handlePick = useCallback(
    (article) => {
      if (answered) return;
      setPicked(article);
      recordDrillAttempt('articles', article === current.article);
    },
    [answered, current.article, recordDrillAttempt]
  );

  // Hotkeys: 1 = der, 2 = die, 3 = das, Enter/Space = next
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (!answered) {
        if (e.key === '1') {
          e.preventDefault();
          handlePick('der');
        } else if (e.key === '2') {
          e.preventDefault();
          handlePick('die');
        } else if (e.key === '3') {
          e.preventDefault();
          handlePick('das');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, handlePick, handleNext]);

  const accuracy =
    stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Top stats strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
            Серия: {stats.streak}
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            Рекорд: <strong>{stats.bestStreak}</strong>
          </span>
        </div>
        <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
          Точность: {accuracy}% ({stats.correct}/{stats.attempts})
        </span>
      </div>

      {/* Main Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs text-center space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Слово {idx + 1} / {queue.length}
          </span>
          <SpeakButton
            text={answered ? `${current.article} ${current.word}` : current.word}
            size="sm"
          />
        </div>

        <div className="py-3 space-y-2.5">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {answered ? (
              <GenderBadge article={current.article} size="lg" variant="solid" />
            ) : (
              <span className="px-3.5 py-1.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-400 font-bold text-base">
                ???
              </span>
            )}
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {current.word}
            </h3>
          </div>
          <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium">
            {current.ru}
          </p>
        </div>

        {/* 3 strict gender buttons */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {[
            { article: 'der', hotkey: '1', label: 'м.р.' },
            { article: 'die', hotkey: '2', label: 'ж.р.' },
            { article: 'das', hotkey: '3', label: 'ср.р.' }
          ].map(({ article, hotkey, label }) => {
            const style = GENDER_STYLES[article];
            let stateClass = style.button;

            if (answered) {
              if (article === current.article) {
                stateClass = `${style.solid} ring-4 ${style.ring} shadow-md`;
              } else if (article === picked) {
                stateClass = 'bg-slate-200 dark:bg-slate-800 text-slate-500 border-rose-500 border-2 opacity-80';
              } else {
                stateClass = 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 border-slate-200 dark:border-slate-800 opacity-45';
              }
            }

            return (
              <button
                key={article}
                type="button"
                disabled={answered}
                onClick={() => handlePick(article)}
                className={`touch-manipulation relative flex flex-col items-center justify-center py-4 sm:py-5 px-2 rounded-2xl border-2 font-extrabold transition active:scale-95 ${stateClass}`}
              >
                <span className="hidden sm:inline-flex absolute top-2 left-2.5 text-[11px] font-bold opacity-60 px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
                  {hotkey}
                </span>
                <span className="text-xl sm:text-2xl leading-none">{article}</span>
                <span className="mt-1 text-xs font-semibold opacity-80">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Hint & Plural Reveal */}
        {answered ? (
          <div
            className={`rounded-2xl p-4 border text-left space-y-2.5 animate-pop-in ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span className="font-bold text-slate-900 dark:text-white">
                  {isCorrect ? 'Точно!' : `Правильно: ${current.article} ${current.word}`}
                </span>
              </div>

              {current.plural && current.plural !== '—' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold border bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  мн.ч.: die {current.plural}
                </span>
              )}
            </div>

            {current.hint && (
              <p className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{current.hint}</span>
              </p>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="touch-manipulation w-full mt-1 py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition flex items-center justify-center gap-2"
            >
              Следующее слово
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <p className="hidden sm:block text-xs text-slate-400 dark:text-slate-500">
            Горячие клавиши: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">1</kbd> der ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">2</kbd> die ·{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">3</kbd> das
          </p>
        )}
      </div>

      <GenderLegend className="justify-center" />
    </div>
  );
}

/* ============================================================
   2. CASES DRILL (Akkusativ / Dativ / Wechsel / Genitiv)
   ============================================================ */
function CasesTrainer() {
  const { progress, recordDrillAttempt } = useProgress();
  const stats = progress.drills?.cases || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };

  const availableTopics = useMemo(() => {
    const set = new Set(casesData.map((c) => c.topic));
    return ['ALL', ...Array.from(set)];
  }, []);

  const [topic, setTopic] = useState('ALL');
  const [queue, setQueue] = useState(() => shuffle(casesData));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);

  const filteredPool = useMemo(
    () => (topic === 'ALL' ? casesData : casesData.filter((c) => c.topic === topic)),
    [topic]
  );

  useEffect(() => {
    setQueue(shuffle(filteredPool));
    setIdx(0);
    setPicked(null);
  }, [filteredPool]);

  const current = queue[idx] || filteredPool[0];
  const answered = picked !== null;
  const isCorrect = answered && picked === current?.answer;

  const handlePick = (option) => {
    if (answered || !current) return;
    setPicked(option);
    recordDrillAttempt('cases', option === current.answer);
  };

  const handleNext = () => {
    setPicked(null);
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(filteredPool));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (!current) return null;

  const filledSentence = current.sentence.replace(/___+/g, current.answer);
  const parts = current.sentence.split(/(___+)/g);

  return (
    <div className="space-y-4">
      {/* Topic Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {availableTopics.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            className={`touch-manipulation px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition active:scale-95 ${
              topic === t
                ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
            }`}
          >
            {TOPIC_LABELS[t] || t}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm">
        <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
          <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
          Серия: {stats.streak}
        </span>
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Решено: {stats.correct}/{stats.attempts}
        </span>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400">
            {TOPIC_LABELS[current.topic] || current.topic}
          </span>
          <span className="text-xs font-semibold text-slate-400">
            {idx + 1} / {queue.length}
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-xl sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
            {parts.map((p, i) =>
              /^___+$/.test(p) ? (
                <span
                  key={i}
                  className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg border ${
                    answered
                      ? isCorrect
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                      : 'border-b-2 border-dashed border-blue-500 text-blue-500 min-w-[60px] text-center'
                  }`}
                >
                  {answered ? current.answer : '___'}
                </span>
              ) : (
                <React.Fragment key={i}>{p}</React.Fragment>
              )
            )}
          </p>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">{current.ru}</p>
        </div>

        {/* Options */}
        <div className="grid grid-cols-2 gap-2.5">
          {(current.options || []).map((opt) => {
            let style =
              'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 text-slate-900 dark:text-slate-100';
            if (answered) {
              if (opt === current.answer) {
                style =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-extrabold';
              } else if (opt === picked) {
                style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
              } else {
                style = 'border-slate-200 dark:border-slate-800 opacity-45';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() => handlePick(opt)}
                className={`touch-manipulation min-h-[54px] px-4 py-3 rounded-2xl border-2 text-lg font-bold transition active:scale-95 ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {answered && (
          <div
            className={`rounded-2xl p-4 border space-y-2.5 animate-pop-in ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span className="font-bold text-slate-900 dark:text-white">
                  {isCorrect ? 'Отлично!' : `Правильно: ${current.answer}`}
                </span>
              </div>
              <SpeakButton text={filledSentence} size="sm" />
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {current.explanation}
            </p>

            <button
              type="button"
              onClick={handleNext}
              className="touch-manipulation w-full py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
            >
              Дальше →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   3. SATZBAU DRILL (Word Order Builder)
   ============================================================ */
function SatzbauTrainer() {
  const { progress, recordDrillAttempt } = useProgress();
  const stats = progress.drills?.satzbau || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };

  const [level, setLevel] = useState('ALL');
  const pool = useMemo(
    () => (level === 'ALL' ? satzbauData : satzbauData.filter((s) => s.level === level)),
    [level]
  );

  const [queue, setQueue] = useState(() => shuffle(satzbauData));
  const [idx, setIdx] = useState(0);
  const [bank, setBank] = useState([]);
  const [built, setBuilt] = useState([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    const nextQueue = shuffle(pool);
    setQueue(nextQueue);
    setIdx(0);
  }, [pool]);

  const current = queue[idx] || pool[0];

  const loadSentence = useCallback((item, indexKey) => {
    if (!item) return;
    const tokens = (item.words || []).map((w, i) => ({ id: `${indexKey}_${i}`, word: w }));
    setBank(shuffle(tokens));
    setBuilt([]);
    setChecked(false);
    setIsCorrect(false);
  }, []);

  useEffect(() => {
    loadSentence(current, `${level}_${idx}`);
  }, [current, level, idx, loadSentence]);

  const pickWord = (token) => {
    if (checked) return;
    setBank((prev) => prev.filter((t) => t.id !== token.id));
    setBuilt((prev) => [...prev, token]);
  };

  const removeWord = (token) => {
    if (checked) return;
    setBuilt((prev) => prev.filter((t) => t.id !== token.id));
    setBank((prev) => [...prev, token]);
  };

  const handleCheck = () => {
    if (checked || !current || built.length === 0) return;
    const userText = built.map((t) => t.word).join(' ');
    const ok = normalize(userText) === normalize(current.answer);
    setChecked(true);
    setIsCorrect(ok);
    recordDrillAttempt('satzbau', ok);
  };

  const handleNext = () => {
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(pool));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (!current) return null;

  return (
    <div className="space-y-4">
      {/* Level Filter */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          {['ALL', 'A1', 'A2', 'B1'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`touch-manipulation px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition active:scale-95 ${
                level === lvl
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              {lvl === 'ALL' ? 'Все уровни' : lvl}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
          <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
          {stats.streak}
        </span>
      </div>

      {/* Builder Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Уровень {current.level}
          </span>
          <span className="text-xs text-slate-400 font-semibold">
            {idx + 1} / {queue.length}
          </span>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Соберите предложение по-немецки
          </p>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {current.ru}
          </h3>
        </div>

        {/* Target drop zone */}
        <div className="min-h-[82px] p-3.5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center">
          {built.length === 0 ? (
            <span className="text-sm text-slate-400">Нажимайте на слова ниже...</span>
          ) : (
            built.map((token) => (
              <button
                key={token.id}
                type="button"
                disabled={checked}
                onClick={() => removeWord(token)}
                className="touch-manipulation px-3.5 py-2 rounded-xl font-bold text-sm sm:text-base bg-blue-500 text-white shadow-xs active:scale-95 transition"
              >
                {token.word}
              </button>
            ))
          )}
        </div>

        {/* Word bank */}
        <div className="flex flex-wrap gap-2">
          {bank.map((token) => (
            <button
              key={token.id}
              type="button"
              disabled={checked}
              onClick={() => pickWord(token)}
              className="touch-manipulation min-h-[44px] px-3.5 py-2 rounded-xl font-semibold text-sm sm:text-base bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:border-blue-400 shadow-xs active:scale-95 transition"
            >
              {token.word}
            </button>
          ))}
        </div>

        {!checked ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              disabled={built.length === 0}
              className="touch-manipulation flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition disabled:opacity-40"
            >
              Проверить
            </button>
            <button
              type="button"
              disabled={built.length === 0}
              onClick={() => removeWord(built[built.length - 1])}
              className="touch-manipulation inline-flex items-center gap-1.5 px-4 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <Undo2 className="w-4 h-4" />
              Назад
            </button>
            <button
              type="button"
              disabled={built.length === 0}
              onClick={() => loadSentence(current, `${level}_${idx}_reset`)}
              className="touch-manipulation inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40"
              title="Очистить"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            className={`rounded-2xl p-4 border space-y-3 animate-pop-in ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                  <span className="font-bold text-slate-900 dark:text-white">
                    {isCorrect ? 'Идеальный порядок слов!' : 'Правильный порядок:'}
                  </span>
                </div>
                <p className="text-base font-extrabold text-slate-900 dark:text-white">
                  {current.answer}
                </p>
              </div>
              <SpeakButton text={current.answer} size="sm" showSlow />
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="touch-manipulation w-full py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
            >
              Следующее предложение →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   4. VERBS 3 FORMS DRILL + REFERENCE TABLE
   ============================================================ */
function VerbsTrainer() {
  const { progress, recordDrillAttempt } = useProgress();
  const stats = progress.drills?.verbs || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };

  const [mode, setMode] = useState('drill'); // 'drill' | 'table'
  const [level, setLevel] = useState('ALL');
  const [auxFilter, setAuxFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Drill state
  const drillPool = useMemo(
    () => (level === 'ALL' ? verbsData : verbsData.filter((v) => v.level === level)),
    [level]
  );
  const [queue, setQueue] = useState(() => shuffle(verbsData));
  const [idx, setIdx] = useState(0);
  const [praetInput, setPraetInput] = useState('');
  const [part2Input, setPart2Input] = useState('');
  const [activeField, setActiveField] = useState('praeteritum');
  const [checked, setChecked] = useState(false);
  const [fieldStatus, setFieldStatus] = useState({ praet: false, part2: false, auxHint: false });

  const praetRef = useRef(null);
  const part2Ref = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    setQueue(shuffle(drillPool));
    setIdx(0);
    setPraetInput('');
    setPart2Input('');
    setChecked(false);
  }, [drillPool]);

  const current = queue[idx] || drillPool[0];

  const handleCheckVerb = (e) => {
    e?.preventDefault();
    if (checked) {
      handleNextVerb();
      return;
    }
    if (!current) return;

    const praetOk = normalize(praetInput) === normalize(current.praeteritum);
    const part2Ok = normalize(part2Input) === normalize(current.partizip2);

    // Check if user typed participle correctly but omitted hat/ist
    const bareParticiple = current.partizip2.replace(/^(hat|ist)\s+/i, '');
    const auxHint = !part2Ok && normalize(part2Input) === normalize(bareParticiple);

    const allOk = praetOk && part2Ok;
    setChecked(true);
    setFieldStatus({ praet: praetOk, part2: part2Ok, auxHint });
    recordDrillAttempt('verbs', allOk);
  };

  const handleNextVerb = () => {
    setPraetInput('');
    setPart2Input('');
    setChecked(false);
    setActiveField('praeteritum');
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(drillPool));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setTimeout(() => praetRef.current?.focus(), 60);
  };

  const filteredTableVerbs = useMemo(() => {
    const q = normalize(search);
    return verbsData.filter((v) => {
      if (level !== 'ALL' && v.level !== level) return false;
      if (auxFilter !== 'ALL' && v.aux !== auxFilter) return false;
      if (!q) return true;
      return (
        v.infinitiv.toLowerCase().includes(q) ||
        v.praeteritum.toLowerCase().includes(q) ||
        v.partizip2.toLowerCase().includes(q) ||
        v.ru.toLowerCase().includes(q)
      );
    });
  }, [level, auxFilter, search]);

  return (
    <div className="space-y-4">
      {/* Sub-toggle: Drill vs Table */}
      <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/90 gap-1">
        <button
          type="button"
          onClick={() => setMode('drill')}
          className={`touch-manipulation flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-bold transition ${
            mode === 'drill'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Dumbbell className="w-4 h-4" />
          Тренажёр
        </button>
        <button
          type="button"
          onClick={() => setMode('table')}
          className={`touch-manipulation flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-bold transition ${
            mode === 'table'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Table2 className="w-4 h-4" />
          Таблица ({verbsData.length})
        </button>
      </div>

      {/* Level pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {['ALL', 'A1', 'A2', 'B1'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`touch-manipulation px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition active:scale-95 ${
                level === lvl
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              {lvl === 'ALL' ? 'Все' : lvl}
            </button>
          ))}
        </div>

        {mode === 'drill' && (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
            Серия: {stats.streak}
          </span>
        )}
      </div>

      {/* MODE A: DRILL */}
      {mode === 'drill' && current && (
        <form
          onSubmit={handleCheckVerb}
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block px-2 py-0.5 rounded-lg text-xs font-extrabold bg-violet-500/15 text-violet-700 dark:text-violet-300 mb-1.5">
                {current.level} · глагол {idx + 1}/{queue.length}
              </span>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {current.infinitiv}
              </h3>
              <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
                {current.ru}
              </p>
            </div>
            <SpeakButton
              text={
                checked
                  ? `${current.infinitiv}, ${current.praeteritum}, ${current.partizip2}`
                  : current.infinitiv
              }
              size="md"
              showSlow={checked}
            />
          </div>

          {/* 2 Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="verb-praet"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Präteritum
              </label>
              <input
                id="verb-praet"
                ref={praetRef}
                type="text"
                value={praetInput}
                disabled={checked}
                onFocus={() => setActiveField('praeteritum')}
                onChange={(e) => setPraetInput(e.target.value)}
                placeholder="например: ging"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className={`w-full px-4 py-3 rounded-2xl border-2 text-base font-bold bg-slate-50 dark:bg-slate-800 focus:outline-none transition ${
                  checked
                    ? fieldStatus.praet
                      ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500 text-rose-700 dark:text-rose-300'
                    : activeField === 'praeteritum'
                      ? 'border-blue-500'
                      : 'border-slate-300 dark:border-slate-700'
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="verb-part2"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Partizip II (с hat / ist)
              </label>
              <input
                id="verb-part2"
                ref={part2Ref}
                type="text"
                value={part2Input}
                disabled={checked}
                onFocus={() => setActiveField('partizip2')}
                onChange={(e) => setPart2Input(e.target.value)}
                placeholder="например: ist gegangen"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className={`w-full px-4 py-3 rounded-2xl border-2 text-base font-bold bg-slate-50 dark:bg-slate-800 focus:outline-none transition ${
                  checked
                    ? fieldStatus.part2
                      ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500 text-rose-700 dark:text-rose-300'
                    : activeField === 'partizip2'
                      ? 'border-blue-500'
                      : 'border-slate-300 dark:border-slate-700'
                }`}
              />
            </div>
          </div>

          {/* Active UmlautBar right below the German inputs */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400">
              Активное поле:{' '}
              <span className="text-blue-600 dark:text-blue-400">
                {activeField === 'praeteritum' ? 'Präteritum' : 'Partizip II'}
              </span>
            </p>
            <UmlautBar
              inputRef={activeField === 'praeteritum' ? praetRef : part2Ref}
              value={activeField === 'praeteritum' ? praetInput : part2Input}
              onChange={activeField === 'praeteritum' ? setPraetInput : setPart2Input}
              disabled={checked}
              extraKeys={activeField === 'partizip2' ? ['hat ', 'ist '] : []}
            />
          </div>

          {!checked ? (
            <button
              type="submit"
              disabled={!praetInput.trim() && !part2Input.trim()}
              className="touch-manipulation w-full py-3.5 px-6 rounded-2xl font-extrabold bg-blue-500 hover:bg-blue-600 text-white active:scale-[0.98] transition disabled:opacity-40"
            >
              Проверить обе формы
            </button>
          ) : (
            <div
              className={`rounded-2xl p-4 border space-y-2.5 animate-pop-in ${
                fieldStatus.praet && fieldStatus.part2
                  ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {fieldStatus.praet && fieldStatus.part2 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span className="font-bold text-slate-900 dark:text-white">
                  {fieldStatus.praet && fieldStatus.part2 ? 'Обе формы верны!' : 'Проверьте формы:'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {current.infinitiv}
                </span>
                <span className="text-slate-400">→</span>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {current.praeteritum}
                </span>
                <span className="text-slate-400">→</span>
                <span
                  className={`px-2.5 py-1 rounded-lg border ${
                    current.aux === 'ist'
                      ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                  }`}
                >
                  {current.partizip2}
                </span>
              </div>

              {fieldStatus.auxHint && (
                <p className="text-xs sm:text-sm text-amber-700 dark:text-amber-300 font-medium">
                  Подсказка: само причастие верно, но в Partizip II важно помнить вспомогательный
                  глагол («{current.aux}»).
                </p>
              )}

              <button
                type="submit"
                className="touch-manipulation w-full py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
              >
                Следующий глагол →
              </button>
            </div>
          )}
        </form>
      )}

      {/* MODE B: REFERENCE TABLE */}
      {mode === 'table' && (
        <div className="space-y-3">
          {/* Search + Aux filter */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск глагола (немецкий или русский)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm sm:text-base focus:outline-none focus:border-blue-500"
              />
            </div>
            <UmlautBar inputRef={searchRef} value={search} onChange={setSearch} />

            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-500">Вспомогательный:</span>
              {['ALL', 'hat', 'ist'].map((aux) => (
                <button
                  key={aux}
                  type="button"
                  onClick={() => setAuxFilter(aux)}
                  className={`touch-manipulation px-3 py-1 rounded-lg text-xs font-bold border transition ${
                    auxFilter === aux
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {aux === 'ALL' ? 'Все' : aux}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile cards + Desktop table */}
          <div className="space-y-2 sm:hidden">
            {filteredTableVerbs.map((v) => (
              <div
                key={v.infinitiv}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">
                      {v.infinitiv}
                    </span>
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {v.level}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400 truncate">
                      — {v.ru}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {v.praeteritum}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className={`font-bold ${
                        v.aux === 'ist'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {v.partizip2}
                    </span>
                  </div>
                </div>
                <SpeakButton text={`${v.infinitiv}, ${v.praeteritum}, ${v.partizip2}`} size="sm" />
              </div>
            ))}
          </div>

          <div className="hidden sm:block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-4 py-3">Ур.</th>
                    <th className="px-4 py-3">Infinitiv</th>
                    <th className="px-4 py-3">Präteritum</th>
                    <th className="px-4 py-3">Partizip II</th>
                    <th className="px-4 py-3">Перевод</th>
                    <th className="px-4 py-3 text-right">Аудио</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTableVerbs.map((v) => (
                    <tr
                      key={v.infinitiv}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {v.level}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white">
                        {v.infinitiv}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                        {v.praeteritum}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        <span
                          className={
                            v.aux === 'ist'
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }
                        >
                          {v.partizip2}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{v.ru}</td>
                      <td className="px-4 py-3 text-right">
                        <SpeakButton
                          text={`${v.infinitiv}, ${v.praeteritum}, ${v.partizip2}`}
                          size="sm"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredTableVerbs.length === 0 && (
            <p className="text-center py-8 text-sm text-slate-500">
              Ничего не найдено по запросу «{search}».
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   5. VERBEN MIT PRÄPOSITIONEN (Preps Drill + wo-/da- + Table)
   ============================================================ */
function VerbPrepositionsTrainer() {
  const { progress, recordDrillAttempt } = useProgress();
  const stats = progress.drills?.verbPreps || { attempts: 0, correct: 0, streak: 0, bestStreak: 0 };

  const [mode, setMode] = useState('prep'); // 'prep' | 'dawo' | 'table'
  const [filter, setFilter] = useState('ALL'); // ALL | Akk | Dat | A2 | B1
  const [tableCaseFilter, setTableCaseFilter] = useState('ALL');
  const [tablePrepFilter, setTablePrepFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);

  const prepPool = useMemo(() => {
    if (filter === 'ALL') return verbPrepsData;
    if (filter === 'Akk' || filter === 'Dat') return verbPrepsData.filter((v) => v.case === filter);
    return verbPrepsData.filter((v) => v.level === filter);
  }, [filter]);

  const [prepQueue, setPrepQueue] = useState(() => shuffle(verbPrepsData));
  const [prepIdx, setPrepIdx] = useState(0);
  const [prepPicked, setPrepPicked] = useState(null);

  const [dawoQueue, setDawoQueue] = useState(() => shuffle(dawoData));
  const [dawoIdx, setDawoIdx] = useState(0);
  const [dawoPicked, setDawoPicked] = useState(null);

  useEffect(() => {
    setPrepQueue(shuffle(prepPool));
    setPrepIdx(0);
    setPrepPicked(null);
  }, [prepPool]);

  const currentPrep = prepQueue[prepIdx] || prepPool[0];
  const prepAnswered = prepPicked !== null;
  const prepCorrect = prepAnswered && prepPicked === currentPrep?.prep;

  const currentDawo = dawoQueue[dawoIdx] || dawoData[0];
  const dawoAnswered = dawoPicked !== null;
  const dawoCorrect = dawoAnswered && dawoPicked === currentDawo?.answer;

  const handlePrepPick = (opt) => {
    if (prepAnswered || !currentPrep) return;
    setPrepPicked(opt);
    recordDrillAttempt('verbPreps', opt === currentPrep.prep);
  };

  const handlePrepNext = () => {
    setPrepPicked(null);
    if (prepIdx + 1 >= prepQueue.length) {
      setPrepQueue(shuffle(prepPool));
      setPrepIdx(0);
    } else {
      setPrepIdx((i) => i + 1);
    }
  };

  const handleDawoPick = (opt) => {
    if (dawoAnswered || !currentDawo) return;
    setDawoPicked(opt);
    recordDrillAttempt('verbPreps', opt === currentDawo.answer);
  };

  const handleDawoNext = () => {
    setDawoPicked(null);
    if (dawoIdx + 1 >= dawoQueue.length) {
      setDawoQueue(shuffle(dawoData));
      setDawoIdx(0);
    } else {
      setDawoIdx((i) => i + 1);
    }
  };

  const availablePreps = useMemo(() => {
    const counts = {};
    verbPrepsData.forEach((v) => {
      counts[v.prep] = (counts[v.prep] || 0) + 1;
    });
    return ['ALL', ...Object.keys(counts).sort((a, b) => counts[b] - counts[a])];
  }, []);

  const filteredTable = useMemo(() => {
    const q = normalize(search);
    return verbPrepsData.filter((v) => {
      if (tableCaseFilter !== 'ALL' && v.case !== tableCaseFilter) return false;
      if (tablePrepFilter !== 'ALL' && v.prep !== tablePrepFilter) return false;
      if (!q) return true;
      return (
        v.verb.toLowerCase().includes(q) ||
        v.prep.toLowerCase().includes(q) ||
        v.ru.toLowerCase().includes(q) ||
        v.woForm.toLowerCase().includes(q) ||
        v.daForm.toLowerCase().includes(q)
      );
    });
  }, [tableCaseFilter, tablePrepFilter, search]);

  return (
    <div className="space-y-4">
      {/* Sub-mode switcher: Предлоги / wo- и da- / Таблица */}
      <div className="grid grid-cols-3 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/90 gap-1">
        {[
          { id: 'prep', label: `Предлоги (${verbPrepsData.length})`, icon: Dumbbell },
          { id: 'dawo', label: `wo- / da- (${dawoData.length})`, icon: Sparkles },
          { id: 'table', label: `Таблица (${verbPrepsData.length})`, icon: Table2 }
        ].map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`touch-manipulation flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                active
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 hidden sm:block" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* MODE A: PREPOSITION DRILL */}
      {mode === 'prep' && currentPrep && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'ALL', label: 'Все' },
                { id: 'Akk', label: 'Akkusativ' },
                { id: 'Dat', label: 'Dativ' },
                { id: 'A2', label: 'A2' },
                { id: 'B1', label: 'B1' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`touch-manipulation px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border whitespace-nowrap transition active:scale-95 ${
                    filter === f.id
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              {stats.streak}
            </span>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-violet-500/15 text-violet-700 dark:text-violet-300">
                  {currentPrep.verb}
                </span>
                <span className="text-xs font-bold text-slate-400">{currentPrep.level}</span>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                {prepIdx + 1} / {prepQueue.length}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xl sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
                {currentPrep.sentence.split(/(___+)/g).map((part, i) =>
                  /^___+$/.test(part) ? (
                    <span
                      key={i}
                      className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg border ${
                        prepAnswered
                          ? prepCorrect
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                          : 'border-b-2 border-dashed border-blue-500 text-blue-500 min-w-[60px] text-center'
                      }`}
                    >
                      {prepAnswered ? currentPrep.prep : '___'}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{part}</React.Fragment>
                  )
                )}
              </p>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
                {currentPrep.sentenceRu}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {currentPrep.options.map((opt) => {
                let style =
                  'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 text-slate-900 dark:text-slate-100';
                if (prepAnswered) {
                  if (opt === currentPrep.prep) {
                    style =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-extrabold';
                  } else if (opt === prepPicked) {
                    style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                  } else {
                    style = 'border-slate-200 dark:border-slate-800 opacity-45';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={prepAnswered}
                    onClick={() => handlePrepPick(opt)}
                    className={`touch-manipulation min-h-[54px] px-4 py-3 rounded-2xl border-2 text-lg font-bold transition active:scale-95 ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {prepAnswered && (
              <div
                className={`rounded-2xl p-4 border space-y-3 animate-pop-in ${
                  prepCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {prepCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {currentPrep.verb} {currentPrep.prep}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                        currentPrep.case === 'Dat'
                          ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35'
                          : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
                      }`}
                    >
                      + {currentPrep.case}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {currentPrep.woForm}? → {currentPrep.daForm}
                    </span>
                  </div>
                  <SpeakButton
                    text={currentPrep.sentence.replace(/___+/g, currentPrep.prep)}
                    size="sm"
                  />
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentPrep.explanation}
                </p>

                <button
                  type="button"
                  onClick={handlePrepNext}
                  className="touch-manipulation w-full py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
                >
                  Следующий глагол →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE B: WO(R)- / DA(R)- VS WEN / WEM DRILL */}
      {mode === 'dawo' && currentDawo && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-900/50 px-4 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <strong>Подсказка B1:</strong> про <strong>вещи и события</strong> →{' '}
            <code>wo(r)- / da(r)-</code>; про <strong>людей</strong> →{' '}
            <code>Предлог + wen (Akk) / wem (Dat)</code>!
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-blue-500/15 text-blue-700 dark:text-blue-300">
                wo(r)- / da(r)- vs wen / wem
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {dawoIdx + 1} / {dawoQueue.length}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xl sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
                {currentDawo.sentence.split(/(___+)/g).map((part, i) =>
                  /^___+$/.test(part) ? (
                    <span
                      key={i}
                      className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg border ${
                        dawoAnswered
                          ? dawoCorrect
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                          : 'border-b-2 border-dashed border-blue-500 text-blue-500 min-w-[70px] text-center'
                      }`}
                    >
                      {dawoAnswered ? currentDawo.answer : '___'}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{part}</React.Fragment>
                  )
                )}
              </p>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
                {currentDawo.ru}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {currentDawo.options.map((opt) => {
                let style =
                  'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 text-slate-900 dark:text-slate-100';
                if (dawoAnswered) {
                  if (opt === currentDawo.answer) {
                    style =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-extrabold';
                  } else if (opt === dawoPicked) {
                    style = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                  } else {
                    style = 'border-slate-200 dark:border-slate-800 opacity-45';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={dawoAnswered}
                    onClick={() => handleDawoPick(opt)}
                    className={`touch-manipulation min-h-[54px] px-4 py-3 rounded-2xl border-2 text-base sm:text-lg font-bold transition active:scale-95 ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {dawoAnswered && (
              <div
                className={`rounded-2xl p-4 border space-y-2.5 animate-pop-in ${
                  dawoCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                    : 'bg-rose-50 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {dawoCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {dawoCorrect ? 'Верно!' : `Правильно: ${currentDawo.answer}`}
                    </span>
                  </div>
                  <SpeakButton
                    text={currentDawo.sentence.replace(/___+/g, currentDawo.answer)}
                    size="sm"
                  />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentDawo.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleDawoNext}
                  className="touch-manipulation w-full py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
                >
                  Дальше →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE C: SEARCHABLE REFERENCE TABLE */}
      {mode === 'table' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск глагола, предлога или перевода..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm sm:text-base focus:outline-none focus:border-blue-500"
              />
            </div>
            <UmlautBar inputRef={searchRef} value={search} onChange={setSearch} />

            {/* Case filter */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-500">Падеж:</span>
              {['ALL', 'Akk', 'Dat'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setTableCaseFilter(c)}
                  className={`touch-manipulation px-3 py-1 rounded-lg text-xs font-bold border transition ${
                    tableCaseFilter === c
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {c === 'ALL' ? 'Все' : c === 'Akk' ? 'Akkusativ' : 'Dativ'}
                </button>
              ))}
            </div>

            {/* Preposition filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {availablePreps.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTablePrepFilter(p)}
                  className={`touch-manipulation px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap transition ${
                    tablePrepFilter === p
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {p === 'ALL' ? 'Все предлоги' : p}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-2 sm:hidden">
            {filteredTable.map((v, i) => {
              const fullExample = v.sentence.replace(/___+/g, v.prep);
              return (
                <div
                  key={`${v.verb}_${v.prep}_${i}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold text-base text-slate-900 dark:text-white">
                          {v.verb} {v.prep}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${
                            v.case === 'Dat'
                              ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35'
                              : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
                          }`}
                        >
                          + {v.case}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {v.ru}
                      </p>
                      <p className="text-xs text-slate-400">
                        {v.woForm}? → {v.daForm}
                      </p>
                    </div>
                    <SpeakButton text={fullExample} size="sm" />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                    {fullExample}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-4 py-3">Глагол + предлог</th>
                    <th className="px-4 py-3">Падеж</th>
                    <th className="px-4 py-3">wo- / da-</th>
                    <th className="px-4 py-3">Перевод и пример</th>
                    <th className="px-4 py-3 text-right">Аудио</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTable.map((v, i) => {
                    const fullExample = v.sentence.replace(/___+/g, v.prep);
                    return (
                      <tr
                        key={`${v.verb}_${v.prep}_${i}`}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                          {v.verb}{' '}
                          <span className="text-blue-600 dark:text-blue-400">{v.prep}</span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                              v.case === 'Dat'
                                ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35'
                                : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
                            }`}
                          >
                            + {v.case}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {v.woForm} / {v.daForm}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {v.ru}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {fullExample}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <SpeakButton text={fullExample} size="sm" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {filteredTable.length === 0 && (
            <p className="text-center py-8 text-sm text-slate-500">
              Ничего не найдено по текущим фильтрам.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   MAIN DRILLS PAGE
   ============================================================ */
export function Drills({ initialTab = 'articles', onTabChange }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'articles');

  useEffect(() => {
    if (initialTab && DRILL_TABS.some((t) => t.id === initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const selectTab = (id) => {
    setActiveTab(id);
    onTabChange?.(id);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-blue-500" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Тренажёры на автоматизм
          </h2>
        </div>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Отработка родов, падежей, порядка слов, сильных глаголов и управления с предлогами.
        </p>
      </div>

      {/* 5 Trainer Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {DRILL_TABS.map((tab, idx) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`touch-manipulation text-left p-3 rounded-2xl border-2 transition active:scale-[0.98] ${
                idx === DRILL_TABS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              } ${
                active
                  ? 'border-blue-500 bg-blue-500/10 dark:bg-blue-500/15 shadow-xs'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-slate-700'
              }`}
            >
              <div
                className={`font-extrabold text-sm sm:text-base ${
                  active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {tab.label}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {tab.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Trainer */}
      <div className="animate-pop-in" key={activeTab}>
        {activeTab === 'articles' && <ArticlesTrainer />}
        {activeTab === 'cases' && <CasesTrainer />}
        {activeTab === 'satzbau' && <SatzbauTrainer />}
        {activeTab === 'verbs' && <VerbsTrainer />}
        {activeTab === 'verbPreps' && <VerbPrepositionsTrainer />}
      </div>
    </div>
  );
}
