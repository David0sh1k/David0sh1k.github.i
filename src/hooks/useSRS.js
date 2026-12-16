import { getLocalDateKey } from './useProgress';

function addDaysToTodayKey(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return getLocalDateKey(d);
}

/**
 * Simplified SM-2 spaced repetition algorithm.
 * quality:
 *  0 = Снова (Again)
 *  3 = Трудно (Hard)
 *  4 = Хорошо (Good)
 *  5 = Легко (Easy)
 */
export function calculateNextSM2(currentState, quality) {
  const prev = currentState || {
    interval: 0,
    repetition: 0,
    easeFactor: 2.5,
    lapses: 0
  };

  let { interval, repetition, easeFactor, lapses } = prev;
  easeFactor = Number(easeFactor) || 2.5;
  interval = Number(interval) || 0;
  repetition = Number(repetition) || 0;
  lapses = Number(lapses) || 0;

  if (quality < 3) {
    // Again: reset repetition, keep card due immediately in session
    repetition = 0;
    interval = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    lapses += 1;
  } else if (quality === 3) {
    // Hard
    if (repetition === 0) {
      interval = 1;
      repetition = 1;
    } else {
      interval = Math.max(1, Math.round(interval * 1.2));
      repetition += 1;
    }
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
  } else if (quality === 4) {
    // Good
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.max(1, Math.round(interval * easeFactor));
    }
    repetition += 1;
  } else {
    // Easy (5)
    if (repetition === 0) {
      interval = 4;
    } else if (repetition === 1) {
      interval = 8;
    } else {
      interval = Math.max(2, Math.round(interval * easeFactor * 1.3));
    }
    repetition += 1;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
  }

  const dueDate = interval === 0 ? getLocalDateKey() : addDaysToTodayKey(interval);

  return {
    interval,
    repetition,
    easeFactor,
    lapses,
    dueDate,
    lastReviewedAt: new Date().toISOString()
  };
}

export function formatIntervalLabel(days) {
  if (!days || days <= 0) return '< 10 мин';
  if (days === 1) return '1 дн.';
  if (days < 30) return `${days} дн.`;
  const months = Math.round(days / 30);
  return `${months} мес.`;
}

export function previewIntervals(currentState) {
  return {
    0: formatIntervalLabel(calculateNextSM2(currentState, 0).interval),
    3: formatIntervalLabel(calculateNextSM2(currentState, 3).interval),
    4: formatIntervalLabel(calculateNextSM2(currentState, 4).interval),
    5: formatIntervalLabel(calculateNextSM2(currentState, 5).interval)
  };
}

export function isCardDueToday(srsState) {
  if (!srsState) return true; // new card
  const today = getLocalDateKey();
  return !srsState.dueDate || srsState.dueDate <= today;
}

export function getDeckStats(cards, srsMap = {}) {
  const today = getLocalDateKey();
  let newCount = 0;
  let reviewDue = 0;
  let learned = 0;
  let mastered = 0;

  for (const card of cards) {
    const state = srsMap[card.id];
    if (!state) {
      newCount += 1;
    } else {
      if (state.repetition > 0) learned += 1;
      if (state.interval >= 21) mastered += 1;
      if (!state.dueDate || state.dueDate <= today) {
        reviewDue += 1;
      }
    }
  }

  return {
    total: cards.length,
    newCount,
    reviewDue,
    due: newCount + reviewDue,
    learned,
    mastered
  };
}

export function buildStudyQueue(cards, srsMap = {}, includeAllIfEmpty = false) {
  const today = getLocalDateKey();
  const dueReview = [];
  const fresh = [];

  for (const card of cards) {
    const state = srsMap[card.id];
    if (!state) {
      fresh.push(card);
    } else if (!state.dueDate || state.dueDate <= today) {
      dueReview.push(card);
    }
  }

  const queue = [...dueReview, ...fresh];
  if (queue.length === 0 && includeAllIfEmpty) {
    return [...cards];
  }
  return queue;
}

export function useSRS(srsMap, updateSrsCard) {
  const reviewCard = (cardId, quality) => {
    const nextState = calculateNextSM2(srsMap?.[cardId], quality);
    updateSrsCard(cardId, nextState);
    return nextState;
  };

  return {
    reviewCard,
    previewIntervals,
    getDeckStats: (cards) => getDeckStats(cards, srsMap),
    buildStudyQueue: (cards, includeAllIfEmpty = false) =>
      buildStudyQueue(cards, srsMap, includeAllIfEmpty)
  };
}
