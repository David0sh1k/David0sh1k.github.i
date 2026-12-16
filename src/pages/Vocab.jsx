import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Eye,
  EyeOff,
  RotateCcw,
  Undo2,
  CheckCircle2,
  BookOpen,
  Search,
  Sparkles,
  Play,
  Check,
  RefreshCw,
  X,
  Zap
} from 'lucide-react';
import { vocabDecks, getDeckById, getAllVocabCards } from '../data/vocab';
import { useProgress } from '../hooks/useProgress';
import { useSRS } from '../hooks/useSRS';
import { useSpeech } from '../hooks/useSpeech';
import { GenderedWord, GenderLegend } from '../components/GenderBadge';
import { SpeakButton } from '../components/SpeakButton';
import { UmlautBar } from '../components/UmlautBar';

function PrepCaseBadge({ badge, size = 'md' }) {
  if (!badge) return null;
  const isDat = badge.toLowerCase().includes('dat');
  const sizeCls =
    size === 'sm'
      ? 'px-2 py-0.5 text-xs rounded-lg'
      : 'px-3 py-1 text-sm rounded-xl';
  return (
    <span
      className={`inline-flex items-center font-extrabold border ${sizeCls} ${
        isDat
          ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35'
          : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
      }`}
    >
      {badge}
    </span>
  );
}

function DeckBrowseView({ deck, srsMap, onBack, onStartReview }) {
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return deck.cards || [];
    return (deck.cards || []).filter(
      (c) =>
        c.de?.toLowerCase().includes(q) ||
        c.ru?.toLowerCase().includes(q) ||
        c.exampleDe?.toLowerCase().includes(q)
    );
  }, [deck.cards, query]);

  return (
    <div className="space-y-4 animate-pop-in">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="touch-manipulation inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          К колодам
        </button>
        <button
          type="button"
          onClick={() => onStartReview(deck.id, true)}
          className="touch-manipulation inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-500 text-white active:scale-95 transition"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Тренировать колоду
        </button>
      </div>

      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{deck.title}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {deck.level} · {(deck.cards || []).length} слов
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск слова в колоде..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <UmlautBar inputRef={searchRef} value={query} onChange={setQuery} />
      </div>

      <div className="space-y-2.5">
        {filtered.map((card) => {
          const state = srsMap?.[card.id];
          return (
            <div
              key={card.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <GenderedWord
                      de={card.de}
                      article={card.article}
                      plural={card.plural}
                      size="md"
                    />
                    {card.prepBadge && <PrepCaseBadge badge={card.prepBadge} size="sm" />}
                  </div>
                  <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                    {card.ru}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {state?.interval > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {state.interval} дн.
                    </span>
                  )}
                  <SpeakButton text={card.de} size="sm" />
                </div>
              </div>
              {card.exampleDe && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2 text-xs sm:text-sm">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {card.exampleDe}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{card.exampleRu}</p>
                  </div>
                  <SpeakButton text={card.exampleDe} size="sm" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SRSReviewSession({ title, cards, onExit }) {
  const { progress, updateSrsCard, restoreSrsCard } = useProgress();
  const { reviewCard, previewIntervals, buildStudyQueue } = useSRS(progress.srs, updateSrsCard);
  const { speak } = useSpeech();

  const [queue, setQueue] = useState(() => buildStudyQueue(cards, false));
  const [initialTotal, setInitialTotal] = useState(() => buildStudyQueue(cards, false).length);
  const [flipped, setFlipped] = useState(false);
  const [hideArticle, setHideArticle] = useState(false);

  // Swipe drag & exit animation state
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exitDir, setExitDir] = useState(null); // 'left' | 'right' | null

  // Undo history & "peek" reminder banner when swiping right without flipping
  const [history, setHistory] = useState([]);
  const [peekCard, setPeekCard] = useState(null);
  const [turnId, setTurnId] = useState(0);
  const [sessionStats, setSessionStats] = useState({ instant: 0, checked: 0, repeated: 0 });

  const pointerRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    lockedAxis: null,
    moved: false
  });
  const peekTimerRef = useRef(null);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const currentCard = queue[0] || null;
  const nextCard = queue[1] || null;
  const currentState = currentCard ? progress.srs?.[currentCard.id] : null;
  const nextLabels = currentCard ? previewIntervals(currentState) : {};

  // Quality preview for "Know" depends on whether user flipped the card
  const knowQuality = flipped ? 4 : 5;
  const knowIntervalLabel = nextLabels[knowQuality] || '1 дн.';

  const commitSwipe = useCallback(
    (direction, overrideQuality = null) => {
      if (!currentCard || exitDir) return;

      const quality =
        overrideQuality !== null
          ? overrideQuality
          : direction === 'left'
            ? flipped
              ? 4
              : 5
            : 0;

      const snapshot = {
        card: currentCard,
        prevSrsState: progress.srs?.[currentCard.id] ?? null,
        prevQueue: queue,
        wasFlipped: flipped,
        direction,
        quality
      };

      // If user swiped right ("Don't know") WITHOUT flipping, show a quick translation hint banner
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
      if (direction === 'right' && !flipped) {
        setPeekCard(currentCard);
        peekTimerRef.current = setTimeout(() => setPeekCard(null), 5000);
      } else {
        setPeekCard(null);
      }

      setIsDragging(false);
      setExitDir(direction);

      exitTimerRef.current = setTimeout(() => {
        reviewCard(currentCard.id, quality);
        setHistory((prev) => [...prev.slice(-14), snapshot]);

        setSessionStats((prev) => ({
          instant: prev.instant + (direction === 'left' && !flipped && quality === 5 ? 1 : 0),
          checked: prev.checked + (direction === 'left' && (flipped || quality !== 5) ? 1 : 0),
          repeated: prev.repeated + (direction === 'right' ? 1 : 0)
        }));

        setQueue((prev) => {
          const [, ...rest] = prev;
          if (direction === 'right') {
            const insertAt = Math.min(2, rest.length);
            const updated = [...rest];
            updated.splice(insertAt, 0, currentCard);
            return updated;
          }
          return rest;
        });

        setFlipped(false);
        setDragX(0);
        setExitDir(null);
        setTurnId((t) => t + 1);
      }, 190);
    },
    [currentCard, exitDir, flipped, progress.srs, queue, reviewCard]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0 || exitDir) return;
    const last = history[history.length - 1];
    restoreSrsCard(last.card.id, last.prevSrsState);
    setQueue(last.prevQueue);
    setFlipped(last.wasFlipped);
    setHistory((prev) => prev.slice(0, -1));
    setPeekCard(null);
    setDragX(0);

    setSessionStats((prev) => ({
      instant: Math.max(0, prev.instant - (last.direction === 'left' && !last.wasFlipped && last.quality === 5 ? 1 : 0)),
      checked: Math.max(0, prev.checked - (last.direction === 'left' && (last.wasFlipped || last.quality !== 5) ? 1 : 0)),
      repeated: Math.max(0, prev.repeated - (last.direction === 'right' ? 1 : 0))
    }));
  }, [history, exitDir, restoreSrsCard]);

  // Pointer / Touch handlers for smooth Tinder-style swipe + tap-to-flip
  const handlePointerDown = (e) => {
    if (exitDir || !currentCard) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button')) return;

    pointerRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
      lockedAxis: null,
      moved: false
    };
  };

  const handlePointerMove = (e) => {
    const p = pointerRef.current;
    if (!p.active || e.pointerId !== p.pointerId) return;

    const dx = e.clientX - p.startX;
    const dy = e.clientY - p.startY;

    if (!p.lockedAxis) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        if (Math.abs(dx) >= Math.abs(dy)) {
          p.lockedAxis = 'x';
          p.moved = true;
          setIsDragging(true);
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors
          }
        } else {
          // Vertical scroll gesture — release to browser
          p.lockedAxis = 'y';
          p.active = false;
          setIsDragging(false);
          setDragX(0);
          return;
        }
      }
    }

    if (p.lockedAxis === 'x') {
      setDragX(dx);
    }
  };

  const handlePointerEnd = (e) => {
    const p = pointerRef.current;
    if (!p.active || e.pointerId !== p.pointerId) return;
    p.active = false;

    const dx = e.clientX - p.startX;
    const dt = Math.max(1, Date.now() - p.startTime);
    const velocity = Math.abs(dx) / dt;

    if (p.lockedAxis === 'x') {
      setIsDragging(false);
      const passedThreshold = Math.abs(dx) >= 85 || (Math.abs(dx) >= 42 && velocity > 0.42);
      if (passedThreshold && dx < 0) {
        commitSwipe('left');
      } else if (passedThreshold && dx > 0) {
        commitSwipe('right');
      } else {
        setDragX(0);
      }
    } else if (!p.moved) {
      // Clean tap on card -> flip 3D
      setFlipped((f) => !f);
    }
  };

  // Desktop keyboard controls: ArrowLeft = Know, ArrowRight = Repeat, Space = Flip, Z = Undo, S = Speak
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (!currentCard || exitDir) return;

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitSwipe('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        commitSwipe('right');
      } else if ((e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') && history.length > 0) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        speak(currentCard.de);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, exitDir, commitSwipe, handleUndo, history.length, speak]);

  const startExtraPractice = () => {
    setQueue([...cards]);
    setInitialTotal(cards.length);
    setFlipped(false);
    setDragX(0);
    setExitDir(null);
    setHistory([]);
    setPeekCard(null);
    setSessionStats({ instant: 0, checked: 0, repeated: 0 });
  };

  // Session complete screen
  if (!currentCard) {
    const totalDone = sessionStats.instant + sessionStats.checked;
    return (
      <div className="space-y-5 animate-pop-in">
        <button
          type="button"
          onClick={onExit}
          className="touch-manipulation inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          К списку колод
        </button>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 text-center shadow-xs space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Отлично! На сегодня всё повторено
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {totalDone > 0
                ? `Колода «${title}» пройдена. Алгоритм SM-2 уже запланировал следующие интервалы.`
                : `В колоде «${title}» на сегодня нет карточек к повторению.`}
            </p>
          </div>

          {totalDone > 0 && (
            <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {sessionStats.instant}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Сразу узнал
                </div>
              </div>
              <div className="rounded-2xl bg-blue-500/10 border border-blue-500/25 p-3">
                <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                  {sessionStats.checked}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  С проверкой
                </div>
              </div>
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3">
                <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
                  {sessionStats.repeated}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  На повторе
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onExit}
              className="touch-manipulation px-5 py-3 rounded-xl font-bold bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition"
            >
              К списку колод
            </button>
            <button
              type="button"
              onClick={startExtraPractice}
              className="touch-manipulation inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Повторить всю колоду ещё раз
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compute live visual transform & swipe indicators
  const leftRatio = exitDir === 'left' ? 1 : Math.min(1, Math.max(0, -dragX / 95));
  const rightRatio = exitDir === 'right' ? 1 : Math.min(1, Math.max(0, dragX / 95));
  const swipeProgress = Math.max(leftRatio, rightRatio);

  const cardTransform =
    exitDir === 'left'
      ? 'translate3d(-440px, 16px, 0) rotate(-18deg)'
      : exitDir === 'right'
        ? 'translate3d(440px, 16px, 0) rotate(18deg)'
        : `translate3d(${dragX}px, ${Math.abs(dragX) * 0.04}px, 0) rotate(${dragX * 0.045}deg)`;

  const activeBorderClass =
    leftRatio > 0.2
      ? 'border-emerald-500 shadow-lg shadow-emerald-500/15'
      : rightRatio > 0.2
        ? 'border-rose-500 shadow-lg shadow-rose-500/15'
        : flipped
          ? 'border-blue-500/50 dark:border-blue-500/40 shadow-md'
          : 'border-slate-200 dark:border-slate-800 shadow-sm';

  const completedCount = sessionStats.instant + sessionStats.checked;
  const progressPct =
    initialTotal > 0 ? Math.min(100, Math.round((completedCount / initialTotal) * 100)) : 0;

  return (
    <div className="space-y-4 animate-pop-in select-none">
      {/* Top session bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="touch-manipulation inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4" />
          {title}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHideArticle((v) => !v)}
            className={`touch-manipulation inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              hideArticle
                ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/35'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
            title="Скрывать артикль на лицевой стороне карточки"
          >
            {hideArticle ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{hideArticle ? 'Артикль скрыт' : 'Скрыть артикль'}</span>
            <span className="sm:hidden">{hideArticle ? 'Скрыт' : 'Артикль'}</span>
          </button>

          <span className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            Осталось: {queue.length}
          </span>
        </div>
      </div>

      {/* Thin progress bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Quick "Запомни" peek banner when swiping right without flipping */}
      {peekCard && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 flex items-center justify-between gap-3 animate-pop-in">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Запомни — скоро вернётся
            </p>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
              <span>{peekCard.de}</span>
              {peekCard.prepBadge && <PrepCaseBadge badge={peekCard.prepBadge} size="sm" />}
              <span className="font-normal text-slate-500 dark:text-slate-400">—</span>
              <span className="text-blue-600 dark:text-blue-400">{peekCard.ru}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <SpeakButton text={peekCard.de} size="sm" />
            <button
              type="button"
              onClick={() => setPeekCard(null)}
              aria-label="Закрыть подсказку"
              className="touch-manipulation w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Gesture Guide */}
      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold px-1">
        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
          <ArrowLeft className="w-3.5 h-3.5" />
          Влево: знаю
        </span>
        <span className="text-slate-400 dark:text-slate-500">Тап — перевернуть</span>
        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
          Вправо: повторить
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Swipeable Card Stack */}
      <div className="relative overflow-x-clip py-2 px-0.5">
        {/* Background Next Card (stack depth preview) */}
        {nextCard && (
          <div
            aria-hidden="true"
            style={{
              transform: `scale(${0.95 + swipeProgress * 0.05}) translateY(${12 - swipeProgress * 12}px)`,
              opacity: 0.45 + swipeProgress * 0.5
            }}
            className="pointer-events-none absolute inset-x-1 top-2 bottom-2 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col items-center justify-center transition-[transform,opacity] duration-150"
          >
            <GenderedWord
              de={nextCard.de}
              article={nextCard.article}
              hideArticle={hideArticle}
              size="xl"
              className="items-center opacity-70"
            />
          </div>
        )}

        {/* Active Draggable + 3D Flippable Card */}
        <div
          key={`${currentCard.id}_${turnId}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          style={{
            transform: cardTransform,
            opacity: exitDir ? 0 : 1,
            touchAction: 'pan-y',
            transition: isDragging
              ? 'none'
              : 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease'
          }}
          className="relative z-10 card-perspective cursor-grab active:cursor-grabbing"
        >
          {/* Floating Swipe Stamps (stay upright on top of card) */}
          {leftRatio > 0.08 && (
            <div
              style={{ opacity: leftRatio }}
              className="pointer-events-none absolute top-5 right-5 z-30 px-3.5 py-1.5 rounded-2xl border-2 border-emerald-500 bg-emerald-500/15 backdrop-blur-xs text-emerald-600 dark:text-emerald-300 font-extrabold text-sm sm:text-base tracking-wide rotate-6 flex items-center gap-1.5 shadow-sm"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              ЗНАЮ · {knowIntervalLabel}
            </div>
          )}

          {rightRatio > 0.08 && (
            <div
              style={{ opacity: rightRatio }}
              className="pointer-events-none absolute top-5 left-5 z-30 px-3.5 py-1.5 rounded-2xl border-2 border-rose-500 bg-rose-500/15 backdrop-blur-xs text-rose-600 dark:text-rose-300 font-extrabold text-sm sm:text-base tracking-wide -rotate-6 flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-4 h-4 stroke-[2.6]" />
              ПОВТОРИТЬ
            </div>
          )}

          {/* 3D Flip Inner (CSS Grid cell stacking keeps auto height without clipping) */}
          <div className={`grid card-flip-inner ${flipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE */}
            <div
              className={`col-start-1 row-start-1 card-face rounded-3xl border-2 bg-white dark:bg-slate-900 p-6 sm:p-8 min-h-[330px] sm:min-h-[360px] flex flex-col justify-between transition-colors ${activeBorderClass} ${
                flipped ? 'pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {currentState
                    ? `Повтор · интервал ${currentState.interval} дн.`
                    : 'Новое слово'}
                </span>
                <SpeakButton text={currentCard.de} size="md" showSlow />
              </div>

              <div className="my-8 flex flex-col items-center text-center space-y-3">
                <GenderedWord
                  de={currentCard.de}
                  article={currentCard.article}
                  plural=""
                  hideArticle={hideArticle}
                  size="xl"
                  className="items-center"
                />
              </div>

              <div className="text-center space-y-1">
                <p className="text-xs sm:text-sm font-medium text-slate-400 dark:text-slate-500">
                  {currentCard.prepBadge
                    ? 'Вспомни предлог, падеж и перевод · Тап — проверить себя'
                    : 'Нажмите, чтобы увидеть перевод · Свайпните влево, если уже знаете'}
                </p>
              </div>
            </div>

            {/* BACK FACE */}
            <div
              className={`col-start-1 row-start-1 card-face card-face-back rounded-3xl border-2 bg-white dark:bg-slate-900 p-6 sm:p-8 min-h-[330px] sm:min-h-[360px] flex flex-col justify-between transition-colors ${activeBorderClass} ${
                !flipped ? 'pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-500">
                  Перевод и пример
                </span>
                <SpeakButton text={currentCard.de} size="md" showSlow />
              </div>

              <div className="my-4 flex flex-col items-center text-center space-y-4">
                <div className="flex flex-col items-center gap-2">
                  <GenderedWord
                    de={currentCard.de}
                    article={currentCard.article}
                    plural={currentCard.plural}
                    size="lg"
                    className="items-center"
                  />
                  {currentCard.prepBadge && <PrepCaseBadge badge={currentCard.prepBadge} />}
                </div>

                <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                  {currentCard.ru}
                </p>

                {currentCard.exampleDe && (
                  <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 p-4 text-left space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                        {currentCard.exampleDe}
                      </p>
                      <SpeakButton text={currentCard.exampleDe} size="sm" showSlow />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {currentCard.exampleRu}
                    </p>
                  </div>
                )}
              </div>

              <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                ← Влево: запомнил · Вправо: повторить снова →
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons matching exact swipe directions (Left = Know, Center = Undo, Right = Repeat) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2.5">
        <button
          type="button"
          disabled={Boolean(exitDir)}
          onClick={() => commitSwipe('left')}
          className="touch-manipulation min-h-[60px] px-3 py-2.5 rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-95 text-emerald-700 dark:text-emerald-300 font-extrabold transition flex flex-col items-center justify-center disabled:opacity-50"
        >
          <span className="inline-flex items-center gap-1.5 text-sm sm:text-base leading-tight">
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Знаю
          </span>
          <span className="text-[11px] font-semibold opacity-80 mt-0.5 inline-flex items-center gap-1">
            {!flipped && <Zap className="w-3 h-3" />}
            {knowIntervalLabel}
          </span>
        </button>

        <button
          type="button"
          disabled={history.length === 0 || Boolean(exitDir)}
          onClick={handleUndo}
          title="Отменить последний свайп (Z)"
          aria-label="Отменить последний свайп"
          className="touch-manipulation min-w-[56px] min-h-[60px] px-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 text-slate-600 dark:text-slate-300 transition flex flex-col items-center justify-center disabled:opacity-35 disabled:pointer-events-none"
        >
          <Undo2 className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">Отмена</span>
        </button>

        <button
          type="button"
          disabled={Boolean(exitDir)}
          onClick={() => commitSwipe('right')}
          className="touch-manipulation min-h-[60px] px-3 py-2.5 rounded-2xl border-2 border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 active:scale-95 text-rose-700 dark:text-rose-300 font-extrabold transition flex flex-col items-center justify-center disabled:opacity-50"
        >
          <span className="inline-flex items-center gap-1.5 text-sm sm:text-base leading-tight">
            Не знаю
            <ArrowRight className="w-4 h-4 shrink-0" />
          </span>
          <span className="text-[11px] font-semibold opacity-80 mt-0.5">
            Повторить скоро
          </span>
        </button>
      </div>

      {/* Optional subtle "Hard" button when user flipped card and wants shorter SM-2 interval */}
      {flipped && (
        <div className="flex justify-center animate-pop-in">
          <button
            type="button"
            disabled={Boolean(exitDir)}
            onClick={() => commitSwipe('left', 3)}
            className="touch-manipulation px-4 py-2 rounded-xl text-xs font-bold border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 active:scale-95 transition"
          >
            Вспомнил с трудом (повторить через {nextLabels[3]})
          </button>
        </div>
      )}

      {/* Subtle desktop hotkey footer */}
      <p className="hidden sm:block text-center text-[11px] text-slate-400 dark:text-slate-500">
        Клавиши: <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">←</kbd> знаю ·{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Space</kbd> перевернуть ·{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">→</kbd> повторить ·{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Z</kbd> отмена ·{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">S</kbd> звук
      </p>
    </div>
  );
}

export function Vocab({ initialDeckId = null, onSelectDeck }) {
  const { progress, updateSrsCard } = useProgress();
  const { getDeckStats } = useSRS(progress.srs, updateSrsCard);

  const [mode, setMode] = useState(initialDeckId ? 'review' : 'decks'); // 'decks' | 'review' | 'browse'
  const [activeDeckId, setActiveDeckId] = useState(initialDeckId);

  useEffect(() => {
    if (initialDeckId) {
      setActiveDeckId(initialDeckId);
      setMode('review');
    } else if (mode !== 'browse') {
      setMode('decks');
      setActiveDeckId(null);
    }
  }, [initialDeckId]);

  const allCards = useMemo(() => getAllVocabCards(), []);
  const globalStats = getDeckStats(allCards);

  const openReview = (deckId) => {
    setActiveDeckId(deckId);
    setMode('review');
    onSelectDeck?.(deckId);
  };

  const openBrowse = (deckId) => {
    setActiveDeckId(deckId);
    setMode('browse');
  };

  const backToDecks = () => {
    setMode('decks');
    setActiveDeckId(null);
    onSelectDeck?.(null);
  };

  if (mode === 'review') {
    const isAll = activeDeckId === 'all';
    const deck = isAll ? null : getDeckById(activeDeckId);
    const cards = isAll ? allCards : deck?.cards || [];
    const title = isAll ? 'Все колоды' : deck?.title || 'Словарь';

    return (
      <SRSReviewSession
        key={activeDeckId || 'all'}
        title={title}
        cards={cards}
        onExit={backToDecks}
      />
    );
  }

  if (mode === 'browse' && activeDeckId) {
    const deck = getDeckById(activeDeckId);
    if (deck) {
      return (
        <DeckBrowseView
          deck={deck}
          srsMap={progress.srs}
          onBack={backToDecks}
          onStartReview={(id) => openReview(id)}
        />
      );
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-500" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Словарь SRS (SM-2)
          </h2>
        </div>
        <p className="mt-1 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Свайп влево — знаешь слово, вправо — повторить снова, тап по карточке — перевод и пример.
        </p>
      </div>

      {/* Global SRS Summary Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-100">
              <Sparkles className="w-3.5 h-3.5" />
              План на сегодня
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold">
              {globalStats.due} карточек к повторению
            </h3>
            <p className="text-sm text-blue-100">
              Новых: {globalStats.newCount} · Повторение: {globalStats.reviewDue} · Изучено:{' '}
              {globalStats.learned} из {globalStats.total}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openReview('all')}
            className="touch-manipulation px-5 py-3.5 rounded-2xl font-extrabold bg-white text-blue-700 hover:bg-blue-50 shadow-sm active:scale-95 transition shrink-0"
          >
            Повторить все ({globalStats.due})
          </button>
        </div>
      </div>

      <GenderLegend />

      {/* Deck Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {vocabDecks.map((deck) => {
          const stats = getDeckStats(deck.cards || []);
          const learnedPct = stats.total > 0 ? Math.round((stats.learned / stats.total) * 100) : 0;

          return (
            <div
              key={deck.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {deck.level}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${
                      stats.due > 0
                        ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {stats.due > 0 ? `На сегодня: ${stats.due}` : 'Всё повторено ✓'}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {deck.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Всего слов: {stats.total} · Изучено: {stats.learned}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${learnedPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openReview(deck.id)}
                  className="touch-manipulation flex-1 py-2.5 px-4 rounded-xl font-bold text-sm bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition"
                >
                  {stats.due > 0 ? 'Учить' : 'Повторить'}
                </button>
                <button
                  type="button"
                  onClick={() => openBrowse(deck.id)}
                  className="touch-manipulation inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl font-bold text-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition"
                  title="Посмотреть список слов"
                >
                  <BookOpen className="w-4 h-4" />
                  Слова
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
