import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertTriangle,
  Search,
  ChevronRight,
  RotateCcw,
  Undo2,
  Trophy,
  Lightbulb
} from 'lucide-react';
import { grammarLessons, getLessonById } from '../data/grammar';
import { useProgress } from '../hooks/useProgress';
import { useSpeech } from '../hooks/useSpeech';
import { SpeakButton } from '../components/SpeakButton';
import { UmlautBar } from '../components/UmlautBar';
import { detectCellGender, GenderLegend } from '../components/GenderBadge';

const LEVEL_BADGE = {
  A1: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  A2: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  B1: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
};

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeAnswer(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?])/g, '$1')
    .toLowerCase();
}

function splitMultiGapAnswer(answer, gapCount) {
  if (!answer || gapCount <= 1) return [answer];
  const byEllipsis = String(answer).split(/\s*\.\.\.\s*/);
  if (byEllipsis.length === gapCount) return byEllipsis;
  const bySlash = String(answer).split(/\s*\/\s*/);
  if (bySlash.length === gapCount) return bySlash;
  return Array.from({ length: gapCount }, () => answer);
}

function fillQuestionText(question, answer) {
  if (!question) return answer || '';
  const gaps = question.match(/___+/g);
  if (!gaps) return answer || question;
  const tokens = splitMultiGapAnswer(answer, gaps.length);
  let gi = 0;
  return question
    .replace(/___+/g, () => {
      const val = tokens[gi++] ?? '';
      return val === '—' ? '' : val;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function renderSentenceWithGap(text, filledAnswer = null, isCorrect = null) {
  if (!text) return null;
  const parts = text.split(/(___+)/g);
  if (parts.length === 1) return <span>{text}</span>;

  const gapCount = parts.filter((p) => /^___+$/.test(p)).length;
  const answerTokens = filledAnswer ? splitMultiGapAnswer(filledAnswer, gapCount) : [];
  let gapIndex = 0;

  return (
    <span>
      {parts.map((part, idx) => {
        if (/^___+$/.test(part)) {
          const currentFill = filledAnswer ? answerTokens[gapIndex++] ?? filledAnswer : null;
          if (currentFill) {
            return (
              <span
                key={idx}
                className={`inline-block mx-1 px-2.5 py-0.5 rounded-lg font-bold border ${
                  isCorrect === true
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                    : isCorrect === false
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40'
                      : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40'
                }`}
              >
                {currentFill}
              </span>
            );
          }
          return (
            <span
              key={idx}
              className="inline-block mx-1 min-w-[64px] border-b-2 border-dashed border-blue-500 text-center text-blue-500 font-bold"
            >
              ___
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}

function GrammarTable({ table }) {
  const hasGenderRows = useMemo(
    () => (table.rows || []).some((row) => detectCellGender(row[0])),
    [table.rows]
  );

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
        <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
          {table.title}
        </h4>
        {hasGenderRows && <GenderLegend compact />}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              {(table.headers || []).map((header, i) => (
                <th
                  key={i}
                  className="px-3.5 py-2.5 font-semibold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {(table.rows || []).map((row, rIdx) => {
              const rowGender = detectCellGender(row[0]);
              return (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                >
                  {row.map((cell, cIdx) => {
                    const cellGender = cIdx === 0 ? rowGender : null;
                    return (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-3 whitespace-nowrap ${
                          cIdx === 0 ? 'font-semibold' : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {cellGender ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs sm:text-sm font-bold ${cellGender.soft}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${cellGender.dot}`} />
                            {cell}
                          </span>
                        ) : (
                          <span className={cIdx === 2 && rowGender ? `font-bold ${rowGender.text}` : ''}>
                            {cell}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DetectorBlock({ detector }) {
  const { speak } = useSpeech();
  if (!detector) return null;

  return (
    <section className="rounded-2xl border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/20 p-4 sm:p-5">
      <div className="flex items-center gap-2.5 mb-3.5">
        <div className="w-8 h-8 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0">
          <Search className="w-4 h-4" />
        </div>
        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
          {detector.title}
        </h3>
      </div>

      <div className="space-y-3">
        {(detector.signals || []).map((signal, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-3.5"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              {signal.label}
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {(signal.items || []).map((item, iIdx) => {
                // Allow tapping German words/examples to pronounce them
                const cleanSpeech = item.replace(/\([^)]*\)/g, '').trim();
                return (
                  <button
                    key={iIdx}
                    type="button"
                    onClick={() => speak(cleanSpeech)}
                    title="Нажмите, чтобы прослушать"
                    className="touch-manipulation px-2.5 py-1.5 rounded-lg text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200/80 dark:border-slate-700 active:scale-95 transition text-left"
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TrapsBlock({ traps }) {
  if (!traps || traps.length === 0) return null;
  return (
    <section className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 sm:p-5">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
          Ловушки и частые ошибки
        </h3>
      </div>
      <ul className="space-y-2.5">
        {traps.map((trap, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed"
          >
            <span className="mt-1.5 w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>{trap}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LessonQuiz({ lesson, nextLesson, onGoToNextLesson, onBackToTheory }) {
  const { recordGrammarResult } = useProgress();
  const exercises = lesson.exercises || [];

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [bankWords, setBankWords] = useState([]);
  const [builtWords, setBuiltWords] = useState([]);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef(null);
  const current = exercises[index];

  // Reset per-question state when exercise changes
  useEffect(() => {
    setSelectedOption(null);
    setInputValue('');
    setChecked(false);
    setIsCorrect(false);
    if (current?.type === 'build') {
      const tokens = (current.words || []).map((word, idx) => ({ id: `${index}_${idx}`, word }));
      setBankWords(shuffleArray(tokens));
      setBuiltWords([]);
    } else {
      setBankWords([]);
      setBuiltWords([]);
    }
    if (current?.type === 'input') {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [index, lesson.id]);

  const restartQuiz = () => {
    setIndex(0);
    setResults([]);
    setFinished(false);
    setChecked(false);
    setSelectedOption(null);
    setInputValue('');
    if (exercises[0]?.type === 'build') {
      const tokens = (exercises[0].words || []).map((word, idx) => ({ id: `0_${idx}`, word }));
      setBankWords(shuffleArray(tokens));
      setBuiltWords([]);
    }
  };

  const evaluateAnswer = (userAnswerText) => {
    if (checked || !current) return;
    const expected = current.answer || '';
    const ok = normalizeAnswer(userAnswerText) === normalizeAnswer(expected);
    setChecked(true);
    setIsCorrect(ok);
    setResults((prev) => [
      ...prev,
      {
        index,
        exercise: current,
        userAnswer: userAnswerText,
        isCorrect: ok
      }
    ]);
  };

  const handleChoiceSelect = (option) => {
    if (checked) return;
    setSelectedOption(option);
    evaluateAnswer(option);
  };

  const handleInputSubmit = (e) => {
    e?.preventDefault();
    if (checked) {
      handleNext();
      return;
    }
    if (!inputValue.trim()) return;
    evaluateAnswer(inputValue);
  };

  const handleWordPick = (token) => {
    if (checked) return;
    setBankWords((prev) => prev.filter((t) => t.id !== token.id));
    setBuiltWords((prev) => [...prev, token]);
  };

  const handleWordRemove = (token) => {
    if (checked) return;
    setBuiltWords((prev) => prev.filter((t) => t.id !== token.id));
    setBankWords((prev) => [...prev, token]);
  };

  const handleBuildUndo = () => {
    if (checked || builtWords.length === 0) return;
    const last = builtWords[builtWords.length - 1];
    handleWordRemove(last);
  };

  const handleBuildCheck = () => {
    if (checked || builtWords.length === 0) return;
    const sentence = builtWords.map((t) => t.word).join(' ');
    evaluateAnswer(sentence);
  };

  const handleNext = () => {
    if (index + 1 >= exercises.length) {
      const score = results.filter((r) => r.isCorrect).length;
      recordGrammarResult(lesson.id, score, exercises.length);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  if (exercises.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
        <p className="text-slate-500">Для этого урока пока нет тестовых заданий.</p>
      </div>
    );
  }

  if (finished) {
    const score = results.filter((r) => r.isCorrect).length;
    const pct = Math.round((score / exercises.length) * 100);
    const passed = pct >= 70;
    const mistakes = results.filter((r) => !r.isCorrect);

    return (
      <div className="space-y-5 animate-pop-in">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center shadow-xs">
          <div
            className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
              passed
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            <Trophy className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {passed ? 'Отличная работа! Урок пройден' : 'Хорошая попытка! Попробуй ещё раз'}
          </h3>
          <p className="mt-1.5 text-slate-600 dark:text-slate-400">
            Правильных ответов: <strong>{score}</strong> из <strong>{exercises.length}</strong> ({pct}%)
          </p>
          {!passed && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              Для зачёта урока нужно набрать от 70% правильных ответов.
            </p>
          )}

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={restartQuiz}
              className="touch-manipulation inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Пройти снова
            </button>
            <button
              type="button"
              onClick={onBackToTheory}
              className="touch-manipulation inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition"
            >
              <BookOpen className="w-4 h-4" />
              К теории
            </button>
            {nextLesson && (
              <button
                type="button"
                onClick={() => onGoToNextLesson(nextLesson.id)}
                className="touch-manipulation inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold bg-emerald-500 hover:bg-emerald-600 text-white active:scale-95 transition"
              >
                Следующий урок
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {mistakes.length > 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h4 className="font-bold text-base text-slate-900 dark:text-white">
              Разбор ошибок ({mistakes.length})
            </h4>
            <div className="space-y-3">
              {mistakes.map((m, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-1.5 text-sm"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {m.exercise.question || m.exercise.translation}
                  </p>
                  <p className="text-rose-600 dark:text-rose-400">
                    Ваш ответ: <span className="line-through">{m.userAnswer}</span>
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Правильно: {m.exercise.answer}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
                    {m.exercise.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const progressPct = Math.round(((index + (checked ? 1 : 0)) / exercises.length) * 100);
  const fullGermanText =
    current.type === 'build'
      ? current.answer
      : current.question?.includes('___')
        ? fillQuestionText(current.question, current.answer)
        : current.answer;

  return (
    <div className="space-y-4">
      {/* Quiz progress header */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
          Задание {index + 1} из {exercises.length}
        </span>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {current.type === 'choice'
            ? 'Выбор ответа'
            : current.type === 'input'
              ? 'Ввод с клавиатуры'
              : 'Собери предложение'}
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Exercise Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
        {current.type !== 'build' ? (
          <div className="space-y-2">
            <p className="text-lg sm:text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {renderSentenceWithGap(
                current.question,
                checked ? current.answer : selectedOption || null,
                checked ? isCorrect : null
              )}
            </p>
            {current.translation && (
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
                {current.translation}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Переведите и соберите немецкое предложение
            </span>
            <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {current.translation}
            </p>
          </div>
        )}

        {/* TYPE 1: CHOICE */}
        {current.type === 'choice' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(current.options || []).map((option, oIdx) => {
              const isSelected = selectedOption === option;
              const isAnswer = normalizeAnswer(option) === normalizeAnswer(current.answer);
              let btnStyle =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-blue-400 dark:hover:border-blue-500 text-slate-900 dark:text-slate-100';

              if (checked) {
                if (isAnswer) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold';
                } else if (isSelected && !isAnswer) {
                  btnStyle =
                    'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                } else {
                  btnStyle =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 opacity-50';
                }
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={checked}
                  onClick={() => handleChoiceSelect(option)}
                  className={`touch-manipulation min-h-[52px] px-4 py-3 rounded-2xl border-2 text-left font-semibold text-base transition active:scale-[0.98] ${btnStyle}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        )}

        {/* TYPE 2: INPUT + UMLAUT BAR */}
        {current.type === 'input' && (
          <form onSubmit={handleInputSubmit} className="space-y-3">
            <div>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                disabled={checked}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Введите пропущенное слово..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-base sm:text-lg font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 disabled:opacity-70"
              />
              <UmlautBar
                inputRef={inputRef}
                value={inputValue}
                onChange={setInputValue}
                disabled={checked}
              />
            </div>

            {!checked && (
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="touch-manipulation w-full sm:w-auto px-6 py-3 rounded-xl font-bold bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition disabled:opacity-40"
              >
                Проверить ответ
              </button>
            )}
          </form>
        )}

        {/* TYPE 3: BUILD */}
        {current.type === 'build' && (
          <div className="space-y-4">
            {/* Built sentence area */}
            <div className="min-h-[76px] p-3 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center">
              {builtWords.length === 0 ? (
                <span className="text-sm text-slate-400 dark:text-slate-500 px-1">
                  Нажимайте на слова ниже по порядку...
                </span>
              ) : (
                builtWords.map((token) => (
                  <button
                    key={token.id}
                    type="button"
                    disabled={checked}
                    onClick={() => handleWordRemove(token)}
                    className="touch-manipulation px-3.5 py-2 rounded-xl font-semibold text-sm sm:text-base bg-blue-500 text-white shadow-xs active:scale-95 transition disabled:opacity-90"
                  >
                    {token.word}
                  </button>
                ))
              )}
            </div>

            {/* Word bank */}
            <div className="flex flex-wrap gap-2">
              {bankWords.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  disabled={checked}
                  onClick={() => handleWordPick(token)}
                  className="touch-manipulation min-h-[44px] px-3.5 py-2 rounded-xl font-semibold text-sm sm:text-base bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-xs hover:border-blue-400 active:scale-95 transition"
                >
                  {token.word}
                </button>
              ))}
            </div>

            {!checked && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleBuildCheck}
                  disabled={builtWords.length === 0}
                  className="touch-manipulation flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition disabled:opacity-40"
                >
                  Проверить
                </button>
                <button
                  type="button"
                  onClick={handleBuildUndo}
                  disabled={builtWords.length === 0}
                  className="touch-manipulation inline-flex items-center gap-1.5 px-4 py-3 rounded-xl font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition disabled:opacity-40"
                >
                  <Undo2 className="w-4 h-4" />
                  Назад
                </button>
              </div>
            )}
          </div>
        )}

        {/* Feedback + Explanation Banner */}
        {checked && (
          <div
            className={`rounded-2xl p-4 border animate-pop-in space-y-2.5 ${
              isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span
                  className={`font-bold text-base ${
                    isCorrect
                      ? 'text-emerald-800 dark:text-emerald-200'
                      : 'text-rose-800 dark:text-rose-200'
                  }`}
                >
                  {isCorrect ? 'Верно!' : `Правильный ответ: ${current.answer}`}
                </span>
              </div>
              <SpeakButton text={fullGermanText} size="sm" />
            </div>

            {current.explanation && (
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {current.explanation}
              </p>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="touch-manipulation w-full mt-2 py-3 px-5 rounded-xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 active:scale-[0.98] transition"
            >
              {index + 1 >= exercises.length ? 'Показать результаты' : 'Следующее задание →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Grammar({ selectedLessonId, onSelectLesson }) {
  const { progress } = useProgress();
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState('theory');

  const selectedLesson = selectedLessonId ? getLessonById(selectedLessonId) : null;

  useEffect(() => {
    setActiveTab('theory');
  }, [selectedLessonId]);

  const filteredLessons = useMemo(() => {
    if (levelFilter === 'ALL') return grammarLessons;
    return grammarLessons.filter((l) => l.level === levelFilter);
  }, [levelFilter]);

  const levelCounts = useMemo(() => {
    return {
      ALL: grammarLessons.length,
      A1: grammarLessons.filter((l) => l.level === 'A1').length,
      A2: grammarLessons.filter((l) => l.level === 'A2').length,
      B1: grammarLessons.filter((l) => l.level === 'B1').length
    };
  }, []);

  // DETAIL VIEW: Single Lesson (Theory / Cheatsheet / Test)
  if (selectedLesson) {
    const { blocks = {} } = selectedLesson;
    const currentIndex = grammarLessons.findIndex((l) => l.id === selectedLesson.id);
    const nextLesson =
      currentIndex >= 0 && currentIndex + 1 < grammarLessons.length
        ? grammarLessons[currentIndex + 1]
        : null;
    const lessonProgress = progress.grammar?.[selectedLesson.id];

    return (
      <div className="space-y-5">
        {/* Back + Header */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onSelectLesson(null)}
            className="touch-manipulation inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Все уроки грамматики
          </button>

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold border ${
                    LEVEL_BADGE[selectedLesson.level] || LEVEL_BADGE.A1
                  }`}
                >
                  {selectedLesson.level}
                </span>
                {lessonProgress?.completed && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Пройдено ({lessonProgress.bestScore}/{lessonProgress.total})
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {selectedLesson.title}
              </h2>
              <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                {selectedLesson.shortDesc}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Segmented Tabs: Теория / Шпаргалка / Тест */}
        <div className="grid grid-cols-3 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/90 gap-1">
          {[
            { id: 'theory', label: 'Теория', icon: BookOpen },
            { id: 'cheatsheet', label: 'Шпаргалка', icon: FileText },
            {
              id: 'test',
              label: `Тест (${(selectedLesson.exercises || []).length})`,
              icon: Sparkles
            }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`touch-manipulation flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: FULL THEORY (All 5 blocks) */}
        {activeTab === 'theory' && (
          <div className="space-y-5 animate-pop-in">
            {/* Block 1: Intro */}
            {blocks.intro && (
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-2.5">
                  <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                    Объяснение на пальцах
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {blocks.intro}
                </p>
              </section>
            )}

            {/* Block 2: Detector */}
            <DetectorBlock detector={blocks.detector} />

            {/* Block 3: Tables */}
            {blocks.tables && blocks.tables.length > 0 && (
              <section className="space-y-4">
                {blocks.tables.map((table, idx) => (
                  <GrammarTable key={idx} table={table} />
                ))}
              </section>
            )}

            {/* Block 4: Breakdown */}
            {blocks.breakdown && blocks.breakdown.length > 0 && (
              <section className="space-y-3">
                <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white px-1">
                  Пошаговый разбор примеров
                </h3>
                <div className="space-y-3">
                  {blocks.breakdown.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                            {ex.de}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{ex.ru}</p>
                        </div>
                        <SpeakButton text={ex.de} size="sm" showSlow />
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <span className="font-bold text-blue-600 dark:text-blue-400">Алгоритм: </span>
                        {ex.steps}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Block 5: Traps */}
            <TrapsBlock traps={blocks.traps} />

            {/* CTA to Test */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('test')}
                className="touch-manipulation w-full py-4 px-6 rounded-2xl font-extrabold text-base bg-blue-500 hover:bg-blue-600 text-white shadow-md shadow-blue-500/20 active:scale-[0.98] transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                Закрепить в тесте ({(selectedLesson.exercises || []).length} заданий)
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: CHEATSHEET */}
        {activeTab === 'cheatsheet' && (
          <div className="space-y-4 animate-pop-in">
            <div className="rounded-2xl bg-slate-100 dark:bg-slate-800/70 px-4 py-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Сжатая шпаргалка по теме — маркеры, таблицы и главные ловушки для быстрого повторения.
            </div>
            <DetectorBlock detector={blocks.detector} />
            {blocks.tables &&
              blocks.tables.map((table, idx) => <GrammarTable key={idx} table={table} />)}
            <TrapsBlock traps={blocks.traps} />
          </div>
        )}

        {/* TAB 3: INTERACTIVE TEST */}
        {activeTab === 'test' && (
          <LessonQuiz
            key={selectedLesson.id}
            lesson={selectedLesson}
            nextLesson={nextLesson}
            onGoToNextLesson={(id) => onSelectLesson(id)}
            onBackToTheory={() => setActiveTab('theory')}
          />
        )}
      </div>
    );
  }

  // LIST VIEW: All Lessons
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Грамматика A1 → B1
        </h2>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Объяснения «на пальцах», алгоритмы распознавания и тесты с разбором ошибок.
        </p>
      </div>

      {/* Level filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'ALL', label: `Все (${levelCounts.ALL})` },
          { id: 'A1', label: `A1 (${levelCounts.A1})` },
          { id: 'A2', label: `A2 (${levelCounts.A2})` },
          { id: 'B1', label: `B1 (${levelCounts.B1})` }
        ].map((item) => {
          const active = levelFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLevelFilter(item.id)}
              className={`touch-manipulation px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap border transition active:scale-95 ${
                active
                  ? 'bg-blue-500 text-white border-blue-500 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Lessons list */}
      {filteredLessons.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <p className="font-bold text-slate-800 dark:text-slate-200">
            Уроки уровня {levelFilter} появятся на следующих этапах наполнения
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Движок полностью готов — переключитесь на «Все», чтобы открыть доступные демо-уроки.
          </p>
          <button
            type="button"
            onClick={() => setLevelFilter('ALL')}
            className="mt-2 inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-blue-500 text-white"
          >
            Показать все уроки
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredLessons.map((lesson) => {
            const state = progress.grammar?.[lesson.id];
            const isCompleted = Boolean(state?.completed);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className="touch-manipulation w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 hover:border-blue-400 dark:hover:border-blue-500 shadow-xs active:scale-[0.99] transition group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                          LEVEL_BADGE[lesson.level] || LEVEL_BADGE.A1
                        }`}
                      >
                        {lesson.level} · #{lesson.order}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {(lesson.exercises || []).length} заданий
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {state.bestScore}/{state.total}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                      {lesson.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {lesson.shortDesc}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition shrink-0 mt-1" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
